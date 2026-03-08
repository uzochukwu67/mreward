import { useWallet } from '~/hooks/use-wallet';
import { useContractBalance } from '~/hooks/use-contract-balance';
import { Button } from './ui/button/button';
import { contractClient, parseContractError } from '~/lib/contract-client';
import { ethers } from 'ethers';
import { useState } from 'react';
import { toast } from 'sonner';
import { Wallet, TrendingUp } from 'lucide-react';
import styles from './balance-card.module.css';

export function BalanceCard() {
  const { address, isConnected } = useWallet();
  const { balance, isLoading } = useContractBalance(address);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  async function handleWithdraw() {
    if (!isConnected || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    try {
      setIsWithdrawing(true);
      const tx = await contractClient.withdraw();
      toast.info('Transaction submitted...');
      
      await tx.wait();
      toast.success('Withdrawal successful!');
    } catch (error: any) {
      const errorMsg = parseContractError(error);
      toast.error(errorMsg);
    } finally {
      setIsWithdrawing(false);
    }
  }

  if (!isConnected) {
    return (
      <div className={styles.balanceCard}>
        <div className={styles.balanceIcon}>
          <Wallet />
        </div>
        <div className={styles.balanceContent}>
          <div className={styles.balanceLabel}>Connect your wallet</div>
          <div className={styles.balanceDescription}>
            Connect your wallet to view your on-chain earnings
          </div>
        </div>
      </div>
    );
  }

  const balanceNum = parseFloat(balance);
  const balanceUsd = balanceNum * 3000; // Mock ETH price

  return (
    <div className={styles.balanceCard}>
      <div className={styles.balanceHeader}>
        <div className={styles.balanceIcon}>
          <TrendingUp />
        </div>
        <div className={styles.balanceInfo}>
          <div className={styles.balanceLabel}>Your Pending Earnings</div>
          {isLoading ? (
            <div className={styles.balanceValue}>Loading...</div>
          ) : (
            <>
              <div className={styles.balanceValue}>{parseFloat(balance).toFixed(4)} ETH</div>
              <div className={styles.balanceUsd}>≈ ${balanceUsd.toFixed(2)} USD</div>
            </>
          )}
        </div>
      </div>

      {balanceNum > 0 && (
        <Button
          onClick={handleWithdraw}
          disabled={isWithdrawing}
          style={{ marginTop: 'var(--space-4)', width: '100%' }}
        >
          {isWithdrawing ? 'Withdrawing...' : 'Withdraw to Wallet'}
        </Button>
      )}
    </div>
  );
}
