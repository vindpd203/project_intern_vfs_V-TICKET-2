import type { User, UserStatus } from '../../domain/user';

export interface ClientInfo {
  ip?: string;
  userAgent?: string;
}

export interface LoginAccount {
  id: string;
  status: UserStatus;
  passwordHash: string;
  /** Số giây còn bị khóa tạm (0 nếu không khóa). */
  lockSeconds: number;
}

/** User kèm credential_version và trạng thái của một phiên, dùng để kiểm tra access token. */
export type AuthState = User & { ver: number; sessionActive: boolean | null };

/** Aggregate User: users, user_credentials, role_assignments, login_history. */
export interface UserRepository {
  /** Trả null nếu email đã có (không ném lỗi, để luồng đăng ký không lộ email). */
  createUser(email: string, fullName: string, passwordHash: string): Promise<string | null>;
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getLoginAccount(email: string): Promise<LoginAccount | null>;
  getAuthState(userId: string, sessionId: string): Promise<AuthState | null>;
  getPasswordHash(userId: string): Promise<string | null>;
  /** Đổi hash và tăng credential_version (claim `ver`). */
  setPassword(userId: string, passwordHash: string): Promise<void>;
  clearLock(userId: string): Promise<void>;
  /** PENDING_VERIFICATION → ACTIVE + role CUSTOMER; trả trạng thái sau cùng. */
  activate(userId: string): Promise<UserStatus>;
  /** false nếu version lệch (optimistic lock). */
  updateFullName(userId: string, fullName: string, expectedVersion: number): Promise<boolean>;
  recordLoginFailure(userId: string, client: ClientInfo, limit: number, windowSeconds: number, lockSeconds: number): Promise<void>;
  recordLoginSuccess(userId: string, client: ClientInfo): Promise<void>;
}
