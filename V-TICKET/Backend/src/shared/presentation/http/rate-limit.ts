import type { Request, RequestHandler } from 'express';
import type { RateLimiter } from '../../application/rate-limiter';
import { DomainError } from '../../domain/domain-error';

export interface RateRule {
  name: string;
  limit: number;
  windowSeconds: number;
  /** Khóa đếm (IP, email…); undefined thì bỏ qua luật này. */
  key: (req: Request) => string | undefined;
}

export const byIp = (req: Request) => req.ip?.replace(/^::ffff:/, '');

/** Mọi luật đều được tính; luật nào vượt thì 429 + `Retry-After` (BR-ACC-029). */
export function rateLimit(limiter: RateLimiter, code: string, ...rules: RateRule[]): RequestHandler {
  return (req, res, next) => {
    let wait = 0;
    for (const rule of rules) {
      const key = rule.key(req);
      if (key !== undefined) wait = Math.max(wait, limiter.hit(`${rule.name}:${key}`, rule.limit, rule.windowSeconds));
    }
    if (wait > 0) {
      res.set('Retry-After', String(wait));
      throw new DomainError(code, 429, 'Bạn thao tác quá nhanh, vui lòng thử lại sau', { retryAfter: wait });
    }
    next();
  };
}
