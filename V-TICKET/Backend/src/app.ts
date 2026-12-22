import express, { type Router } from 'express';
import { notFound, problemHandler } from './shared/presentation/http/problem-handler';
import { requestId } from './shared/presentation/http/request-id';

/**
 * Express app gắn router của các module dưới /api/v1; test dựng app với adapter riêng.
 * `trustProxy`: chỉ tin X-Forwarded-For từ hop này (nginx trong mạng Docker), để rate limit và blocklist thấy IP client thật.
 */
export function createApp(moduleRouters: Router[], trustProxy = 'loopback, uniquelocal') {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');
  app.use(requestId);
  app.use(express.json({ limit: '100kb' }));
  for (const router of moduleRouters) app.use('/api/v1', router);
  app.use(notFound);
  app.use(problemHandler);
  return app;
}
