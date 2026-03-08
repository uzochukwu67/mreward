import { useState, useEffect } from 'react';
import { bountyApi } from '~/lib/api-client';
import type { Bounty } from '~/lib/api-types';

export function useBounties() {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    bountyApi.listBounties()
      .then(setBounties)
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  return { bounties, isLoading, error, refetch: () => {
    setIsLoading(true);
    bountyApi.listBounties()
      .then(setBounties)
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false));
  }};
}
