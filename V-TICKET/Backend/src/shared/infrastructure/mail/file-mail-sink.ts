import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Mail, Mailer } from '../../application/mailer';
import { logger } from '../observability/logger';

/** `n***@example.com`: đủ để vận hành đối chiếu, không lộ địa chỉ. */
export const maskEmail = (email: string) => email.replace(/^(.)[^@]*/, '$1***');

/**
 * Sink mô phỏng (BR-OPS-038): mỗi mail là một file trong `dir`, log chỉ ghi người nhận đã che và tiêu đề,
 * nên link chứa token không vào log container/CI.
 */
export class FileMailSink implements Mailer {
  constructor(private readonly dir: string) {}

  async send(mail: Mail): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    const file = join(this.dir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID()}.txt`);
    await writeFile(file, `To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`, { mode: 0o600 });
    logger.info('mail_delivered', { to: maskEmail(mail.to), subject: mail.subject });
  }
}
