import { DomainError } from '../../../../shared/domain/domain-error';
import {
  checkNotificationSettings,
  checkPreferences,
  DEFAULT_PREFERENCES,
  notificationMatrix,
  type NotificationSetting,
  type Preferences,
} from '../../domain/preferences';
import type { IdentityDeps } from '../ports';

/** FEAT-ACC-019/020: API-ACC-052..055 và query service cho module khác (BR-ACC-039). */
export class PreferenceUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-052: chưa lưu lần nào → mặc định, version 0. */
  async get(userId: string) {
    return (await this.deps.uow.repos.preferences.get(userId)) ?? { preferences: DEFAULT_PREFERENCES, version: 0 };
  }

  /** API-ACC-053: thay toàn bộ, khóa lạc quan theo `If-Match`. */
  update(userId: string, input: Preferences, expectedVersion: number) {
    const preferences = checkPreferences(input);
    return this.deps.uow.transaction(async (repos) => {
      const version = await repos.preferences.save(userId, preferences, expectedVersion);
      if (version === null) throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Sở thích đã bị sửa ở nơi khác, tải lại rồi thử lại');
      // Không đưa dữ liệu tiếp cận vào payload: event chỉ báo REC/AIM làm mới cache.
      await repos.events.publish({
        eventType: 'identity.profile.preferences_updated',
        aggregateType: 'user_profile',
        aggregateId: userId,
        aggregateVersion: version,
        actor: { type: 'USER', userId },
        payload: { userId },
      });
      return { preferences: (await repos.preferences.get(userId))!.preferences, version };
    });
  }

  /** API-ACC-054. */
  async notifications(userId: string) {
    return { items: notificationMatrix(await this.deps.uow.repos.preferences.notifications(userId)) };
  }

  /** API-ACC-055: ô không gửi trở về mặc định. */
  async updateNotifications(userId: string, items: NotificationSetting[]) {
    const user = await this.deps.uow.repos.users.getUser(userId);
    checkNotificationSettings(items, user?.phoneVerified ?? false);
    await this.deps.uow.transaction(async (repos) => {
      const version = await repos.preferences.replaceNotifications(userId, items);
      await repos.events.publish({
        eventType: 'identity.notification_preferences.updated',
        aggregateType: 'notification_preferences',
        aggregateId: userId,
        aggregateVersion: version,
        actor: { type: 'USER', userId },
        payload: { userId },
      });
    });
    return this.notifications(userId);
  }

  /** `IdentityQueryService.getSeatingProfile` (BR-ACC-039): chỉ trả phần người dùng đã đồng ý chia sẻ. */
  async seatingProfile(userId: string) {
    const { preferences: p } = await this.get(userId);
    return {
      userId,
      ...(p.personalizationConsent && {
        preferredCategories: p.preferredCategories,
        preferredProvinces: p.preferredProvinces,
        preferredVenueIds: p.preferredVenueIds,
        priceRange: p.priceRange,
        seatPreference: p.seatPreference,
      }),
      accessibilityNeeds: p.accessibilityConsent ? p.accessibilityNeeds : [],
    };
  }
}
