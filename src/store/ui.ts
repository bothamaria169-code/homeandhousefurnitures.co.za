"use client";
import { create } from "zustand";

type Panel = "cart" | "checkin" | "wheel" | null;
/** Only one overlay is open at a time. */
export const useUi = create<{ panel: Panel; open: (p: Exclude<Panel, null>) => void; close: () => void }>()((set) => ({
  panel: null,
  open: (panel) => set({ panel }),
  close: () => set({ panel: null }),
}));
