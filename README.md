# Stock Watchlist

Live US stock prices on the Web and on Android, from one React + TypeScript codebase.

| | |
|---|---|
| 🌐 **Live site** | https://stock-watchlist-smoky.vercel.app/ |
| 📱 **Android demo video** | https://github.com/user-attachments/assets/0f04e14a-e556-4b33-98df-75a2e9e5f7e1 |
| 💻 **Repository** | https://github.com/ShlomyG/stock-watchlist |

https://github.com/user-attachments/assets/0f04e14a-e556-4b33-98df-75a2e9e5f7e1

---

> [!IMPORTANT]
> **Please open the live site in one window only.**
> The free Finnhub key allows **a single live (WebSocket) connection at a time**. Opening a second tab or window, or using the site and the Android app at the same time, makes the extra connection fail: its status shows **Offline** and prices refresh only once a minute instead of streaming.
>
> If you see **Offline**, close the other windows and reload, or press **Switch to demo data** next to the status (or open [`/?demo`](https://stock-watchlist-smoky.vercel.app/?demo)) to explore the app with simulated prices. **Back to live data** returns to live mode.

---

## Features

- **Watchlist**: starts with AAPL, MSFT, GOOGL, AMZN and TSLA. Each row shows the symbol, company name, last price, and change in % and $ (▲ green / ▼ red).
- **Real-time updates**: prices stream over a WebSocket, and each row flashes when its price changes.
- **Add**: search by symbol or company name. The search is debounced and works with the keyboard (↑ ↓ Enter Esc). A symbol that is already in the list is marked *In list*.
- **Remove with Undo**: a toast lets you restore the row to its original position.
- **Status bar**: the connection (Live / Reconnecting / Offline / Demo), the market session (open / pre-market / after hours / closed), and how fresh the prices are.
- **Persistence**: the list is saved locally and restored on the next visit.
- **Clear states**: loading skeletons, a per-row error, and an empty state.

### Platform-specific UX

| | Web (desktop) | Android / touch |
|---|---|---|
| Remove | ✕ button appears on row hover / keyboard focus | **Swipe left to remove** (red "Remove" hint while dragging), plus an always-visible ✕ |
| Layout | Wide header, status badges beside the title | Stacked header, full-width rows, touch targets ≥ 44 px |
| System integration | Light / dark theme follows the OS | Light / dark follows the OS, including switching while the app is open. The status bar icons adapt, and the layout supports Android 15+ edge-to-edge |

## Run locally

Requires Node 20+.

```bash
npm install
cp .env.example .env   # optional: put a free Finnhub key in VITE_FINNHUB_KEY
npm run dev            # http://localhost:5173
```

- **No key**: the app runs in **demo mode** with simulated prices, so it works right after cloning.
- **With a key**: you get live data. Add `?demo` to the URL to force demo mode anyway.

Other scripts: `npm run build` (production build to `dist/`), `npm run lint`.

### Android

Requires JDK 21 and the Android SDK (Android Studio installs it).

```bash
npm run build            # the key from .env is baked into this build
npx cap sync android     # copy the web build into the native project
npx cap open android     # run from Android Studio on a device or emulator
```

Or build an APK from the command line: `cd android && ./gradlew assembleDebug`.

## Tech choices

| Choice | Why |
|---|---|
| **React + TypeScript + Vite** | One codebase for both platforms, fast dev server, type-safe API and state |
| **Capacitor** (over React Native / Expo) | The same web app runs as a native Android app. No second UI to build and keep in sync, which fits a small app with one screen. Native APIs (status bar) are still available through plugins |
| **Redux Toolkit + RTK Query** | RTK Query gives caching, polling, refetch on reconnect, and streaming updates into the cache (`onCacheEntryAdded`) out of the box. A small slice holds the watchlist and connection state |
| **Mantine** | Accessible components (searchable Combobox, toasts, skeletons), built-in dark mode, responsive helpers. No custom design system needed |
| **react-i18next** | All user-facing text lives in [`src/i18n/locales/en.json`](src/i18n/locales/en.json), so adding a language is just adding a file. Numbers and currency are formatted with `Intl` |
| **react-swipeable** | Small, focused library for swipe-to-remove. It leaves vertical scrolling to the browser |
| **Vercel** | Zero-config Vite deploys, a new deploy on every push to `main`, and env vars for the key |

### Why Finnhub

The free tiers I compared (checked December 2026):

| Provider | Free REST limit | Free real-time stream |
|---|---|---|
| **Finnhub** | 60 calls / min | ✅ WebSocket trades for US stocks (1 connection per key) |
| Alpha Vantage | 25 calls / day | ❌ |
| Twelve Data | 8 calls / min, 800 / day | Trial symbols only |
| Polygon.io (Massive) | 5 calls / min, end-of-day data | ❌ |

Finnhub is the only one with a free real-time stream and enough REST calls for a watchlist. It also offers symbol search and US market status.

## Architecture

```
src/
  app/            store, typed hooks, providers
  config/         env (key, demo mode), constants (intervals, defaults)
  features/
    watchlist/    list UI, slice + localStorage persistence, swipe hook
    quotes/       RTK Query API (quotes, market status), live status UI
    search/       search endpoint + add-symbol Combobox
  services/
    marketData/   provider interface + Finnhub and Demo implementations, shared price stream
  components/     layout, header, logo, price change
  i18n/           i18next setup + locale files
```

```mermaid
flowchart LR
  UI[React components] -->|hooks| RTKQ[RTK Query cache]
  RTKQ -->|REST snapshot + 60s polling| Provider[MarketDataProvider<br/>Finnhub or Demo]
  Provider --> Finnhub[(Finnhub REST)]
  RTKQ -->|subscribe / unsubscribe| Stream[PriceStreamManager]
  Stream -->|one WebSocket| WS[(Finnhub WebSocket)]
  Stream -->|batched ticks every 1s| RTKQ
```

**How prices flow**

1. **Snapshot**: each row loads `/quote` over REST for the price, the change, and the previous close.
2. **Live updates**: the same cache entry subscribes its symbol to `PriceStreamManager`. Each incoming trade updates the price, and the change and % are recomputed from the previous close.
3. **Safety net**: the quote is also refetched every 60 seconds, and when the network comes back. This covers a closed market and a dropped socket. A request that fails on the network is retried once.

**`PriceStreamManager`** ([`priceStream.ts`](src/services/marketData/priceStream.ts)) owns the single WebSocket:

- Subscriptions are **ref-counted** per symbol, so removing a row unsubscribes only when nothing else uses that symbol.
- Trades are **buffered and flushed once a second**, so a busy stock doesn't re-render the list on every trade.
- It **reconnects with exponential backoff**, resubscribes to every symbol, and reconnects immediately when the tab or app becomes visible again or the network returns. After repeated failures the status shows *Offline* while retries continue.

**Provider abstraction**: [`types.ts`](src/services/marketData/types.ts) defines one interface. [`finnhub.ts`](src/services/marketData/finnhub.ts) and [`demo.ts`](src/services/marketData/demo.ts) implement it, and the choice is made once in [`env.ts`](src/config/env.ts). Swapping the data provider doesn't touch the UI.

## Known limitations

- **One live connection per key.** This is a limitation of Finnhub's free tier, explained at the top.
- **The API key is visible in the browser.** `VITE_` variables are compiled into the JavaScript bundle. That's acceptable for a free, read-only key in a demo, but not for production. The fix is listed under next steps.
- **Before the market opens**, the REST quote and the stream can differ slightly, because pre-market trades arrive on the stream before `/quote` reflects them.
- Market hours fall back to a New York time check that ignores exchange holidays, used when the market-status call is unavailable.

## Next steps

- **Hide the key behind a small server proxy** (for example a Vercel function). REST already goes through a configurable base URL (`VITE_API_BASE_URL`), so the client wouldn't change. A server-side WebSocket relay would also let many users share the one upstream connection.
- **Tests**: unit tests with Vitest for the search ranking, number formatting and the watchlist slice, and a test for the stream manager's ref-counting and reconnect.
- More languages, and a small price chart per symbol.
