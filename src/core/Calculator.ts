import type { CatchHardLimits, CatchPlan, CatchScoringInput, CatchStrategy } from "../types.js";
import { clamp } from "../utils/numbers.js";
import { applyHardLimits } from "./Constraints.js";
import { computeScoreResult } from "./ScoringEngine.js";
import { buildCatchPlan } from "./OutputFormatter.js";
import { durationSecondsFromTotalScore, strategyFromTotalScore } from "../strategies/StrategyMapper.js";
import type { ScoreResult } from "./ScoringEngine.js";

const VERSION = "1.0.0";

type CachedSuggestion = {
  suggestedDurationSeconds: number;
  expiresAtMs: number;
  totalScore: number;
  breakdown: CatchPlan["scores"]["breakdown"];
  factors: CatchPlan["factors"];
  strategyName: CatchStrategy;
};

// Session-only in-memory cache (tab refresh clears it)
const sessionCache = new Map<string, CachedSuggestion>();

function safe<T>(v: T | undefined | null, fallback: T): T {
  return v === undefined || v === null ? fallback : v;
}

export function getCatchingPlan(input: CatchScoringInput): CatchPlan {
  const now = input.now ?? new Date();
  const strictInputs = input.strictInputs ?? true;
  const calculatedAtIso = now.toISOString();
  const calculatedAtMs = now.getTime();

  const missing: string[] = [];
  const mustHaveNumber = (key: keyof CatchScoringInput) => {
    const v = input[key];
    if (v === undefined || v === null || Number.isNaN(v as number)) missing.push(String(key));
  };
  const mustHaveValue = (key: keyof CatchScoringInput) => {
    const v = input[key];
    if (v === undefined || v === null) missing.push(String(key));
  };

  mustHaveValue("videoId");
  mustHaveNumber("dataSizeBytes");
  mustHaveNumber("changeFrequencySeconds");
  mustHaveValue("dataSensitivity");
  mustHaveNumber("recordCount");

  mustHaveValue("userTier");
  mustHaveNumber("accessFrequencyPerMinute");
  mustHaveValue("deviceNetworkTier");
  mustHaveValue("userBehavior");

  mustHaveNumber("systemLoadPercent");
  mustHaveNumber("queryCostMs");
  mustHaveValue("bandwidthCostTier");

  mustHaveValue("seasonEventTier");
  mustHaveValue("hardLimits");

  if (missing.length > 0 && strictInputs) {
    throw new Error(`[catching-duration] Missing required input fields: ${missing.join(", ")}`);
  }

  const dataSizeBytes = safe(input.dataSizeBytes, 1024);
  const changeFrequencySeconds = safe(input.changeFrequencySeconds, 3600);
  const dataSensitivity = safe(input.dataSensitivity, "public");
  const recordCount = safe(input.recordCount, 100);

  const userTier = safe(input.userTier, "regular");
  const accessFrequencyPerMinute = safe(input.accessFrequencyPerMinute, 1 / 60);
  const deviceNetworkTier = safe(input.deviceNetworkTier, "mobile_4g_5g");
  const userBehavior = safe(input.userBehavior, "revisit_old");

  const systemLoadPercent = safe(input.systemLoadPercent, 50);
  const queryCostMs = safe(input.queryCostMs, 20);
  const bandwidthCostTier = safe(input.bandwidthCostTier, "medium");

  const seasonEventTier = safe(input.seasonEventTier, "normal");

  const hardLimits: CatchHardLimits = input.hardLimits ?? {};

  const videoId = input.videoId;
  const cached = sessionCache.get(videoId);
  if (cached && cached.expiresAtMs > calculatedAtMs) {
    const bounded = applyHardLimits(cached.suggestedDurationSeconds, hardLimits);

    const strat = strategyFromTotalScore(cached.totalScore);
    const priority = clamp(Math.round((cached.totalScore / 100) * 10), 0, 10);

    return buildCatchPlan({
      videoId,
      durationSeconds: bounded,
      totalScore: cached.totalScore,
      breakdown: cached.breakdown,
      factors: cached.factors,
      strategyName: cached.strategyName,
      strategyDescription: strat.description,
      priority,
      calculatedAtIso,
      expiresAtIso: cached.expiresAtMs > calculatedAtMs ? new Date(cached.expiresAtMs).toISOString() : null,
      version: VERSION,
      fromCache: true,
    });
  }

  const score: ScoreResult = computeScoreResult({
    now,
    // A
    dataSizeBytes,
    changeFrequencySeconds,
    dataSensitivity,
    recordCount,
    // B
    userTier,
    accessFrequencyPerMinute,
    deviceNetworkTier,
    userBehavior,
    // C
    systemLoadPercent,
    queryCostMs,
    bandwidthCostTier,
    // D
    seasonEventTier,
  });

  const strat = strategyFromTotalScore(score.totalScore);
  const suggestedDurationSeconds = durationSecondsFromTotalScore(score.totalScore);
  const expiresAtMs = suggestedDurationSeconds > 0 ? calculatedAtMs + suggestedDurationSeconds * 1000 : calculatedAtMs;
  const bounded = applyHardLimits(suggestedDurationSeconds, hardLimits);
  const priority = clamp(Math.round((score.totalScore / 100) * 10), 0, 10);

  sessionCache.set(videoId, {
    suggestedDurationSeconds,
    expiresAtMs,
    totalScore: score.totalScore,
    breakdown: score.breakdown,
    factors: score.factors,
    strategyName: strat.name,
  });

  return buildCatchPlan({
    videoId,
    durationSeconds: bounded,
    totalScore: score.totalScore,
    breakdown: score.breakdown,
    factors: score.factors,
    strategyName: strat.name,
    strategyDescription: strat.description,
    priority,
    calculatedAtIso,
    expiresAtIso: suggestedDurationSeconds > 0 ? new Date(expiresAtMs).toISOString() : null,
    version: VERSION,
    fromCache: false,
  });
}

export function clearCatchingDurationCache(videoId?: string) {
  if (typeof videoId === "string") sessionCache.delete(videoId);
  else sessionCache.clear();
}

