import jwt from 'jsonwebtoken';
import { checkPasswordPolicy } from '../../src/modules/identity/domain/password-policy';
import { Argon2PasswordHasher } from '../../src/modules/identity/infrastructure/security/argon2-password-hasher';
import { DomainError } from '../../src/shared/domain/domain-error';
import { newTokenService } from '../helpers';

const hasher = new Argon2PasswordHasher();

const PASSWORD = 'dung-mat-khau-123';

test('hash dùng Argon2id và chỉ khớp đúng mật khẩu', async () => {
  const stored = await hasher.hash(PASSWORD);
  expect(stored.startsWith('$argon2id$')).toBe(true);
  expect(stored).not.toContain(PASSWORD);
  expect(await hasher.verify(PASSWORD, stored)).toBe(true);
  expect(await hasher.verify('wrong-password', stored)).toBe(false);
});

test('mỗi lần băm dùng salt khác nhau', async () => {
  expect(await hasher.hash(PASSWORD)).not.toBe(await hasher.hash(PASSWORD));
});

test('hash sai định dạng trả false, không ném lỗi', async () => {
  expect(await hasher.verify(PASSWORD, 'not-a-hash')).toBe(false);
});

test.each([
  ['quá ngắn', 'ngo-12345'],
  ['quá dài', 'x'.repeat(129)],
  ['chứa phần trước @ của email', 'AN-cua-toi-2026'],
])('BR-ACC-002 từ chối mật khẩu %s', (_, password) => {
  expect(() => checkPasswordPolicy(password, 'an@example.com')).toThrow(DomainError);
});

test('BR-ACC-002 chấp nhận mật khẩu hợp lệ ở biên 10 và 128 ký tự', () => {
  expect(() => checkPasswordPolicy('x'.repeat(10), 'an@example.com')).not.toThrow();
  expect(() => checkPasswordPolicy('x'.repeat(128), 'an@example.com')).not.toThrow();
});

test('token ES256: đúng khóa thì đọc được claim; sai khóa, rác hoặc HS256 thì null', () => {
  const issuer = newTokenService();
  const claims = { sub: 'u-1', sid: 's-1', ver: 2 };
  const token = issuer.issue(claims);
  expect(issuer.verify(token)).toEqual(claims);
  expect(jwt.decode(token, { complete: true })?.header).toMatchObject({ alg: 'ES256', kid: issuer.kid });
  expect(newTokenService().verify(token)).toBeNull();
  expect(issuer.verify('garbage')).toBeNull();
  expect(issuer.verify(jwt.sign({ sid: 's-1', ver: 2 }, 'secret', { subject: 'u-1', expiresIn: 900 }))).toBeNull();
});
