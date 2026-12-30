import type { StateCreator } from "zustand";

export type SphereMode = "idle" | "listening" | "thinking" | "speaking" | "error";
export type SphereMood = "neutral" | "positive" | "alert";

export interface SphereSlice {
  sphereMode: SphereMode;
  sphereMood: SphereMood;
  micVolume: number; // 0..1
  setSphereMode: (mode: SphereMode) => void;
  setSphereMood: (mood: SphereMood) => void;
  setMicVolume: (volume: number) => void;
}

export const createSphereSlice: StateCreator<SphereSlice> = (set) => ({
  sphereMode: "idle",
  sphereMood: "neutral",
  micVolume: 0,
  setSphereMode: (mode) => set({ sphereMode: mode }),
  setSphereMood: (mood) => set({ sphereMood: mood }),
  setMicVolume: (volume) => set({ micVolume: Math.max(0, Math.min(1, volume)) }),
});
