import { CommandContext, Context } from 'grammy';
import blockchainService from '../services/blockchain';
import { TOKENS, TOKEN_DECIMALS } from '../config/contracts';
import { parseTokenAmount, cleanUsername, isValidUsername, formatTokenAmount } from '../utils/helpers';
import logger from '../utils/logger';

export async function sendCommand(ctx: CommandContext<Context>) {
  const userId = ctx.from?.id;
  const args = (ctx.match as string)?.trim();

  if (!args) {
    await ctx.reply(
      '📤 *Send Crypto to Friends*\n\n' +
      '*Usage:*\n' +
      '/send <amount> <token> to @username\n\n' +
      '*Examples:*\n' +
      '• /send 50 USDT to @john\n' +
      '• /send 0.01 ETH to @sarah\n' +
      '• /send 100 USDC to @mike\n\n' +
      '_Your friend will receive crypto instantly!_',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  // Parse command: "50 USDT to @john" or "50 USDT to john with message"
  const match = args.match(/^(\d+\.?\d*)\s+(\w+)\s+to\s+@?(\w+)(?:\s+(.+))?$/i);
  
  if (!match) {
    await ctx.reply(
      '❌ Invalid format!\n\n' +
      'Use: /send <amount> <token> to @username\n' +
      'Example: /send 50 USDT to @john'
    );
    return;
  }

  const [, amount, token, recipient, message] = match;
  const tokenUpper = token.toUpperCase();
  const cleanRecipient = cleanUsername(recipient);

  // Validate username
  if (!isValidUsername(cleanRecipient)) {
    await ctx.reply('❌ Invalid recipient username!');
    return;
  }

  // Validate token
  const tokenAddress = TOKENS[tokenUpper as keyof typeof TOKENS];
  if (!tokenAddress) {
    await ctx.reply(
      `❌ Unsupported token: ${tokenUpper}\n\n` +
      'Supported tokens: USDT, USDC, ETH'
    );
    return;
  }

  const statusMsg = await ctx.reply('⏳ Processing transfer...');

  try {
    // Parse amount
    const decimals = TOKEN_DECIMALS[tokenUpper as keyof typeof TOKEN_DECIMALS];
    const amountParsed = parseTokenAmount(amount, decimals);

    // Check if recipient is registered
    const isRegistered = await blockchainService.isUsernameRegistered(cleanRecipient);
    
    // Get sender address (in production, from user's wallet)
    const senderAddress = blockchainService.getOperatorAddress();

    // Send transfer
    const { transferId, txHash } = await blockchainService.sendToUsername(
      senderAddress,
      cleanRecipient,
      tokenAddress,
      amountParsed,
      message || ''
    );

    const statusText = isRegistered
      ? '✅ Delivered instantly!'
      : '⏳ Will be delivered when recipient registers';

    const successMessage = `
✅ *Transfer Sent!*

Amount: ${amount} ${tokenUpper}
To: @${cleanRecipient}
${message ? `Message: "${message}"` : ''}

${statusText}

Transfer ID: ${transferId.toString()}
Transaction: \`${txHash.slice(0, 10)}...${txHash.slice(-8)}\`

View on BaseScan: https://sepolia.basescan.org/tx/${txHash}
`;

    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      successMessage,
      { parse_mode: 'Markdown' }
    );

    logger.info(`Transfer sent by user ${userId}: ${amount} ${tokenUpper} to @${cleanRecipient}`);
  } catch (error: any) {
    logger.error('Error in send command:', error);
    
    let errorMsg = '❌ Transfer failed!\n\n';
    if (error.message.includes('insufficient funds')) {
      errorMsg += 'Insufficient balance. Check your balance with /balance';
    } else {
      errorMsg += 'Please try again or contact support.';
    }
    
    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      errorMsg
    );
  }
}