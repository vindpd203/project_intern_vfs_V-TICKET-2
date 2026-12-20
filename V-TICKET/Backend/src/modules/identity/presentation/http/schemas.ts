import { z } from 'zod';

// Chỉ kiểm tra định dạng ở biên; chính sách mật khẩu (BR-ACC-002) kiểm tra ở domain.
// strictObject: field lạ (ví dụ `role`) bị từ chối, không tự nâng quyền được.
const email = z.string().trim().pipe(z.email()); // BR-ACC-001: bỏ khoảng trắng trước khi kiểm tra
const password = z.string().min(1).max(1024); // chặn input quá lớn trước khi băm
const fullName = z.string().trim().min(1).max(100);
const token = z.string().min(1).max(200);

export const schemas = {
  register: z.strictObject({ email, password, fullName, acceptTerms: z.literal(true) }),
  login: z.strictObject({ email, password }),
  emailOnly: z.strictObject({ email }),
  verifyEmail: z.strictObject({ token }),
  reset: z.strictObject({ token, newPassword: password }),
  changePassword: z.strictObject({ currentPassword: password, newPassword: password }),
  profile: z.strictObject({ fullName }),
  revokeScope: z.strictObject({ scope: z.literal('others') }),
  sessionId: z.uuid(),
};
