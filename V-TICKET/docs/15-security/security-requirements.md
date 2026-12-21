# Security Requirements — V-TICKET 2.0

> **Nơi định nghĩa duy nhất** các yêu cầu bảo mật `SEC-NNN`. Mọi file khác chỉ tham chiếu.
> Đã có khung Express, PostgreSQL và 15 route Identity. Phạm vi còn lại theo [tiến độ](../../../PROGRESS.md).
> Tham chiếu chuẩn: OWASP ASVS 4.0.3 (chương V1–V14), OWASP Top 10:2021 (A01–A10), OWASP API Security Top 10:2023 (API1–API10). Khi dự án chuyển sang phiên bản chuẩn mới hơn (ví dụ ASVS 5.0), cập nhật cột tham chiếu.

## 1. Quy ước

| Cột | Ý nghĩa |
|---|---|
| Nhóm NFR | Nhóm yêu cầu phi chức năng trong [non-functional-requirements.md](../04-requirements/non-functional-requirements.md) mà SEC thuộc về (Security, Privacy, Auditability, Availability). Ánh xạ tới mã `NFR-NNN` cụ thể được ghi tại [requirements-traceability.md](../04-requirements/requirements-traceability.md) |
| Module | Mã module chịu trách nhiệm thực thi chính |
| Kiểm chứng | U = unit, I = integration, C = concurrency, E = E2E, P = performance, R = review/scan |
| Phase | Phase 1–5 theo [lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2) — phase sớm nhất yêu cầu phải có, theo phase của module thực thi (thay cho MVP/P1/P2 của mindmap gốc) |

## 2. Danh sách yêu cầu

### 2.1. Xác thực và phiên

| ID | Yêu cầu | Module | Nhóm NFR | OWASP | Kiểm chứng | Phase |
|---|---|---|---|---|---|---|
| SEC-001 | Mật khẩu hash bằng Argon2id, salt riêng, tham số cấu hình được, rehash khi nâng tham số | ACC | Security | ASVS V2.4; A02, A07 | U, R | Phase 1 |
| SEC-002 | Mật khẩu 10–128 ký tự theo BR-ACC-002, từ chối mật khẩu phổ biến/đã lộ | ACC | Security | ASVS V2.1; A07 | U | Phase 1 |
| SEC-003 | Access token JWT TTL ~15 phút, kiểm `alg` theo whitelist, `iss`, `aud`, `exp`; không nhúng permission | ACC | Security | ASVS V3.5; A07; API2 | U, I | Phase 1 |
| SEC-004 | Refresh token opaque, xoay vòng mỗi lần dùng, lưu hash, cookie `HttpOnly; Secure; SameSite=Strict`; tái sử dụng → thu hồi cả family (ADR-011) | ACC | Security | ASVS V3; A07; API2 | I, E | Phase 1 |
| SEC-005 | 2FA TOTP bắt buộc cho SUPER_ADMIN, ADMIN, OPERATOR, ACCOUNTANT; step-up cho hành động nhạy cảm; recovery code một lần; API quản trị/vận hành kiểm claim `amr` chứa `mfa` (BR-OPS-028) | ACC | Security | ASVS V2.8; A07 | I, E | Phase 1 (guard MFA cho `/api/v1/admin/*`, `/api/v1/ops/*`: Phase 5 theo MOD-14) |
| SEC-006 | Rate limit và khóa tạm thời cho đăng nhập, quên mật khẩu, TOTP, refresh, đăng ký | ACC | Security, Availability | ASVS V2.2, V11.1; A07; API4 | I, P | Phase 1 |
| SEC-007 | Không lộ sự tồn tại tài khoản qua đăng nhập, quên mật khẩu, đăng ký | ACC | Security | ASVS V2.2; A07 | I | Phase 1 |

### 2.2. Phân quyền

| ID | Yêu cầu | Module | Nhóm NFR | OWASP | Kiểm chứng | Phase |
|---|---|---|---|---|---|---|
| SEC-008 | Deny-by-default: mọi route cần middleware `requirePermission(...)` hoặc `publicRoute()` tường minh (Express — ADR-015); route thiếu khai báo làm fail test | ACC (mọi module) | Security | ASVS V4.1; A01; API5 | U, I | Phase 1 |
| SEC-009 | Object-level authorization: lọc scope trong truy vấn; tài nguyên ngoài scope trả 404 | Mọi module | Security | ASVS V4.2; A01; API1 | I | Phase 1 |
| SEC-010 | Thực thi SOD-01..07 trong domain, mỗi SoD có test âm; mọi loại đối tượng của engine phê duyệt chung MOD-01 áp dụng người duyệt ≠ người yêu cầu và hai cấp do hai người khác nhau (BR-ACC-053) | ACC, EVT, FAE, PAY, RCV, TTM | Security, Auditability | ASVS V4, V11; A01, A04 | I | Phase 1 (SOD-03/04 + engine phê duyệt); SOD-01 Phase 2; SOD-02, SOD-07 Phase 4; SOD-06 Phase 5 |
| SEC-011 | Chặn tự gán quyền; gán/thu hồi ADMIN, SUPER_ADMIN cần Super Admin thứ hai duyệt | ACC | Security | ASVS V4.1; A01; API5 | I | Phase 1 |
| SEC-012 | Break-glass: lý do bắt buộc, step-up TOTP, ≤ 60 phút, cảnh báo Super Admin khác, audit mọi request | ACC | Security, Auditability | ASVS V4, V7; A01, A09 | I | Phase 5 (chưa có FEAT break-glass ở MOD-01) |
| SEC-013 | Chống seat hoarding: giới hạn hold hiệu lực/user/suất, tối đa vé/đơn theo policy, TTL hold, rate limit API giữ ghế, phát hiện mẫu giữ–bỏ lặp lại | BKG | Security, Availability | ASVS V11.1; A04; API6 | I, C, P | Phase 2 (phát hiện mẫu: Phase 4, MOD-16) |
| SEC-014 | Chống bot khi mở bán: admission token của phòng chờ gắn user + phiên, dùng một lần, có TTL; bot challenge ở đăng ký/join queue | WRM, FAE | Security, Availability | ASVS V11.1; A04; API6 | I, P | Phase 2 (bot challenge: Phase 4, MOD-16) |

### 2.3. Vé, thanh toán, nghiệp vụ

| ID | Yêu cầu | Module | Nhóm NFR | OWASP | Kiểm chứng | Phase |
|---|---|---|---|---|---|---|
| SEC-015 | QR vé là token ký số (ticket id + version), không chứa PII; check-in kiểm chữ ký **và** trạng thái server; vé `VOIDED/REVOKED` bị từ chối | TKT | Security | ASVS V6, V11; A08 | U, I, E | Phase 2 |
| SEC-016 | Check-in đúng một lần (INV-006), Staff chỉ tại performance/gate được phân công còn hiệu lực | TKT | Security | ASVS V4.2, V11; A01 | I, C | Phase 2 |
| SEC-017 | Hoàn tiền chỉ về phương thức gốc, tổng hoàn ≤ đã trả (INV-005), duyệt theo ngưỡng, SOD-01 | PAY | Security, Auditability | ASVS V11; A04 | I, C | Phase 2 |
| SEC-018 | Callback thanh toán: kiểm chữ ký, đối chiếu số tiền + đơn, xử lý idempotent | PAY | Security | ASVS V13; A08; API10 | I, C | Phase 2 |
| SEC-019 | Giá, giảm giá, phí luôn tính lại phía server (INV-010); bỏ qua mọi giá từ client | BKG, PRC | Security | ASVS V11; A04; API3 | U, I | Phase 2 (lát cắt PRC tối thiểu) |
| SEC-020 | Bán lại/chuyển nhượng: trần giá `resale.max_price_ratio`, giới hạn số lần chuyển nhượng, audit | RSL, TKT | Security | ASVS V11; A04; API6 | I | Phase 2 (giới hạn chuyển nhượng tối thiểu ở MOD-09) + Phase 4 (MOD-10) |
| SEC-021 | Validate input theo whitelist, từ chối field lạ; SQL chỉ qua truy vấn tham số hóa hoặc `$queryRaw` dạng tagged template (tham số hóa), cấm `$queryRawUnsafe` với dữ liệu người dùng | Mọi module | Security | ASVS V5; A03; API3, API8 | U, R | Phase 1 |
| SEC-022 | Response lỗi theo problem+json, không lộ stack trace, SQL, đường dẫn nội bộ | Mọi module | Security | ASVS V7.4; A05 | I | Phase 1 |
| SEC-031 | WebSocket `/ws`: xác thực khi kết nối, kiểm quyền khi subscribe từng kênh, giới hạn kích thước message và tốc độ | BKG, WRM, OPS | Security, Availability | ASVS V13; A01; API4 | I | Phase 2 |
| SEC-035 | Upload (ảnh sự kiện, nhập sơ đồ ghế, hồ sơ xác minh tổ chức, tệp đính kèm hỗ trợ): kiểm loại nội dung thực tế, giới hạn kích thước, tên file sinh ngẫu nhiên, không thực thi; tệp riêng tư chỉ ở bucket `private` qua presigned URL; tệp hỗ trợ phải quét mã độc (`scan_status = CLEAN`) trước khi cho tải | EVT, MAP, ACC, TKT, OPS | Security | ASVS V12; A04 | I | Phase 1 (EVT, MAP, ACC) + Phase 2 (TKT) |

### 2.4. Dữ liệu, audit, vận hành

| ID | Yêu cầu | Module | Nhóm NFR | OWASP | Kiểm chứng | Phase |
|---|---|---|---|---|---|---|
| SEC-023 | Phân loại dữ liệu và masking PII theo role tại response DTO server ([data-protection §3](data-protection.md)) | ACC, TKT, BKG | Privacy | ASVS V8.3; A01; API3 | I | Phase 1 |
| SEC-024 | TLS cho mọi kết nối ngoài local; mã hóa TOTP secret; mã hóa backup | OPS, ACC | Security, Privacy | ASVS V6, V9; A02 | R | Phase 1 |
| SEC-025 | Secret (khóa JWT, khóa ký QR, mật khẩu DB) không nằm trong repo; quét secret trong CI | OPS | Security | ASVS V14.1; A05 | R | Phase 1 |
| SEC-026 | Đồng ý xử lý dữ liệu theo mục đích, rút lại đồng ý, xem/tải/yêu cầu xóa dữ liệu cá nhân | ACC | Privacy | ASVS V8.3 | E | Phase 1 |
| SEC-027 | Audit hành động nhạy cảm theo danh mục [audit-logging §3](audit-logging.md); `audit_logs` append-only (INV-013) | Shared kernel, mọi module | Auditability | ASVS V7; A09 | I | Phase 1 |
| SEC-028 | Cảnh báo bảo mật: tái sử dụng refresh token, đột biến đăng nhập sai/403/429, break-glass, sửa cấu hình hệ thống | OPS | Security, Auditability | ASVS V7; A09 | R | Phase 2 (cảnh báo cơ bản) → Phase 5 (đầy đủ) |
| SEC-029 | Quét lỗ hổng dependency mỗi PR; 0 high/critical chưa có ngoại lệ ghi nhận | OPS | Security | ASVS V14.2; A06 | R | Phase 1 |
| SEC-030 | Security headers (CSP, HSTS, `X-Content-Type-Options`, `frame-ancestors`), CORS whitelist theo môi trường; endpoint dùng cookie (refresh/logout) kiểm `Origin` | ACC, OPS | Security | ASVS V14.4, V13; A05 | I, R | Phase 1 |
| SEC-032 | Dữ liệu `sim`/`lab` cách ly bằng DB role (INV-012), dataset mô phỏng không chứa PII thật | TWN, LAB | Privacy | ASVS V8; A04 | I | Phase 5 |
| SEC-033 | Analyst và dữ liệu ML chỉ truy cập dữ liệu ẩn danh/tổng hợp | AIM, ACC | Privacy | ASVS V8; A01 | I | Phase 5 |
| SEC-036 | Đăng nhập Google (OIDC): Authorization Code + PKCE, `state`/`nonce` một lần, xác minh ID token (JWKS, `iss`, `aud`, `exp`, `email_verified`), liên kết theo `sub`; email trùng tài khoản có mật khẩu chỉ liên kết sau khi xác nhận mật khẩu (BR-ACC-036) | ACC | Security | ASVS V2, V3; A07 | I | Phase 1 |
| SEC-037 | OTP và đăng nhập bất thường: OTP lưu băm, dùng một lần, giới hạn thử/gửi lại/hạn mức theo đích và IP (BR-ACC-035); chỉ SĐT đã xác minh làm định danh (BR-ACC-034); chấm rủi ro đăng nhập, `HIGH` buộc OTP email, phát `identity.session.suspicious_login_detected` (BR-ACC-044) | ACC | Security | ASVS V2.7, V2.2; A07 | U, I | Phase 1 |
| SEC-034 | Xuất danh sách người mua (CSV) cần permission riêng, giới hạn trường, audit `pii.export` | EVT, BKG | Privacy, Auditability | ASVS V8, V7; A01 | I | Phase 2 |

## 3. Truy vết ngược: mối đe dọa → SEC

| Mối đe dọa ([security-overview](security-overview.md)) | SEC |
|---|---|
| Bot / scalper | SEC-013, SEC-014, SEC-020 |
| Credential stuffing | SEC-001, SEC-002, SEC-005, SEC-006, SEC-007 |
| Seat hoarding qua hold | SEC-013 |
| QR forgery / replay | SEC-015, SEC-016 |
| Refund fraud | SEC-010, SEC-017, SEC-027 |
| Privilege escalation | SEC-008, SEC-010, SEC-011, SEC-012 |
| IDOR | SEC-009, SEC-023 |
| Giả mạo callback thanh toán | SEC-018 |
| Chiếm tài khoản qua Google/OTP | SEC-036, SEC-037 |
| Tự duyệt qua engine phê duyệt | SEC-010 |
| Tệp đính kèm độc hại | SEC-035 |

## 4. Thống kê

Đếm theo phase **sớm nhất** yêu cầu xuất hiện (nhiều SEC còn phần mở rộng ở phase sau — xem cột Phase).

| Phase sớm nhất | Số SEC |
|---|---|
| Phase 1 | 23 |
| Phase 2 | 11 |
| Phase 5 | 3 |
| **Tổng** | **37** (SEC-001 … SEC-037; SEC-036, SEC-037 bổ sung theo đặc tả v2) |

## 5. Liên kết

[security-overview](security-overview.md) · [authentication-security](authentication-security.md) · [authorization-security](authorization-security.md) · [data-protection](data-protection.md) · [audit-logging](audit-logging.md) · [code-quality](../13-engineering/code-quality.md)

## Kiểm tra tại ranh giới tích hợp

| Kiểm soát | Tiêu chí và bằng chứng |
|---|---|
| Danh tính, bí mật và dữ liệu cá nhân | [Hợp đồng JWT §3](../10-api/authentication.md#3-access-token-jwt), TC-GEN-015/018/019/031. Kiểm cả khóa lưu trữ, phản hồi API, log ứng dụng và log CI bằng dữ liệu tổng hợp. Phân biệt quota email 202 và giới hạn request có 429 theo BR-ACC-005/029 |
| Phân quyền, cô lập và audit | [Phạm vi từng thao tác](../05-roles-permissions/README.md), TC-GEN-016/030. Khi đổi tổ chức không được ghép quyền từ hai assignment. Đối chiếu hành động nhạy cảm với log đã che, kiểm DB từ chối sửa lịch sử |
| Thanh toán mô phỏng | Theo SEC-018 và [BR-PAY-029](../06-modules/08-wallet-payment/business-rules.md), kiểm callback đúng, sai chữ ký, lệch đơn hoặc số tiền và giao lặp. Từ chối đầu vào sai trước thay đổi trạng thái. Retry hợp lệ không nhân đôi ghi sổ hoặc phát vé |
| Soát vé | Theo SEC-015 và [quyền TKT](../06-modules/09-ticket-checkin/roles-permissions.md), dùng hai máy cùng quét và thử QR phiên bản cũ sau chuyển nhượng. Kiểm cả chữ ký, phiên bản, trạng thái, scope và số lần check-in thành công. Giữ bằng chứng không chứa QR |

Đây là tiêu chí kiểm thử. Xem [phần chưa triển khai trong pipeline](../16-devops/ci-cd.md) trước khi kết luận đạt NFR-023 hoặc NFR-025.
