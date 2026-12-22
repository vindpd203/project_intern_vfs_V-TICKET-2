import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(8000),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//),
  // Khóa riêng ES256 (PEM P-256, có thể viết \n trên một dòng). Bỏ trống thì sinh khóa tạm khi chạy thử.
  JWT_PRIVATE_KEY: z.string().includes('PRIVATE KEY').optional(),
  // Gốc URL frontend để tạo link xác minh email / đặt lại mật khẩu.
  APP_URL: z.url().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
  // Chỉ `migrate` dùng: tạo role đăng nhập cho `api` (ADR-022). Không đặt mật khẩu thì bỏ qua bước này.
  APP_DB_USER: z.string().regex(/^[a-z_][a-z0-9_]{0,62}$/).default('vticket_api'),
  APP_DB_PASSWORD: z.string().min(8).optional(),
  // Khóa HMAC cho mã OTP (BR-ACC-035). Bỏ trống thì sinh khóa tạm: OTP đang chờ mất hiệu lực khi restart.
  OTP_SECRET: z.string().min(32).optional(),
  // FEAT-ACC-017: đặt cả hai mới bật đăng nhập Google; thiếu → API-ACC-046..048 trả 404.
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  // BR-ACC-044 tín hiệu BLOCKED_IP: danh sách IP/CIDR cách nhau bằng dấu phẩy.
  LOGIN_IP_BLOCKLIST: z
    .string()
    .regex(/^[0-9a-fA-F:./,\s]+$/)
    .default('')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
  // Hop được tin X-Forwarded-For (cú pháp `trust proxy` của Express). Mặc định: loopback + mạng riêng (nginx trong Docker).
  TRUST_PROXY: z.string().default('loopback, uniquelocal'),
  // Sink mail mô phỏng (BR-OPS-038): mỗi mail một file, không in link chứa token ra log.
  MAIL_SINK_DIR: z.string().default(join(tmpdir(), 'vticket-mail')),
});

/** Lỗi cấu hình chỉ nêu tên biến, không bao giờ chứa giá trị (BR-OPS-001). */
export class ConfigError extends Error {
  constructor(readonly variables: string[]) {
    super(`Cấu hình không hợp lệ: ${variables.join(', ')}`);
  }
}

/** Đọc và kiểm tra env một lần lúc khởi động; biến rỗng coi như chưa đặt. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const present = Object.fromEntries(Object.entries(env).filter(([, value]) => value !== ''));
  const parsed = schema.safeParse(present);
  if (!parsed.success) throw new ConfigError([...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))]);
  const c = parsed.data;
  return {
    port: c.PORT,
    databaseUrl: c.DATABASE_URL,
    jwtPrivateKey: c.JWT_PRIVATE_KEY,
    // Access token ~15 phút (BR-ACC-008, ADR-011).
    accessTokenTtlSeconds: 15 * 60,
    appUrl: c.APP_URL,
    logLevel: c.LOG_LEVEL,
    appDbUser: c.APP_DB_USER,
    appDbPassword: c.APP_DB_PASSWORD,
    mailSinkDir: c.MAIL_SINK_DIR,
    otpSecret: c.OTP_SECRET,
    google: c.GOOGLE_CLIENT_ID && c.GOOGLE_CLIENT_SECRET ? { clientId: c.GOOGLE_CLIENT_ID, clientSecret: c.GOOGLE_CLIENT_SECRET } : null,
    loginIpBlocklist: c.LOGIN_IP_BLOCKLIST,
    trustProxy: c.TRUST_PROXY,
  };
}

export type Config = ReturnType<typeof loadConfig>;
