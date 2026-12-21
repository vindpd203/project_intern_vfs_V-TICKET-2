import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Ngữ cảnh request do middleware `requestId` đặt. `requestId` là `X-Request-Id` (trả lại client, ghi `trace_id`);
 * `correlationId` luôn là UUID: bằng `requestId` nếu đó là UUID, không thì UUID mới (CORR-ID-01).
 */
export const requestContext = new AsyncLocalStorage<{ requestId: string; correlationId: string }>();

export const currentRequestId = () => requestContext.getStore()?.requestId;
export const currentCorrelationId = () => requestContext.getStore()?.correlationId;

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 99 } as const;
export type LogLevel = keyof typeof LEVELS;

// BR-OPS-015: không ghi PII thô, token, mật khẩu. Che theo tên field, giữ nguyên `userId`.
const SENSITIVE_KEY = /pass(word)?|token|secret|authorization|cookie|email|phone|full_?name/i;

let threshold: number = LEVELS.info;
let write: (line: string) => void = (line) => process.stdout.write(`${line}\n`);

/** Main đặt mức log từ config; test đặt `silent` hoặc thay `write` để đọc dòng log. */
export function configureLogger(options: { level?: LogLevel; write?: (line: string) => void }): void {
  if (options.level) threshold = LEVELS[options.level];
  if (options.write) write = options.write;
}

export function redact(value: unknown): unknown {
  if (value instanceof Date) return value; // Object.entries(Date) rỗng: giữ nguyên để JSON ra chuỗi ISO
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SENSITIVE_KEY.test(k) ? '***' : redact(v)]));
  }
  return value;
}

function emit(level: Exclude<LogLevel, 'silent'>, msg: string, fields: Record<string, unknown> = {}): void {
  if (LEVELS[level] < threshold) return;
  write(JSON.stringify({ time: new Date().toISOString(), level, msg, correlationId: currentCorrelationId(), traceId: currentRequestId(), ...(redact(fields) as object) }));
}

/** Log JSON một dòng mỗi sự kiện, kèm `correlationId` của request hiện tại. */
export const logger = {
  debug: (msg: string, fields?: Record<string, unknown>) => emit('debug', msg, fields),
  info: (msg: string, fields?: Record<string, unknown>) => emit('info', msg, fields),
  warn: (msg: string, fields?: Record<string, unknown>) => emit('warn', msg, fields),
  error: (msg: string, fields?: Record<string, unknown>) => emit('error', msg, fields),
};
