import request from 'supertest';
import { grantPlatformRole } from '../helpers';
import { API, type useIdentityApi } from './http';

export interface OrgUser {
  id: string;
  email: string;
  token: string;
}

/** Helper dùng chung cho spec tổ chức/phê duyệt: user có role, tổ chức đã duyệt, mời thành viên, step-up OTP. */
export function orgFixtures(t: ReturnType<typeof useIdentityApi>) {
  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

  async function user(email: string, role?: string): Promise<OrgUser> {
    t.rateLimiter.reset(); // đăng ký/đăng nhập nhiều user trong một test
    await t.verifiedUser(email);
    const { rows } = await t.pool.query('SELECT id FROM users WHERE email_normalized = $1', [email]);
    if (role) await grantPlatformRole(t.pool, rows[0].id, role);
    return { id: rows[0].id as string, email, token: (await t.login(email)).accessToken };
  }

  let taxSeq = 0;
  const createOrg = (owner: OrgUser) =>
    request(t.app)
      .post(`${API}/organizations`)
      .set(bearer(owner.token))
      .send({
        name: 'Nhà hát Sen',
        legalName: 'Công ty TNHH Sen',
        taxCode: String(1000000000 + ++taxSeq),
        type: 'COMPANY',
        contactEmail: 'lienhe@sen.vn',
      });
  const approvalOf = async (subjectId: string) =>
    (await t.pool.query('SELECT id FROM approval_requests WHERE subject_id = $1 ORDER BY created_at DESC', [subjectId])).rows[0].id as string;
  const decide = (actor: OrgUser, approvalId: string, body: object) =>
    request(t.app).post(`${API}/approvals/${approvalId}/decisions`).set(bearer(actor.token)).send({ level: 1, ...body });
  const events = async (type: string) =>
    (await t.pool.query(`SELECT payload->'payload' AS p FROM outbox_messages WHERE event_type = $1`, [type])).rows.map((r) => r.p);
  const getOrg = (actor: OrgUser, orgId: string) => request(t.app).get(`${API}/organizations/${orgId}`).set(bearer(actor.token));

  async function stepUp(actor: OrgUser) {
    // Bỏ qua thời gian chờ gửi lại 60 s và hạn mức gửi để một test lấy được nhiều step-up.
    await t.pool.query(`UPDATE otp_challenges SET created_at = created_at - interval '1 hour' WHERE user_id = $1`, [actor.id]);
    const sent = await request(t.app).post(`${API}/auth/otp/send`).set(bearer(actor.token)).send({ purpose: 'STEP_UP', channel: 'EMAIL' });
    const code = /(\d{6})/.exec((await t.mailer.to(actor.email)).at(-1)!.text)![1];
    const ok = await request(t.app).post(`${API}/auth/otp/verify`).set(bearer(actor.token)).send({ otpId: sent.body.otpId, code });
    return ok.body.stepUpToken as string;
  }

  /** Tổ chức đã được Admin duyệt; trả id. */
  async function activeOrg(owner: OrgUser, admin: OrgUser) {
    const { body } = await createOrg(owner).expect(201);
    await decide(admin, await approvalOf(body.id), { decision: 'APPROVE' }).expect(200);
    return body.id as string;
  }

  /** Mời và chấp nhận; trả token lời mời đã dùng. */
  async function join(owner: OrgUser, orgId: string, member: OrgUser, role = 'VENUE_MANAGER') {
    await request(t.app)
      .post(`${API}/organizations/${orgId}/invitations`)
      .set(bearer(owner.token))
      .send({ email: member.email, role, scopeType: 'ORGANIZATION' })
      .expect(201);
    const token = /token=([\w-]+)/.exec((await t.mailer.to(member.email)).at(-1)!.text)![1];
    await request(t.app).post(`${API}/invitations/${token}/accept`).set(bearer(member.token)).expect(200);
    // phiên cũ vẫn dùng được: quyền đọc trực tiếp từ DB
  }

  return { bearer, user, createOrg, approvalOf, decide, events, getOrg, stepUp, activeOrg, join };
}

