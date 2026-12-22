import type { Express } from 'express';
import type { Pool } from 'pg';
import request from 'supertest';
import { createApp } from '../../src/app';
import { createPlatformModule } from '../../src/modules/platform';
import { PgReadinessProbe } from '../../src/modules/platform/infrastructure/persistence/pg-readiness.probe';
import { createPool } from '../../src/shared/infrastructure/database/postgres';
import { setup } from '../helpers';

jest.setTimeout(30_000);

let pool: Pool;
let app: Express;

beforeAll(async () => {
  ({ pool, app } = await setup());
});
afterAll(() => pool.end());

const appWith = (probe: PgReadinessProbe, isDraining = () => false) =>
  createApp([createPlatformModule({ probe, isDraining }).router]);

describe('health (API-OPS-001/002, BR-OPS-008, BR-OPS-016)', () => {
  test('live 200 UP; ready 200 READY khi DB đã áp đủ migration', async () => {
    await request(app).get('/api/v1/health/live').expect(200, { status: 'UP' });
    await request(app).get('/api/v1/health/ready').expect(200, { status: 'READY' });
  });

  test('schema thấp hơn bản code cần → 503 OPS_DEPENDENCY_UNAVAILABLE, schema DOWN (TC-OPS-010)', async () => {
    const res = await request(appWith(new PgReadinessProbe(pool, '9999'))).get('/api/v1/health/ready').expect(503);
    expect(res.body.code).toBe('OPS_DEPENDENCY_UNAVAILABLE');
    expect(res.body.checks).toEqual([
      { name: 'database', status: 'UP' },
      { name: 'schema', status: 'DOWN' },
    ]);
  });

  test('DB không kết nối được: ready 503 database DOWN, không lộ hostname; live vẫn 200 (TC-OPS-021)', async () => {
    const deadPool = createPool('postgresql://nobody:x@127.0.0.1:1/none');
    try {
      const dead = appWith(new PgReadinessProbe(deadPool, '0001'));
      const res = await request(dead).get('/api/v1/health/ready').expect(503);
      expect(res.body.checks).toContainEqual({ name: 'database', status: 'DOWN' });
      expect(res.text).not.toContain('127.0.0.1');
      await request(dead).get('/api/v1/health/live').expect(200);
    } finally {
      await deadPool.end();
    }
  });

  test('đang tắt (SIGTERM) → ready 503 dù DB vẫn tốt', async () => {
    const res = await request(appWith(new PgReadinessProbe(pool, '0001'), () => true)).get('/api/v1/health/ready').expect(503);
    expect(res.body.checks).toEqual([{ name: 'shutdown', status: 'DOWN' }]);
  });
});

describe('request id (FEAT-OPS-008)', () => {
  test('nhận X-Request-Id hợp lệ, trả lại header và traceId trong problem+json', async () => {
    const res = await request(app).get('/api/v1/khong-co').set('X-Request-Id', 'req-123.abc').expect(404);
    expect(res.headers['x-request-id']).toBe('req-123.abc');
    expect(res.body.traceId).toBe('req-123.abc');
  });

  test('id lạ (quá dài, ký tự lạ) hoặc thiếu → server sinh UUID mới', async () => {
    const bad = await request(app).get('/api/v1/health/live').set('X-Request-Id', 'x'.repeat(129)).expect(200);
    const none = await request(app).get('/api/v1/health/live').expect(200);
    for (const res of [bad, none]) expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(bad.headers['x-request-id']).not.toBe(none.headers['x-request-id']);
  });
});
