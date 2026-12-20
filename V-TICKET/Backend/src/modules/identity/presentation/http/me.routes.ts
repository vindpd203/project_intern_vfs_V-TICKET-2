import { Router, type RequestHandler } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { IdentityUseCases } from '../../application/use-cases';
import type { User } from '../../domain/user';
import { authContext } from './middleware';
import { schemas } from './schemas';
import { profileView } from './views';

const etag = (user: User) => `"${user.version}"`;

/** /me/*: API-ACC-010..012, 016..018. Mọi route cần Bearer. */
export function meRoutes({ passwords, account }: IdentityUseCases, requireUser: RequestHandler): Router {
  const router = Router();
  router.use('/me', requireUser);

  router.get('/me', (_req, res) => {
    const { user } = authContext(res);
    res.set('ETag', etag(user)).json(profileView(user));
  });

  router.patch('/me', async (req, res) => {
    const match = /^"(\d+)"$/.exec(req.get('if-match') ?? '');
    if (!match) throw new DomainError('ACC_PRECONDITION_REQUIRED', 428, 'Cần header If-Match lấy từ ETag của GET /me');
    const body = schemas.profile.parse(req.body);
    const user = await account.updateFullName(authContext(res).user.id, body.fullName, Number(match[1]));
    res.set('ETag', etag(user)).json(profileView(user));
  });

  router.put('/me/password', async (req, res) => {
    const body = schemas.changePassword.parse(req.body);
    await passwords.changePassword(authContext(res), body.currentPassword, body.newPassword);
    res.status(204).end();
  });

  router.get('/me/sessions', async (_req, res) => {
    res.json(await account.listSessions(authContext(res)));
  });

  router.delete('/me/sessions', async (req, res) => {
    schemas.revokeScope.parse(req.query);
    await account.revokeOtherSessions(authContext(res));
    res.status(204).end();
  });

  router.delete('/me/sessions/:sessionId', async (req, res) => {
    const sessionId = schemas.sessionId.safeParse(req.params.sessionId);
    if (!sessionId.success) throw new DomainError('ACC_SESSION_NOT_FOUND', 404, 'Không tìm thấy phiên');
    await account.revokeSession(authContext(res).user.id, sessionId.data);
    res.status(204).end();
  });

  return router;
}
