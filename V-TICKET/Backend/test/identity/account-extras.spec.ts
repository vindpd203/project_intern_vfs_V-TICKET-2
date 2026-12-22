import request from 'supertest';
import { API, PASSWORD, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

jest.setTimeout(90_000);

const t = useIdentityApi();
const { bearer, user } = orgFixtures(t);

const login = (email: string, password = PASSWORD) => request(t.app).post(`${API}/auth/login`).send({ email, password });
const patchMe = async (u: OrgUser, body: object) => {
  const etag = (await t.me(u.token).expect(200)).headers.etag;
  return request(t.app).patch(`${API}/me`).set(bearer(u.token)).set('If-Match', etag).send(body);
};

describe('hồ sơ (API-ACC-001/012)', () => {
  test('TC-ACC-037: đổi email cần mật khẩu; email cũ dùng tới khi xác nhận; email đã có chủ → 202 như nhau, không đổi', async () => {
    const a = await user('anh@example.com');
    await user('taken@example.com');
    expect((await patchMe(a, { email: 'bao@example.com' })).status).toBe(400);
    expect((await patchMe(a, { email: 'bao@example.com', currentPassword: 'sai-mat-khau-0000' })).status).toBe(401);

    const res = await patchMe(a, { email: 'Bao@Example.com', currentPassword: PASSWORD });
    expect(res.status).toBe(202);
    expect(res.body.email).toBe('anh@example.com');
    expect((await t.pool.query('SELECT pending_email FROM users WHERE id = $1', [a.id])).rows[0].pending_email).toBe('bao@example.com');
    expect((await t.mailer.to('anh@example.com')).at(-1)!.subject).toBe('Yêu cầu đổi email V-TICKET');
    await login('anh@example.com').expect(200);
    await login('bao@example.com').expect(401);

    const token = await t.mailer.lastToken('bao@example.com');
    expect((await request(t.app).post(`${API}/auth/verify-email`).send({ token }).expect(200)).body.status).toBe('EMAIL_CHANGED');
    await login('bao@example.com').expect(200);
    await login('anh@example.com').expect(401);
    expect((await t.pool.query(`SELECT 1 FROM outbox_messages WHERE event_type = 'identity.user.email_changed'`)).rowCount).toBe(1);

    const b = { ...a, email: 'bao@example.com', token: (await t.login('bao@example.com')).accessToken };
    const taken = await patchMe(b, { email: 'taken@example.com', currentPassword: PASSWORD });
    expect(taken.status).toBe(202);
    expect(taken.body.message).toBe(res.body.message);
    expect((await t.pool.query('SELECT pending_email FROM users WHERE id = $1', [a.id])).rows[0].pending_email).toBeNull();
    expect((await t.mailer.to('taken@example.com')).at(-1)!.text).not.toContain('token=');
  });

  test('đổi SĐT bỏ trạng thái xác minh; locale; đăng ký kèm SĐT', async () => {
    t.rateLimiter.reset();
    await request(t.app)
      .post(`${API}/auth/register`)
      .send({ email: 'sdt@example.com', password: PASSWORD, fullName: 'Lan', phone: '0912 345 678', acceptTerms: true })
      .expect(202);
    expect((await t.pool.query(`SELECT phone_normalized, phone_verified_at FROM users WHERE email_normalized = 'sdt@example.com'`)).rows[0]).toEqual({
      phone_normalized: '+84912345678',
      phone_verified_at: null,
    });
    await request(t.app)
      .post(`${API}/auth/register`)
      .send({ email: 'sdt2@example.com', password: PASSWORD, fullName: 'Lan', phone: '12345678', acceptTerms: true })
      .expect(422);

    const u = await user('khach@example.com');
    await t.pool.query(`UPDATE users SET phone_normalized = '+84900000001', phone_verified_at = now() WHERE id = $1`, [u.id]);
    const res = await patchMe(u, { phone: '+84900000002', locale: 'en', fullName: 'Khách Mới' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ phone: '+84900000002', phoneVerified: false, locale: 'en', fullName: 'Khách Mới' });
  });
});

describe('giới hạn phiên theo role (BR-ACC-045, API-ACC-062)', () => {
  test('TC-ACC-067: ADMIN 3 phiên DENY_NEW → 409; OTP SESSION_RESCUE thu hồi phiên rồi đăng nhập được', async () => {
    const admin = await user('admin@example.com', 'ADMIN'); // phiên 1
    await t.login(admin.email);
    await t.login(admin.email);
    t.rateLimiter.reset();
    const denied = await login(admin.email).expect(409);
    expect(denied.body.code).toBe('ACC_SESSION_LIMIT_REACHED');
    expect((await t.pool.query(`SELECT count(*)::int AS n FROM sessions WHERE user_id = $1 AND status = 'ACTIVE'`, [admin.id])).rows[0].n).toBe(3);

    const sent = await request(t.app).post(`${API}/auth/otp/send`).send({ purpose: 'SESSION_RESCUE', channel: 'EMAIL', email: admin.email });
    const code = /(\d{6})/.exec((await t.mailer.to(admin.email)).at(-1)!.text)![1];
    await request(t.app).post(`${API}/auth/otp/verify`).send({ otpId: sent.body.otpId, code }).expect(200);
    await login(admin.email).expect(200);
  });

  test('TC-ACC-068: CUSTOMER + STAFF lấy giới hạn chặt nhất (2, REVOKE_OLDEST)', async () => {
    const u = await user('staff@example.com');
    await t.pool.query(`INSERT INTO role_assignments (user_id, role_code, scope_type, scope_id) VALUES ($1, 'STAFF', 'EVENT', gen_random_uuid())`, [u.id]);
    await t.login(u.email);
    await t.login(u.email);
    const { rows } = await t.pool.query(`SELECT status, revoked_reason FROM sessions WHERE user_id = $1 ORDER BY created_at`, [u.id]);
    expect(rows).toEqual([
      { status: 'REVOKED', revoked_reason: 'SESSION_LIMIT' },
      { status: 'ACTIVE', revoked_reason: null },
      { status: 'ACTIVE', revoked_reason: null },
    ]);
  });

  test('API-ACC-062: Super Admin đổi giới hạn; không thu hồi hồi tố', async () => {
    const sa = await user('sa@example.com', 'SUPER_ADMIN');
    const admin = await user('admin@example.com', 'ADMIN');
    const put = (actor: OrgUser, role: string, body: object) =>
      request(t.app).put(`${API}/admin/roles/${role}/session-policy`).set(bearer(actor.token)).send(body);
    try {
      await put(admin, 'CUSTOMER', { maxActiveSessions: 1, onLimit: 'DENY_NEW' }).expect(403);
      await put(sa, 'CUSTOMER', { maxActiveSessions: 21, onLimit: 'DENY_NEW' }).expect(400);
      await put(sa, 'NOPE', { maxActiveSessions: 2, onLimit: 'DENY_NEW' }).expect(404);
      const ok = await put(sa, 'CUSTOMER', { maxActiveSessions: 1, onLimit: 'DENY_NEW' }).expect(200);
      expect(ok.body).toMatchObject({ code: 'CUSTOMER', maxActiveSessions: 1, sessionLimitAction: 'DENY_NEW' });
      const u = await user('khach@example.com'); // phiên 1 vẫn được tạo
      await t.me(u.token).expect(200);
      expect((await login(u.email).expect(409)).body.code).toBe('ACC_SESSION_LIMIT_REACHED');
    } finally {
      // roles không bị clearDatabase xóa: trả lại mặc định cho các spec khác.
      await t.pool.query(`UPDATE roles SET max_active_sessions = 10, session_limit_action = 'REVOKE_OLDEST' WHERE code = 'CUSTOMER'`);
    }
  });
});

describe('break-glass (BR-ACC-031, API-ACC-043)', () => {
  test('TC-ACC-059: ≤ 60 phút, cảnh báo SA khác, job tự kết thúc, hiện trong lịch sử quyền', async () => {
    const sa = await user('sa@example.com', 'SUPER_ADMIN');
    const other = await user('sa2@example.com', 'SUPER_ADMIN');
    const admin = await user('admin@example.com', 'ADMIN');
    const activate = (actor: OrgUser, body: object) => request(t.app).post(`${API}/admin/break-glass`).set(bearer(actor.token)).send(body);
    const reason = 'Sự cố thanh toán diện rộng INC-77';

    await activate(admin, { reason, durationMinutes: 30 }).expect(403);
    await activate(sa, { reason, durationMinutes: 61 }).expect(400);
    const ok = await activate(sa, { reason, durationMinutes: 60 }).expect(201);
    expect(ok.body.grantId).toBeTruthy();
    expect((await activate(sa, { reason, durationMinutes: 10 }).expect(409)).body.code).toBe('ACC_BREAK_GLASS_ACTIVE');
    expect((await t.mailer.to(other.email)).at(-1)!.subject).toBe('Cảnh báo: Super Admin vừa kích hoạt break-glass');
    expect(await t.mailer.to(admin.email)).toHaveLength(1); // chỉ mail xác minh lúc đăng ký

    await t.pool.query(`UPDATE break_glass_grants SET starts_at = starts_at - interval '2 hours', ends_at = ends_at - interval '2 hours'`);
    expect((await t.identity.maintenance()).breakGlassEnded).toBe(1);
    expect((await t.pool.query('SELECT ended_at IS NOT NULL AS ended FROM break_glass_grants')).rows).toEqual([{ ended: true }]);
    await activate(sa, { reason, durationMinutes: 5 }).expect(201);
    // Grant quá hạn nhưng job chưa chạy: kích hoạt lại vẫn được, grant cũ đóng kèm audit.
    await t.pool.query(`UPDATE break_glass_grants SET starts_at = starts_at - interval '2 hours', ends_at = ends_at - interval '2 hours' WHERE ended_at IS NULL`);
    await activate(sa, { reason, durationMinutes: 5 }).expect(201);
    expect((await t.pool.query(`SELECT count(*)::int n FROM audit_logs WHERE action = 'break_glass.end'`)).rows[0].n).toBe(2);

    const to = new Date(Date.now() + 60_000);
    const q = new URLSearchParams({ from: new Date(to.getTime() - 86_400_000).toISOString(), to: to.toISOString(), userId: sa.id });
    const hist = await request(t.app).get(`${API}/permission-history?${q}`).set(bearer(admin.token)).expect(200);
    expect(hist.body.items.filter((i: { changeType: string }) => i.changeType === 'BREAK_GLASS')).toHaveLength(3);
  });

  test('job bảo trì: một việc lỗi không chặn việc khác, job vẫn báo lỗi để chạy lại', async () => {
    const sa = await user('sa@example.com', 'SUPER_ADMIN');
    await request(t.app).post(`${API}/admin/break-glass`).set(bearer(sa.token)).send({ reason: 'Sự cố thanh toán INC-78', durationMinutes: 5 }).expect(201);
    await t.pool.query(`UPDATE break_glass_grants SET starts_at = starts_at - interval '2 hours', ends_at = ends_at - interval '2 hours'`);
    const spy = jest.spyOn(t.identity.useCases.approvals, 'expireDue').mockRejectedValueOnce(new Error('hỏng'));
    try {
      await expect(t.identity.maintenance()).rejects.toBeInstanceOf(AggregateError);
    } finally {
      spy.mockRestore();
    }
    expect((await t.pool.query('SELECT ended_at IS NOT NULL AS ended FROM break_glass_grants')).rows).toEqual([{ ended: true }]);
  });
});

describe('tìm kiếm tài khoản (BR-ACC-058, API-ACC-036)', () => {
  test('TC-ACC-074: lọc vi phạm OPEN + role, email che; không tìm một phần email; Operator cần mã hồ sơ', async () => {
    const admin = await user('admin@example.com', 'ADMIN');
    const op = await user('op@example.com', 'OPERATOR');
    const lan = await user('lan@example.com');
    await user('minh@example.com');
    await t.pool.query(`UPDATE users SET full_name = 'Trần Thị Lan' WHERE id = $1`, [lan.id]);
    await t.pool.query(
      `INSERT INTO account_violations (user_id, source, category, severity, description, reported_by)
       VALUES ($1, 'MANUAL_REPORT', 'BOT', 'MEDIUM', 'Mua vé hàng loạt bằng công cụ tự động', $2)`,
      [lan.id, admin.id],
    );
    const search = (actor: OrgUser, q: Record<string, string>) =>
      request(t.app).get(`${API}/admin/users?${new URLSearchParams(q)}`).set(bearer(actor.token));

    const flagged = await search(admin, { hasOpenViolation: 'true', role: 'CUSTOMER' }).expect(200);
    expect(flagged.body.items).toEqual([{ id: lan.id, emailMasked: 'l***@example.com', fullName: 'Trần Thị Lan', status: 'ACTIVE', roles: ['CUSTOMER'] }]);
    expect(JSON.stringify(flagged.body)).not.toContain('lan@example.com');
    expect((await search(admin, { q: 'lan@ex' }).expect(422)).body.code).toBe('ACC_VALIDATION_FAILED');
    await search(admin, { q: 'la' }).expect(422);
    expect((await search(admin, { q: 'LAN@example.com' }).expect(200)).body.items.map((i: { id: string }) => i.id)).toEqual([lan.id]);
    expect((await search(admin, { q: 'thị lan' }).expect(200)).body.items).toHaveLength(1);
    expect((await search(admin, { q: '%' }).expect(422)).body.code).toBe('ACC_VALIDATION_FAILED');

    await search(op, { q: 'thị lan' }).expect(422);
    await search(op, { q: 'thị lan', incidentId: 'INC-9' }).expect(200);
    await search(lan, {}).expect(403);

    const page = await search(admin, { limit: '2' }).expect(200);
    const rest = await search(admin, { limit: '50', cursor: page.body.nextCursor }).expect(200);
    expect(page.body.items.length + rest.body.items.length).toBe(4);
    expect((await t.pool.query(`SELECT count(*)::int AS n FROM audit_logs WHERE action = 'user.search'`)).rows[0].n).toBe(6);
  });
});

describe('gửi lại link mở lại tài khoản tự khóa', () => {
  test('chỉ gửi cho tài khoản tự khóa; phản hồi như nhau; link mới mở lại được', async () => {
    const u = await user('khach@example.com');
    await request(t.app).post(`${API}/me/account-closure`).set(bearer(u.token)).send({ type: 'LOCK', password: PASSWORD }).expect(202);
    const resend = (email: string) => request(t.app).post(`${API}/auth/account/reactivation-link`).send({ email }).expect(202);

    const before = (await t.mailer.to(u.email)).length;
    const a = await resend(u.email);
    const b = await resend('khong-co@example.com');
    expect(a.body).toEqual(b.body);
    expect(await t.mailer.to(u.email)).toHaveLength(before + 1);
    await resend((await user('khac@example.com')).email); // ACTIVE: không gửi
    expect(await t.mailer.to('khac@example.com')).toHaveLength(1);

    const token = await t.mailer.lastToken(u.email);
    await request(t.app).post(`${API}/auth/account/reactivate`).send({ token, password: PASSWORD }).expect(200);
    await login(u.email).expect(200);
  });
});
