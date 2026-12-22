export type OtpPurpose = 'PHONE_VERIFY' | 'LOGIN' | 'STEP_UP' | 'SESSION_RESCUE';
export type OtpChannel = 'SMS' | 'EMAIL';

export interface NewOtp {
  id: string;
  userId: string;
  purpose: OtpPurpose;
  channel: OtpChannel;
  destinationHash: Buffer;
  pendingPhone: string | null;
  codeHash: Buffer;
  ttlSeconds: number;
}

export interface OtpRecord {
  id: string;
  userId: string;
  purpose: OtpPurpose;
  channel: OtpChannel;
  pendingPhone: string | null;
  codeHash: Buffer;
  attemptCount: number;
  expired: boolean;
}

/** `otp_challenges` (BR-ACC-035). */
export interface OtpRepository {
  /** Giây kể từ lần gửi gần nhất cùng (user, mục đích); null nếu chưa có. */
  secondsSinceLast(userId: string, purpose: OtpPurpose): Promise<number | null>;
  countToDestinationSince(destinationHash: Buffer, seconds: number): Promise<number>;
  /** Vô hiệu challenge còn mở cùng (user, mục đích) rồi tạo challenge mới. */
  create(otp: NewOtp): Promise<void>;
  /** Challenge còn mở, khóa dòng (`FOR UPDATE`). */
  findOpenForUpdate(id: string): Promise<OtpRecord | null>;
  /** Tăng số lần sai; đủ `max` thì vô hiệu. Trả số lần sai sau cùng. */
  recordFailure(id: string, max: number): Promise<number>;
  consume(id: string): Promise<void>;
  grantStepUp(id: string, tokenHash: Buffer, ttlSeconds: number): Promise<void>;
  /** Dùng một lần token bước-tăng của user; false nếu sai, hết hạn hoặc đã dùng. */
  consumeStepUp(userId: string, tokenHash: Buffer): Promise<boolean>;
}
