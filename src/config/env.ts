import dotenv from 'dotenv';

dotenv.config();

export const config = {
  botToken: process.env.BOT_TOKEN || '',
  rpcUrl: process.env.RPC_URL || 'https://sepolia.base.org',
  chainId: parseInt(process.env.CHAIN_ID || '84532'),
  operatorPrivateKey: process.env.OPERATOR_PRIVATE_KEY || '',
  
  contracts: {
    userRegistry: process.env.USER_REGISTRY_ADDRESS || '',
    escrowManager: process.env.ESCROW_MANAGER_ADDRESS || '',
    p2pTransfer: process.env.P2P_TRANSFER_ADDRESS || '',
    swapRouter: process.env.SWAP_ROUTER_ADDRESS || '',
  },
  
  exchangeRateApiKey: process.env.EXCHANGE_RATE_API_KEY || '',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  adminUserIds: process.env.ADMIN_USER_IDS 
    ? process.env.ADMIN_USER_IDS.split(',').map(id => parseInt(id.trim()))
    : [],
};

// Validate required env variables
const requiredEnvVars = [
  'BOT_TOKEN',
  'OPERATOR_PRIVATE_KEY',
  'USER_REGISTRY_ADDRESS',
  'ESCROW_MANAGER_ADDRESS',
  'P2P_TRANSFER_ADDRESS',
  'SWAP_ROUTER_ADDRESS',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}