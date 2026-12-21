import request from 'supertest';
import { grantPlatformRole } from '../helpers';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

const t = useIdentityApi();
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const userId = async (email = EMAIL) =>
  (await t.pool.query('SELECT id FROM users WHERE email_normalized = $1', [email])).rows[0].id as string;

describe('Rate limit endpoint xác thực (BR-ACC-029, TC-ACC-056)', () => {
  test('đăng nhập: quá 5 lần/phút cùng email → 429 ACC_RATE_LIMITED + Retry-After', async () => {
    await t.verifiedUser();
    for (let i = 0; i < 5; i++) {
      await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-123' }).expect(401);
    }
    const res = await request(t.app).post(`${API}/auth/login`).send({ email: ` ${EMAIL.toUpperCase()}`, password: PASSWORD });
    expect(res.status).toBe(429);
    expect(res.body.code).toBe('ACC_RATE_LIMITED');
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });

  test('đăng ký: quá 5 lần/giờ cùng IP → 429', async () => {
    for (let i = 0; i < 5; i++) await t.register(`u${i}@example.com`).expect(202);
    expect((await t.register('u6@example.com')).status).toBe(429);
  });
});

describe('Lịch sử hoạt động và đăng nhập của mình (API-ACC-040, 059)', () => {
  test('liệt kê mới nhất trước, phân trang bằng cursor, lọc theo loại hành động', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    await request(t.app).delete(`${API}/me/sessions?scope=others`).set(bearer(accessToken)).expect(204);
    await request(t.app)
      .put(`${API}/me/password`)
      .set(bearer(accessToken))
      .send({ currentPassword: PASSWORD, newPassword: 'mat-khau-moi-2027' })
      .expect(204);
    const { accessToken: token } = await t.login(EMAIL, 'mat-khau-moi-2027');

    const first = await request(t.app).get(`${API}/me/activity?limit=1`).set(bearer(token)).expect(200);
    expect(first.body.items.map((i: { action: string }) => i.action)).toEqual(['password.change']);
    const second = await request(t.app)
      .get(`${API}/me/activity?limit=1&cursor=${first.body.nextCursor}`)
      .set(bearer(token))
      .expect(200);
    expect(second.body.items.map((i: { action: string }) => i.action)).toEqual(['session.revoke_others']);
    expect(second.body.nextCursor).toBeNull();

    const filtered = await request(t.app).get(`${API}/me/activity?type=session`).set(bearer(token)).expect(200);
    expect(filtered.body.items).toHaveLength(1);
  });

  test('lịch sử đăng nhập gồm lần sai, có IP rút gọn; lọc theo kết quả', async () => {
    await t.verifiedUser();
    await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: 'sai-mat-khau-123' }).expect(401);
    const { accessToken } = await t.login();

    const all = await request(t.app).get(`${API}/me/login-history`).set(bearer(accessToken)).expect(200);
    expect(all.body.items.map((i: { result: string }) => i.result)).toEqual(['SUCCESS', 'FAILED']);
    expect(all.body.items[0].ipPrefix).toMatch(/^(127\.0\.0\.0|::)$/);
    const failed = await request(t.app).get(`${API}/me/login-history?result=FAILED`).set(bearer(accessToken)).expect(200);
    expect(failed.body.items).toHaveLength(1);
  });

  test('xem quá 180 ngày → 422 ACC_RANGE_TOO_LARGE (TC-ACC-052)', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    const from = new Date(Date.now() - 181 * 86_400_000).toISOString();
    const res = await request(t.app).get(`${API}/me/activity?from=${from}`).set(bearer(accessToken)).expect(422);
    expect(res.body.code).toBe('ACC_RANGE_TOO_LARGE');
  });

  test('cursor giữ độ chính xác µs: không rơi dòng cùng mili-giây hoặc cùng now() của một transaction', async () => {
    await t.verifiedUser();
    const { accessToken } = await t.login();
    const id = await userId();
    // 3 dòng trùng hệt thời điểm (như cùng transaction) + 4 dòng khác µs trong cùng một mili-giây.
    const at = `date_trunc('milliseconds', now()) - interval '1 minute' + CASE WHEN g <= 3 THEN interval '0' ELSE g * interval '1 microsecond' END`;
    await t.pool.query(
      `INSERT INTO audit_logs (occurred_at, actor_type, actor_user_id, action, module, resource_type, result, trace_id)
       SELECT ${at}, 'USER', $1, 'test.keyset.' || g, 'ACC', 'user', 'SUCCESS', 't' FROM generate_series(1, 7) g`,
      [id],
    );
    await t.pool.query(
      `INSERT INTO login_history (user_id, method, result, occurred_at)
       SELECT $1, 'PASSWORD', 'FAILED', ${at} FROM generate_series(1, 7) g`,
      [id],
    );

    async function pageAll(path: string) {
      const seen: string[] = [];
      let cursor: string | null = null;
      do {
        const { body }: { body: { items: { id: string; cursorAt?: string }[]; nextCursor: string | null } } = await request(t.app)
          .get(`${API}${path}${cursor ? `&cursor=${cursor}` : ''}`)
          .set(bearer(accessToken))
          .expect(200);
        for (const item of body.items) expect(item.cursorAt).toBeUndefined();
        seen.push(...body.items.map((i) => i.id));
        cursor = body.nextCursor;
      } while (cursor);
      return seen;
    }
    const activity = await pageAll('/me/activity?limit=2&type=test');
    expect(activity).toHaveLength(7);
    expect(new Set(activity).size).toBe(7);
    const logins = await pageAll('/me/login-history?limit=2&result=FAILED');
    expect(logins).toHaveLength(7);
    expect(new Set(logins).size).toBe(7);
  });
});

describe('Admin xem lịch sử user khác (API-ACC-041, 060)', () => {
  test('cần quyền nền tảng, bắt buộc mã hồ sơ, và việc xem được audit', async () => {
    await t.verifiedUser();
    await t.verifiedUser('admin@example.com');
    const target = await userId();
    const admin = await userId('admin@example.com');
    const { accessToken: customer } = await t.login();
    await request(t.app).get(`${API}/admin/users/${target}/activity?supportCaseId=SC-1`).set(bearer(customer)).expect(403);

    await grantPlatformRole(t.pool, admin, 'ADMIN');
    const { accessToken } = await t.login('admin@example.com');
    await request(t.app).get(`${API}/admin/users/${target}/activity`).set(bearer(accessToken)).expect(400);
    await request(t.app).get(`${API}/admin/users/${target}/login-history?incidentId=INC-7`).set(bearer(accessToken)).expect(200);
    const res = await request(t.app)
      .get(`${API}/admin/users/${target}/activity?supportCaseId=SC-1`)
      .set(bearer(accessToken))
      .expect(200);
    // Lượt tra cứu của Admin hiện trong nhật ký của chính user (lọc theo người bị tác động, BR-ACC-057).
    expect(res.body.items.map((i: { action: string }) => i.action)).toEqual(['user.activity.read', 'user.login_history.read']);
    await request(t.app)
      .get(`${API}/admin/users/00000000-0000-4000-8000-000000000000/activity?supportCaseId=SC-1`)
      .set(bearer(accessToken))
      .expect(404);

    const { rows } = await t.pool.query(
      "SELECT action, actor_user_id, resource_id, metadata FROM audit_logs WHERE action LIKE 'user.%.read' ORDER BY occurred_at",
    );
    expect(rows).toEqual([
      { action: 'user.login_history.read', actor_user_id: admin, resource_id: target, metadata: { incidentId: 'INC-7' } },
      { action: 'user.activity.read', actor_user_id: admin, resource_id: target, metadata: { supportCaseId: 'SC-1' } },
    ]);
  });
});
