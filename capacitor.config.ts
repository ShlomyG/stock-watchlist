import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.stockwatchlist',
  appName: 'Stock Watchlist',
  webDir: 'dist',
  android: {
    // Android 15+ draws the app edge-to-edge and the WebView reports no safe-area insets,
    // so let Capacitor keep the content clear of the status and navigation bars.
    adjustMarginsForEdgeToEdge: 'auto',
  },
};

export default config;
