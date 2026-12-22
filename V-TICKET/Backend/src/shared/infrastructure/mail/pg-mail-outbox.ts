import type { Mail, Mailer } from '../../application/mailer';
import type { Queryable } from '../database/postgres';
import type { JobHandler } from '../jobs/job-runner';
import { currentCorrelationId } from '../observability/logger';

export const MAIL_QUEUE = 'mail.send';
/** SMS mô phỏng (BR-ACC-035): cùng cơ chế, `to` là SĐT. */
export const SMS_QUEUE = 'sms.send';

/**
 * Mail đi qua bảng `jobs` trong cùng transaction với thay đổi nghiệp vụ (BR-OPS-038): rollback thì không gửi,
 * commit thì JobRunner gửi at-least-once.
 * shortcut: payload chứa link có token tới khi job được dọn (token tự hết hạn ≤ 24 h); thay bằng Notification Center MOD-14.
 */
export async function enqueueMail(db: Queryable, mail: Mail, queue = MAIL_QUEUE): Promise<void> {
  await db.query('INSERT INTO jobs (queue, payload, correlation_id) VALUES ($1, $2, $3)', [
    queue,
    JSON.stringify(mail),
    currentCorrelationId() ?? null,
  ]);
}

export const mailJobHandler =
  (mailer: Mailer): JobHandler =>
  ({ payload }) =>
    mailer.send(payload as Mail);
