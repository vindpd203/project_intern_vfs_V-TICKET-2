import { createHash, generateKeyPairSync } from 'node:crypto';
import { OidcProviderError, type OidcIdentity, type OidcProvider } from '../src/modules/identity/application/ports';
import type { Router } from 'express';
import type { Pool } from 'pg';
import { createApp } from '../src/app';
import { createIdentityModule } from '../src/modules/identity';
import { Argon2PasswordHasher } from '../src/modules/identity/infrastructure/security/argon2-password-hasher';
import { JwtAccessTokenService } from '../src/modules/identity/infrastructure/security/jwt-access-token.service';
import { PgIdentityUnitOfWork } from '../src/modules/identity/infrastructure/persistence/pg-identity.unit-of-work';
import type { Mail, Mailer } from '../src/shared/application/mailer';
import { createPlatformModule } from '../src/modules/platform';
import { PgReadinessProbe } from '../src/modules/platform/infrastructure/persistence/pg-readiness.probe';
import { migrate, requiredSchemaVersion } from '../src/shared/infrastructure/database/migrations';
import { createPool } from '../src/shared/infrastructure/database/postgres';
import { configureLogger } from '../src/shared/infrastructure/observability/logger';
import { JobRunner } from '../src/shared/infrastructure/jobs/job-runner';
import { MAIL_QUEUE, mailJobHandler, SMS_QUEUE } from '../src/shared/infrastructure/mail/pg-mail-outbox';
import { randomBytes } from 'node:crypto';
import { InMemoryRateLimiter } from '../src/shared/infrastructure/rate-limit/in-memory-rate-limiter';

configureLogger({ level: process.env.TEST_LOG ? 'error' : 'silent' });

export const newTokenService = () =>
  new JwtAccessTokenService(generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey, 900);

/**
 * Giữ lại mail đã gửi để test lấy token trong link. Mail đi qua bảng `jobs` (outbox) nên mỗi lần đọc
 * chạy JobRunner tới khi hết job `mail.send` — test kiểm cả đường gửi thật sau commit.
 */
export class CapturingMailer implements Mailer {
  readonly sent: Mail[] = [];
  flush: () => Promise<void> = async () => undefined;

  async send(mail: Mail): Promise<void> {
    this.sent.push(mail);
  }

  async all(): Promise<Mail[]> {
    await this.flush();
    return this.sent;
  }

  async to(address: string): Promise<Mail[]> {
    return (await this.all()).filter((m) => m.to === address);
  }

  async lastToken(address: string): Promise<string> {
    const text = (await this.to(address)).at(-1)?.text ?? '';
    const token = /token=([\w-]+)/.exec(text)?.[1];
    if (!token) throw new Error(`Chưa có mail chứa token gửi tới ${address}`);
    return token;
  }
}

/** IdP giả lập (BR-ACC-036: Phase 1 dùng IdP giả lập): kiểm PKCE S256 và nonce như IdP thật. */
export class FakeOidcProvider implements OidcProvider {
  next: OidcIdentity | 'error' = { subject: 'google-sub-1', email: 'google@example.com', emailVerified: true, name: 'Người dùng Google' };
  private last?: { nonce: string; codeChallenge: string };

  authorizationUrl(p: { state: string; nonce: string; codeChallenge: string; redirectUri: string }): string {
    this.last = p;
    return `https://idp.test/auth?state=${p.state}&redirect_uri=${encodeURIComponent(p.redirectUri)}`;
  }

  async exchange(p: { code: string; codeVerifier: string; nonce: string }): Promise<OidcIdentity> {
    if (this.next === 'error') throw new OidcProviderError('IdP timeout');
    const challenge = createHash('sha256').update(p.codeVerifier).digest('base64url');
    if (!this.last || challenge !== this.last.codeChallenge || p.nonce !== this.last.nonce) throw new OidcProviderError('PKCE/nonce sai');
    return this.next;
  }
}

export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('Đặt TEST_DATABASE_URL tới database PostgreSQL chỉ dùng cho test (dữ liệu sẽ bị xóa).');
  return url;
}

type IdentityModule = ReturnType<typeof createIdentityModule>;

/**
 * Dựng app trên PostgreSQL thật (TEST_DATABASE_URL), đã áp migration; dữ liệu trong DB đó bị xóa giữa các test.
 * `extraRouters` gắn thêm router thử (dùng `requirePermission` của identity) sau router thật.
 */
export async function setup(extraRouters: (identity: IdentityModule) => Router[] = () => []) {
  const pool = createPool(testDatabaseUrl());
  await migrate(pool);
  const mailer = new CapturingMailer();
  const rateLimiter = new InMemoryRateLimiter();
  const blockedIps = new Set<string>();
  const deletionBlockers: string[] = [];
  const google = new FakeOidcProvider();
  const jobs = new JobRunner(pool, {
    workerId: 'test',
    handlers: { [MAIL_QUEUE]: mailJobHandler(mailer), [SMS_QUEUE]: mailJobHandler(mailer) },
  });
  mailer.flush = () => jobs.drain();
  const identity = createIdentityModule({
    uow: new PgIdentityUnitOfWork(pool),
    hasher: new Argon2PasswordHasher(),
    tokens: newTokenService(),
    appUrl: 'http://app.test',
    rateLimiter,
    otpKey: randomBytes(32),
    isBlockedIp: (ip) => blockedIps.has(ip),
    externalDeletionBlockers: async () => [...deletionBlockers],
    google,
  });
  const platform = createPlatformModule({ probe: new PgReadinessProbe(pool, requiredSchemaVersion()), isDraining: () => false });
  return { pool, mailer, rateLimiter, blockedIps, deletionBlockers, google, identity, app: createApp([platform.router, identity.router, ...extraRouters(identity)]) };
}

/** Admin/Super Admin/… cấp PLATFORM gán thẳng bằng SQL (chưa có API seed, BR-ACC-024). */
export async function grantPlatformRole(pool: Pool, userId: string, role: string): Promise<void> {
  await pool.query("INSERT INTO role_assignments (user_id, role_code, scope_type) VALUES ($1, $2, 'PLATFORM')", [userId, role]);
}

export async function clearDatabase(pool: Pool): Promise<void> {
  await pool.query(
    `TRUNCATE users, user_credentials, verification_tokens, role_assignments, sessions, refresh_tokens, login_history,
     otp_challenges, external_identities, domain_events, outbox_messages, processed_events, audit_logs, jobs CASCADE`,
  );
}
