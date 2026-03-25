export function scoreD1_timeOfDay(now) {
    const h = now.getHours();
    if (h >= 0 && h < 6)
        return 100;
    if (h >= 6 && h < 9)
        return 70;
    if ((h >= 9 && h < 11) || (h >= 19 && h < 22))
        return 30;
    return 50;
}
export function scoreD2_dayOfWeek(now) {
    const d = now.getDay(); // Sun=0..Sat=6
    const isWeekend = d === 0 || d === 6;
    if (isWeekend)
        return 80;
    if (d === 1 || d === 2)
        return 50; // Mon/Tue
    return 30; // Wed-Fri
}
export function scoreD3_seasonEventTier(t) {
    switch (t) {
        case "low":
            return 100;
        case "normal":
            return 60;
        case "high":
            return 30;
        default:
            return 60;
    }
}
