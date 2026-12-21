import type { Cursored, Keyset } from './history.repository';

export type ViolationSource = 'MANUAL_REPORT' | 'FAE_RISK' | 'AIM_ANOMALY' | 'SUPPORT_CASE';
export type ViolationStatus = 'OPEN' | 'ACTIONED' | 'DISMISSED';
export type ViolationAction = 'DISMISS' | 'WARN' | 'LOCK';

export interface NewViolation {
  userId: string;
  source: ViolationSource;
  category: string;
  severity: string;
  description: string;
  evidenceRefs: string[];
  sourceEventId?: string;
  eventId?: string;
  reportedBy?: string;
}

export interface Violation {
  id: string;
  userId: string;
  userEmail: string;
  source: ViolationSource;
  category: string;
  severity: string;
  description: string;
  status: ViolationStatus;
  evidenceRefs: string[];
  signalCount: number;
  eventId: string | null;
  reportedBy: string | null;
  resolvedBy: string | null;
  resolutionAction: ViolationAction | null;
  resolutionReason: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
}

export interface ViolationFilter {
  status?: ViolationStatus;
  category?: string;
  severity?: string;
  source?: ViolationSource;
  userId?: string;
  /** Keyset (createdAt, id) giảm dần. */
  after?: Keyset;
  limit: number;
}

/** `account_violations` (FEAT-ACC-027). */
export interface ViolationRepository {
  /** Gộp vào vi phạm OPEN cùng (user, nguồn, loại) nếu có (EC-ACC-031). */
  report(v: NewViolation): Promise<{ id: string; version: number; merged: boolean }>;
  getForUpdate(id: string): Promise<Violation | null>;
  resolve(id: string, by: string, action: ViolationAction, reason: string): Promise<number>;
  /** Trả tối đa `limit + 1` dòng. */
  list(f: ViolationFilter): Promise<Cursored<Violation>[]>;
}
