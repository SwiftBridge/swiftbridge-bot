import { CommandContext, Context } from 'grammy';
import logger from '../utils/logger';

export async function startCommand(ctx: CommandContext<Context>) {
  const userId = ctx.from?.id;
  const username = ctx.from?.username;
  
  logger.info(`Start command from user ${userId} (@${username})`);

  const welcomeMessage = `
🌉 *Welcome to SwiftBridge!*

Your gateway to seamless crypto transactions on Base network.

*What you can do:*

💱 *Buy/Sell Crypto*
• /buy - Buy crypto with Naira
• /sell - Sell crypto for Naira

🔄 *Swap Tokens*
• /swap - Exchange one token for another

📤 *Send to Friends*
• /send - Send crypto to Telegram username

👤 *Account Management*
• /register - Register your username
• /balance - Check your balance
• /wallet - Get your wallet address

📊 *Market Info*
• /rates - Current exchange rates
• /history - Your transaction history

❓ *Need Help?*
• /help - Full command list

---

*Get Started:*
1. Register your username: /register
2. Fund your wallet or start buying!
3. Send crypto to friends using @username

_Powered by Base Network 🔵_
`;

  await ctx.reply(welcomeMessage, { parse_mode: 'Markdown' });
}

export async function helpCommand(ctx: CommandContext<Context>) {
  const helpMessage = `
📚 *SwiftBridge Commands*

*Basic Commands:*
/start - Welcome message
/help - This help message
/register <username> - Register your Telegram username
/wallet - Get your wallet info

*Trading Commands:*
/buy <amount> <token> - Buy crypto (e.g., /buy 100 USDT)
/sell <amount> <token> - Sell crypto for Naira
/swap <amount> <from> to <to> - Swap tokens
/send <amount> <token> to @username - Send to friend

*Info Commands:*
/balance - Check all token balances
/rates - Current exchange rates
/history - Your transaction history
/pending - Check pending transfers

*Examples:*
• /buy 50 USDT
• /sell 100 USDC
• /swap 0.01 ETH to USDT
• /send 25 USDT to @john

*Support:*
Having issues? Contact @SwiftBridgeSupport

_SwiftBridge - Fast. Simple. Secure._
`;

  await ctx.reply(helpMessage, { parse_mode: 'Markdown' });
}