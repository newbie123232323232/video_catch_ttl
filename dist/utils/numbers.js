export function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
}
export function round1(n) {
    return Math.round(n * 10) / 10;
}
