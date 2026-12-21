// Đoạn SQL dùng chung giữa các repository của identity.

// IPv4 giữ /24, IPv6 giữ /48: đủ để người dùng nhận ra phiên mà không lưu IP đầy đủ.
export const ipPrefix = (param: string) =>
  `network(set_masklen(${param}::inet, CASE WHEN family(${param}::inet) = 4 THEN 24 ELSE 48 END))::inet`;

/** Cột User (alias camelCase) + danh sách role ACTIVE; bảng `users` phải có alias `u`. */
export const USER_COLUMNS = `u.id, u.email_normalized AS email, u.full_name AS "fullName", u.status,
  u.email_verified_at IS NOT NULL AS "emailVerified", u.phone_normalized AS phone,
  u.phone_verified_at IS NOT NULL AS "phoneVerified", u.locale, u.must_reset_password AS "mustResetPassword", u.version,
  COALESCE((SELECT array_agg(r.role_code ORDER BY r.role_code) FROM role_assignments r
            WHERE r.user_id = u.id AND r.status = 'ACTIVE'), '{}') AS roles`;

/** Mốc keyset `cursorAt` (timestamptz µs dạng ISO UTC) của cột thời gian; xem `Keyset`. */
export const cursorAt = (column: string) =>
  `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS "cursorAt"`;
