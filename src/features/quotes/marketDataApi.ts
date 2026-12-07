import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { QUOTE_CACHE_KEEP_SECONDS } from '../../config/constants';
import {
  MarketDataError,
  marketData,
  priceStream,
  type MarketDataErrorCode,
  type MarketStatus,
  type Quote,
} from '../../services/marketData';

/** Serializable error stored in the Redux cache. */
export interface ApiError {
  code: MarketDataErrorCode;
}

const toApiError = (e: unknown): ApiError => ({
  code: e instanceof MarketDataError ? e.code : 'UNKNOWN',
});

const ERROR_CODES: readonly MarketDataErrorCode[] = ['NOT_FOUND', 'RATE_LIMIT', 'NETWORK', 'UNKNOWN'];

/** Narrows any RTK Query error (ours or a serialized exception) to a known, translatable code. */
export function getErrorCode(error: unknown): MarketDataErrorCode {
  const code = (error as Partial<ApiError> | undefined)?.code;
  return code && ERROR_CODES.includes(code) ? code : 'UNKNOWN';
}

/** Wraps a provider call in RTK Query's { data } | { error } shape. */
export async function run<T>(fn: () => Promise<T>): Promise<{ data: T } | { error: ApiError }> {
  try {
    return { data: await fn() };
  } catch (e) {
    return { error: toApiError(e) };
  }
}

/**
 * The single RTK Query API over the MarketDataProvider abstraction (Finnhub or demo).
 * getQuote combines a REST snapshot with live trades from the shared price stream.
 * Other features add their endpoints with injectEndpoints (see features/search/searchApi.ts),
 * so the store keeps one reducer and one middleware.
 */
export const marketDataApi = createApi({
  reducerPath: 'marketDataApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  endpoints: (build) => ({
    getQuote: build.query<Quote, string>({
      queryFn: (symbol) => run(() => marketData.getQuote(symbol)),
      keepUnusedDataFor: QUOTE_CACHE_KEEP_SECONDS,
      async onCacheEntryAdded(symbol, { cacheDataLoaded, cacheEntryRemoved, updateCachedData }) {
        try {
          await cacheDataLoaded;
        } catch {
          return; // entry removed before the first load finished
        }
        const unsubscribe = priceStream.subscribe(symbol, (trade) => {
          updateCachedData((quote) => {
            if (trade.timestamp < quote.updatedAt) return; // older than the REST snapshot
            quote.price = trade.price;
            quote.change = trade.price - quote.prevClose;
            quote.changePercent = (quote.change / quote.prevClose) * 100;
            quote.updatedAt = trade.timestamp;
          });
        });
        await cacheEntryRemoved;
        unsubscribe();
      },
    }),

    getMarketStatus: build.query<MarketStatus, void>({
      queryFn: () => run(() => marketData.getMarketStatus()),
    }),
  }),
});

export const { useGetQuoteQuery, useGetMarketStatusQuery } = marketDataApi;
