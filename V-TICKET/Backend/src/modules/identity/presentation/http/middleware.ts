import type { Request, RequestHandler, Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { AuthContext, ClientInfo } from '../../application/ports';
import type { AuthenticationUseCases } from '../../application/use-cases/authentication';
import { POLICY } from '../../domain/identity-policy';

export const REFRESH_COOKIE = 'vt_refresh';
const cookieOptions = { httpOnly: true, secure: true, sameSite: 'strict' as const, path: '/api/v1/auth' };

export function readRefreshCookie(req: Request): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === REFRESH_COOKIE) return decodeURIComponent(value.join('='));
  }
  return undefined;
}

export const setRefreshCookie = (res: Response, value: string) =>
  res.cookie(REFRESH_COOKIE, value, { ...cookieOptions, maxAge: POLICY.refreshTtl * 1000 });

export const clearRefreshCookie = (res: Response) => res.clearCookie(REFRESH_COOKIE, cookieOptions);

export function bearer(req: Request): string | undefined {
  const [scheme, value] = (req.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && value ? value : undefined;
}

export function clientInfo(req: Request): ClientInfo {
  return { ip: req.ip?.replace(/^::ffff:/, ''), userAgent: req.get('user-agent')?.slice(0, 512) };
}

/** Middleware cho mọi API Bearer (kể cả module khác, nhận qua `identity/index.ts`). */
export function createRequireUser(authentication: AuthenticationUseCases): RequestHandler {
  return async (req, res, next) => {
    const accessToken = bearer(req);
    if (!accessToken) throw new DomainError('ACC_UNAUTHENTICATED', 401, 'Cần đăng nhập');
    res.locals.auth = await authentication.authenticate(accessToken);
    next();
  };
}

/** Người dùng của request, sau `requireUser`. */
export const authContext = (res: Response) => res.locals.auth as AuthContext;
