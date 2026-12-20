# WF-GEN-026 — Phát hiện hành vi bất thường

> Đặc tả v2: **WF26** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M11 §11.4–11.5, M16 §16.2). Module theo đặc tả: M11, M16.
> Trạng thái: **⬜ Not Started (Planned)**. Mọi ngưỡng trong file là **giá trị giả định** để minh họa, chưa hiệu chỉnh trên dữ liệu thật.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-026 (spec WF26) |
| Module chính | MOD-11 AIM (FEAT-AIM-008, FEAT-AIM-020, FEAT-AIM-021: bộ phát hiện bất thường, `anomaly_alerts`), MOD-16 FAE (FEAT-FAE-015 phát hiện lạm dụng, FEAT-FAE-016 chấm điểm rủi ro, FEAT-FAE-017 xác minh bổ sung và tạm hạn chế, FEAT-FAE-018 khiếu nại và xem xét lại) |
| Module liên quan | MOD-04 BKG (tín hiệu giữ/thả ghế, đơn không thanh toán; nhả hold), MOD-05 WRM (nhiều phiên/tab trong hàng đợi), MOD-08 PAY (giao dịch bất thường), MOD-09 TKT (chuyển nhượng, quét vé bất thường; Customer Support `support_cases`), MOD-10 RSL (dấu hiệu đầu cơ), MOD-01 ACC (OTP xác minh lại, đăng nhập đáng ngờ, khóa tài khoản thủ công), MOD-14 OPS (Notification Center, job hết hạn hạn chế) |
| Actor | Hệ thống (pipeline AIM, luật FAE); ROLE-07 Operator (xem xét cảnh báo, xác nhận/gỡ hạn chế); ROLE-09 Admin (khóa tài khoản, chính sách); ROLE-02 Customer (xác minh, khiếu nại); ROLE-08 Analyst (đánh giá tỷ lệ cảnh báo nhầm) |
| Trigger | Tín hiệu từ domain event: bộ phát hiện luật FAE đánh giá gần thời gian thực (WF-FAE-008); `AnomalyScoringService` của AIM chạy mỗi 5 phút trên cửa sổ trượt 15 phút (WF-AIM-007) |
| Input | Chuỗi event theo tài khoản/thiết bị/phiên: `booking.hold.created/released/expired`, `booking.order.expired/cancelled`, `queue.entry.joined`, `payment.payment.failed`, `ticket.ticket.transferred`, `resale.listing.created`, `ticket.checkin.rejected`, `identity.session.suspicious_login_detected` |
| Điều kiện trước | Bộ luật `risk_rule_sets` `ACTIVE` (API-FAE-043/044/045, SCR-FAE-017); ngưỡng bộ phát hiện AIM có phiên bản (BR-AIM-040); mô hình AIM ở phiên bản đã promote, hoặc chế độ luật (`detector=RULE`) khi chưa đủ dữ liệu (đặc tả §11.5) |
| Output | Cảnh báo được xử lý: bỏ qua (cảnh báo nhầm, có nhãn phản hồi), xác minh bổ sung, tạm hạn chế có thời hạn, hoặc khóa tài khoản do người quyết định; số liệu tỷ lệ cảnh báo nhầm |
| Phase | **Phase 4** (FAE: bộ phát hiện luật, chấm điểm, hạn chế, khiếu nại) · Phase 5 (AIM: mô hình học máy; trước đó FAE chỉ dùng bộ phát hiện luật) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Tín hiệu và nguồn

| Hành vi (đặc tả) | Tín hiệu | Nguồn |
|---|---|---|
| Mở nhiều tab/phiên để chiếm lượt | Nhiều `queue.entry.joined` cùng tài khoản/thiết bị | WRM |
| Giữ và thả ghế liên tục | Tỷ lệ `booking.hold.released`/`expired` trên `booking.hold.created` cao trong cửa sổ ngắn | BKG |
| Tạo nhiều đơn không thanh toán | Nhiều `booking.order.expired` | BKG |
| Đặt vé tự động bất thường | Nhịp request đều bất thường, vượt rate limit | BKG, OPS (rate limiting) |
| Giao dịch bất thường | Nhiều `payment.payment.failed` liên tiếp (thử thẻ mô phỏng) | PAY |
| Chuyển nhượng bất thường, đầu cơ | Nhiều `ticket.ticket.transferred` / `resale.listing.created` ngay sau mua | TKT, RSL |
| Quét vé bất thường | Nhiều `ticket.checkin.rejected` cùng mã vé ở nhiều cổng | TKT |

## 3. Các bước

1. **Thu tín hiệu.** Consumer của FAE (idempotent theo `eventId`) và `AnomalyScoringService` của AIM đọc domain event (chỉ đọc, không chặn luồng đặt vé). Module khác báo tín hiệu đồng bộ qua `FairAccessService.reportRiskSignal` (API-FAE-032).
2. **Bộ phát hiện luật FAE (Phase 4, FEAT-FAE-015, BR-FAE-029).** Bộ luật có phiên bản tính tín hiệu có bằng chứng (ví dụ giả định: > 10 hold bị thả trong 5 phút) → INSERT `risk_signals`.
3. **Bộ phát hiện AIM (Phase 5, WF-AIM-007).** Ghi `anomaly_alerts` (`rule_code@version`, điểm, đặc trưng đóng góp nhiều nhất — BR-AIM-040); gộp theo `dedupe_key` (loại + chủ thể + suất diễn) khi cảnh báo trước còn `OPEN`/`ACKNOWLEDGED` (BR-AIM-041); vượt `ml.max_alerts_per_window` → một cảnh báo `SYSTEM_WIDE`; phát `ml.anomaly.detected`. AIM **chỉ phát tín hiệu**, không tự khóa/chặn (BR-AIM-019, BR-AIM-043).
4. **Chấm điểm rủi ro** (FEAT-FAE-016, BR-FAE-030): FAE gộp tín hiệu luật + tín hiệu AIM (decay, trọng số) → `risk_assessments`; mức `MEDIUM` trở lên mở hồ sơ và phát `access.risk.flagged`.
5. **Hành động tự động bị giới hạn theo mức** (FEAT-FAE-017, BR-FAE-031):
   - `LOW`: chỉ theo dõi.
   - `MEDIUM`: **yêu cầu xác minh bổ sung** (`VERIFICATION_REQUIRED`, mặc định OTP lại qua MOD-01) trước lần giữ ghế/vào hàng đợi kế tiếp; khách trả lời qua API-FAE-038.
   - `HIGH`/`CRITICAL`: tự động `HOLD_BLOCKED` phạm vi sự kiện tối đa `fae.auto_restriction_max_hours` (24 giờ) và đưa vào hàng xét duyệt (`access.restriction.applied`). Hạn chế `QUEUE_BLOCKED`, `LIMIT_REDUCED`, phạm vi nền tảng hoặc > 24 giờ chỉ do Operator quyết định. Không hành động tự động nào khóa tài khoản, hủy đơn, thu hồi vé (BR-FAE-032).
6. **Operator xem xét** tại SCR-FAE-012 / SCR-FAE-013 (cảnh báo AIM: SCR-AIM-008): quyết định hồ sơ (API-FAE-035) — bỏ qua (gỡ hạn chế, `DISMISSED`, nhãn "cảnh báo nhầm" làm dữ liệu phản hồi cho mô hình), hạn chế có thời hạn tối đa 30 ngày, hoặc đề nghị Admin khóa tài khoản qua WF-ACC-008; có thể nhả hold đang giữ (API-BKG-019). Cảnh báo AIM được xác nhận/giải quyết qua API-AIM-018 / API-AIM-031; `HIGH`/`CRITICAL` chưa xác nhận quá SLA → leo thang (BR-AIM-042).
7. **Thông báo khách** (MOD-14) lý do chung và cách khiếu nại; trạng thái quyền mua tại SCR-FAE-016; không lộ chi tiết luật để tránh lách.
8. **Khiếu nại** (FEAT-FAE-018, WF-FAE-009, đặc tả §16.2 "Cho phép khiếu nại và xem xét lại"): khách gửi khiếu nại trong 7 ngày (API-FAE-039, SCR-FAE-015; có thể kèm `supportCaseId` nếu đi qua Customer Support MOD-09) → `access.appeal.submitted` → Operator **khác người đã quyết định** xét tại SCR-FAE-014 (API-FAE-042, BR-FAE-034), SLA 48 giờ (BR-FAE-033) → gỡ/rút ngắn/giữ (`access.appeal.resolved`, `access.restriction.lifted`). Bị từ chối → khách yêu cầu xem xét lại một lần (API-FAE-048), Admin quyết định cuối tại SCR-FAE-020.
9. **Đánh giá** (Analyst): tỷ lệ cảnh báo nhầm được xác nhận, phân bố vé trên tài khoản, so sánh chính sách (FEAT-FAE-010, FEAT-FAE-020, [WF-GEN-030](wf30-post-event-analysis.md)).

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant SRC as Module nguồn tín hiệu
    participant FAE as MOD-16 FAE
    participant AIM as MOD-11 AIM
    actor OP as Operator
    actor C as Customer
    participant ACC as MOD-01 ACC
    SRC-->>FAE: Domain event theo tài khoản
    SRC-->>AIM: Domain event cho pipeline
    FAE->>FAE: Luật tất định, điểm thành phần
    AIM->>AIM: Chấm điểm mỗi 5 phút, gộp theo dedupe_key
    AIM-->>FAE: ml.anomaly.detected
    FAE->>FAE: risk_signals, risk_assessments
    FAE-->>OP: access.risk.flagged
    alt MEDIUM
        FAE->>ACC: Yêu cầu xác minh bổ sung
        ACC->>C: OTP xác minh lại
    else HIGH hoặc CRITICAL
        FAE->>FAE: HOLD_BLOCKED tối đa 24 giờ, hàng xét duyệt
        FAE-->>C: access.restriction.applied, thông báo
        OP->>FAE: API-FAE-035 bỏ qua hoặc hạn chế có thời hạn
    end
    opt Khách khiếu nại
        C->>FAE: API-FAE-039 gửi khiếu nại
        FAE-->>OP: access.appeal.submitted
        OP->>FAE: API-FAE-042 gỡ hoặc giữ, người xét khác người quyết định
        FAE-->>C: access.appeal.resolved
    end
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["Tín hiệu mới"] --> B["Điểm luật FAE + điểm AIM"]
    B --> C{"Mức điểm"}
    C -- "LOW" --> D["Theo dõi"]
    C -- "MEDIUM" --> F["Xác minh bổ sung"]
    F --> G{"Xác minh đạt?"}
    G -- "Đạt" --> D
    G -- "Không đạt" --> I
    C -- "HIGH hoặc CRITICAL" --> I["HOLD_BLOCKED tối đa 24 giờ, hàng xét duyệt"]
    I --> J{"Operator quyết định"}
    J -- "Hạn chế" --> H["Hạn chế có thời hạn, tối đa 30 ngày"]
    J -- "Bỏ qua" --> K["Gỡ hạn chế, nhãn cảnh báo nhầm"]
    H --> L{"Khách khiếu nại?"}
    L -- "Có" --> M{"Xem xét lại"}
    M -- "Gỡ" --> K
    M -- "Giữ" --> N["Hết thời hạn hoặc Admin khóa tài khoản"]
    L -- "Không" --> N
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Hành vi lạm dụng thật bị hạn chế, khách hợp lệ không bị ảnh hưởng | Ghi nhận, số liệu công bằng |
| Alternative — chưa đủ dữ liệu cho mô hình | Sự kiện mới, ít lịch sử | Chỉ dùng luật FAE (đặc tả §11.5) |
| Alternative — mô hình bị tắt | Kill switch AIM (BR-AIM-024) | AIM chạy `detector=RULE`; FAE dùng luật riêng |
| Failure — pipeline AIM lỗi | Không có điểm AIM | Không chặn đặt vé; FAE tiếp tục bằng luật, cảnh báo Operator (MOD-14) |
| Failure — cảnh báo bão | Số cảnh báo vượt `ml.max_alerts_per_window` | Gộp theo `dedupe_key`; vượt giới hạn → một cảnh báo `SYSTEM_WIDE` (BR-AIM-041) |
| Failure — consumer FAE tồn đọng | Consumer lỗi | Hạn chế đã có vẫn thực thi từ DB; xử lý tồn đọng sau (EC-FAE-026) |
| Cancellation | Operator gỡ hạn chế (API-FAE-036) | Quyền mua phục hồi ngay; `access.restriction.lifted`; audit |
| Expiry | Hết thời hạn hạn chế | Job MOD-14 chuyển `EXPIRED`, `access.restriction.lifted`; điểm decay → hồ sơ `CLOSED` |
| Recovery | Hạn chế nhầm làm khách bị hạ vị trí trong hàng đợi | Khiếu nại được chấp nhận → `access_positions` `DEMOTED → ACTIVE` nếu đợt bán còn mở; kết quả bốc thăm đã chốt không đổi, chỉ gỡ hạn chế cho đợt sau (EC-FAE-021) |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| AIM | `anomaly_alerts`, `predictions`, `ml_model_versions` | Cảnh báo `OPEN → ACKNOWLEDGED → RESOLVED` / `DISMISSED`, nhãn phản hồi |
| FAE | `risk_rule_sets`, `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals`, `access_positions` | Tín hiệu, hồ sơ rủi ro, hạn chế có thời hạn, khiếu nại |
| ACC | `users`, `otp_challenges`, `login_history` | Xác minh bổ sung; `LOCKED` khi Admin khóa |
| BKG | `seat_holds` | Nhả hold khi Operator quyết định |
| TKT | `support_cases`, `support_messages` | Khi khiếu nại đi qua Customer Support |
| Shared kernel | `audit_logs` | Mọi quyết định hạn chế/gỡ/khóa |

## 8. Domain events

`ml.anomaly.detected` (AIM), `access.risk.flagged` (FAE), `access.restriction.applied` (FAE), `identity.user.locked` (ACC), `identity.session.suspicious_login_detected` (ACC), `booking.hold.released` (BKG). Nội bộ module: `ml.alert.status_changed` (AIM), `access.restriction.lifted`, `access.appeal.submitted`, `access.appeal.resolved` (FAE).

## 9. Phê duyệt và tách nhiệm vụ

- Không cần approval request MOD-01 cho hạn chế tạm thời; người xét khiếu nại phải khác người đã quyết định hạn chế (BR-FAE-034, lỗi `FAE_REVIEWER_CONFLICT`).
- Khóa tài khoản luôn do người quyết định (Admin), không tự động từ AIM hay FAE (BR-AIM-019, BR-AIM-043, BR-FAE-031).
- Hạn chế áp cho **tài khoản/cụm danh tính**, không thay đổi chính sách phân phối đang chạy (SOD-07, BR-FAE-003) và không ảnh hưởng vé đã phát hành (BR-FAE-032).
- Kết quả phân nhóm khách không được dùng để quyết định quyền truy cập/hàng đợi (BR-AIM-025, BR-AIM-026) — chỉ hành vi bất thường cụ thể mới dẫn tới hạn chế.

## 10. Quy tắc và invariant liên quan

INV-007, INV-011, INV-013 · SOD-07 · BR-AIM-019, BR-AIM-024, BR-AIM-025, BR-AIM-026, BR-AIM-027, BR-AIM-040, BR-AIM-041, BR-AIM-042, BR-AIM-043 · BR-FAE-003, BR-FAE-029, BR-FAE-030, BR-FAE-031, BR-FAE-032, BR-FAE-033, BR-FAE-034, BR-FAE-040.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-AIM-001, WF-AIM-007 (thay WF-AIM-005 Deprecated), WF-FAE-008, WF-FAE-009, WF-FAE-006, WF-ACC-008, WF-BKG-006 |
| Feature | FEAT-AIM-008, FEAT-AIM-020, FEAT-AIM-021, FEAT-FAE-010, FEAT-FAE-011, FEAT-FAE-015, FEAT-FAE-016, FEAT-FAE-017, FEAT-FAE-018, FEAT-FAE-020, FEAT-ACC-015, FEAT-BKG-010 |
| API | API-AIM-017, API-AIM-018, API-AIM-031, API-AIM-032, API-FAE-032, API-FAE-033, API-FAE-034, API-FAE-035, API-FAE-036, API-FAE-038, API-FAE-039, API-FAE-040, API-FAE-041, API-FAE-042, API-FAE-043, API-FAE-044, API-FAE-045, API-FAE-048, API-BKG-017, API-BKG-019 |
| Màn hình | SCR-AIM-008, SCR-FAE-012, SCR-FAE-013, SCR-FAE-014, SCR-FAE-015, SCR-FAE-016, SCR-FAE-017, SCR-FAE-020, SCR-FAE-008 |
| Thuật toán | [fairness.md](../11-algorithms/fairness.md) |

## 12. Quyết định mở

- Ngưỡng điểm rủi ro mặc định (giá trị trong file là giả định); bộ đếm cửa sổ đọc `domain_events` hay bảng riêng (D-FAE-05 của MOD-16).
- Xử lý vé đã mua của tài khoản bị xác nhận gian lận (thu hồi + hoàn tiền hay giữ nguyên).

## Liên kết

[WF-GEN-007](wf07-waiting-room.md) · [WF-GEN-029](wf29-transaction-trace-complaint.md) · [MOD-11 workflows](../06-modules/11-ai-machine-learning/workflows.md) · [MOD-16 workflows](../06-modules/16-fair-access-engine/workflows.md)
