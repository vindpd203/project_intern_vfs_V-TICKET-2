import request from 'supertest';
import { API, useIdentityApi } from './http';
import { orgFixtures } from './org-fixtures';

jest.setTimeout(60_000);

const t = useIdentityApi();
const { bearer, user, activeOrg, join } = orgFixtures(t);

const range = () => {
  const to = new Date(Date.now() + 60_000);
  return { from: new Date(to.getTime() - 30 * 86_400_000).toISOString(), to: to.toISOString() };
};

describe('lịch sử thay đổi quyền (FEAT-ACC-026)', () => {
  test('TC-ACC-094: gán → thu hồi → gán lại hiện đủ, đúng thứ tự; Organizer chỉ xem tổ chức mình; Admin xem được audit', async () => {
    const owner = await user('owner@example.com');
    const admin = await user('admin@example.com', 'ADMIN');
    const vm = await user('vm@example.com');
    const outsider = await user('khac@example.com');
    const orgId = await activeOrg(owner, admin);
    await join(owner, orgId, vm, 'VENUE_MANAGER');
    await request(t.app).delete(`${API}/organizations/${orgId}/members/${vm.id}`).set(bearer(owner.token)).expect(204);
    t.mailer.sent.length = 0;
    await join(owner, orgId, vm, 'VENUE_MANAGER');

    const q = new URLSearchParams({ ...range(), organizationId: orgId, userId: vm.id });
    const res = await request(t.app).get(`${API}/permission-history?${q}`).set(bearer(owner.token)).expect(200);
    expect(res.body.items.map((i: { changeType: string }) => i.changeType)).toEqual(['ASSIGNED', 'REVOKED', 'ASSIGNED']);
    expect(res.body.items[1]).toMatchObject({ role: 'VENUE_MANAGER', actorId: owner.id, reason: 'MEMBER_REMOVED', scopeId: orgId });

    await request(t.app).get(`${API}/permission-history?${q}`).set(bearer(outsider.token)).expect(404);
    await request(t.app).get(`${API}/permission-history?${new URLSearchParams(range())}`).set(bearer(owner.token)).expect(404);
    const all = await request(t.app).get(`${API}/permission-history?${new URLSearchParams(range())}`).set(bearer(admin.token)).expect(200);
    expect(all.body.items.length).toBeGreaterThanOrEqual(4);
    expect((await t.pool.query(`SELECT 1 FROM audit_logs WHERE action = 'permission_history.read'`)).rowCount).toBe(1);

    const tooWide = new URLSearchParams({ from: '2025-01-01T00:00:00Z', to: '2026-12-01T00:00:00Z' });
    expect((await request(t.app).get(`${API}/permission-history?${tooWide}`).set(bearer(admin.token)).expect(422)).body.code).toBe('ACC_RANGE_TOO_LARGE');
  });

  test('TC-ACC-094 (DB): role ứng dụng không sửa scope/role, không xóa assignment; vẫn thu hồi được', async () => {
    const u = await user('khach@example.com');
    const client = await t.pool.connect();
    try {
      await client.query('SET ROLE vticket_app');
      await expect(client.query(`UPDATE role_assignments SET role_code = 'ADMIN' WHERE user_id = $1`, [u.id])).rejects.toMatchObject({ code: '42501' });
      await expect(client.query('DELETE FROM role_assignments WHERE user_id = $1', [u.id])).rejects.toMatchObject({ code: '42501' });
      await expect(client.query('DELETE FROM role_permission_changes')).rejects.toMatchObject({ code: '42501' });
      const ok = await client.query(`UPDATE role_assignments SET status = 'REVOKED', revoked_at = now(), revoke_reason = 'thử' WHERE user_id = $1`, [u.id]);
      expect(ok.rowCount).toBe(1);
    } finally {
      await client.query('RESET ROLE');
      client.release();
    }
  });
});
