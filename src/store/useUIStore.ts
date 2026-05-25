import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';

interface UIState {
  activeStationId: string | null;
  openStation: (stationId: string) => void;
  closeStation: () => void;

  theme: Theme;
  setTheme: (t: Theme) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      activeStationId: null,
      openStation: (id) => set({ activeStationId: id }),
      closeStation: () => set({ activeStationId: null }),
      theme: 'light',
      setTheme: (t) => set({ theme: t }),
    }),
    {
      name: 'social-cue-ui',
      partialize: (s) => ({ theme: s.theme }),
    },
  ),
);
