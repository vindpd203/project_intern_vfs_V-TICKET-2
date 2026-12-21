// TASK-036a — requirePermission, deny-by-default, route ↔ OpenAPI (ADR-020 O2; NFR-022; MT-11 404/403).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Router, type Express } from 'express';
import type { Pool } from 'pg';
import request from 'supertest';
import type { createIdentityModule } from '../../src/modules/identity';
import { paramScope, PERMISSION, PUBLIC } from '../../src/shared/presentation/http/authorization';
import { type CapturingMailer, clearDatabase, setup } from '../helpers';

jest.setTimeout(30_000);

const API = '/api/v1';
const PASSWORD = 'mat-khau-dung-2026';
const ORG_A = '3f2a1c4e-8b7d-4a6e-9c10-5d4e3f2a1b0c';
const ORG_B = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

let ctx: { app: Express; pool: Pool; mailer: CapturingMailer; rateLimiter: { reset(): void } };

/** Router thử: một route nền tảng và một route theo tổ chức trong URL. */
const testRouter = ({ requirePermission }: ReturnType<typeof createIdentityModule>) =>
  Router()
    .get('/_test/protected', ...requirePermission('test.read', () => ({ type: 'PLATFORM' })), (_req, res) => {
      res.json({ ok: true });
    })
    .get(
      '/_test/orgs/:orgId',
      ...requirePermission('test.read', paramScope('ORGANIZATION', 'orgId')),
      (_req, res) => {
        res.json({ ok: true });
      },
    );

async function userWith(email: string, roles: { role: string; scopeType: string; scopeId?: string }[]) {
  await request(ctx.app)
    .post(`${API}/auth/register`)
    .send({ email, password: PASSWORD, fullName: 'Thử', acceptTerms: true })
    .expect(202);
  await request(ctx.app).post(`${API}/auth/verify-email`).send({ token: await ctx.mailer.lastToken(email) }).expect(200);
  for (const r of roles) {
    await ctx.pool.query(
      `INSERT INTO role_assignments (user_id, role_code, scope_type, scope_id)
       SELECT id, $2, $3, $4 FROM users WHERE email_normalized = $1`,
      [email, r.role, r.scopeType, r.scopeId ?? null],
    );
  }
  const res = await request(ctx.app).post(`${API}/auth/login`).send({ email, password: PASSWORD }).expect(200);
  return res.body.accessToken as string;
}

const get = (path: string, token?: string) => {
  const req = request(ctx.app).get(`${API}${path}`);
  return token ? req.set('Authorization', `Bearer ${token}`) : req;
};

interface RouteInfo {
  method: string;
  path: string;
  permission?: string;
  isPublic: boolean;
}

/** Phần nội bộ của router Express 5 mà test cần đọc. */
type Handle = ((...args: never[]) => unknown) & { [PERMISSION]?: string; [PUBLIC]?: boolean; stack?: Layer[] };
interface Layer {
  handle: Handle;
  slash: boolean;
  rawPath?: string;
  route?: { path: string; methods: Record<string, boolean>; stack: Layer[] };
}

/** Liệt kê mọi route đã đăng ký trong app (Express 5: `layer.rawPath` là đường dẫn mount). */
function listRoutes(app: Express): RouteInfo[] {
  const out: RouteInfo[] = [];
  const walk = (stack: Layer[], prefix: string) => {
    for (const layer of stack) {
      if (layer.route) {
        const handles = layer.route.stack.map((l) => l.handle);
        const permission = handles.find((h) => h[PERMISSION])?.[PERMISSION];
        const isPublic = handles.some((h) => h[PUBLIC]);
        for (const method of Object.keys(layer.route.methods)) {
          out.push({ method: method.toUpperCase(), path: prefix + layer.route.path, permission, isPublic });
        }
      } else if (layer.handle.stack) {
        walk(layer.handle.stack, prefix + (layer.slash ? '' : (layer.rawPath ?? '')));
      }
    }
  };
  walk((app as unknown as { router: { stack: Layer[] } }).router.stack, '');
  return out;
}

beforeAll(async () => {
  ctx = await setup((identity) => [testRouter(identity)]);
  await ctx.pool.query(
    `INSERT INTO permissions (code, perm_id, owning_module) VALUES ('test.read', 'PERM-TST-001', 'TST') ON CONFLICT DO NOTHING;
     INSERT INTO role_permissions (role_code, permission_code) VALUES ('ANALYST', 'test.read'), ('STAFF', 'test.read') ON CONFLICT DO NOTHING;`,
  );
});
beforeEach(async () => {
  await clearDatabase(ctx.pool);
  ctx.mailer.sent.length = 0;
  ctx.rateLimiter.reset();
});
afterAll(async () => {
  await ctx.pool.query(`DELETE FROM role_permissions WHERE permission_code = 'test.read'; DELETE FROM permissions WHERE code = 'test.read'`);
  await ctx.pool.end();
});

describe('requirePermission', () => {
  test('T1 không token: 401 problem+json', async () => {
    const res = await get('/_test/protected').expect(401);
    expect(res.headers['content-type']).toMatch(/application\/problem\+json/);
  });

  test('T2 token thiếu test.read, đối tượng trong scope: 403 GEN_FORBIDDEN', async () => {
    const token = await userWith('khach@example.com', []); // chỉ CUSTOMER (PLATFORM) sau xác thực email
    const res = await get('/_test/protected', token).expect(403);
    expect(res.body.code).toBe('GEN_FORBIDDEN');
  });

  test('T3 token đủ quyền: 200', async () => {
    const token = await userWith('phan-tich@example.com', [{ role: 'ANALYST', scopeType: 'PLATFORM' }]);
    await get('/_test/protected', token).expect(200);
  });

  test('T3b tổ chức khác (ngoài scope): 404 không lộ tồn tại; trong scope thiếu quyền: 403 (MT-11)', async () => {
    const analystA = await userWith('to-chuc-1@example.com', [{ role: 'ANALYST', scopeType: 'ORGANIZATION', scopeId: ORG_A }]);
    await get(`/_test/orgs/${ORG_A}`, analystA).expect(200);
    expect((await get(`/_test/orgs/${ORG_B}`, analystA).expect(404)).body.code).toBe('GEN_NOT_FOUND');
    await get('/_test/orgs/khong-phai-uuid', analystA).expect(404);

    const staffB = await userWith('nhan-vien-2@example.com', [{ role: 'VENUE_MANAGER', scopeType: 'ORGANIZATION', scopeId: ORG_B }]);
    expect((await get(`/_test/orgs/${ORG_B}`, staffB).expect(403)).body.code).toBe('GEN_FORBIDDEN');
  });

  test('T3c quyền Own áp cho mọi người đã đăng nhập, kể cả chưa xác thực email', async () => {
    const email = 'cho@example.com';
    await request(ctx.app).post(`${API}/auth/register`).send({ email, password: PASSWORD, fullName: 'Chờ', acceptTerms: true });
    const res = await request(ctx.app).post(`${API}/auth/login`).send({ email, password: PASSWORD }).expect(200);
    await get('/me', res.body.accessToken).expect(200);
  });
});

describe('GET /me/permissions (API-ACC-042, TASK-036b)', () => {
  test('TC-ACC-055 phản ánh scope: quyền Own và quyền STAFF tại suất P1', async () => {
    const P1 = '5b6c7d8e-9f01-4a23-8b45-6c7d8e9f0a1b';
    const token = await userWith('nhan-vien-p1@example.com', [{ role: 'STAFF', scopeType: 'PERFORMANCE', scopeId: P1 }]);

    const res = await get('/me/permissions', token).expect(200);

    expect(res.body.permissions).toEqual(
      expect.arrayContaining([
        { code: 'profile.read.own', scopeType: 'OWN', scopeId: null },
        { code: 'role_assignment.read', scopeType: 'OWN', scopeId: null },
        { code: 'test.read', scopeType: 'PERFORMANCE', scopeId: P1 },
      ]),
    );
    expect(res.body.permissions).not.toContainEqual(expect.objectContaining({ code: 'test.read', scopeType: 'PLATFORM' }));
    expect(Date.parse(res.body.computedAt)).not.toBeNaN();
  });

  test('assignment hết hạn hoặc đã thu hồi không còn trong danh sách', async () => {
    const token = await userWith('het-han@example.com', [{ role: 'ANALYST', scopeType: 'PLATFORM' }]);
    await ctx.pool.query(`UPDATE role_assignments SET status = 'REVOKED' WHERE role_code = 'ANALYST'`);

    const res = await get('/me/permissions', token).expect(200);
    expect(res.body.permissions.map((p: { code: string }) => p.code)).not.toContain('test.read');
  });
});

describe('Deny-by-default (NFR-022)', () => {
  test('T4 mọi route hoặc khai permission, hoặc đánh dấu public — không có route lọt', () => {
    const naked = listRoutes(ctx.app).filter((r) => !r.permission && !r.isPublic);
    expect(naked).toEqual([]);
  });

  test('T4c role ứng dụng chỉ đọc danh mục quyền, không tự cấp quyền được (review #8)', async () => {
    const client = await ctx.pool.connect();
    try {
      await client.query('SET ROLE vticket_app');
      await expect(
        client.query(`INSERT INTO role_permissions (role_code, permission_code) VALUES ('CUSTOMER', 'test.read')`),
      ).rejects.toMatchObject({ code: '42501' });
      await expect(client.query('SELECT 1 FROM permissions LIMIT 1')).resolves.toBeDefined();
    } finally {
      await client.query('RESET ROLE');
      client.release();
    }
  });

  test('T4b permission khai trên route đều có trong bảng permissions', async () => {
    const codes = [...new Set(listRoutes(ctx.app).flatMap((r) => (r.permission ? [r.permission] : [])))];
    const { rows } = await ctx.pool.query<{ code: string }>('SELECT code FROM permissions WHERE code = ANY($1)', [codes]);
    expect(rows.map((r) => r.code).sort()).toEqual(codes.sort());
  });

  test('T5 route đã đăng ký ↔ OpenAPI khớp hai chiều (trừ router thử)', () => {
    const spec = JSON.parse(readFileSync(join(__dirname, '../../../docs/10-api/openapi.json'), 'utf8'));
    const base: string = spec.servers[0].url;
    const documented = Object.entries(spec.paths as Record<string, object>).flatMap(([path, ops]) =>
      Object.keys(ops)
        .filter((m) => ['get', 'post', 'put', 'patch', 'delete'].includes(m))
        .map((m) => `${m.toUpperCase()} ${base}${path}`),
    );
    const registered = listRoutes(ctx.app)
      .filter((r) => !r.path.startsWith(`${API}/_test`))
      .map((r) => `${r.method} ${r.path.replace(/:(\w+)/g, '{$1}')}`);
    expect(registered.sort()).toEqual(documented.sort());
  });
});
