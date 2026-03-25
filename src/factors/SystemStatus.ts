import type { BandwidthCostTier } from "../types.js";

export function scoreC1_systemLoadPercent(p: number) {
  if (p < 30) return 100;
  if (p < 60) return 70;
  if (p < 80) return 40;
  return 10;
}

export function scoreC2_queryCostMs(ms: number) {
  if (ms < 5) return 100;
  if (ms < 20) return 70;
  if (ms < 100) return 40;
  return 10;
}

export function scoreC3_bandwidthCostTier(tier: BandwidthCostTier) {
  switch (tier) {
    case "cdn_cheap":
      return 100;
    case "medium":
      return 60;
    case "expensive":
      return 30;
    case "very_expensive":
      return 10;
    default:
      return 60;
  }
}

