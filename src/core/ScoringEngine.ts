import type {
  BandwidthCostTier,
  DataSensitivity,
  DeviceNetworkTier,
  SeasonEventTier,
  UserBehavior,
  UserTier,
} from "../types.js";
import { factorEntry } from "../utils/factor.js";
import { formatBytes } from "../utils/formatBytes.js";
import { round1 } from "../utils/numbers.js";
import { scoreA1_dataSizeBytes, scoreA2_changeFrequencySeconds, scoreA3_sensitivity, scoreA4_recordCount } from "../factors/DataCharacteristics.js";
import { scoreB1_userTier, scoreB2_accessFrequencyPerMinute, scoreB3_deviceNetworkTier, scoreB4_userBehavior } from "../factors/UserContext.js";
import { scoreC1_systemLoadPercent, scoreC2_queryCostMs, scoreC3_bandwidthCostTier } from "../factors/SystemStatus.js";
import { scoreD1_timeOfDay, scoreD2_dayOfWeek, scoreD3_seasonEventTier } from "../factors/TimeContext.js";

const W = {
  A1: 0.15,
  A2: 0.1,
  A3: 0.1,
  A4: 0.05,
  B1: 0.08,
  B2: 0.07,
  B3: 0.05,
  B4: 0.05,
  C1: 0.08,
  C2: 0.07,
  C3: 0.05,
  D1: 0.05,
  D2: 0.05,
  D3: 0.05,
} as const;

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

export function computeScoreResult(args: {
  now: Date;

  // A
  dataSizeBytes: number;
  changeFrequencySeconds: number;
  dataSensitivity: DataSensitivity;
  recordCount: number;

  // B
  userTier: UserTier;
  accessFrequencyPerMinute: number;
  deviceNetworkTier: DeviceNetworkTier;
  userBehavior: UserBehavior;

  // C
  systemLoadPercent: number;
  queryCostMs: number;
  bandwidthCostTier: BandwidthCostTier;

  // D
  seasonEventTier: SeasonEventTier;
}): ScoreResult {
  const {
    now,
    dataSizeBytes,
    changeFrequencySeconds,
    dataSensitivity,
    recordCount,
    userTier,
    accessFrequencyPerMinute,
    deviceNetworkTier,
    userBehavior,
    systemLoadPercent,
    queryCostMs,
    bandwidthCostTier,
    seasonEventTier,
  } = args;

  // A1..A4
  const A1 = scoreA1_dataSizeBytes(dataSizeBytes);
  const A2 = scoreA2_changeFrequencySeconds(changeFrequencySeconds);
  const A3 = scoreA3_sensitivity(dataSensitivity);
  const A4 = scoreA4_recordCount(recordCount);

  // B1..B4
  const B1 = scoreB1_userTier(userTier);
  const B2 = scoreB2_accessFrequencyPerMinute(accessFrequencyPerMinute);
  const B3 = scoreB3_deviceNetworkTier(deviceNetworkTier);
  const B4 = scoreB4_userBehavior(userBehavior);

  // C1..C3
  const C1 = scoreC1_systemLoadPercent(systemLoadPercent);
  const C2 = scoreC2_queryCostMs(queryCostMs);
  const C3 = scoreC3_bandwidthCostTier(bandwidthCostTier);

  // D1..D3
  const D1 = scoreD1_timeOfDay(now);
  const D2 = scoreD2_dayOfWeek(now);
  const D3 = scoreD3_seasonEventTier(seasonEventTier);

  // Weighted sum (weights already represent total contribution, sum to 1)
  const dataCharacteristics = A1 * W.A1 + A2 * W.A2 + A3 * W.A3 + A4 * W.A4;
  const userContext = B1 * W.B1 + B2 * W.B2 + B3 * W.B3 + B4 * W.B4;
  const systemStatus = C1 * W.C1 + C2 * W.C2 + C3 * W.C3;
  const timeContext = D1 * W.D1 + D2 * W.D2 + D3 * W.D3;

  const totalScore = dataCharacteristics + userContext + systemStatus + timeContext;

  const factors = [
    factorEntry("data_size", formatBytes(dataSizeBytes), A1, W.A1),
    factorEntry("change_frequency", `${changeFrequencySeconds}s`, A2, W.A2),
    factorEntry("data_sensitivity", `${dataSensitivity}`, A3, W.A3),
    factorEntry("record_count", `${recordCount}`, A4, W.A4),
    factorEntry("user_tier", `${userTier}`, B1, W.B1),
    factorEntry("access_frequency", `${accessFrequencyPerMinute.toFixed(4)}/min`, B2, W.B2),
    factorEntry("device_network", `${deviceNetworkTier}`, B3, W.B3),
    factorEntry("user_behavior", `${userBehavior}`, B4, W.B4),
    factorEntry("system_load", `${systemLoadPercent}%`, C1, W.C1),
    factorEntry("query_cost", `${queryCostMs}ms`, C2, W.C2),
    factorEntry("bandwidth_cost", `${bandwidthCostTier}`, C3, W.C3),
    factorEntry("time_context", `${now.toISOString()}`, D1, W.D1),
    factorEntry("day_of_week", `${now.toDateString()}`, D2, W.D2),
    factorEntry("season_event", `${seasonEventTier}`, D3, W.D3),
  ];

  return {
    totalScore,
    breakdown: {
      dataCharacteristics: round1(dataCharacteristics),
      userContext: round1(userContext),
      systemStatus: round1(systemStatus),
      timeContext: round1(timeContext),
    },
    factors,
  };
}

