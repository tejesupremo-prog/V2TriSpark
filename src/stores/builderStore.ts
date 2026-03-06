// src/stores/builderStore.ts
// Activity Builder store — manual curation of the day-by-day itinerary
import { create } from 'zustand';
import {
  ScheduleItem,
  ActivitySearchResult,
  TripMode,
  SpecialCircumstances,
} from '@shared/types';

interface BuilderState {
  mode: TripMode;
  searchResults: ActivitySearchResult[];
  selectedSlot: { dayNumber: number; time: string } | null;
  pendingItem: Partial<ScheduleItem> | null;
  alternatives: ScheduleItem[];
  isSearching: boolean;
  isBottomSheetOpen: boolean;
  error: string | null;
  activeFilters: {
    autismCertified: boolean;
    maxSensoryLevel: 'Low' | 'Medium' | 'High';
    maxCost: number | null;
  };

  setMode: (mode: TripMode) => void;
  setSearchResults: (results: ActivitySearchResult[]) => void;
  selectSlot: (dayNumber: number, time: string) => void;
  clearSlot: () => void;
  setPendingItem: (item: Partial<ScheduleItem> | null) => void;
  setAlternatives: (alternatives: ScheduleItem[]) => void;
  openAlternativePicker: (alternatives: ScheduleItem[]) => void;
  closeAlternativePicker: () => void;
  setSearching: (isSearching: boolean) => void;
  setError: (error: string | null) => void;
  applyFiltersFromCircumstances: (
    circumstances: SpecialCircumstances,
  ) => void;
  updateFilters: (
    filters: Partial<BuilderState['activeFilters']>,
  ) => void;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  mode: 'ai-generated',
  searchResults: [],
  selectedSlot: null,
  pendingItem: null,
  alternatives: [],
  isSearching: false,
  isBottomSheetOpen: false,
  error: null,
  activeFilters: {
    autismCertified: false,
    maxSensoryLevel: 'High',
    maxCost: null,
  },

  setMode: (mode) => set({ mode }),

  setSearchResults: (searchResults) => set({ searchResults }),

  selectSlot: (dayNumber, time) =>
    set({ selectedSlot: { dayNumber, time } }),

  clearSlot: () => set({ selectedSlot: null, pendingItem: null }),

  setPendingItem: (pendingItem) => set({ pendingItem }),

  setAlternatives: (alternatives) => set({ alternatives }),

  openAlternativePicker: (alternatives) =>
    set({ alternatives, isBottomSheetOpen: true }),

  closeAlternativePicker: () =>
    set({ isBottomSheetOpen: false, alternatives: [] }),

  setSearching: (isSearching) => set({ isSearching }),

  setError: (error) => set({ error }),

  applyFiltersFromCircumstances: (circumstances) =>
    set((state) => ({
      activeFilters: {
        ...state.activeFilters,
        autismCertified: circumstances.autism,
        maxSensoryLevel:
          circumstances.sensory || circumstances.autism ? 'Low' : 'High',
      },
    })),

  updateFilters: (filters) =>
    set((state) => ({
      activeFilters: { ...state.activeFilters, ...filters },
    })),
}));
