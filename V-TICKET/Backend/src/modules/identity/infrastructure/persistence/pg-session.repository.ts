import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { ClientInfo, RefreshRecord, SessionRepository, SessionView, LoginMethod } from '../../application/ports';
import { ipPrefix } from './sql';

/** sessions + refresh_tokens (BR-ACC-008, 009, 015). */
export class PgSessionRepository implements SessionRepository {
  constructor(private readonly db: Queryable) {}

  async create(
    userId: string,
    client: ClientInfo,
    absoluteSeconds: number,
    opts: { method?: LoginMethod; deviceId?: string | null; riskLevel?: string } = {},
  ): Promise<string> {
    const row = await queryOne<{ id: string }>(
      this.db,
      `INSERT INTO sessions (user_id, ip_prefix, user_agent, absolute_expires_at, auth_method, device_id, risk_level)
       VALUES ($1, ${ipPrefix('$2')}, $3, now() + ${seconds('$4')}, $5, $6, $7) RETURNING id`,
      [
        userId,
        client.ip ?? null,
        client.userAgent ?? null,
        absoluteSeconds,
        opts.method ?? 'PASSWORD',
        opts.deviceId ?? null,
        opts.riskLevel ?? 'LOW',
      ],
    );
    return row!.id;
  }

  /** Hạn refresh trượt theo ttl nhưng không vượt hạn tuyệt đối của phiên. */
  async addRefreshToken(id: string, sessionId: string, familyId: string, hash: Buffer, ttlSeconds: number): Promise<void> {
    await this.db.query(
      `INSERT INTO refresh_tokens (id, session_id, family_id, token_hash, expires_at)
       SELECT $1, s.id, $3, $4, LEAST(now() + ${seconds('$5')}, s.absolute_expires_at) FROM sessions s WHERE s.id = $2`,
      [id, sessionId, familyId, hash, ttlSeconds],
    );
  }

  findRefreshForUpdate(hash: Buffer, graceSeconds: number): Promise<RefreshRecord | null> {
    return queryOne<RefreshRecord>(
      this.db,
      `SELECT rt.id, rt.session_id AS "sessionId", rt.family_id AS "familyId", rt.status,
              COALESCE(rt.rotated_at > now() - ${seconds('$2')}, false) AS "inGrace",
              (rt.expires_at > now() AND s.status = 'ACTIVE' AND s.absolute_expires_at > now()) AS usable,
              s.user_id AS "userId", u.status AS "userStatus", c.credential_version AS ver
         FROM refresh_tokens rt
         JOIN sessions s ON s.id = rt.session_id
         JOIN users u ON u.id = s.user_id
         JOIN user_credentials c ON c.user_id = u.id
        WHERE rt.token_hash = $1
          FOR UPDATE OF rt`,
      [hash, graceSeconds],
    );
  }

  /** Token cũ → ROTATED trước (partial UNIQUE chỉ cho 1 token ACTIVE mỗi family), rồi chèn token mới. */
  async rotateRefreshToken(old: RefreshRecord, newId: string, newHash: Buffer, ttlSeconds: number): Promise<void> {
    await this.db.query(
      `UPDATE refresh_tokens SET status = 'ROTATED', rotated_at = now(), replaced_by_id = $2 WHERE id = $1`,
      [old.id, newId],
    );
    await this.addRefreshToken(newId, old.sessionId, old.familyId, newHash, ttlSeconds);
    await this.db.query('UPDATE sessions SET last_used_at = now() WHERE id = $1', [old.sessionId]);
  }

  async listActive(userId: string): Promise<SessionView[]> {
    const { rows } = await this.db.query<SessionView>(
      `SELECT s.id, coalesce(d.name, s.user_agent) AS "deviceName", s.ip_prefix::text AS "ipPrefix",
              s.created_at AS "createdAt", s.last_used_at AS "lastUsedAt"
         FROM sessions s LEFT JOIN devices d ON d.id = s.device_id
        WHERE s.user_id = $1 AND s.status = 'ACTIVE' AND s.absolute_expires_at > now()
        ORDER BY s.last_used_at DESC`,
      [userId],
    );
    return rows;
  }

  async deviceOf(sessionId: string): Promise<string | null> {
    const row = await queryOne<{ id: string | null }>(this.db, 'SELECT device_id AS id FROM sessions WHERE id = $1', [sessionId]);
    return row?.id ?? null;
  }

  revokeByDevice(deviceId: string, reason: string): Promise<number> {
    return this.revokeWhere('device_id = $2', [deviceId], reason);
  }

  revoke(sessionId: string, reason: string, userId?: string): Promise<number> {
    return this.revokeWhere('id = $2 AND ($3::uuid IS NULL OR user_id = $3)', [sessionId, userId ?? null], reason);
  }

  async revokeByRefreshHash(hash: Buffer, reason: string): Promise<string | null> {
    const owner = await queryOne<{ user_id: string }>(
      this.db,
      'SELECT s.user_id FROM refresh_tokens r JOIN sessions s ON s.id = r.session_id WHERE r.token_hash = $1',
      [hash],
    );
    if (!owner) return null;
    const n = await this.revokeWhere('id = (SELECT session_id FROM refresh_tokens WHERE token_hash = $2)', [hash], reason);
    return n ? owner.user_id : null;
  }

  revokeAllOfUser(userId: string, reason: string, exceptSessionId?: string): Promise<number> {
    return this.revokeWhere('user_id = $2 AND id IS DISTINCT FROM $3::uuid', [userId, exceptSessionId ?? null], reason);
  }

  async sessionLimit(userId: string, fallbackMax: number) {
    await this.db.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [userId]);
    const row = await queryOne<{ max: number; denyNew: boolean; active: number }>(
      this.db,
      `SELECT coalesce(min(r.max_active_sessions), $2)::int AS max, coalesce(bool_or(r.session_limit_action = 'DENY_NEW'), false) AS "denyNew",
              (SELECT count(*)::int FROM sessions WHERE user_id = $1 AND status = 'ACTIVE' AND absolute_expires_at > now()) AS active
         FROM role_assignments a JOIN roles r ON r.code = a.role_code
        WHERE a.user_id = $1 AND a.status = 'ACTIVE' AND (a.expires_at IS NULL OR a.expires_at > now())`,
      [userId, fallbackMax],
    );
    return row!;
  }

  /** Giữ `max` phiên dùng gần nhất, thu hồi phần còn lại. */
  revokeOverLimit(userId: string, max: number): Promise<number> {
    return this.revokeWhere(
      `id IN (SELECT id FROM sessions WHERE user_id = $2 AND status = 'ACTIVE'
               ORDER BY last_used_at DESC, created_at DESC OFFSET $3)`,
      [userId, max],
      'SESSION_LIMIT',
    );
  }

  /** Thu hồi phiên ACTIVE khớp điều kiện cùng mọi refresh token ACTIVE của chúng. `condition` chỉ là hằng trong file này. */
  private async revokeWhere(condition: string, params: unknown[], reason: string): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `WITH s AS (
         UPDATE sessions SET status = 'REVOKED', revoked_at = now(), revoked_reason = $1
          WHERE status = 'ACTIVE' AND (${condition}) RETURNING id),
       t AS (
         UPDATE refresh_tokens SET status = 'REVOKED'
          WHERE status = 'ACTIVE' AND session_id IN (SELECT id FROM s))
       SELECT count(*)::int AS n FROM s`,
      [reason, ...params],
    );
    return row!.n;
  }
}
