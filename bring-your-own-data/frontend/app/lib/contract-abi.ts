// MergeReward Smart Contract ABI
export const MERGE_REWARD_ABI = [
  // ── Maintainer ──────────────────────────────────────────────────────────
  {
    name: 'createBounty',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'repoId', type: 'string' },
      { name: 'issueNumber', type: 'uint256' },
      { name: 'ttlSeconds', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'cancelBounty',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'repoId', type: 'string' },
      { name: 'issueNumber', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'refundExpiredBounty',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'repoId', type: 'string' },
      { name: 'issueNumber', type: 'uint256' },
    ],
    outputs: [],
  },

  // ── Developer ───────────────────────────────────────────────────────────
  {
    name: 'claimIssue',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'repoId', type: 'string' },
      { name: 'issueNumber', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    name: 'withdraw',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    name: 'withdrawTo',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'recipient', type: 'address' }],
    outputs: [],
  },

  // ── Views ────────────────────────────────────────────────────────────────
  {
    name: 'getBounty',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'repoId', type: 'string' },
      { name: 'issueNumber', type: 'uint256' },
    ],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'maintainer', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'claimer', type: 'address' },
          { name: 'released', type: 'bool' },
          { name: 'refunded', type: 'bool' },
          { name: 'expiresAt', type: 'uint256' },
        ],
      },
    ],
  },
  {
    name: 'getBountyById',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'bountyId', type: 'bytes32' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'maintainer', type: 'address' },
          { name: 'amount', type: 'uint256' },
          { name: 'claimer', type: 'address' },
          { name: 'released', type: 'bool' },
          { name: 'refunded', type: 'bool' },
          { name: 'expiresAt', type: 'uint256' },
        ],
      },
    ],
  },
  {
    name: 'getBalance',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'developer', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'developerBalances',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'FEE_BPS',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },

  // ── Events ───────────────────────────────────────────────────────────────
  {
    name: 'BountyCreated',
    type: 'event',
    inputs: [
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'repoId', type: 'string', indexed: false },
      { name: 'issueNumber', type: 'uint256', indexed: false },
      { name: 'maintainer', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'expiresAt', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'IssueClaimed',
    type: 'event',
    inputs: [
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'claimer', type: 'address', indexed: true },
    ],
  },
  {
    name: 'BountyReleased',
    type: 'event',
    inputs: [
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'developer', type: 'address', indexed: true },
      { name: 'payout', type: 'uint256', indexed: false },
      { name: 'fee', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'DeveloperFunded',
    type: 'event',
    inputs: [
      { name: 'developer', type: 'address', indexed: true },
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'newBalance', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'DeveloperWithdrew',
    type: 'event',
    inputs: [
      { name: 'developer', type: 'address', indexed: true },
      { name: 'recipient', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'BountyCancelled',
    type: 'event',
    inputs: [
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'maintainer', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'BountyRefunded',
    type: 'event',
    inputs: [
      { name: 'bountyId', type: 'bytes32', indexed: true },
      { name: 'maintainer', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
] as const;
