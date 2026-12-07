import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SymbolInfo } from '../../services/marketData';
import { loadWatchlist } from './persistence';

export interface WatchlistState {
  items: SymbolInfo[];
}

const initialState: WatchlistState = { items: loadWatchlist() };

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState,
  reducers: {
    symbolAdded(state, action: PayloadAction<SymbolInfo>) {
      if (!state.items.some((i) => i.symbol === action.payload.symbol)) {
        state.items.push(action.payload);
      }
    },
    symbolRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.symbol !== action.payload);
    },
    /** Undo of a removal: puts the item back at its previous position. */
    symbolRestored(state, action: PayloadAction<{ item: SymbolInfo; index: number }>) {
      const { item, index } = action.payload;
      if (state.items.some((i) => i.symbol === item.symbol)) return;
      state.items.splice(Math.min(index, state.items.length), 0, item);
    },
  },
});

export const { symbolAdded, symbolRemoved, symbolRestored } = watchlistSlice.actions;
export default watchlistSlice.reducer;
