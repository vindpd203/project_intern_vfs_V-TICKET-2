import type { AuditEntry } from '../../../../shared/application/audit';
import type { NewDomainEvent } from '../../../../shared/application/event-publisher';
import type { Mail } from '../../../../shared/application/mailer';
import type { RateLimiter } from '../../../../shared/application/rate-limiter';
import type { User } from '../../domain/user';
import type { AccessTokenService, PasswordHasher } from './security';
import type { ApprovalRepository } from './approval.repository';
import type { ClosureRepository } from './closure.repository';
import type { OrganizationRepository } from './organization.repository';
import type { RoleRepository } from './role.repository';
import type { DeviceRepository } from './device.repository';
import type { HistoryRepository } from './history.repository';
import type { OidcProvider } from './oidc';
import type { OtpChannel, OtpRepository } from './otp.repository';
import type { PreferenceRepository } from './preference.repository';
import type { ViolationRepository } from './violation.repository';
import type { SessionRepository } from './session.repository';
import type { UserRepository } from './user.repository';
import type { VerificationTokenRepository } from './verification-token.repository';

export * from './approval.repository';
export * from './approval-subject';
export * from './closure.repository';
export * from './organization.repository';
export * from './role.repository';
export * from './device.repository';
export * from './oidc';
export * from './history.repository';
export * from './otp.repository';
export * from './preference.repository';
export * from './violation.repository';
export * from './security';
export * from './session.repository';
export * from './user.repository';
export * from './verification-token.repository';

/** Event log + outbox (ADR-007) gắn vào transaction của unit of work. Chỉ gọi bên trong `uow.transaction`. */
export interface TxEvents {
  publish(event: NewDomainEvent): Promise<string>;
}

/** `audit_logs` (BR-ACC-028) gắn vào transaction của unit of work. Chỉ gọi bên trong `uow.transaction`. */
export interface TxAudit {
  record(entry: AuditEntry): Promise<void>;
}

/** Mail đi cùng transaction (outbox qua bảng `jobs`): rollback thì không gửi. Chỉ gọi bên trong `uow.transaction`. */
export interface TxMail {
  /** Kênh SMS là mô phỏng (BR-ACC-035): `to` là SĐT E.164. */
  enqueue(mail: Mail, channel?: OtpChannel): Promise<void>;
}

export interface IdentityRepositories {
  users: UserRepository;
  tokens: VerificationTokenRepository;
  sessions: SessionRepository;
  history: HistoryRepository;
  otp: OtpRepository;
  devices: DeviceRepository;
  closures: ClosureRepository;
  organizations: OrganizationRepository;
  approvals: ApprovalRepository;
  roles: RoleRepository;
  preferences: PreferenceRepository;
  violations: ViolationRepository;
  events: TxEvents;
  audit: TxAudit;
  mail: TxMail;
  /** Handle transaction mờ, chỉ chuyển cho port của module khác (ApprovalSubjectPort). */
  tx: unknown;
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
  /** BR-ACC-029: bộ đếm cho endpoint xác thực. */
  rateLimiter: RateLimiter;
  /** Khóa HMAC băm mã OTP và đích nhận (BR-ACC-035). */
  otpKey: Buffer;
  /** Tín hiệu BLOCKED_IP của BR-ACC-044 (danh sách chặn cấu hình ở composition root). */
  isBlockedIp: (ip: string) => boolean;
  /** BR-ACC-042: điều kiện chặn xóa từ MOD-08/09/10 (vé sắp diễn ra, số dư ví, hoàn tiền dở…). */
  externalDeletionBlockers: (userId: string) => Promise<string[]>;
  /** FEAT-ACC-017: null khi chưa cấu hình Google (`auth.google.enabled=false` → 404). */
  google: OidcProvider | null;
  /** Gốc URL frontend để tạo link trong email. */
  appUrl: string;
}

export interface AuthContext {
  user: User;
  sessionId: string;
}
