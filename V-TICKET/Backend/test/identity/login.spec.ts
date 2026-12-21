import request from 'supertest';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('đăng nhập (API-ACC-004)', () => {
  test('trả access token + cookie refresh đúng thuộc tính', async () => {
    await t.verifiedUser();
    const res = await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(200);
    expect(res.body).toMatchObject({ expiresIn: 900, user: { fullName: 'Bình', status: 'ACTIVE', emailVerified: true } });
    expect(res.body.refreshToken).toBeUndefined();
    const cookie = ([] as string[]).concat(res.headers['set-cookie']).find((c) => c.startsWith('vt_refresh='))!;
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/v1\/auth/);
    expect(cookie).toMatch(/Max-Age=1209600/);
  });

  test('sai mật khẩu và email không tồn tại trả cùng lỗi 401', async () => {
    await t.verifiedUser();
    const wrong = await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-99' }).expect(401);
    const unknown = await request(t.app).post(`${API}/auth/login`).send({ email: 'x@example.com', password: PASSWORD }).expect(401);
    expect(wrong.body.code).toBe('ACC_INVALID_CREDENTIALS');
    expect(unknown.body.code).toBe(wrong.body.code);
  });

  test('5 lần sai trong 15 phút → khóa tạm 423 kể cả khi nhập đúng (BR-ACC-006)', async () => {
    await t.verifiedUser();
    for (let i = 0; i < 5; i++) {
      await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-99' }).expect(401);
    }
    t.rateLimiter.reset(); // kiểm khóa tạm ở domain, không phải rate limit 5 lần/phút/email
    const locked = await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(423);
    expect(locked.body.code).toBe('ACC_TEMPORARILY_LOCKED');
    expect(locked.body.retryAfter).toBeGreaterThan(0);
  });

  test('lần sai cũ hơn 15 phút không tính; đăng nhập đúng reset bộ đếm', async () => {
    await t.verifiedUser();
    for (let i = 0; i < 4; i++) {
      await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-99' }).expect(401);
    }
    await t.pool.query(`UPDATE login_history SET occurred_at = occurred_at - interval '16 minutes'`);
    t.rateLimiter.reset();
    await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-99' }).expect(401);
    await t.login(); // không bị khóa
    const { rows } = await t.pool.query('SELECT failed_login_count FROM users');
    expect(rows[0].failed_login_count).toBe(0);
  });

  test('tài khoản LOCKED → 423 ACC_ACCOUNT_LOCKED và không nhận link đặt lại mật khẩu', async () => {
    await t.verifiedUser();
    await t.pool.query(`UPDATE users SET status = 'LOCKED', lock_reason = 'test'`);
    const res = await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(423);
    expect(res.body.code).toBe('ACC_ACCOUNT_LOCKED');
    const before = (await t.mailer.all()).length;
    await request(t.app).post(`${API}/auth/password/forgot`).send({ email: EMAIL }).expect(202);
    expect(await t.mailer.all()).toHaveLength(before);
  });

  test('phiên thứ 11 thu hồi phiên dùng lâu nhất (BR-ACC-015)', async () => {
    await t.verifiedUser();
    const first = await t.login();
    for (let i = 0; i < 10; i++) {
      if (i % 4 === 0) t.rateLimiter.reset();
      await t.login();
    }
    const { rows } = await t.pool.query(`SELECT count(*)::int AS n FROM sessions WHERE status = 'ACTIVE'`);
    expect(rows[0].n).toBe(10);
    await t.refresh(first.cookie).expect(401);
  });
});
