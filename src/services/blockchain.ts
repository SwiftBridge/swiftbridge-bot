import { ethers } from 'ethers';
import { config } from '../config/env';
import {
  USER_REGISTRY_ABI,
  ESCROW_MANAGER_ABI,
  P2P_TRANSFER_ABI,
  SWAP_ROUTER_ABI,
  ERC20_ABI,
} from '../config/contracts';
import logger from '../utils/logger';

class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private operatorWallet: ethers.Wallet;
  
  private userRegistry: ethers.Contract;
  private escrowManager: ethers.Contract;
  private p2pTransfer: ethers.Contract;
  private swapRouter: ethers.Contract;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.operatorWallet = new ethers.Wallet(config.operatorPrivateKey, this.provider);
    
    // Initialize contracts
    this.userRegistry = new ethers.Contract(
      config.contracts.userRegistry,
      USER_REGISTRY_ABI,
      this.operatorWallet
    );
    
    this.escrowManager = new ethers.Contract(
      config.contracts.escrowManager,
      ESCROW_MANAGER_ABI,
      this.operatorWallet
    );
    
    this.p2pTransfer = new ethers.Contract(
      config.contracts.p2pTransfer,
      P2P_TRANSFER_ABI,
      this.operatorWallet
    );
    
    this.swapRouter = new ethers.Contract(
      config.contracts.swapRouter,
      SWAP_ROUTER_ABI,
      this.operatorWallet
    );
    
    logger.info('Blockchain service initialized');
  }

  // User Registry Methods
  async registerUsername(username: string, userAddress: string): Promise<string> {
    try {
      const userWallet = new ethers.Wallet(ethers.Wallet.createRandom().privateKey, this.provider);
      const userRegistryWithSigner = this.userRegistry.connect(userWallet);
      
      const tx = await userRegistryWithSigner.registerUsername(username);
      const receipt = await tx.wait();
      
      logger.info(`Username registered: ${username} -> ${userAddress}`);
      return receipt.hash;
    } catch (error) {
      logger.error('Error registering username:', error);
      throw error;
    }
  }

  async isUsernameRegistered(username: string): Promise<boolean> {
    return await this.userRegistry.isUsernameRegistered(username);
  }

  async getAddressByUsername(username: string): Promise<string> {
    return await this.userRegistry.getAddressByUsername(username);
  }

  async hasUsername(address: string): Promise<boolean> {
    return await this.userRegistry.hasUsername(address);
  }

  // Escrow Methods
  async createBuyEscrow(
    userAddress: string,
    tokenAddress: string,
    amount: bigint,
    nairaAmount: number,
    paymentRef: string
  ): Promise<{ escrowId: bigint; txHash: string }> {
    try {
      // First approve tokens
      const token = new ethers.Contract(tokenAddress, ERC20_ABI, this.operatorWallet);
      const approveTx = await token.approve(config.contracts.escrowManager, amount);
      await approveTx.wait();
      
      // Create escrow
      const tx = await this.escrowManager.createBuyEscrow(
        userAddress,
        tokenAddress,
        amount,
        nairaAmount,
        paymentRef
      );
      
      const receipt = await tx.wait();
      
      // Get escrow ID from event
      const event = receipt.logs.find((log: any) => {
        try {
          return this.escrowManager.interface.parseLog(log)?.name === 'EscrowCreated';
        } catch {
          return false;
        }
      });
      
      const parsedEvent = this.escrowManager.interface.parseLog(event);
      const escrowId = parsedEvent?.args.escrowId;
      
      logger.info(`Buy escrow created: ${escrowId}`);
      return { escrowId, txHash: receipt.hash };
    } catch (error) {
      logger.error('Error creating buy escrow:', error);
      throw error;
    }
  }

  async releaseEscrow(escrowId: bigint): Promise<string> {
    try {
      const tx = await this.escrowManager.releaseEscrow(escrowId);
      const receipt = await tx.wait();
      
      logger.info(`Escrow released: ${escrowId}`);
      return receipt.hash;
    } catch (error) {
      logger.error('Error releasing escrow:', error);
      throw error;
    }
  }

  async getEscrow(escrowId: bigint): Promise<any> {
    return await this.escrowManager.getEscrow(escrowId);
  }

  // P2P Transfer Methods
  async sendToUsername(
    fromAddress: string,
    toUsername: string,
    tokenAddress: string,
    amount: bigint,
    message: string
  ): Promise<{ transferId: bigint; txHash: string }> {
    try {
      // User needs to approve tokens first - this would be done from their wallet
      // For bot, we'll use operator wallet
      const token = new ethers.Contract(tokenAddress, ERC20_ABI, this.operatorWallet);
      const approveTx = await token.approve(config.contracts.p2pTransfer, amount);
      await approveTx.wait();
      
      const tx = await this.p2pTransfer.sendToUsername(toUsername, tokenAddress, amount, message);
      const receipt = await tx.wait();
      
      // Get transfer ID from event
      const event = receipt.logs.find((log: any) => {
        try {
          return this.p2pTransfer.interface.parseLog(log)?.name === 'TransferSent';
        } catch {
          return false;
        }
      });
      
      const parsedEvent = this.p2pTransfer.interface.parseLog(event);
      const transferId = parsedEvent?.args.transferId;
      
      logger.info(`P2P transfer sent: ${transferId}`);
      return { transferId, txHash: receipt.hash };
    } catch (error) {
      logger.error('Error sending P2P transfer:', error);
      throw error;
    }
  }

  async getPendingTransferCount(username: string): Promise<bigint> {
    return await this.p2pTransfer.getPendingTransferCount(username);
  }

  // Token Methods
  async getTokenBalance(tokenAddress: string, userAddress: string): Promise<bigint> {
    if (tokenAddress === ethers.ZeroAddress) {
      return await this.provider.getBalance(userAddress);
    }
    
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);
    return await token.balanceOf(userAddress);
  }

  async getTokenSymbol(tokenAddress: string): Promise<string> {
    if (tokenAddress === ethers.ZeroAddress) {
      return 'ETH';
    }
    
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);
    return await token.symbol();
  }

  // Utility Methods
  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }

  getOperatorAddress(): string {
    return this.operatorWallet.address;
  }
}

export default new BlockchainService();