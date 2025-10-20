import { CommandContext, Context } from 'grammy';
import ratesService from '../services/rates';
import { formatNaira } from '../utils/helpers';
import logger from '../utils/logger';

export async function ratesCommand(ctx: CommandContext<Context>) {
  const userId = ctx.from?.id;
  
  try {
    const rates = ratesService.getRates();
    const lastUpdate = ratesService.getLastUpdateTime();

    const ratesMessage = `
📊 *Current Exchange Rates*

💵 *Stablecoins:*
USDT/NGN: ${formatNaira(rates.USDT_NGN)}
USDC/NGN: ${formatNaira(rates.USDC_NGN)}

⚡ *Ethereum:*
ETH/USD: $${rates.ETH_USD.toFixed(2)}
ETH/NGN: ${formatNaira(rates.ETH_NGN)}

---
🕐 Last updated: ${lastUpdate.toLocaleTimeString('en-NG')}

*Quick Actions:*
• /buy - Buy crypto with Naira
• /sell - Sell crypto for Naira
• /swap - Exchange tokens

_Rates update every 5 minutes_
`;

    await ctx.reply(ratesMessage, { parse_mode: 'Markdown' });
    logger.info(`Rates viewed by user ${userId}`);
  } catch (error: any) {
    logger.error('Error in rates command:', error);
    await ctx.reply('❌ Failed to fetch rates. Please try again.');
  }
}