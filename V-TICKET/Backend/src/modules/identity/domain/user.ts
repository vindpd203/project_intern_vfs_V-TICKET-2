export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'LOCKED' | 'PENDING_DELETION' | 'DELETED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  status: UserStatus;
  emailVerified: boolean;
  /** E.164; chỉ dùng đăng nhập khi `phoneVerified` (BR-ACC-034). */
  phone: string | null;
  phoneVerified: boolean;
  locale: string;
  /** API-ACC-039: Admin buộc đặt lại mật khẩu; chưa đặt lại thì không cấp phiên mới. */
  mustResetPassword: boolean;
  version: number;
  /** role_code đang ACTIVE (mọi phạm vi). */
  roles: string[];
}

/** BR-ACC-001: trim + lowercase trước khi lưu và tra cứu. */
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/**
 * Tài khoản đã ẩn danh hóa: xử lý như không tồn tại. `PENDING_DELETION` vẫn đăng nhập được nhưng chỉ còn quyền
 * xem hồ sơ và hủy yêu cầu xóa (EC-ACC-023, `PENDING_DELETION_PERMISSIONS`).
 */
/** Hash giữ chỗ của tài khoản tạo qua Google: chưa có mật khẩu dùng được tới khi user đặt lại. */
export const NO_PASSWORD_HASH = '!';

export const isGone = (status: UserStatus) => status === 'DELETED';

export const PENDING_DELETION_PERMISSIONS = new Set(['profile.read.own', 'account.close.own']);

/** `reasonCode` khi Admin khóa (FEAT-ACC-015); `USER_REQUEST` chỉ do user tự khóa (BR-ACC-041). */
export const ADMIN_LOCK_REASONS = ['FRAUD', 'BOT', 'ABUSE', 'SECURITY', 'OTHER'] as const;
export type LockReasonCode = (typeof ADMIN_LOCK_REASONS)[number] | 'USER_REQUEST';

/** Role nền tảng được bảo vệ khi khóa (BR-ACC-027). */
export const PRIVILEGED_ROLES = ['ADMIN', 'SUPER_ADMIN'];
