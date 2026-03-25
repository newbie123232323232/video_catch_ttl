import type { BandwidthCostTier } from "../types.js";
export declare function scoreC1_systemLoadPercent(p: number): 10 | 100 | 70 | 40;
export declare function scoreC2_queryCostMs(ms: number): 10 | 100 | 70 | 40;
export declare function scoreC3_bandwidthCostTier(tier: BandwidthCostTier): 10 | 100 | 60 | 30;
