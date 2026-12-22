import type { Request, RequestHandler, Response } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { AuthContext, ClientInfo } from '../../application/ports';
import type { AuthenticationUseCases } from '../../application/use-cases/authentication';
import { POLICY } from '../../domain/identity-policy';

export const REFRESH_COOKIE = 'vt_refresh';
export const DEVICE_COOKIE = 'vt_device';
const DEVICE_COOKIE_MAX_AGE = 365 * 24 * 3600 * 1000;
const cookieOptions = { httpOnly: true, secure: true, sameSite: 'strict' as const, path: '/api/v1/auth' };

function readCookie(req: Request, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return undefined;
}

export const readRefreshCookie = (req: Request) => readCookie(req, REFRESH_COOKIE);

/** API-ACC-046/047: state, nonce, PKCE verifier giữ phía trình duyệt (httpOnly), dùng một lần. */
export const OAUTH_COOKIE = 'vt_oauth';
export const setOAuthCookie = (res: Response, value: object, maxAgeSeconds: number) =>
  res.cookie(OAUTH_COOKIE, Buffer.from(JSON.stringify(value)).toString('base64url'), { ...cookieOptions, maxAge: maxAgeSeconds * 1000 });
export function takeOAuthCookie<T>(req: Request, res: Response): T | null {
  const raw = readCookie(req, OAUTH_COOKIE);
  res.clearCookie(OAUTH_COOKIE, cookieOptions);
  try {
    return raw ? (JSON.parse(Buffer.from(raw, 'base64url').toString()) as T) : null;
  } catch {
    return null;
  }
}

/** BR-ACC-016: khóa thiết bị chỉ server cấp; trình duyệt giữ trong cookie, app di động gửi header. */
export const setDeviceCookie = (res: Response, value: string) =>
  res.cookie(DEVICE_COOKIE, value, { ...cookieOptions, maxAge: DEVICE_COOKIE_MAX_AGE });

export const setRefreshCookie = (res: Response, value: string) =>
  res.cookie(REFRESH_COOKIE, value, { ...cookieOptions, maxAge: POLICY.refreshTtl * 1000 });

export const clearRefreshCookie = (res: Response) => res.clearCookie(REFRESH_COOKIE, cookieOptions);

export function bearer(req: Request): string | undefined {
  const [scheme, value] = (req.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && value ? value : undefined;
}

export function clientInfo(req: Request): ClientInfo {
  const deviceKey = (req.get('x-device-key') ?? readCookie(req, DEVICE_COOKIE))?.slice(0, 200);
  return { ip: req.ip?.replace(/^::ffff:/, ''), userAgent: req.get('user-agent')?.slice(0, 512), deviceKey };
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

/** Optimistic lock: `If-Match: "<version>"` lấy từ ETag của lần đọc trước. */
export const ifMatch = (req: Request) => {
  const match = /^"(\d+)"$/.exec(req.get('if-match') ?? '');
  if (!match) throw new DomainError('ACC_PRECONDITION_REQUIRED', 428, 'Cần header If-Match lấy từ ETag của lần đọc trước');
  return Number(match[1]);
};

/** API-ACC-074: header `Idempotency-Key` bắt buộc. */
export const idempotencyKey = (req: Request) => {
  const key = req.get('idempotency-key') ?? '';
  if (!/^[\w-]{8,128}$/.test(key)) {
    throw new DomainError('GEN_IDEMPOTENCY_KEY_REQUIRED', 400, 'Cần header Idempotency-Key (8–128 ký tự chữ, số, - hoặc _)');
  }
  return key;
};
