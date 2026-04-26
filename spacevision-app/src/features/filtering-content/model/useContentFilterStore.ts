import { create } from 'zustand';

interface ContentFilterState {
  selectedContentIds: string[];
  toggle: (id: string) => void;
  reset: () => void;
}

export const useContentFilterStore = create<ContentFilterState>((set) => ({
  selectedContentIds: [],
  toggle: (id) =>
    set((state) => ({
      selectedContentIds: state.selectedContentIds.includes(id)
        ? state.selectedContentIds.filter((s) => s !== id)
        : [...state.selectedContentIds, id],
    })),
  reset: () => set({ selectedContentIds: [] }),
}));
