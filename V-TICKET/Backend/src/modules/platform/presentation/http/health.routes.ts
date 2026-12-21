import { Router } from 'express';
import { DomainError } from '../../../../shared/domain/domain-error';
import { publicRoute } from '../../../../shared/presentation/http/authorization';
import type { ReadinessProbe } from '../../application/ports/readiness-probe';

/** API-OPS-001/002. Proxy công khai chặn `/api/v1/health/*`; chỉ healthcheck nội bộ gọi. */
export function healthRoutes(probe: ReadinessProbe, isDraining: () => boolean) {
  const router = Router();

  // Liveness không kiểm dependency: DB chập chờn không được làm restart API (BR-OPS-016).
  router.get('/health/live', publicRoute, (_req, res) => {
    res.json({ status: 'UP' });
  });

  router.get('/health/ready', publicRoute, async (_req, res) => {
    // Đang tắt (SIGTERM) thì báo chưa sẵn sàng để proxy ngừng gửi request mới.
    const checks = isDraining() ? [{ name: 'shutdown', status: 'DOWN' as const }] : await probe.check();
    if (checks.every((c) => c.status === 'UP')) {
      res.json({ status: 'READY' });
      return;
    }
    throw new DomainError('OPS_DEPENDENCY_UNAVAILABLE', 503, 'Dịch vụ chưa sẵn sàng', { checks });
  });

  return router;
}
