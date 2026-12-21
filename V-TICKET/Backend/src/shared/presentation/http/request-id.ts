import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import { logger, requestContext } from '../../infrastructure/observability/logger';

// Chỉ nhận id ngắn, ký tự an toàn; id lạ (dài, chứa xuống dòng) bị thay để không chèn được vào log.
const VALID_ID = /^[\w.-]{1,128}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Middleware đầu tiên: nhận hoặc sinh `X-Request-Id`, trả lại trong header, log mỗi request một dòng. */
export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.get('x-request-id');
  const id = incoming && VALID_ID.test(incoming) ? incoming : randomUUID();
  const correlationId = UUID.test(id) ? id.toLowerCase() : randomUUID();
  res.setHeader('X-Request-Id', id);
  const started = process.hrtime.bigint();
  res.on('finish', () => {
    logger.info('http_request', {
      correlationId, // listener 'finish' chạy ngoài AsyncLocalStorage nên truyền id trực tiếp
      traceId: id,
      method: req.method,
      path: req.originalUrl.split('?')[0], // bỏ query: có thể chứa token
      status: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - started) / 1e6,
    });
  });
  requestContext.run({ requestId: id, correlationId }, next);
};
