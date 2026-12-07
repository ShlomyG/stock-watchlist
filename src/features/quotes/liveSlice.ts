import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { ConnectionStatus } from '../../services/marketData';
import { marketDataApi } from './marketDataApi';

/** Connection health and freshness of the data, shown in the header. */
interface LiveState {
  connection: ConnectionStatus;
  lastUpdatedAt: number | null;
}

const initialState: LiveState = { connection: 'idle', lastUpdatedAt: null };

const liveSlice = createSlice({
  name: 'live',
  initialState,
  reducers: {
    connectionChanged(state, action: PayloadAction<ConnectionStatus>) {
      state.connection = action.payload;
    },
    pricesUpdated(state, action: PayloadAction<number>) {
      state.lastUpdatedAt = action.payload;
    },
  },
  extraReducers: (builder) => {
    // REST snapshots count as fresh data too.
    builder.addMatcher(marketDataApi.endpoints.getQuote.matchFulfilled, (state, action) => {
      state.lastUpdatedAt = action.meta.fulfilledTimeStamp;
    });
  },
});

export const { connectionChanged, pricesUpdated } = liveSlice.actions;
export default liveSlice.reducer;

export const selectConnectionStatus = (state: RootState) => state.live.connection;
export const selectLastUpdatedAt = (state: RootState) => state.live.lastUpdatedAt;
