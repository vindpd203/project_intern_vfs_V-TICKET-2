import request from 'supertest';
import { API, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

jest.setTimeout(60_000);

const t = useIdentityApi();
const { bearer, user, activeOrg, join, stepUp, events } = orgFixtures(t);

const transfer = (actor: OrgUser, orgId: string, body: object) =>
  request(t.app).post(`${API}/organizations/${orgId}/ownership-transfers`).set(bearer(actor.token)).send(body);
const respond = (actor: OrgUser, id: string, decision: string) =>
  request(t.app).post(`${API}/ownership-transfers/${id}/respond`).set(bearer(actor.token)).send({ decision });
const orgRow = async (id: string) => (await t.pool.query('SELECT owner_user_id, needs_owner FROM organizations WHERE id = $1', [id])).rows[0];

async function setup() {
  const owner = await user('owner@example.com');
  const admin = await user('admin@example.com', 'ADMIN');
  const next = await user('next@example.com');
  const orgId = await activeOrg(owner, admin);
  await join(owner, orgId, next, 'ORGANIZER');
  return { owner, admin, next, orgId };
}

describe('chuyển quyền sở hữu tổ chức (FEAT-ACC-024)', () => {
  test('TC-ACC-091: owner + step-up → người nhận chấp nhận → đổi chủ, người cũ vẫn Organizer, event + audit', async () => {
    const { owner, next, orgId } = await setup();
    expect((await transfer(owner, orgId, { toUserId: next.id, stepUpToken: 'sai' }).expect(403)).body.code).toBe('ACC_STEP_UP_REQUIRED');
    const created = await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(201);
    expect(created.body).toMatchObject({ status: 'PENDING' });
    // Người khác không thấy yêu cầu này.
    await respond(owner, created.body.transferId, 'ACCEPT').expect(404);

    await respond(next, created.body.transferId, 'ACCEPT').expect(200, { status: 'ACCEPTED' });
    expect(await orgRow(orgId)).toEqual({ owner_user_id: next.id, needs_owner: false });
    expect(await events('identity.organization.ownership_transferred')).toEqual([
      { organizationId: orgId, transferId: created.body.transferId, fromUserId: owner.id, toUserId: next.id },
    ]);
    const roles = await t.pool.query(`SELECT 1 FROM role_assignments WHERE user_id = $1 AND role_code = 'ORGANIZER' AND status = 'ACTIVE'`, [owner.id]);
    expect(roles.rowCount).toBe(1);
    const audit = await t.pool.query(`SELECT action FROM audit_logs WHERE action LIKE 'organization.ownership_transfer.%' ORDER BY occurred_at`);
    expect(audit.rows.map((r) => r.action)).toEqual(['organization.ownership_transfer.create', 'organization.ownership_transfer.accept']);
    await respond(next, created.body.transferId, 'ACCEPT').expect(409);
  });

  test('TC-ACC-092: người nhận không phải Organizer 422; đã có PENDING 409; quá 72h 410; người nhận bị khóa → CANCELLED', async () => {
    const { owner, admin, next, orgId } = await setup();
    const staffish = await user('vm@example.com');
    await join(owner, orgId, staffish, 'VENUE_MANAGER');
    const bad = await transfer(owner, orgId, { toUserId: staffish.id, stepUpToken: await stepUp(owner) }).expect(422);
    expect(bad.body.code).toBe('ACC_TRANSFER_TARGET_INVALID');

    const first = await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(201);
    expect((await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(409)).body.code).toBe(
      'ACC_TRANSFER_PENDING_EXISTS',
    );

    await t.pool.query(`UPDATE organization_ownership_transfers SET expires_at = now() - interval '1 minute' WHERE id = $1`, [first.body.transferId]);
    expect((await respond(next, first.body.transferId, 'ACCEPT').expect(410)).body.code).toBe('ACC_REQUEST_EXPIRED');
    expect((await t.pool.query('SELECT status FROM organization_ownership_transfers WHERE id = $1', [first.body.transferId])).rows[0].status).toBe('EXPIRED');

    const second = await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(201);
    await request(t.app)
      .post(`${API}/admin/users/${next.id}/lock`)
      .set(bearer(admin.token))
      .send({ reasonCode: 'SECURITY', reason: 'Nghi bị chiếm tài khoản' })
      .expect(200);
    expect((await t.pool.query('SELECT status FROM organization_ownership_transfers WHERE id = $1', [second.body.transferId])).rows[0].status).toBe('CANCELLED');
  });

  test('chủ sở hữu hủy được yêu cầu đang chờ; người nhận từ chối → DECLINED', async () => {
    const { owner, next, orgId } = await setup();
    const a = await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(201);
    await request(t.app)
      .post(`${API}/organizations/${orgId}/ownership-transfers/${a.body.transferId}/cancel`)
      .set(bearer(owner.token))
      .expect(200, { status: 'CANCELLED' });
    const b = await transfer(owner, orgId, { toUserId: next.id, stepUpToken: await stepUp(owner) }).expect(201);
    await respond(next, b.body.transferId, 'DECLINE').expect(200, { status: 'DECLINED' });
    expect((await orgRow(orgId)).owner_user_id).toBe(owner.id);
  });

  test('khóa chủ sở hữu → tổ chức needs_owner (BR-ACC-046)', async () => {
    const { owner, admin, orgId } = await setup();
    await request(t.app)
      .post(`${API}/admin/users/${owner.id}/lock`)
      .set(bearer(admin.token))
      .send({ reasonCode: 'SECURITY', reason: 'Nghi bị chiếm tài khoản' })
      .expect(200);
    expect((await orgRow(orgId)).needs_owner).toBe(true);
  });

  test('tạm ngưng / kích hoạt lại thành viên phát identity.member.* (BR-ACC-047)', async () => {
    const { owner, next, orgId } = await setup();
    const patch = (status: string) =>
      request(t.app)
        .patch(`${API}/organizations/${orgId}/members/${next.id}`)
        .set(bearer(owner.token))
        .send({ status, reason: 'Nghỉ phép dài ngày' });
    await patch('SUSPENDED').expect(200);
    await patch('ACTIVE').expect(200);
    expect(await events('identity.member.suspended')).toEqual([{ organizationId: orgId, userId: next.id, reason: 'Nghỉ phép dài ngày' }]);
    expect(await events('identity.member.reactivated')).toHaveLength(1);
  });
});
