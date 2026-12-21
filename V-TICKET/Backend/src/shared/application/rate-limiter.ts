/** Bộ đếm theo cửa sổ (BR-ACC-029). Trả số giây phải chờ; 0 = được phép và đã tính lượt này. */
export interface RateLimiter {
  hit(key: string, limit: number, windowSeconds: number): number;
}
