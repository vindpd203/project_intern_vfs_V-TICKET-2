import { randomUUID } from 'node:crypto';
import { PgUserRepository } from '../../src/modules/identity/infrastructure/persistence/pg-user.repository';
import request from 'supertest';
import type { ApprovalSubjectPort } from '../../src/modules/identity';
import { API, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

jest.setTimeout(120_000);

const t = useIdentityApi();
const { bearer, user, decide, events, stepUp, activeOrg } = orgFixtures(t);

/** Đối tượng giả lập của "module khác": trạng thái giữ trong bộ nhớ (TC-ACC-097). */
const subjects = new Map<string, { state: 'DRAFT' | 'PENDING_APPROVAL'; organizationId: string | null; amountVnd?: number }>();
const port = (subjectType: string): ApprovalSubjectPort => ({
  subjectType,
  module: 'TST',
  async locate(_tx, id) {
    const s = subjects.get(id);
    return s ? { organizationId: s.organizationId } : null;
  },
  async submit(_tx, id) {
    const s = subjects.get(id);
    if (!s) return 'NOT_FOUND';
    if (s.state !== 'DRAFT') return 'INVALID_STATE';
    s.state = 'PENDING_APPROVAL';
    return { subjectVersion: 3, organizationId: s.organizationId, title: `Đối tượng ${id.slice(0, 4)}`, summary: { n: 1 }, amountVnd: s.amountVnd };
  },
});

async function policy(subjectType: string, levels: [string, string?], extra: { highRisk?: boolean; threshold?: number } = {}) {
  await t.pool.query(
    `INSERT INTO approval_policies (subject_type, version, owning_module, scope_type, level_count, level1_approver_permission,
                                    level2_approver_permission, two_level_threshold_vnd, high_risk)
     VALUES ($1, 1, 'TST', 'PLATFORM', $2, $3, $4, $5, $6)`,
    [subjectType, extra.threshold === undefined && levels[1] ? 2 : 1, levels[0], levels[1] ?? null, extra.threshold ?? null, extra.highRisk ?? false],
  );
  t.identity.approvals.registerSubject(port(subjectType));
}

const subject = (organizationId: string | null = null, amountVnd?: number) => {
  const id = randomUUID();
  subjects.set(id, { state: 'DRAFT', organizationId, amountVnd });
  return id;
};
const submit = (actor: OrgUser, body: object, key: string | null = randomUUID()) => {
  const req = request(t.app).post(`${API}/approvals`).set(bearer(actor.token));
  return (key ? req.set('Idempotency-Key', key) : req).send(body);
};
const level = (actor: OrgUser, id: string, lvl: number, body: object = { decision: 'APPROVE' }) => decide(actor, id, { level: lvl, ...body });

beforeEach(async () => {
  // clearDatabase đã xóa approval_requests; policy thử nghiệm không nằm trong seed.
  await t.pool.query(`DELETE FROM approval_policies WHERE subject_type LIKE 'TEST_%'`);
  subjects.clear();
});

describe('engine phê duyệt spec v2 (FEAT-ACC-028/029)', () => {
  test('TC-ACC-097: API-ACC-074 idempotent; một PENDING/đối tượng; cancelForSubject hủy + outbox', async () => {
    await policy('TEST_SUBJECT', ['organization.verify']);
    const op = await user('op@example.com', 'ADMIN');
    const id = subject();
    const key = 'khoa-thu-nghiem-001';
    await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: id }, null).expect(400);
    const first = await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: id, reason: 'Gửi duyệt' }, key).expect(201);
    expect(first.body).toMatchObject({ status: 'PENDING', levelCount: 1 });
    const again = await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: id, reason: 'Gửi duyệt' }, key).expect(201);
    expect(again.body).toEqual(first.body);
    subjects.get(id)!.state = 'DRAFT'; // module sở hữu cho gửi lại nhưng request cũ còn PENDING
    expect((await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: id }).expect(409)).body.code).toBe('ACC_APPROVAL_ALREADY_PENDING');
    expect((await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: id, reason: 'Khác' }, key).expect(422)).body.code).toBe('GEN_IDEMPOTENCY_KEY_REUSED');
    expect((await submit(op, { subjectType: 'TEST_NOPE', subjectId: id }).expect(422)).body.code).toBe('ACC_APPROVAL_POLICY_NOT_FOUND');
    await submit(op, { subjectType: 'TEST_SUBJECT', subjectId: randomUUID() }).expect(404);
    const snap = (await t.pool.query('SELECT subject_version, subject_module, summary FROM approval_requests WHERE id = $1', [first.body.approvalRequestId])).rows[0];
    expect(snap).toMatchObject({ subject_version: 3, subject_module: 'TST', summary: { n: 1 } });

    const client = await t.pool.connect();
    try {
      await client.query('BEGIN');
      expect(await t.identity.approvals.cancelForSubject(client, 'TEST_SUBJECT', id, op.id, 'Đối tượng đã đổi phiên bản')).toBe(true);
      await client.query('COMMIT');
    } finally {
      client.release();
    }
    expect((await t.pool.query('SELECT status FROM approval_requests WHERE id = $1', [first.body.approvalRequestId])).rows[0].status).toBe('CANCELLED');
    expect(await events('identity.approval.cancelled')).toEqual([
      { approvalRequestId: first.body.approvalRequestId, subjectType: 'TEST_SUBJECT', subjectId: id },
    ]);
  });

  test('TC-ACC-100: hai cấp, hai người khác nhau; step_approved rồi approved; pendingCount', async () => {
    await policy('TEST_TWO', ['organization.verify', 'role.configure']);
    const req = await user('req@example.com', 'ADMIN');
    const k = await user('kiet@example.com', 'SUPER_ADMIN');
    const l = await user('linh@example.com', 'SUPER_ADMIN');
    const id = (await submit(req, { subjectType: 'TEST_TWO', subjectId: subject() }).expect(201)).body;
    expect(id.levelCount).toBe(2);

    const inbox = (u: OrgUser) => request(t.app).get(`${API}/approvals?view=TO_DECIDE`).set(bearer(u.token)).expect(200);
    expect((await inbox(k)).body.pendingCount).toBe(1);
    expect((await inbox(req)).body.pendingCount).toBe(0); // không tự duyệt

    await level(k, id.approvalRequestId, 2).expect(422); // bước đang chờ là cấp 1
    const one = await level(k, id.approvalRequestId, 1).expect(200);
    expect(one.body).toMatchObject({ status: 'PENDING', currentLevel: 2 });
    expect(await events('identity.approval.step_approved')).toHaveLength(1);
    expect((await inbox(k)).body.pendingCount).toBe(0); // đã quyết định một bước thì không còn trong hộp
    expect((await level(k, id.approvalRequestId, 2).expect(403)).body.code).toBe('ACC_APPROVAL_DUPLICATE_APPROVER');
    await level(req, id.approvalRequestId, 2).expect(403);

    const two = await level(l, id.approvalRequestId, 2).expect(200);
    expect(two.body).toMatchObject({ status: 'APPROVED', currentLevel: 2 });
    expect(two.body.steps.map((s: { decidedBy: string }) => s.decidedBy)).toEqual([k.id, l.id]);
    expect(await events('identity.approval.approved')).toEqual([
      expect.objectContaining({ approvalRequestId: id.approvalRequestId, subjectVersion: 3, approvedBy: [k.id, l.id] }),
    ]);
  });

  test('BR-ACC-054: policy một cấp lên hai cấp khi số tiền ≥ ngưỡng', async () => {
    await policy('TEST_AMOUNT', ['organization.verify', 'role.configure'], { threshold: 5_000_000 });
    const req = await user('req@example.com', 'ADMIN');
    expect((await submit(req, { subjectType: 'TEST_AMOUNT', subjectId: subject(null, 4_999_999) }).expect(201)).body.levelCount).toBe(1);
    expect((await submit(req, { subjectType: 'TEST_AMOUNT', subjectId: subject(null, 5_000_000) }).expect(201)).body.levelCount).toBe(2);
  });

  test('người duyệt theo scope tổ chức; Admin là thành viên tổ chức bị chặn (SOD-03)', async () => {
    await policy('TEST_ORG', ['organization.update.organization']);
    const admin = await user('admin@example.com', 'ADMIN');
    const owner = await user('owner@example.com');
    const outsider = await user('khac@example.com');
    const orgId = await activeOrg(owner, admin);
    const otherOrg = await activeOrg(outsider, admin);

    const a = (await submit(admin, { subjectType: 'TEST_ORG', subjectId: subject(orgId) }).expect(201)).body.approvalRequestId;
    const inbox = (u: OrgUser) => request(t.app).get(`${API}/approvals?view=TO_DECIDE`).set(bearer(u.token)).expect(200);
    expect((await inbox(owner)).body.pendingCount).toBe(1);
    expect((await inbox(outsider)).body.pendingCount).toBe(0);
    await level(outsider, a, 1).expect(404); // Organizer tổ chức khác không thấy
    await level(owner, a, 1).expect(200);

    // Super Admin là thành viên tổ chức otherOrg (owner = outsider) → không duyệt được đối tượng của tổ chức đó.
    await t.pool.query(`INSERT INTO role_assignments (user_id, role_code, scope_type) VALUES ($1, 'SUPER_ADMIN', 'PLATFORM')`, [outsider.id]);
    const b = (await submit(admin, { subjectType: 'TEST_ORG', subjectId: subject(otherOrg) }).expect(201)).body.approvalRequestId;
    expect((await level(outsider, b, 1).expect(403)).body.code).toBe('ACC_CONFLICT_OF_INTEREST');
  });

  test('hộp phê duyệt và quyền hiệu lực bỏ assignment của thành viên/tổ chức SUSPENDED (BR-ACC-033/047)', async () => {
    await policy('TEST_ORG', ['organization.update.organization']);
    const admin = await user('admin@example.com', 'ADMIN');
    const owner = await user('owner@example.com');
    const orgId = await activeOrg(owner, admin);
    await submit(admin, { subjectType: 'TEST_ORG', subjectId: subject(orgId) }).expect(201);
    const pending = async () => (await request(t.app).get(`${API}/approvals?view=TO_DECIDE`).set(bearer(owner.token)).expect(200)).body.pendingCount;
    const orgPerms = async () =>
      (await request(t.app).get(`${API}/me/permissions`).set(bearer(owner.token)).expect(200)).body.permissions.filter(
        (p: { scopeId: string | null }) => p.scopeId === orgId,
      ).length;
    expect(await pending()).toBe(1);
    expect(await orgPerms()).toBeGreaterThan(0);

    await t.pool.query(`UPDATE organization_members SET status = 'SUSPENDED', suspended_reason = 'Điều tra' WHERE organization_id = $1 AND user_id = $2`, [orgId, owner.id]);
    expect(await pending()).toBe(0);
    expect(await orgPerms()).toBe(0);
    await t.pool.query(`UPDATE organization_members SET status = 'ACTIVE', suspended_reason = NULL WHERE organization_id = $1`, [orgId]);
    await t.pool.query(`UPDATE organizations SET status = 'SUSPENDED' WHERE id = $1`, [orgId]);
    expect(await pending()).toBe(0);
  });

  test('TC-ACC-098: hai người duyệt đồng thời → đúng một 200 và một 409, một event approved', async () => {
    await policy('TEST_RACE', ['organization.verify']);
    const req = await user('req@example.com', 'ADMIN');
    const x = await user('x@example.com', 'ADMIN');
    const y = await user('y@example.com', 'ADMIN');
    for (let i = 0; i < 10; i++) {
      const id = (await submit(req, { subjectType: 'TEST_RACE', subjectId: subject() }).expect(201)).body.approvalRequestId;
      const codes = (await Promise.all([level(x, id, 1), level(y, id, 1)])).map((r) => r.status).sort();
      expect(codes).toEqual([200, 409]);
    }
    expect(await events('identity.approval.approved')).toHaveLength(10);
  });

  test('TC-ACC-101 (DB): bước đã quyết định không sửa/xóa được bằng role ứng dụng', async () => {
    await policy('TEST_SUBJECT', ['organization.verify']);
    const req = await user('req@example.com', 'ADMIN');
    const x = await user('x@example.com', 'ADMIN');
    const id = (await submit(req, { subjectType: 'TEST_SUBJECT', subjectId: subject() }).expect(201)).body.approvalRequestId;
    expect((await level(x, id, 2).expect(422)).body.code).toBe('ACC_VALIDATION_FAILED'); // bước đang chờ là cấp 1
    expect((await level(x, id, 1, { decision: 'REJECT', reason: 'ngắn' }).expect(422)).body.code).toBe('ACC_VALIDATION_FAILED');
    await level(x, id, 1, { decision: 'REJECT', reason: 'Thiếu hồ sơ đối chiếu' }).expect(200);
    const client = await t.pool.connect();
    try {
      await client.query('SET ROLE vticket_app');
      await expect(client.query(`UPDATE approval_steps SET reason = 'sửa lại lý do' WHERE request_id = $1`, [id])).rejects.toMatchObject({ code: '42501' });
      await expect(client.query('DELETE FROM approval_steps WHERE request_id = $1', [id])).rejects.toMatchObject({ code: '42501' });
    } finally {
      await client.query('RESET ROLE');
      client.release();
    }
  });

  test('BR-ACC-055: job hết hạn đặt EXPIRED + outbox', async () => {
    await policy('TEST_SUBJECT', ['organization.verify']);
    const req = await user('req@example.com', 'ADMIN');
    const id = (await submit(req, { subjectType: 'TEST_SUBJECT', subjectId: subject() }).expect(201)).body.approvalRequestId;
    await t.pool.query(`UPDATE approval_requests SET expires_at = now() - interval '1 second' WHERE id = $1`, [id]);
    expect(await t.identity.useCases.approvals.expireDue()).toBe(1);
    expect((await t.pool.query('SELECT status FROM approval_requests WHERE id = $1', [id])).rows[0].status).toBe('EXPIRED');
    expect(await events('identity.approval.expired')).toHaveLength(1);
  });

  test('TC-ACC-105: API-ACC-079/080 — không hạ loại rủi ro cao; đổi hạn tạo phiên bản mới, request cũ giữ phiên bản cũ', async () => {
    await policy('TEST_HIGH', ['organization.verify', 'role.configure'], { highRisk: true });
    const sa = await user('sa@example.com', 'SUPER_ADMIN');
    const admin = await user('admin@example.com', 'ADMIN');
    const old = (await submit(admin, { subjectType: 'TEST_HIGH', subjectId: subject() }).expect(201)).body.approvalRequestId;

    const list = await request(t.app).get(`${API}/admin/approval-policies`).set(bearer(admin.token)).expect(200);
    expect(list.body).toContainEqual(expect.objectContaining({ subjectType: 'TEST_HIGH', levelCount: 2, highRisk: true, version: 1 }));
    await request(t.app).put(`${API}/admin/approval-policies/TEST_HIGH`).set(bearer(admin.token)).send({}).expect(403);

    const put = (body: object, version: string | null = '"1"') => {
      const r = request(t.app).put(`${API}/admin/approval-policies/TEST_HIGH`).set(bearer(sa.token));
      return (version ? r.set('If-Match', version) : r).send(body);
    };
    const base = { levelCount: 2, level1ApproverPermission: 'organization.verify', level2ApproverPermission: 'role.configure', ttlHours: 24 };
    await put({ ...base, stepUpToken: 'x' }, null).expect(428);
    const down = await put({ levelCount: 1, level1ApproverPermission: 'organization.verify', ttlHours: 24, stepUpToken: await stepUp(sa) }).expect(422);
    expect(down.body.code).toBe('ACC_APPROVAL_POLICY_INVALID');
    await put({ ...base, stepUpToken: 'sai' }).expect(403);
    const ok = await put({ ...base, stepUpToken: await stepUp(sa) }).expect(200);
    expect(ok.body).toMatchObject({ version: 2, ttlHours: 24 });
    expect(ok.headers.etag).toBe('"2"');
    expect((await put({ ...base, stepUpToken: await stepUp(sa) }).expect(409)).body.code).toBe('ACC_VERSION_CONFLICT');

    expect((await t.pool.query('SELECT policy_version FROM approval_requests WHERE id = $1', [old])).rows[0].policy_version).toBe(1);
    const fresh = (await submit(admin, { subjectType: 'TEST_HIGH', subjectId: subject() }).expect(201)).body.approvalRequestId;
    expect((await t.pool.query('SELECT policy_version FROM approval_requests WHERE id = $1', [fresh])).rows[0].policy_version).toBe(2);
    expect((await t.pool.query(`SELECT 1 FROM audit_logs WHERE action = 'approval_policy.update'`)).rowCount).toBe(1);
  });

  test('API-ACC-074: ngoài scope luôn 404, không lộ trạng thái và không đổi đối tượng', async () => {
    await policy('TEST_ORG', ['organization.update.organization']);
    const admin = await user('admin@example.com', 'ADMIN');
    const ownerA = await user('owner-a@example.com');
    const ownerB = await user('owner-b@example.com');
    await activeOrg(ownerA, admin);
    const orgB = await activeOrg(ownerB, admin);

    const busy = subject(orgB);
    subjects.get(busy)!.state = 'PENDING_APPROVAL';
    const draft = subject(orgB);
    const missing = await submit(ownerA, { subjectType: 'TEST_ORG', subjectId: randomUUID() }).expect(404);
    const probe = await submit(ownerA, { subjectType: 'TEST_ORG', subjectId: busy }).expect(404);
    const { traceId: _p, ...probeBody } = probe.body;
    const { traceId: _m, ...missingBody } = missing.body;
    expect(probeBody).toEqual(missingBody);
    await submit(ownerA, { subjectType: 'TEST_ORG', subjectId: draft }).expect(404);
    expect(subjects.get(draft)!.state).toBe('DRAFT'); // chưa kiểm quyền thì module sở hữu không bị gọi submit

    expect((await submit(ownerB, { subjectType: 'TEST_ORG', subjectId: busy }).expect(409)).body.code).toBe('ACC_APPROVAL_SUBJECT_INVALID_STATE');
    await submit(ownerB, { subjectType: 'TEST_ORG', subjectId: draft }).expect(201);
  });

  test('BR-ACC-024: không được thay quyền duyệt ROLE_ASSIGNMENT', async () => {
    const sa = await user('root@example.com', 'SUPER_ADMIN');
    const res = await request(t.app).put(`${API}/admin/approval-policies/ROLE_ASSIGNMENT`)
      .set(bearer(sa.token)).set('If-Match', '"1"')
      .send({ levelCount: 1, level1ApproverPermission: 'organization.verify', ttlHours: 72, stepUpToken: await stepUp(sa) });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('ACC_APPROVAL_POLICY_INVALID');
  });

  test('BR-ACC-024: policy cũ sai quyền không cho ADMIN duyệt kể cả khi có step-up', async () => {
    const sa = await user('root@example.com', 'SUPER_ADMIN');
    const admin = await user('admin@example.com', 'ADMIN');
    const target = await user('target@example.com');
    const res = await request(t.app).post(`${API}/role-assignments`).set(bearer(sa.token))
      .send({ userId: target.id, role: 'ADMIN', scopeType: 'PLATFORM', reason: 'Bổ sung quản trị' }).expect(202);
    const id = res.body.approvalRequestId;
    await t.pool.query("UPDATE approval_steps SET approver_permission = 'organization.verify' WHERE request_id = $1", [id]);
    const result = await level(admin, id, 1, { decision: 'APPROVE', stepUpToken: await stepUp(admin) });
    expect(result.status).toBe(403);
    expect(result.body.code).toBe('ACC_APPROVAL_LEVEL_NOT_AUTHORIZED');
    expect((await t.pool.query('SELECT status FROM approval_requests WHERE id = $1', [id])).rows[0].status).toBe('PENDING');
  });

  test('BR-ACC-025: đếm lại assignment sau khi chờ giao dịch thu hồi commit', async () => {
    const target = await user('target@example.com', 'SUPER_ADMIN');
    const actor = await user('actor@example.com', 'SUPER_ADMIN');
    await user('third@example.com', 'SUPER_ADMIN');
    const writer = await t.pool.connect();
    const reader = await t.pool.connect();
    try {
      await writer.query('BEGIN');
      await reader.query('BEGIN');
      expect(await new PgUserRepository(writer).lockSuperAdmins()).toBe(3);
      await writer.query(
        `UPDATE role_assignments SET status = 'REVOKED', revoked_by = $2, revoked_at = now()
          WHERE user_id = $1 AND role_code = 'SUPER_ADMIN'`, [target.id, actor.id],
      );
      const count = new PgUserRepository(reader).lockSuperAdmins();
      // Chỉ commit khi reader đã lấy snapshot và đang chờ khóa của writer.
      const deadline = Date.now() + 1500;
      let blocked = false;
      do {
        const result = await writer.query(
          'SELECT EXISTS (SELECT FROM pg_stat_activity WHERE pg_backend_pid() = ANY(pg_blocking_pids(pid))) AS blocked',
        );
        blocked = result.rows[0].blocked;
        if (!blocked) await writer.query('SELECT pg_stat_clear_snapshot(), pg_sleep(0.01)');
      } while (!blocked && Date.now() < deadline);
      await writer.query('COMMIT');
      expect(await count).toBe(2);
      expect(blocked).toBe(true);
    } finally {
      writer.release(true);
      reader.release(true);
    }
  });

  test('BR-ACC-025: hai lệnh thu hồi SUPER_ADMIN duyệt đồng thời chỉ một lệnh thành công', async () => {
    const a = await user('root-a@example.com', 'SUPER_ADMIN');
    const b = await user('root-b@example.com', 'SUPER_ADMIN');
    const c = await user('root-c@example.com', 'SUPER_ADMIN');
    const saAssignment = async (u: OrgUser) =>
      (await t.pool.query(`SELECT id FROM role_assignments WHERE user_id = $1 AND role_code = 'SUPER_ADMIN'`, [u.id])).rows[0].id as string;
    const revoke = async (target: OrgUser) =>
      (
        await request(t.app)
          .delete(`${API}/role-assignments/${await saAssignment(target)}`)
          .set(bearer(a.token))
          .send({ reason: 'Rà soát quyền quản trị' })
          .expect(202)
      ).body.approvalRequestId as string;
    const revokeB = await revoke(b);
    const revokeC = await revoke(c);
    const [tokenB, tokenC] = [await stepUp(b), await stepUp(c)];

    const codes = (
      await Promise.all([
        level(c, revokeB, 1, { decision: 'APPROVE', stepUpToken: tokenC }),
        level(b, revokeC, 1, { decision: 'APPROVE', stepUpToken: tokenB }),
      ])
    ).map((r) => r.status);
    expect(codes.filter((s) => s === 200)).toHaveLength(1);
    const { rows } = await t.pool.query(`SELECT count(*)::int n FROM role_assignments WHERE role_code = 'SUPER_ADMIN' AND status = 'ACTIVE'`);
    expect(rows[0].n).toBe(2);
  });
});
