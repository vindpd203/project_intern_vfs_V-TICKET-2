import request from 'supertest';
import { API, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

const prefs = (over: Record<string, unknown> = {}) => ({
  preferredCategories: ['CONCERT'],
  preferredProvinces: ['Hà Nội'],
  preferredVenueIds: [],
  priceRange: { minVnd: 100_000, maxVnd: 2_000_000 },
  seatPreference: { zone: 'CENTER', aisle: true, defaultPartySize: 2 },
  accessibilityNeeds: ['WHEELCHAIR'],
  accessibilityConsent: true,
  personalizationConsent: true,
  ...over,
});

async function token() {
  await t.verifiedUser();
  return (await t.login()).accessToken;
}

describe('sở thích cá nhân hóa (FEAT-ACC-019)', () => {
  test('chưa lưu → mặc định ETag "0"; thiếu If-Match 428; lệch version 409', async () => {
    const at = await token();
    const get = await request(t.app).get(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).expect(200);
    expect(get.headers.etag).toBe('"0"');
    expect(get.body).toMatchObject({ accessibilityConsent: false, accessibilityNeeds: [] });
    await request(t.app).put(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).send(prefs()).expect(428);
    await request(t.app).put(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).set('If-Match', '"5"').send(prefs()).expect(409);
    const put = await request(t.app).put(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).set('If-Match', '"0"').send(prefs()).expect(200);
    expect(put.headers.etag).toBe('"1"');
    await request(t.app).put(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).set('If-Match', '"0"').send(prefs()).expect(409);
  });

  test('TC-ACC-083: rút đồng ý tiếp cận xóa dữ liệu ngay; gửi nhu cầu khi chưa đồng ý → 422; query chỉ trả phần đã đồng ý', async () => {
    const at = await token();
    const put = (body: object, version: number) =>
      request(t.app).put(`${API}/me/preferences`).set('Authorization', `Bearer ${at}`).set('If-Match', `"${version}"`).send(body);
    await put(prefs(), 0).expect(200);
    const userId = (await t.pool.query('SELECT user_id FROM user_profiles')).rows[0].user_id as string;
    expect((await t.identity.queries.getSeatingProfile(userId)).accessibilityNeeds).toEqual(['WHEELCHAIR']);

    const withdrawn = await put(prefs({ accessibilityConsent: false, accessibilityNeeds: [], personalizationConsent: false }), 1).expect(200);
    expect(withdrawn.body).toMatchObject({ accessibilityNeeds: [], accessibilityConsent: false });
    const row = (await t.pool.query('SELECT accessibility_needs, accessibility_consent_at FROM user_profiles')).rows[0];
    expect(row).toEqual({ accessibility_needs: [], accessibility_consent_at: null });
    const profile = await t.identity.queries.getSeatingProfile(userId);
    expect(profile).toEqual({ userId, accessibilityNeeds: [] }); // rút đồng ý cá nhân hóa → không lộ sở thích

    const bad = await put(prefs({ accessibilityConsent: false }), 2).expect(422);
    expect(bad.body.code).toBe('ACC_CONSENT_REQUIRED');
    expect((await t.pool.query(`SELECT count(*)::int n FROM domain_events WHERE event_type = 'identity.profile.preferences_updated'`)).rows[0].n).toBe(2);
  });

  test('khoảng giá ngược → 422', async () => {
    const at = await token();
    const res = await request(t.app)
      .put(`${API}/me/preferences`)
      .set('Authorization', `Bearer ${at}`)
      .set('If-Match', '"0"')
      .send(prefs({ priceRange: { minVnd: 5, maxVnd: 1 } }))
      .expect(422);
    expect(res.body.code).toBe('ACC_VALIDATION_FAILED');
  });
});

describe('tùy chọn thông báo (FEAT-ACC-020)', () => {
  test('mặc định: PROMOTION tắt, IN_APP của loại bắt buộc khóa bật', async () => {
    const at = await token();
    const { body } = await request(t.app).get(`${API}/me/notification-preferences`).set('Authorization', `Bearer ${at}`).expect(200);
    expect(body.items).toHaveLength(40);
    const cell = (c: string, ch: string) => body.items.find((i: { category: string; channel: string }) => i.category === c && i.channel === ch);
    expect(cell('PROMOTION', 'EMAIL')).toMatchObject({ enabled: false, locked: false });
    expect(cell('REFUND', 'IN_APP')).toMatchObject({ enabled: true, locked: true });
    expect(cell('SALES_OPENING', 'SMS')).toMatchObject({ enabled: false });
  });

  test('TC-ACC-084: tắt kênh bắt buộc 422; SMS khi chưa xác minh SĐT 422; tắt PROMOTION 200', async () => {
    const at = await token();
    const put = (items: object[]) =>
      request(t.app).put(`${API}/me/notification-preferences`).set('Authorization', `Bearer ${at}`).send({ items });
    expect((await put([{ category: 'REFUND', channel: 'IN_APP', enabled: false }]).expect(422)).body.code).toBe('ACC_NOTIFICATION_CHANNEL_REQUIRED');
    expect((await put([{ category: 'TICKET', channel: 'SMS', enabled: true }]).expect(422)).body.code).toBe('ACC_PHONE_NOT_VERIFIED');
    const ok = await put(['IN_APP', 'EMAIL', 'SMS', 'PUSH'].map((channel) => ({ category: 'PROMOTION', channel, enabled: false }))).expect(200);
    expect(ok.body.items.filter((i: { category: string; enabled: boolean }) => i.category === 'PROMOTION' && i.enabled)).toHaveLength(0);
    await put([{ category: 'SALES_OPENING', channel: 'EMAIL', enabled: false }]).expect(200);
    expect((await t.pool.query(`SELECT count(*)::int n FROM domain_events WHERE event_type = 'identity.notification_preferences.updated'`)).rows[0].n).toBe(2);
  });
});
