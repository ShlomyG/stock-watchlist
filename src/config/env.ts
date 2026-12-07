const finnhubKey = import.meta.env.VITE_FINNHUB_KEY?.trim() ?? '';

export const env = {
  finnhubKey,
  /** All REST calls go through this base URL, so a proxy can be swapped in without code changes. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'https://finnhub.io/api/v1',
  wsUrl: import.meta.env.VITE_WS_URL ?? 'wss://ws.finnhub.io',
  /** No key configured: run on simulated data so the app works right after clone. */
  isDemo: finnhubKey.length === 0,
} as const;
