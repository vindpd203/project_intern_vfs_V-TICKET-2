import { DomainError } from '../../../shared/domain/domain-error';

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/**
 * BR-ACC-002: dài 10..128, không chứa phần trước @ của email.
 * shortcut: chưa kiểm tra danh sách 10.000 mật khẩu phổ biến, thêm khi có file danh sách.
 */
export function checkPasswordPolicy(password: string, email: string): void {
  const reasons: string[] = [];
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    reasons.push(`Mật khẩu phải dài ${PASSWORD_MIN}..${PASSWORD_MAX} ký tự`);
  }
  const local = email.split('@')[0].toLowerCase();
  if (local && password.toLowerCase().includes(local)) {
    reasons.push('Mật khẩu không được chứa phần trước @ của email');
  }
  if (reasons.length) throw new DomainError('ACC_WEAK_PASSWORD', 422, 'Mật khẩu chưa đủ mạnh', { reasons });
}
