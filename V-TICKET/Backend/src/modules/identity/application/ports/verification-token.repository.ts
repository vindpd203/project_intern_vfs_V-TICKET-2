import type { UserStatus } from '../../domain/user';

export type TokenPurpose = 'EMAIL_VERIFY' | 'PASSWORD_RESET' | 'EMAIL_CHANGE' | 'ACCOUNT_REACTIVATE';

export interface OpenToken {
  id: string;
  userId: string;
  email: string;
  status: UserStatus;
  expired: boolean;
}

/** Token xác minh email / đặt lại mật khẩu (bảng verification_tokens). */
export interface VerificationTokenRepository {
  /** Vô hiệu token cũ cùng mục đích rồi tạo token mới. */
  issue(userId: string, purpose: TokenPurpose, hash: Buffer, ttlSeconds: number): Promise<void>;
  countSince(userId: string, purpose: TokenPurpose, seconds: number): Promise<number>;
  /** Token chưa dùng, chưa bị vô hiệu (có thể đã hết hạn: xem `expired`). */
  findOpen(hash: Buffer, purpose: TokenPurpose): Promise<OpenToken | null>;
  /** false nếu request khác đã dùng trước (single-use). */
  consume(id: string): Promise<boolean>;
}
