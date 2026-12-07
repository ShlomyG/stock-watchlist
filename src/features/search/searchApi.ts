import { SEARCH_CACHE_KEEP_SECONDS } from '../../config/constants';
import { marketDataApi, run } from '../quotes/marketDataApi';
import { marketData, type SymbolInfo } from '../../services/marketData';

/** Symbol search, injected into the shared market data API. */
export const searchApi = marketDataApi.injectEndpoints({
  endpoints: (build) => ({
    searchSymbols: build.query<SymbolInfo[], string>({
      queryFn: (query) => run(() => marketData.search(query)),
      keepUnusedDataFor: SEARCH_CACHE_KEEP_SECONDS,
    }),
  }),
});

export const { useSearchSymbolsQuery } = searchApi;
