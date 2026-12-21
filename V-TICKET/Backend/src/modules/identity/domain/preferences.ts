import { DomainError } from '../../../shared/domain/domain-error';

export const EVENT_CATEGORIES = [
  'CONCERT', 'FESTIVAL', 'SPORTS', 'CINEMA', 'THEATRE', 'CONFERENCE', 'EXHIBITION', 'PERFORMING_ARTS', 'CORPORATE', 'AMUSEMENT',
] as const;
export const SEAT_ZONES = ['NEAR_STAGE', 'CENTER', 'SIDE', 'BACK', 'BALCONY', 'ANY'] as const;
export const ACCESSIBILITY_NEEDS = ['WHEELCHAIR', 'LIMITED_MOBILITY', 'HEARING', 'VISION', 'COMPANION_SEAT'] as const;

/** FEAT-ACC-019: hồ sơ cá nhân hóa (API-ACC-052/053). */
export interface Preferences {
  preferredCategories: string[];
  preferredProvinces: string[];
  preferredVenueIds: string[];
  priceRange: { minVnd: number; maxVnd: number } | null;
  seatPreference: { zone: string | null; aisle: boolean; defaultPartySize: number };
  accessibilityNeeds: string[];
  accessibilityConsent: boolean;
  personalizationConsent: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  preferredCategories: [],
  preferredProvinces: [],
  preferredVenueIds: [],
  priceRange: null,
  seatPreference: { zone: null, aisle: false, defaultPartySize: 1 },
  accessibilityNeeds: [],
  accessibilityConsent: false,
  personalizationConsent: false,
};

/** BR-ACC-039: nhu cầu tiếp cận chỉ lưu khi có đồng ý; rút đồng ý thì xóa ngay. */
export function checkPreferences(p: Preferences): Preferences {
  if (!p.accessibilityConsent && p.accessibilityNeeds.length > 0) {
    throw new DomainError('ACC_CONSENT_REQUIRED', 422, 'Cần đồng ý chia sẻ nhu cầu tiếp cận trước khi lưu');
  }
  if (p.priceRange && p.priceRange.minVnd > p.priceRange.maxVnd) {
    throw new DomainError('ACC_VALIDATION_FAILED', 422, 'Khoảng giá không hợp lệ');
  }
  return p;
}

export const NOTIFICATION_CATEGORIES = [
  'SALES_OPENING', 'QUEUE_TURN', 'HOLD_EXPIRING', 'PAYMENT', 'TICKET', 'EVENT_CHANGE', 'REFUND', 'TICKET_TRANSFER', 'PROMOTION', 'SECURITY',
] as const;
export const NOTIFICATION_CHANNELS = ['IN_APP', 'EMAIL', 'SMS', 'PUSH'] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];
export interface NotificationSetting {
  category: NotificationCategory;
  channel: NotificationChannel;
  enabled: boolean;
}

/** BR-ACC-040: thông báo giao dịch, kênh IN_APP luôn bật. */
const MANDATORY = new Set<NotificationCategory>(['SECURITY', 'PAYMENT', 'TICKET', 'EVENT_CHANGE', 'REFUND', 'TICKET_TRANSFER']);

const isLocked = (c: NotificationCategory, ch: NotificationChannel) => MANDATORY.has(c) && ch === 'IN_APP';

/** Mặc định BR-ACC-040: PROMOTION tắt mọi kênh (opt-in); loại khác bật IN_APP + EMAIL. */
const defaultEnabled = (c: NotificationCategory, ch: NotificationChannel) => c !== 'PROMOTION' && (ch === 'IN_APP' || ch === 'EMAIL');

/** Ma trận đủ 10 × 4; ô chưa cấu hình lấy mặc định. */
export function notificationMatrix(stored: NotificationSetting[]) {
  const saved = new Map(stored.map((s) => [`${s.category}:${s.channel}`, s.enabled]));
  return NOTIFICATION_CATEGORIES.flatMap((category) =>
    NOTIFICATION_CHANNELS.map((channel) => {
      const locked = isLocked(category, channel);
      const enabled = locked || (saved.get(`${category}:${channel}`) ?? defaultEnabled(category, channel));
      return { category, channel, enabled, locked };
    }),
  );
}

/** Kiểm tra trước khi thay ma trận (API-ACC-055). */
export function checkNotificationSettings(items: NotificationSetting[], phoneVerified: boolean) {
  const seen = new Set<string>();
  for (const { category, channel, enabled } of items) {
    const key = `${category}:${channel}`;
    if (seen.has(key)) throw new DomainError('ACC_VALIDATION_FAILED', 422, `Trùng cặp ${key}`);
    seen.add(key);
    if (!enabled && isLocked(category, channel)) {
      throw new DomainError('ACC_NOTIFICATION_CHANNEL_REQUIRED', 422, `Thông báo ${category} luôn gửi trong ứng dụng`);
    }
    if (enabled && channel === 'SMS' && !phoneVerified) {
      throw new DomainError('ACC_PHONE_NOT_VERIFIED', 422, 'Cần xác minh số điện thoại trước khi bật SMS');
    }
  }
}
