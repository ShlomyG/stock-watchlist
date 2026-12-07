import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

export const selectWatchlist = (state: RootState) => state.watchlist.items;

export const selectWatchlistSymbols = createSelector(selectWatchlist, (items) =>
  items.map((i) => i.symbol),
);
