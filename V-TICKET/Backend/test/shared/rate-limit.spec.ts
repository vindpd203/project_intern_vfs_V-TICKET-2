import { InMemoryRateLimiter } from '../../src/shared/infrastructure/rate-limit/in-memory-rate-limiter';

test('đếm theo cửa sổ cố định, trả số giây phải chờ và mở lại khi hết cửa sổ', () => {
  let now = Date.parse('2026-12-21T10:00:00Z');
  const limiter = new InMemoryRateLimiter({ now: () => new Date(now), every: () => () => undefined });

  expect([1, 2, 3].map(() => limiter.hit('login:1.2.3.4', 2, 60))).toEqual([0, 0, 60]);
  expect(limiter.hit('login:5.6.7.8', 2, 60)).toBe(0); // khóa khác đếm riêng
  now += 45_000;
  expect(limiter.hit('login:1.2.3.4', 2, 60)).toBe(15);
  now += 15_000;
  expect(limiter.hit('login:1.2.3.4', 2, 60)).toBe(0);
});
