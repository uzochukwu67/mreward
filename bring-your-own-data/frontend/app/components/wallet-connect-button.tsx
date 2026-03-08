import { Button } from './ui/button/button';
import { Wallet } from 'lucide-react';
import { useWallet } from '~/hooks/use-wallet';

export function WalletConnectButton() {
  const { address, isConnected, isConnecting, connect, disconnect, error } = useWallet();

  if (isConnected && address) {
    return (
      <Button variant="outline" onClick={disconnect} style={{ width: '100%' }}>
        <Wallet />
        {address.slice(0, 6)}...{address.slice(-4)}
      </Button>
    );
  }

  return (
    <Button onClick={connect} disabled={isConnecting} style={{ width: '100%' }}>
      <Wallet />
      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
    </Button>
  );
}
