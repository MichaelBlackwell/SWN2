import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Faction } from '../../types/faction';

interface FactionsState {
  factions: Faction[];
  selectedFactionId: string | null;
}

const initialState: FactionsState = {
  factions: [],
  selectedFactionId: null,
};

const factionsSlice = createSlice({
  name: 'factions',
  initialState,
  reducers: {
    addFaction: (state, action: PayloadAction<Faction>) => {
      state.factions.push(action.payload);
    },
    removeFaction: (state, action: PayloadAction<string>) => {
      state.factions = state.factions.filter((f) => f.id !== action.payload);
      if (state.selectedFactionId === action.payload) {
        state.selectedFactionId = null;
      }
    },
    updateFaction: (state, action: PayloadAction<Faction>) => {
      const index = state.factions.findIndex((f) => f.id === action.payload.id);
      if (index !== -1) {
        state.factions[index] = action.payload;
      }
    },
    selectFaction: (state, action: PayloadAction<string | null>) => {
      state.selectedFactionId = action.payload;
    },
  },
});

export const { addFaction, removeFaction, updateFaction, selectFaction } =
  factionsSlice.actions;
export default factionsSlice.reducer;

