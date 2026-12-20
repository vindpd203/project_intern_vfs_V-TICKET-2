import { Router } from 'express';
import type { IdentityDeps } from './application/ports';
import { createUseCases } from './application/use-cases';
import { authRoutes } from './presentation/http/auth.routes';
import { meRoutes } from './presentation/http/me.routes';
import { createRequireUser } from './presentation/http/middleware';

export type { AuthContext, IdentityDeps } from './application/ports';
export { authContext } from './presentation/http/middleware';

/**
 * Cửa vào duy nhất của MOD-01 cho phần còn lại của hệ thống.
 * Module khác dùng `requireUser` + `authContext(res)` để bảo vệ API, không import sâu vào identity.
 */
export function createIdentityModule(deps: IdentityDeps) {
  const useCases = createUseCases(deps);
  const requireUser = createRequireUser(useCases.authentication);
  const router = Router().use(authRoutes(useCases, requireUser), meRoutes(useCases, requireUser));
  return { useCases, requireUser, router };
}
