# Features — MOD-19 Event Digital Twin (TWN)

> 22 chức năng (FEAT-TWN-001..014 từ vòng 1, FEAT-TWN-015..022 bổ sung theo [đặc tả v2 §M19](../../04-requirements/product-specification-v2.md)). Mọi chức năng: **Implementation Status = ⬜ Not Started (Planned)**.
> Ưu tiên: toàn module thuộc **Phase 5 – Nghiên cứu chuyên sâu** ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md)); nhãn MVP/P1/P2 cũ được thay bằng Phase 5 (lõi) / Phase 5 (mở rộng) để giữ thứ tự làm trong phase.
> FR tương ứng: `FR-TWN-NNN` cùng số với `FEAT-TWN-NNN` (danh mục tại [functional-requirements.md](../../04-requirements/functional-requirements.md)).
> Viết tắt: BR = [business-rules.md](business-rules.md), AC = [acceptance-criteria.md](acceptance-criteria.md), SCR = [ui-ux.md](ui-ux.md), API = [api-specification.md](api-specification.md).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md — M19 Event Digital Twin](../../04-requirements/product-specification-v2.md) (mục 19.1–19.4). Mỗi gạch đầu dòng (và mỗi dòng của bảng ví dụ 19.3) xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Độ phủ |
|---|---|---|---|
| 19.1 | Sao chép cấu hình sự kiện | FEAT-TWN-001 | Mở rộng (`event_config_snapshot`) |
| 19.1 | Sao chép sơ đồ ghế | FEAT-TWN-001 | Đã có (seat map version + `inventory_snapshot`, ánh xạ 8 trạng thái ghế) |
| 19.1 | Sao chép chính sách giá | FEAT-TWN-001 | Mở rộng (`pricing_snapshot`) |
| 19.1 | Sao chép cấu hình mở bán | FEAT-TWN-001 | Mở rộng (`sales_config_snapshot`) |
| 19.1 | Tạo tập khách hàng giả lập | FEAT-TWN-015 | Mới |
| 19.1 | Cấu hình hành vi mua vé | FEAT-TWN-002 | Đã có |
| 19.1 | Cấu hình nhu cầu theo nhóm | FEAT-TWN-002 | Mở rộng (ưu tiên hạng/khu theo phân khúc nhóm) |
| 19.1 | Cấu hình tỷ lệ bỏ hàng đợi | FEAT-TWN-002 | Mở rộng (chế độ `TARGET_RATE` bên cạnh phân phối kiên nhẫn) |
| 19.1 | Cấu hình tỷ lệ thanh toán thành công | FEAT-TWN-002 | Đã có (`paymentFailureProb`; UI nhập theo tỷ lệ thành công) |
| 19.2 | Mô phỏng mở bán | FEAT-TWN-003 | Đã có |
| 19.2 | Mô phỏng thay đổi giá | FEAT-TWN-006 | Đã có |
| 19.2 | Mô phỏng tăng sức chứa | FEAT-TWN-016 | Mới |
| 19.2 | Mô phỏng giảm sức chứa | FEAT-TWN-016 | Mới |
| 19.2 | Mô phỏng thay đổi sơ đồ | FEAT-TWN-008 | Đã có |
| 19.2 | Mô phỏng đóng một khu vực | FEAT-TWN-007 | Đã có (`SECTION_CLOSURE`; `startAtSimMinute=0` = đóng từ đầu đợt bán) |
| 19.2 | Mô phỏng thay đổi thời gian giữ ghế | FEAT-TWN-001, FEAT-TWN-013 | Đã có (`policyOverrides.holdTtlSeconds`, what-if/sweep) |
| 19.2 | Mô phỏng thay đổi giới hạn vé | FEAT-TWN-001, FEAT-TWN-013 | Đã có (`policyOverrides.maxTicketsPerOrder`, what-if/sweep) |
| 19.2 | Mô phỏng chính sách hàng đợi | FEAT-TWN-004 | Mở rộng (đủ loại chính sách của MOD-16) |
| 19.2 | Mô phỏng chiến lược tối ưu ghế | FEAT-TWN-017 | Mới |
| 19.2 | Mô phỏng sự cố và hoàn tiền | FEAT-TWN-007 | Mở rộng (hủy/hoãn suất diễn, mô hình hoàn tiền) |
| 19.3 | Dòng "Thời gian giữ ghế" (tham số khác nhau giữa kịch bản A/B/C) | FEAT-TWN-013 | Đã có (sweep `holdTtlSeconds` cùng seed) |
| 19.3 | Dòng "Tỷ lệ lấp đầy" | FEAT-TWN-012 | Đã có (`occupancyRate`) |
| 19.3 | Dòng "Ghế lẻ" (số ghế tuyệt đối) | FEAT-TWN-012 | Mở rộng (`orphanSeats` bên cạnh `orphanSeatRate`) |
| 19.3 | Dòng "Thời gian chờ" (trung bình) | FEAT-TWN-012 | Mở rộng (`waitMeanSimSeconds` bên cạnh p50/p95) |
| 19.3 | Dòng "Doanh thu" | FEAT-TWN-005, FEAT-TWN-012 | Đã có (`grossRevenueVnd`) |
| 19.4 | So sánh các kịch bản | FEAT-TWN-012 | Đã có |
| 19.4 | Đánh giá chi phí và lợi ích | FEAT-TWN-018 | Mới |
| 19.4 | Dự báo rủi ro | FEAT-TWN-019 | Mới |
| 19.4 | Đánh giá tác động đến khách hàng | FEAT-TWN-018 | Mới |
| 19.4 | Đề xuất cấu hình phù hợp | FEAT-TWN-020 | Mới |
| 19.4 | Lưu lịch sử mô phỏng | FEAT-TWN-021 | Mới |
| 19.4 | Xuất báo cáo | FEAT-TWN-014 | Mở rộng (`xlsx`, báo cáo phân tích quyết định) |
| 19.4 | Chuyển cấu hình được phê duyệt sang sự kiện thật | FEAT-TWN-022 | Mới |

Tổng: 33 mục — Đã có 13 · Mở rộng 10 · Mới 10 · Thuộc module khác 0.

Ghi chú phạm vi theo đặc tả:
- Câu "M13 tập trung kiểm thử khả năng chịu tải… M19 tập trung mô phỏng kết quả kinh doanh và quyết định vận hành" → ranh giới đã có ở [README §2](README.md) và BR-TWN-017: TWN không tạo tải thật, không gây lỗi hạ tầng thật (thuộc MOD-13 LAB, WF28).
- Bảng ví dụ 19.3 là **kết quả mô phỏng giả định** của đặc tả (A/B/C: giữ ghế 5/3/7 phút; lấp đầy 91/95/87%; ghế lẻ 420/180/610; chờ 15/9/22 phút; doanh thu 45/47/43 tỷ) — chỉ dùng làm ví dụ minh họa định dạng so sánh, không phải số đo của hệ thống (BR-TWN-035).

Chức năng dùng chung (đặc tả mục V) áp dụng cho TWN — không định nghĩa FEAT riêng ở đây:

| Nhóm | Cách TWN dùng | Module sở hữu |
|---|---|---|
| Notification Center | Phát domain event (`simulation.run.completed`, sự kiện nội bộ `twin.config.promotion_*`); Notification Service gửi thông báo "mô phỏng hoàn tất", "yêu cầu chuyển cấu hình được duyệt/từ chối" theo template | MOD-14 OPS |
| Approval Workflow | Yêu cầu chuyển cấu hình (FEAT-TWN-022) tạo approval request qua engine phê duyệt; TWN giữ trạng thái `PENDING_APPROVAL` của mình và phản ứng với `identity.approval.approved`/`rejected` | MOD-01 ACC |
| Audit & Activity Log | Mọi hành động ghi ghi qua `AuditService` vào `audit_logs` (kernel); tra cứu/xuất nhật ký ở MOD-20 | Shared kernel / MOD-20 TTM |
| Dashboard & Reporting | Báo cáo mô phỏng (FEAT-TWN-014) là báo cáo nghiệp vụ của module; khung báo cáo định kỳ ngày/tuần/tháng thuộc MOD-11 | MOD-11 AIM |

## Tổng hợp

| FEAT | Tên | Actor chính | Priority | Status |
|---|---|---|---|---|
| FEAT-TWN-001 | Tạo kịch bản mô phỏng | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-002 | Cấu hình hành vi người dùng | Organizer, Analyst | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-003 | Mô phỏng bán vé | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-004 | Mô phỏng hàng đợi | Analyst, Operator, Organizer | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-005 | Mô phỏng doanh thu | Organizer, Analyst | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-006 | Mô phỏng thay đổi giá | Organizer, Analyst | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-007 | Mô phỏng sự cố | Operator, Analyst, Organizer | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-008 | Mô phỏng thay đổi sơ đồ | Organizer, Venue Manager, Analyst | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-009 | Điều chỉnh tốc độ mô phỏng | Người khởi chạy run | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-010 | Pause/Resume | Người khởi chạy run | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-011 | Random Seed | Tất cả actor TWN | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-012 | So sánh kịch bản | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-013 | What-if Analysis | Analyst, Organizer | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-014 | Xuất báo cáo | Organizer, Analyst, Operator, Accountant (giới hạn) | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-015 | Tập khách hàng giả lập | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-016 | Mô phỏng thay đổi sức chứa (tăng/giảm) | Organizer, Venue Manager, Analyst | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-017 | Mô phỏng chiến lược tối ưu ghế | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Organizer, Analyst, Operator; Accountant (chỉ đọc) | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Analyst, Organizer, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-020 | Đề xuất cấu hình phù hợp | Organizer, Analyst, Operator | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-021 | Lịch sử mô phỏng | Organizer, Analyst, Operator, Admin/Super Admin (chỉ đọc) | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | Organizer; Operator (chỉ chính sách hàng đợi) | Phase 5 | ⬜ Not Started (Planned) |

---

## FEAT-TWN-001 — Tạo kịch bản mô phỏng

| Mục | Nội dung |
|---|---|
| Mô tả | Tạo `sim.scenarios` từ một suất diễn (hoặc seat map version) làm "bản sao số": chụp snapshot trạng thái ghế, sao chép chính sách hiện hành, đặt horizon (thời lượng mô phỏng), mục đích (`SALES`, `POLICY`, `RECOVERY_DRY_RUN`, `WHAT_IF`, `MAP_EVALUATION`) |
| Mục đích | Cố định mọi đầu vào để run tái lập được (BR-TWN-004) |
| Actor | Organizer (tổ chức mình), Analyst, Operator |
| Điều kiện trước | Đã đăng nhập, có PERM-TWN-001; suất diễn thuộc scope; seat map version `PUBLISHED` hoặc `DRAFT` của cùng venue |
| Điều kiện sau | Scenario `DRAFT`, `version = 1`, có `snapshot_hash`; không có thay đổi nào ở schema vận hành |
| Input | `name`, `purpose`, `sourcePerformanceId` hoặc `seatMapVersionId`, `horizonMinutes`, `policyOverrides` (holdTtlSeconds, maxTicketsPerOrder…), `arrivalConfig` |
| Output | `scenarioId`, `version`, `status=DRAFT`, `snapshotTakenAt`, `snapshotHash` |
| Business Rules | BR-TWN-001, BR-TWN-004, BR-TWN-005, BR-TWN-009, BR-TWN-015, BR-TWN-023 |
| Main Flow | 1. Chọn suất diễn → 2. Hệ thống đọc seat map version + snapshot `performance_seats` (chỉ-đọc) → 3. Sao chép event policy vào `policy_snapshot` → 4. Người dùng sửa override, horizon → 5. Lưu `DRAFT` |
| Alternative Flow | A1. Tạo từ seat map version không có suất diễn (dự kiến bán): mọi ghế `AVAILABLE`. A2. Nhân bản scenario có sẵn thành version mới (API-TWN-005) |
| Exception Flow | E1. Suất diễn ngoài scope → 404 `TWN_SCENARIO_SOURCE_NOT_FOUND`. E2. Số ghế > `simulation.max_seats` → 422 `TWN_SCENARIO_TOO_LARGE`. E3. Snapshot thất bại (DB đọc timeout) → 503 `TWN_SNAPSHOT_UNAVAILABLE`, không tạo scenario |
| Validation | Xem [validations.md §1](validations.md#1-scenario) |
| Permissions | PERM-TWN-001, PERM-TWN-003 |
| Màn hình | SCR-TWN-002, SCR-TWN-003 |
| API | API-TWN-001, API-TWN-002, API-TWN-003, API-TWN-004, API-TWN-005, API-TWN-006 |
| Dependencies | MOD-02 EVT (event, policy, sales phases, khuyến mãi), MOD-03 MAP (seat map), MOD-04 BKG (snapshot), MOD-07 PRC (bảng giá, quy tắc), MOD-05 WRM / MOD-16 FAE (cấu hình hàng đợi) |
| Priority | Phase 5 (lõi) |
| Mở rộng theo đặc tả v2 (19.1) | **Digital Twin Builder** sao chép đầy đủ cấu hình thật vào snapshot bất biến của scenario: (1) `event_config_snapshot` — loại hình, trạng thái sự kiện (14 trạng thái) và suất diễn, lịch suất diễn, venue, hạng vé (mục tiêu ≤ 8 hạng), chính sách hủy/hoàn; (2) `inventory_snapshot` — seat map version + trạng thái ghế theo **8 trạng thái** (`AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD`) kèm thuộc tính `view_restriction`; (3) `pricing_snapshot` — bảng giá theo hạng/khu, quy tắc dynamic pricing đang hiệu lực, giá trần/sàn, chương trình khuyến mãi đang hoạt động (chỉ cấu hình chương trình, không chứa mã voucher cá nhân); (4) `sales_config_snapshot` — sales phases, giới hạn vé/đơn, TTL giữ ghế, cấu hình phòng chờ và chính sách truy cập; (5) `source_versions` — version/`updated_at` của từng nguồn để phát hiện thay đổi về sau (BR-TWN-023, BR-TWN-032). Nguồn thiếu (ví dụ chưa có sales phase) → snapshot rỗng kèm cảnh báo, người dùng nhập tay |
| Acceptance Criteria | AC-TWN-001, AC-TWN-002, AC-TWN-023, AC-TWN-027, AC-TWN-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-002 — Cấu hình hành vi người dùng

| Mục | Nội dung |
|---|---|
| Mô tả | Khai báo tập **behavior profile** cho agent: tỷ lệ người mua lẻ / đi nhóm / VIP; phân phối cỡ nhóm; độ nhạy giá, độ nhạy vị trí; kiên nhẫn trong hàng đợi (bỏ hàng đợi); xác suất bỏ giỏ; xác suất thanh toán lỗi; số lần thử lại |
| Mục đích | Mô hình hóa đúng nhóm khách (lẻ, nhóm, VIP — mindmap gốc, nhánh "Mô phỏng hành vi") để KPI có ý nghĩa |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Scenario `DRAFT`; PERM-TWN-003 |
| Điều kiện sau | `behavior_config` được lưu; scenario vẫn `DRAFT` |
| Input | Mảng profile: `segment` (`SINGLE`/`GROUP`/`VIP`), `sharePct`, `groupSizeDist`, `priceSensitivity` (0–1), `locationSensitivity` (0–1), `budgetVnd` (phân phối), `queuePatience` (phân phối thời gian), `cartAbandonProb`, `paymentFailureProb`, `maxPaymentRetries` |
| Output | `behaviorConfig` đã chuẩn hóa + cảnh báo (ví dụ nhóm > 6 vé sẽ phải tách đơn) |
| Business Rules | BR-TWN-008, BR-TWN-009 |
| Main Flow | 1. Chọn preset (Mặc định, Concert đông khách, Sự kiện VIP) → 2. Chỉnh tham số → 3. Hệ thống kiểm tra tổng `sharePct` = 100 → 4. Lưu |
| Alternative Flow | A1. Nhập JSON cấu hình (Analyst). A2. Dùng tham số do MOD-11 cung cấp (khi MOD-11 sẵn sàng, cùng Phase 5) |
| Exception Flow | E1. Tổng tỷ lệ ≠ 100 → 422 `TWN_BEHAVIOR_SHARE_INVALID`. E2. Scenario `LOCKED` → 409 `TWN_SCENARIO_LOCKED` |
| Validation | [validations.md §2](validations.md#2-behavior-profile) |
| Permissions | PERM-TWN-003 |
| Màn hình | SCR-TWN-002 (bước "Hành vi") |
| API | API-TWN-007 |
| Dependencies | MOD-11 AIM (tùy chọn) |
| Priority | Phase 5 (lõi) |
| Mở rộng theo đặc tả v2 (19.1) | (a) **Nhu cầu theo nhóm**: mỗi phân khúc có `groupSizeDist` (đã có) và `tierPreference` (tỷ lệ ưa thích theo hạng vé/khu, tổng = 1) để mô phỏng nhu cầu khác nhau giữa khách lẻ, nhóm và VIP. (b) **Tỷ lệ bỏ hàng đợi**: `queueAbandon.mode` = `PATIENCE_DISTRIBUTION` (mặc định, như cũ) hoặc `TARGET_RATE` (`ratePerMinuteWaited` ∈ [0,1] — xác suất rời hàng đợi trên mỗi phút chờ mô phỏng). (c) **Tỷ lệ thanh toán thành công**: UI nhập `paymentSuccessRate`, lưu `paymentFailureProb = 1 − paymentSuccessRate` (một nguồn dữ liệu duy nhất) |
| Acceptance Criteria | AC-TWN-003, AC-TWN-004, AC-TWN-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-003 — Mô phỏng bán vé

| Mục | Nội dung |
|---|---|
| Mô tả | Chạy DES: agent đến theo arrival process, chọn ghế (tự chọn theo utility hoặc gọi SSA/GSO), giữ ghế với TTL, thanh toán thành công/lỗi, hết hạn hold, mua xong. Tính KPI: vé bán, occupancy, orphan rate, conversion, group satisfaction |
| Mục đích | Đánh giá cấu hình bán vé trước khi mở bán thật |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Scenario hợp lệ (`DRAFT` hoặc `LOCKED`); số run đang chạy của tổ chức < `simulation.max_concurrent_runs_per_org`; PERM-TWN-005 |
| Điều kiện sau | Run `COMPLETED` với `kpi_summary`, `result_hash`; scenario chuyển `LOCKED` (nếu đang `DRAFT`); publish `simulation.run.completed` |
| Input | `scenarioId`, `seed` (tùy chọn), `speedFactor`, `logLevel` (`SUMMARY`/`FULL`), header `Idempotency-Key` |
| Output | `runId`, trạng thái, tiến độ theo WebSocket `simulation.run_progress`, KPI cuối |
| Business Rules | BR-TWN-001, BR-TWN-002, BR-TWN-005, BR-TWN-006, BR-TWN-007, BR-TWN-010, BR-TWN-021 |
| Main Flow | 1. Gửi yêu cầu chạy → 2. Tạo run `CREATED`, ghi seed, version engine/allocation → 3. Job worker nhận → `RUNNING` → 4. Engine xử lý hàng đợi sự kiện theo `simTime` → 5. Ghi `sim.run_events` theo lô → 6. Hết horizon hoặc hết agent → tính KPI, `result_hash` → `COMPLETED` |
| Alternative Flow | A1. Hết ghế trước horizon → dừng sớm, KPI ghi `soldOutAtSimTime` (EC-TWN-004). A2. `logLevel=SUMMARY` → chỉ ghi `KPI_SNAPSHOT` mỗi phút mô phỏng |
| Exception Flow | E1. Vượt giới hạn run đồng thời → 429 `TWN_RUN_QUOTA_EXCEEDED`. E2. Quá `simulation.max_wall_clock_minutes` → `FAILED` (`TIMEOUT`). E3. Worker chết → tiếp tục bằng fast-forward tất định (WF-TWN-005) |
| Validation | [validations.md §3](validations.md#3-run) |
| Permissions | PERM-TWN-005, PERM-TWN-007 |
| Màn hình | SCR-TWN-003, SCR-TWN-004, SCR-TWN-005 |
| API | API-TWN-009, API-TWN-010, API-TWN-011, API-TWN-016, API-TWN-017 |
| Dependencies | MOD-06 SSA, MOD-15 GSO (thư viện allocation), MOD-14 OPS (job worker) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-005, AC-TWN-006, AC-TWN-024, AC-TWN-025 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-004 — Mô phỏng hàng đợi

| Mục | Nội dung |
|---|---|
| Mô tả | Mô phỏng phòng chờ ảo (MOD-05) và chính sách phân phối (MOD-16): tốc độ admission (token/giây), TTL admission token, thứ tự FIFO hoặc ngẫu nhiên, presale/lottery; agent bỏ hàng đợi khi vượt kiên nhẫn |
| Mục đích | Chọn tốc độ admission và chính sách phân phối cân bằng giữa tải và trải nghiệm |
| Actor | Analyst, Operator, Organizer |
| Điều kiện trước | Scenario có `queueConfig`; PERM-TWN-003 để cấu hình, PERM-TWN-005 để chạy |
| Điều kiện sau | KPI hàng đợi: thời gian chờ p50/p95 (thời gian mô phỏng), tỷ lệ bỏ hàng đợi, tỷ lệ token hết hạn, độ dài hàng đợi cực đại |
| Input | `queueConfig`: `admissionRatePerSecond`, `admissionTokenTtlSeconds` (mặc định 600), `ordering` (`FIFO`/`RANDOMIZED`), `accessPolicy` (tham chiếu chính sách FAE hoặc cấu hình nháp) |
| Output | Chuỗi thời gian độ dài hàng đợi; KPI hàng đợi trong `kpi_summary.queue` |
| Business Rules | BR-TWN-005, BR-TWN-009 |
| Main Flow | 1. Cấu hình hàng đợi trong SCR-TWN-002 → 2. Chạy run → 3. Engine sinh sự kiện `QUEUE_JOINED`, `QUEUE_ADMITTED`, `QUEUE_ABANDONED`, `ADMISSION_EXPIRED` |
| Alternative Flow | A1. Không cấu hình hàng đợi → agent vào bán trực tiếp (kịch bản không có waiting room) |
| Exception Flow | E1. `admissionRatePerSecond ≤ 0` → 422 `TWN_QUEUE_CONFIG_INVALID` |
| Validation | [validations.md §1](validations.md#1-scenario) |
| Permissions | PERM-TWN-003, PERM-TWN-005 |
| Màn hình | SCR-TWN-002, SCR-TWN-004 |
| API | API-TWN-004, API-TWN-009 |
| Dependencies | MOD-05 WRM, MOD-16 FAE (đọc cấu hình) |
| Priority | Phase 5 (lõi) |
| Mở rộng theo đặc tả v2 (19.2) | `queueConfig.policyType` ∈ `FIFO`, `RANDOMIZED`, `LOTTERY`, `WEIGHTED_LOTTERY`, `TIME_WINDOW`, `PRIORITY`, `QUOTA`, `HYBRID` — tương ứng các chính sách phân phối của MOD-16 FAE; engine gọi bộ đánh giá chính sách dạng hàm thuần của MOD-16 với substream `queue` (tất định). Tham số chính sách sao chép từ `sales_config_snapshot` hoặc nhập nháp. `ordering` cũ giữ làm bí danh của `FIFO`/`RANDOMIZED`. KPI bổ sung `waitMeanSimSeconds` |
| Acceptance Criteria | AC-TWN-007, AC-TWN-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-005 — Mô phỏng doanh thu

| Mục | Nội dung |
|---|---|
| Mô tả | Tính doanh thu mô phỏng từ các đơn mô phỏng `PAID`: theo hạng vé, theo khu, theo thời gian; doanh thu mất do bỏ giỏ/thanh toán lỗi; doanh thu tiềm năng của ghế lẻ không bán được |
| Mục đích | Dự báo doanh thu, lấp đầy (mindmap gốc, nhánh "Mô phỏng kinh doanh": "Dự báo doanh thu, lấp đầy") |
| Actor | Organizer, Analyst; Accountant chỉ đọc báo cáo |
| Điều kiện trước | Run `COMPLETED` (KPI cuối) hoặc `RUNNING` (KPI tạm) |
| Điều kiện sau | `kpi_summary.revenue` với số tiền `BIGINT` VND |
| Input | Run; giá từ `policy_snapshot`/`pricing_config` |
| Output | `grossRevenueVnd`, `lostRevenueAbandonVnd`, `lostRevenuePaymentFailVnd`, `orphanSeatValueVnd`, phân rã theo tier/section/phút |
| Business Rules | BR-TWN-014 (nhãn "kết quả mô phỏng"), BR-TWN-006 |
| Main Flow | 1. Engine cộng dồn tiền khi sự kiện `ORDER_PAID` → 2. Kết thúc run tính tổng và phân rã → 3. Hiển thị trên SCR-TWN-005 |
| Alternative Flow | A1. Có thay đổi giá (FEAT-TWN-006) → doanh thu tính theo giá tại thời điểm giữ ghế mô phỏng (mô phỏng `price_locks`) |
| Exception Flow | E1. Tràn số (không kỳ vọng với BIGINT) → run `FAILED` (`ARITHMETIC_OVERFLOW`) |
| Validation | Số tiền là số nguyên ≥ 0 (INV-010 áp dụng trong mô hình) |
| Permissions | PERM-TWN-007, PERM-TWN-009 |
| Màn hình | SCR-TWN-005 |
| API | API-TWN-011, API-TWN-017 |
| Dependencies | MOD-02 EVT (tier, giá cơ bản), MOD-07 PRC (Phase 4) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-006 — Mô phỏng thay đổi giá

| Mục | Nội dung |
|---|---|
| Mô tả | Lập lịch thay đổi giá trong run (theo thời điểm mô phỏng, theo tỷ lệ bán, theo tier); agent phản ứng theo độ nhạy giá; dùng engine quy tắc giá của MOD-07 ở chế độ sandbox |
| Mục đích | So sánh chiến lược giá trước khi áp dụng thật |
| Actor | Organizer, Analyst |
| Điều kiện trước | Scenario `DRAFT`; MOD-07 khả dụng (Phase 4, trước TWN) |
| Điều kiện sau | `pricing_config` được lưu; run sinh sự kiện `PRICE_CHANGED` mô phỏng |
| Input | `pricingConfig.changes[]`: `atSimMinute` hoặc `whenSoldPct`, `tierId`, `newPriceVnd` hoặc `deltaPct`; `ruleSetRef` |
| Output | Doanh thu/occupancy theo từng giai đoạn giá |
| Business Rules | BR-TWN-020, BR-TWN-006 |
| Main Flow | 1. Thêm bước thay đổi giá → 2. Chạy → 3. Engine áp giá mới cho agent đến sau thời điểm đổi giá |
| Alternative Flow | A1. Dùng quy tắc dynamic pricing của MOD-07 thay vì lịch tĩnh |
| Exception Flow | E1. Giá < 0 hoặc tier không tồn tại → 422 `TWN_PRICING_CONFIG_INVALID` |
| Validation | [validations.md §1](validations.md#1-scenario) |
| Permissions | PERM-TWN-003 |
| Màn hình | SCR-TWN-002 (bước "Giá") |
| API | API-TWN-004 |
| Dependencies | MOD-07 PRC |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-009 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-007 — Mô phỏng sự cố

| Mục | Nội dung |
|---|---|
| Mô tả | Tiêm sự cố vào run tại thời điểm mô phỏng: (a) nghiệp vụ — đóng khu vực ghế (`SECTION_CLOSURE`), chặn ghế; (b) hạ tầng — `REDIS_DOWN`, `DB_OVERLOAD`, `WORKER_STOPPED`, `WS_DISCONNECT` mô hình hóa thành suy giảm có tham số. Bao gồm **dry-run phương án phục hồi** của MOD-12 |
| Mục đích | Đánh giá tác động sự cố và thử phương án phục hồi trước khi duyệt (mindmap gốc, nguyên tắc phục hồi của M17 (đánh số cũ, nay MOD-12): "Dry-run qua Simulation trước khi duyệt") |
| Actor | Operator (mọi loại, dry-run), Analyst, Organizer (chỉ `SECTION_CLOSURE`) |
| Điều kiện trước | Scenario `DRAFT`; PERM-TWN-010. Dry-run: recovery plan `DRAFT`, PERM-TWN-011 |
| Điều kiện sau | Run có sự kiện `INCIDENT_STARTED/ENDED`; KPI tác động: số đơn/ghế/khách bị ảnh hưởng, số ghế tái phân bổ được, số nhóm bị tách, chi phí hoàn tiền ước tính. Dry-run: publish `simulation.run.completed` kèm `recoveryPlanId` |
| Input | `incidents[]`: `type`, `startAtSimMinute`, `durationMinutes`, `params` (`sectionIds`, `latencyMultiplier`, `errorRate`, `throughputFactor`); dry-run: `recoveryPlanId` |
| Output | `kpi_summary.incident`, `kpi_summary.recovery` (dry-run) |
| Business Rules | BR-TWN-016, BR-TWN-017, BR-TWN-006, BR-TWN-027 |
| Main Flow | 1. Thêm sự cố vào scenario → 2. Chạy run → 3. Tại `startAtSimMinute`, engine áp suy giảm/đóng khu → 4. Agent bị ảnh hưởng chuyển trạng thái (chờ, thử lại, bỏ) → 5. Kết thúc sự cố → KPI tác động |
| Alternative Flow | A1. **Dry-run** (WF-TWN-003): MOD-12 gọi API-TWN-022 → TWN tạo scenario `RECOVERY_DRY_RUN` từ snapshot thời điểm sự cố → áp phương án (ghế thay thế, giữ nhóm, hoàn tiền) với mô hình phản hồi khách (chấp nhận/từ chối/hết hạn) → trả KPI |
| Exception Flow | E1. `startAtSimMinute` ≥ horizon → 422 `TWN_INCIDENT_OUT_OF_HORIZON`. E2. Organizer chọn loại hạ tầng → 403 `TWN_INCIDENT_TYPE_FORBIDDEN`. E3. Plan không còn `DRAFT` (bị `SUPERSEDED`) → kết quả đánh dấu `STALE` (EC-TWN-011) |
| Validation | [validations.md §4](validations.md#4-incident) |
| Permissions | PERM-TWN-010, PERM-TWN-011 |
| Màn hình | SCR-TWN-002 (bước "Sự cố"), SCR-TWN-004, SCR-TWN-005 |
| API | API-TWN-008, API-TWN-022 |
| Dependencies | MOD-12 RCV, MOD-06/07 (tái phân bổ), MOD-04 BKG (snapshot) |
| Priority | Phase 5 — lõi: đóng khu vực ghế + dry-run 1 kịch bản phục hồi; mở rộng: 4 loại sự cố hạ tầng, hủy/hoãn suất diễn và hoàn tiền |
| Mở rộng theo đặc tả v2 (19.2 "sự cố và hoàn tiền") | Loại sự cố nghiệp vụ mới `PERFORMANCE_CANCELLATION`, `PERFORMANCE_POSTPONEMENT` và `refundConfig` áp cho mọi sự cố có khách bị ảnh hưởng: `refundPolicy` (`FULL`, `PARTIAL_PCT`, `ALTERNATIVE_FIRST` — mặc định lấy từ `event_config_snapshot`), `refundRequestRate` (tỷ lệ khách xin hoàn khi hoãn), `refundProcessingMinutes` (phân phối), `alternativeAcceptanceProb`. KPI `kpiSummary.refund`: số yêu cầu hoàn, tổng tiền hoàn (VND), p95 thời gian hoàn tất, số khách nhận phương án thay thế, doanh thu giữ lại. Chỉ là ước tính trong mô hình — không gọi MOD-08 PAY, không tạo refund thật (BR-TWN-027) |
| Acceptance Criteria | AC-TWN-010, AC-TWN-011, AC-TWN-012, AC-TWN-023, AC-TWN-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-008 — Mô phỏng thay đổi sơ đồ

| Mục | Nội dung |
|---|---|
| Mô tả | Chạy kịch bản với seat map version khác (bản `DRAFT` chưa publish, hoặc version khác của cùng venue) hoặc với thay đổi cục bộ trong mô hình: chặn hàng, đổi tier của khu, thêm lối đi |
| Mục đích | Đánh giá bố trí sơ đồ (lấp đầy, ghế lẻ, doanh thu) trước khi publish |
| Actor | Organizer, Venue Manager (venue trong scope), Analyst |
| Điều kiện trước | Seat map version thuộc cùng venue; PERM-TWN-001/003 |
| Điều kiện sau | `map_change_config` lưu trong scenario; **không** thay đổi dữ liệu MAP |
| Input | `seatMapVersionId` thay thế và/hoặc `mapChanges[]`: `BLOCK_SEATS`, `CHANGE_SECTION_TIER`, `REMOVE_ROW` |
| Output | KPI so sánh với scenario gốc (qua FEAT-TWN-012) |
| Business Rules | BR-TWN-018, BR-TWN-001 |
| Main Flow | 1. Nhân bản scenario gốc → 2. Chọn version sơ đồ thay thế hoặc chỉnh cục bộ → 3. Chạy cùng seed → 4. So sánh |
| Alternative Flow | A1. Venue Manager tạo scenario chỉ có mục đích đánh giá sơ đồ (không có suất diễn) |
| Exception Flow | E1. Version thuộc venue khác → 422 `TWN_MAP_VERSION_MISMATCH`. E2. Ghế trong `mapChanges` không tồn tại → 422 `TWN_MAP_CHANGE_INVALID` |
| Validation | [validations.md §1](validations.md#1-scenario) |
| Permissions | PERM-TWN-001, PERM-TWN-003 |
| Màn hình | SCR-TWN-002 (bước "Sơ đồ") |
| API | API-TWN-004, API-TWN-005 |
| Dependencies | MOD-03 MAP |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-009 — Điều chỉnh tốc độ mô phỏng

| Mục | Nội dung |
|---|---|
| Mô tả | Chọn tỷ lệ thời gian mô phỏng/thời gian thực: `1`, `10`, `60`, `600` hoặc `MAX` (nhanh nhất có thể); đổi được khi run `RUNNING`/`PAUSED` |
| Mục đích | Xem diễn biến trực quan (tốc độ thấp) hoặc lấy kết quả nhanh (`MAX`) |
| Actor | Người khởi chạy run, hoặc người có PERM-TWN-006 trong cùng scope |
| Điều kiện trước | Run `CREATED`, `RUNNING` hoặc `PAUSED` |
| Điều kiện sau | `speed_factor` cập nhật; **kết quả và `result_hash` không đổi** (BR-TWN-011) |
| Input | `speedFactor`, `If-Match` (version của run) |
| Output | Run với `speedFactor` mới |
| Business Rules | BR-TWN-011, BR-TWN-010 |
| Main Flow | 1. Chọn tốc độ trên SCR-TWN-004 → 2. API cập nhật → 3. Worker đọc tốc độ mới tại ranh giới lô sự kiện kế tiếp |
| Alternative Flow | A1. Đặt tốc độ khi tạo run (API-TWN-009) |
| Exception Flow | E1. Run đã kết thúc → 409 `TWN_RUN_INVALID_STATE`. E2. Version lệch → 409 `TWN_VERSION_CONFLICT` |
| Validation | `speedFactor ∈ {1, 10, 60, 600, "MAX"}` |
| Permissions | PERM-TWN-006 |
| Màn hình | SCR-TWN-004 |
| API | API-TWN-014 |
| Dependencies | — |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-014 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-010 — Pause/Resume

| Mục | Nội dung |
|---|---|
| Mô tả | Tạm dừng run tại ranh giới sự kiện (đồng hồ mô phỏng đứng yên) và tiếp tục; hủy run. Tiếp tục sau khi worker khởi động lại bằng **fast-forward tất định** từ seed |
| Mục đích | Quan sát trạng thái giữa chừng; giải phóng tài nguyên; chịu được restart |
| Actor | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |
| Điều kiện trước | Pause: `RUNNING`. Resume: `PAUSED`. Cancel: `CREATED`/`RUNNING`/`PAUSED` (`CREATED → CANCELLED` đã có trong domain-model §3.13) |
| Điều kiện sau | Trạng thái theo [state-machine.md](state-machine.md); `paused_at` ghi nhận; resume giữ nguyên `result_hash` cuối |
| Input | `runId`, `If-Match` |
| Output | Run với trạng thái mới; WebSocket `simulation.run_status_changed` |
| Business Rules | BR-TWN-010, BR-TWN-022, BR-TWN-002 |
| Main Flow | 1. Pause → worker dừng sau sự kiện hiện tại, ghi `sim_clock_ms`, `events_processed` → `PAUSED` → 2. Resume → `RUNNING`, tiếp tục từ trạng thái trong bộ nhớ |
| Alternative Flow | A1. Worker không còn giữ trạng thái (restart/deploy) → resume bằng fast-forward: chạy lại từ đầu với cùng seed đến `events_processed`, kiểm tra hash tiền tố, rồi tiếp tục (WF-TWN-005) |
| Exception Flow | E1. Pause run `COMPLETED` → 409 `TWN_RUN_INVALID_STATE`. E2. Hash tiền tố không khớp khi fast-forward → `FAILED` (`NON_DETERMINISM_DETECTED`). E3. `PAUSED` quá `simulation.max_pause_hours` → tự `CANCELLED` |
| Validation | Chuyển trạng thái hợp lệ theo bảng chuyển |
| Permissions | PERM-TWN-006 |
| Màn hình | SCR-TWN-004 |
| API | API-TWN-012, API-TWN-013, API-TWN-015 |
| Dependencies | MOD-14 OPS (job worker) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-015, AC-TWN-016, AC-TWN-026 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-011 — Random Seed

| Mục | Nội dung |
|---|---|
| Mô tả | Mọi nguồn ngẫu nhiên trong run lấy từ PRNG khởi tạo bằng `seed` (64-bit). Người dùng nhập seed hoặc hệ thống sinh và ghi lại. Run lại cùng scenario version + seed + engine version + allocation library version → cùng event log và cùng `result_hash` (PoC-07) |
| Mục đích | Tái lập kết quả, so sánh công bằng, kiểm chứng ("Mô phỏng tất định" — mindmap gốc, mục "Kiểm chứng") |
| Actor | Tất cả actor có PERM-TWN-005 |
| Điều kiện trước | Scenario tồn tại |
| Điều kiện sau | `sim.runs.seed`, `prng_algorithm`, `engine_version`, `allocation_lib_version`, `result_hash` được lưu |
| Input | `seed` (tùy chọn, số nguyên 0 … 2^63−1, truyền dạng chuỗi) |
| Output | `seed` đã dùng; nút "Chạy lại với seed này" |
| Business Rules | BR-TWN-002, BR-TWN-003 |
| Main Flow | 1. Nhập seed hoặc để trống → 2. Hệ thống sinh seed từ nguồn ngẫu nhiên an toàn nếu trống → 3. Ghi vào run trước khi `RUNNING` |
| Alternative Flow | A1. "Replay": tạo run mới từ run cũ (cùng scenario version, cùng seed) và so `result_hash` |
| Exception Flow | E1. Seed sai định dạng → 422 `TWN_SEED_INVALID`. E2. Replay khác engine/allocation version → cảnh báo "không đảm bảo tái lập" (EC-TWN-001) |
| Validation | [validations.md §3](validations.md#3-run) |
| Permissions | PERM-TWN-005 |
| Màn hình | SCR-TWN-003, SCR-TWN-004, SCR-TWN-005 |
| API | API-TWN-009, API-TWN-011 |
| Dependencies | MOD-06/07 (version thư viện allocation) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-017, AC-TWN-018 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-012 — So sánh kịch bản

| Mục | Nội dung |
|---|---|
| Mô tả | So sánh 2–4 run `COMPLETED`: bảng KPI cạnh nhau, chênh lệch tuyệt đối/tương đối, biểu đồ chuỗi thời gian chồng nhau, khác biệt cấu hình (diff scenario) |
| Mục đích | Chọn phương án tốt nhất giữa các chính sách/sơ đồ/phương án phục hồi |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Các run cùng tổ chức (hoặc Operator/Analyst nền tảng), đều `COMPLETED` |
| Điều kiện sau | Kết quả so sánh được tính khi yêu cầu (không lưu bảng riêng) |
| Input | `runIds[]` (2–4), `baselineRunId` |
| Output | `metrics[]` (giá trị từng run, delta so baseline), `configDiff`, `warnings[]` (khác snapshot gốc, khác seed, khác engine version) |
| Business Rules | BR-TWN-012 |
| Main Flow | 1. Chọn run trên SCR-TWN-006 → 2. API tính so sánh từ `kpi_summary` → 3. Hiển thị bảng/biểu đồ |
| Alternative Flow | A1. So sánh run khác snapshot gốc → hiển thị cảnh báo, vẫn cho xem (EC-TWN-014) |
| Exception Flow | E1. Run chưa `COMPLETED` → 422 `TWN_COMPARE_RUN_NOT_COMPLETED`. E2. < 2 hoặc > 4 run → 422 `TWN_COMPARE_RUN_COUNT_INVALID` |
| Validation | [validations.md §5](validations.md#5-comparison-what-if-report) |
| Permissions | PERM-TWN-008 |
| Màn hình | SCR-TWN-006 |
| API | API-TWN-018 |
| Dependencies | — |
| Priority | Phase 5 (lõi) |
| Mở rộng theo đặc tả v2 (19.3) | Bộ KPI chuẩn luôn có trong bảng so sánh, theo định dạng ví dụ 19.3: tham số khác nhau giữa các run (ví dụ thời gian giữ ghế), `occupancyRate`, `orphanSeats` (số ghế lẻ tuyệt đối, bổ sung bên cạnh `orphanSeatRate`), `waitMeanSimSeconds` (thời gian chờ trung bình, bổ sung bên cạnh p50/p95), `grossRevenueVnd`. Người dùng đặt nhãn ứng viên (A, B, C…). Bảng luôn mang nhãn "Kết quả mô phỏng giả định" (BR-TWN-035) |
| Acceptance Criteria | AC-TWN-019, AC-TWN-020, AC-TWN-045 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-013 — What-if Analysis

| Mục | Nội dung |
|---|---|
| Mô tả | Từ một run baseline `COMPLETED`, thay đổi một hoặc vài tham số (TTL hold, tối đa vé/đơn, tốc độ admission, giá, tỷ lệ VIP…) → hệ thống tạo scenario version mới, chạy với **cùng seed** (common random numbers) và trả về chênh lệch KPI |
| Mục đích | Cô lập tác động của một thay đổi chính sách |
| Actor | Analyst, Organizer |
| Điều kiện trước | Baseline run `COMPLETED`; PERM-TWN-008 và PERM-TWN-005 |
| Điều kiện sau | Scenario mới (`parent_scenario_id` = scenario baseline, `purpose=WHAT_IF`), run mới với `baseline_run_id` |
| Input | `baselineRunId`, `overrides` (JSON patch có danh sách trường cho phép — từ v2 gồm cả `seatStrategy.strategy`, `queueConfig.policyType`, `populationSize`), `Idempotency-Key` |
| Output | `runId` mới; khi xong: bảng delta (như FEAT-TWN-012) |
| Business Rules | BR-TWN-013, BR-TWN-004, BR-TWN-007 |
| Main Flow | 1. Mở SCR-TWN-007 từ run baseline → 2. Chọn tham số và giá trị → 3. Hệ thống tạo version + run → 4. Hoàn tất → hiển thị delta |
| Alternative Flow | A1. Sweep một tham số (tối đa 4 giá trị) → tạo tối đa 4 run, mỗi run tính vào quota |
| Exception Flow | E1. Trường override không nằm trong danh sách cho phép → 422 `TWN_WHATIF_FIELD_NOT_ALLOWED`. E2. Quota run → 429 `TWN_RUN_QUOTA_EXCEEDED` |
| Validation | [validations.md §5](validations.md#5-comparison-what-if-report) |
| Permissions | PERM-TWN-005, PERM-TWN-008 |
| Màn hình | SCR-TWN-007 |
| API | API-TWN-019 |
| Dependencies | MOD-16 FAE, MOD-07 PRC (khi override chính sách tương ứng) |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-021 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-014 — Xuất báo cáo

| Mục | Nội dung |
|---|---|
| Mô tả | Xuất báo cáo một run hoặc một so sánh: `PDF` (tóm tắt), `CSV` (KPI, chuỗi thời gian), `JSON` (đầy đủ, máy đọc được). Luôn kèm metadata tái lập và nhãn "Kết quả mô phỏng — không phải số liệu bán vé thật" |
| Mục đích | Chia sẻ, lưu hồ sơ quyết định, đính kèm vào phê duyệt phương án phục hồi |
| Actor | Organizer, Analyst, Operator; Accountant chỉ phần doanh thu của tổ chức |
| Điều kiện trước | Run `COMPLETED` (hoặc `FAILED`/`CANCELLED` với nhãn "kết quả một phần") |
| Điều kiện sau | File tải về; audit log ghi hành động export |
| Input | `runId` hoặc `runIds[]`, `format`, `sections[]` |
| Output | File báo cáo; metadata: scenario id/version, seed, PRNG, engine version, allocation library version, commit SHA, thời điểm snapshot, thời điểm xuất, người xuất |
| Business Rules | BR-TWN-014, BR-TWN-015 |
| Main Flow | 1. Mở hộp thoại SCR-TWN-008 → 2. Chọn định dạng → 3. API sinh file (đồng bộ cho CSV/JSON, bất đồng bộ cho PDF nếu > ngưỡng) → 4. Tải về |
| Alternative Flow | A1. Accountant: chỉ phần `revenue` được đưa vào file |
| Exception Flow | E1. Run `RUNNING` → 409 `TWN_REPORT_RUN_NOT_FINISHED`. E2. Event log đã hết hạn lưu trữ → báo cáo chỉ gồm KPI, ghi chú "event log đã bị xóa theo chính sách lưu trữ" |
| Validation | [validations.md §5](validations.md#5-comparison-what-if-report) |
| Permissions | PERM-TWN-009 |
| Màn hình | SCR-TWN-008 |
| API | API-TWN-020, API-TWN-021, API-TWN-033 |
| Dependencies | MOD-14 OPS (job sinh PDF) |
| Priority | Phase 5 (lõi) |
| Mở rộng theo đặc tả v2 (19.4) | Thêm định dạng `xlsx` (thống nhất với "Xuất CSV, Excel, PDF" của nhóm Dashboard & Reporting); thêm **báo cáo phân tích quyết định** (API-TWN-033): ứng viên, so sánh KPI, chi phí – lợi ích, tác động khách hàng, rủi ro, đề xuất và trạng thái yêu cầu chuyển cấu hình (nếu có) |
| Acceptance Criteria | AC-TWN-022, AC-TWN-046 |
| Implementation Status | ⬜ Not Started (Planned) |

---

## FEAT-TWN-015 — Tập khách hàng giả lập

| Mục | Nội dung |
|---|---|
| Mô tả | Sinh **tập khách hàng tổng hợp** (synthetic population) cho twin: quy mô `populationSize`, cơ cấu phân khúc (liên kết behavior profile của FEAT-TWN-002), thuộc tính từng khách: cỡ nhóm, ngân sách (VND), hạng/khu ưa thích, là thành viên hay không, có voucher của chương trình khuyến mãi trong `pricing_snapshot` hay không. Sinh tất định từ `populationSeed` (ghim trong scenario) hoặc từ substream `population` của seed run. Có preview thống kê trước khi chạy |
| Mục đích | Kịch bản mở bán có "khách" đủ đa dạng và tái lập được, không dùng dữ liệu khách thật |
| Actor | Organizer, Analyst, Operator; Venue Manager (TWN-C1) |
| Điều kiện trước | Scenario `DRAFT`; PERM-TWN-003 (lưu), PERM-TWN-002 (preview) |
| Điều kiện sau | `population_config` lưu trong scenario; nếu ghim seed → `population_hash` cố định; `arrival_config.totalAgents` = `populationSize` |
| Input | `populationSize`, `populationSeed?`, `segmentShares` (theo profile), `attributeDistributions`: `budgetVnd`, `preferredTierShare`, `memberShare`, `voucherHolderShare` |
| Output | `populationHash` (khi ghim seed), preview: histogram cỡ nhóm, ngân sách, hạng ưa thích; tổng số vé có nhu cầu so với số ghế bán được |
| Business Rules | BR-TWN-024, BR-TWN-015, BR-TWN-007 |
| Main Flow | 1. Bước "Tập khách hàng" trên SCR-TWN-002 → 2. Chọn preset và quy mô → 3. Chỉnh phân phối thuộc tính → 4. Xem preview (API-TWN-023) → 5. Lưu (API-TWN-004) |
| Alternative Flow | A1. Không ghim seed → mỗi run sinh tập khách riêng theo seed run (dùng khi đánh giá rủi ro, FEAT-TWN-019). A2. Dùng phân phối tổng hợp đã ẩn danh do MOD-11 cung cấp (tùy chọn) |
| Exception Flow | E1. `populationSize` > `simulation.max_agents_per_run` → 422 `TWN_POPULATION_TOO_LARGE`. E2. Tổng tỷ lệ phân phối ≠ 1 → 422 `TWN_POPULATION_CONFIG_INVALID`. E3. Scenario `LOCKED` → 409 `TWN_SCENARIO_LOCKED` |
| Validation | [validations.md §6](validations.md#6-population) |
| Permissions | PERM-TWN-002, PERM-TWN-003 |
| Màn hình | SCR-TWN-002 (bước "Tập khách hàng") |
| API | API-TWN-004, API-TWN-023 |
| Dependencies | MOD-11 AIM (tùy chọn) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-029, AC-TWN-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-016 — Mô phỏng thay đổi sức chứa (tăng/giảm)

| Mục | Nội dung |
|---|---|
| Mô tả | Thay đổi số ghế bán được **trong mô hình**, từ đầu hoặc giữa đợt bán. Tăng: mở bán ghế `RESERVED` hoặc `BLOCKED` lý do `NOT_FOR_SALE`/`QUOTA` của snapshot (`RELEASE_SEATS`), tăng sức chứa khu đứng không số (`ADJUST_STANDING_CAPACITY` với `deltaCapacity > 0`). Giảm: rút ghế đang `AVAILABLE` khỏi bán (`WITHHOLD_SEATS` theo ghế/hàng/khu) hoặc giảm sức chứa khu đứng. Thời điểm: `atSimMinute` hoặc `whenSoldPct` (ví dụ mở thêm khu khi đã bán 80%) |
| Mục đích | Trả lời "mở thêm/giữ lại bao nhiêu ghế thì lấp đầy và doanh thu thay đổi thế nào" trước khi quyết định thật |
| Actor | Organizer, Venue Manager (TWN-C1), Analyst |
| Điều kiện trước | Scenario `DRAFT`; PERM-TWN-003 |
| Điều kiện sau | `capacity_change_config` lưu; dữ liệu MOD-03/MOD-04 không đổi |
| Input | `capacityChangeConfig.changes[]`: `type`, `seatIds[]` / `rowIds[]` / `sectionIds[]`, `deltaCapacity` (khu đứng), `atSimMinute` hoặc `whenSoldPct` |
| Output | `kpiSummary.capacity`: `baseSellable`, `released`, `withheld`, `finalSellable`; KPI lấp đầy tính trên sức chứa thực tế từng thời điểm |
| Business Rules | BR-TWN-025, BR-TWN-018, BR-TWN-001 |
| Main Flow | 1. Bước "Sơ đồ & sức chứa" → 2. Chọn ghế/khu trên heatmap snapshot → 3. Chọn loại thay đổi và thời điểm → 4. Lưu → 5. Chạy, so sánh với scenario gốc (FEAT-TWN-012) |
| Alternative Flow | A1. Giảm sức chứa ảnh hưởng ghế đã bán → không làm ở đây; dùng `SECTION_CLOSURE` (FEAT-TWN-007) để mô hình khách bị ảnh hưởng và hoàn tiền |
| Exception Flow | E1. Ghế không ở trạng thái cho phép (ví dụ mở ghế `MAINTENANCE`, rút ghế `SOLD`) → 422 `TWN_CAPACITY_CHANGE_INVALID`. E2. Giảm khu đứng xuống dưới số vé đã bán trong snapshot → 422 `TWN_CAPACITY_CHANGE_INVALID` |
| Validation | [validations.md §7](validations.md#7-capacity-change) |
| Permissions | PERM-TWN-003 |
| Màn hình | SCR-TWN-002 (bước "Sơ đồ & sức chứa") |
| API | API-TWN-004 |
| Dependencies | MOD-03 MAP (khu đứng, cấu trúc hàng/khu), MOD-04 BKG (snapshot) |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-033, AC-TWN-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-017 — Mô phỏng chiến lược tối ưu ghế

| Mục | Nội dung |
|---|---|
| Mô tả | Chọn cách ghế được phân cho khách trong run: `CUSTOMER_PICK` (khách tự chọn theo utility, không tối ưu), `SSA_RECOMMEND` (khách nhận đề xuất của MOD-06, chấp nhận với xác suất `recommendationAcceptanceProb`), `GSO_BATCH` (gom yêu cầu theo cửa sổ `batchWindowSeconds`, phân bổ toàn cục qua MOD-15); tùy chọn `fragmentationPenalty` dùng hàm đếm ghế lẻ của MOD-17 trong chấm điểm; `objectiveWeights` truyền cho thư viện. So sánh chiến lược bằng sweep cùng seed (FEAT-TWN-013) |
| Mục đích | Đo tác động của chiến lược phân bổ lên lấp đầy, ghế lẻ, tỷ lệ nhóm ngồi liền và doanh thu trước khi bật cho sự kiện thật |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Scenario `DRAFT`; PERM-TWN-003 (cấu hình), PERM-TWN-005 (chạy) |
| Điều kiện sau | `seat_strategy_config` lưu; run ghi `kpiSummary.strategy` (tên chiến lược, version từng thư viện, số lần fallback) |
| Input | `seatStrategyConfig`: `strategy`, `recommendationAcceptanceProb`, `batchWindowSeconds`, `objectiveWeights` {`occupancy`, `groupContiguity`, `orphanPenalty`, `revenue`}, `fragmentationPenalty` |
| Output | KPI theo chiến lược; khi sweep: bảng so sánh các chiến lược |
| Business Rules | BR-TWN-026, BR-TWN-005 |
| Main Flow | 1. Bước "Chiến lược ghế" → 2. Chọn chiến lược và tham số → 3. Chạy hoặc what-if sweep trường `seatStrategy.strategy` → 4. So sánh |
| Alternative Flow | A1. Thư viện vượt ngân sách bước tính → fallback greedy của chính thư viện, tính theo **đếm bước** (tất định), ghi `fallbackCount` |
| Exception Flow | E1. Chiến lược không hỗ trợ, trọng số âm hoặc cửa sổ ngoài 1–60 giây → 422 `TWN_SEAT_STRATEGY_INVALID` |
| Validation | [validations.md §8](validations.md#8-seat-strategy) |
| Permissions | PERM-TWN-003, PERM-TWN-005 |
| Màn hình | SCR-TWN-002 (bước "Chiến lược ghế"), SCR-TWN-006 |
| API | API-TWN-004, API-TWN-019 |
| Dependencies | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG (thư viện thuần, ADR-009) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-018 — Đánh giá chi phí – lợi ích và tác động khách hàng

| Mục | Nội dung |
|---|---|
| Mô tả | Tạo **phân tích quyết định** (`sim.decision_analyses`) trên 1–4 ứng viên; mỗi ứng viên là một run `COMPLETED` hoặc một nhóm chạy lặp (FEAT-TWN-019), có nhãn (A, B, C…). Chi phí – lợi ích: lợi ích = doanh thu mô phỏng; chi phí theo `costModel` do người dùng nhập (chi phí cố định theo ứng viên, phí thanh toán theo basis point, chi phí xử lý mỗi lượt hoàn tiền, bồi thường mỗi khách bị ảnh hưởng); `netVnd` = doanh thu − chi phí; chênh lệch so với ứng viên baseline. Tác động khách hàng: thời gian chờ trung bình và p95, tỷ lệ bỏ hàng đợi, tỷ lệ không mua được (`SOLD_OUT`, `NO_ACCEPTABLE_SEAT`), tỷ lệ nhóm bị tách, số khách bị ảnh hưởng bởi sự cố/hoàn tiền |
| Mục đích | Đặc tả 19.4 "Đánh giá chi phí và lợi ích", "Đánh giá tác động đến khách hàng" |
| Actor | Organizer, Analyst, Operator; Accountant (chỉ đọc phần doanh thu – chi phí, TWN-C2) |
| Điều kiện trước | Ứng viên trong scope, run `COMPLETED` (BR-TWN-012); PERM-TWN-012 |
| Điều kiện sau | Bản ghi phân tích bất biến (muốn đổi → tạo phân tích mới); xuất hiện trong lịch sử (FEAT-TWN-021) |
| Input | `name`, `candidates[]` {`label`, `runId` \| `replicationGroupId`}, `baselineLabel`, `costModel`, (tùy chọn) `weights`, `constraints`, `riskThresholds` cho FEAT-TWN-019/020 |
| Output | `costBenefit[]` {`label`, `revenueVnd`, `costVnd`, `netVnd`, `deltaNetVsBaselineVnd`}, `customerImpact[]`, `warnings[]` |
| Business Rules | BR-TWN-028, BR-TWN-012, BR-TWN-035 |
| Main Flow | 1. Từ SCR-TWN-006 hoặc SCR-TWN-011 chọn "Phân tích quyết định" → 2. Gán nhãn ứng viên, baseline → 3. Nhập mô hình chi phí → 4. API-TWN-025 tính và lưu → 5. Xem SCR-TWN-010 |
| Alternative Flow | A1. Một ứng viên duy nhất → chỉ có chi phí – lợi ích tuyệt đối và rủi ro, không có đề xuất |
| Exception Flow | E1. Run chưa `COMPLETED` → 422 `TWN_COMPARE_RUN_NOT_COMPLETED`. E2. Số ứng viên ngoài 1–4 hoặc nhãn trùng → 422 `TWN_DECISION_CANDIDATE_COUNT_INVALID`. E3. Chi phí âm hoặc không phải số nguyên VND → 422 `TWN_COST_MODEL_INVALID` |
| Validation | [validations.md §9](validations.md#9-replication-và-phân-tích-quyết-định) |
| Permissions | PERM-TWN-012, PERM-TWN-013 |
| Màn hình | SCR-TWN-010 |
| API | API-TWN-025, API-TWN-026, API-TWN-027 |
| Dependencies | — (chỉ dữ liệu schema `sim`) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-019 — Dự báo rủi ro (chạy lặp nhiều seed)

| Mục | Nội dung |
|---|---|
| Mô tả | Chạy một scenario `N` lần (`replications` 2–30, đề xuất) với seed con sinh tất định từ `masterSeed` → phân phối KPI: trung bình, độ lệch chuẩn, p5/p50/p95. Trong phân tích quyết định, người dùng đặt ngưỡng rủi ro (ví dụ doanh thu < mục tiêu, thời gian chờ trung bình > 20 phút, ghế lẻ > 500) → tỷ lệ replication vượt ngưỡng. Đây là **ước lượng trên mô hình**, không phải xác suất thực tế |
| Mục đích | Đặc tả 19.4 "Dự báo rủi ro": thấy độ biến động của kết quả thay vì một con số duy nhất |
| Actor | Analyst, Organizer, Operator |
| Điều kiện trước | Scenario không `ARCHIVED`; PERM-TWN-005; quota còn (cả nhóm chiếm 1 suất quota) |
| Điều kiện sau | `N` run cùng `replication_group_id`, `replication_index` 0..N−1, cùng `replication_master_seed`; chạy tuần tự trong một job |
| Input | `scenarioId`, `replications`, `masterSeed?`, `speedFactor` (mặc định `MAX`), `Idempotency-Key` |
| Output | 202 `replicationGroupId`, `runIds[]`; tiến độ qua WS `simulation.replication_progress`; thống kê rủi ro trong phân tích quyết định (FEAT-TWN-018) |
| Business Rules | BR-TWN-029, BR-TWN-002, BR-TWN-007 |
| Main Flow | 1. "Dự báo rủi ro" trên SCR-TWN-003 → 2. Chọn số lần lặp → 3. API-TWN-024 tạo nhóm → 4. Worker chạy tuần tự → 5. SCR-TWN-009 hiển thị phân phối → 6. Đưa nhóm vào phân tích quyết định |
| Alternative Flow | A1. Một replication `FAILED` → các replication còn lại vẫn dùng được, cảnh báo `PARTIAL_REPLICATION_GROUP` (EC-TWN-019) |
| Exception Flow | E1. `replications` ngoài 2–30 → 422 `TWN_REPLICATION_COUNT_INVALID`. E2. Quota → 429 `TWN_RUN_QUOTA_EXCEEDED`. E3. Ít hơn 2 replication `COMPLETED` khi phân tích → 422 `TWN_COMPARE_RUN_NOT_COMPLETED` |
| Validation | [validations.md §9](validations.md#9-replication-và-phân-tích-quyết-định) |
| Permissions | PERM-TWN-005, PERM-TWN-007 |
| Màn hình | SCR-TWN-009 |
| API | API-TWN-024, API-TWN-010 (lọc `replicationGroupId`), API-TWN-025 |
| Dependencies | MOD-14 OPS (job worker) |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-020 — Đề xuất cấu hình phù hợp

| Mục | Nội dung |
|---|---|
| Mô tả | Trong phân tích quyết định có ≥ 2 ứng viên: loại ứng viên vi phạm ràng buộc cứng (`constraints`, ví dụ thời gian chờ trung bình ≤ 15 phút, tỷ lệ replication có doanh thu dưới mục tiêu ≤ 10%), chuẩn hóa min–max từng tiêu chí giữa các ứng viên còn lại, chấm điểm theo `weights` (mặc định đề xuất: doanh thu ròng 0,35; lấp đầy 0,25; ghế lẻ 0,15; thời gian chờ 0,15; tác động khách hàng 0,10), xếp hạng và **giải thích** (đóng góp của từng tiêu chí, khác biệt với ứng viên xếp thứ hai, lý do loại). Tie-break tất định theo nhãn |
| Mục đích | Đặc tả 19.4 "Đề xuất cấu hình phù hợp" — hỗ trợ, không thay quyết định của con người |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Phân tích có ≥ 2 ứng viên; PERM-TWN-012 |
| Điều kiện sau | `results.recommendation` lưu trong `sim.decision_analyses`; nút "Yêu cầu áp dụng" (FEAT-TWN-022) hiển thị cho ứng viên được đề xuất |
| Input | `weights`, `constraints[]` {`metric`, `operator`, `value`} |
| Output | `recommendation` {`label`, `runId`, `score`, `rationale[]`}, `ranking[]`, `rejected[]` {`label`, `violatedConstraints[]`} |
| Business Rules | BR-TWN-030, BR-TWN-035 |
| Main Flow | 1. Trên SCR-TWN-010 chỉnh trọng số/ràng buộc → 2. Tạo phân tích (API-TWN-025) → 3. Xem xếp hạng và giải thích |
| Alternative Flow | A1. Không ứng viên nào đạt ràng buộc → `recommendation = null`, trạng thái kết quả `NO_FEASIBLE_CANDIDATE` kèm ràng buộc bị vi phạm nhiều nhất (EC-TWN-020) |
| Exception Flow | E1. Tổng trọng số ≠ 1 (sai số 0,001) hoặc trọng số âm → 422 `TWN_DECISION_WEIGHTS_INVALID` |
| Validation | [validations.md §9](validations.md#9-replication-và-phân-tích-quyết-định) |
| Permissions | PERM-TWN-012 |
| Màn hình | SCR-TWN-010 |
| API | API-TWN-025, API-TWN-027 |
| Dependencies | — |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-021 — Lịch sử mô phỏng

| Mục | Nội dung |
|---|---|
| Mô tả | Dòng thời gian theo sự kiện/suất diễn (hoặc seat map version): các version scenario, run (seed, `resultHash`, KPI chính, trạng thái), nhóm chạy lặp, phân tích quyết định, yêu cầu chuyển cấu hình (trạng thái, người duyệt, lý do). Lọc theo khoảng thời gian, người tạo, mục đích, trạng thái; mở lại kết quả; "Nhân bản để chạy lại" |
| Mục đích | Đặc tả 19.4 "Lưu lịch sử mô phỏng" — hồ sơ quyết định của sự kiện |
| Actor | Organizer, Analyst, Operator; Admin/Super Admin (chỉ đọc); Accountant (chỉ mục doanh thu, TWN-C2) |
| Điều kiện trước | PERM-TWN-013 |
| Điều kiện sau | Không ghi dữ liệu |
| Input | `eventId` \| `performanceId` \| `seatMapVersionId`, `from`, `to`, `types[]`, `createdBy`, `cursor`, `limit` |
| Output | `items[]` {`type`, `id`, `occurredAt`, `actor`, `summary`, `links`} sắp theo thời gian giảm dần |
| Business Rules | BR-TWN-036, BR-TWN-019, BR-TWN-015 |
| Main Flow | 1. Mở SCR-TWN-011 từ trang sự kiện/suất diễn → 2. Lọc → 3. Mở mục cần xem |
| Alternative Flow | A1. Mục có event log đã hết hạn lưu trữ → vẫn hiển thị KPI và hash, ghi chú "event log đã xóa theo chính sách lưu trữ" |
| Exception Flow | E1. Nguồn ngoài scope → 404 |
| Validation | Bộ lọc thời gian `from ≤ to`, khoảng ≤ 366 ngày; `limit` ≤ 100 |
| Permissions | PERM-TWN-013 |
| Màn hình | SCR-TWN-011 |
| API | API-TWN-028 |
| Dependencies | — |
| Priority | Phase 5 (mở rộng) |
| Acceptance Criteria | AC-TWN-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TWN-022 — Chuyển cấu hình được phê duyệt sang sự kiện thật

| Mục | Nội dung |
|---|---|
| Mô tả | Từ ứng viên được đề xuất (FEAT-TWN-020) hoặc một run `COMPLETED`, tạo **yêu cầu chuyển cấu hình** (config promotion) cho đúng suất diễn nguồn của scenario. TWN trích các trường thuộc danh mục cho phép, lập diff với cấu hình hiện hành, kiểm tra drift so với `source_versions`, tạo approval request qua engine phê duyệt của MOD-01 (`subject_type = TWIN_CONFIG_PROMOTION`) và publish `twin.config.promotion_requested`. Module đích tự xác thực, giữ thay đổi chờ duyệt ở trạng thái `PENDING_APPROVAL` trong dữ liệu của mình, chỉ áp dụng sau `identity.approval.approved`, rồi báo kết quả về TWN (API-TWN-034). **TWN không ghi bất kỳ bảng vận hành nào** (BR-TWN-031) |
| Danh mục cho phép | `SALES_POLICY` (TTL giữ ghế, tối đa vé/đơn, số hold hoạt động/người, lịch sales phase) → MOD-02 EVT · `PRICING` (lịch giá, tham số quy tắc dynamic pricing) → MOD-07 PRC · `QUEUE_POLICY` (tốc độ admission, TTL admission token, loại chính sách truy cập) → MOD-05 WRM / MOD-16 FAE · `SEAT_STRATEGY` (chiến lược phân bổ, trọng số mục tiêu, cửa sổ gom) → MOD-15 GSO / MOD-06 SSA. Không chuyển được: tập khách/hành vi (giả định mô hình), thay đổi sơ đồ và sức chứa (làm ở MOD-03/MOD-04 theo WF04/WF21 — TWN chỉ đính kèm khuyến nghị), sự cố/hoàn tiền |
| Mục đích | Đặc tả 19.4 "Chuyển cấu hình được phê duyệt sang sự kiện thật" mà vẫn giữ cô lập dữ liệu (INV-012) và phê duyệt tập trung |
| Actor | Organizer (tạo, rút); Operator (chỉ `QUEUE_POLICY`, TWN-C6); người duyệt theo approval policy của MOD-01 (khác người tạo) |
| Điều kiện trước | Run `COMPLETED`, không `stale`, không `partial`; scenario có `source_performance_id`; suất diễn ở trạng thái cho phép theo BR-TWN-034; không drift (BR-TWN-032); không có yêu cầu mở cùng (suất diễn, danh mục) (BR-TWN-033); PERM-TWN-014 |
| Điều kiện sau | Mỗi danh mục một bản ghi `sim.config_promotions` `PENDING_APPROVAL` + một approval request; outbox `twin.config.promotion_requested`; audit log |
| Input | `runId` hoặc (`decisionAnalysisId`, `label`), `categories[]`, `reason` (bắt buộc), `effectiveFrom?`, header `Idempotency-Key` |
| Output | `promotions[]` {`promotionId`, `category`, `targetModule`, `status`, `approvalRequestId`, `changes[]` {`field`, `currentValue`, `proposedValue`}} |
| Business Rules | BR-TWN-031, BR-TWN-032, BR-TWN-033, BR-TWN-034, BR-TWN-006 |
| Main Flow | 1. Trên SCR-TWN-010 (hoặc SCR-TWN-005) nhấn "Yêu cầu áp dụng vào sự kiện thật" → 2. SCR-TWN-012 hiển thị diff theo danh mục → 3. Nhập lý do, gửi (API-TWN-029) → 4. Approver duyệt ở màn hình phê duyệt của MOD-01 → 5. Module đích áp dụng → `APPLIED` → 6. Người tạo nhận thông báo (MOD-14) |
| Alternative Flow | A1. Bị từ chối → `REJECTED` kèm lý do từ approval. A2. Người tạo rút yêu cầu khi `PENDING_APPROVAL` → `CANCELLED` (API-TWN-032). A3. Suất diễn chuyển `SALES_CLOSED`/`CANCELLED`/`POSTPONED` khi đang chờ → `EXPIRED` (EC-TWN-021) |
| Exception Flow | E1. Cấu hình thật đã đổi sau snapshot → 409 `TWN_PROMOTION_SOURCE_DRIFTED` (EC-TWN-016). E2. Danh mục/trường không cho phép → 422 `TWN_PROMOTION_FIELD_NOT_PROMOTABLE`. E3. Trạng thái suất diễn/sự kiện không cho phép → 409 `TWN_PROMOTION_TARGET_STATE_INVALID`. E4. Đã có yêu cầu mở → 409 `TWN_PROMOTION_ALREADY_PENDING`. E5. Không có khác biệt → 422 `TWN_PROMOTION_NO_CHANGES`. E6. Run không hợp lệ → 422 `TWN_PROMOTION_RUN_INVALID`. E7. Đã duyệt nhưng module đích từ chối áp dụng → `APPLY_FAILED` (EC-TWN-017) |
| Validation | [validations.md §10](validations.md#10-config-promotion) |
| Permissions | PERM-TWN-014, PERM-TWN-015 |
| Màn hình | SCR-TWN-012 |
| API | API-TWN-029, API-TWN-030, API-TWN-031, API-TWN-032, API-TWN-034 |
| Dependencies | MOD-01 ACC (engine phê duyệt), MOD-02 EVT, MOD-07 PRC, MOD-05 WRM, MOD-16 FAE, MOD-15 GSO, MOD-06 SSA (module đích), MOD-14 OPS (Notification Center) |
| Priority | Phase 5 (lõi) |
| Acceptance Criteria | AC-TWN-041, AC-TWN-042, AC-TWN-043, AC-TWN-044 |
| Implementation Status | ⬜ Not Started (Planned) |
