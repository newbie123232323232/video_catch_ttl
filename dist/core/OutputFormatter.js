import { round1 } from "../utils/numbers.js";
export function buildCatchPlan(args) {
    return {
        videoId: args.videoId,
        duration: args.durationSeconds,
        unit: "seconds",
        shouldCatch: args.durationSeconds > 0,
        metadata: {
            calculatedAt: args.calculatedAtIso,
            expiresAt: args.expiresAtIso,
            version: args.version,
            fromCache: args.fromCache,
        },
        strategy: {
            name: args.strategyName,
            description: args.strategyDescription,
            priority: args.priority,
        },
        scores: {
            total: round1(args.totalScore),
            breakdown: args.breakdown,
        },
        factors: args.factors,
    };
}
