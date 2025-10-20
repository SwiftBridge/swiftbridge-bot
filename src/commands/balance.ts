import { CommandContext, Context } from 'grammy';
import blockchainService from '../services/blockchain';
import ratesService from '../services/rates';
import { TOKENS, TOKEN_DECIMALS } from '../config/contracts';
import { formatTokenAmount, formatNaira } from '../utils/helpers';
import logger from '../utils/logger';

export async function balanceCommand(ctx: CommandContext<Context>) {
  const userId = ctx.from?.id;
  
  const statusMsg = await ctx.reply('⏳ Fetching your balances...');

  try {
    // For demo, we'll use operator wallet
    // In production, get user's actual wallet address
    const userAddress = blockchainService.getOperatorAddress();
    
    // Fetch balances for all tokens
    const balances = await Promise.all([
      blockchainService.getTokenBalance(TOKENS.USDC, userAddress),
      blockchainService.getTokenBalance(TOKENS.WETH, userAddress),
    ]);

    const usdcBalance = Number(formatTokenAmount(balances[0], TOKEN_DECIMALS.USDC));
    const ethBalance = Number(formatTokenAmount(balances[1], TOKEN_DECIMALS.ETH));

    // Calculate Naira equivalents
    const rates = ratesService.getRates();
    const usdcNaira = usdcBalance * rates.USDC_NGN;
    const ethNaira = ethBalance * rates.ETH_NGN;
    const totalNaira = usdcNaira + ethNaira;

    const balanceMessage = `
💰 *Your Balances*

*Tokens:*
💵 USDC: ${usdcBalance.toFixed(2)}
   ≈ ${formatNaira(usdcNaira)}

⚡ ETH: ${ethBalance.toFixed(4)}
   ≈ ${formatNaira(ethNaira)}

*Total Value:*
💰 ${formatNaira(totalNaira)}

---
Wallet: \`${userAddress.slice(0, 6)}...${userAddress.slice(-4)}\`

*Actions:*
• /buy - Buy more crypto
• /send - Send to friends
• /swap - Exchange tokens
`;

    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      balanceMessage,
      { parse_mode: 'Markdown' }
    );

    logger.info(`Balance checked by user ${userId}`);
  } catch (error: any) {
    logger.error('Error in balance command:', error);
    
    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      '❌ Failed to fetch balances!\n\nPlease try again later.'
    );
  }
}