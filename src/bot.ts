import { Bot } from 'grammy';
import { config } from './config/env';
import logger from './utils/logger';

// Import commands
import { startCommand, helpCommand } from './commands/start';
import { registerCommand } from './commands/register';
import { balanceCommand } from './commands/balance';
import { ratesCommand } from './commands/rates';
import { sendCommand } from './commands/send';

// Initialize bot
const bot = new Bot(config.botToken);

// Error handling
bot.catch((err) => {
  const ctx = err.ctx;
  logger.error(`Error while handling update ${ctx.update.update_id}:`, err.error);
  
  ctx.reply(
    '❌ An error occurred!\n\n' +
    'Please try again or contact support if the issue persists.'
  ).catch(() => {});
});

// Middleware: Log all commands
bot.use(async (ctx, next) => {
  const update = ctx.update;
  if ('message' in update && update.message?.text) {
    logger.info(`Message from ${ctx.from?.id} (@${ctx.from?.username}): ${update.message.text}`);
  }
  await next();
});

// Command handlers
bot.command('start', startCommand);
bot.command('help', helpCommand);
bot.command('register', registerCommand);
bot.command('balance', balanceCommand);
bot.command('rates', ratesCommand);
bot.command('send', sendCommand);

// Buy command (simplified for demo)
bot.command('buy', async (ctx) => {
  const args = ctx.match as string;
  
  if (!args) {
    await ctx.reply(
      '💰 *Buy Crypto with Naira*\n\n' +
      '*Usage:*\n' +
      '/buy <amount> <token>\n\n' +
      '*Examples:*\n' +
      '• /buy 50 USDT\n' +
      '• /buy 100 USDC\n' +
      '• /buy 0.01 ETH\n\n' +
      '_You will receive payment instructions_',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  await ctx.reply(
    '🔄 *Buy Order Created!*\n\n' +
    `Amount: ${args}\n\n` +
    '*Payment Instructions:*\n' +
    'Transfer to:\n' +
    'Bank: Access Bank\n' +
    'Account: 1234567890\n' +
    'Name: SwiftBridge Escrow\n\n' +
    'Reference: SB-' + Date.now() + '\n\n' +
    '⚠️ Important: Include the reference!\n\n' +
    '_Your crypto will be released once payment is confirmed_',
    { parse_mode: 'Markdown' }
  );
});

// Sell command (simplified for demo)
bot.command('sell', async (ctx) => {
  const args = ctx.match as string;
  
  if (!args) {
    await ctx.reply(
      '💸 *Sell Crypto for Naira*\n\n' +
      '*Usage:*\n' +
      '/sell <amount> <token>\n\n' +
      '*Examples:*\n' +
      '• /sell 50 USDT\n' +
      '• /sell 100 USDC\n' +
      '• /sell 0.01 ETH\n\n' +
      '_You will receive Naira to your bank account_',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  await ctx.reply(
    '🔄 *Sell Order Created!*\n\n' +
    `Amount: ${args}\n\n` +
    '*Next Steps:*\n' +
    '1. Approve the transaction\n' +
    '2. Crypto will be locked in escrow\n' +
    '3. Naira will be sent to your bank\n\n' +
    'Confirm sell order? Use /confirm',
    { parse_mode: 'Markdown' }
  );
});

// Swap command (simplified for demo)
bot.command('swap', async (ctx) => {
  const args = ctx.match as string;
  
  if (!args) {
    await ctx.reply(
      '🔄 *Swap Tokens*\n\n' +
      '*Usage:*\n' +
      '/swap <amount> <from> to <to>\n\n' +
      '*Examples:*\n' +
      '• /swap 100 USDT to USDC\n' +
      '• /swap 0.01 ETH to USDT\n' +
      '• /swap 50 USDC to ETH\n\n' +
      '_Instant token exchange via Uniswap_',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  await ctx.reply(
    '🔄 *Swap Preview*\n\n' +
    `You want to: ${args}\n\n` +
    'Estimated output: ~X tokens\n' +
    'Fee: 0.3%\n\n' +
    'Confirm swap? Use /confirm',
    { parse_mode: 'Markdown' }
  );
});

// History command
bot.command('history', async (ctx) => {
  await ctx.reply(
    '📊 *Transaction History*\n\n' +
    'No transactions yet!\n\n' +
    '*Get started:*\n' +
    '• /buy - Buy your first crypto\n' +
    '• /send - Send to a friend',
    { parse_mode: 'Markdown' }
  );
});

// Wallet command
bot.command('wallet', async (ctx) => {
  // In production, retrieve user's actual wallet
  const walletAddress = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';
  
  await ctx.reply(
    '👛 *Your Wallet*\n\n' +
    `Address: \`${walletAddress}\`\n\n` +
    '*Actions:*\n' +
    '• /balance - Check balance\n' +
    '• /send - Send funds\n' +
    '• /buy - Add funds\n\n' +
    'View on BaseScan:\n' +
    `https://sepolia.basescan.org/address/${walletAddress}`,
    { parse_mode: 'Markdown' }
  );
});

// Handle unknown commands
bot.on('message:text', async (ctx) => {
  if (ctx.message.text.startsWith('/')) {
    await ctx.reply(
      '❓ Unknown command!\n\n' +
      'Use /help to see all available commands.'
    );
  }
});

// Start bot
async function startBot() {
  try {
    logger.info('Starting SwiftBridge bot...');
    logger.info(`Bot username: @${(await bot.api.getMe()).username}`);
    logger.info(`Operator address: ${require('./services/blockchain').default.getOperatorAddress()}`);
    
    await bot.start();
    logger.info('Bot is running!');
  } catch (error) {
    logger.error('Failed to start bot:', error);
    process.exit(1);
  }
}

// Handle shutdown
process.once('SIGINT', () => {
  logger.info('Shutting down bot...');
  bot.stop();
});

process.once('SIGTERM', () => {
  logger.info('Shutting down bot...');
  bot.stop();
});

// Start the bot
startBot();