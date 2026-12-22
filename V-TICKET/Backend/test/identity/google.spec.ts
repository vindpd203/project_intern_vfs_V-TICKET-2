import request from 'supertest';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();
const GOOGLE_EMAIL = 'google@example.com';

beforeEach(() => {
  t.google.next = { subject: 'google-sub-1', email: GOOGLE_EMAIL, emailVerified: true, name: 'Người dùng Google' };
});

/** API-ACC-046 → cookie vt_oauth + state; API-ACC-047 với cookie đó. */
async function startAndCallback(status: number, state?: string) {
  const start = await request(t.app).get(`${API}/auth/oauth/google/start`).expect(302);
  const url = new URL(start.headers.location as string);
  expect(url.origin).toBe('https://idp.test');
  const cookie = ([] as string[]).concat(start.headers['set-cookie']).find((c) => c.startsWith('vt_oauth='))!;
  expect(cookie).toMatch(/HttpOnly/);
  return request(t.app)
    .post(`${API}/auth/oauth/google/callback`)
    .set('Cookie', cookie.split(';')[0])
    .send({ code: 'auth-code', state: state ?? url.searchParams.get('state') })
    .expect(status);
}

const count = async (sql: string, params: unknown[] = []) => Number((await t.pool.query(sql, params)).rows[0].n);

describe('đăng nhập Google (FEAT-ACC-017)', () => {
  test('Tài khoản chỉ có Google: tự khóa bằng OTP step-up, mở lại bằng link không cần mật khẩu (API-ACC-058)', async () => {
    const { accessToken } = (await startAndCallback(200)).body;
    const auth = { Authorization: `Bearer ${accessToken}` };
    const sent = await request(t.app).post(`${API}/auth/otp/send`).set(auth).send({ purpose: 'STEP_UP', channel: 'EMAIL' }).expect(202);
    const code = /(\d{6})/.exec((await t.mailer.to(GOOGLE_EMAIL)).at(-1)!.text)![1];
    const { stepUpToken } = (await request(t.app).post(`${API}/auth/otp/verify`).set(auth).send({ otpId: sent.body.otpId, code }).expect(200)).body;
    await request(t.app).post(`${API}/me/account-closure`).set(auth).send({ type: 'LOCK', stepUpToken }).expect(202);

    const token = await t.mailer.lastToken(GOOGLE_EMAIL);
    expect((await request(t.app).post(`${API}/auth/account/reactivate`).send({ token }).expect(200)).body).toEqual({ status: 'ACTIVE' });
    await startAndCallback(200);
  });

  test('TC-ACC-076: email mới → tạo tài khoản ACTIVE, liên kết, phát identity.user.registered; lần sau đăng nhập thẳng', async () => {
    const res = await startAndCallback(200);
    expect(res.body).toMatchObject({ user: { status: 'ACTIVE', emailVerified: true } });
    expect(res.body.accessToken).toBeTruthy();
    expect(await count(`SELECT count(*) n FROM external_identities WHERE provider='GOOGLE' AND subject='google-sub-1'`)).toBe(1);
    expect(await count(`SELECT count(*) n FROM domain_events WHERE event_type='identity.user.registered'`)).toBe(1);

    await startAndCallback(200);
    expect(await count(`SELECT count(*) n FROM users`)).toBe(1);
    expect(await count(`SELECT count(*) n FROM login_history WHERE method='GOOGLE' AND result='SUCCESS'`)).toBe(2);
  });

  test('TC-ACC-077: email đã có → 409 cần liên kết; sai mật khẩu 401 và bị tính; đúng → liên kết + phiên', async () => {
    await t.verifiedUser();
    t.google.next = { subject: 'google-sub-2', email: EMAIL, emailVerified: true };
    const res = await startAndCallback(409);
    expect(res.body).toMatchObject({ code: 'ACC_OAUTH_LINK_REQUIRED', linkRequired: true });
    const linkToken = res.body.linkToken as string;

    const wrong = await request(t.app).post(`${API}/auth/oauth/google/link`).send({ linkToken, password: 'sai-mat-khau-99' }).expect(401);
    expect(wrong.body.code).toBe('ACC_INVALID_CREDENTIALS');
    expect(await count(`SELECT failed_login_count n FROM users WHERE email_normalized=$1`, [EMAIL])).toBe(1);

    const ok = await request(t.app).post(`${API}/auth/oauth/google/link`).send({ linkToken, password: PASSWORD }).expect(200);
    expect(ok.body.accessToken).toBeTruthy();
    expect(await count(`SELECT count(*) n FROM external_identities WHERE subject='google-sub-2'`)).toBe(1);
    // Liên kết xong: lần sau vào thẳng, không hỏi mật khẩu.
    await startAndCallback(200);

    const forged = `${linkToken.split('.')[0]}.AAAA`;
    await request(t.app).post(`${API}/auth/oauth/google/link`).send({ linkToken: forged, password: PASSWORD }).expect(400);
  });

  test('TC-ACC-078: state sai 400, thiếu cookie 400, email chưa xác minh 403, IdP lỗi 502 — không tạo user', async () => {
    expect((await startAndCallback(400, 'state-gia')).body.code).toBe('ACC_OAUTH_STATE_INVALID');
    await request(t.app).post(`${API}/auth/oauth/google/callback`).send({ code: 'c', state: 's' }).expect(400);

    t.google.next = { subject: 'google-sub-3', email: 'chua@example.com', emailVerified: false };
    expect((await startAndCallback(403)).body.code).toBe('ACC_OAUTH_EMAIL_UNVERIFIED');

    t.google.next = 'error';
    expect((await startAndCallback(502)).body.code).toBe('ACC_OAUTH_PROVIDER_ERROR');
    expect(await count(`SELECT count(*) n FROM users`)).toBe(0);
  });

  test('cookie vt_oauth chỉ dùng một lần (chống replay)', async () => {
    const start = await request(t.app).get(`${API}/auth/oauth/google/start`).expect(302);
    const state = new URL(start.headers.location as string).searchParams.get('state');
    const cookie = ([] as string[]).concat(start.headers['set-cookie']).find((c) => c.startsWith('vt_oauth='))!.split(';')[0];
    const first = await request(t.app).post(`${API}/auth/oauth/google/callback`).set('Cookie', cookie).send({ code: 'c', state }).expect(200);
    const cleared = ([] as string[]).concat(first.headers['set-cookie']).find((c) => c.startsWith('vt_oauth='))!;
    expect(cleared).toMatch(/Expires=Thu, 01 Jan 1970/);
  });

  test('tài khoản bị admin khóa không vào được bằng Google', async () => {
    await startAndCallback(200);
    await t.pool.query(`UPDATE users SET status='LOCKED', lock_reason='gian lận', lock_reason_code='FRAUD', locked_at=now() WHERE email_normalized=$1`, [GOOGLE_EMAIL]);
    expect((await startAndCallback(423)).body.code).toBe('ACC_ACCOUNT_LOCKED');
  });

  test('API-ACC-039: bị buộc đặt lại mật khẩu thì đăng nhập Google cũng bị chặn', async () => {
    await startAndCallback(200);
    await t.pool.query('UPDATE users SET must_reset_password = true WHERE email_normalized = $1', [GOOGLE_EMAIL]);
    expect((await startAndCallback(403)).body.code).toBe('ACC_PASSWORD_RESET_REQUIRED');
  });

  test('returnUrl: chỉ nhận đường dẫn nội bộ, trả lại sau callback', async () => {
    for (const bad of ['//evil.example', 'https://evil.example', '/\\evil.example']) {
      await request(t.app).get(`${API}/auth/oauth/google/start`).query({ returnUrl: bad }).expect(400);
    }
    const start = await request(t.app).get(`${API}/auth/oauth/google/start`).query({ returnUrl: '/events/42?seat=A1' }).expect(302);
    const state = new URL(start.headers.location as string).searchParams.get('state');
    const cookie = ([] as string[]).concat(start.headers['set-cookie']).find((c) => c.startsWith('vt_oauth='))!;
    const res = await request(t.app)
      .post(`${API}/auth/oauth/google/callback`)
      .set('Cookie', cookie.split(';')[0])
      .send({ code: 'auth-code', state })
      .expect(200);
    expect(res.body.returnUrl).toBe('/events/42?seat=A1');
  });
});
