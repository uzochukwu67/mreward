# MergeReward — GitHub-Native Developer Funding via Chainlink CRE

<div align="center">

[![Chainlink CRE](https://img.shields.io/static/v1?label=CRE&message=Home&color=blue)](https://chain.link/chainlink-runtime-environment)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Demo](https://img.shields.io/badge/demo-localhost:8080-green)](http://localhost:8080)

**Decentralized developer funding for open source — pay contributors in ETH when their PRs get merged.**

</div>

---

## Table of Contents

- [Description](#description)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Chainlink CRE Integration](#chainlink-cre-integration)
- [Issues We Encountered](#issues-we-encountered)
- [Milestones Achieved](#milestones-achieved)
- [Future Plans](#future-plans)
- [Quick Start](#quick-start)
- [Tech Stack](#tech-stack)

---

## Description

**MergeReward** is a GitHub-native developer funding platform that enables maintainers to create bounties for GitHub issues. When a developer's Pull Request is merged, payment is automatically triggered via **Chainlink CRE** (Chainlink Runtime Environment) and released through a smart contract.

### Key Features

- 🔄 **Automated Payouts** — No manual approval needed; payments trigger automatically on PR merge
- 🔒 **Trustless** — Chainlink CRE verifies merges via DON consensus, smart contract handles funds
- 💰 **Dual Payment Modes** — Support for both Stripe (fiat) and on-chain ETH payouts
- 🔐 **Confidential** — GitHub tokens and payment keys stay inside TEE, never exposed on-chain
- 👥 **GitHub Native** — OAuth authentication, webhook integration, no extra accounts needed

---

## How It Works

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Maintainer  │     │   GitHub     │     │  Chainlink   │     │  Ethereum    │
│              │     │              │     │     CRE      │     │   Network    │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │                    │
       │ 1. createBounty   │                    │                    │
       │    (ETH + issue) │                    │                    │
       │─────────────────>│                    │                    │
       │                  │                    │                    │
       │                  │ 2. Submit PR      │                    │
       │                  │───────────────────>│                    │
       │                  │                    │                    │
       │                  │    PR Merged       │                    │
       │                  │<───────────────────│                    │
       │                  │                    │                    │
       │                  │ 3. Webhook Event  │                    │
       │                  │───────────────────>│                    │
       │                  │                    │                    │
       │                  │ 4. Confidential   │                    │
       │                  │    HTTP (TEE)     │                    │
       │                  │         +         │                    │
       │                  │    GitHub API     │                    │
       │                  │    Verification   │                    │
       │                  │                    │                    │
       │                  │ 5. DON Consensus  │                    │
       │                  │                    │───> keccak256()  │
       │                  │                    │    encodePayload │
       │                  │                    │                    │
       │                  │ 6. WriteReport   │                    │
       │                  │    (EVM Write)   │───> onReport()   │
       │                  │                    │    (Keystone)   │
       │                  │                    │                    │
       │                  │         txHash   │<─────────────────
       │                  │                    │
       │                  │ 7. Credit Balance │
       │                  │<──────────────────│
       │                  │                    │
       │                  │ 8. withdraw()     │
       │                  │<──────────────────│
```

### Step-by-Step Flow

1. **Maintainer** creates a bounty by calling `createBounty(repoId, issueNumber)` on the smart contract and sending ETH
2. **Developer** claims the issue, submits a PR that references the issue (e.g., "Fixes #123")
3. **GitHub** merges the PR → webhook fires to backend
4. **Backend** records the merge and forwards to CRE workflow
5. **CRE DON nodes** independently verify the PR via GitHub API (confidential HTTP)
6. **DON consensus** is reached on the verification result
7. **CRE** generates a signed report and writes to the smart contract via `KeystoneForwarder`
8. **Smart contract** credits ETH to developer's in-contract balance
9. **Developer** calls `withdraw()` to receive accumulated earnings

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              MergeReward Architecture                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐                  │
│  │  Frontend   │────▶│   Backend   │────▶│    GitHub   │                  │
│  │   (React)   │     │    (Go)     │     │   Webhook   │                  │
│  └─────────────┘     └─────────────┘     └─────────────┘                  │
│         │                   │                   │                           │
│         │                   │                   │                           │
│         │             ┌─────┴─────┐             │                           │
│         │             │           │             │                           │
│         │        ┌────▼────┐ ┌───▼────┐       │                           │
│         │        │ Stripe  │ │  WebSocket  │                           │
│         │        │ Connect │ │  Events     │                           │
│         │        └─────────┘ └────────────┘       │                           │
│         │                                        │                           │
│         │                    ┌───────────────────┘                           │
│         │                    │                                               │
│         │                    ▼                                               │
│         │           ┌─────────────────┐                                    │
│         │           │  CRE Workflow   │                                    │
│         │           │  (Go SDK)       │                                    │
│         │           └────────┬────────┘                                    │
│         │                    │                                             │
│         │          ┌─────────┴─────────┐                                   │
│         │          │                   │                                   │
│         │    ┌─────▼─────┐      ┌─────▼─────┐                            │
│         │    │  GitHub   │      │    EVM    │                            │
│         │    │    API    │      │  Write    │                            │
│         │    │ (TEE)     │      │ (Keystone)│                            │
│         │    └───────────┘      └─────┬─────┘                            │
│         │                             │                                    │
│         │                             ▼                                    │
│         │                    ┌────────────────┐                           │
│         │                    │ MergeReward    │                           │
│         │                    │   Contract    │                           │
│         │                    └───────┬────────┘                           │
│         │                            │                                    │
│         │                   ┌────────┴────────┐                           │
│         │                   │                 │                           │
│         │              ┌────▼────┐      ┌───▼─────┐                      │
│         │              │Developer │      │Maintainer│                     │
│         │              │ Balance  │      │ Refund  │                      │
│         │              └──────────┘      └──────────┘                      │
│         │                                                                  │
│         └───────────────────────────────────────────────────────────────▶  │
│                                                                 Ethereum Mainnet/Testnet                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Component Overview

| Component | Description |
|-----------|-------------|
| [`frontend/`](frontend/) | React app with wallet connect, bounty creation, dashboard |
| [`backend-go/`](backend-go/) | Go API server - webhooks, GitHub auth, Stripe, WebSocket |
| [`contracts/`](contracts/src/MergeReward.sol) | Solidity smart contract - bounty management, payouts |
| [`workflow-go/`](workflow-go/mergereward/) | CRE workflow - verification, consensus, EVM writes |

---

## Chainlink CRE Integration

### What is CRE?

**Chainlink CRE (Chainlink Runtime Environment)** is a decentralized off-chain compute platform that enables secure, private, and consensus-driven workflows.

### Key CRE Concepts Used

| Concept | How We Use It |
|---------|---------------|
| **DON (Decentralized Oracle Network)** | Multiple independent nodes verify PR merges |
| **TEE (Trusted Execution Environment)** | GitHub tokens stay encrypted inside TEE, never on-chain |
| **Confidential HTTP** | Each node calls GitHub API independently with encrypted secrets |
| **KeystoneForwarder** | Smart contract that verifies CRE calls and executes EVM writes |
| **Consensus Aggregation** | All nodes must agree on PR merge status before payout |

### CRE Workflow Steps

1. **Trigger** — Backend forwards merge event via HTTP (or cron polls pending events)
2. **Confidential HTTP** — Each DON node calls GitHub API to verify PR merge
3. **Consensus** — Nodes aggregate results using `mode` aggregation
4. **Report Generation** — Consensus report is signed by DON
5. **EVM Write** — Report submitted to `MergeReward.onReport()` via KeystoneForwarder

### Contract Interface

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

contract MergeReward {
    // CRE receiver - called by KeystoneForwarder after DON consensus
    function onReport(bytes calldata metadata, bytes calldata rawReport) external {
        // Only KeystoneForwarder can call
        require(msg.sender == keystoneForwarder);
        
        // Decode: (bytes32 bountyId, address developer)
        (bytes32 bountyId, address developer) = abi.decode(rawReport, (bytes32, address));
        
        // Credit developer's balance
        _releaseBounty(bountyId, payable(developer));
    }
}
```

---

## Issues We Encountered

### 1. Environment Configuration Issues

**Problem:** Backend environment variables weren't loading correctly.

**Solution:** Fixed the config loading to map env var names properly in [`backend-go/internal/api/handler.go`](backend-go/internal/api/handler.go).

### 2. CORS Configuration

**Problem:** Frontend couldn't communicate with backend API.

**Solution:** Added proper CORS headers in the Go server.

### 3. GitHub OAuth Redirect

**Problem:** OAuth callback redirect was missing proper URL encoding.

**Solution:** Fixed redirect URL construction in [`auth.go`](backend-go/internal/api/auth.go).

### 4. CRE Consensus Tags

**Problem:** Workflow failed due to incorrect consensus aggregation tags.

**Solution:** 
- Used `identical` for string fields (Event1, Event2, etc.)
- Used `median` for numeric fields (Count)
- Used `mode` for boolean verification results

### 5. Missing DeveloperWallet in Pending Events

**Problem:** CRE workflow couldn't do on-chain payouts without developer wallet address.

**Solution:** Added `DeveloperWallet` field to [`pendingPayoutEvent`](backend-go/internal/api/internal_pending.go).

### 6. EVM Write Implementation

**Problem:** CRE workflow only called backend, didn't write to blockchain.

**Solution:** Implemented full EVM write flow:
- [`computeContractBountyID()`](workflow-go/mergereward/workflow.go:459) - Compute keccak256
- [`encodeReleaseBountyPayload()`](workflow-go/mergereward/workflow.go:476) - ABI encode
- [`releaseOnChain()`](workflow-go/mergereward/workflow.go:390) - WriteReport via KeystoneForwarder

---

## Milestones Achieved

| Milestone | Status | Date |
|-----------|--------|------|
| ✅ Smart Contract Development | Complete | - |
| ✅ Go Backend API | Complete | - |
| ✅ GitHub OAuth Integration | Complete | - |
| ✅ GitHub Webhook Handler | Complete | - |
| ✅ CRE Workflow (HTTP Verification) | Complete | - |
| ✅ CRE Simulation Testing | Complete | - |
| ✅ EVM Write Integration | Complete | - |
| ✅ Stripe Connect Integration | Complete | - |
| ✅ WebSocket Events | Complete | - |
| ✅ React Frontend | Complete | - |
| ✅ Wallet Connection | Complete | - |
| ✅ Bounty Creation Form | Complete | - |
| ✅ Developer Dashboard | Complete | - |

---

## Future Plans

### Short Term

1. **Deploy to Testnet**
   - Deploy `MergeReward` to Sepolia
   - Register CRE workflow with Chainlink
   - Test end-to-end on-chain flow

2. **HTTP Trigger Implementation**
   - Replace cron polling with HTTP trigger for real-time processing
   - Reduce latency from ~1 minute to seconds

3. **Frontend Improvements**
   - Better bounty listing and filtering
   - Transaction history view
   - Mobile responsive design

### Long Term

1. **Multi-Chain Support**
   - Deploy to multiple EVM networks (Arbitrum, Optimism, Polygon)
   - Support cross-chain bounty funding

2. **Enhanced Verification**
   - Add AI-based PR quality scoring
   - Reputation system for developers

3. **Tokenization**
   - Create ERC-20 tokens representing bounty shares
   - Enable bounty trading/secondary markets

4. **Subscription Model**
   - Recurring bounty subscriptions for maintainers
   - Auto-funding from GitHub Sponsors

5. **DAO Governance**
   - Protocol fee allocation governed by token holders
   - Dispute resolution for contested merges

---

## Quick Start

### Prerequisites

- Go 1.21+
- Node.js 18+
- Foundry (for smart contracts)
- Chainlink CRE CLI

### Run Locally

```bash
# 1. Start local blockchain
cd contracts
anvil --fork-url https://ethereum-sepolia-rpc.publicnode.com --port 8545

# 2. Deploy contract (new terminal)
cd contracts
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
forge script scripts/DeployMergeReward.s.sol --rpc-url http://localhost:8545 --broadcast

# 3. Start backend (new terminal)
cd backend-go
go run ./cmd/server

# 4. Start frontend (new terminal)
cd frontend
npm run dev
```

### Test the Flow

```bash
# Create a bounty
curl -X POST http://localhost:8080/bounties \
  -H "Content-Type: application/json" \
  -d '{"repoId": "owner/repo", "issueNumber": 1, "amountCents": 10000}'

# Simulate CRE workflow
cd workflow-go
cre workflow simulate mergereward
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Smart Contracts** | Solidity 0.8.26, Foundry |
| **Backend API** | Go 1.21, Gin, PostgreSQL |
| **CRE Workflow** | Go SDK, Chainlink CRE |
| **Frontend** | React, TypeScript, Vite |
| **Blockchain** | Ethereum (EVM) |
| **Payments** | Stripe Connect |
| **Auth** | GitHub OAuth |
| **Realtime** | WebSocket |

---

## Documentation

- [Smart Contract](contracts/README.md)
- [Backend API](backend-go/README.md)
- [Frontend Guide](frontend/README.md)
- [CRE Workflow](workflow-go/mergereward/)
- [Demo Setup](DEMO-README.md)

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

---

**⚠️ DISCLAIMER**: This is a demo project. The smart contracts are not audited. Do not use in production with real funds without proper security audits.




backend-go/.env:
  SESSION_SECRET=...
  GITHUB_CLIENT_ID=...
  GITHUB_CLIENT_SECRET=...
  GITHUB_WEBHOOK_SECRET=...
  CRE_BACKEND_TOKEN=...
  CRE_TRIGGER_URL=...      ← your CRE endpoint (or leave blank, cron mode works)

frontend/.env:
  VITE_API_BASE=http://localhost:8080
  VITE_CONTRACT_ADDRESS=0x...   ← your deployed MergeReward contract
  VITE_CHAIN_ID=11155111

workflow-go/mergereward/config.json:
  "mergeRewardAddress": "0x..."  ← same contract
  "chainName": "ethereum-testnet-sepolia"

GitHub repo must have:
  - webhook pointing to your backend /webhooks/github
  - the secret matching GITHUB_WEBHOOK_SECRET
