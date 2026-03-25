export function scoreA1_dataSizeBytes(bytes) {
    if (bytes < 1024)
        return 100;
    if (bytes <= 100 * 1024)
        return 70;
    if (bytes <= 1024 * 1024)
        return 40;
    return 10;
}
export function scoreA2_changeFrequencySeconds(sec) {
    if (sec < 1)
        return 0;
    if (sec < 60)
        return 20;
    if (sec < 3600)
        return 60;
    if (sec < 86400)
        return 80;
    return 100;
}
export function scoreA3_sensitivity(s) {
    switch (s) {
        case "public":
            return 100;
        case "semi_public":
            return 60;
        case "personal":
            return 30;
        case "high_sensitive":
            return 0;
        default:
            return 0;
    }
}
export function scoreA4_recordCount(n) {
    if (n < 100)
        return 100;
    if (n <= 1000)
        return 70;
    if (n <= 10000)
        return 40;
    return 10;
}
