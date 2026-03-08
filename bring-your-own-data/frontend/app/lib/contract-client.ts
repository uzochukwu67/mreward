// Smart contract interaction layer
import { ethers } from 'ethers';
import { env } from './env';
import { MERGE_REWARD_ABI } from './contract-abi';

export interface BountyData {
  maintainer: string;
  amount: bigint;
  claimer: string;
  released: boolean;
  refunded: boolean;
  expiresAt: bigint;
}

// Compute bountyId the same way the contract does
export function computeBountyId(repoId: string, issueNumber: number): string {
  return ethers.solidityPackedKeccak256(
    ['string', 'uint256'],
    [repoId, issueNumber]
  );
}

// Get read-only contract instance (no wallet needed)
export function getReadOnlyContract() {
  const provider = new ethers.JsonRpcProvider(env.rpcUrl);
  return new ethers.Contract(env.contractAddress, MERGE_REWARD_ABI, provider);
}

// Get contract instance with signer (requires wallet)
export async function getContractWithSigner() {
  if (!window.ethereum) {
    throw new Error('No Ethereum wallet detected. Please install MetaMask.');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(env.contractAddress, MERGE_REWARD_ABI, signer);
}

// Contract interaction functions
export const contractClient = {
  // Read-only functions
  async getBounty(repoId: string, issueNumber: number): Promise<BountyData> {
    const contract = getReadOnlyContract();
    return contract.getBounty(repoId, issueNumber);
  },

  async getBountyById(bountyId: string): Promise<BountyData> {
    const contract = getReadOnlyContract();
    return contract.getBountyById(bountyId);
  },

  async getBalance(address: string): Promise<string> {
    const contract = getReadOnlyContract();
    const balanceWei: bigint = await contract.getBalance(address);
    return ethers.formatEther(balanceWei);
  },

  async getFeePercentage(): Promise<number> {
    const contract = getReadOnlyContract();
    const feeBps: bigint = await contract.FEE_BPS();
    return Number(feeBps) / 100; // Convert basis points to percentage
  },

  // Write functions (require wallet)
  async createBounty(
    repoId: string,
    issueNumber: number,
    ttlSeconds: number,
    ethAmount: string
  ): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.createBounty(repoId, issueNumber, ttlSeconds, {
      value: ethers.parseEther(ethAmount),
    });
  },

  async claimIssue(
    repoId: string,
    issueNumber: number
  ): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.claimIssue(repoId, issueNumber);
  },

  async withdraw(): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.withdraw();
  },

  async withdrawTo(recipient: string): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.withdrawTo(recipient);
  },

  async cancelBounty(
    repoId: string,
    issueNumber: number
  ): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.cancelBounty(repoId, issueNumber);
  },

  async refundExpiredBounty(
    repoId: string,
    issueNumber: number
  ): Promise<ethers.ContractTransactionResponse> {
    const contract = await getContractWithSigner();
    return contract.refundExpiredBounty(repoId, issueNumber);
  },
};

// Event listener helpers
export function listenToContractEvents(handlers: {
  onDeveloperFunded?: (developer: string, bountyId: string, amount: bigint, newBalance: bigint) => void;
  onDeveloperWithdrew?: (developer: string, recipient: string, amount: bigint) => void;
  onBountyCreated?: (bountyId: string, repoId: string, issueNumber: bigint, maintainer: string, amount: bigint, expiresAt: bigint) => void;
  onIssueClaimed?: (bountyId: string, claimer: string) => void;
  onBountyReleased?: (bountyId: string, developer: string, payout: bigint, fee: bigint) => void;
}) {
  const contract = getReadOnlyContract();

  if (handlers.onDeveloperFunded) {
    contract.on('DeveloperFunded', handlers.onDeveloperFunded);
  }
  if (handlers.onDeveloperWithdrew) {
    contract.on('DeveloperWithdrew', handlers.onDeveloperWithdrew);
  }
  if (handlers.onBountyCreated) {
    contract.on('BountyCreated', handlers.onBountyCreated);
  }
  if (handlers.onIssueClaimed) {
    contract.on('IssueClaimed', handlers.onIssueClaimed);
  }
  if (handlers.onBountyReleased) {
    contract.on('BountyReleased', handlers.onBountyReleased);
  }

  // Return cleanup function
  return () => {
    contract.removeAllListeners();
  };
}

// Helper to handle contract errors
export function parseContractError(error: any): string {
  if (error.code === 'ACTION_REJECTED') {
    return 'Transaction cancelled by user';
  }

  if (error.code === 'CALL_EXCEPTION') {
    const errorName = error.data?.errorName || 'Unknown error';
    
    const errorMessages: Record<string, string> = {
      BountyAlreadyExists: 'A bounty already exists for this issue',
      BountyNotFound: 'Bounty not found',
      BountyAlreadySettled: 'Bounty has already been paid or refunded',
      Unauthorized: 'You are not authorized for this action',
      NotExpiredYet: 'Bounty has not expired yet — refund not available',
      AlreadyClaimed: 'This issue is already claimed',
      ZeroAmount: 'Must send ETH to create a bounty',
      NothingToWithdraw: 'No earnings to withdraw',
      WithdrawFailed: 'Withdrawal failed — please try again',
    };

    return errorMessages[errorName] || `Contract error: ${errorName}`;
  }

  return error.message || 'Transaction failed';
}
