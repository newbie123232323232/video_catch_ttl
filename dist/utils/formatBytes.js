import { round1 } from "./numbers.js";
export function formatBytes(bytes) {
    const abs = Math.abs(bytes);
    if (abs < 1024)
        return `${bytes}B`;
    const kb = bytes / 1024;
    if (abs < 1024 * 1024)
        return `${round1(kb)}KB`;
    const mb = bytes / (1024 * 1024);
    return `${round1(mb)}MB`;
}
