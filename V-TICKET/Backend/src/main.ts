// Composition root: nơi duy nhất dựng adapter hạ tầng và nối vào use case của các module.
import { createApp } from './app';
import { config } from './config';
import { createIdentityModule } from './modules/identity';
import { Argon2PasswordHasher } from './modules/identity/infrastructure/security/argon2-password-hasher';
import { JwtAccessTokenService } from './modules/identity/infrastructure/security/jwt-access-token.service';
import { PgIdentityUnitOfWork } from './modules/identity/infrastructure/persistence/pg-identity.unit-of-work';
import { createPool } from './shared/infrastructure/database/postgres';
import { ConsoleMailer } from './shared/infrastructure/mail/console-mailer';

async function main() {
  const pool = await createPool(config.databaseUrl);
  const identity = createIdentityModule({
    uow: new PgIdentityUnitOfWork(pool),
    hasher: new Argon2PasswordHasher(),
    tokens: JwtAccessTokenService.fromPem(config.jwtPrivateKey, config.accessTokenTtlSeconds),
    mailer: new ConsoleMailer(),
    appUrl: config.appUrl,
  });
  createApp([identity.router]).listen(config.port, () => console.log(`V-TICKET backend: http://localhost:${config.port}`));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
