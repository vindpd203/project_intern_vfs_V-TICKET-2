import request from 'supertest';
import { API, PASSWORD, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

jest.setTimeout(60_000);

const t = useIdentityApi();
const { bearer, user, activeOrg, join } = orgFixtures(t);

const forceReset = (actor: OrgUser, target: string, body: object) =>
  request(t.app).post(`${API}/admin/users/${target}/force-credential-reset`).set(bearer(actor.token)).send(body);
const login = (email: string, password = PASSWORD) => request(t.app).post(`${API}/auth/login`).send({ email, password });

describe('API-ACC-039 buộc đặt lại mật khẩu', () => {
  test('thu hồi phiên, chặn đăng nhập mật khẩu cho tới khi đặt lại qua link email; Admin không làm với Admin', async () => {
    const admin = await user('admin@example.com', 'ADMIN');
    const admin2 = await user('admin2@example.com', 'ADMIN');
    const u = await user('khach@example.com');
    const body = { password: true, mfa: false, supportCaseId: 'CASE-1024' };

    await forceReset(u, admin.id, body).expect(403);
    expect((await forceReset(admin, admin.id, body).expect(403)).body.code).toBe('ACC_SELF_ACTION_FORBIDDEN');
    expect((await forceReset(admin, admin2.id, body).expect(403)).body.code).toBe('ACC_INSUFFICIENT_AUTHORITY');
    await forceReset(admin, u.id, { password: false, mfa: false, supportCaseId: 'CASE-1024' }).expect(400);

    const ok = await forceReset(admin, u.id, body).expect(200);
    expect(ok.body).toEqual({ password: true, mfa: false, revokedSessions: 1 });
    await t.me(u.token).expect(401);
    expect((await login(u.email).expect(403)).body.code).toBe('ACC_PASSWORD_RESET_REQUIRED');

    const token = await t.mailer.lastToken(u.email);
    await request(t.app).post(`${API}/auth/password/reset`).send({ token, newPassword: 'mat-khau-moi-2026!' }).expect(204);
    await login(u.email, 'mat-khau-moi-2026!').expect(200);
    const audit = await t.pool.query(`SELECT metadata FROM audit_logs WHERE action = 'user.force_credential_reset'`);
    expect(audit.rows).toEqual([{ metadata: expect.objectContaining({ supportCaseId: 'CASE-1024', revokedSessions: 1 }) }]);
  });
});

describe('API-ACC-031 danh sách role assignment', () => {
  test('Own chỉ thấy của mình; Organizer theo tổ chức; Admin toàn nền tảng', async () => {
    const admin = await user('admin@example.com', 'ADMIN');
    const owner = await user('owner@example.com');
    const vm = await user('vm@example.com');
    const outsider = await user('khac@example.com');
    const orgId = await activeOrg(owner, admin);
    await join(owner, orgId, vm, 'VENUE_MANAGER');
    const list = (actor: OrgUser, q: Record<string, string> = {}) =>
      request(t.app).get(`${API}/role-assignments?${new URLSearchParams(q)}`).set(bearer(actor.token));

    const own = await list(vm).expect(200);
    expect(own.body.items.every((a: { userId: string }) => a.userId === vm.id)).toBe(true);
    expect(own.body.items.map((a: { roleCode: string }) => a.roleCode).sort()).toEqual(['CUSTOMER', 'VENUE_MANAGER']);
    await list(vm, { userId: owner.id }).expect(404);
    await list(outsider, { organizationId: orgId }).expect(404);

    const inOrg = await list(owner, { organizationId: orgId }).expect(200);
    expect(inOrg.body.items.map((a: { roleCode: string }) => a.roleCode).sort()).toEqual(['ORGANIZER', 'VENUE_MANAGER']);

    const page = await list(admin, { limit: '2' }).expect(200);
    expect(page.body.items).toHaveLength(2);
    const next = await list(admin, { limit: '50', cursor: page.body.nextCursor }).expect(200);
    expect(page.body.items.length + next.body.items.length).toBe(
      (await t.pool.query('SELECT count(*)::int AS n FROM role_assignments')).rows[0].n,
    );
  });
});
