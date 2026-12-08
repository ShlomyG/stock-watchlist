const finnhubKey = import.meta.env.VITE_FINNHUB_KEY?.trim() ?? '';

/** `?demo` in the URL forces simulated data, e.g. when the key's single live connection is already in use. */
const demoRequested = new URLSearchParams(window.location.search).has('demo');

export const env = {
  finnhubKey,
  /** True when demo mode was chosen via `?demo` although a key exists, so switching back to live is possible. */
  demoRequested: finnhubKey.length > 0 && demoRequested,
  /** All REST calls go through this base URL, so a proxy can be swapped in without code changes. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'https://finnhub.io/api/v1',
  wsUrl: import.meta.env.VITE_WS_URL ?? 'wss://ws.finnhub.io',
  /** Simulated data when no key is configured (works right after clone) or when `?demo` is requested. */
  isDemo: finnhubKey.length === 0 || demoRequested,
} as const;

/** Reload the page in demo or live mode by toggling the `?demo` URL flag (the provider is picked once at load). */
export function reloadWithDemo(demo: boolean) {
  const url = new URL(window.location.href);
  if (demo) url.searchParams.set('demo', '1');
  else url.searchParams.delete('demo');
  window.location.assign(url);
}
