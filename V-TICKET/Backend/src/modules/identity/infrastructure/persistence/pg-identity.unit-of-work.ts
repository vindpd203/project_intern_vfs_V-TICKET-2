import type { Pool } from 'pg';
import { withTransaction, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import { PgAuditService } from '../../../../shared/infrastructure/audit/pg-audit.service';
import { PgEventPublisher } from '../../../../shared/infrastructure/events/pg-event-publisher';
import { enqueueMail, MAIL_QUEUE, SMS_QUEUE } from '../../../../shared/infrastructure/mail/pg-mail-outbox';
import type { IdentityRepositories, IdentityUnitOfWork } from '../../application/ports';
import { PgApprovalRepository } from './pg-approval.repository';
import { PgClosureRepository } from './pg-closure.repository';
import { PgOrganizationRepository } from './pg-organization.repository';
import { PgRoleRepository } from './pg-role.repository';
import { PgDeviceRepository } from './pg-device.repository';
import { PgHistoryRepository } from './pg-history.repository';
import { PgOtpRepository } from './pg-otp.repository';
import { PgPreferenceRepository } from './pg-preference.repository';
import { PgViolationRepository } from './pg-violation.repository';
import { PgSessionRepository } from './pg-session.repository';
import { PgUserRepository } from './pg-user.repository';
import { PgVerificationTokenRepository } from './pg-verification-token.repository';

const publisher = new PgEventPublisher();
const auditService = new PgAuditService();

/** Repository trên một kết nối/transaction có sẵn (consumer outbox chạy trong transaction của relay). */
export const reposOn = (db: Queryable): IdentityRepositories => ({
  users: new PgUserRepository(db),
  tokens: new PgVerificationTokenRepository(db),
  sessions: new PgSessionRepository(db),
  history: new PgHistoryRepository(db),
  otp: new PgOtpRepository(db),
  devices: new PgDeviceRepository(db),
  closures: new PgClosureRepository(db),
  organizations: new PgOrganizationRepository(db),
  approvals: new PgApprovalRepository(db),
  roles: new PgRoleRepository(db),
  preferences: new PgPreferenceRepository(db),
  violations: new PgViolationRepository(db),
  events: { publish: (event) => publisher.publish(db, event) },
  audit: { record: (entry) => auditService.record(db, entry) },
  mail: { enqueue: (mail, channel) => enqueueMail(db, mail, channel === 'SMS' ? SMS_QUEUE : MAIL_QUEUE) },
  tx: db,
});

/** Transaction dùng một client riêng cho mọi repository, event và audit. */
export class PgIdentityUnitOfWork implements IdentityUnitOfWork {
  readonly repos: IdentityRepositories;

  constructor(private readonly pool: Pool) {
    this.repos = reposOn(pool);
  }

  transaction<T>(work: (repos: IdentityRepositories) => Promise<T>): Promise<T> {
    return withTransaction(this.pool, (client) => work(reposOn(client)));
  }
}
