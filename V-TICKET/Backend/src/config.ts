export const config = {
  port: Number(process.env.PORT ?? 8000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://vticket:vticket@localhost:5433/vticket',
  // Khóa riêng ES256 (PEM P-256, có thể viết \n trên một dòng). Bỏ trống thì sinh khóa tạm khi chạy thử.
  jwtPrivateKey: process.env.JWT_PRIVATE_KEY || undefined,
  // Access token ~15 phút (BR-ACC-008, ADR-011).
  accessTokenTtlSeconds: 15 * 60,
  // Gốc URL frontend để tạo link xác minh email / đặt lại mật khẩu.
  appUrl: process.env.APP_URL ?? 'http://localhost:5173',
};
