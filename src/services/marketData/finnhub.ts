import { env } from '../../config/env';
import { formatCompanyName } from '../../utils/format';
import { getUsMarketStatusByClock } from './marketHours';
import { rankSearchResults } from './searchRanking';
import {
  MarketDataError,
  type MarketDataProvider,
  type MarketStatus,
  type Quote,
  type StreamConnector,
  type SymbolInfo,
  type Trade,
} from './types';

/* ---------- REST ---------- */

interface FinnhubQuote {
  c: number; d: number | null; dp: number | null;
  h: number; l: number; o: number; pc: number; t: number;
}

interface FinnhubSearch {
  result: { symbol: string; description: string; type: string }[];
}

interface FinnhubMarketStatus {
  isOpen: boolean;
  session: 'pre-market' | 'regular' | 'post-market' | null;
}

const SEARCHABLE_TYPES = new Set(['Common Stock', 'ETP', 'ADR']);
const MAX_SEARCH_RESULTS = 8;

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const query = new URLSearchParams({ ...params, token: env.finnhubKey });
  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl}${path}?${query}`);
  } catch {
    throw new MarketDataError('NETWORK');
  }
  if (res.status === 429) throw new MarketDataError('RATE_LIMIT');
  if (!res.ok) throw new MarketDataError('UNKNOWN', `HTTP ${res.status}`);
  return (await res.json()) as T;
}

export const finnhubProvider: MarketDataProvider = {
  async getQuote(symbol) {
    const q = await get<FinnhubQuote>('/quote', { symbol });
    // Finnhub answers unknown symbols with an all-zero quote instead of an error.
    if (!q.c && !q.pc) throw new MarketDataError('NOT_FOUND', symbol);
    const quote: Quote = {
      symbol,
      price: q.c,
      change: q.d ?? q.c - q.pc,
      changePercent: q.dp ?? ((q.c - q.pc) / q.pc) * 100,
      prevClose: q.pc,
      updatedAt: q.t ? q.t * 1000 : Date.now(),
    };
    return quote;
  },

  async search(query) {
    const data = await get<FinnhubSearch>('/search', { q: query, exchange: 'US' });
    const results = data.result
      .filter((r) => SEARCHABLE_TYPES.has(r.type) && !r.symbol.includes('.'))
      .map<SymbolInfo>((r) => ({ symbol: r.symbol, name: formatCompanyName(r.description) }));
    // Rank before trimming, so a close match further down the provider's list still makes the cut.
    return rankSearchResults(results, query).slice(0, MAX_SEARCH_RESULTS);
  },

  async getMarketStatus(): Promise<MarketStatus> {
    try {
      const s = await get<FinnhubMarketStatus>('/stock/market-status', { exchange: 'US' });
      return { isOpen: s.isOpen, session: s.session ?? 'closed' };
    } catch {
      // Not critical: fall back to the regular trading-hours clock.
      return getUsMarketStatusByClock();
    }
  },
};

/* ---------- WebSocket ---------- */

type FinnhubSocketMessage =
  | { type: 'trade'; data: { s: string; p: number; t: number }[] }
  | { type: 'ping' }
  | { type: 'error'; msg: string };

export const finnhubConnector: StreamConnector = (handlers) => {
  const ws = new WebSocket(`${env.wsUrl}?token=${encodeURIComponent(env.finnhubKey)}`);
  const pending = new Set<string>();
  let closedByUs = false;

  const send = (type: 'subscribe' | 'unsubscribe', symbol: string) => {
    ws.send(JSON.stringify({ type, symbol }));
  };

  ws.onopen = () => {
    pending.forEach((s) => send('subscribe', s));
    pending.clear();
    handlers.onOpen();
  };

  ws.onmessage = (event) => {
    let msg: FinnhubSocketMessage;
    try {
      msg = JSON.parse(event.data as string);
    } catch {
      return;
    }
    if (msg.type !== 'trade') return;
    const trades: Trade[] = msg.data.map((d) => ({ symbol: d.s, price: d.p, timestamp: d.t }));
    handlers.onTrades(trades);
  };

  ws.onclose = () => {
    if (!closedByUs) handlers.onClose();
  };

  return {
    subscribe(symbol) {
      if (ws.readyState === WebSocket.OPEN) send('subscribe', symbol);
      else pending.add(symbol);
    },
    unsubscribe(symbol) {
      pending.delete(symbol);
      if (ws.readyState === WebSocket.OPEN) send('unsubscribe', symbol);
    },
    close() {
      closedByUs = true;
      ws.close();
    },
  };
};
