import request from 'supertest';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

const t = useIdentityApi();
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const cookieOf = (res: request.Response, name: string) =>
  ([] as string[]).concat(res.headers['set-cookie'] ?? []).find((c) => c.startsWith(`${name}=`))?.split(';')[0];
const login = (deviceCookie?: string) => {
  const req = request(t.app).post(`${API}/auth/login`).set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0');
  return (deviceCookie ? req.set('Cookie', deviceCookie) : req).send({ email: EMAIL, password: PASSWORD });
};
const subjects = async () => (await t.mailer.to(EMAIL)).map((m) => m.subject);

describe('Thiết bị (FEAT-ACC-010, BR-ACC-016)', () => {
  test('cấp cookie vt_device lần đầu, nhận lại thiết bị ở lần sau; mail thiết bị mới trừ lần đăng nhập đầu', async () => {
    await t.verifiedUser();
    const first = await login().expect(200);
    const device = cookieOf(first, 'vt_device')!;
    expect(device).toBeDefined();
    expect(await subjects()).not.toContain('Đăng nhập từ thiết bị mới');

    const again = await login(device).expect(200);
    expect(cookieOf(again, 'vt_device')).toBeUndefined();
    await login().expect(200); // không cookie → thiết bị mới
    expect((await subjects()).filter((s) => s === 'Đăng nhập từ thiết bị mới')).toHaveLength(1);

    const list = await request(t.app).get(`${API}/me/devices`).set(bearer(again.body.accessToken)).expect(200);
    expect(list.body).toHaveLength(2);
    expect(list.body.find((d: { current: boolean }) => d.current)).toMatchObject({ name: 'Chrome trên Windows' });
    const sessions = await request(t.app).get(`${API}/me/sessions`).set(bearer(again.body.accessToken)).expect(200);
    expect(sessions.body[0].deviceName).toBe('Chrome trên Windows');
  });

  test('đổi tên; gỡ thiết bị thu hồi mọi phiên trên đó; gỡ lại → 404', async () => {
    await t.verifiedUser();
    const first = await login().expect(200);
    const second = await login(cookieOf(first, 'vt_device')).expect(200);
    const token = (await login().expect(200)).body.accessToken; // thiết bị khác
    const [, other] = (await request(t.app).get(`${API}/me/devices`).set(bearer(token)).expect(200)).body;
    expect(other.current).toBe(false);

    const renamed = await request(t.app).patch(`${API}/me/devices/${other.id}`).set(bearer(token)).send({ name: 'Laptop cơ quan' }).expect(200);
    expect(renamed.body.name).toBe('Laptop cơ quan');
    await request(t.app).delete(`${API}/me/devices/${other.id}`).set(bearer(token)).expect(204);
    await t.me(second.body.accessToken).expect(401);
    const again = await request(t.app).delete(`${API}/me/devices/${other.id}`).set(bearer(token)).expect(404);
    expect(again.body.code).toBe('ACC_DEVICE_NOT_FOUND');
  });
});

describe('Cảnh báo đăng nhập bất thường (FEAT-ACC-023, BR-ACC-044)', () => {
  test('TC-ACC-089 MEDIUM: IP bị chặn trên thiết bị quen → vẫn cấp phiên, phát event + mail cảnh báo', async () => {
    await t.verifiedUser();
    const device = cookieOf(await login().expect(200), 'vt_device')!;
    t.blockedIps.add('127.0.0.1');
    await login(device).expect(200);

    const { rows } = await t.pool.query(
      `SELECT payload->'payload' AS p FROM outbox_messages WHERE event_type = 'identity.session.suspicious_login_detected'`,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].p).toMatchObject({ riskLevel: 'MEDIUM', signals: ['BLOCKED_IP'] });
    expect(JSON.stringify(rows[0].p)).not.toContain('127.0.0.1');
    expect(await subjects()).toContain('Cảnh báo đăng nhập bất thường V-TICKET');
  });

  test('IP client lấy từ X-Forwarded-For của proxy tin cậy (nginx), không phải IP của proxy', async () => {
    await t.verifiedUser();
    const device = cookieOf(await login().expect(200), 'vt_device')!;
    t.blockedIps.add('203.0.113.9');
    await login(device).set('X-Forwarded-For', '203.0.113.9').expect(200);

    const { rows } = await t.pool.query(
      `SELECT payload->'payload' AS p FROM outbox_messages WHERE event_type = 'identity.session.suspicious_login_detected'`,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].p).toMatchObject({ signals: ['BLOCKED_IP'] });
  });

  test('TC-ACC-090 HIGH: IP bị chặn + thiết bị mới → chưa cấp phiên, OTP email; xác minh xong mới có phiên', async () => {
    await t.verifiedUser();
    await login().expect(200);
    t.blockedIps.add('127.0.0.1');
    const res = await login().expect(200);
    expect(res.body).toEqual({ challengeRequired: true, otpId: expect.any(String) });
    expect(cookieOf(res, 'vt_refresh')).toBeUndefined();

    const code = /(\d{6})/.exec((await t.mailer.to(EMAIL)).at(-1)!.text)![1];
    const ok = await request(t.app).post(`${API}/auth/otp/verify`).send({ otpId: res.body.otpId, code }).expect(200);
    expect(ok.body.accessToken).toBeDefined();
    const { rows } = await t.pool.query(`SELECT result, method, risk_level FROM login_history ORDER BY id`);
    expect(rows.map((r) => r.result)).toEqual(['SUCCESS', 'CHALLENGED', 'SUCCESS']);
    expect(rows[1].risk_level).toBe('HIGH');
  });

  test('API-ACC-061: "Không phải tôi" thu hồi phiên của lần đăng nhập đó; phản hồi lại → 409', async () => {
    await t.verifiedUser();
    const mine = await login().expect(200);
    const suspicious = await login().expect(200);
    const history = await request(t.app).get(`${API}/me/login-history`).set(bearer(mine.body.accessToken)).expect(200);
    const entry = history.body.items[0].id;

    const res = await request(t.app)
      .post(`${API}/me/login-history/${entry}/confirm`)
      .set(bearer(mine.body.accessToken))
      .send({ result: 'DENIED' })
      .expect(200);
    expect(res.body).toEqual({ id: entry, userConfirmation: 'DENIED' });
    await t.me(suspicious.body.accessToken).expect(401);
    await request(t.app).post(`${API}/me/login-history/${entry}/confirm`).set(bearer(mine.body.accessToken)).send({ result: 'CONFIRMED' }).expect(409);
    await request(t.app).post(`${API}/me/login-history/999999/confirm`).set(bearer(mine.body.accessToken)).send({ result: 'CONFIRMED' }).expect(404);
  });
});
