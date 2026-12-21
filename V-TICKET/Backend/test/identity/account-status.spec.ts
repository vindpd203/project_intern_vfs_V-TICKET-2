import request from 'supertest';
import { grantPlatformRole } from '../helpers';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

const t = useIdentityApi();
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const REASON = 'Gian lận thanh toán nhiều lần';

/** Tạo user đã xác minh (kèm role nền tảng nếu có), trả id và access token. */
async function user(email: string, role?: string) {
  await t.verifiedUser(email);
  const { rows } = await t.pool.query('SELECT id FROM users WHERE email_normalized = $1', [email]);
  if (role) await grantPlatformRole(t.pool, rows[0].id, role);
  return { id: rows[0].id as string, token: (await t.login(email)).accessToken };
}

const lock = (actorToken: string, userId: string) =>
  request(t.app).post(`${API}/admin/users/${userId}/lock`).set(bearer(actorToken)).send({ reasonCode: 'FRAUD', reason: REASON });
const unlock = (actorToken: string, userId: string) =>
  request(t.app).post(`${API}/admin/users/${userId}/unlock`).set(bearer(actorToken)).send({ reason: 'Đã xác minh chủ tài khoản' });
const closure = (token: string, body: object) => request(t.app).post(`${API}/me/account-closure`).set(bearer(token)).send(body);
const events = async (type: string) =>
  (await t.pool.query(`SELECT payload->'payload' AS p FROM outbox_messages WHERE event_type = $1`, [type])).rows.map((r) => r.p);
const status = async (id: string) =>
  (await t.pool.query('SELECT status, lock_reason_code AS code FROM users WHERE id = $1', [id])).rows[0];

describe('Khóa / mở khóa bởi Admin (FEAT-ACC-015)', () => {
  test('TC-ACC-010/050: khóa thu hồi mọi phiên, đăng nhập 423, phát identity.user.locked; mở khóa → ACTIVE', async () => {
    const admin = await user('admin@example.com', 'ADMIN');
    const customer = await user(EMAIL);

    const res = await lock(admin.token, customer.id).expect(200);
    expect(res.body).toMatchObject({ status: 'LOCKED', lockedAt: expect.any(String) });
    await t.me(customer.token).expect(401);
    const login = await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(423);
    expect(login.body.code).toBe('ACC_ACCOUNT_LOCKED');
    expect(await events('identity.user.locked')).toEqual([{ userId: customer.id, reasonCode: 'FRAUD', lockedBy: admin.id }]);
    await lock(admin.token, customer.id).expect(409);

    expect((await unlock(admin.token, customer.id).expect(200)).body).toEqual({ status: 'ACTIVE' });
    await t.login(EMAIL);
    expect((await unlock(admin.token, customer.id).expect(409)).body.code).toBe('ACC_INVALID_STATE_TRANSITION');
    expect(await events('identity.user.unlocked')).toHaveLength(1);
  });

  test('TC-ACC-051: Admin không khóa Admin/Super Admin, không tự khóa; khách hàng không có quyền', async () => {
    const x = await user('x@example.com', 'ADMIN');
    const y = await user('y@example.com', 'ADMIN');
    const z = await user('z@example.com', 'SUPER_ADMIN');
    expect((await lock(x.token, y.id).expect(403)).body.code).toBe('ACC_INSUFFICIENT_AUTHORITY');
    expect((await lock(x.token, z.id).expect(403)).body.code).toBe('ACC_INSUFFICIENT_AUTHORITY');
    expect((await lock(x.token, x.id).expect(403)).body.code).toBe('ACC_SELF_ACTION_FORBIDDEN');
    const customer = await user(EMAIL);
    await lock(customer.token, x.id).expect(403);
    await lock(x.token, '00000000-0000-4000-8000-000000000000').expect(404);
  });

  test('TC-ACC-049: Super Admin khóa Super Admin phải còn ≥ 2 SA hoạt động', async () => {
    const a = await user('root1@example.com', 'SUPER_ADMIN');
    const b = await user('root2@example.com', 'SUPER_ADMIN');
    expect((await lock(a.token, b.id).expect(409)).body.code).toBe('ACC_MIN_SUPER_ADMIN');
    await user('root3@example.com', 'SUPER_ADMIN');
    await lock(a.token, b.id).expect(200);
  });
});

describe('Tự khóa / xóa tài khoản (FEAT-ACC-021)', () => {
  test('TC-ACC-085: tự khóa cần xác nhận lại; mở lại bằng token + mật khẩu; Admin khóa đè → 423', async () => {
    const me = await user(EMAIL);
    const other = await t.login();
    expect((await closure(me.token, { type: 'LOCK' }).expect(403)).body.code).toBe('ACC_STEP_UP_REQUIRED');
    await closure(me.token, { type: 'LOCK', password: 'sai-mat-khau' }).expect(401);

    const res = await closure(me.token, { type: 'LOCK', password: PASSWORD }).expect(202);
    expect(res.body).toMatchObject({ requestId: expect.any(String), type: 'LOCK' });
    expect(await status(me.id)).toEqual({ status: 'LOCKED', code: 'USER_REQUEST' });
    await t.me(me.token).expect(401);
    await t.me(other.accessToken).expect(401);
    expect(await events('identity.user.locked')).toEqual([{ userId: me.id, reasonCode: 'USER_REQUEST', lockedBy: me.id }]);

    const reactivate = (token: string, password = PASSWORD) =>
      request(t.app).post(`${API}/auth/account/reactivate`).send({ token, password });
    const token = await t.mailer.lastToken(EMAIL);
    await reactivate(token, 'sai-mat-khau').expect(401);
    expect((await reactivate(token).expect(200)).body).toEqual({ status: 'ACTIVE' });
    await reactivate(token).expect(400);

    // Tự khóa rồi Admin khóa đè vì gian lận: luồng tự mở lại bị chặn (EC-ACC-023).
    const again = await t.login();
    await closure(again.accessToken, { type: 'LOCK', password: PASSWORD }).expect(202);
    const admin = await user('admin@example.com', 'ADMIN');
    await lock(admin.token, me.id).expect(200);
    expect((await reactivate(await t.mailer.lastToken(EMAIL)).expect(423)).body.code).toBe('ACC_ACCOUNT_LOCKED');
  });

  test('Nhập lại mật khẩu sai 5 lần (đổi mật khẩu, đóng tài khoản) → khóa tạm 423 như đăng nhập, ghi audit', async () => {
    const me = await user(EMAIL);
    const change = (current: string) =>
      request(t.app).put(`${API}/me/password`).set(bearer(me.token)).send({ currentPassword: current, newPassword: 'mat-khau-moi-rat-dai-1' });
    for (let i = 0; i < 3; i++) await change('sai-mat-khau').expect(401);
    for (let i = 0; i < 2; i++) await closure(me.token, { type: 'LOCK', password: 'sai-mat-khau' }).expect(401);

    const locked = await change(PASSWORD).expect(423);
    expect(locked.body).toMatchObject({ code: 'ACC_TEMPORARILY_LOCKED', retryAfter: expect.any(Number) });
    expect((await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(423)).body.code).toBe('ACC_TEMPORARILY_LOCKED');
    const audits = await t.pool.query(`SELECT count(*)::int AS n FROM audit_logs WHERE action = 'auth.login.locked'`);
    expect(audits.rows[0].n).toBe(1);
  });

  test('Mở lại tài khoản có mật khẩu mà bỏ trống mật khẩu → 401, link vẫn dùng được', async () => {
    const me = await user(EMAIL);
    await closure(me.token, { type: 'LOCK', password: PASSWORD }).expect(202);
    const token = await t.mailer.lastToken(EMAIL);
    await request(t.app).post(`${API}/auth/account/reactivate`).send({ token }).expect(401);
    await request(t.app).post(`${API}/auth/account/reactivate`).send({ token, password: PASSWORD }).expect(200);
  });

  test('TC-ACC-086: còn điều kiện chặn → 409 kèm đủ blocker, không tạo yêu cầu', async () => {
    const me = await user(EMAIL);
    t.deletionBlockers.push('UPCOMING_TICKETS', 'WALLET_BALANCE');
    const res = await closure(me.token, { type: 'DELETE', password: PASSWORD }).expect(409);
    expect(res.body).toMatchObject({ code: 'ACC_ACCOUNT_DELETION_BLOCKED', blockers: ['UPCOMING_TICKETS', 'WALLET_BALANCE'] });
    expect((await t.pool.query('SELECT count(*)::int AS n FROM account_closure_requests')).rows[0].n).toBe(0);

    t.deletionBlockers.length = 0;
    const staff = await user('op@example.com', 'OPERATOR');
    const blocked = await closure(staff.token, { type: 'DELETE', password: PASSWORD }).expect(409);
    expect(blocked.body.blockers).toEqual(['PLATFORM_ROLE']);
  });

  test('TC-ACC-087: chờ 14 ngày chỉ được hủy; hết hạn thì ẩn danh hóa, phát identity.user.deleted không chứa PII', async () => {
    const me = await user(EMAIL);
    const res = await closure(me.token, { type: 'DELETE', password: PASSWORD }).expect(202);
    const days = (Date.parse(res.body.scheduledAt) - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(13.9);
    expect(await status(me.id)).toMatchObject({ status: 'PENDING_DELETION' });

    // EC-ACC-023: đăng nhập được, chỉ xem hồ sơ và hủy yêu cầu.
    const { accessToken } = await t.login();
    const profile = await t.me(accessToken).expect(200);
    expect(profile.body.pendingClosure.id).toBe(res.body.requestId);
    await request(t.app).get(`${API}/me/sessions`).set(bearer(accessToken)).expect(403);
    expect((await closure(accessToken, { type: 'DELETE', password: PASSWORD }).expect(409)).body.code).toBe('ACC_ACCOUNT_REQUEST_EXISTS');

    const cancel = (id: string) => request(t.app).post(`${API}/me/account-closure/${id}/cancel`).set(bearer(accessToken));
    expect((await cancel(res.body.requestId).expect(200)).body).toEqual({ status: 'CANCELLED' });
    await cancel(res.body.requestId).expect(409);
    expect(await status(me.id)).toMatchObject({ status: 'ACTIVE' });

    const second = await closure(accessToken, { type: 'DELETE', password: PASSWORD }).expect(202);
    expect(await t.identity.useCases.accountStatus.completeDueDeletions()).toBe(0); // chưa tới hạn
    await t.pool.query("UPDATE account_closure_requests SET scheduled_at = now() - interval '1 second' WHERE id = $1", [
      second.body.requestId,
    ]);
    expect(await t.identity.useCases.accountStatus.completeDueDeletions()).toBe(1);

    const { rows } = await t.pool.query('SELECT status, email_normalized AS email, full_name AS name FROM users WHERE id = $1', [me.id]);
    expect(rows[0]).toEqual({ status: 'DELETED', email: `deleted+${me.id}@invalid`, name: 'Người dùng đã xóa' });
    const [deleted] = await events('identity.user.deleted');
    expect(Object.keys(deleted).sort()).toEqual(['anonymizedAt', 'userId']);
    await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(401);
    const audit = await t.pool.query("SELECT 1 FROM audit_logs WHERE action = 'account.deleted' AND resource_id = $1", [me.id]);
    expect(audit.rowCount).toBe(1);
    await t.register().expect(202); // email cũ đăng ký lại được
  });
});
