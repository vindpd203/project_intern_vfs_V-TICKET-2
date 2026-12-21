/** Ảnh chụp bất biến của đối tượng lúc gửi duyệt (BR-ACC-052). */
export interface ApprovalSubjectSnapshot {
  subjectVersion: number;
  organizationId: string | null;
  title: string;
  summary: Record<string, unknown>;
  amountVnd?: number | null;
}

/**
 * Module sở hữu đối tượng đăng ký cho mỗi `subjectType` (BR-ACC-052, BR-ACC-056). `tx` là transaction của ACC
 * (adapter hạ tầng của module sở hữu tự ép kiểu): đối tượng chuyển sang PENDING_APPROVAL cùng commit với request.
 */
export interface ApprovalSubjectPort {
  readonly subjectType: string;
  readonly module: string;
  /** Chỉ đọc tổ chức sở hữu (không khóa, không đổi trạng thái) để ACC kiểm quyền trước khi lộ trạng thái; null = không tồn tại. */
  locate(tx: unknown, subjectId: string): Promise<{ organizationId: string | null } | null>;
  /**
   * Gọi sau khi ACC đã kiểm quyền: khóa đối tượng, kiểm tra người yêu cầu được thao tác nó, chuyển sang PENDING_APPROVAL.
   * `NOT_FOUND`: không tồn tại hoặc ngoài scope người yêu cầu; `INVALID_STATE`: trạng thái không cho gửi duyệt.
   */
  submit(tx: unknown, subjectId: string, requestedBy: string): Promise<ApprovalSubjectSnapshot | 'NOT_FOUND' | 'INVALID_STATE'>;
}
