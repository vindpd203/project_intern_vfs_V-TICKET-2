import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Pool } from 'pg';
import { migrate } from '../../src/shared/infrastructure/database/migrations';
import { createPool, withTransaction } from '../../src/shared/infrastructure/database/postgres';
import { FileMailSink, maskEmail } from '../../src/shared/infrastructure/mail/file-mail-sink';
import { enqueueMail, MAIL_QUEUE } from '../../src/shared/infrastructure/mail/pg-mail-outbox';
import { configureLogger } from '../../src/shared/infrastructure/observability/logger';
import { testDatabaseUrl } from '../helpers';

const MAIL = { to: 'lan@example.com', subject: 'Xác minh', text: 'link token=bi-mat-123' };
let pool: Pool;

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await migrate(pool);
});
beforeEach(() => pool.query('TRUNCATE jobs'));
afterAll(() => pool.end());

test('mail nằm trong transaction: rollback thì không có job gửi', async () => {
  await expect(
    withTransaction(pool, async (tx) => {
      await enqueueMail(tx, MAIL);
      throw new Error('nghiệp vụ lỗi');
    }),
  ).rejects.toThrow('nghiệp vụ lỗi');
  await withTransaction(pool, (tx) => enqueueMail(tx, MAIL));

  const { rows } = await pool.query('SELECT queue, payload FROM jobs');
  expect(rows).toEqual([{ queue: MAIL_QUEUE, payload: MAIL }]);
});

test('FileMailSink ghi mail ra file, log chỉ có địa chỉ đã che và không có token', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vt-mail-'));
  const lines: string[] = [];
  configureLogger({ level: 'info', write: (line) => lines.push(line) });
  try {
    await new FileMailSink(dir).send(MAIL);
    const [file] = await readdir(dir);
    expect(await readFile(join(dir, file), 'utf8')).toContain('token=bi-mat-123');
    expect(lines.join('\n')).not.toContain('bi-mat-123');
    expect(lines.join('\n')).toContain(maskEmail(MAIL.to));
    expect(maskEmail(MAIL.to)).toBe('l***@example.com');
  } finally {
    configureLogger({ level: 'silent' });
    await rm(dir, { recursive: true, force: true });
  }
});
