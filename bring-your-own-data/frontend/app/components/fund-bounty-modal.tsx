import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog/dialog';
import { Button } from './ui/button/button';
import { Input } from './ui/input/input';
import { Label } from './ui/label/label';
import { contractClient, parseContractError } from '~/lib/contract-client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface FundBountyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bountyId: string;
  repoId: string;
  issueNumber: number;
  amountUsd: number;
}

export function FundBountyModal({
  open,
  onOpenChange,
  bountyId,
  repoId,
  issueNumber,
  amountUsd,
}: FundBountyModalProps) {
  const [ethAmount, setEthAmount] = useState('');
  const [ttlDays, setTtlDays] = useState('30');
  const [isFunding, setIsFunding] = useState(false);

  // Mock conversion rate
  const ethPrice = 3000;
  const suggestedEth = (amountUsd / ethPrice).toFixed(4);

  async function handleFund() {
    if (!ethAmount || parseFloat(ethAmount) <= 0) {
      toast.error('Please enter a valid ETH amount');
      return;
    }

    try {
      setIsFunding(true);
      const ttlSeconds = parseInt(ttlDays) * 24 * 60 * 60;
      
      const tx = await contractClient.createBounty(repoId, issueNumber, ttlSeconds, ethAmount);
      toast.info('Transaction submitted...');
      
      await tx.wait();
      toast.success('Bounty funded on-chain!');
      onOpenChange(false);
    } catch (error: any) {
      const errorMsg = parseContractError(error);
      toast.error(errorMsg);
    } finally {
      setIsFunding(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Fund Bounty On-Chain</DialogTitle>
          <DialogDescription>
            Send ETH to the smart contract to fund this bounty
          </DialogDescription>
        </DialogHeader>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div>
            <div style={{ fontSize: '14px', color: 'var(--color-neutral-11)', marginBottom: 'var(--space-2)' }}>
              <strong>Repository:</strong> {repoId}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--color-neutral-11)' }}>
              <strong>Issue:</strong> #{issueNumber}
            </div>
          </div>

          <div>
            <Label htmlFor="ethAmount">ETH Amount</Label>
            <Input
              id="ethAmount"
              type="number"
              step="0.0001"
              placeholder={suggestedEth}
              value={ethAmount}
              onChange={(e) => setEthAmount(e.target.value)}
            />
            <div style={{ fontSize: '12px', color: 'var(--color-neutral-11)', marginTop: 'var(--space-2)' }}>
              Suggested: {suggestedEth} ETH (≈ ${amountUsd} USD)
            </div>
          </div>

          <div>
            <Label htmlFor="ttlDays">Expiry (Days)</Label>
            <Input
              id="ttlDays"
              type="number"
              value={ttlDays}
              onChange={(e) => setTtlDays(e.target.value)}
            />
            <div style={{ fontSize: '12px', color: 'var(--color-neutral-11)', marginTop: 'var(--space-2)' }}>
              You can refund after this period if the issue isn't completed
            </div>
          </div>

          <Button onClick={handleFund} disabled={isFunding}>
            {isFunding && <Loader2 className="animate-spin" />}
            {isFunding ? 'Funding...' : 'Fund Bounty'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
