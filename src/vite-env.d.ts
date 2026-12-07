/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Finnhub API key. When empty the app runs in demo mode with simulated prices. */
  readonly VITE_FINNHUB_KEY?: string;
  /** REST base URL. Override to route calls through a proxy. */
  readonly VITE_API_BASE_URL?: string;
  /** WebSocket URL for live trades. */
  readonly VITE_WS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
