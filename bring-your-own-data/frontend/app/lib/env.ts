// Environment variables for MergeReward integration
export const env = {
  // Backend API
  apiBase: import.meta.env.VITE_API_BASE || "http://localhost:8080",
  
  // Smart Contract
  contractAddress: import.meta.env.VITE_CONTRACT_ADDRESS || "",
  chainId: parseInt(import.meta.env.VITE_CHAIN_ID || "11155111"), // Default: Ethereum Sepolia
  rpcUrl: import.meta.env.VITE_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
  
  // WalletConnect
  walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "",
} as const;
