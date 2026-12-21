# Technical Design — MOD-18 REC

> **[Đã chốt]** = theo ADR Accepted (ADR-001 Modular Monolith, ADR-002 PostgreSQL, ADR-006 Canvas 2D). **[Đề xuất]** = cần ADR/PoC.

## 1. Problem

Trả Top-K phương án ghế có giải thích trung thực trong ngân sách thời gian ngắn (mục tiêu p95 ≤ 300 ms trên 50.000 ghế — mục tiêu nghiên cứu, chưa đo), giữ kết quả đúng khi tồn kho thay đổi liên tục lúc mở bán, mà không trở thành điểm lỗi của luồng bán vé và không có công thức điểm thứ hai khác SSA.

## 2. Proposed solution

| Thành phần | Trách nhiệm | Trạng thái |
|---|---|---|
| `recommendation` core (thư viện allocation, TypeScript thuần) | `normalizeWeights`, `topK`, `diversify`, `decompose`, `roundLargestRemainder`, `explain` (template), `explainCriteria` (đại lượng thực), `pickAlternativeNote`, `explainNoResult` (phễu ràng buộc), `rescore`, `whatIf` (4 kịch bản), `compare` (+ ưu/nhược điểm), `applySeatDelta` | [Đề xuất] ADR-009; vị trí thư viện là quyết định mở |
| Phụ thuộc SSA | `generateCandidates(perfState, quantity, allowSplit)`, `scoreCriteria(option) → Float32Array(6)`, `greedy(...)`, `SCORING_VERSION` | Do MOD-06 sở hữu |
| `RecommendationModule` (Express) | Controller API-REC-*, `ProfileService`, `PresetService` (gửi duyệt qua `ApprovalPort` của MOD-01, `ApprovalEventConsumer`), `SessionService`, `WhatIfService`, `SeatEventConsumer`, `RecommendationGateway` (WS), `LogWriter` | [Đề xuất] |
| `CandidateCache` per performance | Vector tiêu chí mọi cửa sổ theo (quantity, allowSplit), chỉ mục seat → option | [Đề xuất], in-process |
| Lưu trữ | `recommendation_profiles`, `recommendation_logs` (partition tháng), `recommendation_settings` (đề xuất) | [Đã chốt] PostgreSQL; schema [Đề xuất] |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Quyết định |
|---|---|---|---|
| A. Tái dùng SSA + Top-K heap + cache tiêu chí dùng chung, điểm theo phiên (chọn) | Một công thức; chi phí theo phiên chỉ là tích vô hướng | Bộ nhớ cache ~ N × 6 × số quantity | [Đề xuất] chọn |
| B. REC có mô hình điểm riêng (ML ranking) | Cá nhân hóa sâu | Giải thích khó trung thực, mâu thuẫn SSA | Loại ở Phase 3; xem xét với AIM (Phase 5) khi có dữ liệu |
| C. Giải thích bằng LLM sinh văn bản | Văn phong tự nhiên | Có thể "bịa" số, khó kiểm chứng, chi phí | Loại — template đảm bảo trung thực (BR-REC-007) |
| D. Tính lại toàn bộ mỗi sự kiện ghế | Đơn giản | O(sessions × N) mỗi sự kiện, không chịu được tải mở bán | Chỉ dùng làm oracle trong test |
| E. Đẩy toàn bộ Top-K mới mỗi lần thay đổi | Client đơn giản | Payload lớn | Chỉ đẩy diff + `resultVersion` |
| F. What-if tính trước cho mọi kịch bản khi tạo phiên | Phản hồi tức thì | Tốn CPU cho kịch bản khách không dùng, nhất là `OTHER_PERFORMANCE` | Loại — tính theo yêu cầu, dùng lại cache ứng viên (spec v2 §18.3) |
| G. What-if suất khác trả cả `seatIds` | Chọn nhanh | Tạo đường vòng qua phòng chờ của suất khác | Loại — chỉ tóm tắt (BR-REC-032) |
| H. Tính lại theo ưu tiên mới bằng phiên mới | Đơn giản | Mất phương án đang so sánh, mất `resultVersion` liên tục | Loại — tính lại trong cùng phiên (BR-REC-029) |

## 4. Data flow

Request → guard (auth, rate limit, admission, kill switch) → `SessionService.create` → `CandidateCache.get(perf, q, split)` (lần đầu: SSA sinh + chấm tiêu chí) → lọc cứng → `topK(score = w·c)` trong deadline → `diversify` → `decompose` → lưu phiên cache → INSERT log (ngoài đường găng, fire-and-forget có metric) → response.
Tính lại: request → guard → `SessionService.rescore` (áp delta chờ, `topK` với w mới, giữ ghim) → diff thứ hạng → log `RESCORED`.
What-if: request → guard → `WhatIfService` → (cùng suất) `topK` trên cache với ràng buộc nới theo kịch bản → so baseline → `explain` → thêm option `WHAT_IF` vào phiên; (suất khác) `CandidateCache.get(otherPerf, q, split)` trong deadline → Top-1 → tóm tắt.
Không có kết quả: `explainNoResult` chạy lại phễu trên cùng cache, đếm ứng viên sau từng bước.
Sự kiện ghế → `SeatEventConsumer` (idempotent theo `changes[].version` — schema BKG) → `CandidateCache.applySeatDelta` → seat-index → phiên bị ảnh hưởng → debounce → diff → WS.

## 5. Concurrency & consistency

- Cache là **bản sao đọc** của tồn kho; nhất quán cuối (eventual). BKG là nguồn sự thật — giữ ghế luôn kiểm tra lại (INV-001).
- Một performance được xử lý bởi một consumer tuần tự (partition theo `performanceId`) → không race khi cập nhật cache.
- Hồ sơ/preset/setting: optimistic lock `version`.

## 6. Caching

| Cache | Invalidate | Ghi chú |
|---|---|---|
| Tiêu chí tĩnh (distance, viewingAngle, accessibility) | `venue.seat_map_version.published` | Không đổi trong suốt đợt bán |
| Price | `pricing.price.changed` | Tính lại c_price cho option bị ảnh hưởng |
| Fragmentation, tính hợp lệ | `seat.status_changed` | Chỉ segment bị ảnh hưởng |
| Preset ACTIVE | `recommendation.preset.activated` | — |
| Cache ứng viên suất khác (What-if) | Như cache chính của suất đó | Chỉ dựng khi có yêu cầu `OTHER_PERFORMANCE`; LRU theo performance |

Redis chưa dùng (ADR-008 chờ PoC-01). Khi chạy nhiều instance, cần sticky session theo `recommendationId` hoặc chuyển cache phiên sang Redis — quyết định mở OD-REC-03.

## 7. Error handling

problem+json `REC_*`; lỗi phụ trợ (log, FRG) không làm hỏng response; deadline → `degraded`; consumer lỗi → đánh dấu phiên stale, tính lại khi đọc.

## 8. Security & privacy

Phiên chỉ truy cập bởi chủ (user id hoặc cookie Guest), trả 404 cho người khác; hồ sơ là PII, nhu cầu tiếp cận cần consent; log cho Analyst dùng `subject_ref` HMAC + ngưỡng 50; template whitelist chống rò dữ liệu khách khác; audit preset/setting ([audit-logging.md](../../15-security/audit-logging.md)).

## 9. Performance, scalability, observability

| Hạng mục | Thiết kế |
|---|---|
| Mục tiêu (nghiên cứu) | Top-K p95 ≤ 300 ms; cập nhật tới client ≤ 1 s; xem [benchmark-plan.md](benchmark-plan.md) |
| Scalability | Cache tiêu chí chia sẻ giữa mọi phiên của performance; chi phí/phiên O(M) tích vô hướng hoặc nhỏ hơn với cắt tỉa |
| Metrics | `rec_rescore_duration_seconds`, `rec_whatif_duration_seconds{scenario}`, `rec_no_result_total{reason}`, `rec_topk_duration_seconds`, `rec_degraded_total`, `rec_active_sessions{performance}`, `rec_update_lag_seconds`, `rec_ws_push_total`, `rec_hold_conflict_after_select_total`, `rec_log_write_failures_total` |
| Tracing | Span `rec.topk` (candidateCount, pruned, k), `rec.update` |

## 10. Patterns & SOLID

| Pattern | Áp dụng |
|---|---|
| Functional core / imperative shell | Core thuần, Express chỉ I/O |
| Strategy | `ExplanationTemplateSet` (vi-VN), `DiversityPolicy` |
| Observer | Consumer sự kiện ghế → phiên |
| Template Method | Sinh giải thích: chọn điểm mạnh → đánh đổi → so sánh → disclaimer |
| Ports & Adapters | `SeatInventoryReadPort`, `PriceReadPort`, `AdmissionVerifyPort`, `ScoringPort` (SSA) |
| SRP / DIP / OCP | Tách profile/preset/session/log; phụ thuộc interface SSA; thêm template không sửa core |

## 11. Quyết định mở

| ID | Câu hỏi | Đề xuất |
|---|---|---|
| OD-REC-01 | Cổng FRG không sẵn sàng | Theo BR-SSA-032, giữ điểm cục bộ từ SSA, hiển thị ảnh hưởng thực theo Δ và ghi `fragmentationSource=LOCAL`. Không đổi trọng số |
| OD-REC-02 | Bổ sung bảng `recommendation_settings` vào domain model | Bổ sung (thay vì nhét vào `event_policies` của EVT) |
| OD-REC-03 | Cache phiên in-process hay Redis khi nhiều instance | Phụ thuộc ADR-008 / PoC-01 |
| OD-REC-04 | Guest có được dùng REC trước đăng nhập không | Đề xuất có (preset mặc định, rate limit chặt); cần Product Owner xác nhận |
| OD-REC-05 | Sự kiện xóa tài khoản của ACC chưa có trong danh mục canonical | **Đã xử lý:** MOD-01 phát `identity.user.deleted` (danh mục sự kiện spec v2); REC tiêu thụ để xóa `recommendation_profiles` ([dependencies](dependencies.md)) |
| OD-REC-06 | Chính sách hiển thị điểm 0–100 có gây hiểu nhầm "chất lượng tuyệt đối" | Kiểm tra bằng usability test; có thể chỉ hiển thị thứ hạng + thanh đóng góp |
| OD-REC-07 | Giải thích góc nhìn cần độ lệch góc trung bình (độ) và số ghế che khuất của phương án; SSA hiện chỉ trả `distanceMeters`, `orphanDelta`, `isSplit` trong output, còn θ_s và hệ số tầm nhìn hạn chế chỉ dùng nội bộ | Đề nghị MOD-06 trả kèm `viewAngleDeg`, `obstructedSeatCount` trong `scoreBlock`; đến khi có, dòng góc nhìn hiển thị "Không áp dụng" |
| OD-REC-08 | Ngưỡng `alternativeNote` cho phép phương án vượt ngân sách (mặc định = `rec.whatif_budget_step_vnd`) có gây cảm giác "upsell" | Giữ, nhưng luôn ghi số tiền vượt; kiểm chứng bằng usability test; có thể cấu hình 0 để tắt |
| OD-REC-09 | Chi phí What-if `OTHER_PERFORMANCE` khi nhiều suất chưa có cache ứng viên lúc cao điểm | Giới hạn 5 suất, deadline riêng, `NOT_EVALUATED`; Operator có thể tắt What-if bằng chế độ `DEGRADED_ONLY` |

## 12. Đồng bộ đặc tả v2 (ADR-014)

| Chủ đề | Thay đổi |
|---|---|
| Số module / phase | MOD-18 (cũ MOD-15), Phase 3 — Tối ưu chỗ ngồi |
| Trạng thái ghế | Chỉ `AVAILABLE` được gợi ý; 7 trạng thái còn lại bị loại; che khuất tầm nhìn là thuộc tính |
| Phê duyệt preset | Qua engine phê duyệt MOD-01; REC giữ `PENDING_ACTIVATION` |
| Thông báo | Qua Notification Center MOD-14 (REC không gửi trực tiếp) |
| Audit | `audit_logs` của shared kernel qua `AuditService` (preset, setting, truy vấn nhật ký giải thích) |
| Portal | Customer Portal, Operations Center `/ops/analytics/...`, Organizer Portal `/organizer/...`, Admin Portal |
| Chức năng mới | FEAT-REC-009 (không tìm được ghế), FEAT-REC-010 (tính lại), FEAT-REC-011 (What-if); mở rộng FEAT-REC-005/006/007 |
