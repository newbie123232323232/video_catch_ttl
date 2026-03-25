import type { CatchStrategy } from "../types.js";
export declare function strategyFromTotalScore(total: number): {
    name: CatchStrategy;
    description: string;
};
export declare function durationSecondsFromTotalScore(total: number): number;
