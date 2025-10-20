import axios from 'axios';
import logger from '../utils/logger';

interface ExchangeRates {
  USDT_NGN: number;
  USDC_NGN: number;
  ETH_NGN: number;
  ETH_USD: number;
}

class RatesService {
  private rates: ExchangeRates = {
    USDT_NGN: 1600, // Default fallback rate
    USDC_NGN: 1600,
    ETH_NGN: 5200000,
    ETH_USD: 3200,
  };
  
  private lastUpdate: number = 0;
  private UPDATE_INTERVAL = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.updateRates();
    // Auto-update rates every 5 minutes
    setInterval(() => this.updateRates(), this.UPDATE_INTERVAL);
  }

  async updateRates(): Promise<void> {
    try {
      // Fetch USD/NGN rate
      const usdNgnResponse = await axios.get(
        'https://api.exchangerate-api.com/v4/latest/USD'
      );
      const usdNgn = usdNgnResponse.data.rates.NGN;

      // Fetch ETH/USD rate from CoinGecko
      const ethUsdResponse = await axios.get(
        'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd'
      );
      const ethUsd = ethUsdResponse.data.ethereum.usd;

      // Calculate rates
      this.rates = {
        USDT_NGN: usdNgn,
        USDC_NGN: usdNgn,
        ETH_USD: ethUsd,
        ETH_NGN: ethUsd * usdNgn,
      };

      this.lastUpdate = Date.now();
      logger.info('Exchange rates updated:', this.rates);
    } catch (error) {
      logger.error('Error updating exchange rates:', error);
      // Keep using last known rates
    }
  }

  getRates(): ExchangeRates {
    return { ...this.rates };
  }

  getRate(token: string): number {
    const key = `${token.toUpperCase()}_NGN` as keyof ExchangeRates;
    return this.rates[key] || 0;
  }

  calculateNairaAmount(token: string, tokenAmount: number): number {
    const rate = this.getRate(token);
    return tokenAmount * rate;
  }

  calculateTokenAmount(token: string, nairaAmount: number): number {
    const rate = this.getRate(token);
    if (rate === 0) return 0;
    return nairaAmount / rate;
  }

  getLastUpdateTime(): Date {
    return new Date(this.lastUpdate);
  }
}

export default new RatesService();