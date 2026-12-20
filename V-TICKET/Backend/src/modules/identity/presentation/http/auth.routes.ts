import { Router, type RequestHandler } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { IdentityUseCases } from '../../application/use-cases';
import {
  authContext,
  bearer,
  clearRefreshCookie,
  clientInfo,
  readRefreshCookie,
  setRefreshCookie,
} from './middleware';
import { schemas } from './schemas';
import { loginView } from './views';

/** /auth/*: API-ACC-001..004, 006..009, 049. */
export function authRoutes(
  { registration, authentication, passwords }: IdentityUseCases,
  requireUser: RequestHandler,
): Router {
  const router = Router();

  router.post('/auth/register', async (req, res) => {
    const body = schemas.register.parse(req.body);
    await registration.register(body.email, body.password, body.fullName);
    res.status(202).json({ message: 'Nếu email hợp lệ, liên kết xác minh đã được gửi' });
  });

  router.post('/auth/verify-email', async (req, res) => {
    res.json(await registration.verifyEmail(schemas.verifyEmail.parse(req.body).token));
  });

  router.post('/auth/verify-email/resend', async (req, res) => {
    await registration.resendVerification(schemas.emailOnly.parse(req.body).email);
    res.status(202).json({ message: 'Nếu email cần xác minh, liên kết mới đã được gửi' });
  });

  router.post('/auth/login', async (req, res) => {
    const body = schemas.login.parse(req.body);
    const { refreshToken, user, ...tokens } = await authentication.login(body.email, body.password, clientInfo(req));
    setRefreshCookie(res, refreshToken);
    res.json({ ...tokens, user: loginView(user) });
  });

  router.post('/auth/refresh', async (req, res) => {
    // Chống CSRF bổ sung cho SameSite=Strict (validations.md: thiếu header → 403).
    if (req.get('x-requested-with') !== 'vticket') {
      throw new DomainError('GEN_FORBIDDEN', 403, 'Thiếu header X-Requested-With: vticket');
    }
    const { refreshToken, ...tokens } = await authentication.refresh(readRefreshCookie(req));
    setRefreshCookie(res, refreshToken);
    res.json(tokens);
  });

  router.post('/auth/logout', async (req, res) => {
    await authentication.logout(readRefreshCookie(req), bearer(req));
    clearRefreshCookie(res).status(204).end();
  });

  router.post('/auth/logout-all', requireUser, async (_req, res) => {
    await authentication.logoutAll(authContext(res).user.id);
    clearRefreshCookie(res).status(204).end();
  });

  router.post('/auth/password/forgot', async (req, res) => {
    await passwords.forgotPassword(schemas.emailOnly.parse(req.body).email);
    res.status(202).json({ message: 'Nếu email tồn tại, liên kết đặt lại đã được gửi' });
  });

  router.post('/auth/password/reset', async (req, res) => {
    const body = schemas.reset.parse(req.body);
    await passwords.resetPassword(body.token, body.newPassword);
    res.status(204).end();
  });

  return router;
}
