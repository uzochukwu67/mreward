import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { env } from '~/lib/env';

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  useEffect(() => {
    // Check if already connected
    checkConnection();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  async function checkConnection() {
    if (!window.ethereum) return;

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();
      
      if (accounts.length > 0) {
        const network = await provider.getNetwork();
        setState({
          address: accounts[0].address,
          chainId: Number(network.chainId),
          isConnected: true,
          isConnecting: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('Failed to check wallet connection:', error);
    }
  }

  function handleAccountsChanged(accounts: string[]) {
    if (accounts.length === 0) {
      // User disconnected
      setState({
        address: null,
        chainId: null,
        isConnected: false,
        isConnecting: false,
        error: null,
      });
    } else {
      // User switched accounts
      setState(prev => ({
        ...prev,
        address: accounts[0],
        isConnected: true,
        error: null,
      }));
    }
  }

  function handleChainChanged(chainIdHex: string) {
    const chainId = parseInt(chainIdHex, 16);
    setState(prev => ({ ...prev, chainId }));
    
    // Reload on chain change (recommended by MetaMask)
    window.location.reload();
  }

  async function connect(): Promise<void> {
    if (!window.ethereum) {
      setState(prev => ({
        ...prev,
        error: 'No Ethereum wallet detected. Please install MetaMask.',
      }));
      throw new Error('No Ethereum wallet detected');
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();

      setState({
        address: accounts[0],
        chainId: Number(network.chainId),
        isConnected: true,
        isConnecting: false,
        error: null,
      });

      // Check if on correct chain
      if (Number(network.chainId) !== env.chainId) {
        await switchChain();
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error.message || 'Failed to connect wallet',
      }));
      throw error;
    }
  }

  async function switchChain(): Promise<void> {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${env.chainId.toString(16)}` }],
      });
    } catch (error: any) {
      // Chain doesn't exist, try to add it
      if (error.code === 4902) {
        await addChain();
      } else {
        throw error;
      }
    }
  }

  async function addChain(): Promise<void> {
    if (!window.ethereum) return;

    const chainParams = getChainParams(env.chainId);
    
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [chainParams],
    });
  }

  async function disconnect(): Promise<void> {
    setState({
      address: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      error: null,
    });
  }

  return {
    ...state,
    connect,
    disconnect,
    switchChain,
  };
}

function getChainParams(chainId: number) {
  const chains: Record<number, any> = {
    // Ethereum Sepolia
    11155111: {
      chainId: '0xaa36a7',
      chainName: 'Ethereum Sepolia',
      nativeCurrency: {
        name: 'Ethereum',
        symbol: 'ETH',
        decimals: 18,
      },
      rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
      blockExplorerUrls: ['https://sepolia.etherscan.io'],
    },
    // Base Sepolia
    84532: {
      chainId: '0x14a34',
      chainName: 'Base Sepolia',
      nativeCurrency: {
        name: 'Ethereum',
        symbol: 'ETH',
        decimals: 18,
      },
      rpcUrls: ['https://sepolia.base.org'],
      blockExplorerUrls: ['https://sepolia.basescan.org'],
    },
  };

  return chains[chainId];
}

// TypeScript declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
