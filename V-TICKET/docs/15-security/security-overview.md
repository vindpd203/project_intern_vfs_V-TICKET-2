# Security Overview — V-TICKET 2.0

> Mô hình mối đe dọa (threat model) STRIDE cho hệ thống bán vé. **Đề xuất** — chưa có code; chưa có kiểm thử bảo mật nào được thực hiện.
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
    U["Trình duyệt / Staff app (không tin cậy)"] -->|"HTTPS REST /api/v1, WSS /ws"| API["Backend NestJS (modular monolith)"]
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
