/** BR-ACC-034: chuẩn E.164; số Việt Nam bắt đầu bằng 0 đổi thành +84. Trả null nếu không hợp lệ. */
export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s().-]/g, '');
  const e164 = compact.startsWith('+') ? compact : compact.startsWith('0') ? `+84${compact.slice(1)}` : null;
  return e164 && /^\+[1-9]\d{7,14}$/.test(e164) ? e164 : null;
}

/** `identifier` đăng nhập là SĐT khi chỉ gồm số, dấu + và ký tự phân cách. */
export const looksLikePhone = (identifier: string) => /^[+0-9][0-9\s().-]*$/.test(identifier.trim());
