import request from 'supertest';
import { API, EMAIL, PASSWORD, refreshCookie, useIdentityApi } from './http';

const t = useIdentityApi();
const PHONE = '+84901234567';
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const lastCode = async (to: string) => /(\d{6})/.exec((await t.mailer.to(to)).at(-1)?.text ?? '')?.[1];

async function verifyPhone(accessToken: string, phone = PHONE) {
  const sent = await request(t.app)
    .post(`${API}/auth/otp/send`)
    .set(bearer(accessToken))
    .send({ purpose: 'PHONE_VERIFY', channel: 'SMS', phone: phone.replace('+84', '0') })
    .expect(202);
  return request(t.app)
    .post(`${API}/auth/otp/verify`)
    .set(bearer(accessToken))
    .send({ otpId: sent.body.otpId, code: await lastCode(phone) });
}

test('TC-ACC-079: xác minh SĐT bằng OTP qua SMS mô phỏng; mã lưu băm', async () => {
  await t.verifiedUser();
  const { accessToken } = await t.login();
  const res = await verifyPhone(accessToken);
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ phoneVerified: true });
  expect((await t.me(accessToken).expect(200)).body).toMatchObject({ phone: PHONE, phoneVerified: true });
  const { rows } = await t.pool.query('SELECT code_hash, consumed_at FROM otp_challenges');
  expect(rows[0].consumed_at).not.toBeNull();
  expect(rows[0].code_hash.toString()).not.toMatch(/^\d{6}$/);
});

test('TC-ACC-064/065: đăng nhập bằng SĐT đã xác minh + mật khẩu; SĐT lạ cùng lỗi', async () => {
  await t.verifiedUser();
  const { accessToken } = await t.login();
  const login = (identifier: string) => request(t.app).post(`${API}/auth/login`).send({ identifier, password: PASSWORD });

  const before = await login(PHONE);
  expect(before.status).toBe(401);
  await verifyPhone(accessToken);
  await login('0901 234 567').expect(200);
  const unknown = await login('+84999999999');
  expect(unknown.body).toMatchObject({ code: before.body.code, detail: before.body.detail });
});

test('TC-ACC-081: đăng nhập SĐT + OTP; SĐT lạ vẫn 202 nhưng không gửi', async () => {
  await t.verifiedUser();
  await verifyPhone((await t.login()).accessToken);

  const unknown = await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'LOGIN', channel: 'SMS', phone: '+84999999999' });
  expect(unknown.status).toBe(202);
  expect(await t.mailer.to('+84999999999')).toHaveLength(0);

  const sent = await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'LOGIN', channel: 'SMS', phone: PHONE }).expect(202);
  const res = await request(t.app)
    .post(`${API}/auth/otp/verify`)
    .send({ otpId: sent.body.otpId, code: await lastCode(PHONE) })
    .expect(200);
  expect(res.body.accessToken).toBeDefined();
  refreshCookie(res.headers['set-cookie']);
  const { rows } = await t.pool.query(`SELECT method FROM login_history WHERE result = 'SUCCESS' ORDER BY occurred_at DESC LIMIT 1`);
  expect(rows[0].method).toBe('PHONE_OTP');
});

test('API-ACC-039: bị buộc đặt lại mật khẩu thì đăng nhập SĐT + OTP cũng bị chặn, không tạo phiên', async () => {
  await t.verifiedUser();
  await verifyPhone((await t.login()).accessToken);
  await t.pool.query('UPDATE users SET must_reset_password = true WHERE email_normalized = $1', [EMAIL]);
  const sessionsBefore = Number((await t.pool.query(`SELECT count(*) n FROM sessions WHERE status = 'ACTIVE'`)).rows[0].n);

  const sent = await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'LOGIN', channel: 'SMS', phone: PHONE }).expect(202);
  const code = await lastCode(PHONE);
  const verify = () => request(t.app).post(`${API}/auth/otp/verify`).send({ otpId: sent.body.otpId, code });
  const res = await verify().expect(403);
  expect(res.body.code).toBe('ACC_PASSWORD_RESET_REQUIRED');
  expect(Number((await t.pool.query(`SELECT count(*) n FROM sessions WHERE status = 'ACTIVE'`)).rows[0].n)).toBe(sessionsBefore);

  // Phiên bị từ chối thì mã chưa bị tiêu: hết điều kiện chặn là dùng lại được mã đó.
  await t.pool.query('UPDATE users SET must_reset_password = false WHERE email_normalized = $1', [EMAIL]);
  expect((await verify().expect(200)).body.accessToken).toBeTruthy();
});

test('TC-ACC-080: gửi lại trước 60 s → 429; sai 5 lần → 429 và hủy mã; hết hạn → 410', async () => {
  await t.verifiedUser();
  const { accessToken } = await t.login();
  const send = () => request(t.app).post(`${API}/auth/otp/send`).set(bearer(accessToken)).send({ purpose: 'STEP_UP', channel: 'EMAIL' });
  const verify = (otpId: string, code: string) =>
    request(t.app).post(`${API}/auth/otp/verify`).set(bearer(accessToken)).send({ otpId, code });

  const first = await send().expect(202);
  const again = await send().expect(429);
  expect(again.body.code).toBe('ACC_OTP_RESEND_TOO_SOON');

  const code = (await lastCode(EMAIL))!;
  const wrong = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) expect((await verify(first.body.otpId, wrong)).body.code).toBe('ACC_OTP_INVALID');
  expect((await verify(first.body.otpId, wrong)).body.code).toBe('ACC_OTP_TOO_MANY_ATTEMPTS');
  expect((await verify(first.body.otpId, code)).status).toBe(401); // mã đã bị hủy

  await t.pool.query(`UPDATE otp_challenges SET created_at = created_at - interval '61 seconds'`);
  const second = await send().expect(202);
  await t.pool.query(`UPDATE otp_challenges SET expires_at = now() - interval '1 second' WHERE id = $1`, [second.body.otpId]);
  expect((await verify(second.body.otpId, (await lastCode(EMAIL))!)).status).toBe(410);
});

test('STEP_UP cấp token một lần; người khác không xác minh được OTP của mình', async () => {
  await t.verifiedUser();
  await t.verifiedUser('khac@example.com');
  const { accessToken } = await t.login();
  const other = await t.login('khac@example.com');
  const sent = await request(t.app).post(`${API}/auth/otp/send`).set(bearer(accessToken)).send({ purpose: 'STEP_UP', channel: 'EMAIL' });
  const code = (await lastCode(EMAIL))!;

  await request(t.app).post(`${API}/auth/otp/verify`).set(bearer(other.accessToken)).send({ otpId: sent.body.otpId, code }).expect(401);
  await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'STEP_UP', channel: 'EMAIL' }).expect(401);
  const ok = await request(t.app).post(`${API}/auth/otp/verify`).set(bearer(accessToken)).send({ otpId: sent.body.otpId, code });
  expect(ok.body).toEqual({ stepUpToken: expect.any(String), expiresIn: 300 });
});

test('TC-ACC-082: SĐT tái cấp — xác minh mới thắng, tài khoản cũ mất cờ và nhận email', async () => {
  await t.verifiedUser();
  await t.verifiedUser('moi@example.com');
  await verifyPhone((await t.login()).accessToken);
  await verifyPhone((await t.login('moi@example.com')).accessToken);

  const { rows } = await t.pool.query('SELECT email_normalized, phone_verified_at IS NOT NULL AS v FROM users ORDER BY email_normalized');
  expect(rows).toEqual([
    { email_normalized: EMAIL, v: false },
    { email_normalized: 'moi@example.com', v: true },
  ]);
  expect((await t.mailer.to(EMAIL)).at(-1)?.subject).toBe('Số điện thoại đã được xác minh ở tài khoản khác');
});

test('SESSION_RESCUE qua email thu hồi mọi phiên', async () => {
  await t.verifiedUser();
  const { cookie } = await t.login();
  const sent = await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'SESSION_RESCUE', channel: 'EMAIL', email: EMAIL }).expect(202);
  const res = await request(t.app).post(`${API}/auth/otp/verify`).send({ otpId: sent.body.otpId, code: await lastCode(EMAIL) }).expect(200);
  expect(res.body).toEqual({ revokedCount: 1 });
  await t.refresh(cookie).expect(401);
});
