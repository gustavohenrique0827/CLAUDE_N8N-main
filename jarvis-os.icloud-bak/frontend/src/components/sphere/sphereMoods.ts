import type { SphereMode, SphereMood } from "../../state/slices/sphereSlice";

export const MOOD_COLOR: Record<SphereMood, [number, number, number]> = {
  neutral: [0.31, 0.84, 1.0],
  positive: [0.36, 1.0, 0.69],
  alert: [1.0, 0.36, 0.48],
};

export const MODE_PULSE_SPEED: Record<SphereMode, number> = {
  idle: 0.6,
  listening: 1.4,
  thinking: 2.2,
  speaking: 1.8,
  error: 0.9,
};
