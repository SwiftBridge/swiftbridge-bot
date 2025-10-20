# SwiftBridge Bot

Telegram bot for SwiftBridge - enabling crypto offramp/onramp, swaps, and P2P transfers on Base network.

## Features

- 💱 **Buy/Sell Crypto** - Trade between Naira and crypto
- 🔄 **Token Swaps** - Exchange tokens via Uniswap V3
- 📤 **P2P Transfers** - Send crypto to Telegram usernames
- 💰 **Balance Checking** - View all token balances
- 📊 **Live Rates** - Real-time exchange rates
- 👤 **Username Registration** - Map Telegram username to wallet

## Commands

### Basic
- `/start` - Welcome message
- `/help` - Command list
- `/register [username]` - Register username
- `/wallet` - Get wallet info

### Trading
- `/buy <amount> <token>` - Buy crypto with Naira
- `/sell <amount> <token>` - Sell crypto for Naira
- `/swap <amount> <from> to <to>` - Swap tokens
- `/send <amount> <token> to @username` - Send to friend

### Info
- `/balance` - Check balances
- `/rates` - Current exchange rates
- `/history` - Transaction history

## Setup

### Prerequisites

- Node.js v18+
- Telegram Bot Token (from @BotFather)
- Deployed SwiftBridge contracts on Base Sepolia
- Operator wallet with funds

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your values
nano .env
```

### Environment Variables

```env
BOT_TOKEN=your_telegram_bot_token
RPC_URL=https://sepolia.base.org
OPERATOR_PRIVATE_KEY=your_private_key

USER_REGISTRY_ADDRESS=0xFaaE04873914c0102B3c1aA5BCE05C51d0BD3667
ESCROW_MANAGER_ADDRESS=0xBd5287110A78d32A5435E97449BBA408E4F52568
P2P_TRANSFER_ADDRESS=0x2B1160DCAAbFBC21508629425901c809Db923774
SWAP_ROUTER_ADDRESS=0xb71A9C877B0C5CFee262E6039be2439964E0DCdf
```

### Getting a Bot Token

1. Open Telegram and search for @BotFather
2. Send `/newbot`
3. Follow instructions to create your bot
4. Copy the token provided

### Running

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

## Project Structure

```
swiftbridge-bot/
├── src/
│   ├── bot.ts              # Main bot file
│   ├── config/
│   │   ├── contracts.ts    # Contract ABIs & addresses
│   │   └── env.ts          # Environment config
│   ├── commands/
│   │   ├── start.ts        # /start & /help
│   │   ├── register.ts     # /register
│   │   ├── balance.ts      # /balance
│   │   ├── rates.ts        # /rates
│   │   └── send.ts         # /send
│   ├── services/
│   │   ├── blockchain.ts   # Blockchain interactions
│   │   └── rates.ts        # Exchange rate service
│   └── utils/
│       ├── logger.ts       # Logging
│       └── helpers.ts      # Helper functions
└── package.json
```

## Usage Examples

### Register Username
```
/register
```
or with custom username:
```
/register myusername
```

### Buy Crypto
```
/buy 50 USDT
```

### Send to Friend
```
/send 25 USDT to @john
```

### Swap Tokens
```
/swap 100 USDC to USDT
```

### Check Rates
```
/rates
```

## Development

### Adding New Commands

1. Create command file in `src/commands/`
2. Import in `src/bot.ts`
3. Register command handler

Example:
```typescript
// src/commands/mycommand.ts
export async function myCommand(ctx: CommandContext<Context>) {
  await ctx.reply('Hello!');
}

// src/bot.ts
import { myCommand } from './commands/mycommand';
bot.command('mycommand', myCommand);
```

### Logging

The bot uses Winston for logging:
- Console output (colored)
- `error.log` - Error logs
- `combined.log` - All logs

## Security

- ⚠️ Never commit `.env` file
- 🔐 Store operator private key securely
- 🛡️ Use environment variables for sensitive data
- 📝 Enable logging for audit trail

## Deployment

### Heroku

```bash
heroku create swiftbridge-bot
heroku config:set BOT_TOKEN=your_token
heroku config:set OPERATOR_PRIVATE_KEY=your_key
# ... set other env vars
git push heroku main
```

### VPS (Ubuntu)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone your-repo
cd swiftbridge-bot
npm install
npm run build

# Run with PM2
npm install -g pm2
pm2 start dist/bot.js --name swiftbridge-bot
pm2 save
pm2 startup
```

## Troubleshooting

### Bot not responding
- Check bot token is correct
- Verify bot is running: `pm2 status`
- Check logs: `tail -f error.log`

### Transaction failures
- Check operator wallet has funds
- Verify contract addresses are correct
- Check RPC URL is working

### Rate limit errors
- Telegram has rate limits for bots
- Implement queuing for high-traffic scenarios

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see LICENSE file

## Support

- GitHub Issues: [Report a bug](https://github.com/your-org/swiftbridge-bot/issues)
- Telegram: @SwiftBridgeSupport

---

Built with ❤️ for the Base ecosystem