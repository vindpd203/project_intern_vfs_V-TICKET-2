# WF-GEN-019 — Check-in tại sự kiện (đặc tả WF19)

> Soát vé tại cổng trên **Staff Portal** (`/staff/...`): xác minh QR ký số, kiểm tra đúng sự kiện/suất diễn/cổng/cửa sổ thời gian, xác nhận check-in đúng **một lần** (INV-006). Bao gồm phân công Staff theo suất diễn/cổng (gate scope), nhập mã thủ công, ngoại lệ có phê duyệt và **chế độ offline** khi mạng tại địa điểm mất.
> Vé đã dùng bị quét lại, khiếu nại "vé đã bị dùng" và xung đột offline được xử lý chi tiết ở [WF-GEN-020](wf20-used-ticket-handling.md).
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-019` (= WF19) |
| Module | MOD-09 TKT (vé, `checkins`, `gates`, `staff_assignments`, khóa ký QR); hỗ trợ: MOD-01 ACC (xác thực Staff, thiết bị), MOD-02 EVT (`venue_gates`, giờ suất diễn), MOD-14 OPS (WebSocket thống kê, cảnh báo cổng quá tải) |
| Actor | ROLE-05 STAFF (quét/nhập mã, scope **Assigned**: suất diễn và cổng được phân công); ROLE-02 CUSTOMER (xuất trình QR trên SCR-TKT-002 hoặc PDF); ROLE-03 ORGANIZER (đồng bộ cổng theo suất, phân công Staff, duyệt ngoại lệ, điều phối cổng); ROLE-04 VENUE_MANAGER (cổng gốc `venue_gates` của địa điểm ở MOD-02); ROLE-07 OPERATOR (bật offline theo cổng, giám sát, duyệt ngoại lệ, điều phối) |
| Trigger | Staff quét QR bằng camera điện thoại hoặc nhập mã vé trên SCR-TKT-005 |
| Input | Token QR `VT1.<payload>.<sig>` (hoặc mã vé nhập tay), `gateId`, `deviceId`, `scanId` (UUID sinh trên thiết bị), thời điểm quét |
| Điều kiện trước | Staff có `staff_assignments` `ACTIVE` cho suất diễn (và cổng, nếu gán) — hết hạn tại giờ kết thúc suất + 24 h (BR-TKT-021); thiết bị đã đăng nhập; trong cửa sổ check-in: từ 120 phút trước đến 180 phút sau giờ bắt đầu (BR-TKT-010); suất diễn không `CANCELLED` |
| Kết quả / điều kiện sau | `ACCEPTED`: vé `ISSUED → CHECKED_IN`, một dòng `checkins` `ACCEPTED` (ghi Staff, cổng, thiết bị, thời điểm); màn hình xanh với hạng/khu/ghế và tên chủ vé dạng che. `REJECTED_*`: không đổi trạng thái vé, vẫn ghi `checkins` (append-only), màn hình đỏ kèm lý do và chỉ dẫn |
| Phase | Phase 2 (check-in online với QR tĩnh ký số — BR-TKT-048, cổng theo suất, phân công, mã thủ công, ngoại lệ có phê duyệt). Phase 2 mở rộng: chế độ offline ([WF-TKT-006](../06-modules/09-ticket-checkin/workflows.md), FEAT-TKT-007), điều phối cổng quá tải (FEAT-TKT-020). Phase 4: QR động xoay 60 s (FEAT-TKT-002, BR-TKT-007) |

## 2. Các bước chính

1. **Chuẩn bị (Organizer/Venue Manager):** sinh cổng vận hành của suất diễn từ `venue_gates` của MOD-02 (API-TKT-037, API-TKT-038, BR-TKT-047), chỉnh `allowed_section_ids`/sức chứa (API-TKT-016, SCR-TKT-008); phân công Staff theo suất diễn/cổng (API-TKT-017, SCR-TKT-009) → Staff thấy ca của mình (API-TKT-013, SCR-TKT-004). Operator bật offline cho cổng nếu cần (API-TKT-016, PERM-TKT-016).
2. **Khách xuất trình QR:** Phase 2 là QR tĩnh ký số cho cả app và PDF (BR-TKT-048); từ Phase 4, QR động xoay mỗi 60 s (API-TKT-003, BR-TKT-007), QR tĩnh trong PDF chỉ khi sự kiện cho phép (BR-TKT-008). Khách xem hướng dẫn vào cửa và cổng của mình (API-TKT-027, SCR-TKT-014).
3. **Xác minh** API-TKT-011 (verify) / API-TKT-012 (check-in): kiểm tra assignment và rate limit (120 quét/phút/thiết bị); chữ ký Ed25519 + `kid` + cửa sổ thời gian; tra vé theo `ticketRef`; `qr_version` hiện hành; đúng sự kiện rồi đúng suất diễn (BR-TKT-046); cổng cho phép section của vé (BR-TKT-020) hoặc khu đang được điều phối sang cổng này (BR-TKT-037); cửa sổ check-in; trạng thái vé.
4. **Ghi nhận** trong một transaction: `UPDATE tickets SET status='CHECKED_IN' WHERE id=:id AND status='ISSUED'` + INSERT `checkins` (`result = ACCEPTED`, `scan_id`, `staff_user_id`, `gate_id`, `device_id`) + outbox `ticket.ticket.checked_in`. Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` là lưới an toàn (INV-006).
5. **Từ chối:** INSERT `checkins` với `result = REJECTED_*` (đã dùng, sai cổng, sai suất, `LOCKED`, `VOIDED`/`REVOKED`, `OLD_VERSION`, ngoài cửa sổ, suất bị hủy) + outbox `ticket.checkin.rejected`; màn hình đỏ chỉ dẫn (ví dụ "Sai cổng — mời qua cổng B").
6. **Giám sát cổng:** thống kê lượt vào, tốc độ check-in theo cổng (API-TKT-020, cập nhật WS ≤ 5 s — mục tiêu, BR-TKT-025) trên SCR-TKT-006 (Organizer) và SCR-TKT-007 (Operations Center); cổng quá tải (BR-TKT-036, API-TKT-039, Staff báo cáo API-TKT-042) → WS `checkin.gate_load_alert`, Organizer/Operator tạo điều phối khu sang cổng khác (API-TKT-040/041, `gate_dispatches`, SCR-TKT-018 — [WF-TKT-011](../06-modules/09-ticket-checkin/workflows.md)); quét bất thường được ghi `scan_anomalies` (FEAT-TKT-021, BR-TKT-038, API-TKT-044).
7. **Mã thủ công và ngoại lệ có phê duyệt** (đặc tả §9.3, [WF-TKT-010](../06-modules/09-ticket-checkin/workflows.md)): khách không mở được QR → Staff nhập mã vé hai bước xem trước/xác nhận (API-TKT-033, SCR-TKT-015, BR-TKT-034; vẫn qua cùng kiểm tra bước 3). Trường hợp ngoài quy tắc (`OUTSIDE_WINDOW`, `WRONG_GATE`, `QR_UNREADABLE` — BR-TKT-035) → Staff tạo `checkin_exceptions` (API-TKT-034, SCR-TKT-016) → `approval_request` loại `CHECKIN_EXCEPTION` ở engine MOD-01; Organizer của sự kiện hoặc Operator (khác người yêu cầu) duyệt qua API-ACC-077 (SCR-TKT-017); sau duyệt, check-in vẫn qua `UPDATE … WHERE status='ISSUED'` (INV-006). Vấn đề khác → support case (API-TKT-045). Staff **không** có quyền sửa đơn, hoàn tiền, đổi ghế (SOD-05).

### 2.1. Chế độ offline

1. Khi còn mạng, thiết bị tải gói dữ liệu cho suất diễn/cổng (API-TKT-022): public keys, danh sách `refHash`, `qr_version`, section, trạng thái — **không PII**, tuổi tối đa 30 phút; đồng bộ delta mỗi 30 s để nhận vé mới `VOIDED`/`REVOKED`/chuyển chủ.
2. Mất mạng (cổng đã bật offline): xác minh chữ ký cục bộ, tra gói, tra danh sách đã quét **trên thiết bị**; ghi lượt quét cục bộ. Gói quá 30 phút → thiết bị khóa quét offline, chuyển soát thủ công có ghi chép.
3. Có mạng: gửi lô ≤ 500 lượt quét (API-TKT-021) theo `scannedAt`; server áp dụng từng lượt bằng logic bước 3–5; lượt trùng → `REJECTED_DUPLICATE_OFFLINE` + cảnh báo Operator (chi tiết [WF-GEN-020](wf20-used-ticket-handling.md)).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    actor S as Staff
    participant APP as Staff Portal
    participant TKT as MOD-09 TKT
    participant DB as PostgreSQL
    participant OB as Outbox relay
    participant OPS as Operations Center
    C->>S: Xuất trình QR, tĩnh ở Phase 2, động từ Phase 4
    S->>APP: Quét QR tại cổng G1
    APP->>TKT: POST /staff/checkins, token, gateId, deviceId, scanId
    TKT->>TKT: Kiểm tra assignment ACTIVE và rate limit
    TKT->>TKT: Xác minh chữ ký, kid, cửa sổ, qr_version
    TKT->>DB: Đọc vé theo ticketRef
    TKT->>TKT: Đúng suất, đúng cổng, trong cửa sổ check-in
    alt Vé ISSUED, hợp lệ
        TKT->>DB: TX UPDATE vé CHECKED_IN WHERE ISSUED, INSERT checkins ACCEPTED, outbox
        TKT-->>APP: ACCEPTED, hạng, khu, ghế, tên che
        OB->>OPS: ticket.ticket.checked_in, thống kê cổng
    else Không hợp lệ
        TKT->>DB: INSERT checkins REJECTED kèm lý do, outbox
        TKT-->>APP: REJECTED, lý do và chỉ dẫn
        OB->>OPS: ticket.checkin.rejected
    end
    APP-->>S: Màn hình xanh hoặc đỏ
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Quét QR hoặc nhập mã"] --> B{"scanId đã xử lý?"}
    B -->|"Có"| B1["Trả kết quả đã lưu"]
    B -->|"Không"| C{"Staff có assignment ACTIVE cho suất và cổng?"}
    C -->|"Không"| C1["403 TKT_ASSIGNMENT_INACTIVE, ghi audit"]
    C -->|"Có"| D{"Chữ ký và cửa sổ QR hợp lệ?"}
    D -->|"Không"| D1["REJECTED: QR không hợp lệ hoặc OLD_VERSION"]
    D -->|"Có"| E{"Đúng sự kiện và suất diễn?"}
    E -->|"Không"| E1["REJECTED: sai suất, hiển thị suất đúng"]
    E -->|"Có"| F{"Suất diễn CANCELLED?"}
    F -->|"Có"| F1["REJECTED: PERFORMANCE_CANCELLED"]
    F -->|"Không"| G{"Trong cửa sổ check-in?"}
    G -->|"Không"| G1["REJECTED: ngoài thời gian"]
    G -->|"Có"| H{"Cổng cho phép section của vé?"}
    H -->|"Không"| H1["REJECTED: WRONG_GATE, chỉ cổng đúng"]
    H -->|"Có"| I{"Trạng thái vé"}
    I -->|"CHECKED_IN"| I1["REJECTED_ALREADY_CHECKED_IN, WF-GEN-020"]
    I -->|"LOCKED"| I2["REJECTED: vé đang chuyển nhượng hoặc chờ phục hồi"]
    I -->|"VOIDED hoặc REVOKED"| I3["REJECTED: vé không còn hiệu lực"]
    I -->|"ISSUED"| J{"UPDATE có điều kiện được 1 dòng?"}
    J -->|"Không, cổng khác vừa check-in"| I1
    J -->|"Có"| K["ACCEPTED, vé CHECKED_IN"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Vé `ISSUED`, đúng suất/cổng/cửa sổ | `ACCEPTED`, vé `CHECKED_IN` |
| Alternative — nhập mã thủ công | Camera lỗi, QR mờ | Staff nhập mã vé hai bước xem trước/xác nhận (API-TKT-033, BR-TKT-034); server tra và kiểm tra như QR (không có bước chữ ký, rate limit chặt hơn để chống dò mã) |
| Alternative — ngoại lệ có phê duyệt | Ngoài cửa sổ, sai cổng, QR không đọc được | `checkin_exceptions` `PENDING_APPROVAL` + `approval_request` `CHECKIN_EXCEPTION` (MOD-01); duyệt → check-in có điều kiện; từ chối/hết hạn → khách được hướng dẫn tới quầy hỗ trợ |
| Alternative — cổng quá tải | Tốc độ vào vượt ngưỡng BR-TKT-036 | Điều phối khu sang cổng khác (`gate_dispatches` `ACTIVE` → `EXPIRED`/`CANCELLED`), thông báo chủ vé các khu qua MOD-14 |
| Alternative — ghế đang `BLOCKED` do sự cố | Ghế của vé bị khóa `INCIDENT` (vé vẫn hợp lệ) | `ACCEPTED` kèm cảnh báo, Staff hướng khách tới quầy hỗ trợ / phương án MOD-12 ([WF-GEN-022](wf22-bulk-reallocation.md)) |
| Alternative — suất hoãn | Suất `POSTPONED` | Vé giữ nguyên; cửa sổ check-in theo giờ mới (BR-TKT-024) |
| Alternative — re-entry | Chính sách ra/vào lại | **Không hỗ trợ** trong Phase 2 (BR-TKT-004); INV-006 cho phép ngoại lệ khi chính sách bật — thiết kế để sau |
| Failure — quét đồng thời hai cổng | Hai request cùng vé | UPDATE có điều kiện + partial unique: đúng một `ACCEPTED`, cái còn lại `REJECTED_ALREADY_CHECKED_IN` |
| Failure — Staff ngoài phân công | Assignment hết hạn/thu hồi | `403`, ghi audit; thu hồi có hiệu lực ngay |
| Failure — mất mạng, cổng chưa bật offline | Không có kết nối | App hướng dẫn chuyển cổng/hotspot; **không** check-in |
| Cancellation | Suất diễn `CANCELLED` | Mọi quét trả `PERFORMANCE_CANCELLED` |
| Expiry | Hết cửa sổ check-in / assignment hết hạn | Từ chối / Staff mất quyền quét |
| Recovery | Server không phản hồi, cổng đã bật offline | §2.1 chế độ offline, đồng bộ khi có mạng |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `tickets` (TKT) | `ISSUED → CHECKED_IN` (chỉ khi `ACCEPTED`) |
| `checkins` (TKT, append-only) | INSERT mọi lượt quét: `ACCEPTED` hoặc `REJECTED_*`, `scan_id` UNIQUE, `staff_user_id`, `gate_id`, `device_id`, `scanned_at`, `synced_at` (offline) |
| `gates`, `staff_assignments` (TKT) | Sinh theo suất từ `venue_gates` (MOD-02) / cập nhật ở bước chuẩn bị; `REVOKED` khi thu hồi |
| `checkin_exceptions`, `gate_dispatches`, `scan_anomalies` (TKT) | Ngoại lệ chờ duyệt; điều phối cổng; cảnh báo quét bất thường |
| `approval_requests`, `approval_steps` (ACC) | Yêu cầu `CHECKIN_EXCEPTION` |
| `performance_seats` (BKG) | **Không đổi** — check-in nằm trên vé, không trên ghế (đặc tả §4.5) |
| `outbox_messages`, `domain_events`, `audit_logs` | Append |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `ticket.ticket.checked_in` | TKT | Operations Center (thống kê cổng), MOD-11 (tỷ lệ tham dự, phân tích sau sự kiện — [WF-GEN-030](wf30-post-event-analysis.md)), MOD-20 |
| `ticket.checkin.rejected` | TKT | Operations Center (phát hiện quét bất thường), MOD-11 (anomaly — [WF-GEN-026](wf26-anomaly-detection.md)), MOD-20 |
| `catalog.performance.started`, `catalog.performance.cancelled`, `catalog.performance.postponed` | EVT | TKT (cửa sổ check-in, chặn quét) |
| `identity.approval.approved` / `identity.approval.rejected` (`CHECKIN_EXCEPTION`) | ACC | TKT (thực thi/từ chối ngoại lệ) |
| WS `checkin.stats_updated`, `checkin.gate_load_alert`, `checkin.dispatch_updated`, `checkin.exception_decided`, `checkin.anomaly_detected` (không phải domain event) | TKT qua gateway MOD-14 | SCR-TKT-006, SCR-TKT-007, SCR-TKT-016, SCR-TKT-018, Staff Portal |

## 8. Điểm idempotency

- `scan_id` UNIQUE trên `checkins`: app retry cùng `scanId` nhận đúng kết quả đã lưu.
- UPDATE vé có điều kiện `status='ISSUED'` + partial unique `ACCEPTED` theo `ticket_id`.
- Đồng bộ offline: mỗi lượt quét giữ `scanId` gốc → gửi lại lô không tạo bản ghi trùng.

## 9. Xử lý lỗi và bù trừ

- Không có bù trừ tự động cho check-in sai: `CHECKED_IN` là trạng thái không quay lui. Sai sót (ví dụ Staff check-in nhầm vé người khác) xử lý qua support case + điều tra MOD-20 ([WF-GEN-020](wf20-used-ticket-handling.md)).
- Thiết bị mất/bị đánh cắp: Operator thu hồi `deviceId`; gói offline không chứa PII, chỉ `refHash`.
- Khóa ký QR bị lộ: xoay khóa ([WF-TKT-008](../06-modules/09-ticket-checkin/workflows.md)), QR có `kid` cũ bị từ chối sau thời gian chuyển tiếp.

## 10. Invariant và business rule

- **INV-006** một vé check-in thành công một lần mỗi suất diễn; **INV-007** vé có đúng một chủ (Staff thấy tên che — BR-TKT-012); **INV-002** không đổi.
- BR-TKT-004, 006, 007, 008, 009, 010, 011, 012, 013, 014, 020, 021, 022, 024, 025, 026, 028, 034, 035, 036, 037, 038, 046, 047, 048. SoD: SOD-05; người duyệt ngoại lệ ≠ người yêu cầu (engine MOD-01).

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TKT-002, WF-TKT-006, WF-TKT-007, WF-TKT-008, WF-TKT-010, WF-TKT-011 |
| Feature | FEAT-TKT-002 (QR), FEAT-TKT-005 (kiểm tra vé), FEAT-TKT-006 (check-in), FEAT-TKT-007 (chống dùng nhiều lần), FEAT-TKT-011 (thống kê), FEAT-TKT-012 (cổng & phân công), FEAT-TKT-016 (hướng dẫn vào cửa), FEAT-TKT-018 (mã thủ công), FEAT-TKT-019 (ngoại lệ có phê duyệt), FEAT-TKT-020 (cổng quá tải, điều phối), FEAT-TKT-021 (lịch sử xác thực, quét bất thường); FEAT-ACC-028 (engine phê duyệt) |
| API | API-TKT-003, 011, 012, 013, 016, 017, 018, 019, 020, 021, 022, 027, 033, 034, 035, 036, 037, 038, 039, 040, 041, 042, 043, 044; API-ACC-077 (API-TKT-014/015 Deprecated → API-TKT-037/038) |
| Màn hình | SCR-TKT-004 (Staff Portal — ca của tôi), SCR-TKT-005 (quét), SCR-TKT-015 (mã thủ công), SCR-TKT-016 (ngoại lệ), SCR-TKT-006, SCR-TKT-007, SCR-TKT-008, SCR-TKT-009, SCR-TKT-017, SCR-TKT-018, SCR-TKT-002 (QR của khách), SCR-TKT-014 (hướng dẫn vào cửa) |
| Permission | PERM-TKT-011 `ticket.verify.assigned`, PERM-TKT-012 `ticket.checkin.assigned`, PERM-TKT-013 `checkin_stats.read`, PERM-TKT-014 `gate.manage`, PERM-TKT-015 `staff_assignment.manage`, PERM-TKT-016 `checkin_offline.manage`, PERM-TKT-022 `ticket.checkin_manual.assigned`, PERM-TKT-023 `checkin_exception.request.assigned`, PERM-TKT-024 `checkin_exception.approve`, PERM-TKT-025 `gate_dispatch.manage`, PERM-TKT-026 `scan_anomaly.read` |
