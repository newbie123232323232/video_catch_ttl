import { round1 } from "./numbers.js";
export function factorEntry(name, value, score, weight) {
    const direction = score >= 50 ? "increase" : "decrease";
    const impact = weight >= 0.1 ? "high" : weight >= 0.07 ? "medium" : "low";
    return { name, value, score: round1(score), weight, direction, impact };
}
