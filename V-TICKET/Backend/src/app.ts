import express, { type Router } from 'express';
import { notFound, problemHandler } from './shared/presentation/http/problem-handler';

/** Express app gắn router của các module dưới /api/v1; test dựng app với adapter riêng. */
export function createApp(moduleRouters: Router[]) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  for (const router of moduleRouters) app.use('/api/v1', router);
  app.use(notFound);
  app.use(problemHandler);
  return app;
}
