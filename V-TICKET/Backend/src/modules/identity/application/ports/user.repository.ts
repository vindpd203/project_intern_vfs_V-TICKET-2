import type { Scope } from '../../../../shared/application/authorization';
import type { LoginRisk } from '../../domain/login-risk';
import type { LockReasonCode, User, UserStatus } from '../../domain/user';
import type { Cursored, Keyset } from './history.repository';

export interface ClientInfo {
  ip?: string;
  userAgent?: string;
  /** Khóa thiết bị từ cookie `vt_device` hoặc header `X-Device-Key` (BR-ACC-016). */
  deviceKey?: string;
}

export interface LoginRecord {
  method: LoginMethod;
  sessionId: string | null;
  deviceId: string | null;
  risk: LoginRisk;
}

export type LoginMethod = 'PASSWORD' | 'PHONE_OTP' | 'GOOGLE';

export interface LoginAccount {
  id: string;
  status: UserStatus;
  passwordHash: string;
  /** Số giây còn bị khóa tạm (0 nếu không khóa). */
  lockSeconds: number;
  /** Admin buộc đặt lại (API-ACC-039). */
  mustResetPassword: boolean;
}

/** User kèm credential_version và trạng thái của một phiên, dùng để kiểm tra access token. */
export type AuthState = User & { ver: number; sessionActive: boolean | null };

/** Aggregate User: users, user_credentials, role_assignments, login_history. */
/** API-ACC-036 (BR-ACC-058): email/SĐT so khớp chính xác giá trị chuẩn hóa; tên gần đúng. */
export interface UserSearch {
  email?: string;
  phone?: string;
  name?: string;
  status?: UserStatus;
  role?: string;
  organizationId?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  hasOpenViolation?: boolean;
  createdFrom?: Date;
  createdTo?: Date;
  lastLoginFrom?: Date;
  lastLoginTo?: Date;
  after?: Keyset;
  limit: number;
}

export interface UserSearchRow {
  id: string;
  email: string;
  fullName: string;
  status: UserStatus;
  roles: string[];
  createdAt: Date;
}

export interface UserRepository {
  search(f: UserSearch): Promise<Cursored<UserSearchRow>[]>;
  /** Trả null nếu email đã có (không ném lỗi, để luồng đăng ký không lộ email). */
  /** `phone` (E.164) lưu chưa xác minh (API-ACC-001). */
  createUser(email: string, fullName: string, passwordHash: string, phone?: string | null): Promise<string | null>;
  /** API-ACC-012: đổi SĐT thì bỏ trạng thái xác minh; false nếu lệch version. */
  updateProfile(userId: string, p: { fullName?: string; phone?: string; locale?: string }, expectedVersion: number): Promise<boolean>;
  setPendingEmail(userId: string, email: string): Promise<void>;
  /** BR-ACC-017: áp `pending_email`; `TAKEN` nếu lúc xác thực email đã có chủ. */
  confirmEmailChange(userId: string): Promise<{ email: string; version: number } | 'TAKEN' | null>;
  getUser(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getLoginAccount(email: string): Promise<LoginAccount | null>;
  setMustResetPassword(userId: string): Promise<void>;
  /** Chỉ SĐT đã xác minh mới là định danh đăng nhập (BR-ACC-034). */
  getLoginAccountByPhone(phone: string): Promise<LoginAccount | null>;
  /**
   * Ghi SĐT đã xác minh; tài khoản khác đang giữ SĐT đó mất cờ xác minh (xác minh mới thắng, EC-ACC-030).
   * Trả email của tài khoản mất SĐT để thông báo.
   */
  setVerifiedPhone(userId: string, phone: string): Promise<string | null>;
  getAuthState(userId: string, sessionId: string): Promise<AuthState | null>;
  getLoginAccountById(userId: string): Promise<LoginAccount | null>;
  /** Đổi hash và tăng credential_version (claim `ver`). */
  setPassword(userId: string, passwordHash: string): Promise<void>;
  clearLock(userId: string): Promise<void>;
  /** PENDING_VERIFICATION → ACTIVE + role CUSTOMER; trả trạng thái sau cùng. */
  /** PENDING_VERIFICATION → ACTIVE; `changed` chỉ true ở lần chuyển thực sự (an toàn khi gọi đồng thời). */
  activate(userId: string): Promise<{ status: UserStatus; changed: boolean; version: number }>;
  /** Khóa dòng user (FOR UPDATE) kèm lý do khóa hiện tại. */
  getUserForUpdate(id: string): Promise<(User & { lockReasonCode: LockReasonCode | null }) | null>;
  /** Khóa dòng mọi SUPER_ADMIN (thứ tự id) rồi đếm số SUPER_ADMIN ACTIVE (BR-ACC-025). */
  lockSuperAdmins(): Promise<number>;
  lock(userId: string, reason: string, code: LockReasonCode, lockedBy: string): Promise<{ version: number; lockedAt: Date }>;
  /** LOCKED → ACTIVE (hoặc PENDING_VERIFICATION nếu chưa xác minh email); `onlyCode` giới hạn theo lý do khóa. */
  unlock(userId: string, onlyCode?: LockReasonCode): Promise<{ status: UserStatus; version: number } | null>;
  /** Đổi trạng thái có điều kiện; trả version mới hoặc null nếu trạng thái hiện tại khác `from`. */
  transition(userId: string, from: UserStatus, to: UserStatus): Promise<number | null>;
  /** userId đã liên kết với `sub` của IdP (BR-ACC-036). */
  findExternalIdentity(provider: 'GOOGLE', subject: string): Promise<string | null>;
  /** false nếu `sub` đã thuộc tài khoản khác hoặc user đã liên kết tài khoản Google khác. */
  linkExternalIdentity(userId: string, provider: 'GOOGLE', subject: string, email: string): Promise<boolean>;
  /** BR-ACC-042: ẩn danh PII, giữ `users.id`; trả version mới. */
  anonymize(userId: string): Promise<number>;
  /** Điều kiện chặn xóa thuộc ACC (role nền tảng). */
  deletionBlockers(userId: string): Promise<string[]>;
  /** true khi lần sai này vừa kích hoạt khóa tạm (BR-ACC-006). */
  recordLoginFailure(userId: string, client: ClientInfo, limit: number, windowSeconds: number, lockSeconds: number): Promise<boolean>;
  /** Ghi `login_history` SUCCESS (hoặc CHALLENGED khi chưa cấp phiên) và reset bộ đếm sai; trả id dòng lịch sử. */
  recordLoginSuccess(userId: string, client: ClientInfo, record: LoginRecord): Promise<string>;
  recordLoginChallenge(userId: string, client: ClientInfo, risk: LoginRisk): Promise<string>;
  /** Số lần sai trong cửa sổ và đã từng đăng nhập thành công chưa (BR-ACC-044, BR-ACC-016). */
  loginContext(userId: string, windowSeconds: number): Promise<{ recentFailures: number; hasLoggedIn: boolean }>;
  /** API-ACC-061: ghi phản hồi một lần; null nếu không có dòng của user hoặc đã phản hồi (`exists` phân biệt 404/409). */
  confirmLogin(
    userId: string,
    entryId: string,
    result: 'CONFIRMED' | 'DENIED',
  ): Promise<{ updated: { sessionId: string | null } | null; exists: boolean }>;
  /**
   * Quyền của user trên một scope: `allowed` khi role ACTIVE nào phủ scope có permission;
   * `inScope` khi có ít nhất một role (không tính CUSTOMER cấp nền tảng) phủ scope tổ chức/venue/event/suất.
   */
  checkPermission(userId: string, permission: string, scope: Scope): Promise<{ allowed: boolean; inScope: boolean }>;
  /** Quyền hiệu lực kèm scope: quyền Own của role ngầm định AUTHENTICATED + quyền của mọi assignment ACTIVE. */
  listPermissions(userId: string): Promise<EffectivePermission[]>;
}

export interface EffectivePermission {
  code: string;
  scopeType: string;
  scopeId: string | null;
}
