export interface SymbolInfo {
  symbol: string;
  name: string;
}

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  /** Previous session close: the reference for change / changePercent. */
  prevClose: number;
  /** Unix ms of the last price update (trade time or fetch time). */
  updatedAt: number;
}

export type MarketSession = 'pre-market' | 'regular' | 'post-market' | 'closed';

export interface MarketStatus {
  isOpen: boolean;
  session: MarketSession;
}

/** A single live trade as delivered by a price stream. */
export interface Trade {
  symbol: string;
  price: number;
  timestamp: number;
}

/**
 * Error codes rather than messages: the UI translates them,
 * so no user-facing text lives in the data layer.
 */
export type MarketDataErrorCode = 'NOT_FOUND' | 'RATE_LIMIT' | 'NETWORK' | 'UNKNOWN';

export class MarketDataError extends Error {
  readonly code: MarketDataErrorCode;

  constructor(code: MarketDataErrorCode, detail?: string) {
    super(detail ?? code);
    this.code = code;
  }
}

/** Request/response data (REST). */
export interface MarketDataProvider {
  getQuote(symbol: string): Promise<Quote>;
  search(query: string): Promise<SymbolInfo[]>;
  getMarketStatus(): Promise<MarketStatus>;
}

/** Callbacks a stream connection reports to its owner. */
export interface StreamHandlers {
  onOpen(): void;
  onTrades(trades: Trade[]): void;
  /** Called when the connection drops or fails to open. */
  onClose(): void;
}

/** One live connection. Created by a StreamConnector, owned by the PriceStreamManager. */
export interface StreamConnection {
  subscribe(symbol: string): void;
  unsubscribe(symbol: string): void;
  close(): void;
}

export type StreamConnector = (handlers: StreamHandlers) => StreamConnection;

export type ConnectionStatus = 'idle' | 'connecting' | 'live' | 'reconnecting' | 'offline';
