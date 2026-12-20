import type { Mailer } from '../../../../shared/application/mailer';
import type { User } from '../../domain/user';
import type { AccessTokenService, PasswordHasher } from './security';
import type { SessionRepository } from './session.repository';
import type { UserRepository } from './user.repository';
import type { VerificationTokenRepository } from './verification-token.repository';

export * from './security';
export * from './session.repository';
export * from './user.repository';
export * from './verification-token.repository';

export interface IdentityRepositories {
  users: UserRepository;
  tokens: VerificationTokenRepository;
  sessions: SessionRepository;
}

/** Repository đọc thường + chạy nhiều thao tác trên nhiều aggregate trong một transaction. */
export interface IdentityUnitOfWork {
  readonly repos: IdentityRepositories;
  transaction<T>(work: (repos: IdentityRepositories) => Promise<T>): Promise<T>;
}

/** Mọi phụ thuộc của use case MOD-01, dựng ở composition root. */
export interface IdentityDeps {
  uow: IdentityUnitOfWork;
  hasher: PasswordHasher;
  tokens: AccessTokenService;
  mailer: Mailer;
  /** Gốc URL frontend để tạo link trong email. */
  appUrl: string;
}

export interface AuthContext {
  user: User;
  sessionId: string;
}
