package main

// MergeReward CRE Workflow
//
// Trigger: Cron trigger — polls the backend for pending merge events.
//
// Each DON node independently:
//   1. Calls the backend to get pending merge events
//      (Confidential HTTP — BACKEND_TOKEN secret never leaves the TEE)
//   2. For each event, calls the GitHub REST API to verify the PR is truly merged
//      (Confidential HTTP — GITHUB_TOKEN secret never leaves the TEE)
//   3. Reaches consensus on the verification result across all nodes
//   4a. [on-chain mode] ABI-encodes (bountyId, developerWallet) and submits a signed
//       CRE report via KeystoneForwarder → MergeReward.onReport() releases the ETH
//   4b. Notifies the backend's /internal/payout endpoint (records payout, fires WS event)
//       (Confidential HTTP — BACKEND_TOKEN never leaves the TEE)
//
// Idempotency: the backend's /internal/payout checks for existing payouts, so
// concurrent DON node calls are safe — only one payout record is written.

import (
	"encoding/binary"
	"encoding/json"
	"fmt"
	"log/slog"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/smartcontractkit/cre-sdk-go/capabilities/blockchain/evm"
	"github.com/smartcontractkit/cre-sdk-go/capabilities/networking/http"
	"github.com/smartcontractkit/cre-sdk-go/capabilities/scheduler/cron"
	"github.com/smartcontractkit/cre-sdk-go/cre"
)

// ─── Config ──────────────────────────────────────────────────────────────────

// Config is loaded from config.json and injected into every workflow execution.
type Config struct {
	// Schedule controls how often the cron-based fallback polls for pending payouts.
	Schedule string `json:"schedule"`

	// BackendURL is the base URL of the MergeReward backend.
	BackendURL string `json:"backendURL"`

	// GitHubAPIURL is the GitHub REST API base, usually "https://api.github.com"
	GitHubAPIURL string `json:"githubAPIURL"`

	// MergeRewardAddress is the deployed MergeReward contract address (0x-prefixed).
	// Required when paymentMode == "onchain".
	MergeRewardAddress string `json:"mergeRewardAddress"`

	// ChainName is the CRE chain selector name, e.g. "ethereum-testnet-sepolia".
	// Required when paymentMode == "onchain".
	ChainName string `json:"chainName"`

	// GasLimit for the releaseBounty EVM write transaction.
	GasLimit uint64 `json:"gasLimit"`
}

// ─── Domain types ─────────────────────────────────────────────────────────────

// MergeEvent mirrors the payload sent by the backend when a PR is merged.
type MergeEvent struct {
	BountyID        string `json:"bountyId"`
	RepoID          string `json:"repoId"` // "owner/repo"
	IssueNumber     int    `json:"issueNumber"`
	PRNumber        int    `json:"prNumber"`
	DeveloperGitHub string `json:"developerGitHub"`
	// DeveloperWallet is the EVM address registered by the developer.
	// Required in on-chain mode; empty means the workflow skips EVM write and warns.
	DeveloperWallet string `json:"developerWallet"`
	// PaymentMode is "stripe" or "onchain".
	// Determines whether the workflow executes an EVM write.
	PaymentMode string `json:"paymentMode"`
}

// PendingPayoutsResponse uses JSON strings instead of structs to bypass
// CRE's consensus limitations on complex types.
type PendingPayoutsResponse struct {
	Event1 string `consensus_aggregation:"identical" json:"event1,omitempty"`
	Event2 string `consensus_aggregation:"identical" json:"event2,omitempty"`
	Event3 string `consensus_aggregation:"identical" json:"event3,omitempty"`
	Event4 string `consensus_aggregation:"identical" json:"event4,omitempty"`
	Event5 string `consensus_aggregation:"identical" json:"event5,omitempty"`
	Count  int    `consensus_aggregation:"median" json:"count"`
}

// GitHubPR is the minimal subset of a GitHub Pull Request API response we need.
type GitHubPR struct {
	Number int    `json:"number"`
	State  string `json:"state"`
	Merged bool   `json:"merged"`
	User   struct {
		Login string `json:"login"`
	} `json:"user"`
}

// VerifyResult is the consensus-aggregated result of the GitHub API check.
// All DON nodes must independently agree that the PR was merged by the
// expected GitHub user before any payout is triggered.
type VerifyResult struct {
	// Merged is true only when GitHub confirms the PR was closed + merged.
	Merged bool `consensus_aggregation:"mode" json:"merged"`
	// AuthorMatches is true when the PR author equals the bounty claimer.
	AuthorMatches bool `consensus_aggregation:"mode" json:"authorMatches"`
	// BountyID is passed through for use in the payout step.
	BountyID string `consensus_aggregation:"mode" json:"bountyId"`
}

// ─── Workflow registration ────────────────────────────────────────────────────

// InitWorkflow registers the MergeReward workflow handlers.
// Uses cron trigger for polling pending events.
func InitWorkflow(config *Config, logger *slog.Logger, secretsProvider cre.SecretsProvider) (cre.Workflow[*Config], error) {
	cronCfg := &cron.Config{Schedule: config.Schedule}

	workflow := cre.Workflow[*Config]{
		cre.Handler(
			cron.Trigger(cronCfg),
			onCronTick,
		),
	}
	return workflow, nil
}

// ─── Cron handler ────────────────────────────────────────────────────────────

// onCronTick fires on the configured schedule, fetches all pending merge events
// from the backend, and processes each one through the verify → payout pipeline.
func onCronTick(config *Config, runtime cre.Runtime, _ *cron.Payload) (string, error) {
	logger := runtime.Logger()
	logger.Info("mergereward: cron tick — polling for pending payouts")

	pending, err := fetchPendingEvents(config, runtime)
	if err != nil {
		return "", fmt.Errorf("failed to fetch pending events: %w", err)
	}

	logger.Info("pending events", "count", len(pending))
	processed := 0
	for _, evt := range pending {
		if err := processEvent(config, runtime, evt); err != nil {
			logger.Error("failed to process event", "bountyId", evt.BountyID, "err", err)
			continue
		}
		processed++
	}

	return fmt.Sprintf("processed %d/%d events", processed, len(pending)), nil
}

// ─── Core pipeline ─────────────────────────────────────────────────────────--

// processEvent runs the full verify → payout pipeline for a single merge event.
func processEvent(config *Config, runtime cre.Runtime, evt MergeEvent) error {
	logger := runtime.Logger()
	logger.Info("processing event", "bountyId", evt.BountyID, "repo", evt.RepoID, "pr", evt.PRNumber)

	// Step 1 — Confidential HTTP: each DON node independently verifies the
	// PR via the GitHub REST API. The GITHUB_TOKEN secret is encrypted per
	// node in the TEE and is never visible on-chain or to other nodes.
	verifyResult, err := http.SendRequest(
		config,
		runtime,
		&http.Client{},
		verifyPRMerge(evt),
		cre.ConsensusAggregationFromTags[*VerifyResult](),
	).Await()
	if err != nil {
		return fmt.Errorf("github verification failed: %w", err)
	}

	if !verifyResult.Merged {
		logger.Warn("consensus: PR not merged — skipping payout", "bountyId", evt.BountyID)
		return nil
	}
	if !verifyResult.AuthorMatches {
		logger.Warn("consensus: PR author != claimer — skipping payout", "bountyId", evt.BountyID)
		return nil
	}

	logger.Info("consensus: PR verified as merged", "bountyId", evt.BountyID)

	// Step 2 — On-chain mode: write to MergeReward contract via KeystoneForwarder.
	// Each DON node submits its signed share; the forwarder executes once consensus
	// is reached and calls MergeReward.onReport(), crediting the developer's balance.
	var txHash string
	if evt.PaymentMode == "onchain" {
		if config.MergeRewardAddress == "" || config.ChainName == "" {
			return fmt.Errorf("onchain mode requires mergeRewardAddress and chainName in config")
		}
		if evt.DeveloperWallet == "" {
			logger.Warn("skipping on-chain release — developer has no registered wallet", "bountyId", evt.BountyID)
			return nil
		}

		hash, err := releaseOnChain(config, runtime, evt)
		if err != nil {
			return fmt.Errorf("on-chain release failed: %w", err)
		}
		txHash = hash
		logger.Info("on-chain release succeeded", "bountyId", evt.BountyID, "txHash", txHash)
	}

	// Step 3 — Confidential HTTP: notify backend to record payout (Stripe transfer
	// happens here too). Passes txHash so the backend can mark the bounty as paid.
	if err := triggerPayout(config, runtime, evt.BountyID, txHash); err != nil {
		return fmt.Errorf("payout trigger failed: %w", err)
	}

	logger.Info("payout triggered", "bountyId", evt.BountyID)
	return nil
}

// ─── HTTP helpers ───────────────────────────────────────────────────────────

// fetchPendingEvents calls GET /internal/pending-payouts on the backend to
// retrieve merge events that have been recorded but not yet paid out.
func fetchPendingEvents(config *Config, runtime cre.Runtime) ([]MergeEvent, error) {
	result, err := http.SendRequest(
		config,
		runtime,
		&http.Client{},
		fetchPendingFn,
		cre.ConsensusAggregationFromTags[*PendingPayoutsResponse](),
	).Await()
	if err != nil {
		return nil, err
	}

	// Convert from flat string structure to slice
	var events []MergeEvent
	for i := 1; i <= 5; i++ {
		var evtStr string
		switch i {
		case 1:
			evtStr = result.Event1
		case 2:
			evtStr = result.Event2
		case 3:
			evtStr = result.Event3
		case 4:
			evtStr = result.Event4
		case 5:
			evtStr = result.Event5
		}
		if evtStr != "" {
			var evt MergeEvent
			if err := json.Unmarshal([]byte(evtStr), &evt); err == nil {
				events = append(events, evt)
			}
		}
	}

	return events, nil
}

// fetchPendingFn is the per-node function that fetches pending events from the
// backend. The BACKEND_TOKEN is used as a bearer token.
func fetchPendingFn(config *Config, logger *slog.Logger, req *http.SendRequester) (*PendingPayoutsResponse, error) {
	resp, err := req.SendRequest(&http.Request{
		Method: "GET",
		Url:    config.BackendURL + "/internal/pending-payouts",
		Headers: map[string]string{
			"Authorization": "Bearer {{secret:BACKEND_TOKEN}}",
		},
	}).Await()
	if err != nil {
		return nil, fmt.Errorf("fetch pending payouts: %w", err)
	}

	// First parse as slice
	var raw struct {
		Events []MergeEvent `json:"events"`
	}
	if err := json.Unmarshal(resp.Body, &raw); err != nil {
		return nil, fmt.Errorf("unmarshal pending payouts: %w", err)
	}

	// Convert to flat string structure
	out := &PendingPayoutsResponse{Count: len(raw.Events)}
	for i, evt := range raw.Events {
		evtBytes, _ := json.Marshal(evt)
		evtStr := string(evtBytes)
		switch i {
		case 0:
			out.Event1 = evtStr
		case 1:
			out.Event2 = evtStr
		case 2:
			out.Event3 = evtStr
		case 3:
			out.Event4 = evtStr
		case 4:
			out.Event5 = evtStr
		}
	}

	logger.Info("pending payouts response", "count", out.Count)
	return out, nil
}

// verifyPRMerge returns a per-node function that calls the GitHub REST API to
// confirm the PR was merged and that the PR author matches the expected claimer.
//
// This is the critical Confidential HTTP step: the GITHUB_TOKEN is encrypted
// inside the TEE and never leaves it. Multiple independent nodes each make
// this call, and CRE consensus ensures all agree before proceeding.
func verifyPRMerge(evt MergeEvent) func(*Config, *slog.Logger, *http.SendRequester) (*VerifyResult, error) {
	return func(config *Config, logger *slog.Logger, req *http.SendRequester) (*VerifyResult, error) {
		// GitHub GET /repos/{owner}/{repo}/pulls/{pull_number}
		url := fmt.Sprintf("%s/repos/%s/pulls/%d", config.GitHubAPIURL, evt.RepoID, evt.PRNumber)

		resp, err := req.SendRequest(&http.Request{
			Method: "GET",
			Url:    url,
			Headers: map[string]string{
				// GITHUB_TOKEN is a CRE secret — injected per-node in the TEE.
				"Authorization":        "Bearer {{secret:GITHUB_TOKEN}}",
				"Accept":               "application/vnd.github+json",
				"X-GitHub-Api-Version": "2022-11-28",
			},
		}).Await()
		if err != nil {
			return nil, fmt.Errorf("github api request failed: %w", err)
		}

		var pr GitHubPR
		if err := json.Unmarshal(resp.Body, &pr); err != nil {
			return nil, fmt.Errorf("unmarshal github pr: %w", err)
		}

		logger.Info("github pr", "number", pr.Number, "merged", pr.Merged, "author", pr.User.Login)

		return &VerifyResult{
			Merged:        pr.Merged,
			AuthorMatches: pr.User.Login == evt.DeveloperGitHub,
			BountyID:      evt.BountyID,
		}, nil
	}
}

// triggerPayout calls POST /internal/payout on the backend.
// The BACKEND_TOKEN is a CRE secret, keeping the API key confidential.
// The backend uses idempotency to ensure exactly-once payment
// even if multiple DON nodes invoke this endpoint concurrently.
// txHash is the on-chain transaction hash from WriteReport (empty in Stripe mode).
func triggerPayout(config *Config, runtime cre.Runtime, bountyID, txHash string) error {
	payload := map[string]string{"bountyId": bountyID}
	if txHash != "" {
		payload["txHash"] = txHash
	}
	body, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	_, err = http.SendRequest(
		config,
		runtime,
		&http.Client{},
		func(config *Config, logger *slog.Logger, req *http.SendRequester) (*struct{}, error) {
			resp, err := req.SendRequest(&http.Request{
				Method: "POST",
				Url:    config.BackendURL + "/internal/payout",
				Headers: map[string]string{
					"Authorization": "Bearer {{secret:BACKEND_TOKEN}}",
					"Content-Type":  "application/json",
				},
				Body: body,
			}).Await()
			if err != nil {
				return nil, fmt.Errorf("payout request failed: %w", err)
			}
			logger.Info("payout response", "status", resp.StatusCode, "bountyId", bountyID)
			return &struct{}{}, nil
		},
		cre.ConsensusAggregationFromTags[*struct{}](),
	).Await()

	return err
}

// ─── On-chain release ────────────────────────────────────────────────────────

// releaseOnChain ABI-encodes the bountyId + developerWallet, generates a signed
// CRE report, and submits it to the MergeReward contract via the KeystoneForwarder.
// The forwarder calls MergeReward.onReport() which credits developerBalances[developer].
func releaseOnChain(config *Config, runtime cre.Runtime, evt MergeEvent) (string, error) {
	logger := runtime.Logger()

	// Compute the on-chain bountyId: keccak256(abi.encodePacked(repoId, issueNumber))
	// This mirrors the Solidity: keccak256(abi.encodePacked(repoId, issueNumber))
	contractBountyID := computeContractBountyID(evt.RepoID, evt.IssueNumber)

	developer := common.HexToAddress(evt.DeveloperWallet)
	logger.Info("preparing on-chain release",
		"bountyId", fmt.Sprintf("0x%x", contractBountyID),
		"developer", developer.Hex(),
	)

	// ABI-encode (bytes32 bountyId, address developer) — decoded by MergeReward.onReport()
	encodedPayload, err := encodeReleaseBountyPayload(contractBountyID, developer)
	if err != nil {
		return "", fmt.Errorf("abi encode failed: %w", err)
	}

	chainSelector, err := evm.ChainSelectorFromName(config.ChainName)
	if err != nil {
		return "", fmt.Errorf("unknown chain %q: %w", config.ChainName, err)
	}
	evmClient := &evm.Client{ChainSelector: chainSelector}

	// Generate a signed CRE report — DON nodes reach consensus on the payload
	// before the KeystoneForwarder executes the on-chain call.
	report, err := runtime.GenerateReport(&cre.ReportRequest{
		EncodedPayload: encodedPayload,
		EncoderName:    "evm",
		SigningAlgo:    "ecdsa",
		HashingAlgo:    "keccak256",
	}).Await()
	if err != nil {
		return "", fmt.Errorf("generate report failed: %w", err)
	}

	// Submit the report to MergeReward.onReport() via KeystoneForwarder.
	resp, err := evmClient.WriteReport(runtime, &evm.WriteCreReportRequest{
		Receiver:  common.HexToAddress(config.MergeRewardAddress).Bytes(),
		Report:    report,
		GasConfig: &evm.GasConfig{GasLimit: config.GasLimit},
	}).Await()
	if err != nil {
		return "", fmt.Errorf("WriteReport failed: %w", err)
	}
	if resp.TxStatus != evm.TxStatus_TX_STATUS_SUCCESS {
		errMsg := "unknown error"
		if resp.ErrorMessage != nil {
			errMsg = *resp.ErrorMessage
		}
		return "", fmt.Errorf("EVM transaction failed (%v): %s", resp.TxStatus, errMsg)
	}
	if resp.ReceiverContractExecutionStatus != nil &&
		*resp.ReceiverContractExecutionStatus != evm.ReceiverContractExecutionStatus_RECEIVER_CONTRACT_EXECUTION_STATUS_SUCCESS {
		return "", fmt.Errorf("MergeReward.onReport() reverted — bounty may already be settled")
	}

	txHash := common.BytesToHash(resp.TxHash).Hex()
	logger.Info("releaseBounty EVM write succeeded", "txHash", txHash)
	return txHash, nil
}

// computeContractBountyID mirrors the Solidity:
//
//	keccak256(abi.encodePacked(repoId, issueNumber))
//
// abi.encodePacked(string) = raw UTF-8 bytes (no length prefix)
// abi.encodePacked(uint256) = 32-byte big-endian
func computeContractBountyID(repoID string, issueNumber int) [32]byte {
	issueBytes := make([]byte, 32)
	binary.BigEndian.PutUint64(issueBytes[24:], uint64(issueNumber))

	packed := append([]byte(repoID), issueBytes...)
	hash := crypto.Keccak256(packed)

	var result [32]byte
	copy(result[:], hash)
	return result
}

// encodeReleaseBountyPayload ABI-encodes (bytes32, address) so that Solidity's
//
//	abi.decode(rawReport, (bytes32, address))
//
// in MergeReward.onReport() can correctly unpack bountyId and developer.
func encodeReleaseBountyPayload(bountyID [32]byte, developer common.Address) ([]byte, error) {
	bytes32Type, err := abi.NewType("bytes32", "", nil)
	if err != nil {
		return nil, err
	}
	addressType, err := abi.NewType("address", "", nil)
	if err != nil {
		return nil, err
	}
	args := abi.Arguments{
		{Name: "bountyId", Type: bytes32Type},
		{Name: "developer", Type: addressType},
	}
	return args.Pack(bountyID, developer)
}
