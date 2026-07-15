import { create } from 'zustand';

import type { ScanResult } from '@/model/scan/AIResponseModel';

type PendingScanFoodState = {
  pendingScanResult: ScanResult | null;
  setPendingScanResult: (result: ScanResult) => void;
  clearPendingScanResult: () => void;
};

export const usePendingScanFoodStore = create<PendingScanFoodState>((set) => ({
  pendingScanResult: null,
  setPendingScanResult: (result) => set({ pendingScanResult: result }),
  clearPendingScanResult: () => set({ pendingScanResult: null }),
}));
