import { DEFAULT_WATCHLIST, WATCHLIST_STORAGE_KEY } from '../../config/constants';
import type { SymbolInfo } from '../../services/marketData';

function isSymbolInfo(value: unknown): value is SymbolInfo {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as SymbolInfo).symbol === 'string' &&
    typeof (value as SymbolInfo).name === 'string'
  );
}

/** Saved list, or the defaults on first run / unreadable storage. */
export function loadWatchlist(): SymbolInfo[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (raw === null) return DEFAULT_WATCHLIST;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isSymbolInfo)) return parsed;
  } catch {
    /* private mode or corrupt data: fall through to defaults */
  }
  return DEFAULT_WATCHLIST;
}

export function saveWatchlist(items: SymbolInfo[]): void {
  try {
    localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable: the list still works for this session */
  }
}
