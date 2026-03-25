import type { CatchHardLimits } from "../types.js";
import { clamp } from "../utils/numbers.js";

export function applyHardLimits(suggestedSeconds: number, hardLimits: CatchHardLimits): number {
  let seconds = suggestedSeconds;

  const { minCatchAheadSeconds, maxCatchAheadSeconds, maxCatchAheadBytes, bytesPerSecondEstimate } = hardLimits;

  const minS = typeof minCatchAheadSeconds === "number" ? minCatchAheadSeconds : 0;
  const maxS = typeof maxCatchAheadSeconds === "number" ? maxCatchAheadSeconds : Number.POSITIVE_INFINITY;
  seconds = clamp(seconds, minS, maxS);

  if (typeof maxCatchAheadBytes === "number" && typeof bytesPerSecondEstimate === "number" && bytesPerSecondEstimate > 0) {
    const maxByBytes = Math.floor(maxCatchAheadBytes / bytesPerSecondEstimate);
    seconds = Math.min(seconds, maxByBytes);
  }

  if (!Number.isFinite(seconds) || seconds < 0) return 0;
  return Math.round(seconds);
}

