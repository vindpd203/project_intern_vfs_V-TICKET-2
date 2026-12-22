import request from 'supertest';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('đăng ký & xác minh email (API-ACC-001..003)', () => {
  test('đăng ký trả 202, gửi mail xác minh; email trùng cũng 202 nhưng không gửi thêm (BR-ACC-007)', async () => {
    const first = await t.register().expect(202);
    await t.register(' Binh@Example.com ').expect(202);
    expect(first.text).not.toContain('argon2');
    expect(await t.mailer.to(EMAIL)).toHaveLength(1);
    const { rows } = await t.pool.query('SELECT count(*)::int AS n FROM users');
    expect(rows[0].n).toBe(1);
  });

  test('mật khẩu yếu → 422 ACC_WEAK_PASSWORD; field lạ hoặc thiếu acceptTerms → 400', async () => {
    const weak = await t.register(EMAIL, 'ngan').expect(422);
    expect(weak.body.code).toBe('ACC_WEAK_PASSWORD');
    await request(t.app)
      .post(`${API}/auth/register`)
      .send({ email: EMAIL, password: PASSWORD, fullName: 'X', acceptTerms: true, role: 'ADMIN' })
      .expect(400);
    await request(t.app).post(`${API}/auth/register`).send({ email: EMAIL, password: PASSWORD, fullName: 'X' }).expect(400);
  });

  test('chưa xác minh vẫn đăng nhập được nhưng chưa có role; xác minh → ACTIVE + CUSTOMER; token chỉ dùng 1 lần', async () => {
    await t.register().expect(202);
    const { accessToken } = await t.login();
    expect((await t.me(accessToken).expect(200)).body).toMatchObject({ status: 'PENDING_VERIFICATION', roles: [] });

    const token = await t.mailer.lastToken(EMAIL);
    const verified = await request(t.app).post(`${API}/auth/verify-email`).send({ token }).expect(200);
    expect(verified.body).toEqual({ status: 'ACTIVE' });
    expect((await t.me(accessToken).expect(200)).body).toMatchObject({ status: 'ACTIVE', emailVerified: true, roles: ['CUSTOMER'] });

    const again = await request(t.app).post(`${API}/auth/verify-email`).send({ token }).expect(400);
    expect(again.body.code).toBe('ACC_TOKEN_INVALID');
  });

  test('token hết hạn → 410 ACC_TOKEN_EXPIRED', async () => {
    await t.register().expect(202);
    await t.pool.query(`UPDATE verification_tokens SET expires_at = now() - interval '1 second'`);
    const res = await request(t.app).post(`${API}/auth/verify-email`).send({ token: await t.mailer.lastToken(EMAIL) }).expect(410);
    expect(res.body.code).toBe('ACC_TOKEN_EXPIRED');
  });

  test('gửi lại: token mới vô hiệu token cũ; tối đa 5 mail/ngày; email lạ vẫn 202', async () => {
    await t.register().expect(202);
    const oldToken = await t.mailer.lastToken(EMAIL);
    for (let i = 0; i < 5; i++) {
      await request(t.app).post(`${API}/auth/verify-email/resend`).send({ email: EMAIL }).expect(202);
    }
    expect(await t.mailer.to(EMAIL)).toHaveLength(5); // 1 lúc đăng ký + 4 lần gửi lại
    await request(t.app).post(`${API}/auth/verify-email`).send({ token: oldToken }).expect(400);
    await request(t.app).post(`${API}/auth/verify-email/resend`).send({ email: 'khong-co@example.com' }).expect(202);
  });
});
