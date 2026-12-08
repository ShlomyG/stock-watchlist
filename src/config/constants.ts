import type { SymbolInfo } from '../services/marketData/types';

/** Shown the first time the app runs (before the user customizes the list). */
export const DEFAULT_WATCHLIST: SymbolInfo[] = [
  { symbol: 'AAPL', name: 'Apple Inc' },
  { symbol: 'MSFT', name: 'Microsoft Corp' },
  { symbol: 'GOOGL', name: 'Alphabet Inc Class A' },
  { symbol: 'AMZN', name: 'Amazon.com Inc' },
  { symbol: 'TSLA', name: 'Tesla Inc' },
];

/** REST safety net on top of the live stream (market closed, socket down). */
export const QUOTE_REFETCH_MS = 60_000;
/** How often buffered live trades are pushed to the UI. */
export const STREAM_FLUSH_MS = 1_000;
export const MARKET_STATUS_REFETCH_MS = 5 * 60_000;
export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MIN_CHARS = 1;
/** Symbol search results rarely change, so repeated searches are served from the cache. */
export const SEARCH_CACHE_KEEP_SECONDS = 5 * 60;
export const UNDO_TIMEOUT_MS = 5_000;
/** Pause before the single retry of a request that failed on the network. */
export const NETWORK_RETRY_DELAY_MS = 1_500;
/** Share of the row width a swipe must pass to remove it. */
export const SWIPE_REMOVE_THRESHOLD = 0.4;
/** Slide-out animation before a swiped row is removed. */
export const SWIPE_OUT_MS = 180;
/** Keep a removed symbol's quote briefly so Undo restores it instantly. */
export const QUOTE_CACHE_KEEP_SECONDS = 10;

export const RECONNECT_BASE_DELAY_MS = 1_000;
export const RECONNECT_MAX_DELAY_MS = 30_000;
/** After this many failed attempts the status is shown as offline (retries continue). */
export const RECONNECT_OFFLINE_AFTER = 4;

export const WATCHLIST_STORAGE_KEY = 'stock-watchlist:v1';
