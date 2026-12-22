// Composition root: nơi duy nhất dựng adapter hạ tầng và nối vào use case của các module.
import { createApp } from './app';
import { ConfigError, loadConfig } from './config';
import { ACCOUNT_DELETION_QUEUE, createIdentityModule, IDENTITY_MAINTENANCE_QUEUE, identityConsumers } from './modules/identity';
import { Argon2PasswordHasher } from './modules/identity/infrastructure/security/argon2-password-hasher';
import { JwtAccessTokenService } from './modules/identity/infrastructure/security/jwt-access-token.service';
import { GoogleOidcProvider } from './modules/identity/infrastructure/security/google-oidc.provider';
import { PgIdentityUnitOfWork } from './modules/identity/infrastructure/persistence/pg-identity.unit-of-work';
import { createPlatformModule } from './modules/platform';
import { PgReadinessProbe } from './modules/platform/infrastructure/persistence/pg-readiness.probe';
import { requiredSchemaVersion } from './shared/infrastructure/database/migrations';
import { createPool } from './shared/infrastructure/database/postgres';
import { OutboxRelay } from './shared/infrastructure/events/outbox-relay';
import { randomBytes } from 'node:crypto';
import { BlockList, isIPv6 } from 'node:net';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { JobRunner } from './shared/infrastructure/jobs/job-runner';
import { PRUNE_JOBS_QUEUE, pruneJobs } from './shared/infrastructure/jobs/prune-jobs';
import { InMemoryRateLimiter } from './shared/infrastructure/rate-limit/in-memory-rate-limiter';
import { FileMailSink } from './shared/infrastructure/mail/file-mail-sink';
import { MAIL_QUEUE, mailJobHandler, SMS_QUEUE } from './shared/infrastructure/mail/pg-mail-outbox';
import { configureLogger, logger } from './shared/infrastructure/observability/logger';

const SHUTDOWN_GRACE_MS = 10_000; // chờ request đang chạy tối đa 10 s (deployment §6.4)

function main() {
  const config = loadConfig();
  configureLogger({ level: config.logLevel });
  const pool = createPool(config.databaseUrl);
  let draining = false;

  const platform = createPlatformModule({
    probe: new PgReadinessProbe(pool, requiredSchemaVersion()),
    isDraining: () => draining,
  });
  const blocklist = new BlockList();
  for (const entry of config.loginIpBlocklist) {
    const [address, prefix] = entry.split('/');
    const type = isIPv6(address) ? 'ipv6' : 'ipv4';
    if (prefix) blocklist.addSubnet(address, Number(prefix), type);
    else blocklist.addAddress(address, type);
  }
  const identity = createIdentityModule({
    uow: new PgIdentityUnitOfWork(pool),
    hasher: new Argon2PasswordHasher(),
    tokens: JwtAccessTokenService.fromPem(config.jwtPrivateKey, config.accessTokenTtlSeconds),
    appUrl: config.appUrl,
    rateLimiter: new InMemoryRateLimiter(),
    otpKey: config.otpSecret ? Buffer.from(config.otpSecret) : randomBytes(32),
    isBlockedIp: (ip) => blocklist.check(ip, isIPv6(ip) ? 'ipv6' : 'ipv4'),
    // shortcut: MOD-08/09/10 chưa có; khi có, nối service interface của chúng vào đây (BR-ACC-042).
    externalDeletionBlockers: async () => [],
    google: config.google ? new GoogleOidcProvider(config.google.clientId, config.google.clientSecret) : null,
  });
  if (!config.otpSecret) logger.warn('otp_ephemeral_key', { detail: 'OTP_SECRET chưa đặt: OTP đang chờ mất hiệu lực khi restart.' });
  // Module thêm consumer vào danh sách này (TASK-033b); event chưa ai nghe vẫn được đánh dấu đã gửi.
  const relay = new OutboxRelay(pool, identityConsumers(identity.useCases));
  relay.start();
  const jobs = new JobRunner(pool, {
    workerId: `${hostname()}:${process.pid}`,
    handlers: {
      [MAIL_QUEUE]: mailJobHandler(new FileMailSink(config.mailSinkDir)),
      [PRUNE_JOBS_QUEUE]: async () => {
        await pruneJobs(pool);
      },
      [SMS_QUEUE]: mailJobHandler(new FileMailSink(join(config.mailSinkDir, 'sms'))),
      [ACCOUNT_DELETION_QUEUE]: async () => {
        await identity.useCases.accountStatus.completeDueDeletions();
      },
      [IDENTITY_MAINTENANCE_QUEUE]: async () => {
        await identity.maintenance();
      },
    },
    schedules: [
      { queue: ACCOUNT_DELETION_QUEUE, everyMs: 24 * 3600 * 1000 },
      { queue: PRUNE_JOBS_QUEUE, everyMs: 24 * 3600 * 1000 },
      { queue: IDENTITY_MAINTENANCE_QUEUE, everyMs: 60 * 1000 },
    ],
  });
  jobs.start();
  const server = createApp([platform.router, identity.router], config.trustProxy).listen(config.port, () =>
    logger.info('server_started', { port: config.port }),
  );

  // SIGTERM: readiness → 503, ngừng nhận kết nối mới, chờ request đang chạy, đóng pool, thoát 0 (ADR-022).
  const shutdown = (signal: string) => {
    if (draining) return;
    draining = true;
    logger.info('shutdown_started', { signal });
    const force = setTimeout(() => server.closeAllConnections(), SHUTDOWN_GRACE_MS).unref();
    server.close(() => {
      clearTimeout(force);
      Promise.all([relay.stop(), jobs.stop()])
        .then(() => pool.end())
        .catch((error: Error) => logger.warn('pool_end_failed', { error: error.message }))
        .finally(() => {
          logger.info('shutdown_complete');
          process.exit(0);
        });
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

try {
  main();
} catch (error) {
  if (error instanceof ConfigError) logger.error('invalid_config', { variables: error.variables });
  else logger.error('startup_failed', { error: error instanceof Error ? error.message : String(error) });
  process.exit(1);
}
