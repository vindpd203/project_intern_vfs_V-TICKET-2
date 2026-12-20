/** Lỗi nghiệp vụ có mã `<CODE>_<UPPER_SNAKE>` theo docs/10-api/error-codes.md; lớp presentation đổi thành problem+json. */
export class DomainError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    detail: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(detail);
  }
}
