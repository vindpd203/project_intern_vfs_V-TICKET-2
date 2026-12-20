import request from 'supertest';
import { API, refreshCookie, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('refresh token xoay vòng (API-ACC-006, BR-ACC-009)', () => {
  test('thiếu X-Requested-With → 403; không có cookie → 401', async () => {
    await t.verifiedUser();
    const { cookie } = await t.login();
    await request(t.app).post(`${API}/auth/refresh`).set('Cookie', cookie).expect(403);
    const none = await request(t.app).post(`${API}/auth/refresh`).set('X-Requested-With', 'vticket').expect(401);
    expect(none.body.code).toBe('ACC_SESSION_EXPIRED');
  });

  test('xoay vòng cấp token mới; dùng lại token cũ trong 10 giây → 409', async () => {
    await t.verifiedUser();
    const { cookie } = await t.login();
    const rotated = await t.refresh(cookie).expect(200);
    expect(rotated.body.expiresIn).toBe(900);
    await t.me(rotated.body.accessToken).expect(200);
    const next = refreshCookie(rotated.headers['set-cookie']);
    expect(next).not.toBe(cookie);
    expect((await t.refresh(cookie).expect(409)).body.code).toBe('ACC_REFRESH_CONFLICT');
    await t.refresh(next).expect(200); // token mới vẫn dùng được
  });

  test('dùng lại token cũ sau ân hạn → 401 ACC_REFRESH_REUSED, thu hồi cả phiên', async () => {
    await t.verifiedUser();
    const { cookie, accessToken } = await t.login();
    const next = refreshCookie((await t.refresh(cookie).expect(200)).headers['set-cookie']);
    await t.pool.query(`UPDATE refresh_tokens SET rotated_at = now() - interval '11 seconds' WHERE status = 'ROTATED'`);
    expect((await t.refresh(cookie).expect(401)).body.code).toBe('ACC_REFRESH_REUSED');
    await t.refresh(next).expect(401);
    await t.me(accessToken).expect(401);
  });

  test('hai refresh đồng thời cùng token: một 200, một 409', async () => {
    await t.verifiedUser();
    const { cookie } = await t.login();
    const statuses = (await Promise.all([t.refresh(cookie), t.refresh(cookie)])).map((r) => r.status).sort();
    expect(statuses).toEqual([200, 409]);
  });
});
