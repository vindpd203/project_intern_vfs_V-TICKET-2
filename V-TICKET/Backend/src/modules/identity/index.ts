import { Router } from 'express';
import type { Queryable } from '../../shared/infrastructure/database/postgres';
import type { ApprovalSubjectPort, IdentityDeps } from './application/ports';
import { reposOn } from './infrastructure/persistence/pg-identity.unit-of-work';
import { createUseCases } from './application/use-cases';
import { adminRoutes } from './presentation/http/admin.routes';
import { authRoutes } from './presentation/http/auth.routes';
import { meRoutes } from './presentation/http/me.routes';
import { organizationRoutes } from './presentation/http/organization.routes';
import { authContext, createRequireUser } from './presentation/http/middleware';
import { createRequirePermission } from '../../shared/presentation/http/authorization';

export type { ApprovalSubjectPort, ApprovalSubjectSnapshot, AuthContext, IdentityDeps } from './application/ports';
export { authContext } from './presentation/http/middleware';
export { identityConsumers } from './infrastructure/events/identity-consumers';

/** Job hằng ngày ẩn danh hóa tài khoản hết thời gian chờ xóa (BR-ACC-042). */
export const ACCOUNT_DELETION_QUEUE = 'identity.account-deletion';
/** Job định kỳ: hết hạn phê duyệt (BR-ACC-055), chuyển quyền sở hữu (BR-ACC-046), kết thúc break-glass (BR-ACC-031). */
export const IDENTITY_MAINTENANCE_QUEUE = 'identity.maintenance';

/**
 * Cửa vào duy nhất của MOD-01 cho phần còn lại của hệ thống.
 * Module khác bảo vệ API bằng `requirePermission(code, scopeResolver)` + `authContext(res)`, không import sâu vào identity.
 */
export function createIdentityModule(deps: IdentityDeps) {
  const useCases = createUseCases(deps);
  const requireUser = createRequireUser(useCases.authentication);
  const requirePermission = createRequirePermission(requireUser, (res, permission, scope) =>
    useCases.authentication.authorize(authContext(res).user, permission, scope),
  );
  const router = Router().use(
    authRoutes(useCases, requirePermission, deps.rateLimiter),
    meRoutes(useCases, requirePermission),
    adminRoutes(useCases, requirePermission),
    organizationRoutes(useCases, requirePermission),
  );
  // IdentityQueryService (BR-ACC-039/040): module khác đọc hồ sơ cá nhân hóa qua đây, không đọc bảng.
  const queries = {
    getSeatingProfile: (userId: string) => useCases.preferences.seatingProfile(userId),
    getNotificationPreferences: (userId: string) => useCases.preferences.notifications(userId),
  };
  // Engine phê duyệt cho module khác (BR-ACC-052): đăng ký đối tượng; hủy request khi đối tượng đổi phiên bản (trong TX của module đó).
  const approvals = {
    registerSubject: (port: ApprovalSubjectPort) => useCases.approvals.register(port),
    cancelForSubject: (tx: Queryable, subjectType: string, subjectId: string, actorId: string, reason: string) =>
      useCases.approvals.cancelForSubject(reposOn(tx), subjectType, subjectId, actorId, reason),
  };
  // Ba việc độc lập (transaction riêng): một việc lỗi không chặn việc khác; vẫn ném để job bị đánh dấu lỗi và chạy lại.
  const maintenance = async () => {
    const settled = await Promise.allSettled([
      useCases.approvals.expireDue(),
      useCases.organizations.expireTransfers(),
      useCases.roles.endDueBreakGlass(),
    ]);
    const failed = settled.flatMap((r) => (r.status === 'rejected' ? [r.reason] : []));
    if (failed.length) throw new AggregateError(failed, 'identity maintenance: một số việc lỗi');
    const [approvalsExpired, transfersExpired, breakGlassEnded] = settled.map((r) => (r as PromiseFulfilledResult<number>).value);
    return { approvalsExpired, transfersExpired, breakGlassEnded };
  };
  return { useCases, requireUser, requirePermission, router, queries, approvals, maintenance };
}
