import type { Cursored, Keyset } from './history.repository';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED';

export interface ApprovalPolicy {
  subjectType: string;
  version: number;
  owningModule: string;
  scopeType: string;
  levelCount: number;
  level1Permission: string;
  level2Permission: string | null;
  /** Policy 1 cấp có cấp 2 khi `amountVnd` ≥ ngưỡng (BR-ACC-054). */
  twoLevelThresholdVnd: number | null;
  ttlHours: number;
  highRisk: boolean;
}

export type PolicyChange = Pick<ApprovalPolicy, 'levelCount' | 'level1Permission' | 'level2Permission' | 'twoLevelThresholdVnd' | 'ttlHours'>;

export interface NewApproval {
  subjectType: string;
  subjectId: string;
  subjectModule: string;
  organizationId: string | null;
  requestedBy: string;
  reason: string | null;
  summary: Record<string, unknown>;
  subjectVersion?: number;
  amountVnd?: number | null;
  /** API-ACC-074: Idempotency-Key + băm body. */
  idempotency?: { key: string; hash: string };
}

export interface ApprovalStep {
  level: number;
  approverPermission: string;
  decidedBy: string | null;
  decision: 'APPROVED' | 'REJECTED' | null;
  reason: string | null;
  decidedAt: Date | null;
}

export interface ApprovalRequest {
  id: string;
  subjectType: string;
  subjectId: string;
  subjectVersion: number;
  subjectModule: string;
  amountVnd: number | null;
  organizationId: string | null;
  requestedBy: string;
  reason: string | null;
  summary: Record<string, unknown>;
  levelCount: number;
  currentLevel: number;
  status: ApprovalStatus;
  expired: boolean;
  expiresAt: Date;
  policyVersion: number;
  version: number;
  createdAt: Date;
}

export type ApprovalView = 'TO_DECIDE' | 'MINE' | 'HISTORY';

/** Aggregate Approval Request: approval_policies (đọc), approval_requests, approval_steps (BR-ACC-052..056). */
export interface ApprovalRepository {
  activePolicy(subjectType: string): Promise<ApprovalPolicy | null>;
  /** Mọi policy ACTIVE (API-ACC-079). */
  policies(): Promise<ApprovalPolicy[]>;
  /** Thay policy ACTIVE bằng phiên bản `version + 1`; null nếu `expectedVersion` không còn ACTIVE. */
  replacePolicy(current: ApprovalPolicy, change: PolicyChange, by: string): Promise<ApprovalPolicy | null>;
  /** Tạo request + mọi bước (`levels` quyền người duyệt theo cấp); null nếu đối tượng đã có request PENDING. */
  create(a: NewApproval, policy: ApprovalPolicy, levels: string[]): Promise<{ id: string; expiresAt: Date } | null>;
  byIdempotencyKey(userId: string, key: string): Promise<{ request: ApprovalRequest; hash: string } | null>;
  get(id: string, forUpdate?: boolean): Promise<ApprovalRequest | null>;
  pendingFor(subjectType: string, subjectId: string): Promise<ApprovalRequest | null>;
  /** Cập nhật tóm tắt của request PENDING khi đối tượng đổi trong lúc chờ duyệt (người duyệt thấy dữ liệu mới). */
  refreshPendingSummary(subjectType: string, subjectId: string, summary: Record<string, unknown>): Promise<void>;
  /** Bước hiện tại đã duyệt, chuyển sang cấp sau; trả version mới. */
  advance(id: string): Promise<number>;
  /** Request PENDING đã quá hạn (job), khóa SKIP LOCKED. */
  dueForExpiry(limit: number): Promise<ApprovalRequest[]>;
  steps(id: string): Promise<ApprovalStep[]>;
  decideStep(id: string, level: number, decidedBy: string, decision: 'APPROVED' | 'REJECTED', reason: string | null): Promise<void>;
  /** Kết thúc request; trả version mới. */
  finish(id: string, status: Exclude<ApprovalStatus, 'PENDING'>): Promise<number>;
  /** `approverPermissions`: quyền người xem đang giữ ở PLATFORM (lọc TO_DECIDE). */
  list(
    view: ApprovalView,
    userId: string,
    approverPermissions: string[],
    q: { status?: ApprovalStatus; subjectType?: string; after?: Keyset; limit: number },
  ): Promise<Cursored<ApprovalRequest>[]>;
  /** Số request đang chờ người xem quyết định (`pendingCount`, API-ACC-075). */
  countToDecide(userId: string, approverPermissions: string[]): Promise<number>;
  /** Quyền người duyệt của mọi policy ACTIVE (không được gỡ khỏi role, BR-ACC-049). */
  approverPermissions(): Promise<string[]>;
}
