import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { AuthState, ClientInfo, LoginAccount, UserRepository } from '../../application/ports';
import type { User, UserStatus } from '../../domain/user';
import { ipPrefix, USER_COLUMNS } from './sql';

/** users, user_credentials, role_assignments, login_history. */
export class PgUserRepository implements UserRepository {
  constructor(private readonly db: Queryable) {}

  async createUser(email: string, fullName: string, passwordHash: string): Promise<string | null> {
    const row = await queryOne<{ id: string }>(
      this.db,
      `WITH u AS (
         INSERT INTO users (email_normalized, full_name) VALUES ($1, $2)
         ON CONFLICT (email_normalized) DO NOTHING RETURNING id),
       c AS (INSERT INTO user_credentials (user_id, password_hash) SELECT id, $3 FROM u)
       SELECT id FROM u`,
      [email, fullName, passwordHash],
    );
    return row?.id ?? null;
  }

  getUser(id: string): Promise<User | null> {
    return queryOne<User>(this.db, `SELECT ${USER_COLUMNS} FROM users u WHERE u.id = $1`, [id]);
  }

  getUserByEmail(email: string): Promise<User | null> {
    return queryOne<User>(this.db, `SELECT ${USER_COLUMNS} FROM users u WHERE u.email_normalized = $1`, [email]);
  }

  getLoginAccount(email: string): Promise<LoginAccount | null> {
    return queryOne<LoginAccount>(
      this.db,
      `SELECT u.id, u.status, c.password_hash AS "passwordHash",
              GREATEST(0, ceil(extract(epoch FROM u.locked_until - now())))::int AS "lockSeconds"
         FROM users u JOIN user_credentials c ON c.user_id = u.id
        WHERE u.email_normalized = $1`,
      [email],
    );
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

  async getPasswordHash(userId: string): Promise<string | null> {
    const row = await queryOne<{ hash: string }>(
      this.db,
      'SELECT password_hash AS hash FROM user_credentials WHERE user_id = $1',
      [userId],
    );
    return row?.hash ?? null;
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

  async activate(userId: string): Promise<UserStatus> {
    const { rowCount } = await this.db.query(
      `UPDATE users SET status = 'ACTIVE', email_verified_at = now(), version = version + 1, updated_at = now()
        WHERE id = $1 AND status = 'PENDING_VERIFICATION'`,
      [userId],
    );
    if (rowCount) {
      await this.db.query(
        `INSERT INTO role_assignments (user_id, role_code, scope_type) VALUES ($1, 'CUSTOMER', 'PLATFORM')
         ON CONFLICT DO NOTHING`,
        [userId],
      );
    }
    const row = await queryOne<{ status: UserStatus }>(this.db, 'SELECT status FROM users WHERE id = $1', [userId]);
    return row!.status;
  }

  async updateFullName(userId: string, fullName: string, expectedVersion: number): Promise<boolean> {
    const { rowCount } = await this.db.query(
      `UPDATE users SET full_name = $2, version = version + 1, updated_at = now() WHERE id = $1 AND version = $3`,
      [userId, fullName, expectedVersion],
    );
    return rowCount === 1;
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
  ): Promise<void> {
    await this.addLoginHistory(userId, 'FAILED', client);
    await this.db.query(
      `UPDATE users u
          SET failed_login_count = CASE WHEN n.c >= $2 THEN 0 ELSE n.c END,
              locked_until = CASE WHEN n.c >= $2 THEN now() + ${seconds('$4')} ELSE u.locked_until END,
              updated_at = now()
         FROM (SELECT LEAST(x.failed_login_count + 1,
                            (SELECT count(*) FROM login_history h
                              WHERE h.user_id = $1 AND h.result = 'FAILED'
                                AND h.occurred_at > now() - ${seconds('$3')}))::int AS c
                 FROM users x WHERE x.id = $1 FOR UPDATE) n
        WHERE u.id = $1`,
      [userId, limit, windowSeconds, lockSeconds],
    );
  }

  async recordLoginSuccess(userId: string, client: ClientInfo): Promise<void> {
    await this.addLoginHistory(userId, 'SUCCESS', client);
    await this.db.query('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE id = $1', [userId]);
  }

  private async addLoginHistory(userId: string, result: 'SUCCESS' | 'FAILED', client: ClientInfo) {
    await this.db.query(
      `INSERT INTO login_history (user_id, method, result, ip_prefix, user_agent)
       VALUES ($1, 'PASSWORD', $2, ${ipPrefix('$3')}, $4)`,
      [userId, result, client.ip ?? null, client.userAgent ?? null],
    );
  }
}
