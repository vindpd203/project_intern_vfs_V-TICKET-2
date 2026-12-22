// TASK-035a — event ACC qua outbox, audit hành động bảo mật (BR-ACC-028), JWT có iss/aud/jti (VT-AUDIT-046).
import { generateKeyPairSync } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { JwtAccessTokenService } from '../../src/modules/identity/infrastructure/security/jwt-access-token.service';
import { API, EMAIL, PASSWORD, refreshCookie, useIdentityApi } from './http';

jest.setTimeout(60_000);

const t = useIdentityApi();
const REQUEST_UUID = '0b6f2a3e-5c1d-4e8a-9f70-3d2c1b0a9e81';

const events = (type: string) =>
  t.pool.query('SELECT * FROM domain_events WHERE event_type = $1 ORDER BY sequence', [type]).then((r) => r.rows);
const audits = (action: string) =>
  t.pool.query('SELECT * FROM audit_logs WHERE action = $1 ORDER BY occurred_at', [action]).then((r) => r.rows);
const userId = () =>
  t.pool.query('SELECT id FROM users WHERE email_normalized = $1', [EMAIL]).then((r) => r.rows[0].id as string);

describe('Event qua outbox (EV-001, ADR-007)', () => {
  test('đăng ký phát identity.user.registered cùng transaction, payload không chứa email; email trùng không phát', async () => {
    await t.register().expect(202);
    await t.register().expect(202); // email đã có: vẫn 202, không event

    const rows = await events('identity.user.registered');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ aggregate_type: 'user', aggregate_id: await userId(), aggregate_version: 1 });
    expect(Object.keys(rows[0].payload).sort()).toEqual(['occurredAt', 'userId']);
    expect(JSON.stringify(rows[0].payload)).not.toContain(EMAIL);
    const outbox = await t.pool.query('SELECT 1 FROM outbox_messages WHERE event_id = $1', [rows[0].event_id]);
    expect(outbox.rowCount).toBe(1);
  });

  test('xác thực email phát identity.user.email_verified một lần', async () => {
    await t.verifiedUser();
    const rows = await events('identity.user.email_verified');
    expect(rows).toHaveLength(1);
    expect(rows[0].payload).toEqual({ userId: await userId() });
    expect(rows[0].aggregate_version).toBeGreaterThan(1);
  });
});

test('mở link xác thực hai lần đồng thời: một 200, một 400, chỉ một event (review Sprint 3 #1)', async () => {
  await t.register().expect(202);
  const token = /token=([\w-]+)/.exec((await t.mailer.to(EMAIL))[0].text)![1];

  const results = await Promise.all(
    [1, 2].map(() => request(t.app).post(`${API}/auth/verify-email`).send({ token })),
  );

  expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
  expect(await events('identity.user.email_verified')).toHaveLength(1);
});

describe('Audit hành động bảo mật (BR-ACC-028)', () => {
  test('đổi mật khẩu: audit cùng correlation_id của request', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    await request(t.app)
      .put(`${API}/me/password`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Request-Id', REQUEST_UUID)
      .send({ currentPassword: PASSWORD, newPassword: 'mat-khau-moi-2027' })
      .expect(204);

    const [row] = await audits('password.change');
    expect(row).toMatchObject({
      actor_type: 'USER',
      actor_user_id: await userId(),
      module: 'ACC',
      resource_type: 'user',
      result: 'SUCCESS',
      correlation_id: REQUEST_UUID,
    });
    expect(JSON.stringify(row)).not.toContain('mat-khau-moi-2027');
  });

  test('đặt lại mật khẩu qua token', async () => {
    await t.verifiedUser();
    await request(t.app).post(`${API}/auth/password/forgot`).send({ email: EMAIL }).expect(202);
    await request(t.app)
      .post(`${API}/auth/password/reset`)
      .send({ token: await t.mailer.lastToken(EMAIL), newPassword: 'mat-khau-moi-2027' })
      .expect(204);
    expect(await audits('password.reset')).toHaveLength(1);
  });

  test('đăng xuất, đăng xuất mọi nơi, thu hồi phiên', async () => {
    await t.verifiedUser();
    const a = await t.login();
    await request(t.app).post(`${API}/auth/logout`).set('Cookie', a.cookie).expect(204);
    const b = await t.login();
    const c = await t.login();
    const sessions = await request(t.app).get(`${API}/me/sessions`).set('Authorization', `Bearer ${b.accessToken}`);
    const other = sessions.body.find((s: { current: boolean }) => !s.current).id as string;
    await request(t.app).delete(`${API}/me/sessions/${other}`).set('Authorization', `Bearer ${b.accessToken}`).expect(204);
    await request(t.app).post(`${API}/auth/logout-all`).set('Authorization', `Bearer ${b.accessToken}`).expect(204);

    expect(await audits('auth.logout')).toHaveLength(1);
    expect((await audits('session.revoke'))[0]).toMatchObject({ resource_type: 'session', resource_id: other });
    expect((await audits('auth.logout_all'))[0].metadata).toEqual({ revoked: 1 });
    expect(c).toBeDefined();
  });

  test('khóa tạm vì sai mật khẩu ghi audit đúng một lần', async () => {
    await t.verifiedUser();
    for (let i = 0; i < 5; i++) {
      await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-99' }).expect(401);
    }
    const rows = await audits('auth.login.locked');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ actor_type: 'SYSTEM', resource_id: await userId(), result: 'DENIED' });
  });

  test('refresh token bị dùng lại: audit reuse, kể cả khi request trả lỗi', async () => {
    await t.verifiedUser();
    const { cookie } = await t.login();
    refreshCookie((await t.refresh(cookie).expect(200)).headers['set-cookie']);
    await t.pool.query(`UPDATE refresh_tokens SET rotated_at = now() - interval '11 seconds' WHERE status = 'ROTATED'`);
    await t.refresh(cookie).expect(401);

    await t.refresh(cookie).expect(401); // replay lần 2: phiên đã thu hồi, không ghi thêm (review Sprint 3 #2)

    const rows = await audits('auth.refresh.reuse_detected');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ actor_type: 'SYSTEM', resource_type: 'session', result: 'DENIED' });
  });
});

describe('JWT iss/aud/jti (VT-AUDIT-046)', () => {
  const key = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey;
  const service = new JwtAccessTokenService(key, 900);
  const claims = { sub: '7d1c9a52-0e4b-4f3a-8b6d-2a9e5f1c3b70', sid: 'b1f0c7a2-3d4e-4f5a-8b6c-7d8e9f0a1b2c', ver: 1 };

  test('token phát ra có iss, aud, jti và verify được', () => {
    const token = service.issue(claims);
    const decoded = jwt.decode(token) as jwt.JwtPayload;
    expect(decoded).toMatchObject({ iss: 'v-ticket', aud: 'v-ticket-api' });
    expect(decoded.jti).toMatch(/^[0-9a-f-]{36}$/);
    expect(service.verify(token)).toEqual(claims);
  });

  test('cùng khóa nhưng thiếu hoặc sai aud/iss thì bị từ chối', () => {
    const base = { sid: claims.sid, ver: claims.ver };
    const sign = (opts: jwt.SignOptions) => jwt.sign(base, key, { algorithm: 'ES256', subject: claims.sub, expiresIn: 60, ...opts });
    expect(service.verify(sign({}))).toBeNull();
    expect(service.verify(sign({ issuer: 'v-ticket', audience: 'khac' }))).toBeNull();
    expect(service.verify(sign({ issuer: 'khac', audience: 'v-ticket-api' }))).toBeNull();
  });
});

describe('ADR-011 Validation', () => {
  test('khóa tài khoản có hiệu lực ngay với access token đang dùng', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    await t.me(accessToken).expect(200);
    await t.pool.query(`UPDATE users SET status = 'LOCKED', lock_reason = 'test'`);

    expect((await t.me(accessToken).expect(423)).body.code).toBe('ACC_ACCOUNT_LOCKED');
  });
});
