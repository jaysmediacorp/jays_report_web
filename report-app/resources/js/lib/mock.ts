// 示意資料產生器：後端還沒接的頁面先用它畫出版面。每次產生的數字固定（同樣的種子 → 同樣的結果）。
// 後端完成後，頁面改吃後端的 report prop，各功能的 mock.ts 就可以刪掉。

/** 可重現的亂數（0~1），同一個 seed 永遠得到同一串數字 */
export function seeded(seed: number) {
    let s = seed % 2147483647 || 1;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/** 在 base 上下 spread 比例內隨機浮動，取整數 */
export function around(rand: () => number, base: number, spread = 0.3): number {
    return Math.round(base * (1 - spread + rand() * spread * 2));
}

export function pick<T>(rand: () => number, list: T[]): T {
    return list[Math.floor(rand() * list.length)];
}
