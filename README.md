# catching-duration (TypeScript)

This is a small learning project to decide **catch-ahead duration** (how much time ahead to preload the next part of a video) based on your scoring thresholds. It focuses only on **preload budget calculation** in **one session**. It is not a full caching framework.

## Purpose
- Provide a simple library to experiment with your A/B/C/D scoring and map the resulting score into `duration` for “preload the next video segment” right after a user clicks play.
- Return transparent output (`scores.breakdown`, `factors`) so you can debug and tune weights/thresholds.
- Keep the caller in control: the library **does not decide hard limits** (min/max) and **does not parse manifest**.

## Scope (intentionally minimal)
- Session-only in-memory cache keyed by `videoId` (no `sessionStorage`).
- No server adapters (Express/Next.js) and no header builders.
- No manifest parsing (HLS/DASH).

## File structure (current)
- `src/index.ts`: public entrypoint exports
- `src/types.ts`: public types for input/output/enums
- `src/core/`
  - `Calculator.ts`: orchestration + session cache by `videoId`
  - `ScoringEngine.ts`: compute A/B/C/D scores + breakdown + factors
  - `Constraints.ts`: `applyHardLimits` (clamp based on caller-provided `hardLimits`)
  - `OutputFormatter.ts`: build the final `CatchPlan`
- `src/factors/`
  - `DataCharacteristics.ts`: A1..A4
  - `UserContext.ts`: B1..B4
  - `SystemStatus.ts`: C1..C3
  - `TimeContext.ts`: D1..D3 (D3 is caller-provided)
- `src/strategies/StrategyMapper.ts`: map `totalScore` -> `strategy` + `durationSeconds`
- `src/utils/`: small helpers (`clamp`, `round1`, `formatBytes`, `factorEntry`)

## API

### `getCatchingPlan(input) => CatchPlan`
Call it right after the user clicks a video to get the preload plan.

### `clearCatchingDurationCache(videoId?)`
Utility to wipe the session cache for testing.

## Input (required)
`getCatchingPlan` requires these fields to compute the score:
- `videoId: string`
- Block A (data):
  - `dataSizeBytes: number` (A1)
  - `changeFrequencySeconds: number` (A2)
  - `dataSensitivity: "public" | "semi_public" | "personal" | "high_sensitive"` (A3)
  - `recordCount: number` (A4)
- Block B (user/device):
  - `userTier: "guest" | "regular" | "premium" | "vip"` (B1)
  - `accessFrequencyPerMinute: number` (B2)
  - `deviceNetworkTier: "desktop_wifi" | "mobile_wifi" | "mobile_4g_5g" | "mobile_3g_2g"` (B3)
  - `userBehavior: "revisit_old" | "abandon_mid" | "always_new"` (B4)
- Block C (system-ish):
  - `systemLoadPercent: number` (C1)
  - `queryCostMs: number` (C2)
  - `bandwidthCostTier: "cdn_cheap" | "medium" | "expensive" | "very_expensive"` (C3)
- Block D (time):
  - `seasonEventTier: "low" | "normal" | "high"` (D3)
  - `now?: Date` (used for D1/D2 via *local time*; defaults to `new Date()`)
- Hard constraints (caller decides):
  - `hardLimits: { minCatchAheadSeconds?, maxCatchAheadSeconds?, maxCatchAheadBytes?, bytesPerSecondEstimate? }`

If `strictInputs: true` (default), missing fields will throw immediately (fail loud).

## Output
Returns a `CatchPlan`:
- `duration: number` in seconds (clamped by `hardLimits`)
- `shouldCatch: boolean` (`duration > 0`)
- `strategy: { name, description, priority }` (derived from `totalScore`)
- `scores: { total, breakdown }` (A/B/C/D weighted breakdown)
- `factors: [...]` (debug: which factors pushed the score up/down)
- `metadata: { calculatedAt, expiresAt, version, fromCache }`

## Example
```ts
import { getCatchingPlan } from "catching-duration";

const plan = getCatchingPlan({
  videoId: "yt_123",
  now: new Date(),
  strictInputs: true,

  dataSizeBytes: 2.5 * 1024 * 1024,
  changeFrequencySeconds: 3600,
  dataSensitivity: "public",
  recordCount: 1000,

  userTier: "regular",
  accessFrequencyPerMinute: 1 / 60,
  deviceNetworkTier: "mobile_4g_5g",
  userBehavior: "revisit_old",

  systemLoadPercent: 50,
  queryCostMs: 20,
  bandwidthCostTier: "medium",

  seasonEventTier: "normal",

  hardLimits: {
    minCatchAheadSeconds: 0,
    maxCatchAheadSeconds: 120,
  },
});

if (plan.shouldCatch) {
  // Preload ahead using `plan.duration` (your project decides the actual fetch/range logic)
}
```

## Strengths
- Small and readable: separated scoring, constraints (clamp), and strategy mapping.
- Debug-friendly: you get `scores.breakdown` and `factors`.
- Session-only `videoId` cache makes it easy to test quickly without infra.

## Weaknesses / Limits (know this up front)
- It is a learning library: no CDN/Redis-level caching and no integration adapters.
- `duration` is mapped from `totalScore` via a fixed curve (no auto-tuning).
- The algorithm depends on caller-provided inputs. If your inputs for `dataSizeBytes`/`changeFrequencySeconds` are wrong, the result will be wrong too.

