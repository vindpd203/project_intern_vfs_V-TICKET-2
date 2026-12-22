import { ConfigError, loadConfig } from '../../src/config';
import { configureLogger, logger, redact, requestContext } from '../../src/shared/infrastructure/observability/logger';

const DB = 'postgresql://u:secret-pass@db:5432/app';

describe('cấu hình (TASK-030a, BR-OPS-001)', () => {
  test('thiếu DATABASE_URL → ConfigError chỉ nêu tên biến, không chứa giá trị (TC-OPS-001)', () => {
    const run = () => loadConfig({ APP_URL: 'http://localhost:5173', JWT_PRIVATE_KEY: 'khong-phai-pem-bi-mat' });
    expect(run).toThrow(ConfigError);
    try {
      run();
    } catch (error) {
      expect((error as ConfigError).variables).toEqual(['DATABASE_URL', 'JWT_PRIVATE_KEY']);
      expect((error as Error).message).not.toContain('khong-phai-pem-bi-mat');
    }
  });

  test('giá trị sai kiểu bị từ chối; biến rỗng coi như chưa đặt và dùng mặc định', () => {
    expect(() => loadConfig({ DATABASE_URL: DB, PORT: '70000' })).toThrow('PORT');
    expect(() => loadConfig({ DATABASE_URL: 'mysql://x' })).toThrow('DATABASE_URL');
    expect(() => loadConfig({ DATABASE_URL: DB, LOG_LEVEL: 'verbose' })).toThrow('LOG_LEVEL');
    const config = loadConfig({ DATABASE_URL: DB, PORT: '', JWT_PRIVATE_KEY: '' });
    expect(config).toMatchObject({ port: 8000, jwtPrivateKey: undefined, logLevel: 'info', appDbUser: 'vticket_api' });
  });
});

describe('logger JSON (TASK-089b, BR-OPS-015)', () => {
  afterEach(() => configureLogger({ level: 'silent' }));

  test('che PII/secret theo tên field, giữ userId (TC-OPS-004)', () => {
    expect(
      redact({ userId: 'u1', email: 'a@b.c', password: 'p', authorization: 'Bearer x', nested: { refreshToken: 't', fullName: 'A' } }),
    ).toEqual({ userId: 'u1', email: '***', password: '***', authorization: '***', nested: { refreshToken: '***', fullName: '***' } });
  });

  test('mỗi dòng là JSON có correlationId và traceId của request hiện tại; dưới ngưỡng thì không ghi', () => {
    const lines: string[] = [];
    configureLogger({ level: 'info', write: (line) => lines.push(line) });
    logger.debug('bo_qua');
    const correlationId = '0b6f2a3e-5c1d-4e8a-9f70-3d2c1b0a9e81';
    requestContext.run({ requestId: 'req-1', correlationId }, () => logger.info('dang_nhap', { userId: 'u1', email: 'a@b.c' }));
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0])).toMatchObject({ level: 'info', msg: 'dang_nhap', correlationId, traceId: 'req-1', userId: 'u1', email: '***' });
  });
});
