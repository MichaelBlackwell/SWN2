import { configureStore } from '@reduxjs/toolkit';
import sectorReducer from './slices/sectorSlice';
import factionsReducer from './slices/factionsSlice';

export const store = configureStore({
  reducer: {
    sector: sectorReducer,
    factions: factionsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

