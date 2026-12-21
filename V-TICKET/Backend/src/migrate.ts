// Service `migrate` của Compose: chạy một lần trước `backend` rồi thoát (ADR-022, BR-OPS-008).
import { ConfigError, loadConfig } from './config';
import { ensureAppLogin, migrate } from './shared/infrastructure/database/migrations';
import { createPool } from './shared/infrastructure/database/postgres';
import { configureLogger, logger } from './shared/infrastructure/observability/logger';

async function main() {
  const config = loadConfig();
  configureLogger({ level: config.logLevel });
  const pool = createPool(config.databaseUrl);
  try {
    const applied = await migrate(pool);
    logger.info('migrations_applied', { applied });
    if (config.appDbPassword) {
      await ensureAppLogin(pool, config.appDbUser, config.appDbPassword);
      logger.info('app_db_login_ready', { role: config.appDbUser });
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  if (error instanceof ConfigError) logger.error('invalid_config', { variables: error.variables });
  else logger.error('migration_failed', { error: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
