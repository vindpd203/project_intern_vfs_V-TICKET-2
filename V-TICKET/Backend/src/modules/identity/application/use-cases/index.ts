import type { IdentityDeps } from '../ports';
import { AccountUseCases } from './account';
import { AuthenticationUseCases } from './authentication';
import { PasswordUseCases } from './passwords';
import { RegistrationUseCases } from './registration';

export function createUseCases(deps: IdentityDeps) {
  return {
    registration: new RegistrationUseCases(deps),
    authentication: new AuthenticationUseCases(deps),
    passwords: new PasswordUseCases(deps),
    account: new AccountUseCases(deps),
  };
}

export type IdentityUseCases = ReturnType<typeof createUseCases>;
