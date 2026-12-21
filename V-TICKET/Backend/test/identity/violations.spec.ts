import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { identityConsumers } from '../../src/modules/identity';
import { PgEventPublisher } from '../../src/shared/infrastructure/events/pg-event-publisher';
import { OutboxRelay } from '../../src/shared/infrastructure/events/outbox-relay';
import { API, useIdentityApi } from './http';
import { orgFixtures, type OrgUser } from './org-fixtures';

jest.setTimeout(60_000);

const t = useIdentityApi();
const { bearer, user, events } = orgFixtures(t);

const report = (actor: OrgUser, body: object) => request(t.app).post(`${API}/violations`).set(bearer(actor.token)).send(body);
const resolve = (actor: OrgUser, id: string, body: object) =>
  request(t.app).post(`${API}/admin/violations/${id}/resolve`).set(bearer(actor.token)).send(body);
const desc = 'Mua 40 vé trong 3 giây từ nhiều thẻ khác nhau';

describe('tài khoản vi phạm (FEAT-ACC-027)', () => {
  test('báo cáo tay: tạo 201, cùng loại còn OPEN thì gộp 200; danh sách che email và được audit', async () => {
    const op = await user('op@example.com', 'OPERATOR');
    const admin = await user('admin@example.com', 'ADMIN');
    const target = await user('khach@example.com');
    const first = await report(op, { userId: target.id, category: 'SCALPING', description: desc, evidenceRefs: ['order:abc'] }).expect(201);
    const again = await report(op, { userId: target.id, category: 'SCALPING', description: desc, evidenceRefs: ['order:def'] }).expect(200);
    expect(again.body.violationId).toBe(first.body.violationId);
    await report(op, { userId: randomUUID(), category: 'BOT', description: desc }).expect(404);
    await report(target, { userId: op.id, category: 'BOT', description: desc }).expect(403);

    const list = await request(t.app).get(`${API}/admin/violations?status=OPEN`).set(bearer(admin.token)).expect(200);
    expect(list.body.items).toMatchObject([{ id: first.body.violationId, userEmailMasked: 'k***@example.com', signalCount: 2 }]);
    expect(list.body.items[0].evidenceRefs.sort()).toEqual(['order:abc', 'order:def']);
    expect(JSON.stringify(list.body)).not.toContain('khach@example.com');
    expect((await t.pool.query(`SELECT 1 FROM audit_logs WHERE action = 'violation.list'`)).rowCount).toBe(1);

    // Người bị báo cáo không thấy hồ sơ vi phạm (người báo cáo, lý do) trong lịch sử hoạt động của mình.
    const activity = await request(t.app).get(`${API}/me/activity?limit=50`).set(bearer(target.token)).expect(200);
    expect(activity.body.items.filter((i: { action: string }) => i.action.startsWith('violation.'))).toEqual([]);
  });

  test('TC-ACC-096: người báo cáo không tự xử lý; LOCK khóa user + identity.user.locked; Admin không LOCK được Admin', async () => {
    const x = await user('adminx@example.com', 'ADMIN');
    const y = await user('adminy@example.com', 'ADMIN');
    const z = await user('adminz@example.com', 'ADMIN');
    const u = await user('khach@example.com');
    const vu = (await report(x, { userId: u.id, category: 'BOT', description: desc }).expect(201)).body.violationId;
    const vz = (await report(x, { userId: z.id, category: 'FRAUD', description: desc }).expect(201)).body.violationId;

    expect((await resolve(x, vu, { action: 'LOCK', reason: 'Bot mua vé hàng loạt' }).expect(403)).body.code).toBe('ACC_SELF_ACTION_FORBIDDEN');
    const ok = await resolve(y, vu, { action: 'LOCK', reason: 'Bot mua vé hàng loạt' }).expect(200);
    expect(ok.body).toEqual({ status: 'ACTIONED', actionTaken: 'LOCK' });
    const locked = (await t.pool.query('SELECT status, lock_reason_code FROM users WHERE id = $1', [u.id])).rows[0];
    expect(locked).toEqual({ status: 'LOCKED', lock_reason_code: 'BOT' });
    expect(await events('identity.user.locked')).toEqual([{ userId: u.id, reasonCode: 'BOT', lockedBy: y.id }]);
    expect(await events('identity.violation.resolved')).toEqual([{ violationId: vu, userId: u.id, category: 'BOT', action: 'LOCK' }]);
    expect((await resolve(y, vu, { action: 'DISMISS', reason: 'Bấm nhầm lần hai' }).expect(409)).body.code).toBe('ACC_VIOLATION_ALREADY_RESOLVED');

    expect((await resolve(y, vz, { action: 'LOCK', reason: 'Gian lận thanh toán' }).expect(403)).body.code).toBe('ACC_INSUFFICIENT_AUTHORITY');
    // Khóa thất bại thì vi phạm vẫn OPEN (cùng transaction).
    expect((await t.pool.query('SELECT status FROM account_violations WHERE id = $1', [vz])).rows[0].status).toBe('OPEN');
  });

  test('TC-ACC-095: tín hiệu FAE trùng eventId chỉ ghi một lần; khác eventId cùng nguồn gộp; AIM tách riêng; không tự khóa', async () => {
    const u = await user('khach@example.com');
    const publisher = new PgEventPublisher();
    const relay = new OutboxRelay(t.pool, identityConsumers(t.identity.useCases));
    const signal = (eventType: string, payload: Record<string, unknown>) =>
      publisher.publish(t.pool, { eventType, aggregateType: 'signal', aggregateId: randomUUID(), aggregateVersion: 1, actor: { type: 'SYSTEM' }, payload });

    const fae = { assessmentId: randomUUID(), userId: u.id, eventId: randomUUID(), score: 91, level: 'HIGH', topReasons: ['VELOCITY'] };
    const first = await signal('access.risk.flagged', fae);
    await relay.relayOnce();
    await t.pool.query('UPDATE outbox_messages SET published_at = NULL WHERE event_id = $1', [first]); // giao lại cùng eventId
    await relay.relayOnce();
    await signal('access.risk.flagged', { ...fae, assessmentId: randomUUID() });
    await signal('ml.anomaly.detected', { alertId: randomUUID(), anomalyType: 'BURST', severity: 'medium', subjectType: 'USER', subjectUserId: u.id });
    await signal('ml.anomaly.detected', { alertId: randomUUID(), anomalyType: 'BURST', severity: 'high', subjectType: 'EVENT' });
    await relay.relayOnce();

    const { rows } = await t.pool.query('SELECT source, signal_count, severity, status FROM account_violations ORDER BY source');
    expect(rows).toEqual([
      { source: 'AIM_ANOMALY', signal_count: 1, severity: 'MEDIUM', status: 'OPEN' },
      { source: 'FAE_RISK', signal_count: 2, severity: 'HIGH', status: 'OPEN' },
    ]);
    expect((await t.pool.query('SELECT status FROM users WHERE id = $1', [u.id])).rows[0].status).toBe('ACTIVE');
  });
});
