import type { Mail, Mailer } from '../../application/mailer';

/** shortcut: in email (kèm link chứa token) ra console, chỉ dùng khi chạy thử; thay bằng MOD-14 trước khi triển khai. */
export class ConsoleMailer implements Mailer {
  async send({ to, subject, text }: Mail): Promise<void> {
    console.log(`[mail] to=${to} subject=${subject}\n${text}`);
  }
}
