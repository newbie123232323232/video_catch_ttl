import type { SeasonEventTier } from "../types.js";
export declare function scoreD1_timeOfDay(now: Date): 50 | 100 | 70 | 30;
export declare function scoreD2_dayOfWeek(now: Date): 50 | 80 | 30;
export declare function scoreD3_seasonEventTier(t: SeasonEventTier): 100 | 60 | 30;
