import type { Pool } from 'pg';
import { withTransaction, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { IdentityRepositories, IdentityUnitOfWork } from '../../application/ports';
import { PgSessionRepository } from './pg-session.repository';
import { PgUserRepository } from './pg-user.repository';
import { PgVerificationTokenRepository } from './pg-verification-token.repository';

const reposOn = (db: Queryable): IdentityRepositories => ({
  users: new PgUserRepository(db),
  tokens: new PgVerificationTokenRepository(db),
  sessions: new PgSessionRepository(db),
});

/** Transaction dùng một client riêng cho cả 3 repository. */
export class PgIdentityUnitOfWork implements IdentityUnitOfWork {
  readonly repos: IdentityRepositories;

  constructor(private readonly pool: Pool) {
    this.repos = reposOn(pool);
  }

  transaction<T>(work: (repos: IdentityRepositories) => Promise<T>): Promise<T> {
    return withTransaction(this.pool, (client) => work(reposOn(client)));
  }
}
