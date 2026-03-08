import { useState, useEffect } from 'react';
import { contractClient } from '~/lib/contract-client';
import { listenToContractEvents } from '~/lib/contract-client';

export function useContractBalance(walletAddress: string | null) {
  const [balance, setBalance] = useState<string>('0');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setBalance('0');
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    async function loadBalance() {
      if (!walletAddress) return;
      
      try {
        setIsLoading(true);
        const balanceEth = await contractClient.getBalance(walletAddress);
        if (isMounted) {
          setBalance(balanceEth);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to load balance');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBalance();

    // Listen for balance changes
    const cleanup = listenToContractEvents({
      onDeveloperFunded: (developer, bountyId, amount, newBalance) => {
        if (developer.toLowerCase() === walletAddress.toLowerCase()) {
          setBalance(newBalance.toString());
        }
      },
      onDeveloperWithdrew: (developer, recipient, amount) => {
        if (developer.toLowerCase() === walletAddress.toLowerCase()) {
          loadBalance(); // Reload balance after withdrawal
        }
      },
    });

    return () => {
      isMounted = false;
      cleanup();
    };
  }, [walletAddress]);

  return { balance, isLoading, error };
}
