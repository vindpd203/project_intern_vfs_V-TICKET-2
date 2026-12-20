export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'LOCKED' | 'PENDING_DELETION' | 'DELETED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  status: UserStatus;
  emailVerified: boolean;
  version: number;
  /** role_code đang ACTIVE (mọi phạm vi). */
  roles: string[];
}

/** BR-ACC-001: trim + lowercase trước khi lưu và tra cứu. */
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Trạng thái không còn đăng nhập được, xử lý như tài khoản không tồn tại. */
export const isGone = (status: UserStatus) => status === 'PENDING_DELETION' || status === 'DELETED';
