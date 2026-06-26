"use client";

import { create } from "zustand";

/**
 * Lightweight UI-only state (separate from the hotel data store) for
 * things like the mobile sidebar drawer. Kept minimal on purpose — this
 * is purely presentational state, not domain data.
 */
interface UiStore {
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiStore>((set) => ({
  sidebarOpen: false,
  openSidebar: () => set({ sidebarOpen: true }),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
