import request from 'supertest';
import { API, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

const t = useIdentityApi();
const { bearer, user, createOrg, approvalOf, decide, events, getOrg, stepUp, activeOrg, join } = orgFixtures(t);
type U = OrgUser;

describe('Tổ chức + xác minh qua engine phê duyệt (FEAT-ACC-012, 028)', () => {
  test('TC-ACC-038/070: tạo → PENDING_VERIFICATION + ORGANIZER; Admin duyệt → ACTIVE, phát identity.organization.verified', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const res = await createOrg(owner).expect(201);
    expect(res.body).toEqual({ id: expect.any(String), status: 'PENDING_VERIFICATION' });
    await getOrg(owner, res.body.id).expect(200);
    expect(await events('identity.organization.created')).toEqual([{ organizationId: res.body.id, type: 'COMPANY' }]);

    const inbox = await request(t.app).get(`${API}/approvals?view=TO_DECIDE`).set(bearer(admin.token)).expect(200);
    expect(inbox.body.items).toMatchObject([{ subjectType: 'ORGANIZATION_VERIFICATION', subjectId: res.body.id, status: 'PENDING' }]);
    const approvalId = inbox.body.items[0].id;
    expect((await decide(owner, approvalId, { decision: 'APPROVE' }).expect(403)).body.code).toBe('ACC_APPROVAL_SELF_DECISION');
    // TC-ACC-101: từ chối phải có lý do
    await decide(admin, approvalId, { decision: 'REJECT' }).expect(422);

    const ok = await decide(admin, approvalId, { decision: 'APPROVE' }).expect(200);
    expect(ok.body).toMatchObject({ status: 'APPROVED', steps: [{ level: 1, decision: 'APPROVED', decidedBy: admin.id }] });
    expect((await getOrg(owner, res.body.id).expect(200)).body.status).toBe('ACTIVE');
    expect(await events('identity.organization.verified')).toHaveLength(1);
    expect((await decide(admin, approvalId, { decision: 'APPROVE' }).expect(409)).body.code).toBe('ACC_APPROVAL_NOT_PENDING');
  });

  test('Sửa hồ sơ khi đang chờ duyệt: request đang mở cập nhật tóm tắt, không tạo request thứ hai', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const { id } = (await createOrg(owner).expect(201)).body;
    const etag = (await getOrg(owner, id).expect(200)).headers.etag as string;
    await request(t.app)
      .patch(`${API}/organizations/${id}`)
      .set(bearer(owner.token))
      .set('If-Match', etag)
      .send({ legalName: 'Công ty Cổ phần Sen Mới' })
      .expect(200);

    const inbox = await request(t.app).get(`${API}/approvals?view=TO_DECIDE`).set(bearer(admin.token)).expect(200);
    expect(inbox.body.items).toHaveLength(1);
    const detail = await request(t.app).get(`${API}/approvals/${inbox.body.items[0].id}`).set(bearer(admin.token)).expect(200);
    expect(detail.body.summary).toMatchObject({ legalName: 'Công ty Cổ phần Sen Mới' });
  });

  test('TC-ACC-040: tài khoản nền tảng không tạo được tổ chức; tối đa 3 tổ chức chờ duyệt', async () => {
    const admin = await user('admin@example.com', 'ADMIN');
    expect((await createOrg(admin).expect(403)).body.code).toBe('ACC_PLATFORM_ACCOUNT_NOT_ALLOWED');
    const owner = await user('owner@example.com');
    for (let i = 0; i < 3; i++) await createOrg(owner).expect(201);
    expect((await createOrg(owner).expect(409)).body.code).toBe('ACC_PENDING_LIMIT');
  });

  test('TC-ACC-071: Admin là thành viên tổ chức không được duyệt; TC-ACC-103: request quá hạn → 410 EXPIRED', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const { body } = await createOrg(owner).expect(201);
    const approvalId = await approvalOf(body.id);
    await t.pool.query('INSERT INTO organization_members (organization_id, user_id) VALUES ($1, $2)', [body.id, admin.id]);
    expect((await decide(admin, approvalId, { decision: 'APPROVE' }).expect(403)).body.code).toBe('ACC_CONFLICT_OF_INTEREST');

    await t.pool.query("UPDATE approval_requests SET expires_at = now() - interval '1 second' WHERE id = $1", [approvalId]);
    const other = await user('admin2@example.com', 'ADMIN');
    expect((await decide(other, approvalId, { decision: 'APPROVE' }).expect(410)).body.code).toBe('ACC_APPROVAL_EXPIRED');
    const { rows } = await t.pool.query('SELECT status FROM approval_requests WHERE id = $1', [approvalId]);
    expect(rows[0].status).toBe('EXPIRED');
  });

  test('Đình chỉ tổ chức: Organizer mất quyền theo scope tổ chức; mở lại thì có lại (BR-ACC-033)', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const orgId = await activeOrg(owner, admin);
    const status = (action: string) =>
      request(t.app).post(`${API}/admin/organizations/${orgId}/status`).set(bearer(admin.token)).send({ action, reason: 'Vi phạm điều khoản bán vé' });
    expect((await status('SUSPEND').expect(200)).body).toEqual({ status: 'SUSPENDED' });
    await getOrg(owner, orgId).expect(404);
    await status('SUSPEND').expect(409);
    await status('REACTIVATE').expect(200);
    await getOrg(owner, orgId).expect(200);
    await status('SUSPEND').set(bearer(owner.token)).expect(403);
  });
});

describe('Thành viên và lời mời (FEAT-ACC-013)', () => {
  test('mời → chấp nhận → danh sách thành viên che email; lời mời trùng 409; STAFF ngoài scope 403', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const member = await user('member@example.com');
    const orgId = await activeOrg(owner, admin);
    const invite = (email: string, role = 'VENUE_MANAGER') =>
      request(t.app).post(`${API}/organizations/${orgId}/invitations`).set(bearer(owner.token)).send({ email, role, scopeType: 'ORGANIZATION' });
    expect((await invite(member.email).expect(201)).body).toMatchObject({ status: 'PENDING', expiresAt: expect.any(String) });
    expect((await invite(member.email).expect(409)).body.code).toBe('ACC_INVITATION_EXISTS');
    expect((await invite('staff@example.com', 'STAFF').expect(403)).body.code).toBe('ACC_SCOPE_VIOLATION');
    // BR-ACC-019: mời tài khoản nền tảng trông như mọi lời mời (không lộ ai là nhân sự nền tảng), chỉ bị chặn khi chấp nhận.
    await invite(admin.email).expect(201);
    const adminToken = /token=([\w-]+)/.exec((await t.mailer.to(admin.email)).at(-1)!.text)![1];
    const blocked = await request(t.app).post(`${API}/invitations/${adminToken}/accept`).set(bearer(admin.token)).expect(403);
    expect(blocked.body.code).toBe('ACC_PLATFORM_ACCOUNT_NOT_ALLOWED');

    const token = /token=([\w-]+)/.exec((await t.mailer.to(member.email)).at(-1)!.text)![1];
    // TC-ACC-043: người khác dùng link
    const stranger = await user('stranger@example.com');
    expect((await request(t.app).post(`${API}/invitations/${token}/accept`).set(bearer(stranger.token)).expect(403)).body.code).toBe(
      'ACC_INVITATION_EMAIL_MISMATCH',
    );
    expect((await request(t.app).post(`${API}/invitations/${token}/accept`).set(bearer(member.token)).expect(200)).body).toEqual({
      organizationId: orgId,
      roles: ['VENUE_MANAGER'],
    });
    const list = await request(t.app).get(`${API}/organizations/${orgId}/members`).set(bearer(member.token)).expect(200);
    expect(list.body.items).toEqual(
      expect.arrayContaining([expect.objectContaining({ userId: member.id, emailMasked: 'm***@example.com', roles: ['VENUE_MANAGER'] })]),
    );
    expect(JSON.stringify(list.body)).not.toContain('member@example.com');
  });

  test('TC-ACC-045: lời mời quá 7 ngày → 410', async () => {
    const owner = await user('owner@example.com');
    const member = await user('member@example.com');
    const { body } = await createOrg(owner).expect(201);
    await request(t.app)
      .post(`${API}/organizations/${body.id}/invitations`)
      .set(bearer(owner.token))
      .send({ email: member.email, role: 'ACCOUNTANT', scopeType: 'ORGANIZATION' })
      .expect(201);
    await t.pool.query("UPDATE organization_invitations SET expires_at = now() - interval '1 second'");
    const token = /token=([\w-]+)/.exec((await t.mailer.to(member.email)).at(-1)!.text)![1];
    expect((await request(t.app).post(`${API}/invitations/${token}/accept`).set(bearer(member.token)).expect(410)).body.code).toBe(
      'ACC_INVITATION_EXPIRED',
    );
  });

  test('TC-ACC-072/044: thành viên SUSPENDED mất quyền; không tạm ngưng/gỡ chủ sở hữu; không gỡ Organizer cuối', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const second = await user('second@example.com');
    const orgId = await activeOrg(owner, admin);
    await join(owner, orgId, second, 'ORGANIZER');
    await getOrg(second, orgId).expect(200);

    const patch = (target: string, status: string, actor = owner) =>
      request(t.app).patch(`${API}/organizations/${orgId}/members/${target}`).set(bearer(actor.token)).send({ status, reason: 'Tạm ngưng để kiểm tra' });
    await patch(second.id, 'SUSPENDED').expect(200);
    await getOrg(second, orgId).expect(404);
    await patch(second.id, 'ACTIVE').expect(200);
    await getOrg(second, orgId).expect(200);
    expect((await patch(owner.id, 'SUSPENDED', second).expect(403)).body.code).toBe('ACC_OWNER_ACTION_FORBIDDEN');
    expect((await patch(second.id, 'SUSPENDED', second).expect(403)).body.code).toBe('ACC_SELF_ACTION_FORBIDDEN');

    // Chủ sở hữu mất ORGANIZER (ngoài luồng) → second là Organizer cuối.
    await t.pool.query(
      `UPDATE role_assignments SET status = 'REVOKED' WHERE user_id = $1 AND role_code = 'ORGANIZER' AND scope_id = $2`,
      [owner.id, orgId],
    );
    const remove = await request(t.app).delete(`${API}/organizations/${orgId}/members/${second.id}`).set(bearer(second.token)).expect(409);
    expect(remove.body.code).toBe('ACC_LAST_ORGANIZER');
  });
});

describe('Gán role (FEAT-ACC-014, BR-ACC-022..024)', () => {
  test('TC-ACC-046/047: Organizer gán role trong tổ chức mình; tổ chức khác 404; tự gán 403', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const member = await user('member@example.com');
    const orgId = await activeOrg(owner, admin);
    const otherOwner = await user('other@example.com');
    const otherOrg = (await createOrg(otherOwner).expect(201)).body.id;
    await join(owner, orgId, member);
    const assign = (actor: U, body: object) => request(t.app).post(`${API}/role-assignments`).set(bearer(actor.token)).send(body);

    const created = await assign(owner, { userId: member.id, role: 'ACCOUNTANT', scopeType: 'ORGANIZATION', scopeId: orgId }).expect(201);
    expect(created.body).toEqual({ assignmentId: expect.any(String), status: 'ACTIVE' });
    await assign(owner, { userId: member.id, role: 'ACCOUNTANT', scopeType: 'ORGANIZATION', scopeId: orgId }).expect(409);
    await assign(owner, { userId: member.id, role: 'ACCOUNTANT', scopeType: 'ORGANIZATION', scopeId: otherOrg }).expect(404);
    await assign(owner, { userId: member.id, role: 'OPERATOR', scopeType: 'PLATFORM' }).expect(403);
    expect(
      (await assign(owner, { userId: owner.id, role: 'ACCOUNTANT', scopeType: 'ORGANIZATION', scopeId: orgId }).expect(403)).body.code,
    ).toBe('ACC_SELF_ESCALATION_FORBIDDEN');

    await request(t.app).delete(`${API}/role-assignments/${created.body.assignmentId}`).set(bearer(owner.token)).expect(204);
    expect(await events('identity.role.revoked')).toEqual([expect.objectContaining({ role: 'ACCOUNTANT', userId: member.id })]);
  });

  test('TC-ACC-048/099: cấp ADMIN cần Super Admin khác duyệt kèm step-up', async () => {
    const sa1 = await user('root1@example.com', 'SUPER_ADMIN');
    const sa2 = await user('root2@example.com', 'SUPER_ADMIN');
    const target = await user('target@example.com');
    const res = await request(t.app)
      .post(`${API}/role-assignments`)
      .set(bearer(sa1.token))
      .send({ userId: target.id, role: 'ADMIN', scopeType: 'PLATFORM', reason: 'Bổ sung quản trị' })
      .expect(202);
    expect(res.body).toMatchObject({ status: 'PENDING_APPROVAL', approvalRequestId: expect.any(String) });
    const approvalId = res.body.approvalRequestId;

    expect((await decide(sa1, approvalId, { decision: 'APPROVE' }).expect(403)).body.code).toBe('ACC_APPROVAL_SELF_DECISION');
    expect((await decide(sa2, approvalId, { decision: 'APPROVE' }).expect(403)).body.code).toBe('ACC_STEP_UP_REQUIRED');
    await decide(sa2, approvalId, { decision: 'APPROVE', stepUpToken: await stepUp(sa2) }).expect(200);
    const { rows } = await t.pool.query(
      "SELECT granted_by FROM role_assignments WHERE user_id = $1 AND role_code = 'ADMIN' AND status = 'ACTIVE'",
      [target.id],
    );
    expect(rows).toEqual([{ granted_by: sa2.id }]);
  });
});

describe('Role-permission và hộp phê duyệt (FEAT-ACC-025, 029)', () => {
  // Danh mục quyền không bị clearDatabase xóa: trả lại trạng thái seed trước và sau test.
  const resetCatalog = () => t.pool.query("DELETE FROM role_permissions WHERE role_code = 'ANALYST' AND permission_code = 'role.read'");
  beforeEach(resetCatalog);
  afterAll(resetCatalog);

  test('TC-ACC-093: thay đổi role-permission cần SA khác; không gỡ quyền người duyệt; một thay đổi chờ mỗi role', async () => {
    const sa1 = await user('root1@example.com', 'SUPER_ADMIN');
    const sa2 = await user('root2@example.com', 'SUPER_ADMIN');
    const change = (body: object) =>
      request(t.app).post(`${API}/admin/role-permission-changes`).set(bearer(sa1.token)).send({ reason: 'Analyst cần xem danh mục role', ...body });
    expect((await change({ roleCode: 'ADMIN', remove: ['organization.verify'] }).expect(409)).body.code).toBe('ACC_PERMISSION_REQUIRED_BY_SOD');
    expect((await change({ roleCode: 'ANALYST', add: ['khong.ton_tai'] }).expect(422)).body.code).toBe('ACC_VALIDATION_FAILED');
    const res = await change({ roleCode: 'ANALYST', add: ['role.read'] }).expect(202);
    expect((await change({ roleCode: 'ANALYST', add: ['approval.read'] }).expect(409)).body.code).toBe('ACC_APPROVAL_ALREADY_PENDING');

    const mine = await request(t.app).get(`${API}/approvals?view=MINE`).set(bearer(sa1.token)).expect(200);
    expect(mine.body.items.map((i: { id: string }) => i.id)).toEqual([res.body.approvalRequestId]);
    await decide(sa2, res.body.approvalRequestId, { decision: 'APPROVE', stepUpToken: await stepUp(sa2) }).expect(200);

    const perms = await request(t.app).get(`${API}/permissions?q=role.read`).set(bearer(sa1.token)).expect(200);
    expect(perms.body[0]).toMatchObject({ permId: 'PERM-ACC-045', roles: expect.arrayContaining(['ANALYST']) });
    const roles = await request(t.app).get(`${API}/roles?includePermissions=true`).set(bearer(sa1.token)).expect(200);
    expect(roles.body.find((r: { code: string }) => r.code === 'ANALYST').permissions).toContain('role.read');
    const detail = await request(t.app).get(`${API}/approvals/${res.body.approvalRequestId}`).set(bearer(sa2.token)).expect(200);
    expect(detail.body.steps).toHaveLength(1);
  });

  test('người yêu cầu hủy được request PENDING; người khác không thấy', async () => {
    const owner = await user('owner@example.com');
    const stranger = await user('stranger@example.com');
    const { body } = await createOrg(owner).expect(201);
    const approvalId = await approvalOf(body.id);
    await request(t.app).post(`${API}/approvals/${approvalId}/cancel`).set(bearer(stranger.token)).expect(403); // không có quyền
    expect((await request(t.app).post(`${API}/approvals/${approvalId}/cancel`).set(bearer(owner.token)).expect(200)).body).toEqual({
      status: 'CANCELLED',
    });
    await request(t.app).post(`${API}/approvals/${approvalId}/cancel`).set(bearer(owner.token)).expect(409);
  });
});
