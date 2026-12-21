import type { UserStatus } from '../../domain/user';
import type { ClientInfo, LoginMethod } from './user.repository';

export interface RefreshRecord {
  id: string;
  sessionId: string;
  familyId: string;
  status: 'ACTIVE' | 'ROTATED' | 'REVOKED' | 'EXPIRED';
  /** Đã ROTATED trong cửa sổ ân hạn (BR-ACC-009). */
  inGrace: boolean;
  /** Token và phiên còn hạn, phiên còn ACTIVE. */
  usable: boolean;
  userId: string;
  userStatus: UserStatus;
  ver: number;
}

export interface SessionView {
  id: string;
  deviceName: string | null;
  ipPrefix: string | null;
  createdAt: Date;
  lastUsedAt: Date;
}

/** Aggregate Session: sessions + refresh_tokens. */
export interface SessionRepository {
  create(
    userId: string,
    client: ClientInfo,
    absoluteSeconds: number,
    opts?: { method?: LoginMethod; deviceId?: string | null; riskLevel?: string },
  ): Promise<string>;
  deviceOf(sessionId: string): Promise<string | null>;
  /** Thu hồi mọi phiên ACTIVE trên một thiết bị (API-ACC-021). */
  revokeByDevice(deviceId: string, reason: string): Promise<number>;
  addRefreshToken(id: string, sessionId: string, familyId: string, hash: Buffer, ttlSeconds: number): Promise<void>;
  /** Khóa dòng token để hai request refresh cùng token chạy tuần tự. */
  findRefreshForUpdate(hash: Buffer, graceSeconds: number): Promise<RefreshRecord | null>;
  rotateRefreshToken(old: RefreshRecord, newId: string, newHash: Buffer, ttlSeconds: number): Promise<void>;
  listActive(userId: string): Promise<SessionView[]>;
  /** Các hàm revoke* thu hồi phiên ACTIVE cùng refresh token của chúng; trả số phiên bị thu hồi. */
  revoke(sessionId: string, reason: string, userId?: string): Promise<number>;
  /** Trả `userId` của phiên vừa thu hồi; null nếu token không khớp phiên ACTIVE nào. */
  revokeByRefreshHash(hash: Buffer, reason: string): Promise<string | null>;
  revokeAllOfUser(userId: string, reason: string, exceptSessionId?: string): Promise<number>;
  revokeOverLimit(userId: string, max: number): Promise<number>;
  /**
   * BR-ACC-045: khóa dòng `users` rồi tính giới hạn chặt nhất trên các role ACTIVE (`fallbackMax` khi chưa có role)
   * và số phiên ACTIVE hiện có.
   */
  sessionLimit(userId: string, fallbackMax: number): Promise<{ max: number; denyNew: boolean; active: number }>;
}
