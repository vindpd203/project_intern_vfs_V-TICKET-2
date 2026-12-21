# Security Overview — V-TICKET 2.0

> Mô hình mối đe dọa (threat model) STRIDE cho hệ thống bán vé. **Đề xuất** — chưa có kiểm thử bảo mật nào được thực hiện.
> Yêu cầu bảo mật có mã `SEC-NNN` được định nghĩa tại [security-requirements.md](security-requirements.md); file này chỉ tham chiếu.

## 1. Tài sản cần bảo vệ

| Tài sản | Vì sao quan trọng | Module |
|---|---|---|
| Tồn kho ghế theo suất diễn (`performance_seats`, `seat_holds`) | Bị chiếm giữ/bán trùng = mất doanh thu, mất uy tín | BKG |
| Tiền: `payments`, `refunds`, sổ cái (`journal_entries`, `ledger_postings`), ví mô phỏng | Gian lận hoàn tiền, ghi trùng | PAY |
| Vé và QR (`tickets`, `checkins`) | Vé giả, dùng lại vé | TKT |
| Tài khoản và phiên (`user_credentials`, `mfa_factors`, `refresh_tokens`) | Chiếm tài khoản → mua/bán lại vé của nạn nhân | ACC |
| Role assignment và quyền | Leo thang đặc quyền → duyệt hoàn tiền, sửa sự kiện | ACC |
| Dữ liệu cá nhân khách hàng | Nghĩa vụ pháp lý ([data-protection](data-protection.md)) | ACC, TKT |
| `audit_logs`, `domain_events` | Bằng chứng truy vết (INV-013) | Shared kernel |
| Hàng đợi và kết quả phân phối (`queue_entries`, `lottery_draws`) | Công bằng khi mở bán | WRM, FAE |

## 2. Ranh giới tin cậy

```mermaid
flowchart LR
    U["Trình duyệt / Staff app (không tin cậy)"] -->|"HTTPS REST /api/v1, WSS /ws"| API["Backend Express (modular monolith)"]
    BOT["Bot / scalper"] -->|"HTTPS"| API
    PSP["Cổng thanh toán mô phỏng (callback)"] -->|"Callback có chữ ký"| API
    API --> DB[("PostgreSQL: public, sim, lab")]
    API --> R[("Redis — chờ PoC")]
    OPS["Đội hạ tầng (ngoài RBAC ứng dụng)"] -.->|"Truy cập hạ tầng, có audit"| DB
```

Mọi dữ liệu từ client (giá, số lượng vé, ID tài nguyên, trạng thái) là **không tin cậy**; server tính lại giá (INV-010) và kiểm scope mọi ID.

## 3. STRIDE

| Loại | Mối đe dọa cụ thể của V-TICKET | Tác động | Biện pháp chính | SEC |
|---|---|---|---|---|
| **S**poofing | Credential stuffing chiếm tài khoản khách để lấy vé đã mua | Mất vé, chuyển nhượng trái phép | Argon2id, rate limit, lockout tạm thời, 2FA cho role nhạy cảm, thông điệp chung | SEC-001, SEC-005, SEC-006, SEC-007 |
| S | Đánh cắp refresh token | Duy trì phiên trái phép | Refresh token xoay vòng + phát hiện tái sử dụng (ADR-011), cookie httpOnly | SEC-004 |
| S | Giả mạo callback thanh toán | Đơn `PAID` không có tiền | Kiểm chữ ký callback, đối chiếu số tiền/đơn, idempotent | SEC-018 |
| **T**ampering | Sửa giá/giảm giá ở client | Mua giá thấp | Tính lại giá phía server | SEC-019 |
| T | Giả mạo QR vé | Vào cửa trái phép | QR ký số, kiểm chữ ký + trạng thái vé phía server | SEC-015 |
| T | Sửa `audit_logs`/sổ cái để che gian lận | Mất bằng chứng | Append-only ở DB role (INV-003, INV-013) | SEC-027 |
| **R**epudiation | Kế toán phủ nhận đã duyệt hoàn tiền; Operator phủ nhận đã thực thi phương án Recovery | Tranh chấp nội bộ | Audit đầy đủ actor, scope, lý do, trước/sau | SEC-027 |
| **I**nformation disclosure | IDOR: đổi `orderId`/`ticketId` để xem đơn, vé, QR của người khác | Lộ PII, cướp vé | Object-level check trong truy vấn, 404 cho tài nguyên ngoài scope | SEC-009 |
| I | Staff/Operator/Analyst xem quá nhiều PII | Vi phạm Least Privilege, pháp lý | Masking theo role, Analyst chỉ dữ liệu ẩn danh | SEC-023, SEC-033 |
| I | Lỗi trả stack trace/SQL | Lộ cấu trúc hệ thống | problem+json an toàn | SEC-022 |
| **D**enial of service | 200.000 lượt truy cập khi mở bán (mục tiêu nghiên cứu) bị bot khuếch đại | Người thật không mua được | Waiting room, rate limit, admission token | SEC-014 |
| D | **Seat hoarding**: tạo nhiều hold để giam ghế 5 phút liên tục | Ghế "ảo" hết, người thật không mua được | Giới hạn hold hiệu lực/user/suất, tối đa 6 vé, TTL, rate limit hold API, phát hiện mẫu giữ–bỏ lặp lại | SEC-013 |
| **E**levation of privilege | Organizer tự gán ADMIN; Admin duyệt sự kiện của tổ chức mình | Bỏ qua kiểm soát | Chặn tự nâng quyền, two-person rule, SoD | SEC-010, SEC-011 |
| E | Lạm dụng break-glass | Truy cập không kiểm soát | Lý do bắt buộc, ≤ 60 phút, cảnh báo, audit | SEC-012 |

## 4. Mối đe dọa đặc thù ngành vé

| Mối đe dọa | Mô tả | Biện pháp | SEC | Phase |
|---|---|---|---|---|
| Bot / scalper | Script mua số lượng lớn khi mở bán rồi bán lại giá cao | Waiting room có admission token gắn user, một lần dùng; giới hạn vé/đơn và vé/tài khoản/sự kiện; bot challenge, chấm điểm rủi ro và quota/lottery của MOD-16 FAE (Phase 4; Weighted Lottery/Hybrid Phase 5); trần giá bán lại `resale.max_price_ratio` (Phase 4) | SEC-013, SEC-014, SEC-020 | Phase 2 + Phase 4 |
| Seat hoarding qua hold | Xem bảng STRIDE | | SEC-013 | Phase 2 |
| QR forgery | Tự tạo QR cho ghế bất kỳ | Chữ ký số; QR không chứa dữ liệu tự tin cậy | SEC-015 | Phase 2 |
| QR replay | Chụp màn hình QR dùng hai lần, hoặc dùng QR cũ sau khi đã chuyển nhượng | Unique check-in (INV-006); vé `VOIDED` khi chuyển nhượng → QR cũ bị từ chối; QR động (theo `event_policies` của MOD-02) | SEC-015, SEC-016 | Phase 2 |
| Refund fraud | Tự tạo và tự duyệt hoàn tiền; hoàn vượt; hoàn sang tài khoản khác | SOD-01, ngưỡng duyệt, hoàn tiền hàng loạt qua engine phê duyệt 2 cấp (MOD-01), INV-005, chỉ hoàn về phương thức gốc | SEC-017 | Phase 2 |
| Privilege escalation | Xem bảng STRIDE | | SEC-010, SEC-011 | Phase 1 |
| IDOR | Xem bảng STRIDE | | SEC-009 | Phase 1 |
| Lạm dụng chuyển nhượng | Chuyển nhượng vé để lách giới hạn/bán chợ đen | Giới hạn số lần chuyển nhượng theo `TransferPolicyService` (sở hữu MOD-10; MOD-09 hiện thực tối thiểu ở Phase 2), phí chuyển nhượng giữ trên ví khi yêu cầu, audit | SEC-020 | Phase 2 + Phase 4 |
| Chiếm tài khoản qua Google/OTP | Liên kết Google bằng email trùng; dò mã OTP; SIM tái cấp | Liên kết theo `sub` + xác nhận mật khẩu, OTP băm + giới hạn lần thử, chỉ SĐT đã xác minh ([authentication-security §6](authentication-security.md#6-phương-thức-đăng-nhập-bổ-sung-spec-v2)) | SEC-036, SEC-037 | Phase 1 |
| Tự duyệt qua engine phê duyệt | Người tạo yêu cầu (hoàn tiền hàng loạt, đổi sơ đồ sau mở bán, phương án phục hồi…) tự duyệt hoặc một người duyệt cả hai cấp | BR-ACC-053 ([authorization-security §3.1](authorization-security.md#31-engine-phê-duyệt-chung-mod-01)) | SEC-010 | Phase 1 |
| Tệp đính kèm độc hại | Khách tải tệp chứa mã độc vào yêu cầu hỗ trợ | Kiểm loại/kích thước, quét `scan_status`, bucket `private` + presigned URL ([data-protection §3.1](data-protection.md#31-tệp-đính-kèm-hỗ-trợ-khách-hàng-mod-09)) | SEC-035 | Phase 2 |

## 5. Tài liệu chi tiết

| File | Nội dung |
|---|---|
| [authentication-security.md](authentication-security.md) | Mật khẩu, JWT, refresh rotation, 2FA, rate limit, lockout |
| [authorization-security.md](authorization-security.md) | Scoped RBAC, object-level check, SoD, break-glass |
| [data-protection.md](data-protection.md) | Phân loại PII, masking, mã hóa, lưu trữ, Nghị định 13/2023/NĐ-CP |
| [audit-logging.md](audit-logging.md) | Đặc tả chuẩn bảng `audit_logs` |
| [security-requirements.md](security-requirements.md) | Danh sách `SEC-NNN` + truy vết |

Liên quan: [role-overview](../05-roles-permissions/role-overview.md) · [access-control](../05-roles-permissions/access-control.md) · [business-invariants](../03-business-analysis/business-invariants.md)

## 6. Threat model chi tiết (Phase 3 — 21/12/2026)

> Thẩm định ở mức **thiết kế**. Chỉ MOD-01 Identity có code; mọi biện pháp ngoài Identity là **Planned**. Chỉ mô tả phòng thủ.

### 6.1. Actor và điểm vào

| Actor | Mức tin cậy | Điểm vào |
|---|---|---|
| Guest, Customer | Không tin cậy | `/api/v1/*` công khai và có JWT, `/ws`, SPA |
| Organizer, Venue Manager, Accountant, Analyst | Tin cậy một phần, giới hạn scope tổ chức/venue | `/api/v1/organizer/*`, `/api/v1/accounting/*` … |
| Staff (thiết bị cổng) | Tin cậy một phần, giới hạn performance + gate + thời hạn | `POST` check-in/verify, gói offline |
| Operator, Admin, Super Admin | Đặc quyền, bắt buộc `amr` chứa `mfa` (BR-OPS-028) | `/api/v1/ops/*`, `/api/v1/admin/*` |
| Provider thanh toán mô phỏng | Tin cậy có điều kiện (chữ ký + timestamp) | Callback `POST` của PAY |
| Bot/scalper, kẻ tấn công | Thù địch | Như Guest/Customer |
| Đội hạ tầng, pipeline CI | Ngoài RBAC ứng dụng | Docker host, DB, GitHub Actions, GHCR |

### 6.2. Ranh giới tin cậy và luồng dữ liệu

```mermaid
flowchart LR
    subgraph Z0["Z0 Internet - không tin cậy"]
        C["Trình duyệt / app Staff"]
        B["Bot"]
        P["Provider mô phỏng"]
    end
    subgraph Z1["Z1 Edge"]
        PX["proxy TLS + rate limit IP"]
    end
    subgraph Z2["Z2 Ứng dụng"]
        API["api: auth, permission, scope, invariant"]
        W["worker: jobs, outbox relay"]
    end
    subgraph Z3["Z3 Dữ liệu"]
        DB[("PostgreSQL")]
        SEC[("Secret: khóa JWT, khóa ký QR, DB password")]
    end
    subgraph Z4["Z4 Chuỗi cung ứng"]
        CI["GitHub Actions"] --> REG["GHCR image"]
    end
    C -->|"TB1 HTTPS/WSS"| PX
    B -->|"TB1"| PX
    P -->|"TB1 callback ký số"| PX
    PX -->|"TB2"| API
    API -->|"TB3 role DB riêng"| DB
    W -->|"TB3"| DB
    SEC -.->|"TB4 env khi khởi động"| API
    REG -->|"TB5 pull theo digest"| API
```

| Ranh giới | Điều kiểm tại ranh giới | Trạng thái |
|---|---|---|
| TB1 Internet → proxy | TLS 1.2+, giới hạn body, rate limit IP, chặn `/metrics` và health chi tiết | Planned (Compose hiện publish backend `127.0.0.1:8000`, chưa có proxy TLS) |
| TB2 proxy → api | JWT ES256 (whitelist thuật toán), permission, scope từ dữ liệu, Zod validate, `Idempotency-Key` | Một phần: Identity có JWT + Zod; `requirePermission` + scope tổ chức (TASK-036a/b) và `iss`/`aud`/`jti` (TASK-035a, 21/12/2026, chưa CI); chưa có `Idempotency-Key` |
| TB3 app → DB | Role DB tối thiểu, `REVOKE UPDATE/DELETE` bảng append-only, `statement_timeout` | Một phần (21/12/2026): `migrate` dùng role chủ DB; `backend` dùng `vticket_api` thuộc nhóm `vticket_app` chỉ DML ([0002](../../Backend/db/migrations/0002_app_role.sql)); `statement_timeout`/`lock_timeout` trong `withTransaction`. Bảng append-only chưa có |
| TB4 secret → process | Secret qua env/secret store, không log | Một phần: thiếu `JWT_PRIVATE_KEY` thì backend tự sinh khóa tạm ([docker-compose.yml](../../docker-compose.yml)) — chấp nhận ở local, phải fail-closed ngoài local |
| TB5 CI → image | Scan secret/SAST/dependency/image trước publish | Job `secrets` (gitleaks, toàn lịch sử) chặn `publish`; smoke bỏ `set -x` và mask token (21/12/2026, chưa chạy trên CI). Chưa có SAST, scan dependency/image |

### 6.3. STRIDE theo điểm vào và rủi ro tồn dư

| ID | Điểm vào | STRIDE | Mối đe dọa | Biện pháp (SEC) | Tồn dư sau biện pháp |
|---|---|---|---|---|---|
| TM-01 | `POST /auth/login`, refresh | S | Credential stuffing, refresh token bị đánh cắp | SEC-001/004/005/006/007; xoay vòng + phát hiện tái dùng (ADR-011) | Trung bình — chưa có rate limit/lockout trong code; access token bị lộ dùng được tới hết TTL 15 phút |
| TM-02 | Mọi route có `:id` | I/E | IDOR đơn/vé/hold người khác | SEC-009: lọc `user_id`/scope trong truy vấn, ngoài scope → 404 | Thấp nếu test ma trận quyền TC-GEN-016 đạt; cao nếu một route quên lọc |
| TM-03 | API Organizer | E | Organizer org B đọc/sửa sự kiện, ghế, báo cáo org A | Scope suy từ `events.organization_id`, không tin `organizationId` từ body; kiểm từng phần tử trong lệnh hàng loạt | Thấp; còn rủi ro qua export/báo cáo tổng hợp (SEC-034) |
| TM-04 | `POST /orders`, checkout | T | Client gửi giá/tổng/giảm giá | SEC-019, INV-010: server tính lại, bỏ qua field giá client (TC-BKG-023); `pricingVersion` (TC-BKG-084) | Thấp |
| TM-05 | Callback PAY | S/T/R | Callback giả, sửa số tiền, phát lại | SEC-018: chữ ký + timestamp ±300 s, đối chiếu số tiền/đơn, unique `provider_txn_id` | Thấp với provider mô phỏng; khóa ký callback là secret cần xoay |
| TM-06 | Check-in/verify | S/T | QR giả, QR cũ, vé đã thu hồi, quét lặp | §6.5 | Trung bình ở chế độ offline (§6.6) |
| TM-07 | Check-in | E | Staff quét suất/cổng ngoài phân công | `staff_assignments` còn hiệu lực + gate (TC-TKT-030, TC-TKT-017, TC-TKT-082) | Thấp |
| TM-08 | `POST /holds` | D | Seat hoarding, 10.000 request một ghế làm cạn pool | SEC-013/014, waiting room, `lock_timeout`, pool có giới hạn | Trung bình — chưa đo |
| TM-09 | `/ws` subscribe | I | Nghe kênh ops/hàng đợi người khác | Kiểm quyền khi subscribe (SEC-031, TC-GEN-037) | Thấp |
| TM-10 | Log, artifact CI | I | Token/mật khẩu/link xác minh lộ qua log | BR-OPS-015 masking; [FileMailSink](../../Backend/src/shared/infrastructure/mail/file-mail-sink.ts) ghi thư ra file, log chỉ ghi người nhận đã che | Trung bình: smoke đã mask token; thư không còn vào log container, nhưng payload outbox vẫn giữ link token |
| TM-11 | Chuỗi cung ứng | T | Dependency/image có lỗ hổng, secret commit | SEC-025/029, NFR-023 | **Cao** — mới có quét secret (gitleaks); chưa scan dependency/image (VT-AUDIT-044) |
| TM-12 | `audit_logs`, sổ cái | T/R | Sửa để che gian lận | INV-003/013: role DB chỉ INSERT | Thấp sau migration GRANT; DB superuser vẫn sửa được (ngoài RBAC, cần audit hạ tầng) |

### 6.4. Sáu kiểm tra phân quyền bắt buộc

| Kiểm tra | Điểm thực thi | Không được làm | Test |
|---|---|---|---|
| Organizer chỉ trong tổ chức mình | Use case nhận `actorScope`; SQL `JOIN events … WHERE organization_id = ANY(:orgIds)` | Tin `organizationId` từ body/query | TC-EVT-034, TC-EVT-068, TC-BKG-029 |
| Customer sở hữu đơn/vé/hold | `WHERE id = :id AND user_id = :sub` | Tải rồi so sánh ở controller | TC-BKG-014, TC-BKG-024, TC-BKG-028 |
| Staff check-in theo phạm vi | Assignment `ACTIVE` cho performance + gate, trong thời hạn | Chỉ kiểm role STAFF | TC-TKT-030, TC-TKT-017, TC-TKT-082 |
| Client không đặt giá | PRC tính giá phía server, Zod schema không nhận field giá | Dùng `totalAmount` từ client | TC-BKG-023 |
| Vé bị thu hồi bị từ chối | Check-in đọc trạng thái vé **trong DB** sau khi kiểm chữ ký | Chỉ tin chữ ký QR | TC-TKT-013, TC-TKT-014 |
| QR hợp lệ ≠ check-in nhiều lần | `UPDATE tickets SET status='CHECKED_IN' WHERE id=:id AND status='ISSUED'` + partial unique `checkins` (INV-006) | Đọc trạng thái rồi ghi ở hai bước | C11, TC-TKT-012, TC-GEN-033 |

### 6.5. Thiết kế QR — thẩm định

| Mục | Nội dung |
|---|---|
| Problem | QR phải chống giả, chống dùng lại, thu hồi được, không lộ PII, hoạt động khi mạng cổng kém |
| Alternatives | (A) ID opaque ngẫu nhiên, luôn tra server; (B) payload ký số Ed25519 + tra server (BR-TKT-006); (C) HMAC — cần chia secret cho thiết bị; (D) QR động TOTP |
| Decision (Proposed, ADR-021) | **(A)** mặc định: token mờ ngẫu nhiên ≥128 bit, DB lưu băm, luôn xác thực online. **(B)** `VT1.<payload>.<sig>` (payload `{r: ticketRef, p, v: qr_version, t, k: kid}`) chỉ bổ sung nếu PO duyệt check-in offline (QR-OD-1). Với cả hai, quyết định cuối luôn là trạng thái DB |
| Rationale | Chữ ký cho phép từ chối QR giả mà không chạm DB (giảm tải khi dò) và cho phép offline có giới hạn; Ed25519 chỉ phát khóa công khai cho thiết bị |
| Trade-offs | Phức tạp hơn (A): quản lý khóa, `kid`, xoay khóa. Nếu Phase 2 **không** làm offline thì (A) đủ và đơn giản hơn — xem quyết định mở QR-OD-1 |
| Thu hồi | `qr_version` tăng khi cấp lại/chuyển nhượng; vé `VOIDED/REVOKED/LOCKED` bị từ chối khi tra DB. Chữ ký không bao giờ đủ để chấp nhận |
| Single-use | Cập nhật có điều kiện trên `tickets` + partial unique `checkins(ticket_id) WHERE result='ACCEPTED'`; hai thiết bị quét đồng thời → đúng 1 `ACCEPTED`, còn lại `REJECTED_ALREADY_CHECKED_IN` |
| Verification | TC-GEN-033, C11, TC-TKT-013/014; review khóa không nằm trong bundle FE |
| Conditions to Revisit | Lộ khóa ký (→ xoay `kid`, vô hiệu token cũ); tỷ lệ `REJECTED_INVALID_TOKEN` tăng đột biến; quyết định bỏ offline |

QR-OD-1 (cần Product Owner): Phase 2 có cần check-in offline không? Nếu không, khuyến nghị (A) để bớt quản lý khóa; nếu có, giữ (B).

### 6.6. Giới hạn check-in offline (BR-TKT-022)

| Giới hạn | Hệ quả an toàn |
|---|---|
| Tắt mặc định, Operator bật theo cổng | Rủi ro chỉ ở cổng đã chấp nhận |
| Thiết bị chỉ có danh sách vé của performance + gate được phân công, gói ≤ 30 phút | Lộ thiết bị chỉ lộ `ticketRef`, không PII |
| Mỗi thiết bị tự chặn quét lặp cục bộ | **Không** chặn được cùng QR quét ở hai thiết bị offline khác nhau |
| Đồng bộ ≤ 30 s khi có mạng; lượt trùng → `REJECTED_DUPLICATE_OFFLINE` + cảnh báo | Phát hiện **sau** khi người thứ hai đã vào — rủi ro tồn dư được đo bằng `duplicate_offline_total`, không loại bỏ được |
| Vé bị thu hồi sau khi tải gói | Vẫn được chấp nhận offline tới khi đồng bộ — tồn dư chấp nhận, giới hạn bởi cửa sổ 30 phút |

### 6.7. Khoảng trống hiện tại (bằng chứng code)

| Khoảng trống | Bằng chứng | Mức | Xử lý |
|---|---|---|---|
| Access token thiếu `iss`/`aud`/`jti` | `jwt.sign({ sid, ver }, …)` trong [jwt-access-token.service.ts](../../Backend/src/modules/identity/infrastructure/security/jwt-access-token.service.ts) | Medium | VT-AUDIT-046 — đã sửa cục bộ 21/12/2026 (TASK-035a), chưa CI |
| Chưa có middleware permission/scope chung | Chỉ có `createRequireUser` trong `presentation/http/middleware.ts` của Identity | High trước khi thêm module nghiệp vụ | Làm trước MOD-02/04 |
| Chưa rate limit, chưa header bảo mật | [app.ts](../../Backend/src/app.ts) chỉ có `express.json({ limit: '100kb' })` | Medium | SEC-005, SEC-030 |
| Fallback chuỗi kết nối mặc định có mật khẩu | `config.ts` `databaseUrl` mặc định `vticket:vticket@localhost` | Low (chỉ local) | Fail-closed khi `NODE_ENV=production` |
| Log/CI | VT-AUDIT-043, VT-AUDIT-044 | High | ci-cd.md "Nghiệm thu an toàn pipeline" |
