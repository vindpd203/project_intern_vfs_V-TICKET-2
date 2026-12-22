import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { DomainError } from '../../domain/domain-error';
import { currentRequestId, logger } from '../../infrastructure/observability/logger';

export const notFound: RequestHandler = () => {
  throw new DomainError('GEN_NOT_FOUND', 404, 'Không tìm thấy');
};

/** Middleware lỗi cuối cùng: mọi lỗi trả application/problem+json (RFC 9457) kèm field `code`. */
export const problemHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const problem = toDomainError(error);
  res
    .status(problem.status)
    .type('application/problem+json')
    .json({
      type: `https://docs.v-ticket.local/errors/${problem.code}`,
      title: problem.code,
      status: problem.status,
      detail: problem.message,
      instance: req.originalUrl,
      code: problem.code,
      traceId: currentRequestId(), // "Mã tra cứu" khớp `correlationId` trong log
      ...problem.extra,
    });
};

function toDomainError(error: unknown): DomainError {
  if (error instanceof DomainError) return error;
  if (error instanceof ZodError) {
    return new DomainError('GEN_VALIDATION_FAILED', 400, 'Dữ liệu chưa hợp lệ', {
      errors: error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  // JSON hỏng từ express.json()
  if ((error as { type?: string }).type === 'entity.parse.failed') {
    return new DomainError('GEN_VALIDATION_FAILED', 400, 'Body không phải JSON hợp lệ');
  }
  const { name, message, stack } = error instanceof Error ? error : new Error(String(error));
  logger.error('unhandled_error', { error: { name, message, stack } });
  return new DomainError('GEN_INTERNAL_ERROR', 500, 'Lỗi hệ thống');
}
