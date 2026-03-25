export function scoreB1_userTier(t) {
    switch (t) {
        case "guest":
            return 100;
        case "regular":
            return 70;
        case "premium":
            return 40;
        case "vip":
            return 20;
        default:
            return 70;
    }
}
export function scoreB2_accessFrequencyPerMinute(perMinute) {
    if (perMinute <= 1 / (24 * 60))
        return 100;
    if (perMinute <= 1 / 60)
        return 70;
    if (perMinute <= 1)
        return 40;
    return 10;
}
export function scoreB3_deviceNetworkTier(tier) {
    switch (tier) {
        case "desktop_wifi":
            return 80;
        case "mobile_wifi":
            return 60;
        case "mobile_4g_5g":
            return 40;
        case "mobile_3g_2g":
            return 20;
        default:
            return 40;
    }
}
export function scoreB4_userBehavior(b) {
    switch (b) {
        case "revisit_old":
            return 100;
        case "abandon_mid":
            return 60;
        case "always_new":
            return 20;
        default:
            return 60;
    }
}
