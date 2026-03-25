import type { CatchPlan } from "../types.js";
import { round1 } from "./numbers.js";

export function factorEntry(
  name: string,
  value: string,
  score: number,
  weight: number,
): CatchPlan["factors"][number] {
  const direction = score >= 50 ? "increase" : "decrease";
  const impact: "high" | "medium" | "low" = weight >= 0.1 ? "high" : weight >= 0.07 ? "medium" : "low";
  return { name, value, score: round1(score), weight, direction, impact };
}

