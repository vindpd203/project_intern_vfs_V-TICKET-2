import { systemClock, type Clock } from '../../application/clock';
import type { RateLimiter } from '../../application/rate-limiter';

const SWEEP_AT = 10_000;

/**
 * Cửa sổ cố định trong process (ADR-008 O1, PO chọn 21/12/2026).
 * shortcut: không chia sẻ giữa nhiều node API; đổi sang Redis/PostgreSQL sau port `RateLimiter` khi scale ngang (PoC-01).
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly clock: Clock = systemClock) {}

  hit(key: string, limit: number, windowSeconds: number): number {
    const now = this.clock.now().getTime();
    if (this.windows.size > SWEEP_AT) {
      for (const [k, w] of this.windows) if (w.resetAt <= now) this.windows.delete(k);
    }
    let window = this.windows.get(key);
    if (!window || window.resetAt <= now) {
      window = { count: 0, resetAt: now + windowSeconds * 1000 };
      this.windows.set(key, window);
    }
    if (window.count >= limit) return Math.ceil((window.resetAt - now) / 1000);
    window.count++;
    return 0;
  }

  /** Test xóa bộ đếm giữa các ca. */
  reset(): void {
    this.windows.clear();
  }
}
