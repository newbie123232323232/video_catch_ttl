import type { CatchStrategy } from "../types.js";

export function strategyFromTotalScore(total: number): { name: CatchStrategy; description: string } {
  if (total >= 90) return { name: "very_long", description: "6-24h catch budget (clamped by hard limits)" };
  if (total >= 70) return { name: "long", description: "1-6h catch budget (clamped by hard limits)" };
  if (total >= 50) return { name: "medium", description: "5-30m catch budget (clamped by hard limits)" };
  if (total >= 30) return { name: "short", description: "30s-2m catch budget (clamped by hard limits)" };
  if (total >= 10) return { name: "very_short", description: "5-30s catch budget (clamped by hard limits)" };
  return { name: "very_short", description: "0s catch budget" };
}

export function durationSecondsFromTotalScore(total: number) {
  if (total < 10) return 0;
  if (total < 30) {
    const ratio = (total - 10) / 20;
    return Math.round(5 + ratio * (30 - 5));
  }
  if (total < 50) {
    const ratio = (total - 30) / 20;
    return Math.round(30 + ratio * (120 - 30));
  }
  if (total < 70) {
    const ratio = (total - 50) / 20;
    return Math.round(300 + ratio * (1800 - 300));
  }
  if (total < 90) {
    const ratio = (total - 70) / 20;
    return Math.round(3600 + ratio * (21600 - 3600));
  }
  const ratio = (total - 90) / 10;
  return Math.round(21600 + ratio * (86400 - 21600));
}

