import type { Request, RequestHandler, Response } from 'express';
import type { AccessDecision, Scope } from '../../application/authorization';
import { DomainError } from '../../domain/domain-error';

/** Nhãn trên handler để test deny-by-default liệt kê route nào khai quyền, route nào công khai (ADR-020 O2). */
export const PERMISSION = Symbol('permission');
export const PUBLIC = Symbol('public');

export type ScopeResolver = (req: Request, res: Response) => Scope | null | Promise<Scope | null>;
export const ownScope: ScopeResolver = () => ({ type: 'OWN' });
export const platformScope: ScopeResolver = () => ({ type: 'PLATFORM' });

/**
 * Scope lấy thẳng từ tham số URL, chỉ dùng khi đường dẫn **chính là** id của scope (ví dụ `/organizations/:orgId`).
 * Tài nguyên con (suất, đơn…) phải suy scope từ dữ liệu, không tin URL hay body (authorization §3).
 */
export const paramScope =
  (type: 'ORGANIZATION' | 'VENUE' | 'EVENT' | 'PERFORMANCE', param: string): ScopeResolver =>
  (req) => ({ type, id: String(req.params[param]) });

/** Đánh dấu route không cần đăng nhập. Mỗi lần dùng phải có lý do trong OpenAPI (`security: []`). */
export const publicRoute: RequestHandler = (_req, _res, next) => next();
Object.assign(publicRoute, { [PUBLIC]: true });

export type Authorize = (res: Response, permission: string, scope: Scope) => Promise<AccessDecision>;

/**
 * `requirePermission(code, scopeResolver)` = [xác thực Bearer, kiểm permission theo scope].
 * Resolver trả null khi không tìm thấy đối tượng → 404, cùng mã với ngoài scope.
 */
export function createRequirePermission(authenticate: RequestHandler, authorize: Authorize) {
  return (permission: string, resolveScope: ScopeResolver = ownScope): RequestHandler[] => {
    const check: RequestHandler = async (req, res, next) => {
      const scope = await resolveScope(req, res);
      const decision = scope ? await authorize(res, permission, scope) : 'NOT_FOUND';
      if (decision === 'NOT_FOUND') throw notFoundError();
      if (decision === 'FORBIDDEN') throw new DomainError('GEN_FORBIDDEN', 403, 'Bạn không có quyền thực hiện thao tác này');
      next();
    };
    return [authenticate, Object.assign(check, { [PERMISSION]: permission })];
  };
}

export type RequirePermission = ReturnType<typeof createRequirePermission>;

export const notFoundError = () => new DomainError('GEN_NOT_FOUND', 404, 'Không tìm thấy dữ liệu');
