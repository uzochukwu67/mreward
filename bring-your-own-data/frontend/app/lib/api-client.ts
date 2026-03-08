// API client for MergeReward backend
import { env } from './env';
import type { 
  User, 
  Bounty, 
  CreateBountyRequest, 
  CreateBountyResponse,
  ClaimBountyRequest 
} from './api-types';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${env.apiBase}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = 'Request failed';
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      errorMessage = response.statusText || errorMessage;
    }
    throw new ApiError(response.status, errorMessage);
  }

  return response.json();
}

// Auth API
export const authApi = {
  startGitHubOAuth() {
    window.location.href = `${env.apiBase}/auth/github`;
  },

  async getMe(): Promise<User | null> {
    try {
      return await fetchApi<User>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    await fetch(`${env.apiBase}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  },
};

// Developer API
export const developerApi = {
  async getProfile(): Promise<User> {
    return fetchApi<User>('/developers/me');
  },

  async updateWallet(walletAddress: string): Promise<{ status: string; walletAddress: string }> {
    return fetchApi('/developers/me/wallet', {
      method: 'PATCH',
      body: JSON.stringify({ walletAddress }),
    });
  },

  async startStripeOnboarding(
    githubLogin: string,
    returnUrl: string,
    refreshUrl: string
  ): Promise<{ stripeAccountId: string; onboardingUrl: string }> {
    return fetchApi('/developers/stripe/onboard', {
      method: 'POST',
      body: JSON.stringify({ githubLogin, returnUrl, refreshUrl }),
    });
  },
};

// Bounty API
export const bountyApi = {
  async getBounty(bountyId: string): Promise<Bounty> {
    return fetchApi<Bounty>(`/bounties/${bountyId}`);
  },

  async listBounties(): Promise<Bounty[]> {
    const res = await fetchApi<{ bounties: Bounty[] }>('/bounties');
    return res.bounties ?? [];
  },

  async findBounty(repoId: string, issueNumber: number): Promise<{ bounty: Bounty | null }> {
    const params = new URLSearchParams({ repoId, issueNumber: issueNumber.toString() });
    return fetchApi<{ bounty: Bounty | null }>(`/bounties?${params}`);
  },

  async createBounty(request: CreateBountyRequest): Promise<CreateBountyResponse> {
    return fetchApi<CreateBountyResponse>('/bounties', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  async claimBounty(request: ClaimBountyRequest): Promise<{ status: string }> {
    return fetchApi<{ status: string }>('/bounties/claim', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  async confirmOnchainFunding(bountyId: string, txHash: string): Promise<{ status: string }> {
    return fetchApi<{ status: string }>(`/bounties/${bountyId}/fund-onchain`, {
      method: 'POST',
      body: JSON.stringify({ txHash }),
    });
  },
};

export { ApiError };
