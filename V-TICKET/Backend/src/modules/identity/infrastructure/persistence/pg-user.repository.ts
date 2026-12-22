import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { Scope } from '../../../../shared/application/authorization';
import type { AuthState, ClientInfo, Cursored, LoginAccount, LoginRecord, UserRepository, UserSearch, UserSearchRow } from '../../application/ports';
import type { LoginRisk } from '../../domain/login-risk';
import type { LockReasonCode, User, UserStatus } from '../../domain/user';
import { cursorAt, ipPrefix, USER_COLUMNS } from './sql';

const LOGIN_ACCOUNT = `SELECT u.id, u.status, c.password_hash AS "passwordHash", u.must_reset_password AS "mustResetPassword",
         GREATEST(0, ceil(extract(epoch FROM u.locked_until - now())))::int AS "lockSeconds"
    FROM users u JOIN user_credentials c ON c.user_id = u.id`;

/** users, user_credentials, role_assignments, login_history. */
export class PgUserRepository implements UserRepository {
  constructor(private readonly db: Queryable) {}

  async search(f: UserSearch) {
    // shortcut: lastLogin lọc "có đăng nhập thành công trong khoảng", chưa có cột last_login_at; tên dùng ILIKE (chưa index trigram).
    const { rows } = await this.db.query<Cursored<UserSearchRow>>(
      `SELECT u.id, u.email_normalized AS email, u.full_name AS "fullName", u.status, u.created_at AS "createdAt", ${cursorAt('u.created_at')},
              COALESCE((SELECT array_agg(DISTINCT r.role_code ORDER BY r.role_code) FROM role_assignments r
                         WHERE r.user_id = u.id AND r.status = 'ACTIVE'), '{}') AS roles
         FROM users u
        WHERE u.status <> 'DELETED'
          AND ($1::text IS NULL OR u.email_normalized = $1) AND ($2::text IS NULL OR u.phone_normalized = $2)
          AND ($3::text IS NULL OR u.full_name ILIKE '%' || $3 || '%') AND ($4::text IS NULL OR u.status = $4)
          AND ($5::text IS NULL OR EXISTS (SELECT 1 FROM role_assignments r WHERE r.user_id = u.id AND r.status = 'ACTIVE' AND r.role_code = $5))
          AND ($6::uuid IS NULL OR EXISTS (SELECT 1 FROM organization_members m WHERE m.user_id = u.id AND m.organization_id = $6
                                             AND m.status IN ('ACTIVE', 'SUSPENDED')))
          AND ($7::bool IS NULL OR (u.email_verified_at IS NOT NULL) = $7) AND ($8::bool IS NULL OR (u.phone_verified_at IS NOT NULL) = $8)
          AND ($9::bool IS NULL OR EXISTS (SELECT 1 FROM account_violations v WHERE v.user_id = u.id AND v.status = 'OPEN') = $9)
          AND ($10::timestamptz IS NULL OR u.created_at >= $10) AND ($11::timestamptz IS NULL OR u.created_at < $11)
          AND (($12::timestamptz IS NULL AND $13::timestamptz IS NULL)
               OR EXISTS (SELECT 1 FROM login_history l WHERE l.user_id = u.id AND l.result = 'SUCCESS'
                            AND ($12::timestamptz IS NULL OR l.occurred_at >= $12) AND ($13::timestamptz IS NULL OR l.occurred_at < $13)))
          AND ($14::timestamptz IS NULL OR (u.created_at, u.id) < ($14, $15::uuid))
        ORDER BY u.created_at DESC, u.id DESC LIMIT $16`,
      [
        f.email ?? null,
        f.phone ?? null,
        f.name?.replace(/[\\%_]/g, '\\$&') ?? null,
        f.status ?? null,
        f.role ?? null,
        f.organizationId ?? null,
        f.emailVerified ?? null,
        f.phoneVerified ?? null,
        f.hasOpenViolation ?? null,
        f.createdFrom ?? null,
        f.createdTo ?? null,
        f.lastLoginFrom ?? null,
        f.lastLoginTo ?? null,
        f.after?.at ?? null,
        f.after?.id ?? null,
        f.limit + 1,
      ],
    );
    return rows;
  }

  async setMustResetPassword(userId: string) {
    await this.db.query('UPDATE users SET must_reset_password = true, updated_at = now() WHERE id = $1', [userId]);
  }

  async createUser(email: string, fullName: string, passwordHash: string, phone: string | null = null): Promise<string | null> {
    const row = await queryOne<{ id: string }>(
      this.db,
      `WITH u AS (
         INSERT INTO users (email_normalized, full_name, phone_normalized) VALUES ($1, $2, $4)
         ON CONFLICT (email_normalized) DO NOTHING RETURNING id),
       c AS (INSERT INTO user_credentials (user_id, password_hash) SELECT id, $3 FROM u)
       SELECT id FROM u`,
      [email, fullName, passwordHash, phone],
    );
    return row?.id ?? null;
  }

  async updateProfile(userId: string, p: { fullName?: string; phone?: string; locale?: string }, expectedVersion: number) {
    const { rowCount } = await this.db.query(
      `UPDATE users SET full_name = coalesce($2, full_name), locale = coalesce($4, locale),
              phone_verified_at = CASE WHEN $3::text IS DISTINCT FROM phone_normalized AND $3::text IS NOT NULL THEN NULL ELSE phone_verified_at END,
              phone_normalized = coalesce($3, phone_normalized), version = version + 1, updated_at = now()
        WHERE id = $1 AND version = $5`,
      [userId, p.fullName ?? null, p.phone ?? null, p.locale ?? null, expectedVersion],
    );
    return rowCount === 1;
  }

  async setPendingEmail(userId: string, email: string) {
    await this.db.query('UPDATE users SET pending_email = $2, updated_at = now() WHERE id = $1', [userId, email]);
  }

  async confirmEmailChange(userId: string) {
    const row = await queryOne<{ email: string | null; version: number; taken: boolean }>(
      this.db,
      `SELECT u.pending_email AS email, u.version,
              EXISTS (SELECT 1 FROM users o WHERE o.email_normalized = u.pending_email) AS taken
         FROM users u WHERE u.id = $1 FOR UPDATE`,
      [userId],
    );
    if (!row?.email) return null;
    if (row.taken) return 'TAKEN' as const;
    return queryOne<{ email: string; version: number }>(
      this.db,
      `UPDATE users SET email_normalized = pending_email, pending_email = NULL, version = version + 1, updated_at = now()
        WHERE id = $1 RETURNING email_normalized AS email, version`,
      [userId],
    );
  }

  getUser(id: string): Promise<User | null> {
    return queryOne<User>(this.db, `SELECT ${USER_COLUMNS} FROM users u WHERE u.id = $1`, [id]);
  }

  getUserByEmail(email: string): Promise<User | null> {
    return queryOne<User>(this.db, `SELECT ${USER_COLUMNS} FROM users u WHERE u.email_normalized = $1`, [email]);
  }

  getLoginAccount(email: string): Promise<LoginAccount | null> {
    return queryOne<LoginAccount>(this.db, `${LOGIN_ACCOUNT} WHERE u.email_normalized = $1`, [email]);
  }

  getLoginAccountByPhone(phone: string): Promise<LoginAccount | null> {
    return queryOne<LoginAccount>(
      this.db,
      `${LOGIN_ACCOUNT} WHERE u.phone_normalized = $1 AND u.phone_verified_at IS NOT NULL`,
      [phone],
    );
  }

  async setVerifiedPhone(userId: string, phone: string): Promise<string | null> {
    const lost = await queryOne<{ email: string }>(
      this.db,
      `UPDATE users SET phone_verified_at = NULL, version = version + 1, updated_at = now()
        WHERE phone_normalized = $2 AND phone_verified_at IS NOT NULL AND id <> $1
        RETURNING email_normalized AS email`,
      [userId, phone],
    );
    await this.db.query(
      `UPDATE users SET phone_normalized = $2, phone_verified_at = now(), version = version + 1, updated_at = now()
        WHERE id = $1`,
      [userId, phone],
    );
    return lost?.email ?? null;
  }

  getAuthState(userId: string, sessionId: string): Promise<AuthState | null> {
    return queryOne<AuthState>(
      this.db,
      `SELECT ${USER_COLUMNS}, c.credential_version AS ver,
              (s.status = 'ACTIVE' AND s.absolute_expires_at > now()) AS "sessionActive"
         FROM users u
         JOIN user_credentials c ON c.user_id = u.id
         LEFT JOIN sessions s ON s.id = $2 AND s.user_id = u.id
        WHERE u.id = $1`,
      [userId, sessionId],
    );
  }

  getLoginAccountById(userId: string): Promise<LoginAccount | null> {
    return queryOne<LoginAccount>(this.db, `${LOGIN_ACCOUNT} WHERE u.id = $1`, [userId]);
  }

  async setPassword(userId: string, passwordHash: string): Promise<void> {
    await this.db.query(
      `UPDATE user_credentials
          SET password_hash = $2, password_changed_at = now(), credential_version = credential_version + 1
        WHERE user_id = $1`,
      [userId, passwordHash],
    );
  }

  /** Sau khi đặt lại mật khẩu (BR-ACC-010). */
  async clearLock(userId: string): Promise<void> {
    await this.db.query(
      `UPDATE users SET locked_until = NULL, failed_login_count = 0, must_reset_password = false, updated_at = now()
        WHERE id = $1`,
      [userId],
    );
  }

  async activate(userId: string): Promise<{ status: UserStatus; changed: boolean; version: number }> {
    const updated = await queryOne<{ version: number }>(
      this.db,
      `UPDATE users SET status = 'ACTIVE', email_verified_at = now(), version = version + 1, updated_at = now()
        WHERE id = $1 AND status = 'PENDING_VERIFICATION' RETURNING version`,
      [userId],
    );
    if (updated) {
      await this.db.query(
        `INSERT INTO role_assignments (user_id, role_code, scope_type) VALUES ($1, 'CUSTOMER', 'PLATFORM')
         ON CONFLICT DO NOTHING`,
        [userId],
      );
      return { status: 'ACTIVE', changed: true, version: updated.version };
    }
    const row = await queryOne<{ status: UserStatus; version: number }>(
      this.db,
      'SELECT status, version FROM users WHERE id = $1',
      [userId],
    );
    return { status: row!.status, changed: false, version: row!.version };
  }

  getUserForUpdate(id: string) {
    return queryOne<User & { lockReasonCode: LockReasonCode | null }>(
      this.db,
      `SELECT ${USER_COLUMNS}, u.lock_reason_code AS "lockReasonCode" FROM users u WHERE u.id = $1 FOR UPDATE`,
      [id],
    );
  }

  async lockSuperAdmins(): Promise<number> {
    const { rows } = await this.db.query<{ id: string }>(
      `SELECT u.id FROM users u
        WHERE EXISTS (SELECT 1 FROM role_assignments r WHERE r.user_id = u.id AND r.role_code = 'SUPER_ADMIN' AND r.status = 'ACTIVE')
        ORDER BY u.id FOR NO KEY UPDATE OF u`,
    );
    // READ COMMITTED: câu lệnh mới thấy các lần thu hồi đã commit trong lúc chờ khóa.
    const { rows: [result] } = await this.db.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM users u
        WHERE u.id = ANY($1::uuid[]) AND u.status = 'ACTIVE'
          AND EXISTS (SELECT 1 FROM role_assignments r WHERE r.user_id = u.id AND r.role_code = 'SUPER_ADMIN' AND r.status = 'ACTIVE')`,
      [rows.map((u) => u.id)],
    );
    return result.n;
  }

  async lock(userId: string, reason: string, code: LockReasonCode, lockedBy: string) {
    const row = await queryOne<{ version: number; lockedAt: Date }>(
      this.db,
      `UPDATE users SET status = 'LOCKED', lock_reason = $2, lock_reason_code = $3, locked_by = $4, locked_at = now(),
              version = version + 1, updated_at = now()
        WHERE id = $1 RETURNING version, locked_at AS "lockedAt"`,
      [userId, reason, code, lockedBy],
    );
    return row!;
  }

  unlock(userId: string, onlyCode?: LockReasonCode) {
    return queryOne<{ status: UserStatus; version: number }>(
      this.db,
      `UPDATE users SET status = CASE WHEN email_verified_at IS NULL THEN 'PENDING_VERIFICATION' ELSE 'ACTIVE' END,
              lock_reason = NULL, lock_reason_code = NULL, locked_by = NULL, locked_at = NULL,
              version = version + 1, updated_at = now()
        WHERE id = $1 AND status = 'LOCKED' AND ($2::text IS NULL OR lock_reason_code = $2)
        RETURNING status, version`,
      [userId, onlyCode ?? null],
    );
  }

  async transition(userId: string, from: UserStatus, to: UserStatus): Promise<number | null> {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE users SET status = $3, version = version + 1, updated_at = now() WHERE id = $1 AND status = $2 RETURNING version`,
      [userId, from, to],
    );
    return row?.version ?? null;
  }

  async findExternalIdentity(provider: 'GOOGLE', subject: string): Promise<string | null> {
    const row = await queryOne<{ userId: string }>(
      this.db,
      'SELECT user_id AS "userId" FROM external_identities WHERE provider = $1 AND subject = $2',
      [provider, subject],
    );
    return row?.userId ?? null;
  }

  async linkExternalIdentity(userId: string, provider: 'GOOGLE', subject: string, email: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      `INSERT INTO external_identities (user_id, provider, subject, email) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [userId, provider, subject, email],
    );
    return rowCount === 1;
  }

  async anonymize(userId: string): Promise<number> {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE users SET status = 'DELETED', email_normalized = 'deleted+' || id || '@invalid', full_name = 'Người dùng đã xóa',
              phone_normalized = NULL, phone_verified_at = NULL, version = version + 1, updated_at = now()
        WHERE id = $1 RETURNING version`,
      [userId],
    );
    await this.db.query("UPDATE user_credentials SET password_hash = '!', credential_version = credential_version + 1 WHERE user_id = $1", [userId]);
    await this.db.query(
      `UPDATE devices SET name = 'Thiết bị đã xóa', platform = NULL, removed_at = coalesce(removed_at, now()) WHERE user_id = $1`,
      [userId],
    );
    await this.db.query('UPDATE login_history SET ip_prefix = NULL, user_agent = NULL WHERE user_id = $1', [userId]);
    await this.db.query('DELETE FROM external_identities WHERE user_id = $1', [userId]);
    await this.db.query('DELETE FROM notification_preferences WHERE user_id = $1', [userId]);
    await this.db.query('DELETE FROM user_profiles WHERE user_id = $1', [userId]);
    return row!.version;
  }

  async deletionBlockers(userId: string): Promise<string[]> {
    // BR-ACC-042: role nền tảng; chủ sở hữu tổ chức chưa đóng; Organizer cuối của tổ chức ACTIVE.
    const { rows } = await this.db.query<{ code: string }>(
      `SELECT 'PLATFORM_ROLE' AS code WHERE EXISTS (
         SELECT 1 FROM role_assignments WHERE user_id = $1 AND status = 'ACTIVE' AND scope_type = 'PLATFORM' AND role_code <> 'CUSTOMER')
       UNION ALL
       SELECT 'ORGANIZATION_OWNER' WHERE EXISTS (
         SELECT 1 FROM organizations WHERE owner_user_id = $1 AND status <> 'REJECTED')
       UNION ALL
       SELECT 'LAST_ORGANIZER' WHERE EXISTS (
         SELECT 1 FROM organizations o
           JOIN role_assignments r ON r.scope_type = 'ORGANIZATION' AND r.scope_id = o.id AND r.user_id = $1
                                  AND r.role_code = 'ORGANIZER' AND r.status = 'ACTIVE'
          WHERE o.status = 'ACTIVE' AND NOT EXISTS (
            SELECT 1 FROM role_assignments x WHERE x.scope_type = 'ORGANIZATION' AND x.scope_id = o.id
              AND x.role_code = 'ORGANIZER' AND x.status = 'ACTIVE' AND x.user_id <> $1))`,
      [userId],
    );
    return rows.map((r) => r.code);
  }

  /**
   * BR-ACC-006: ghi lần sai, đếm số lần sai trong cửa sổ kể từ lần reset gần nhất
   * (failed_login_count về 0 khi đăng nhập đúng, khi khóa, khi đặt lại mật khẩu); đủ ngưỡng thì khóa tạm.
   */
  async recordLoginFailure(
    userId: string,
    client: ClientInfo,
    limit: number,
    windowSeconds: number,
    lockSeconds: number,
  ): Promise<boolean> {
    await this.addLoginHistory(userId, 'FAILED', client);
    const row = await queryOne<{ locked: boolean }>(
      this.db,
      `UPDATE users u
          SET failed_login_count = CASE WHEN n.c >= $2 THEN 0 ELSE n.c END,
              locked_until = CASE WHEN n.c >= $2 THEN now() + ${seconds('$4')} ELSE u.locked_until END,
              updated_at = now()
         FROM (SELECT LEAST(x.failed_login_count + 1,
                            (SELECT count(*) FROM login_history h
                              WHERE h.user_id = $1 AND h.result = 'FAILED'
                                AND h.occurred_at > now() - ${seconds('$3')}))::int AS c
                 FROM users x WHERE x.id = $1 FOR UPDATE) n
        WHERE u.id = $1
        RETURNING n.c >= $2 AS locked`,
      [userId, limit, windowSeconds, lockSeconds],
    );
    return row?.locked ?? false;
  }

  async recordLoginSuccess(userId: string, client: ClientInfo, record: LoginRecord): Promise<string> {
    const id = await this.addLoginHistory(userId, 'SUCCESS', client, record);
    await this.db.query('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE id = $1', [userId]);
    return id;
  }

  recordLoginChallenge(userId: string, client: ClientInfo, risk: LoginRisk): Promise<string> {
    return this.addLoginHistory(userId, 'CHALLENGED', client, { method: 'PASSWORD', sessionId: null, deviceId: null, risk });
  }

  async loginContext(userId: string, windowSeconds: number) {
    const row = await queryOne<{ recentFailures: number; hasLoggedIn: boolean }>(
      this.db,
      `SELECT count(*) FILTER (WHERE result = 'FAILED' AND occurred_at > now() - ${seconds('$2')})::int AS "recentFailures",
              bool_or(result = 'SUCCESS') IS TRUE AS "hasLoggedIn"
         FROM login_history WHERE user_id = $1`,
      [userId, windowSeconds],
    );
    return row!;
  }

  async confirmLogin(userId: string, entryId: string, result: 'CONFIRMED' | 'DENIED') {
    const updated = await queryOne<{ sessionId: string | null }>(
      this.db,
      `UPDATE login_history SET user_confirmation = $3
        WHERE id = $2::bigint AND user_id = $1 AND user_confirmation IS NULL RETURNING session_id AS "sessionId"`,
      [userId, entryId, result],
    );
    if (updated) return { updated, exists: true };
    const row = await queryOne(this.db, 'SELECT 1 FROM login_history WHERE id = $2::bigint AND user_id = $1', [userId, entryId]);
    return { updated: null, exists: !!row };
  }

  private async addLoginHistory(
    userId: string,
    result: 'SUCCESS' | 'FAILED' | 'CHALLENGED',
    client: ClientInfo,
    record: LoginRecord = { method: 'PASSWORD', sessionId: null, deviceId: null, risk: { level: 'LOW', signals: [] } },
  ): Promise<string> {
    const row = await queryOne<{ id: string }>(
      this.db,
      `INSERT INTO login_history (user_id, method, result, ip_prefix, user_agent, session_id, device_id, risk_level, risk_signals)
       VALUES ($1, $5, $2, ${ipPrefix('$3')}, $4, $6, $7, $8, $9) RETURNING id::text`,
      [
        userId,
        result,
        client.ip ?? null,
        client.userAgent ?? null,
        record.method,
        record.sessionId,
        record.deviceId,
        record.risk.level,
        record.risk.signals,
      ],
    );
    return row!.id;
  }

  async checkPermission(userId: string, permission: string, scope: Scope) {
    const scopeId = 'id' in scope ? scope.id : null;
    // OWN: mọi role ACTIVE + role ngầm định AUTHENTICATED. CUSTOMER cấp PLATFORM chỉ là Own, không phủ tổ chức (authorization §3).
    const row = await queryOne<{ allowed: boolean; in_scope: boolean }>(
      this.db,
      `SELECT coalesce(bool_or(rp.permission_code IS NOT NULL), false) AS allowed, count(*) > 0 AS in_scope
         FROM (SELECT 'AUTHENTICATED' AS role_code WHERE $3::text = 'OWN'
               UNION ALL
               SELECT role_code FROM role_assignments
                WHERE user_id = $1 AND status = 'ACTIVE' AND (expires_at IS NULL OR expires_at > now())
                  AND CASE $3::text
                        WHEN 'OWN' THEN true
                        WHEN 'PLATFORM' THEN scope_type = 'PLATFORM'
                        ELSE (scope_type = 'PLATFORM' AND role_code <> 'CUSTOMER')
                          OR (scope_type = $3::text AND scope_id = $4::uuid
                              -- BR-ACC-033/047: tổ chức SUSPENDED hoặc thành viên SUSPENDED thì assignment tổ chức không có hiệu lực.
                              AND NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = scope_id AND o.status = 'SUSPENDED')
                              AND NOT EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id = scope_id
                                                AND m.user_id = $1 AND m.status = 'SUSPENDED'))
                      END) r
         LEFT JOIN role_permissions rp ON rp.role_code = r.role_code AND rp.permission_code = $2`,
      [userId, permission, scope.type, scopeId],
    );
    return { allowed: row!.allowed, inScope: row!.in_scope };
  }

  async listPermissions(userId: string) {
    const { rows } = await this.db.query<{ code: string; scopeType: string; scopeId: string | null }>(
      `SELECT permission_code AS code, 'OWN' AS "scopeType", NULL::uuid AS "scopeId"
         FROM role_permissions WHERE role_code = 'AUTHENTICATED'
       UNION
       SELECT rp.permission_code, ra.scope_type, ra.scope_id
         FROM role_assignments ra JOIN role_permissions rp ON rp.role_code = ra.role_code
        WHERE ra.user_id = $1 AND ra.status = 'ACTIVE' AND (ra.expires_at IS NULL OR ra.expires_at > now())
          -- Như checkPermission (BR-ACC-033/047): tổ chức hoặc thành viên SUSPENDED thì assignment tổ chức không có hiệu lực.
          AND NOT (ra.scope_type = 'ORGANIZATION' AND (
                EXISTS (SELECT 1 FROM organizations o WHERE o.id = ra.scope_id AND o.status = 'SUSPENDED')
                OR EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id = ra.scope_id AND m.user_id = $1
                             AND m.status = 'SUSPENDED')))
       ORDER BY 1, 2, 3`,
      [userId],
    );
    return rows;
  }
}
