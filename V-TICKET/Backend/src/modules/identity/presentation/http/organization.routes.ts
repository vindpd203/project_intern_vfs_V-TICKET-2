import { Router, type Request } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { paramScope, platformScope, type RequirePermission } from '../../../../shared/presentation/http/authorization';
import type { IdentityUseCases } from '../../application/use-cases';
import { authContext, idempotencyKey, ifMatch } from './middleware';
import { schemas } from './schemas';

const org = paramScope('ORGANIZATION', 'orgId');

const uuidParam = (req: Request, name: string) => {
  const id = schemas.userId.safeParse(req.params[name]);
  if (!id.success) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
  return id.data;
};

/** Tổ chức, thành viên, lời mời, gán role, role-permission, hộp phê duyệt (API-ACC-022..033, 066..069, 075..078). */
export function organizationRoutes(
  { organizations, roles, approvals }: IdentityUseCases,
  requirePermission: RequirePermission,
): Router {
  const router = Router();

  router.post('/organizations', ...requirePermission('organization.create'), async (req, res) => {
    const body = schemas.organization.parse(req.body);
    res.status(201).json(await organizations.create(authContext(res).user, body));
  });

  router.get('/organizations/:orgId', ...requirePermission('organization.read', org), async (req, res) => {
    const found = await organizations.get(String(req.params.orgId));
    res.set('ETag', `"${found.version}"`).json(found);
  });

  router.patch('/organizations/:orgId', ...requirePermission('organization.update.organization', org), async (req, res) => {
    const match = /^"(\d+)"$/.exec(req.get('if-match') ?? '');
    if (!match) throw new DomainError('ACC_PRECONDITION_REQUIRED', 428, 'Cần header If-Match lấy từ ETag của GET tổ chức');
    const body = schemas.organizationPatch.parse(req.body);
    const updated = await organizations.update(authContext(res).user, String(req.params.orgId), body, Number(match[1]));
    res.set('ETag', `"${updated.version}"`).json(updated);
  });

  router.post('/admin/organizations/:orgId/status', ...requirePermission('organization.suspend', platformScope), async (req, res) => {
    const { action, reason } = schemas.organizationStatus.parse(req.body);
    res.json(await organizations.changeStatus(authContext(res).user.id, uuidParam(req, 'orgId'), action, reason));
  });

  router.get('/organizations/:orgId/members', ...requirePermission('member.read.organization', org), async (req, res) => {
    res.json(await organizations.listMembers(String(req.params.orgId), schemas.memberQuery.parse(req.query)));
  });

  router.post('/organizations/:orgId/invitations', ...requirePermission('member.invite.organization', org), async (req, res) => {
    const body = schemas.invitation.parse(req.body);
    res.status(201).json(await organizations.invite(authContext(res).user.id, String(req.params.orgId), body));
  });

  router.post('/invitations/:token/accept', ...requirePermission('invitation.respond.own'), async (req, res) => {
    res.json(await organizations.respondInvitation(authContext(res).user, String(req.params.token), true));
  });

  router.post('/invitations/:token/decline', ...requirePermission('invitation.respond.own'), async (req, res) => {
    res.json(await organizations.respondInvitation(authContext(res).user, String(req.params.token), false));
  });

  router.post(
    '/organizations/:orgId/ownership-transfers',
    ...requirePermission('organization.transfer_ownership.organization', org),
    async (req, res) => {
      const body = schemas.ownershipTransfer.parse(req.body);
      res.status(201).json(await organizations.initiateTransfer(authContext(res).user, String(req.params.orgId), body));
    },
  );

  router.post('/ownership-transfers/:transferId/respond', ...requirePermission('organization.ownership.accept.own'), async (req, res) => {
    const { decision } = schemas.transferDecision.parse(req.body);
    res.json(await organizations.respondTransfer(authContext(res).user, uuidParam(req, 'transferId'), decision));
  });

  router.post(
    '/organizations/:orgId/ownership-transfers/:transferId/cancel',
    ...requirePermission('organization.transfer_ownership.organization', org),
    async (req, res) => {
      res.json(await organizations.cancelTransfer(authContext(res).user, String(req.params.orgId), uuidParam(req, 'transferId')));
    },
  );

  router.delete('/organizations/:orgId/members/:userId', ...requirePermission('member.remove.organization', org), async (req, res) => {
    await organizations.removeMember(authContext(res).user.id, String(req.params.orgId), uuidParam(req, 'userId'));
    res.status(204).end();
  });

  router.patch('/organizations/:orgId/members/:userId', ...requirePermission('member.suspend.organization', org), async (req, res) => {
    const { status, reason } = schemas.memberStatus.parse(req.body);
    res.json(await organizations.setMemberStatus(authContext(res).user.id, String(req.params.orgId), uuidParam(req, 'userId'), status, reason));
  });

  // Quyền cụ thể (PERM-ACC-021/022/023) phụ thuộc role + scope trong body/assignment: RoleUseCases kiểm. Route chỉ cần đăng nhập.
  router.post('/role-assignments', ...requirePermission('role_assignment.read'), async (req, res) => {
    const result = await roles.assign(authContext(res).user, schemas.roleAssignment.parse(req.body));
    res.status(result.accepted ? 202 : 201).json(result.body);
  });

  router.delete('/role-assignments/:assignmentId', ...requirePermission('role_assignment.read'), async (req, res) => {
    const { reason } = schemas.optionalReason.parse(req.body ?? {});
    const pending = await roles.revoke(authContext(res).user, uuidParam(req, 'assignmentId'), reason);
    if (pending) res.status(202).json(pending);
    else res.status(204).end();
  });

  router.get('/roles', ...requirePermission('role.read'), async (req, res) => {
    const { includePermissions } = schemas.rolesQuery.parse(req.query);
    res.json(await roles.listRoles(includePermissions === 'true'));
  });

  router.get('/permissions', ...requirePermission('role.read'), async (req, res) => {
    res.json(await roles.listPermissions(schemas.permissionsQuery.parse(req.query)));
  });

  router.post('/admin/role-permission-changes', ...requirePermission('role.configure', platformScope), async (req, res) => {
    res.status(202).json(await roles.requestPermissionChange(authContext(res).user, schemas.permissionChange.parse(req.body)));
  });

  router.get('/approvals', ...requirePermission('approval.read'), async (req, res) => {
    res.json(await approvals.list(authContext(res).user, schemas.approvalsQuery.parse(req.query)));
  });

  router.post('/approvals', ...requirePermission('approval.request'), async (req, res) => {
    const key = idempotencyKey(req);
    res.status(201).json(await approvals.submit(authContext(res).user, schemas.approvalSubmission.parse(req.body), key));
  });

  router.get('/admin/approval-policies', ...requirePermission('approval_policy.read', platformScope), async (_req, res) => {
    res.json(await approvals.policies());
  });

  router.put('/admin/approval-policies/:subjectType', ...requirePermission('approval_policy.configure', platformScope), async (req, res) => {
    const subjectType = schemas.subjectType.parse(req.params.subjectType);
    const saved = await approvals.updatePolicy(authContext(res).user, subjectType, ifMatch(req), schemas.approvalPolicy.parse(req.body));
    res.set('ETag', `"${saved.version}"`).json(saved);
  });

  router.get('/approvals/:approvalRequestId', ...requirePermission('approval.read'), async (req, res) => {
    res.json(await approvals.get(authContext(res).user, uuidParam(req, 'approvalRequestId')));
  });

  router.post('/approvals/:approvalRequestId/decisions', ...requirePermission('approval.decide'), async (req, res) => {
    const body = schemas.approvalDecision.parse(req.body);
    res.json(await approvals.decide(authContext(res).user, uuidParam(req, 'approvalRequestId'), body));
  });

  router.post('/approvals/:approvalRequestId/cancel', ...requirePermission('approval.cancel.own'), async (req, res) => {
    const { reason } = schemas.optionalReason.parse(req.body ?? {});
    res.json(await approvals.cancel(authContext(res).user, uuidParam(req, 'approvalRequestId'), reason));
  });

  return router;
}
