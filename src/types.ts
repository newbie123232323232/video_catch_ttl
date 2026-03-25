export type CatchStrategy = "very_short" | "short" | "medium" | "long" | "very_long";

export type UserTier = "guest" | "regular" | "premium" | "vip";
export type DataSensitivity = "public" | "semi_public" | "personal" | "high_sensitive";
export type UserBehavior = "revisit_old" | "abandon_mid" | "always_new";
export type DeviceNetworkTier = "desktop_wifi" | "mobile_wifi" | "mobile_4g_5g" | "mobile_3g_2g";
export type BandwidthCostTier = "cdn_cheap" | "medium" | "expensive" | "very_expensive";
export type SeasonEventTier = "low" | "normal" | "high";

export interface CatchHardLimits {
  /**
   * Clamp "catch ahead duration" (time budget).
   * If you don't provide it, it defaults to [0..Infinity].
   */
  minCatchAheadSeconds?: number;
  maxCatchAheadSeconds?: number;

  /**
   * Optional byte-budget clamp: requires caller to also provide bytesPerSecondEstimate.
   * If bytesPerSecondEstimate is missing, maxCatchAheadBytes is ignored.
   */
  maxCatchAheadBytes?: number;
  bytesPerSecondEstimate?: number;
}

export interface CatchScoringInput {
  videoId: string;
  now?: Date;

  strictInputs?: boolean; // default: true

  // ---- KHỐI A: ĐẶC ĐIỂM DỮ LIỆU ----
  dataSizeBytes: number; // A1
  changeFrequencySeconds: number; // A2
  dataSensitivity: DataSensitivity; // A3
  recordCount: number; // A4

  // ---- KHỐI B: ĐẶC ĐIỂM NGƯỜI DÙNG ----
  userTier: UserTier; // B1
  accessFrequencyPerMinute: number; // B2
  deviceNetworkTier: DeviceNetworkTier; // B3
  userBehavior: UserBehavior; // B4

  // ---- KHỐI C: ĐẶC ĐIỂM HỆ THỐNG ----
  systemLoadPercent: number; // C1
  queryCostMs: number; // C2
  bandwidthCostTier: BandwidthCostTier; // C3

  // ---- KHỐI D: ĐẶC ĐIỂM THỜI GIAN ----
  seasonEventTier: SeasonEventTier; // D3

  hardLimits: CatchHardLimits; // do caller decide
}

export interface CatchPlan {
  videoId: string;

  // Final (after clamping)
  duration: number;
  unit: "seconds";
  shouldCatch: boolean;

  metadata: {
    calculatedAt: string;
    expiresAt: string | null;
    version: string;
    fromCache: boolean;
  };

  strategy: {
    name: CatchStrategy;
    description: string;
    priority: number; // 0..10
  };

  scores: {
    total: number; // 0..100
    breakdown: {
      dataCharacteristics: number;
      userContext: number;
      systemStatus: number;
      timeContext: number;
    };
  };

  factors: Array<{
    name: string;
    value: string;
    score: number;
    weight: number; // fraction of total, e.g. 0.15
    direction: "increase" | "decrease";
    impact: "high" | "medium" | "low";
  }>;
}

