import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Sector } from '../../types/sector';

interface SectorState {
  currentSector: Sector | null;
  selectedSystemId: string | null;
}

const initialState: SectorState = {
  currentSector: null,
  selectedSystemId: null,
};

const sectorSlice = createSlice({
  name: 'sector',
  initialState,
  reducers: {
    setSector: (state, action: PayloadAction<Sector>) => {
      state.currentSector = action.payload;
    },
    clearSector: (state) => {
      state.currentSector = null;
      state.selectedSystemId = null;
    },
    selectSystem: (state, action: PayloadAction<string | null>) => {
      state.selectedSystemId = action.payload;
    },
  },
});

export const { setSector, clearSector, selectSystem } = sectorSlice.actions;
export default sectorSlice.reducer;

