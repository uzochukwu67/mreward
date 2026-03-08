# MergeReward Integration Guide

This document describes the MergeReward integration implemented in this application.

## Overview

MergeReward is a GitHub-integrated developer funding platform that allows maintainers to create bounties for GitHub issues and developers to earn cryptocurrency (ETH) by solving them. When a PR is merged, payment is automatically triggered via Chainlink Runtime Environment (CRE) and smart contracts.

## Architecture

```
Frontend (React Router v7)
    ↓
Backend API (Go, port 8080)
    ↓
Smart Contract (Ethereum Sepolia / Base Sepolia)
```

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Backend API
VITE_API_BASE=http://localhost:8080

# Smart Contract
VITE_CONTRACT_ADDRESS=0x... # Your deployed MergeReward contract address
VITE_CHAIN_ID=11155111 # Ethereum Sepolia (or 84532 for Base Sepolia)
VITE_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# WalletConnect (optional, for mobile wallet support)
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

## Key Features Implemented

### 1. **Authentication**
- GitHub OAuth flow via `/auth/github`
- Session management with HttpOnly cookies
- Auto-redirect after OAuth callback

### 2. **Wallet Connection**
- MetaMask integration via ethers.js v6
- Auto-detection of connected wallet
- Chain switching support (Ethereum Sepolia / Base Sepolia)
- Real-time account and network change detection

### 3. **Smart Contract Integration**
- Read-only contract calls (balance, bounty info)
- Write operations (create bounty, claim, withdraw)
- Event listeners for real-time updates
- Error handling with user-friendly messages

### 4. **Developer Features**
- View on-chain balance
- Withdraw earnings to wallet
- Claim issues (on-chain and off-chain)
- Track PR merge status
- Real-time payment notifications

### 5. **Maintainer Features**
- Register GitHub repositories
- Create bounty issues
- Fund bounties on-chain or via Stripe
- Review developer applications
- Track bounty status

### 6. **Real-Time Updates**
- WebSocket connection for live events
- PR merge notifications
- Bounty status changes
- Payment confirmations

## Code Structure

```
app/
├── lib/
│   ├── env.ts                  # Environment configuration
│   ├── api-types.ts            # TypeScript types for API
│   ├── api-client.ts           # Backend API client
│   ├── contract-abi.ts         # Smart contract ABI
│   ├── contract-client.ts      # Smart contract interaction layer
│   └── websocket-client.ts     # WebSocket client for real-time updates
├── hooks/
│   ├── use-wallet.ts           # Wallet connection hook
│   └── use-contract-balance.ts # On-chain balance hook
├── components/
│   ├── wallet-connect-button.tsx  # Wallet connection UI
│   ├── balance-card.tsx           # Balance display + withdraw
│   └── fund-bounty-modal.tsx      # On-chain funding modal
└── routes/
    ├── auth.tsx                # GitHub OAuth login
    ├── dashboard.tsx           # Main dashboard
    ├── dashboard.projects.tsx  # Project management
    ├── dashboard.browse.tsx    # Browse available issues
    └── dashboard.settings.tsx  # Wallet & account settings
```

## API Endpoints Used

### Authentication
- `GET /auth/github` - Start GitHub OAuth
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout

### Developer
- `GET /developers/me` - Get developer profile
- `PATCH /developers/me/wallet` - Save wallet address
- `POST /developers/stripe/onboard` - Start Stripe onboarding (if enabled)

### Bounties
- `GET /bounties?repoId=...&issueNumber=...` - Find bounty
- `GET /bounties/{id}` - Get bounty by ID
- `POST /bounties` - Create bounty
- `POST /bounties/claim` - Claim bounty

### WebSocket
- `GET /ws` - WebSocket connection for real-time events

## Smart Contract Functions

### Read-Only
- `getBalance(address)` - Get developer's pending earnings
- `getBounty(repoId, issueNumber)` - Get bounty data
- `getBountyById(bountyId)` - Get bounty by ID

### Write Operations
- `createBounty(repoId, issueNumber, ttlSeconds)` - Fund bounty (payable)
- `claimIssue(repoId, issueNumber)` - Claim issue
- `withdraw()` - Withdraw all earnings to connected wallet
- `withdrawTo(recipient)` - Withdraw to specific address
- `cancelBounty(repoId, issueNumber)` - Cancel before claimed
- `refundExpiredBounty(repoId, issueNumber)` - Refund after expiry

## Payment Flow

### On-Chain Mode (Default)

1. **Maintainer creates bounty:**
   - POST `/bounties` → Get `bountyId`
   - Call `contract.createBounty(repoId, issueNumber, ttlSeconds, { value: ethAmount })`
   - ETH locked in contract

2. **Developer claims issue:**
   - POST `/bounties/claim` → Off-chain claim
   - (Optional) Call `contract.claimIssue(repoId, issueNumber)` → On-chain claim

3. **Developer submits PR:**
   - PR body must contain "Closes #<issueNumber>"
   - PR gets merged → GitHub webhook fires

4. **Automatic payout:**
   - Backend detects merge → Sends to CRE
   - CRE verifies via GitHub API consensus
   - CRE calls `contract.releaseBounty(bountyId, developerAddress)`
   - ETH credited to developer's balance

5. **Developer withdraws:**
   - Call `contract.withdraw()` → ETH sent to wallet
   - Multiple bounties accumulate → Single withdrawal

### Stripe Mode (Optional)

If backend has Stripe configured:
1. Maintainer redirected to Stripe Checkout
2. Payment processed by Stripe
3. PR merged → Backend initiates Stripe transfer to developer's Connect account

## Event Handling

### WebSocket Events

```typescript
ws.on(event => {
  switch (event.type) {
    case 'pr.merged':
      // PR merged and matched to bounty
      break;
    case 'bounty.paid':
      // Payment completed
      break;
    case 'bounty.claimed':
      // Developer claimed bounty
      break;
    // ... more events
  }
});
```

### Smart Contract Events

```typescript
contract.on('DeveloperFunded', (developer, bountyId, amount, newBalance) => {
  // Earnings credited
});

contract.on('DeveloperWithdrew', (developer, recipient, amount) => {
  // Withdrawal completed
});
```

## Error Handling

### API Errors
- 400: Invalid request
- 401: Not authenticated
- 404: Resource not found
- 409: Conflict (already claimed, etc.)
- 500: Server error

### Contract Errors
- `BountyAlreadyExists`: Bounty exists for this issue
- `AlreadyClaimed`: Issue already claimed
- `NothingToWithdraw`: No earnings to withdraw
- `WithdrawFailed`: Transfer failed
- `Unauthorized`: Not authorized

## Testing

### Prerequisites
1. Deploy MergeReward contract to Sepolia/Base Sepolia
2. Start backend server on port 8080
3. Configure environment variables

### Test Flow
1. Navigate to `/auth`
2. Login with GitHub
3. Connect MetaMask wallet
4. View balance in sidebar
5. Browse issues and apply
6. Test withdrawal (if balance > 0)

## Security Notes

- Never expose private keys or seed phrases
- Always validate wallet addresses (0x + 40 hex chars)
- Use HTTPS in production
- Verify contract address before transactions
- Double-check chain ID before signing

## Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Smart contract deployed to target network
- [ ] Environment variables configured
- [ ] GitHub App created and configured
- [ ] Webhook endpoints secured
- [ ] SSL/TLS certificates installed
- [ ] DNS records configured
- [ ] Error monitoring enabled
- [ ] Analytics tracking added

## Resources

- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [React Router Documentation](https://reactrouter.com/)
- [MetaMask Developer Docs](https://docs.metamask.io/)
- [Chainlink Documentation](https://docs.chain.link/)

## Support

For issues or questions:
- Check the contract ABI in `app/lib/contract-abi.ts`
- Review API types in `app/lib/api-types.ts`
- Inspect WebSocket events in browser DevTools
- Check contract events on block explorer

---

**Last Updated:** March 2026
**Integration Version:** 1.0.0
