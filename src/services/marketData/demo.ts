import {
  MarketDataError,
  type MarketDataProvider,
  type StreamConnector,
  type SymbolInfo,
  type Trade,
} from './types';

/**
 * Simulated market used when no API key is configured.
 * REST and stream share the same in-memory prices, so they stay consistent.
 */

const CATALOG: (SymbolInfo & { prevClose: number })[] = [
  { symbol: 'AAPL', name: 'Apple Inc', prevClose: 232.1 },
  { symbol: 'MSFT', name: 'Microsoft Corp', prevClose: 428.4 },
  { symbol: 'GOOGL', name: 'Alphabet Inc Class A', prevClose: 176.3 },
  { symbol: 'AMZN', name: 'Amazon.com Inc', prevClose: 207.9 },
  { symbol: 'TSLA', name: 'Tesla Inc', prevClose: 341.2 },
  { symbol: 'NVDA', name: 'NVIDIA Corp', prevClose: 138.6 },
  { symbol: 'META', name: 'Meta Platforms Inc', prevClose: 574.3 },
  { symbol: 'NFLX', name: 'Netflix Inc', prevClose: 897.5 },
  { symbol: 'AMD', name: 'Advanced Micro Devices Inc', prevClose: 139.2 },
  { symbol: 'INTC', name: 'Intel Corp', prevClose: 24.1 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co', prevClose: 241.7 },
  { symbol: 'V', name: 'Visa Inc', prevClose: 314.6 },
  { symbol: 'DIS', name: 'Walt Disney Co', prevClose: 115.4 },
  { symbol: 'KO', name: 'Coca-Cola Co', prevClose: 63.2 },
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', prevClose: 603.8 },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust', prevClose: 518.3 },
];

const TICK_INTERVAL_MS = 600;
const MAX_STEP = 0.002; // ±0.2% per trade
const OPENING_SPREAD = 0.03; // starting price within ±1.5% of prev close
const SIMULATED_LATENCY_MS = 200;

const prices = new Map<string, number>();

const round2 = (n: number) => Math.round(n * 100) / 100;
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms + Math.random() * ms));

function findEntry(symbol: string) {
  const entry = CATALOG.find((c) => c.symbol === symbol);
  if (!entry) throw new MarketDataError('NOT_FOUND', symbol);
  return entry;
}

function currentPrice(symbol: string): number {
  const entry = findEntry(symbol);
  let price = prices.get(symbol);
  if (price === undefined) {
    price = round2(entry.prevClose * (1 + (Math.random() - 0.5) * OPENING_SPREAD));
    prices.set(symbol, price);
  }
  return price;
}

function step(symbol: string): number {
  const next = round2(currentPrice(symbol) * (1 + (Math.random() - 0.5) * 2 * MAX_STEP));
  prices.set(symbol, next);
  return next;
}

export const demoProvider: MarketDataProvider = {
  async getQuote(symbol) {
    await delay(SIMULATED_LATENCY_MS);
    const { prevClose } = findEntry(symbol);
    const price = currentPrice(symbol);
    return {
      symbol,
      price,
      change: round2(price - prevClose),
      changePercent: ((price - prevClose) / prevClose) * 100,
      prevClose,
      updatedAt: Date.now(),
    };
  },

  async search(query) {
    await delay(SIMULATED_LATENCY_MS / 2);
    const q = query.trim().toUpperCase();
    return CATALOG.filter((c) => c.symbol.startsWith(q) || c.name.toUpperCase().includes(q)).map(
      ({ symbol, name }) => ({ symbol, name }),
    );
  },

  async getMarketStatus() {
    // The simulation always trades, so present it as an open market.
    return { isOpen: true, session: 'regular' };
  },
};

/** Emits random trades for subscribed symbols, mimicking the real socket's shape. */
export const demoConnector: StreamConnector = (handlers) => {
  const subscribed = new Set<string>();
  const openTimer = setTimeout(handlers.onOpen, SIMULATED_LATENCY_MS);

  const tickTimer = setInterval(() => {
    const trades: Trade[] = [...subscribed]
      .filter(() => Math.random() < 0.6)
      .map((symbol) => ({ symbol, price: step(symbol), timestamp: Date.now() }));
    if (trades.length) handlers.onTrades(trades);
  }, TICK_INTERVAL_MS);

  return {
    subscribe: (symbol) => void subscribed.add(symbol),
    unsubscribe: (symbol) => void subscribed.delete(symbol),
    close() {
      clearTimeout(openTimer);
      clearInterval(tickTimer);
    },
  };
};
