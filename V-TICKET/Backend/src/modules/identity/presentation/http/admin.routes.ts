import { Router, type Request } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { platformScope, type RequirePermission } from '../../../../shared/presentation/http/authorization';
import type { IdentityUseCases } from '../../application/use-cases';
import { authContext } from './middleware';
import { schemas } from './schemas';

/** Id user ở URL; sai định dạng thì 404 như không tồn tại. */
export function targetUserId(req: Request): string {
  const id = schemas.userId.safeParse(req.params.userId);
  if (!id.success) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
  return id.data;
}

/** /admin/users/*: tra cứu hỗ trợ của Admin/Super Admin/Operator (scope PLATFORM). */
export function adminRoutes({ history, accountStatus, violations, roles, account }: IdentityUseCases, requirePermission: RequirePermission): Router {
  const router = Router();

  router.get('/admin/users/:userId/activity', ...requirePermission('activity.read.platform', platformScope), async (req, res) => {
    const { supportCaseId, ...q } = schemas.supportActivityQuery.parse(req.query);
    res.json(await history.readForSupport(authContext(res).user.id, targetUserId(req), 'activity', q, { supportCaseId }));
  });

  router.get(
    '/admin/users/:userId/login-history',
    ...requirePermission('login_history.read.platform', platformScope),
    async (req, res) => {
      const { supportCaseId, incidentId, ...q } = schemas.supportLoginHistoryQuery.parse(req.query);
      res.json(
        await history.readForSupport(authContext(res).user.id, targetUserId(req), 'login_history', q, {
          supportCaseId,
          incidentId,
        }),
      );
    },
  );

  router.post('/admin/users/:userId/lock', ...requirePermission('user.lock', platformScope), async (req, res) => {
    const body = schemas.adminLock.parse(req.body);
    res.json(await accountStatus.adminLock(authContext(res).user.id, targetUserId(req), body));
  });

  router.post('/admin/users/:userId/unlock', ...requirePermission('user.unlock', platformScope), async (req, res) => {
    const { reason } = schemas.adminUnlock.parse(req.body);
    res.json(await accountStatus.adminUnlock(authContext(res).user.id, targetUserId(req), reason));
  });

  router.get('/admin/violations', ...requirePermission('violation.read.platform', platformScope), async (req, res) => {
    res.json(await violations.list(authContext(res).user.id, schemas.violationQuery.parse(req.query)));
  });

  router.post('/violations', ...requirePermission('violation.report', platformScope), async (req, res) => {
    const result = await violations.report(authContext(res).user.id, schemas.violationReport.parse(req.body));
    res.status(result.merged ? 200 : 201).json(result);
  });

  router.post(
    '/admin/violations/:violationId/resolve',
    ...requirePermission('violation.resolve.platform', platformScope),
    async (req, res) => {
      const id = schemas.userId.safeParse(req.params.violationId);
      if (!id.success) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy vi phạm');
      res.json(await violations.resolve(authContext(res).user.id, id.data, schemas.violationResolve.parse(req.body)));
    },
  );

  // Scope (Own / tổ chức / nền tảng) phụ thuộc bộ lọc: RoleUseCases kiểm; route chỉ chặn chưa đăng nhập.
  router.get('/role-assignments', ...requirePermission('role_assignment.read'), async (req, res) => {
    res.json(await roles.listAssignments(authContext(res).user, schemas.assignmentsQuery.parse(req.query)));
  });

  router.get('/admin/users', ...requirePermission('user.list.platform', platformScope), async (req, res) => {
    res.json(await account.searchUsers(authContext(res).user, schemas.userSearchQuery.parse(req.query)));
  });

  router.put('/admin/roles/:roleCode/session-policy', ...requirePermission('session_policy.configure', platformScope), async (req, res) => {
    const roleCode = schemas.roleCode.parse(req.params.roleCode);
    res.json(await roles.setSessionPolicy(authContext(res).user, roleCode, schemas.sessionPolicy.parse(req.body)));
  });

  router.post('/admin/break-glass', ...requirePermission('break_glass.activate', platformScope), async (req, res) => {
    res.status(201).json(await roles.activateBreakGlass(authContext(res).user, schemas.breakGlass.parse(req.body)));
  });

  router.post('/admin/users/:userId/force-credential-reset', ...requirePermission('user.force_credential_reset', platformScope), async (req, res) => {
    const body = schemas.forceCredentialReset.parse(req.body);
    res.json(await accountStatus.forceCredentialReset(authContext(res).user.id, targetUserId(req), body));
  });

  // Quyền 046 (tổ chức) hoặc 047 (nền tảng) phụ thuộc bộ lọc: RoleUseCases kiểm; route chỉ chặn chưa đăng nhập.
  router.get('/permission-history', ...requirePermission('role_assignment.read'), async (req, res) => {
    res.json(await roles.permissionHistory(authContext(res).user, schemas.permissionHistoryQuery.parse(req.query)));
  });

  return router;
}
