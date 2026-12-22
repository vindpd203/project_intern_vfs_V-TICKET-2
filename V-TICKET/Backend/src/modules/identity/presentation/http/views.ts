import type { User } from '../../domain/user';

/** `user` trong phản hồi đăng nhập (API-ACC-004). */
export function loginView({ id, fullName, status, emailVerified }: User) {
  return { id, fullName, status, emailVerified };
}

/** Hồ sơ GET/PATCH /me. Không bao giờ có hash mật khẩu (BR-ACC-003). */
export function profileView({ id, email, fullName, status, emailVerified, phone, phoneVerified, locale, roles }: User) {
  return { id, email, fullName, status, emailVerified, phone, phoneVerified, locale, roles };
}
