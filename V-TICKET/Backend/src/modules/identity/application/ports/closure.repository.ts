export interface ClosureRequest {
  id: string;
  scheduledAt: Date | null;
}

/** Aggregate Account Closure Request (FEAT-ACC-021): `account_closure_requests`. */
export interface ClosureRepository {
  /** LOCK ghi COMPLETED ngay; DELETE ghi PENDING tới `scheduled_at`. null nếu user đã có yêu cầu PENDING. */
  create(userId: string, type: 'LOCK' | 'DELETE', reason: string | undefined, coolingSeconds?: number): Promise<ClosureRequest | null>;
  pendingOf(userId: string): Promise<ClosureRequest | null>;
  /** PENDING → CANCELLED; `exists` phân biệt 404 và 409. */
  cancel(userId: string, requestId: string): Promise<{ cancelled: boolean; exists: boolean }>;
  /** Id các yêu cầu xóa đã hết thời gian chờ. */
  listDue(limit: number): Promise<string[]>;
  /** Khóa yêu cầu còn PENDING và đã đến hạn; trả userId hoặc null. */
  lockDue(requestId: string): Promise<string | null>;
  /** Hoãn khi còn điều kiện chặn (BR-ACC-042 Exception). */
  postpone(requestId: string, seconds: number): Promise<void>;
  complete(requestId: string): Promise<void>;
}
