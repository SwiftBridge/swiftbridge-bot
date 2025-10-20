import { CommandContext, Context } from 'grammy';
import blockchainService from '../services/blockchain';
import { isValidUsername, cleanUsername } from '../utils/helpers';
import logger from '../utils/logger';

export async function registerCommand(ctx: CommandContext<Context>) {
  const userId = ctx.from?.id;
  let username = ctx.from?.username;

  if (!username) {
    await ctx.reply(
      '❌ You need to set a Telegram username first!\n\n' +
      'Go to Settings → Edit Profile → Username'
    );
    return;
  }

  // Check if custom username provided
  const args = ctx.match as string;
  if (args && args.trim()) {
    username = cleanUsername(args.trim());
  }

  // Validate username
  if (!isValidUsername(username)) {
    await ctx.reply(
      '❌ Invalid username format!\n\n' +
      'Username must be:\n' +
      '• 5-32 characters\n' +
      '• Letters, numbers, and underscores only\n' +
      '• No special characters'
    );
    return;
  }

  const statusMsg = await ctx.reply('⏳ Registering your username...');

  try {
    // Check if already registered
    const isRegistered = await blockchainService.isUsernameRegistered(username);
    
    if (isRegistered) {
      await ctx.api.editMessageText(
        ctx.chat!.id,
        statusMsg.message_id,
        '❌ This username is already taken!\n\nTry a different username: /register <username>'
      );
      return;
    }

    // For demo purposes, we'll create a wallet for the user
    // In production, you'd want users to connect their own wallets
    const userWallet = '0x' + '0'.repeat(40); // Placeholder
    
    // Register username on-chain
    const txHash = await blockchainService.registerUsername(username, userWallet);
    
    const successMessage = `
✅ *Username Registered!*

Your username: @${username}
Transaction: \`${txHash.slice(0, 10)}...${txHash.slice(-8)}\`

*What's next?*
• Check balance: /balance
• Buy crypto: /buy <amount> <token>
• Receive transfers: Friends can now send to @${username}

Your friends can now send crypto directly to your username!
`;

    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      successMessage,
      { parse_mode: 'Markdown' }
    );

    logger.info(`User ${userId} registered username: ${username}`);
  } catch (error: any) {
    logger.error('Error in register command:', error);
    
    await ctx.api.editMessageText(
      ctx.chat!.id,
      statusMsg.message_id,
      '❌ Registration failed!\n\n' +
      'Please try again later or contact support.'
    );
  }
}