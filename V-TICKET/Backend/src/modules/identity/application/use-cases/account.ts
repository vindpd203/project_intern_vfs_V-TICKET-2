import { DomainError } from '../../../../shared/domain/domain-error';
import type { User } from '../../domain/user';
import type { AuthContext, IdentityDeps } from '../ports';

/** API-ACC-012, 016, 017, 018: hồ sơ và phiên của chính người dùng. */
export class AccountUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-012 (mới hỗ trợ fullName). */
  async updateFullName(userId: string, fullName: string, expectedVersion: number): Promise<User> {
    const { repos } = this.deps.uow;
    if (!(await repos.users.updateFullName(userId, fullName, expectedVersion))) {
      throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Hồ sơ đã bị sửa ở nơi khác, tải lại rồi thử lại');
    }
    return (await repos.users.getUser(userId))!;
  }

  /** API-ACC-016. */
  async listSessions({ user, sessionId }: AuthContext) {
    const sessions = await this.deps.uow.repos.sessions.listActive(user.id);
    return sessions.map((s) => ({ ...s, current: s.id === sessionId }));
  }

  /** API-ACC-017. */
  async revokeSession(userId: string, sessionId: string): Promise<void> {
    if (!(await this.deps.uow.repos.sessions.revoke(sessionId, 'USER_REVOKED', userId))) {
      throw new DomainError('ACC_SESSION_NOT_FOUND', 404, 'Không tìm thấy phiên');
    }
  }

  /** API-ACC-018. */
  revokeOtherSessions({ user, sessionId }: AuthContext): Promise<number> {
    return this.deps.uow.repos.sessions.revokeAllOfUser(user.id, 'USER_REVOKED', sessionId);
  }
}
