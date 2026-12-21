// TASK-034 — AuditService có correlation_id (AC-OPS-008, BR-OPS-015, INV-013, TC-OPS-019 phần audit, CORR-ID-01).
import express from 'express';
import request from 'supertest';
import type { Pool } from 'pg';
import { PgAuditService } from '../../src/shared/infrastructure/audit/pg-audit.service';
import { migrate } from '../../src/shared/infrastructure/database/migrations';
import { createPool, withTransaction } from '../../src/shared/infrastructure/database/postgres';
import { requestId } from '../../src/shared/presentation/http/request-id';
import { testDatabaseUrl } from '../helpers';

jest.setTimeout(30_000);

const REQUEST_UUID = '0b6f2a3e-5c1d-4e8a-9f70-3d2c1b0a9e81';
const ACTOR_ID = '7d1c9a52-0e4b-4f3a-8b6d-2a9e5f1c3b70';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let pool: Pool;
const audit = new PgAuditService();

const entry = () => ({
  actor: { type: 'USER' as const, userId: ACTOR_ID, role: 'CUSTOMER' },
  action: 'account.profile.update',
  module: 'ACC',
  resourceType: 'user',
  resourceId: ACTOR_ID,
  metadata: { field: 'fullName', password: 'khong-duoc-luu' },
});

/** App tối thiểu: middleware request id thật + một route ghi audit. */
const app = () =>
  express()
    .use(requestId)
    .post('/audit', async (_req, res) => {
      await audit.record(pool, entry());
      res.status(204).end();
    });

const auditRows = () => pool.query('SELECT * FROM audit_logs').then((r) => r.rows);

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await migrate(pool);
});
beforeEach(() => pool.query('TRUNCATE audit_logs'));
afterAll(() => pool.end());

describe('AuditService', () => {
  test('T1 trong ngữ cảnh request: correlation_id là UUID của X-Request-Id', async () => {
    await request(app()).post('/audit').set('X-Request-Id', REQUEST_UUID).expect(204);

    const rows = await auditRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      correlation_id: REQUEST_UUID,
      trace_id: REQUEST_UUID,
      actor_type: 'USER',
      actor_user_id: ACTOR_ID,
      actor_role: 'CUSTOMER',
      action: 'account.profile.update',
      module: 'ACC',
      resource_type: 'user',
      resource_id: ACTOR_ID,
      result: 'SUCCESS',
    });
    expect(rows[0].metadata).toEqual({ field: 'fullName', password: '***' });
  });

  test('T1b giá trị Date trong before/after giữ dạng ISO, không thành {} (review #5)', async () => {
    const at = new Date('2026-12-21T01:02:03.000Z');
    await audit.record(pool, { ...entry(), before: { updatedAt: at }, after: { updatedAt: at, token: 'x' } });

    const [row] = await auditRows();
    expect(row.before_state).toEqual({ updatedAt: '2026-12-21T01:02:03.000Z' });
    expect(row.after_state).toEqual({ updatedAt: '2026-12-21T01:02:03.000Z', token: '***' });
  });

  test('T2 ngoài ngữ cảnh request: correlation_id vẫn là UUID mới', async () => {
    await audit.record(pool, { ...entry(), actor: { type: 'JOB' } });

    const [row] = await auditRows();
    expect(row.correlation_id).toMatch(UUID);
    expect(row.actor_user_id).toBeNull();
  });

  test('T3 audit cùng transaction với nghiệp vụ: rollback thì không còn dòng audit', async () => {
    await expect(
      withTransaction(pool, async (client) => {
        await audit.record(client, entry());
        throw new Error('nghiệp vụ lỗi');
      }),
    ).rejects.toThrow('nghiệp vụ lỗi');

    expect(await auditRows()).toHaveLength(0);
  });

  test('T4 CORR-ID-01: X-Request-Id không phải UUID thì correlation_id là UUID mới, id gốc ở trace_id', async () => {
    const res = await request(app()).post('/audit').set('X-Request-Id', 'req-test-001').expect(204);

    const [row] = await auditRows();
    expect(res.headers['x-request-id']).toBe('req-test-001');
    expect(row.correlation_id).toMatch(UUID);
    expect(row.trace_id).toBe('req-test-001');
  });
});
