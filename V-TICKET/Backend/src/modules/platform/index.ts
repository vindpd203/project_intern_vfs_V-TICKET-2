import type { ReadinessProbe } from './application/ports/readiness-probe';
import { healthRoutes } from './presentation/http/health.routes';

export type { DependencyCheck, ReadinessProbe } from './application/ports/readiness-probe';

/** Cửa vào MOD-14 (phần đã làm: health). `isDraining` do main bật khi nhận SIGTERM. */
export function createPlatformModule(deps: { probe: ReadinessProbe; isDraining: () => boolean }) {
  return { router: healthRoutes(deps.probe, deps.isDraining) };
}
