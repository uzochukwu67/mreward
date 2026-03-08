# MergeReward Demo Setup Guide

## 🚀 Quick Start Demo

This guide shows how to run a complete MergeReward demo for your hackathon.

## ✅ Current Status

- **Backend API**: ✅ Running on http://localhost:8080
- **Go**: ✅ Installed 
- **Foundry**: ✅ Installed (works in Git Bash)
- **Contracts**: ✅ Compile successfully

## 🛠️ Manual Setup Steps

### 1. Open Git Bash Terminal

**Important**: Use Git Bash (MINGW64) - NOT PowerShell for consistency.

```bash
# Navigate to project
cd ~/OneDrive/Documents/blockchain/mergereward/bring-your-own-data
```

### 2. Start Local Blockchain

```bash
cd contracts
anvil --fork-url https://ethereum-sepolia-rpc.publicnode.com --port 8545 --accounts 10 --balance 100
```

Keep this terminal open. Anvil will show you the available accounts and private keys.

### 3. Deploy Smart Contract (New Terminal)

Open a new Git Bash terminal:

```bash
cd ~/OneDrive/Documents/blockchain/mergereward/bring-your-own-data/contracts

# Set environment variables
export PRIVATE_KEY=0xaa
export FEE_RECIPIENT=0xf39Fd6e.....cffFb92266

# Deploy contract
forge script scripts/DeployMergeReward.s.sol --rpc-url http://localhost:8545 --broadcast
```

**Save the deployed contract address!** You'll see output like:
```
MergeReward deployed at: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Set Up CRE Workflow (New Terminal)

```bash
cd ~/OneDrive/Documents/blockchain/mergereward/bring-your-own-data/workflow-go

# Install dependencies
go mod tidy

# Simulate the workflow (this tests the CRE logic)
cre workflow simulate mergereward
```

### 5. Test API Endpoints

The backend is already running! Test these endpoints:

#### Health Check
```bash
curl http://localhost:8080/healthz
# Response: ok
```

# Run CRE
 cre workflow simulate mergereward/. --target staging-settings
✓ Workflow compiled
! Secret "BACKEND_TOKEN" uses itself as the env var name — this is fragile and may cause confusion. Consider using a distinct env var name (e.g. "CRE_BACKEND_TOKEN").    
! Secret "GITHUB_TOKEN" uses itself as the env var name — this is fragile and may cause confusion. Consider using a distinct env var name (e.g. "CRE_GITHUB_TOKEN").      
2026-03-07T20:43:43Z [SIMULATION] Simulator Initialized

2026-03-07T20:43:43Z [SIMULATION] Running trigger trigger=cron-trigger@1.0.0
2026-03-07T20:43:44Z [USER LOG] msg="mergereward: cron tick — polling for pending payouts"
2026-03-07T20:43:44Z [USER LOG] msg="pending payouts response" count=0
2026-03-07T20:43:44Z [USER LOG] msg="pending events" count=0

✓ Workflow Simulation Result:

2026-03-07T20:43:45Z [SIMULATION] Execution finished signal received
2026-03-07T20:43:45Z [SIMULATION] Skipping WorkflowEngineV2

╭──────────────────────────────────────────────────────╮
│ Simulation complete! Ready to deploy your workflow?  │
│                                                      │
│ Run cre account access to request deployment access. │
╰──────────────────────────────────────────────────────╯

PC@DESKTOP-FIOBE46 MINGW64 ~/OneDrive/Documents/blockchain/mergereward/bring-your-own-data/workflow-go (main)
$ cre workflow simulate mergereward/. --target staging-settings
✓ Workflow compiled
! Secret "GITHUB_TOKEN" uses itself as the env var name — this is fragile and may cause confusion. Consider using a distinct env var name (e.g. "CRE_GITHUB_TOKEN").
! Secret "BACKEND_TOKEN" uses itself as the env var name — this is fragile and may cause confusion. Consider using a distinct env var name (e.g. "CRE_BACKEND_TOKEN").
2026-03-07T21:07:09Z [SIMULATION] Simulator Initialized

2026-03-07T21:07:09Z [SIMULATION] Running trigger trigger=cron-trigger@1.0.0
2026-03-07T21:07:09Z [USER LOG] msg="mergereward: cron tick — polling for pending payouts"
2026-03-07T21:07:09Z [USER LOG] msg="pending payouts response" count=0
2026-03-07T21:07:09Z [USER LOG] msg="pending events" count=0

✓ Workflow Simulation Result:
"processed 0/0 events"

2026-03-07T21:07:09Z [SIMULATION] Execution finished signal received
2026-03-07T21:07:09Z [SIMULATION] Skipping WorkflowEngineV2

╭──────────────────────────────────────────────────────╮
│ Simulation complete! Ready to deploy your workflow?  │
│                                                      │
│ Run cre account access to request deployment access. │
╰──────────────────────────────────────────────────────╯


#### Create a Bounty
```bash
curl -X POST http://localhost:8080/bounties \
  -H "Content-Type: application/json" \
  -d '{
    "repoId": "your-org/test-repo",
    "issueNumber": 1,
    "amountCents": 10000,
    "currency": "usd"
  }'
```

#### Get Bounty Status
```bash
curl "http://localhost:8080/bounties?repoId=your-org/test-repo&issueNumber=1"
```

## 🎯 Demo Flow to Test

### For Hackathon Demo:

1. **Create Bounty** (Maintainer):
   - Call POST /bounties with repo details
   - Fund with ETH via smart contract
   - Show bounty in "funded" status

2. **Claim Bounty** (Developer):
   - Developer calls POST /bounties/claim
   - Show "claimed" status with assignee

3. **Simulate PR Merge**:
   - Create a test PR on GitHub
   - Merge it with "Fixes #1" in description
   - Backend detects merge via webhook

4. **CRE Verification**:
   - CRE workflow verifies PR was actually merged
   - Calls releaseBounty() on smart contract
   - Developer's balance increases

5. **Withdraw Earnings**:
   - Developer calls withdraw() on contract
   - Show successful ETH transfer

## 📱 Simple Frontend

Create a basic React app with these pages:

### 1. Install Dependencies
```bash
npx create-react-app mergereward-frontend
cd mergereward-frontend
npm install ethers axios
```

### 2. Key Components

**App.js** - Main app with wallet connection
**BountyList.js** - Show available bounties
**CreateBounty.js** - Form to create new bounty
**MyEarnings.js** - Show developer's balance

### 3. Environment Variables (.env)
```
REACT_APP_API_URL=http://localhost:8080
REACT_APP_CONTRACT_ADDRESS=0xYourDeployedContract
REACT_APP_RPC_URL=http://localhost:8545
```

## 🔧 Contract ABI

Use this ABI for frontend ethers.js integration:

```javascript
const MERGE_REWARD_ABI = [
  {
    "name": "createBounty",
    "type": "function",
    "stateMutability": "payable",
    "inputs": [
      {"name": "repoId", "type": "string"},
      {"name": "issueNumber", "type": "uint256"},
      {"name": "ttlSeconds", "type": "uint256"}
    ]
  },
  {
    "name": "claimIssue",
    "type": "function", 
    "stateMutability": "nonpayable",
    "inputs": [
      {"name": "repoId", "type": "string"},
      {"name": "issueNumber", "type": "uint256"}
    ]
  },
  {
    "name": "withdraw",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": []
  },
  {
    "name": "getBalance",
    "type": "function",
    "stateMutability": "view",
    "inputs": [{"name": "developer", "type": "address"}],
    "outputs": [{"name": "", "type": "uint256"}]
  }
];
```

## 🌐 Demo URLs

- **Backend API**: http://localhost:8080
- **Local Blockchain**: http://localhost:8545  
- **Frontend**: http://localhost:3000 (once created)
- **WebSocket**: ws://localhost:8080/ws (for real-time updates)

## 🎪 Demo Script

For your hackathon presentation:

1. **Show the problem**: "GitHub contributors need better funding mechanisms"
2. **Show the solution**: Demo your MergeReward platform
3. **Live demo**: 
   - Create bounty for a real GitHub issue
   - Show contract interaction on blockchain explorer
   - Demonstrate the payout flow
4. **Explain the tech**: 
   - Chainlink CRE for decentralized verification
   - Smart contracts for trustless payments
   - GitHub webhook integration

## 🆘 Troubleshooting

**Backend not running?**
```bash
cd backend-go
go run ./cmd/server
```

**Contract deployment fails?**
- Check Anvil is running on port 8545
- Verify PRIVATE_KEY is set correctly
- Ensure account has enough ETH

**CRE workflow errors?**
- Check config.json has correct backendURL
- Verify GitHub token is set (if using real GitHub API)

## 🏁 Success Criteria

✅ Backend API responding  
✅ Smart contract deployed  
✅ Bounty creation works  
✅ Claim functionality works  
✅ WebSocket events firing  
✅ Frontend connects to wallet  
✅ End-to-end flow demonstrated  

Good luck with your hackathon demo! 🚀













































Issues & Recommendations
1. EVM Write Not Implemented ⚠️
The workflow has a TODO at files/workflow.go:83:

// ── TODO (on-chain mode): EVM write via KeystoneForwarder ────────────────
// For on-chain mode add a CRE EVM write step here that calls:
//   MergeReward.releaseBounty(bountyId, developerWallet)
To fix, you need to add an EVM write step using the CRE SDK:

// Example structure (pseudo-code)
evm := &evm.ChainWriter{}
evm.CallChain(
    config,
    runtime,
    &evm.WriteContracts{
        MergeReward: evm.Contract{
            Address: config.MergeRewardAddress,
            ABI:      mergeRewardABI,
        },
    },
    "releaseBounty",
    verified.BountyID,
    verified.DeveloperWallet,
).Await()
2. Configuration Gap
The files/config.json has placeholder values:

{
  "evms": [{
    "mergeRewardAddress": "0xYOUR_DEPLOYED_CONTRACT_ADDRESS"  // ← Needs actual address
  }]
}
3. Missing Chain Selector
The config needs chain selector for the target network. Add to config.json:

{
  "evms": [{
    "chainSelector": "16015286601757825753",  // Sepolia chain selector
    "mergeRewardAddress": "0x..."
  }]
}
4. Workflow Name Registration
The contract stores workflow name as bytes10 (line 43 in MergeReward.sol):

bytes10 public immutable workflowName;
Make sure your CRE workflow is registered with the matching name.

Summary
Your MergeReward implementation correctly uses Chainlink CRE for:

✅ Decentralized verification of PR merges (GitHub API calls inside TEE)
✅ Consensus on merge events before payment
✅ Confidentiality - GitHub tokens stored in TEE, never on-chain
✅ Access control - Only KeystoneForwarder can trigger releaseBounty()
Remaining work:

Implement the EVM write step in workflow.go
Deploy contract and update config.json with real addresses
Register and deploy the CRE workflow using cre workflow deploy
The architecture is sound - it just needs the EVM write implementation to complete the on-chain payment flo