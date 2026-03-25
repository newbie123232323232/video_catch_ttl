import type { CatchPlan, CatchStrategy } from "../types.js";
export declare function buildCatchPlan(args: {
    videoId: string;
    durationSeconds: number;
    totalScore: number;
    breakdown: CatchPlan["scores"]["breakdown"];
    factors: CatchPlan["factors"];
    strategyName: CatchStrategy;
    strategyDescription: string;
    priority: number;
    calculatedAtIso: string;
    expiresAtIso: string | null;
    version: string;
    fromCache: boolean;
}): CatchPlan;
