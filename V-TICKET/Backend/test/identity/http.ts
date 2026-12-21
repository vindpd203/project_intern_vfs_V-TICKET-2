import request from 'supertest';
import { clearDatabase, setup } from '../helpers';

export const API = '/api/v1';
export const EMAIL = 'binh@example.com';
export const PASSWORD = 'mat-khau-dung-2026';

/** Lấy `vt_refresh=...` từ header Set-Cookie. */
export function refreshCookie(setCookie: unknown): string {
  const raw = ([] as string[]).concat(setCookie as string[]).find((c) => c.startsWith('vt_refresh='));
  if (!raw) throw new Error('Thiếu cookie vt_refresh');
  return raw.split(';')[0];
}

/**
 * Đăng ký hook Jest (dựng app trên PostgreSQL thật, xóa dữ liệu trước mỗi test) và trả các hàm gọi API hay dùng.
 * Gọi một lần ở đầu mỗi file test.
 */
export function useIdentityApi() {
  let ctx: Awaited<ReturnType<typeof setup>>;
  beforeAll(async () => {
    ctx = await setup();
  });
  beforeEach(async () => {
    await clearDatabase(ctx.pool);
    ctx.mailer.sent.length = 0;
    ctx.rateLimiter.reset();
    ctx.blockedIps.clear();
    ctx.deletionBlockers.length = 0;
  });
  afterAll(() => ctx.pool.end());

  const t = {
    get app() {
      return ctx.app;
    },
    get pool() {
      return ctx.pool;
    },
    get blockedIps() {
      return ctx.blockedIps;
    },
    get rateLimiter() {
      return ctx.rateLimiter;
    },
    get deletionBlockers() {
      return ctx.deletionBlockers;
    },
    get google() {
      return ctx.google;
    },
    get identity() {
      return ctx.identity;
    },
    get mailer() {
      return ctx.mailer;
    },
    register: (email = EMAIL, password = PASSWORD) =>
      request(ctx.app).post(`${API}/auth/register`).send({ email, password, fullName: 'Bình', acceptTerms: true }),
    async verifiedUser(email = EMAIL) {
      await t.register(email).expect(202);
      await request(ctx.app).post(`${API}/auth/verify-email`).send({ token: await ctx.mailer.lastToken(email) }).expect(200);
    },
    /** Đăng nhập, trả access token và cookie refresh. */
    async login(email = EMAIL, password = PASSWORD) {
      const res = await request(ctx.app).post(`${API}/auth/login`).send({ email, password }).expect(200);
      return { accessToken: res.body.accessToken as string, cookie: refreshCookie(res.headers['set-cookie']) };
    },
    refresh: (cookie: string) =>
      request(ctx.app).post(`${API}/auth/refresh`).set('Cookie', cookie).set('X-Requested-With', 'vticket'),
    me: (accessToken: string) => request(ctx.app).get(`${API}/me`).set('Authorization', `Bearer ${accessToken}`),
  };
  return t;
}
