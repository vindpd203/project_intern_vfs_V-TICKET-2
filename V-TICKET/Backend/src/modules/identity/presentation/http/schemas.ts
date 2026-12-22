import { z } from 'zod';
import { ADMIN_LOCK_REASONS } from '../../domain/user';
import {
  ACCESSIBILITY_NEEDS,
  EVENT_CATEGORIES,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  SEAT_ZONES,
} from '../../domain/preferences';

// Chỉ kiểm tra định dạng ở biên; chính sách mật khẩu (BR-ACC-002) kiểm tra ở domain.
// strictObject: field lạ (ví dụ `role`) bị từ chối, không tự nâng quyền được.
const email = z.string().trim().pipe(z.email()); // BR-ACC-001: bỏ khoảng trắng trước khi kiểm tra
const password = z.string().min(1).max(1024); // chặn input quá lớn trước khi băm
const fullName = z.string().trim().min(1).max(100);
const token = z.string().min(1).max(200);
const caseRef = z.string().trim().min(1).max(64);
const reason500 = z.string().trim().min(10).max(500);
const roleCode = z.string().regex(/^[A-Z_]+$/).max(30);
const subjectType = z.string().regex(/^[A-Z][A-Z0-9_]{2,63}$/);
const scopeType = z.enum(['ORGANIZATION', 'VENUE', 'EVENT', 'PERFORMANCE']);
const orgProfile = z.strictObject({
  name: z.string().trim().min(1).max(200),
  legalName: z.string().trim().min(1).max(200),
  taxCode: z.string().regex(/^[0-9]{10}([0-9]{3})?$/),
  type: z.enum(['COMPANY', 'INDIVIDUAL', 'NON_PROFIT']),
  contactEmail: email,
  contactPhone: z.string().trim().max(20).optional(),
  address: z.string().trim().max(500).optional(),
});
const history = {
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
};
const activityQuery = z.strictObject({ ...history, type: z.string().regex(/^[a-z_]+(\.[a-z_]+)*$/).optional() });
const loginHistoryQuery = z.strictObject({
  ...history,
  result: z.enum(['SUCCESS', 'FAILED', 'CHALLENGED', 'BLOCKED']).optional(),
});

const vnd = z.number().int().min(0).max(1_000_000_000);
const unique = <T extends z.ZodType>(item: T, max: number) =>
  z.array(item).max(max).refine((a) => new Set(a).size === a.length, 'Giá trị bị trùng');

const evidenceRef = z.string().regex(/^[a-z_]+:[\w-]{1,64}$/, 'Bằng chứng dạng <loại>:<id>');

export const schemas = {
  userSearchQuery: z.strictObject({
    q: z.string().trim().max(200).optional(),
    status: z.enum(['PENDING_VERIFICATION', 'ACTIVE', 'LOCKED', 'PENDING_DELETION']).optional(),
    role: roleCode.optional(),
    organizationId: z.uuid().optional(),
    emailVerified: z.stringbool().optional(),
    phoneVerified: z.stringbool().optional(),
    hasOpenViolation: z.stringbool().optional(),
    createdFrom: z.coerce.date().optional(),
    createdTo: z.coerce.date().optional(),
    lastLoginFrom: z.coerce.date().optional(),
    lastLoginTo: z.coerce.date().optional(),
    cursor: z.string().max(200).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    supportCaseId: caseRef.optional(),
    incidentId: caseRef.optional(),
  }),
  // Chỉ đường dẫn nội bộ (chống open redirect): bắt đầu bằng một '/', không '//' hay '/\\'.
  oauthStart: z.strictObject({ returnUrl: z.string().max(500).regex(/^\/(?![/\\])[^\s]*$/).optional() }),
  resendReactivation: z.strictObject({ email }),
  sessionPolicy: z.strictObject({
    maxActiveSessions: z.number().int().min(1).max(20),
    onLimit: z.enum(['REVOKE_OLDEST', 'DENY_NEW']),
  }),
  breakGlass: z.strictObject({
    reason: z.string().trim().min(10).max(1000),
    durationMinutes: z.number().int().min(1).max(60),
  }),
  assignmentsQuery: z.strictObject({
    userId: z.uuid().optional(),
    organizationId: z.uuid().optional(),
    status: z.enum(['ACTIVE', 'REVOKED', 'EXPIRED']).optional(),
    cursor: z.uuid().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
  forceCredentialReset: z
    .strictObject({ password: z.boolean(), mfa: z.boolean().default(false), supportCaseId: z.string().trim().min(1).max(64) })
    .refine((b) => b.password || b.mfa, { message: 'Chọn ít nhất mật khẩu hoặc 2FA', path: ['password'] }),
  permissionHistoryQuery: z.strictObject({
    organizationId: z.uuid().optional(),
    userId: z.uuid().optional(),
    roleCode: roleCode.optional(),
    from: z.coerce.date(),
    to: z.coerce.date(),
    cursor: z.string().max(200).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
  violationQuery: z.strictObject({
    status: z.enum(['OPEN', 'ACTIONED', 'DISMISSED']).optional(),
    category: z.enum(['BOT', 'SCALPING', 'FRAUD', 'ABUSE', 'ACCOUNT_SHARING', 'OTHER']).optional(),
    severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    source: z.enum(['MANUAL_REPORT', 'FAE_RISK', 'AIM_ANOMALY', 'SUPPORT_CASE']).optional(),
    userId: z.uuid().optional(),
    cursor: z.string().max(200).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
  violationReport: z.strictObject({
    userId: z.uuid(),
    category: z.enum(['BOT', 'SCALPING', 'FRAUD', 'ABUSE', 'ACCOUNT_SHARING', 'OTHER']),
    description: z.string().trim().min(20).max(2000),
    evidenceRefs: z.array(evidenceRef).max(20).default([]),
    eventId: z.uuid().optional(),
  }),
  violationResolve: z.strictObject({
    action: z.enum(['DISMISS', 'WARN', 'LOCK']),
    reason: z.string().trim().min(10).max(500),
    supportCaseId: z.string().trim().min(1).max(64).optional(),
  }),
  ownershipTransfer: z.strictObject({
    toUserId: z.uuid(),
    stepUpToken: z.string().min(1).max(200),
    message: z.string().trim().max(500).optional(),
  }),
  transferDecision: z.strictObject({ decision: z.enum(['ACCEPT', 'DECLINE']) }),
  // API-ACC-053 (validations §5). shortcut: tỉnh/thành và venue chưa đối chiếu danh mục (chưa có MOD-02), làm khi có service của MOD-02.
  preferences: z.strictObject({
    preferredCategories: unique(z.enum(EVENT_CATEGORIES), 10),
    preferredProvinces: unique(z.string().trim().min(1).max(64), 10),
    preferredVenueIds: unique(z.uuid(), 20),
    priceRange: z.strictObject({ minVnd: vnd, maxVnd: vnd }).nullable(),
    seatPreference: z.strictObject({
      zone: z.enum(SEAT_ZONES).nullable(),
      aisle: z.boolean(),
      defaultPartySize: z.number().int().min(1).max(6),
    }),
    accessibilityNeeds: unique(z.enum(ACCESSIBILITY_NEEDS), 5),
    accessibilityConsent: z.boolean(),
    personalizationConsent: z.boolean(),
  }),
  notificationPreferences: z.strictObject({
    items: z
      .array(z.strictObject({ category: z.enum(NOTIFICATION_CATEGORIES), channel: z.enum(NOTIFICATION_CHANNELS), enabled: z.boolean() }))
      .min(1)
      .max(40),
  }),
  register: z.strictObject({ email, password, fullName, phone: z.string().trim().min(8).max(20).optional(), acceptTerms: z.literal(true) }),
  // spec v2: `identifier` (email hoặc SĐT đã xác minh); trường `email` cũ vẫn nhận.
  login: z.union([
    z.strictObject({ email, password }),
    z.strictObject({ identifier: z.string().trim().min(1).max(254), password }),
  ]),
  emailOnly: z.strictObject({ email }),
  verifyEmail: z.strictObject({ token }),
  reset: z.strictObject({ token, newPassword: password }),
  changePassword: z.strictObject({ currentPassword: password, newPassword: password }),
  profile: z
    .strictObject({
      fullName: fullName.optional(),
      phone: z.string().trim().min(8).max(20).optional(),
      locale: z.enum(['vi', 'en']).optional(),
      email: email.optional(),
      currentPassword: z.string().min(1).max(200).optional(),
    })
    .refine((b) => b.email === undefined || b.currentPassword !== undefined, { message: 'Đổi email cần currentPassword', path: ['currentPassword'] }),
  revokeScope: z.strictObject({ scope: z.literal('others') }),
  sessionId: z.uuid(),
  otpSend: z.strictObject({
    purpose: z.enum(['LOGIN', 'PHONE_VERIFY', 'STEP_UP', 'SESSION_RESCUE']),
    channel: z.enum(['SMS', 'EMAIL']),
    phone: z.string().trim().min(8).max(20).optional(),
    email: email.optional(),
  }),
  otpVerify: z.strictObject({ otpId: z.uuid(), code: z.string().regex(/^[0-9]{6}$/) }),
  userId: z.uuid(),
  deviceId: z.uuid(),
  deviceName: z.strictObject({ name: z.string().trim().min(1).max(100) }),
  loginEntryId: z.string().regex(/^[1-9][0-9]{0,18}$/),
  loginConfirm: z.strictObject({ result: z.enum(['CONFIRMED', 'DENIED']) }),
  activityQuery,
  loginHistoryQuery,
  // API-ACC-041: Admin/Operator xem lịch sử user khác phải gắn hồ sơ hỗ trợ (BR-ACC-057).
  supportActivityQuery: activityQuery.extend({ supportCaseId: caseRef }),
  adminLock: z.strictObject({
    reasonCode: z.enum(ADMIN_LOCK_REASONS),
    reason: z.string().trim().min(10).max(500),
    supportCaseId: caseRef.optional(),
  }),
  adminUnlock: z.strictObject({ reason: z.string().trim().min(10).max(500) }),
  accountClosure: z.strictObject({
    type: z.enum(['LOCK', 'DELETE']),
    reason: z.string().trim().max(500).optional(),
    password: password.optional(),
    stepUpToken: token.optional(),
  }),
  closureRequestId: z.uuid(),
  // Tài khoản tạo qua Google chưa có mật khẩu: bỏ trống `password`.
  reactivate: z.strictObject({ token, password: password.optional() }),
  oauthCallback: z.strictObject({ code: z.string().min(1).max(2000), state: z.string().min(1).max(200) }),
  oauthLink: z.strictObject({ linkToken: z.string().min(1).max(2000), password }),
  organization: orgProfile,
  organizationPatch: orgProfile.partial().refine((p) => Object.keys(p).length > 0, 'Cần ít nhất một trường'),
  organizationStatus: z.strictObject({ action: z.enum(['SUSPEND', 'REACTIVATE']), reason: reason500 }),
  memberQuery: z.object({ cursor: z.uuid().optional(), limit: history.limit, role: z.string().max(30).optional() }),
  invitation: z.strictObject({ email, role: z.string().max(30), scopeType, scopeId: z.uuid().optional() }),
  memberStatus: z.strictObject({ status: z.enum(['SUSPENDED', 'ACTIVE']), reason: reason500 }),
  roleAssignment: z.strictObject({
    userId: z.uuid(),
    role: z.string().max(30),
    scopeType: z.enum(['PLATFORM', 'ORGANIZATION', 'VENUE', 'EVENT', 'PERFORMANCE']),
    scopeId: z.uuid().optional(),
    expiresAt: z.coerce.date().optional(),
    reason: z.string().trim().max(500).optional(),
  }),
  optionalReason: z.object({ reason: z.string().trim().max(1000).optional() }),
  rolesQuery: z.object({ includePermissions: z.enum(['true', 'false']).optional() }),
  permissionsQuery: z.object({ module: z.string().max(10).optional(), q: z.string().max(100).optional() }),
  permissionChange: z.strictObject({
    roleCode: z.string().max(30),
    add: z.array(z.string().max(100)).max(50).default([]),
    remove: z.array(z.string().max(100)).max(50).default([]),
    reason: z.string().trim().min(10).max(1000),
  }),
  approvalsQuery: z.object({
    view: z.enum(['TO_DECIDE', 'MINE', 'HISTORY']).default('TO_DECIDE'),
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED']).optional(),
    subjectType: z.string().max(50).optional(),
    cursor: history.cursor,
    limit: history.limit,
  }),
  subjectType,
  roleCode,
  approvalSubmission: z.strictObject({
    subjectType,
    subjectId: z.uuid(),
    reason: z.string().trim().min(1).max(1000).optional(),
  }),
  approvalPolicy: z.strictObject({
    levelCount: z.union([z.literal(1), z.literal(2)]),
    level1ApproverPermission: z.string().min(1).max(100),
    level2ApproverPermission: z.string().min(1).max(100).optional(),
    twoLevelThresholdVnd: z.number().int().min(0).max(1e13).optional(),
    ttlHours: z.number().int().min(1).max(720),
    stepUpToken: token,
  }),
  approvalDecision: z.strictObject({
    level: z.number().int().min(1).max(2),
    decision: z.enum(['APPROVE', 'REJECT']),
    reason: z.string().trim().max(1000).optional(),
    stepUpToken: token.optional(),
  }),
  supportLoginHistoryQuery: loginHistoryQuery
    .extend({ supportCaseId: caseRef.optional(), incidentId: caseRef.optional() })
    .refine((q) => q.supportCaseId || q.incidentId, { message: 'Cần supportCaseId hoặc incidentId', path: ['supportCaseId'] }),
};
