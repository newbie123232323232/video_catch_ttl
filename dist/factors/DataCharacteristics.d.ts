import type { DataSensitivity } from "../types.js";
export declare function scoreA1_dataSizeBytes(bytes: number): 10 | 100 | 70 | 40;
export declare function scoreA2_changeFrequencySeconds(sec: number): 0 | 100 | 20 | 60 | 80;
export declare function scoreA3_sensitivity(s: DataSensitivity): 0 | 100 | 60 | 30;
export declare function scoreA4_recordCount(n: number): 10 | 100 | 70 | 40;
