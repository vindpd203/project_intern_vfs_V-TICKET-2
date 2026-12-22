import { queryOne, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { PreferenceRepository } from '../../application/ports';
import type { NotificationSetting, Preferences } from '../../domain/preferences';

interface Row {
  preferred_categories: string[];
  preferred_cities: string[];
  preferred_venue_ids: string[];
  price_min_vnd: string | null;
  price_max_vnd: string | null;
  preferred_zone: string | null;
  prefer_aisle: boolean;
  default_party_size: number;
  accessibility_needs: string[];
  accessibility_consent_at: Date | null;
  personalization_consent_at: Date | null;
  version: number;
}

export class PgPreferenceRepository implements PreferenceRepository {
  constructor(private readonly db: Queryable) {}

  async get(userId: string) {
    const r = await queryOne<Row>(this.db, 'SELECT * FROM user_profiles WHERE user_id = $1', [userId]);
    if (!r) return null;
    const preferences: Preferences = {
      preferredCategories: r.preferred_categories,
      preferredProvinces: r.preferred_cities,
      preferredVenueIds: r.preferred_venue_ids,
      priceRange: r.price_min_vnd === null || r.price_max_vnd === null ? null : { minVnd: Number(r.price_min_vnd), maxVnd: Number(r.price_max_vnd) },
      seatPreference: { zone: r.preferred_zone, aisle: r.prefer_aisle, defaultPartySize: r.default_party_size },
      accessibilityNeeds: r.accessibility_needs,
      accessibilityConsent: r.accessibility_consent_at !== null,
      personalizationConsent: r.personalization_consent_at !== null,
    };
    return { preferences, version: r.version };
  }

  async save(userId: string, p: Preferences, expectedVersion: number): Promise<number | null> {
    // Thời điểm đồng ý giữ nguyên khi vẫn đồng ý; rút đồng ý → null (CHECK buộc accessibility_needs rỗng).
    const set = `preferred_categories = $2, preferred_cities = $3, preferred_venue_ids = $4, price_min_vnd = $5, price_max_vnd = $6,
      preferred_zone = $7, prefer_aisle = $8, default_party_size = $9, accessibility_needs = $10,
      accessibility_consent_at = CASE WHEN $11 THEN coalesce(p.accessibility_consent_at, now()) END,
      personalization_consent_at = CASE WHEN $12 THEN coalesce(p.personalization_consent_at, now()) END,
      version = p.version + 1, updated_at = now()`;
    // If-Match "0" = chưa từng lưu sở thích: tạo dòng mặc định (version 0) rồi cập nhật như thường.
    if (expectedVersion === 0) await this.db.query('INSERT INTO user_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [userId]);
    const sql = `UPDATE user_profiles AS p SET ${set} WHERE user_id = $1 AND version = $13 RETURNING version`;
    const row = await queryOne<{ version: number }>(this.db, sql, [
      userId,
      p.preferredCategories,
      p.preferredProvinces,
      p.preferredVenueIds,
      p.priceRange?.minVnd ?? null,
      p.priceRange?.maxVnd ?? null,
      p.seatPreference.zone,
      p.seatPreference.aisle,
      p.seatPreference.defaultPartySize,
      p.accessibilityNeeds,
      p.accessibilityConsent,
      p.personalizationConsent,
      expectedVersion,
    ]);
    return row?.version ?? null;
  }

  async notifications(userId: string): Promise<NotificationSetting[]> {
    const { rows } = await this.db.query<NotificationSetting>(
      'SELECT category, channel, enabled FROM notification_preferences WHERE user_id = $1',
      [userId],
    );
    return rows;
  }

  async replaceNotifications(userId: string, items: NotificationSetting[]): Promise<number> {
    await this.db.query('DELETE FROM notification_preferences WHERE user_id = $1', [userId]);
    await this.db.query(
      `INSERT INTO notification_preferences (user_id, category, channel, enabled)
       SELECT $1, c, ch, e FROM unnest($2::text[], $3::text[], $4::boolean[]) AS t(c, ch, e)`,
      [userId, items.map((i) => i.category), items.map((i) => i.channel), items.map((i) => i.enabled)],
    );
    const row = await queryOne<{ v: number }>(
      this.db,
      `INSERT INTO user_profiles AS p (user_id, notification_version) VALUES ($1, 1)
       ON CONFLICT (user_id) DO UPDATE SET notification_version = p.notification_version + 1
       RETURNING notification_version AS v`,
      [userId],
    );
    return row!.v;
  }
}
