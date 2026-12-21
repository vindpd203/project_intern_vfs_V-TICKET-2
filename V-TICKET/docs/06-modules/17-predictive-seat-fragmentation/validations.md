# Validations — MOD-17 FRG

> Frontend dùng Zod (cùng schema chia sẻ với backend khi có thể); backend Express validate lại toàn bộ (không tin client). Thông báo lỗi tiếng Việt; `code` theo [api-specification.md](api-specification.md#3-mã-lỗi).

## 1. Request fields

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `performanceId` (path) | UUID | Có | — | — | Tồn tại, trong scope | "Không tìm thấy suất diễn" / "Bạn không có quyền với suất diễn này" |
| `snapshotId` (path) | UUID | Có | — | — | Tồn tại, performance trong scope | "Không tìm thấy snapshot" |
| `heldAsTaken` (API-FRG-001/008) | boolean | Không | — | — | Chỉ Analyst/Operator được gửi | "Bạn không được ghi đè cấu hình này" |
| `type` (API-FRG-005) | enum | Không | — | — | `ORPHAN`,`ALL` | "Loại không hợp lệ" |
| `minLength`/`maxLength` | int | Không | 1 | 500 | `minLength ≤ maxLength` | "Khoảng độ dài không hợp lệ" |
| `limit` | int | Không | 1 | 200 | — | "limit phải từ 1 đến 200" |
| `candidateSeatIds` | UUID[] | Có | 1 | `order.max_tickets` (6) | Không trùng; cùng performance; `AVAILABLE` | "Chọn từ 1 đến 6 ghế trống của cùng suất diễn" |
| `granularity` | enum | Không | — | — | `SEAT`,`SECTION` | "Mức hiển thị không hợp lệ" |
| `decision` | enum | Có | — | — | `ACCEPT`,`DISMISS` | "Quyết định không hợp lệ" |
| `reason` | string | Khi DISMISS | 5 | 500 | Trim, không chỉ khoảng trắng | "Vui lòng nhập lý do (5–500 ký tự)" |
| `version` | int | Có (decision, policy) | 1 | — | Khớp version hiện tại | "Dữ liệu đã thay đổi, vui lòng tải lại" |
| `format` | enum | Có (export) | — | — | `csv` | "Định dạng không hỗ trợ" |
| `zoneType` (API-FRG-015, 022) | enum | Không | — | — | `SECTION`, `TIER` | "Loại khu vực không hợp lệ" |
| `level` (API-FRG-015) | enum | Không | — | — | `LOW`, `MEDIUM`, `HIGH` | "Mức không hợp lệ" |
| `split` (API-FRG-016) | boolean | Không | — | — | — | "Giá trị phải là đúng/sai" |
| `minSeverity` (API-FRG-016) | decimal | Không | 0 | 1 | — | "Mức chia nhỏ phải trong [0, 1]" |
| `metric` (API-FRG-009) | enum | Không | — | — | `RISK`, `ORPHAN`, `ZONE_INDEX` | "Lớp bản đồ nhiệt không hợp lệ" |
| `options` (API-FRG-018) | array | Có | 2 | 10 | Mỗi phần tử `{optionId (1–20 ký tự, duy nhất), seatIds}`; mọi phương án cùng số ghế; ghế trong một phương án không trùng, `AVAILABLE`, cùng performance | "Cần 2–10 phương án có cùng số ghế" |
| `options[].seatIds` | UUID[] | Có | 1 | `order.max_tickets` (6) | Như `candidateSeatIds` | "Mỗi phương án gồm 1–6 ghế trống của cùng suất diễn" |
| `targetGroupSize` (API-FRG-018) | int | Không | 2 | `order.max_tickets` | Mặc định = số ghế của phương án | "Cỡ nhóm phải từ 2 đến 6" |
| `scope` (API-FRG-019) | enum | Không | — | — | `SECTION`, `TIER` | "Phạm vi tìm kiếm không hợp lệ" |
| `maxAlternatives` (API-FRG-019) | int | Không | 1 | 10 | — | "Số phương án thay thế từ 1 đến 10" |
| `status` (API-FRG-020) | enum[] | Không | — | — | `OPEN`, `ACKNOWLEDGED`, `RESOLVED`, `EXPIRED` | "Trạng thái cảnh báo không hợp lệ" |
| `note` (API-FRG-021) | string | Không | 0 | 500 | Trim | "Ghi chú tối đa 500 ký tự" |
| `baseSnapshotId`, `targetSnapshotId` (API-FRG-022) | UUID | Có (trừ khi có `contextRef`) | — | — | Khác nhau; cùng performance, cùng schema; trong scope | "Hai lần phân tích phải khác nhau và cùng suất diễn" |
| `contextRef` (API-FRG-022) | UUID | Không | — | — | Có cặp `PRE_CHANGE`/`POST_CHANGE` hoặc `POST_CHANGE` | "Không tìm thấy lần phân tích cho lô/phương án này" |

## 2. Policy settings (API-FRG-013)

| Khóa | Type | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|
| `k_min` | int | 2 | 4 | — | "k_min phải từ 2 đến 4" |
| `held_as_taken`, `split_by_tier` | boolean | — | — | — | "Giá trị phải là đúng/sai" |
| `snapshot_interval_seconds` | int | 60 | 3600 | — | "Chu kỳ phải từ 60 đến 3600 giây" |
| `run_timeout_seconds` | int | 30 | 900 | — | "Timeout phải từ 30 đến 900 giây" |
| `min_sample_orders` | int | 20 | 100000 | — | "Cỡ mẫu tối thiểu từ 20" |
| `prior_distribution` | map k→number | — | — | k = 1..`order.max_tickets`, mỗi giá trị ≥ 0, tổng = 1 ± 1e-6 | "Tổng tỷ lệ phải bằng 100%" |
| `default_demand_factor` | decimal | 0 | 1 | — | "Hệ số cầu phải trong [0, 1]" |
| `risk_threshold_medium`, `risk_threshold_high` | decimal | 0 | 1 | `medium < high` | "Ngưỡng trung bình phải nhỏ hơn ngưỡng cao" |
| `discount_window_hours` | int | 1 | 720 | — | "Cửa sổ giảm giá từ 1 đến 720 giờ" |
| `max_suggested_discount_pct` | int | 1 | 90 | — | "Mức giảm gợi ý từ 1% đến 90%" |
| `recommendation_ttl_seconds` | int | 300 | 86400 | — | "TTL đề xuất từ 5 phút đến 24 giờ" |
| `dismiss_cooldown_seconds` | int | 0 | 86400 | — | — |
| `retention_days` | int | 7 | 365 | — | "Thời gian lưu từ 7 đến 365 ngày" |
| `alert_zone_index_threshold` | decimal | 0 | 1 | > `risk_threshold_medium` | "Ngưỡng chỉ số khu vực phải trong (ngưỡng trung bình, 1]" |
| `alert_consecutive_snapshots` | int | 1 | 10 | — | "Số lần liên tiếp từ 1 đến 10" |
| `alert_min_free_seats` | int | 1 | 10000 | — | "Số ghế trống tối thiểu từ 1" |
| `alert_resolve_margin` | decimal | 0 | 0.5 | < `risk_threshold_high` | "Biên trễ phải từ 0 đến 0,5" |
| `tiebreak_group_size` | enum | — | — | `SAME_AS_REQUEST`, `MOST_FREQUENT` | "Cách chọn cỡ nhóm không hợp lệ" |
| `alternative_scope` | enum | — | — | `SECTION`, `TIER` | "Phạm vi không hợp lệ" |
| `max_alternatives` | int | 1 | 10 | — | "Số phương án thay thế từ 1 đến 10" |
| Khóa không xác định | — | — | — | Từ chối | "Khóa cấu hình không được hỗ trợ: {key}" |

## 3. Phân tầng

| Tầng | Kiểm tra |
|---|---|
| Frontend | Kiểu, khoảng, tổng prior = 100%, chặn chọn ghế không trống/quá 6 trên SCR-FRG-005, các phương án so sánh cùng số ghế (2–10), lý do khi bỏ qua, ghi chú xác nhận cảnh báo ≤ 500 ký tự |
| Backend (DTO) | Toàn bộ bảng trên; scope theo role assignment; rate limit |
| Business (domain) | Trạng thái performance (BR-FRG-012); throttling (BR-FRG-013); ứng viên `AVAILABLE` theo trạng thái đọc được; đề xuất còn hạn/chưa quyết định; Operator chỉ quyết định loại ALLOCATION_*; cảnh báo còn `OPEN` khi xác nhận; hai snapshot so sánh cùng performance/schema (BR-FRG-028); phương án thay thế cùng tier, giá ≤ gốc (BR-FRG-027); assert thư viện 0 ≤ E(L) ≤ L, Σp = 1, `servableGroups` không tăng theo k |
| Database | CHECK enum `status`/`trigger`/`type`; unique partial index 1 job/performance và 1 `COMPLETED`/performance; CHECK `decided_by` khi đã quyết định; `expected_recoverable_revenue_vnd ≥ 0`; CHECK `context_type`/`context_ref` với trigger `PRE_CHANGE`/`POST_CHANGE`; `ux_frg_alert_open` (1 cảnh báo mở/khu vực); CHECK `acknowledged_by` khi `ACKNOWLEDGED`; DB role `frg_app` chỉ SELECT trên bảng BKG |
