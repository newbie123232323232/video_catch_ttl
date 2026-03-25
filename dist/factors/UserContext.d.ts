import type { DeviceNetworkTier, UserBehavior, UserTier } from "../types.js";
export declare function scoreB1_userTier(t: UserTier): 100 | 70 | 40 | 20;
export declare function scoreB2_accessFrequencyPerMinute(perMinute: number): 10 | 100 | 70 | 40;
export declare function scoreB3_deviceNetworkTier(tier: DeviceNetworkTier): 40 | 20 | 60 | 80;
export declare function scoreB4_userBehavior(b: UserBehavior): 100 | 20 | 60;
