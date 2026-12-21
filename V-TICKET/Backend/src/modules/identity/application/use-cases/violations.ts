import type { EventEnvelope } from '../../../../shared/application/event-publisher';
import { DomainError } from '../../../../shared/domain/domain-error';
import type { LockReasonCode } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { IdentityDeps, IdentityRepositories, ViolationAction, ViolationFilter, ViolationSource } from '../ports';
import type { AccountStatusUseCases } from './account-status';
import { decodeCursor, keysetPage } from './history';
import { maskEmail } from './organizations';

/** Lý do khóa suy từ loại vi phạm (FEAT-ACC-027 "reasonCode suy từ loại vi phạm"). */
const LOCK_REASON: Record<string, LockReasonCode> = {
  BOT: 'BOT',
  FRAUD: 'FRAUD',
  SCALPING: 'FRAUD',
  ABUSE: 'ABUSE',
  ACCOUNT_SHARING: 'SECURITY',
  OTHER: 'OTHER',
};
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ViolationReport {
  userId: string;
  category: string;
  description: string;
  evidenceRefs: string[];
  eventId?: string;
}

/** FEAT-ACC-027: API-ACC-071..073 và consumer tín hiệu FAE/AIM (BR-ACC-051). */
export class ViolationUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly accountStatus: AccountStatusUseCases,
  ) {}

  /** API-ACC-072: gộp vào vi phạm OPEN cùng loại → 200, tạo mới → 201. */
  report(actorId: string, input: ViolationReport) {
    return this.deps.uow.transaction(async (repos) => {
      const target = await repos.users.getUser(input.userId);
      if (!target || target.status === 'DELETED') throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy người dùng');
      // shortcut: báo cáo tay chưa có thang mức độ trong đặc tả → MEDIUM; Admin đánh giá khi xử lý.
      const saved = await repos.violations.report({ ...input, source: 'MANUAL_REPORT', severity: 'MEDIUM', reportedBy: actorId });
      await repos.audit.record(
        accAudit('violation.report', actorId, { resourceType: 'account_violation', resourceId: saved.id, metadata: { userId: input.userId, merged: saved.merged } }),
      );
      return { violationId: saved.id, status: 'OPEN' as const, merged: saved.merged };
    });
  }

  /** API-ACC-071 (BR-ACC-030): email che; mỗi lần xem được audit. */
  async list(actorId: string, q: Omit<ViolationFilter, 'after'> & { cursor?: string }) {
    const rows = await this.deps.uow.repos.violations.list({ ...q, after: q.cursor ? decodeCursor(q.cursor) : undefined });
    const { items, nextCursor } = keysetPage(rows, q.limit);
    await this.deps.uow.transaction((repos) =>
      repos.audit.record(accAudit('violation.list', actorId, { resourceType: 'account_violation', metadata: { filter: { ...q, cursor: undefined } } })),
    );
    return { items: items.map(({ userEmail, ...v }) => ({ ...v, userEmailMasked: maskEmail(userEmail) })), nextCursor };
  }

  /** API-ACC-073: người xử lý ≠ người báo cáo; LOCK đi đúng luồng khóa (thẩm quyền BR-ACC-027) trong cùng transaction. */
  resolve(actorId: string, violationId: string, input: { action: ViolationAction; reason: string; supportCaseId?: string }) {
    return this.deps.uow.transaction(async (repos) => {
      const v = await repos.violations.getForUpdate(violationId);
      if (!v) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy vi phạm');
      if (v.status !== 'OPEN') throw new DomainError('ACC_VIOLATION_ALREADY_RESOLVED', 409, 'Vi phạm đã được xử lý');
      if (v.reportedBy === actorId || v.userId === actorId) {
        throw new DomainError('ACC_SELF_ACTION_FORBIDDEN', 403, 'Người báo cáo hoặc người bị báo cáo không tự xử lý');
      }
      const target = (await repos.users.getUser(v.userId))!;
      if (target.status === 'LOCKED' && input.action !== 'DISMISS') {
        throw new DomainError('ACC_INVALID_STATE_TRANSITION', 409, 'Tài khoản đã bị khóa, chỉ bỏ qua được vi phạm');
      }
      if (input.action === 'LOCK') {
        await this.accountStatus.lockIn(repos, actorId, v.userId, {
          reasonCode: LOCK_REASON[v.category] ?? 'OTHER',
          reason: input.reason,
          supportCaseId: input.supportCaseId,
        });
      }
      if (input.action === 'WARN') {
        // shortcut: Notification Center (MOD-14) chưa có → cảnh báo SECURITY gửi bằng email.
        await repos.mail.enqueue({
          to: target.email,
          subject: 'Cảnh báo vi phạm điều khoản V-TICKET',
          text: `Tài khoản của bạn bị ghi nhận hành vi ${v.category}. Lặp lại có thể dẫn tới khóa tài khoản. Lý do: ${input.reason}`,
        });
      }
      const version = await repos.violations.resolve(violationId, actorId, input.action, input.reason);
      await repos.events.publish({
        eventType: 'identity.violation.resolved',
        aggregateType: 'account_violation',
        aggregateId: violationId,
        aggregateVersion: version,
        actor: { type: 'USER', userId: actorId },
        payload: { violationId, userId: v.userId, category: v.category, action: input.action },
      });
      await repos.audit.record(
        accAudit(`violation.${input.action.toLowerCase()}`, actorId, {
          resourceType: 'account_violation',
          resourceId: violationId,
          reason: input.reason,
          metadata: { userId: v.userId, supportCaseId: input.supportCaseId },
        }),
      );
      return { status: input.action === 'DISMISS' ? 'DISMISSED' : 'ACTIONED', actionTaken: input.action };
    });
  }

  /**
   * Consumer `access.risk.flagged` (FAE) và `ml.anomaly.detected` (AIM, đối tượng là user): chỉ ghi vi phạm OPEN,
   * không tự khóa (BR-ACC-051). Trùng eventId do relay chặn qua `processed_events`.
   * shortcut: tín hiệu chưa mang loại vi phạm → OTHER; lý do chi tiết nằm trong mô tả.
   */
  async ingestSignal(repos: IdentityRepositories, event: EventEnvelope) {
    const p = event.payload as Record<string, unknown>;
    const fromFae = event.eventType === 'access.risk.flagged';
    if (!fromFae && p.subjectType !== 'USER') return;
    const userId = String((fromFae ? p.userId : p.subjectUserId) ?? '');
    if (!UUID.test(userId) || !(await repos.users.getUser(userId))) return;
    const rawSeverity = String((fromFae ? p.level : p.severity) ?? 'MEDIUM').toUpperCase();
    const source: ViolationSource = fromFae ? 'FAE_RISK' : 'AIM_ANOMALY';
    const reasons = fromFae ? (p.topReasons as string[] | undefined)?.join(', ') : (p.anomalyType as string | undefined);
    await repos.violations.report({
      userId,
      source,
      category: 'OTHER',
      severity: SEVERITIES.includes(rawSeverity) ? rawSeverity : 'MEDIUM',
      description: `Tín hiệu ${event.eventType}${reasons ? `: ${reasons}` : ''}`.slice(0, 2000),
      evidenceRefs: [`${fromFae ? 'risk_assessment' : 'anomaly_alert'}:${String(fromFae ? p.assessmentId : p.alertId)}`],
      sourceEventId: event.eventId,
      eventId: UUID.test(String(p.eventId)) ? String(p.eventId) : undefined,
    });
  }
}
