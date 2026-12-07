import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import liveReducer, { connectionChanged, pricesUpdated } from '../features/quotes/liveSlice';
import { marketDataApi } from '../features/quotes/marketDataApi';
import { saveWatchlist } from '../features/watchlist/persistence';
import watchlistReducer from '../features/watchlist/watchlistSlice';
import { priceStream } from '../services/marketData';

export const store = configureStore({
  reducer: {
    watchlist: watchlistReducer,
    live: liveReducer,
    [marketDataApi.reducerPath]: marketDataApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(marketDataApi.middleware),
});

// Refetch on window focus / network reconnect (covers returning from background on Android).
setupListeners(store.dispatch);

// Bridge the price stream (outside React/Redux) into the store.
priceStream.onStatusChange((status) => store.dispatch(connectionChanged(status)));
priceStream.onFlush((at) => store.dispatch(pricesUpdated(at)));

// Persist the watchlist whenever it changes.
let savedItems = store.getState().watchlist.items;
store.subscribe(() => {
  const items = store.getState().watchlist.items;
  if (items !== savedItems) {
    savedItems = items;
    saveWatchlist(items);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
