

https://github.com/user-attachments/assets/0f04e14a-e556-4b33-98df-75a2e9e5f7e1

# Stock Watchlist

Track live stock prices in the browser and on Android, from a single React codebase.

> README stub: run instructions only. Tech choices, API comparison and architecture are still to be written.

## Run locally

```bash
npm install
cp .env.example .env   # optional: add a Finnhub key
npm run dev
```

Without a `VITE_FINNHUB_KEY` the app runs in **demo mode** with simulated prices, so it works right after cloning.

## Build

```bash
npm run build          # web build in dist/
```

## Android (Capacitor)

```bash
npm run build
npx cap add android    # first time only
npx cap sync android
npx cap open android   # run from Android Studio on an emulator or device
```
