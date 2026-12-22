import { Router, type Request } from 'express';
import type { RequirePermission } from '../../../../shared/presentation/http/authorization';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { IdentityUseCases } from '../../application/use-cases';
import type { User } from '../../domain/user';
import { authContext, clientInfo, ifMatch } from './middleware';
import { schemas } from './schemas';
import { profileView } from './views';

const etag = (user: User) => `"${user.version}"`;
/** /me/*: API-ACC-010..012, 016..018, 042. Mọi route cần Bearer và quyền Own (PERM-ACC-006..010). */
export function meRoutes({ passwords, account, history, accountStatus, preferences }: IdentityUseCases, requirePermission: RequirePermission): Router {
  const router = Router();

  router.get('/me', ...requirePermission('profile.read.own'), async (_req, res) => {
    const { user } = authContext(res);
    const pendingClosure = user.status === 'PENDING_DELETION' ? await accountStatus.pendingClosure(user.id) : null;
    res.set('ETag', etag(user)).json({ ...profileView(user), ...(pendingClosure && { pendingClosure }) });
  });

  router.post('/me/account-closure', ...requirePermission('account.close.own'), async (req, res) => {
    const body = schemas.accountClosure.parse(req.body);
    res.status(202).json(await accountStatus.requestClosure(authContext(res), body, clientInfo(req)));
  });

  router.post('/me/account-closure/:requestId/cancel', ...requirePermission('account.close.own'), async (req, res) => {
    const id = schemas.closureRequestId.safeParse(req.params.requestId);
    if (!id.success) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy yêu cầu');
    res.json(await accountStatus.cancelClosure(authContext(res).user.id, id.data));
  });

  router.patch('/me', ...requirePermission('profile.update.own'), async (req, res) => {
    const body = schemas.profile.parse(req.body);
    const { user, emailChangeRequested } = await account.updateProfile(authContext(res).user.id, body, ifMatch(req), clientInfo(req));
    res.set('ETag', etag(user));
    // EC-ACC-015: đổi email luôn 202 cùng thông điệp, không lộ email đích đã có chủ hay chưa.
    if (emailChangeRequested) res.status(202).json({ ...profileView(user), message: 'Kiểm tra hộp thư email mới để xác nhận' });
    else res.json(profileView(user));
  });

  router.get('/me/preferences', ...requirePermission('profile_preference.manage.own'), async (_req, res) => {
    const { preferences: body, version } = await preferences.get(authContext(res).user.id);
    res.set('ETag', `"${version}"`).json(body);
  });

  router.put('/me/preferences', ...requirePermission('profile_preference.manage.own'), async (req, res) => {
    const body = schemas.preferences.parse(req.body);
    const saved = await preferences.update(authContext(res).user.id, body, ifMatch(req));
    res.set('ETag', `"${saved.version}"`).json(saved.preferences);
  });

  router.get('/me/notification-preferences', ...requirePermission('notification_preference.manage.own'), async (_req, res) => {
    res.json(await preferences.notifications(authContext(res).user.id));
  });

  router.put('/me/notification-preferences', ...requirePermission('notification_preference.manage.own'), async (req, res) => {
    const { items } = schemas.notificationPreferences.parse(req.body);
    res.json(await preferences.updateNotifications(authContext(res).user.id, items));
  });

  router.get('/me/permissions', ...requirePermission('role_assignment.read'), async (_req, res) => {
    res.json(await account.listPermissions(authContext(res).user.id));
  });

  router.get('/me/activity', ...requirePermission('activity.read.own'), async (req, res) => {
    res.json(await history.listActivity(authContext(res).user.id, schemas.activityQuery.parse(req.query)));
  });

  router.get('/me/login-history', ...requirePermission('login_history.read.own'), async (req, res) => {
    res.json(await history.listLoginHistory(authContext(res).user.id, schemas.loginHistoryQuery.parse(req.query)));
  });

  router.post(
    '/me/login-history/:entryId/confirm',
    ...requirePermission('session.manage.own'),
    async (req, res) => {
      const entryId = schemas.loginEntryId.safeParse(req.params.entryId);
      if (!entryId.success) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy lần đăng nhập');
      const { result } = schemas.loginConfirm.parse(req.body);
      res.json(await account.confirmLogin(authContext(res).user.id, entryId.data, result));
    },
  );

  router.get('/me/devices', ...requirePermission('device.manage.own'), async (_req, res) => {
    res.json(await account.listDevices(authContext(res)));
  });

  const deviceParam = (req: Request) => {
    const id = schemas.deviceId.safeParse(req.params.deviceId);
    if (!id.success) throw new DomainError('ACC_DEVICE_NOT_FOUND', 404, 'Không tìm thấy thiết bị');
    return id.data;
  };

  router.patch('/me/devices/:deviceId', ...requirePermission('device.manage.own'), async (req, res) => {
    const { name } = schemas.deviceName.parse(req.body);
    res.json(await account.renameDevice(authContext(res).user.id, deviceParam(req), name));
  });

  router.delete('/me/devices/:deviceId', ...requirePermission('device.manage.own'), async (req, res) => {
    await account.removeDevice(authContext(res).user.id, deviceParam(req));
    res.status(204).end();
  });

  router.put('/me/password', ...requirePermission('password.change.own'), async (req, res) => {
    const body = schemas.changePassword.parse(req.body);
    await passwords.changePassword(authContext(res), body.currentPassword, body.newPassword, clientInfo(req));
    res.status(204).end();
  });

  router.get('/me/sessions', ...requirePermission('session.manage.own'), async (_req, res) => {
    res.json(await account.listSessions(authContext(res)));
  });

  router.delete('/me/sessions', ...requirePermission('session.manage.own'), async (req, res) => {
    schemas.revokeScope.parse(req.query);
    await account.revokeOtherSessions(authContext(res));
    res.status(204).end();
  });

  router.delete('/me/sessions/:sessionId', ...requirePermission('session.manage.own'), async (req, res) => {
    const sessionId = schemas.sessionId.safeParse(req.params.sessionId);
    if (!sessionId.success) throw new DomainError('ACC_SESSION_NOT_FOUND', 404, 'Không tìm thấy phiên');
    await account.revokeSession(authContext(res).user.id, sessionId.data);
    res.status(204).end();
  });

  return router;
}
