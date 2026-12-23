export const LIMITS = {
  customWorldDesc: 80,
  regionName: 48,
  customTwist: 280,
  renditionName: 40,
  maxRenditions: 12,
  maxBorderPoints: 64,
  minPopulation: 5000,
  maxPopulation: 120000,
  minHeat: 0,
  maxHeat: 100,
  minComputeAllocation: 0,
  maxComputeAllocation: 100,
} as const;

export const STORAGE_KEYS = {
  session: "clean-slate-session-v1",
  renditions: "clean-slate-renditions-v1",
  baselineId: "clean-slate-baseline-v1",
} as const;
