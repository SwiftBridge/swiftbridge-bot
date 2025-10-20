// Minimal ABIs for contract interaction
export const USER_REGISTRY_ABI = [
  "function registerUsername(string memory username) external",
  "function updateUsername(string memory newUsername) external",
  "function getAddressByUsername(string memory username) external view returns (address)",
  "function getUsernameByAddress(address user) external view returns (string memory)",
  "function isUsernameRegistered(string memory username) external view returns (bool)",
  "function hasUsername(address user) external view returns (bool)",
];

export const ESCROW_MANAGER_ABI = [
  "function createBuyEscrow(address user, address token, uint256 amount, uint256 nairaAmount, string memory paymentReference) external returns (uint256)",
  "function createSellEscrow(address token, uint256 amount, uint256 nairaAmount, string memory paymentReference) external returns (uint256)",
  "function releaseEscrow(uint256 escrowId) external",
  "function cancelEscrow(uint256 escrowId) external",
  "function getEscrow(uint256 escrowId) external view returns (tuple(uint256 id, address user, address token, uint256 amount, uint256 nairaAmount, uint8 escrowType, uint8 status, uint256 createdAt, uint256 expiresAt, string paymentReference, address disputedBy))",
  "function getUserEscrows(address user) external view returns (uint256[] memory)",
];

export const P2P_TRANSFER_ABI = [
  "function sendToUsername(string memory toUsername, address token, uint256 amount, string memory message) external returns (uint256)",
  "function claimPendingTransfers() external returns (uint256[] memory)",
  "function getPendingTransferCount(string memory username) external view returns (uint256)",
  "function getTransfer(uint256 transferId) external view returns (tuple(uint256 id, address from, string toUsername, address toAddress, address token, uint256 amount, uint256 timestamp, bool claimed, string message))",
];

export const SWAP_ROUTER_ABI = [
  "function swapExactTokensForTokens(address tokenIn, address tokenOut, uint256 amountIn, uint256 amountOutMinimum, uint24 poolFee) external returns (uint256)",
  "function swapExactETHForTokens(address tokenOut, uint256 amountOutMinimum, uint24 poolFee) external payable returns (uint256)",
  "function getQuote(address tokenIn, address tokenOut, uint256 amountIn, uint24 poolFee) external returns (uint256)",
  "function getBestPoolFee(address tokenIn, address tokenOut, uint256 amountIn) external returns (uint24 bestFee, uint256 bestAmountOut)",
];

export const ERC20_ABI = [
  "function balanceOf(address account) external view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function decimals() external view returns (uint8)",
  "function symbol() external view returns (string)",
];

// Common token addresses on Base Sepolia
export const TOKENS = {
  USDT: '0x...',  // Add actual Base Sepolia USDT address
  USDC: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
  WETH: '0x4200000000000000000000000000000000000006',
  ETH: '0x0000000000000000000000000000000000000000', // Native ETH
};

export const TOKEN_DECIMALS: { [key: string]: number } = {
  USDT: 6,
  USDC: 6,
  WETH: 18,
  ETH: 18,
};