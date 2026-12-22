import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CategoryFilter } from '@/types/tutoring';

export type FilterState = {
  query: string;
  category: CategoryFilter;
  setQuery: (query: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clearFilters: () => void;
};

const DEFAULT_FILTERS = {
  query: '',
  category: 'All' as CategoryFilter,
};

/**
 * Search and category filters for the Sessions screen.
 * The selection is persisted with AsyncStorage so it survives an app restart.
 */
export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...DEFAULT_FILTERS,
      setQuery: (query) => set({ query }),
      setCategory: (category) => set({ category }),
      clearFilters: () => set({ ...DEFAULT_FILTERS }),
    }),
    {
      name: 'tutorhub.filters.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ query: state.query, category: state.category }),
    },
  ),
);

export const selectQuery = (state: FilterState): string => state.query;
export const selectCategory = (state: FilterState): CategoryFilter => state.category;
export const selectClearFilters = (state: FilterState): (() => void) => state.clearFilters;

export function hasActiveFilters(query: string, category: CategoryFilter): boolean {
  return query.trim().length > 0 || category !== 'All';
}
