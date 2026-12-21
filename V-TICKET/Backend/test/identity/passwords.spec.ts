import request from 'supertest';
import { API, EMAIL, PASSWORD, useIdentityApi } from './http';

jest.setTimeout(30_000);

const t = useIdentityApi();

describe('mật khẩu (API-ACC-008..010)', () => {
  test('quên mật khẩu với email lạ vẫn 202, không gửi mail', async () => {
    await request(t.app).post(`${API}/auth/password/forgot`).send({ email: 'x@example.com' }).expect(202);
    expect(await t.mailer.all()).toHaveLength(0);
  });

  test('đặt lại: mật khẩu yếu → 422 và token còn dùng được; thành công thu hồi mọi phiên, gỡ khóa, token 1 lần', async () => {
    await t.verifiedUser();
    const session = await t.login();
    await t.pool.query(`UPDATE users SET locked_until = now() + interval '10 minutes'`);
    await request(t.app).post(`${API}/auth/password/forgot`).send({ email: EMAIL }).expect(202);
    const token = await t.mailer.lastToken(EMAIL);

    await request(t.app).post(`${API}/auth/password/reset`).send({ token, newPassword: 'ngan' }).expect(422);
    await request(t.app).post(`${API}/auth/password/reset`).send({ token, newPassword: 'mat-khau-moi-2026' }).expect(204);
    await t.refresh(session.cookie).expect(401);
    await t.me(session.accessToken).expect(401);
    await t.login(EMAIL, 'mat-khau-moi-2026');
    const reused = await request(t.app).post(`${API}/auth/password/reset`).send({ token, newPassword: 'mat-khau-khac-2026' }).expect(400);
    expect(reused.body.code).toBe('ACC_TOKEN_INVALID');
  });

  test('đổi mật khẩu: sai mật khẩu hiện tại → 401; thành công giữ phiên hiện tại, thu hồi phiên khác, access token cũ hết hiệu lực', async () => {
    await t.verifiedUser();
    const current = await t.login();
    const other = await t.login();
    const change = (currentPassword: string) =>
      request(t.app)
        .put(`${API}/me/password`)
        .set('Authorization', `Bearer ${current.accessToken}`)
        .send({ currentPassword, newPassword: 'mat-khau-moi-2026' });

    await change('sai-mat-khau-99').expect(401);
    await change(PASSWORD).expect(204);
    await t.me(current.accessToken).expect(401); // `ver` đã tăng
    await t.refresh(other.cookie).expect(401);
    const renewed = await t.refresh(current.cookie).expect(200);
    await t.me(renewed.body.accessToken).expect(200);
    await request(t.app).post(`${API}/auth/login`).send({ email: EMAIL, password: PASSWORD }).expect(401);
    await t.login(EMAIL, 'mat-khau-moi-2026');
  });
});
