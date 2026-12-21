import type { IdentityDeps } from '../ports';
import { AccountUseCases } from './account';
import { AccountStatusUseCases } from './account-status';
import { ApprovalUseCases } from './approvals';
import { GoogleLoginUseCases } from './google';
import { OrganizationUseCases } from './organizations';
import { RoleUseCases } from './roles';
import { AuthenticationUseCases } from './authentication';
import { HistoryUseCases } from './history';
import { OtpUseCases } from './otp';
import { PasswordUseCases } from './passwords';
import { PreferenceUseCases } from './preferences';
import { ViolationUseCases } from './violations';
import { RegistrationUseCases } from './registration';

export function createUseCases(deps: IdentityDeps) {
  // Đăng nhập rủi ro HIGH cần OTP; OTP LOGIN cần tạo phiên: nối hai chiều qua closure.
  const authentication: AuthenticationUseCases = new AuthenticationUseCases(deps, (userId) =>
    otp.issueLoginChallenge(userId),
  );
  const otp = new OtpUseCases(deps, authentication);
  const approvals = new ApprovalUseCases(deps, authentication);
  const accountStatus = new AccountStatusUseCases(deps, otp);
  return {
    registration: new RegistrationUseCases(deps),
    authentication,
    otp,
    passwords: new PasswordUseCases(deps),
    account: new AccountUseCases(deps),
    history: new HistoryUseCases(deps),
    accountStatus,
    approvals,
    google: new GoogleLoginUseCases(deps, authentication),
    organizations: new OrganizationUseCases(deps, approvals),
    roles: new RoleUseCases(deps, authentication, approvals),
    preferences: new PreferenceUseCases(deps),
    violations: new ViolationUseCases(deps, accountStatus),
  };
}

export type IdentityUseCases = ReturnType<typeof createUseCases>;
