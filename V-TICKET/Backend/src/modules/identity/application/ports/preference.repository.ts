import type { NotificationSetting, Preferences } from '../../domain/preferences';

/** `user_profiles` + `notification_preferences` (FEAT-ACC-019/020). Dòng chưa có = mặc định, version 0. */
export interface PreferenceRepository {
  get(userId: string): Promise<{ preferences: Preferences; version: number } | null>;
  /** Ghi đè nếu version khớp (lạc quan); trả version mới hoặc null khi lệch. */
  save(userId: string, preferences: Preferences, expectedVersion: number): Promise<number | null>;
  notifications(userId: string): Promise<NotificationSetting[]>;
  /** Thay toàn bộ ma trận; trả `notification_version` mới (khóa event). */
  replaceNotifications(userId: string, items: NotificationSetting[]): Promise<number>;
}
