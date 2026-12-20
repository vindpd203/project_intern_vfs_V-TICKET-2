import request from 'supertest';
import { API, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('đăng xuất (API-ACC-007, 049)', () => {
  test('logout thu hồi phiên, gọi lại vẫn 204', async () => {
    await t.verifiedUser();
    const { cookie, accessToken } = await t.login();
    await request(t.app).post(`${API}/auth/logout`).set('Cookie', cookie).expect(204);
    await request(t.app).post(`${API}/auth/logout`).set('Cookie', cookie).expect(204);
    await t.refresh(cookie).expect(401);
    await t.me(accessToken).expect(401);
  });

  test('logout-all thu hồi mọi phiên kể cả phiên hiện tại', async () => {
    await t.verifiedUser();
    const a = await t.login();
    const b = await t.login();
    await request(t.app).post(`${API}/auth/logout-all`).set('Authorization', `Bearer ${a.accessToken}`).expect(204);
    await t.refresh(a.cookie).expect(401);
    await t.refresh(b.cookie).expect(401);
    await t.me(b.accessToken).expect(401);
  });
});
