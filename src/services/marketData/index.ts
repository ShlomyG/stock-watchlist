import { env } from '../../config/env';
import { demoConnector, demoProvider } from './demo';
import { finnhubConnector, finnhubProvider } from './finnhub';
import { PriceStreamManager } from './priceStream';
import type { MarketDataProvider } from './types';

/**
 * The only place that decides which data source the app uses.
 * Everything else depends on the MarketDataProvider / StreamConnector interfaces.
 */
export const marketData: MarketDataProvider = env.isDemo ? demoProvider : finnhubProvider;

export const priceStream = new PriceStreamManager(env.isDemo ? demoConnector : finnhubConnector);

// Dev only: a hot reload re-runs this module and creates a new manager, so close the old socket.
// Otherwise the old connection stays open, and Finnhub (one socket per key) rejects the new one with 429.
import.meta.hot?.dispose(() => priceStream.dispose());

export * from './types';
