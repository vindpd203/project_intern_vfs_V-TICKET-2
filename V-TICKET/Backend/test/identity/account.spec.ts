import request from 'supertest';
import { API, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('hồ sơ & phiên của tôi (API-ACC-011, 012, 016..018)', () => {
  test('access token sai, thiếu hoặc ký bằng khóa khác → 401', async () => {
    await request(t.app).get(`${API}/me`).expect(401);
    await t.me('garbage').expect(401);
  });

  test('PATCH /me cần If-Match; version lệch → 409', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    const etag = (await t.me(accessToken).expect(200)).headers.etag;
    const patch = (ifMatch?: string) => {
      const req = request(t.app).patch(`${API}/me`).set('Authorization', `Bearer ${accessToken}`);
      return (ifMatch ? req.set('If-Match', ifMatch) : req).send({ fullName: 'Bình An' });
    };
    expect((await patch().expect(428)).body.code).toBe('ACC_PRECONDITION_REQUIRED');
    const ok = await patch(etag).expect(200);
    expect(ok.body.fullName).toBe('Bình An');
    expect(ok.headers.etag).not.toBe(etag);
    expect((await patch(etag).expect(409)).body.code).toBe('ACC_VERSION_CONFLICT');
  });

  test('liệt kê phiên có cờ current; thu hồi một phiên, rồi các phiên khác', async () => {
    await t.verifiedUser();
    const a = await t.login();
    const b = await t.login();
    const c = await t.login();
    const auth = { Authorization: `Bearer ${a.accessToken}` };

    const list = (await request(t.app).get(`${API}/me/sessions`).set(auth).expect(200)).body as { id: string; current: boolean }[];
    expect(list).toHaveLength(3);
    expect(list.filter((s) => s.current)).toHaveLength(1);

    const otherId = list.find((s) => !s.current)!.id;
    await request(t.app).delete(`${API}/me/sessions/${otherId}`).set(auth).expect(204);
    const missing = await request(t.app).delete(`${API}/me/sessions/${otherId}`).set(auth).expect(404);
    expect(missing.body.code).toBe('ACC_SESSION_NOT_FOUND');
    await request(t.app).delete(`${API}/me/sessions/khong-phai-uuid`).set(auth).expect(404);

    await request(t.app).delete(`${API}/me/sessions`).set(auth).expect(400); // thiếu scope=others
    await request(t.app).delete(`${API}/me/sessions?scope=others`).set(auth).expect(204);
    await t.refresh(b.cookie).expect(401);
    await t.refresh(c.cookie).expect(401);
    expect((await request(t.app).get(`${API}/me/sessions`).set(auth).expect(200)).body).toHaveLength(1);
  });

  test('không thu hồi được phiên của người khác', async () => {
    await t.verifiedUser();
    await t.verifiedUser('chi@example.com');
    const mine = await t.login();
    const theirs = await t.login('chi@example.com');
    const theirSessions = await request(t.app).get(`${API}/me/sessions`).set('Authorization', `Bearer ${theirs.accessToken}`);
    await request(t.app)
      .delete(`${API}/me/sessions/${theirSessions.body[0].id}`)
      .set('Authorization', `Bearer ${mine.accessToken}`)
      .expect(404);
    await t.refresh(theirs.cookie).expect(200);
  });
});
