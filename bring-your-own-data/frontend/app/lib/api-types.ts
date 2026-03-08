// Type definitions for MergeReward API

export interface User {
  githubLogin: string;
  githubId: number;
  stripeOnboarded: boolean;
  stripeEnabled: boolean;
  paymentMode: 'stripe' | 'onchain';
  walletAddress: string;
}

export interface MergedPR {
  repoId: string;
  prNumber: number;
  sha: string;
  author: string;
  mergedAt: string;
  body: string;
}

export interface Payout {
  developerGithubLogin: string;
  amountCents: number;
  currency: string;
  paymentMode: 'stripe' | 'onchain';
  stripeTransferId?: string;
  createdAt: string;
}

export interface Bounty {
  id: string;
  repoId: string;
  issueNumber: number;
  amountCents: number;
  currency: string;
  status: 'pending_payment' | 'pending_onchain' | 'funded' | 'paid';
  creatorGithubLogin: string;
  claimerGithubLogin: string;
  fundTxHash?: string;
  createdAt: string;
  mergedPr: MergedPR | null;
  payout: Payout | null;
}

export interface CreateBountyRequest {
  repoId: string;
  issueNumber: number;
  amountCents: number;
  currency: string;
  successUrl?: string;
  cancelUrl?: string;
}

export interface CreateBountyResponse {
  bountyId: string;
  paymentMode: 'stripe' | 'onchain';
  checkoutUrl?: string;
  checkoutId?: string;
  paymentStatus: string;
}

export interface ClaimBountyRequest {
  bountyId: string;
}

// WebSocket Event Types
export type WSEventType =
  | 'pr.merged'
  | 'pr.merged.unmatched'
  | 'pr.merged.unclaimed'
  | 'pr.merged.claimer_mismatch'
  | 'bounty.claimed'
  | 'bounty.paid'
  | 'developer.stripe.onboard'
  | 'cre.forwarded'
  | 'cre.error'
  | 'cre.config_missing'
  | 'ai.result'
  | 'ai.error';

export interface WSEvent {
  type: WSEventType;
  data: Record<string, any>;
}

// Helper to get display status
export function getBountyDisplayStatus(bounty: Bounty): string {
  if (bounty.status === 'paid') {
    return bounty.payout?.stripeTransferId
      ? 'Paid via Stripe'
      : 'Earned — withdraw from contract';
  }
  if (bounty.mergedPr) return 'PR merged — verifying';
  if (bounty.claimerGithubLogin) return `Claimed by @${bounty.claimerGithubLogin}`;
  if (bounty.status === 'funded') return 'Open — ready to claim';
  return 'Awaiting payment';
}

export type MergeStatus = 'not_merged' | 'merged_verifying' | 'verified_paid';

export function getMergeStatus(bounty: Bounty): MergeStatus {
  if (!bounty.mergedPr) return 'not_merged';
  if (!bounty.payout) return 'merged_verifying';
  return 'verified_paid';
}
