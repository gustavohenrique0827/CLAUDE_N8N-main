import type { StateCreator } from "zustand";
import type { DirectorId } from "@jarvis/shared";

/**
 * Owns which director the persistent CommsDock is scoped to, and whether the dock is
 * expanded. `activeDirectorId` replaces the old per-page ChatPanel prop now that chat is
 * mounted once in AppShell instead of per-route — a page sets this on mount/unmount
 * instead of owning its own chat instance.
 */
export interface UiSlice {
  activeDirectorId: DirectorId | null;
  commsDockOpen: boolean;
  setActiveDirectorId: (id: DirectorId | null) => void;
  setCommsDockOpen: (open: boolean) => void;
  toggleCommsDock: () => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  activeDirectorId: null,
  commsDockOpen: true,
  setActiveDirectorId: (id) => set({ activeDirectorId: id }),
  setCommsDockOpen: (open) => set({ commsDockOpen: open }),
  toggleCommsDock: () => set((state) => ({ commsDockOpen: !state.commsDockOpen })),
});
