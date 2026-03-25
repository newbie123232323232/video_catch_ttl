import type { BandwidthCostTier, DataSensitivity, DeviceNetworkTier, SeasonEventTier, UserBehavior, UserTier } from "../types.js";
export type ScoreBreakdown = {
    dataCharacteristics: number;
    userContext: number;
    systemStatus: number;
    timeContext: number;
};
export type ScoreResult = {
    totalScore: number;
    breakdown: ScoreBreakdown;
    factors: Array<{
        name: string;
        value: string;
        score: number;
        weight: number;
        direction: "increase" | "decrease";
        impact: "high" | "medium" | "low";
    }>;
};
export declare function computeScoreResult(args: {
    now: Date;
    dataSizeBytes: number;
    changeFrequencySeconds: number;
    dataSensitivity: DataSensitivity;
    recordCount: number;
    userTier: UserTier;
    accessFrequencyPerMinute: number;
    deviceNetworkTier: DeviceNetworkTier;
    userBehavior: UserBehavior;
    systemLoadPercent: number;
    queryCostMs: number;
    bandwidthCostTier: BandwidthCostTier;
    seasonEventTier: SeasonEventTier;
}): ScoreResult;
