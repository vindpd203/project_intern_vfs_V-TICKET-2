import { DomainError } from '../../../shared/domain/domain-error';

const MINUTE = 60;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Tham số nghiệp vụ MOD-01, đơn vị giây (docs/06-modules/01-account-identity/business-rules.md). */
export const POLICY = {
  emailVerifyTtl: DAY, // BR-ACC-005
  emailVerifyPerDay: 5,
  passwordResetTtl: 30 * MINUTE, // BR-ACC-010
  accountReactivateTtl: DAY, // BR-ACC-041
  deletionCooling: 14 * DAY, // BR-ACC-042
  minSuperAdmins: 2, // BR-ACC-025
  passwordResetPerHour: 3, // BR-ACC-029
  loginFailLimit: 5, // BR-ACC-006
  loginFailWindow: 15 * MINUTE,
  loginLockDuration: 15 * MINUTE,
  refreshTtl: 14 * DAY, // BR-ACC-008
  sessionAbsoluteTtl: 30 * DAY,
  refreshGrace: 10, // BR-ACC-009
  maxActiveSessions: 10, // BR-ACC-015 (fallback khi user chưa có role; giới hạn thật theo role, BR-ACC-045)
  reactivateLinksPerDay: 3,
  activityVisibleDays: 180, // BR-ACC-032, BR-ACC-043 (đơn vị ngày)
  otpTtl: 5 * MINUTE, // BR-ACC-035
  otpMaxAttempts: 5,
  otpResend: MINUTE,
  otpPerDestinationPerHour: 5,
  stepUpTtl: 5 * MINUTE, // PERM-ACC-024: step-up trong 5 phút gần nhất
};

/** BR-ACC-029: [số lượt, cửa sổ giây]. Quên mật khẩu đã giới hạn ở domain (passwordResetPerHour, luôn 202). */
export const RATE_LIMITS = {
  loginPerIp: [10, MINUTE],
  loginPerEmail: [5, MINUTE],
  registerPerIp: [5, HOUR],
  refreshPerSession: [30, MINUTE],
  otpPerIp: [10, HOUR], // BR-ACC-035
  reactivatePerIp: [10, HOUR],
} as const;

/** Lỗi ACC_* dùng lại ở nhiều use case. */
export const identityErrors = {
  unauthenticated: () => new DomainError('ACC_UNAUTHENTICATED', 401, 'Cần đăng nhập hoặc token đã hết hạn'),
  invalidCredentials: () => new DomainError('ACC_INVALID_CREDENTIALS', 401, 'Sai email hoặc mật khẩu'),
  accountLocked: () => new DomainError('ACC_ACCOUNT_LOCKED', 423, 'Tài khoản đã bị khóa'),
  sessionExpired: () => new DomainError('ACC_SESSION_EXPIRED', 401, 'Phiên đã hết hạn, cần đăng nhập lại'),
  refreshReused: () => new DomainError('ACC_REFRESH_REUSED', 401, 'Refresh token đã bị dùng lại, phiên bị thu hồi'),
  refreshConflict: () => new DomainError('ACC_REFRESH_CONFLICT', 409, 'Refresh token vừa được xoay vòng bởi request khác'),
  tokenInvalid: () => new DomainError('ACC_TOKEN_INVALID', 400, 'Token không hợp lệ hoặc đã dùng'),
  tokenExpired: () => new DomainError('ACC_TOKEN_EXPIRED', 410, 'Token đã hết hạn'),
  passwordResetRequired: () =>
    new DomainError('ACC_PASSWORD_RESET_REQUIRED', 403, 'Tài khoản cần đặt lại mật khẩu qua liên kết đã gửi email'),
};
