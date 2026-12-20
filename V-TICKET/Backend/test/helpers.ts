import { generateKeyPairSync } from 'node:crypto';
import type { Pool } from 'pg';
import { createApp } from '../src/app';
import { createIdentityModule } from '../src/modules/identity';
import { Argon2PasswordHasher } from '../src/modules/identity/infrastructure/security/argon2-password-hasher';
import { JwtAccessTokenService } from '../src/modules/identity/infrastructure/security/jwt-access-token.service';
import { PgIdentityUnitOfWork } from '../src/modules/identity/infrastructure/persistence/pg-identity.unit-of-work';
import type { Mail, Mailer } from '../src/shared/application/mailer';
import { createPool } from '../src/shared/infrastructure/database/postgres';

export const newTokenService = () =>
  new JwtAccessTokenService(generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey, 900);

/** Giữ lại mail đã gửi để test lấy token trong link. */
export class CapturingMailer implements Mailer {
  readonly sent: Mail[] = [];

  async send(mail: Mail): Promise<void> {
    this.sent.push(mail);
  }

  to(address: string): Mail[] {
    return this.sent.filter((m) => m.to === address);
  }

  lastToken(address: string): string {
    const text = this.to(address).at(-1)?.text ?? '';
    const token = /token=([\w-]+)/.exec(text)?.[1];
    if (!token) throw new Error(`Chưa có mail chứa token gửi tới ${address}`);
    return token;
  }
}

/** Dựng app trên PostgreSQL thật (TEST_DATABASE_URL); dữ liệu trong DB đó bị xóa giữa các test. */
export async function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('Đặt TEST_DATABASE_URL tới database PostgreSQL chỉ dùng cho test (dữ liệu sẽ bị xóa).');
  const pool = await createPool(url);
  const mailer = new CapturingMailer();
  const identity = createIdentityModule({
    uow: new PgIdentityUnitOfWork(pool),
    hasher: new Argon2PasswordHasher(),
    tokens: newTokenService(),
    mailer,
    appUrl: 'http://app.test',
  });
  return { pool, mailer, app: createApp([identity.router]) };
}

export async function clearDatabase(pool: Pool): Promise<void> {
  await pool.query(
    `TRUNCATE users, user_credentials, verification_tokens, role_assignments, sessions, refresh_tokens, login_history CASCADE`,
  );
}
