import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import type { RateLimiter } from '../../../../shared/application/rate-limiter';
import { publicRoute, type RequirePermission } from '../../../../shared/presentation/http/authorization';
import { byIp, rateLimit, type RateRule } from '../../../../shared/presentation/http/rate-limit';
import { RATE_LIMITS } from '../../domain/identity-policy';
import { normalizeEmail } from '../../domain/user';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { IdentityUseCases } from '../../application/use-cases';
import {
  authContext,
  bearer,
  clearRefreshCookie,
  clientInfo,
  readRefreshCookie,
  setDeviceCookie,
  setOAuthCookie,
  setRefreshCookie,
  takeOAuthCookie,
} from './middleware';
import { OAUTH_TTL_SECONDS, type OAuthState } from '../../application/use-cases/google';
import type { LoginOutcome } from '../../application/use-cases/authentication';

/** Phản hồi đăng nhập (API-ACC-004): cookie refresh, cookie thiết bị khi vừa cấp, body không chứa khóa. */
export function sendSession(res: Response, session: Exclude<LoginOutcome, { challengeRequired: true }>, extra: object = {}) {
  const { refreshToken, user, deviceKey, ...tokens } = session;
  setRefreshCookie(res, refreshToken);
  if (deviceKey) setDeviceCookie(res, deviceKey);
  res.json({ ...tokens, user: loginView(user), ...extra });
}
import { schemas } from './schemas';
import { loginView } from './views';

/** /auth/*: API-ACC-001..004, 006..009, 049. Công khai trừ logout-all; `/auth/logout` dùng cookie refresh, không cần Bearer. */
export function authRoutes(
  { registration, authentication, passwords, otp, accountStatus, google }: IdentityUseCases,
  requirePermission: RequirePermission,
  limiter: RateLimiter,
): Router {
  const router = Router();
  const limit = (...rules: RateRule[]) => rateLimit(limiter, 'ACC_RATE_LIMITED', ...rules);
  const rule = (name: keyof typeof RATE_LIMITS, key: RateRule['key']): RateRule => {
    const [max, windowSeconds] = RATE_LIMITS[name];
    return { name, limit: max, windowSeconds, key };
  };
  const bodyEmail: RateRule['key'] = (req) => {
    const id = req.body?.email ?? req.body?.identifier;
    return typeof id === 'string' ? normalizeEmail(id) : undefined;
  };
  const refreshKey: RateRule['key'] = (req) => {
    const cookie = readRefreshCookie(req);
    return cookie ? createHash('sha256').update(cookie).digest('base64url') : undefined;
  };

  router.post('/auth/register', publicRoute, limit(rule('registerPerIp', byIp)), async (req, res) => {
    const body = schemas.register.parse(req.body);
    await registration.register(body.email, body.password, body.fullName, body.phone);
    res.status(202).json({ message: 'Nếu email hợp lệ, liên kết xác minh đã được gửi' });
  });

  router.post('/auth/verify-email', publicRoute, async (req, res) => {
    res.json(await registration.verifyEmail(schemas.verifyEmail.parse(req.body).token));
  });

  router.post('/auth/verify-email/resend', publicRoute, async (req, res) => {
    await registration.resendVerification(schemas.emailOnly.parse(req.body).email);
    res.status(202).json({ message: 'Nếu email cần xác minh, liên kết mới đã được gửi' });
  });

  router.post('/auth/login', publicRoute, limit(rule('loginPerIp', byIp), rule('loginPerEmail', bodyEmail)), async (req, res) => {
    const body = schemas.login.parse(req.body);
    const identifier = 'email' in body ? body.email : body.identifier;
    const outcome = await authentication.login(identifier, body.password, clientInfo(req));
    if ('challengeRequired' in outcome) return void res.json(outcome); // BR-ACC-044: rủi ro HIGH → OTP email
    sendSession(res, outcome);
  });

  router.post('/auth/refresh', publicRoute, limit(rule('refreshPerSession', refreshKey)), async (req, res) => {
    // Chống CSRF bổ sung cho SameSite=Strict (validations.md: thiếu header → 403).
    if (req.get('x-requested-with') !== 'vticket') {
      throw new DomainError('GEN_FORBIDDEN', 403, 'Thiếu header X-Requested-With: vticket');
    }
    const { refreshToken, ...tokens } = await authentication.refresh(readRefreshCookie(req));
    setRefreshCookie(res, refreshToken);
    res.json(tokens);
  });

  router.post('/auth/logout', publicRoute, async (req, res) => {
    await authentication.logout(readRefreshCookie(req), bearer(req));
    clearRefreshCookie(res).status(204).end();
  });

  router.post('/auth/logout-all', ...requirePermission('auth.logout_all.own'), async (_req, res) => {
    await authentication.logoutAll(authContext(res).user.id);
    clearRefreshCookie(res).status(204).end();
  });

  // API-ACC-044/045: một endpoint cho cả mục đích công khai và mục đích cần Bearer (PHONE_VERIFY, STEP_UP — quyền Own `otp.send`).
  const optionalAuth = async (req: Request) => {
    const token = bearer(req);
    return token ? authentication.authenticate(token) : null;
  };

  // FEAT-ACC-017: 404 khi chưa cấu hình Google (GoogleLoginUseCases.provider).
  router.get('/auth/oauth/google/start', publicRoute, limit(rule('loginPerIp', byIp)), (req, res) => {
    const { url, oauth } = google.start(schemas.oauthStart.parse(req.query).returnUrl);
    setOAuthCookie(res, oauth, OAUTH_TTL_SECONDS);
    res.redirect(302, url);
  });

  router.post('/auth/oauth/google/callback', publicRoute, limit(rule('loginPerIp', byIp)), async (req, res) => {
    const body = schemas.oauthCallback.parse(req.body);
    const oauth = takeOAuthCookie<OAuthState>(req, res);
    const outcome = await google.callback(oauth, body, clientInfo(req));
    const returnUrl = oauth?.returnUrl ?? null;
    if ('linkRequired' in outcome) return void res.status(409).json({ code: 'ACC_OAUTH_LINK_REQUIRED', ...outcome, returnUrl });
    if ('challengeRequired' in outcome) return void res.json({ ...outcome, returnUrl });
    sendSession(res, outcome, { returnUrl });
  });

  router.post('/auth/oauth/google/link', publicRoute, limit(rule('loginPerIp', byIp)), async (req, res) => {
    const body = schemas.oauthLink.parse(req.body);
    const outcome = await google.link(body.linkToken, body.password, clientInfo(req));
    if ('challengeRequired' in outcome) return void res.json(outcome);
    sendSession(res, outcome);
  });

  // Gửi lại link mở lại tài khoản tự khóa (bổ sung ngoài API-ACC-001..080); phản hồi luôn như nhau.
  router.post('/auth/account/reactivation-link', publicRoute, limit(rule('reactivatePerIp', byIp)), async (req, res) => {
    await accountStatus.resendReactivation(schemas.resendReactivation.parse(req.body).email);
    res.status(202).json({ message: 'Nếu tài khoản đang tự khóa, liên kết mở lại đã được gửi' });
  });

  router.post('/auth/account/reactivate', publicRoute, limit(rule('reactivatePerIp', byIp)), async (req, res) => {
    const body = schemas.reactivate.parse(req.body);
    res.json(await accountStatus.reactivate(body.token, body.password, clientInfo(req)));
  });

  router.post('/auth/otp/send', publicRoute, limit(rule('otpPerIp', byIp)), async (req, res) => {
    const body = schemas.otpSend.parse(req.body);
    res.status(202).json(await otp.send(body, await optionalAuth(req)));
  });

  router.post('/auth/otp/verify', publicRoute, async (req, res) => {
    const body = schemas.otpVerify.parse(req.body);
    const result = await otp.verify(body.otpId, body.code, await optionalAuth(req), clientInfo(req));
    if (result.kind !== 'login') return void res.json(result.body);
    sendSession(res, result.session);
  });

  router.post('/auth/password/forgot', publicRoute, async (req, res) => {
    await passwords.forgotPassword(schemas.emailOnly.parse(req.body).email);
    res.status(202).json({ message: 'Nếu email tồn tại, liên kết đặt lại đã được gửi' });
  });

  router.post('/auth/password/reset', publicRoute, async (req, res) => {
    const body = schemas.reset.parse(req.body);
    await passwords.resetPassword(body.token, body.newPassword);
    res.status(204).end();
  });

  return router;
}
