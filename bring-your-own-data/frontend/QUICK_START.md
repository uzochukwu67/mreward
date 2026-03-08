# MergeReward - Quick Start Guide

Get started with MergeReward in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- MetaMask browser extension
- Git & GitHub account
- MergeReward backend running (port 8080)
- MergeReward contract deployed

## 1. Environment Setup

Create `.env` file in project root:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
VITE_API_BASE=http://localhost:8080
VITE_CONTRACT_ADDRESS=0xYourContractAddress
VITE_CHAIN_ID=11155111
VITE_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

## 2. Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Application will start at `http://localhost:5173`

## 3. First-Time Setup

### For Developers

1. **Login**
   - Navigate to `/auth`
   - Click "Continue with GitHub"
   - Authorize the app

2. **Connect Wallet**
   - Click "Connect Wallet" in sidebar
   - Approve MetaMask connection
   - Switch to Ethereum Sepolia if prompted

3. **Save Wallet Address**
   - Go to Settings
   - Click "Use Connected" to auto-fill
   - Click "Save Wallet Address"

4. **Browse Issues**
   - Go to "Browse Issues"
   - Find an issue you want to work on
   - Click "Apply for Issue"

5. **Submit PR**
   - Work on the issue
   - Include "Closes #<issue_number>" in PR description
   - Submit PR to GitHub

6. **Get Paid**
   - When PR is merged, CRE triggers payment
   - Check balance in sidebar
   - Click "Withdraw to Wallet" when ready

### For Maintainers

1. **Login & Connect Wallet** (same as developer)

2. **Register Project**
   - Go to "My Projects"
   - Click "Register Project"
   - Enter GitHub repo (owner/repo)
   - Set initial funding
   - Connect GitHub webhook

3. **Create Bounty**
   - Go to "My Projects" → "Manage Issues"
   - Click "New Bounty Issue"
   - Enter issue details & amount
   - Click "Create Bounty"

4. **Fund On-Chain**
   - Modal opens automatically
   - Enter ETH amount (suggested value shown)
   - Set expiry days
   - Click "Fund Bounty"
   - Approve in MetaMask

5. **Review Applications**
   - Go to "My Projects" → "Manage Issues"
   - Click on issue → "Review Applications"
   - Approve best applicant

6. **Monitor Progress**
   - Watch for PR merge notification
   - CRE automatically triggers payment
   - Developer's balance credited

## 4. Key URLs

| Page | URL | Purpose |
|------|-----|---------|
| Landing | `/` | Home page |
| Login | `/auth` | GitHub OAuth |
| Dashboard | `/dashboard` | Overview |
| Projects | `/dashboard/projects` | Manage repos |
| Browse | `/dashboard/browse` | Find issues |
| Settings | `/dashboard/settings` | Configure wallet |

## 5. Common Tasks

### Check Your Balance

```typescript
// Balance shown in sidebar automatically
// Or programmatically:
import { contractClient } from '~/lib/contract-client';

const balance = await contractClient.getBalance('0xYourAddress');
console.log(`Balance: ${balance} ETH`);
```

### Withdraw Earnings

```typescript
// Click "Withdraw to Wallet" in sidebar
// Or programmatically:
import { contractClient } from '~/lib/contract-client';

const tx = await contractClient.withdraw();
await tx.wait();
console.log('Withdrawn!');
```

### Listen to Events

```typescript
import { listenToContractEvents } from '~/lib/contract-client';

const cleanup = listenToContractEvents({
  onDeveloperFunded: (developer, bountyId, amount, newBalance) => {
    console.log(`Earned ${amount} wei!`);
  },
  onDeveloperWithdrew: (developer, recipient, amount) => {
    console.log(`Withdrew ${amount} wei`);
  },
});

// Cleanup when done
cleanup();
```

### Check Bounty Status

```typescript
import { bountyApi } from '~/lib/api-client';
import { getBountyDisplayStatus } from '~/lib/api-types';

const { bounty } = await bountyApi.findBounty('owner/repo', 42);
if (bounty) {
  console.log(getBountyDisplayStatus(bounty));
}
```

## 6. Troubleshooting

### Wallet Won't Connect

- Ensure MetaMask is installed
- Check you're on the correct network (Sepolia)
- Try refreshing the page

### Balance Shows 0

- Ensure you have a merged PR
- Wait for CRE verification (can take 1-2 min)
- Check contract on block explorer

### Withdrawal Fails

- Ensure balance > 0
- Check you have enough ETH for gas
- Verify you're on the correct network

### Backend Connection Error

- Verify `VITE_API_BASE` is correct
- Check backend is running
- Check CORS settings

## 7. Development Commands

```bash
# Start dev server
npm run dev

# Type check
npm run typecheck

# Build for production
npm run build

# Start production server
npm run start
```

## 8. Network Info

### Ethereum Sepolia

- Chain ID: `11155111`
- RPC: `https://ethereum-sepolia-rpc.publicnode.com`
- Explorer: `https://sepolia.etherscan.io`
- Faucet: `https://sepoliafaucet.com`

### Base Sepolia

- Chain ID: `84532`
- RPC: `https://sepolia.base.org`
- Explorer: `https://sepolia.basescan.org`
- Faucet: `https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet`

## 9. Support

- **Docs:** See `MERGEREWARD_INTEGRATION.md`
- **Implementation:** See `IMPLEMENTATION_SUMMARY.md`
- **Issues:** Check browser console & MetaMask

## 10. Example Workflow

```
┌─────────────────┐
│ 1. Login (Auth) │
└────────┬────────┘
         │
┌────────▼────────────┐
│ 2. Connect Wallet   │
└────────┬────────────┘
         │
┌────────▼──────────────┐
│ 3. Save Wallet Addr   │
└────────┬──────────────┘
         │
┌────────▼─────────────┐     ┌──────────────────┐
│ 4. Browse Issues     │────►│ Developer Flow   │
└──────────────────────┘     └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 5. Apply for     │
                             │    Issue         │
                             └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 6. Get Approved  │
                             └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 7. Submit PR     │
                             └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 8. PR Merged     │
                             │    → CRE         │
                             └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 9. Balance +ETH  │
                             └────────┬─────────┘
                                      │
                             ┌────────▼─────────┐
                             │ 10. Withdraw 💰  │
                             └──────────────────┘
```

---

**Ready to earn crypto for coding? Start at `/auth` and connect your GitHub!**
