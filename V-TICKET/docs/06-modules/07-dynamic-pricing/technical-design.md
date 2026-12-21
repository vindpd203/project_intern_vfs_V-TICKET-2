# Technical Design — MOD-07 Dynamic Pricing Engine (PRC)

> **Đã chốt** = kế thừa ADR Accepted; **Đề xuất** = chưa có ADR/PoC. Chưa có code.

## 1. Problem

BKG cần giá đúng, tính phía server, ổn định trong suốt hold và bất biến sau khi đơn được tạo (INV-010); Organizer muốn giá theo khu/hàng/ghế, theo đợt mở bán và giá động theo chính sách có phê duyệt, có giới hạn tăng và khoảng cách thay đổi; Kế toán/Analyst cần lịch sử, so sánh, dự báo và mô phỏng; khách cần minh bạch; bộ đếm voucher/flash sale phải đúng tuyệt đối dưới tải đồng thời (mục tiêu nghiên cứu: 50.000 người dùng đồng thời — **target, chưa đạt**); tổ hợp ưu đãi phải tối ưu, tất định và có giới hạn thời gian.

## 2. Proposed solution

| Thành phần | Trách nhiệm | Trạng thái |
|---|---|---|
| `pricing-core` (hàm thuần) | `resolvePrice(table, rules, pricePointKey, seat)` (SEAT > ROW > ZONE > hạng, BR-PRC-031); `selectVariant(prices, eligibility)` (BR-PRC-033); `evaluatePolicy(policy, signals, now, current)` (pipeline A6, BR-PRC-044); `computeListPrice(table, rules, signals, now, current)` (bản đầu, giữ tương thích); `bestCombination(items, candidates, policy)`; `allocateOrderDiscount(items, amount)` | Đề xuất — thư viện thuần dùng chung với MOD-19 (vị trí: quyết định mở, liên quan ADR-009) |
| `PriceTableService` | Phiên bản, publish, duyệt, đóng băng | Đề xuất |
| `DynamicPricingJob` | Job 5 phút/performance, advisory lock | Đề xuất |
| `PriceLockService` | lock/attachOrderSnapshot/consume/release trong tx BKG | Đề xuất |
| `PricingPolicyService` | CRUD chính sách, gửi/rút duyệt qua engine MOD-01, ngừng; kích hoạt theo `effective_from` | Đề xuất |
| `PolicyEvaluationJob` | Thay `DynamicPricingJob` khi có chính sách: đánh giá theo điểm giá, ghi `price_adjustments` | Đề xuất |
| `ApprovalConsumer` | Consume `identity.approval.*` (API-PRC-037), chuyển trạng thái có điều kiện | Đề xuất |
| `SnapshotService` | Ghi/đọc ảnh chụp giá, gọi `FeeCalculator` của MOD-08, tính `quoteHash` | Đề xuất |
| `PricingAnalyticsService` | So sánh chính sách, chuyển đổi theo dải giá, dự báo (baseline nội bộ hoặc MOD-11), mô phỏng chỉ đọc | Đề xuất |
| `PromotionService` | **Deprecated (ADR-014)** — cấu hình khuyến mãi/voucher chuyển MOD-02 §2.7; PRC chỉ giữ `PromotionReadPort` đọc giới hạn và điều kiện | — |
| `OfferEngine` | Lọc ứng viên (đọc qua `PromotionReadPort`), gọi `bestCombination`, reserve `pricing_usage_counters` | Đề xuất |
| `RedemptionConsumer` | commit/release/reverse theo event | Đề xuất |
| Modular Monolith; PostgreSQL nguồn sự thật | | **Đã chốt** (ADR-001, ADR-002) |
| Outbox | | Đề xuất ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)) |

```mermaid
flowchart TB
    subgraph PRC["MOD-07 PRC"]
        CTRL["REST controllers"] --> PTS["PriceTableService"]
        CTRL --> PPS["PricingPolicyService"]
        CTRL --> AN["PricingAnalyticsService"]
        CTRL --> OE["OfferEngine"]
        JOB["PolicyEvaluationJob"] --> CORE["pricing-core (thuần)"]
        AN --> CORE
        AC2["ApprovalConsumer"] --> PPS
        SS["SnapshotService"] --> REPO
        PLS["PriceLockService"] --> REPO["Repository pg"]
        OE --> CORE
        OE --> REPO
        PTS --> REPO
        PPS --> REPO
        OE --> PRP["PromotionReadPort"]
        RC["RedemptionConsumer"] --> REPO
        JOB --> REPO
    end
    BKG["MOD-04 BKG (sở hữu tx)"] --> PLS
    BKG --> OE
    BKG --> SS
    SS --> FEE["MOD-08 FeeCalculator"]
    PPS --> APR["MOD-01 approval engine"]
    PRP --> EVT["MOD-02 promotions, vouchers"]
    REPO --> PG[("PostgreSQL")]
    JOB --> OB[("outbox_messages")]
    RC --> OB
```

## 3. Alternatives & trade-offs

| Vấn đề | Chọn (đề xuất) | Khác | Lý do |
|---|---|---|---|
| Khóa giá | Bảng `price_locks` trong tx hold | Lưu giá trên `seat_hold_items` (BKG) | Domain model giao `price_locks` cho PRC; giữ tham chiếu `price_history` để truy vết |
| Gọi PRC từ BKG | In-process cùng tx (D-PRC-02) | Saga/event | Cùng DB → nguyên tử, đơn giản; trade-off: coupling thời gian chạy, PRC lỗi chặn hold (chấp nhận vì bán sai giá tệ hơn) |
| Giá hiện hành | Dòng `price_history` mới nhất + cache tiến trình (invalidate bằng `pricing.price.changed`) | Cột `current_price` mutable | Giữ `price_tables` bất biến; append-only dễ kiểm toán |
| Bộ đếm voucher | UPDATE có điều kiện trên PostgreSQL | Redis DECR | Cùng tx với đơn, không lệch; Redis chờ PoC-01 (ADR-008). Hot row: chấp nhận, đo ở benchmark; nếu nghẽn → chia mã thành nhiều mã đơn (vốn không tranh chấp) hoặc shard counter |
| Tổ hợp ưu đãi | Liệt kê có giới hạn (≤ max_stack) + gán ITEM liệt kê (≤ 3⁶) | ILP (OR-Tools) | Kích thước nhỏ, cần ≤ 50 ms trong tx; OR-Tools dùng để **đối chiếu offline** (mindmap gốc (đánh số cũ): Python + OR-Tools) |
| Định giá theo nhu cầu | Công thức tuyến tính bị chặn + EWMA | Mô hình ML (MOD-11) | Giải thích được, kiểm soát được; ML là Phase 5 (D-PRC-04) |
| Cấu hình giá động | Strategy pattern + rule engine khai báo trong `pricing_policies.strategies` (jsonb, validate Zod) | Rule rời trong `price_rules` | Một đơn vị phê duyệt, một phiên bản; dễ so sánh/mô phỏng; trade-off: jsonb cần validate chặt ở ranh giới |
| Phê duyệt | Engine dùng chung MOD-01 | Hàng chờ riêng của PRC | Spec v2 Approval Workflow dùng chung; tránh trùng chức năng |
| Bộ đếm khuyến mãi | `pricing_usage_counters` do PRC sở hữu | Cột đếm trên bảng EVT | Module chỉ ghi bảng mình sở hữu (domain-model §2); giới hạn vẫn đọc từ EVT trong cùng tx |
| Giá theo ghế | Lưu điều chỉnh thưa (chỉ ghế khác giá khu/hàng), ≤ 5.000 / phiên bản | Ma trận giá đầy đủ 50.000 ghế | Dữ liệu nhỏ, phân giải O(1) bằng map theo `seatId` → rowId → zoneId |
| Dự báo | Baseline EWMA nội bộ, MOD-11 tùy chọn | Bắt buộc mô hình ML | Phase 4 không phụ thuộc Phase 5 |

## 4. Data flow chính

1. **Giá hiện hành:** `price_history` mới nhất theo `(performance, price_point_key)` → cache → `resolvePrice` cho khu/hàng/ghế → API-PRC-008 / WebSocket `price.changed`.
2. **Hold:** BKG tx → `lockPrices` so phiên bản theo `pricePointKey`, chọn biến thể theo eligibility, đợt → INSERT locks.
3. **Đơn:** BKG tx → `applyOffers` → lọc ứng viên qua `PromotionReadPort` → `bestCombination` → reserve `pricing_usage_counters` (promotion → voucher → early bird) → INSERT redemptions → `FeeCalculator` → so `quoteHash` → `attachOrderSnapshot` → trả breakdown.
4. **Thanh toán:** outbox `booking.order.paid` → consumer → COMMITTED → `pricing.voucher.redeemed`.
5. **Chính sách:** submit → approval request MOD-01 → `identity.approval.approved` → `APPROVED` → job kích hoạt `ACTIVE` → `PolicyEvaluationJob` → `price_adjustments` + `price_history` → `pricing.price.changed`.
6. **Phân tích:** đọc `price_history`, `price_adjustments`, số liệu bán tổng hợp; không ghi bảng vận hành (BR-PRC-043).

## 5. Concurrency & transaction

| Điểm | Cơ chế |
|---|---|
| Hold & lock | Cùng tx; unique `price_locks(seat_hold_item_id, unit_index)` |
| Voucher/early bird/ngân sách | UPDATE có điều kiện trên `pricing_usage_counters`; thứ tự khóa promotion → voucher → early bird; tx ngắn |
| Giới hạn mỗi user | Đếm sau khi đã khóa dòng promotion (đã tuần tự hóa theo promotion) |
| Retry tạo đơn | Idempotency-Key của BKG + unique `(order_id, promotion_id)` |
| Job giá động | `pg_try_advisory_xact_lock(hash(performance_id))` |
| Sửa bảng giá/chính sách | Optimistic lock `version` (`If-Match`) |
| Kết quả phê duyệt | UPDATE `pricing_policies` WHERE `status = 'PENDING_APPROVAL' AND approval_request_id = $id` |
| Ảnh chụp giá | Ghi một lần khi tạo đơn; trigger chặn ghi đè `snapshot` khác NULL |

Chiến lược chung: [concurrency-strategy.md](../../08-system-design/concurrency-strategy.md), [consistency-strategy.md](../../08-system-design/consistency-strategy.md).

## 6. Caching

| Dữ liệu | Cache | Invalidate |
|---|---|---|
| Giá hiện hành theo performance | Map tiến trình, TTL 5 s | `pricing.price.changed` |
| Promotion ACTIVE theo event | Map tiến trình, TTL 10 s | `catalog.promotion.*` |
| Chính sách `ACTIVE` theo suất | Map tiến trình, TTL 30 s | `pricing.policy.activated`/`retired` (nội bộ) |
| Kết quả phân tích/dự báo | Không cache phía server ở Phase 4 | — |
| Bộ đếm | **Không cache** — luôn đọc/ghi DB trong tx | — |

Redis không dùng cho tới khi ADR-008 chốt ([caching-strategy.md](../../08-system-design/caching-strategy.md)).

## 7. Error handling

RFC 9457, mã `PRC_*`. `PRC_PRICE_CHANGED` là lỗi nghiệp vụ có payload giá mới (client hiển thị dialog). Lỗi trong tx BKG → ném lỗi miền, BKG rollback. Consumer: idempotent, retry có backoff, dead-letter sau 10 lần + cảnh báo.

## 8. Security

| Mối đe dọa | Biện pháp |
|---|---|
| Sửa giá phía client | BR-PRC-001; schema không nhận giá |
| Dò mã voucher | Mã CSPRNG ≥ 8 ký tự ngẫu nhiên, rate limit 10/phút/user, audit lần thất bại |
| Lạm dụng nội bộ (tạo khuyến mãi 100%) | Trần 50% tổng giảm (PRC tính), ngưỡng duyệt do MOD-02, người duyệt ≠ người tạo |
| Chính sách đẩy giá quá cao | Giới hạn tăng tích lũy ≤ mức nền tảng, bước ≤ 1.000 bp, khoảng cách ≥ 900 s, duyệt hai bước khi vượt ngưỡng, đóng băng khẩn cấp |
| Lộ dữ liệu đơn qua phân tích | Analyst chỉ dữ liệu tổng hợp; ảnh chụp từng đơn cần PERM-PRC-030 + audit |
| Định giá phân biệt | BR-PRC-009, test kiến trúc |

## 9. Performance (mục tiêu nghiên cứu, chưa đo)

| Hạng mục | Target |
|---|---|
| `lockPrices` (≤ 6 item) thêm vào tx hold | ≤ 5 ms p95 |
| `applyOffers` (≤ 12 ứng viên) | ≤ 50 ms p99 tìm kiếm |
| Job tính lại 1 performance 20 tier | ≤ 1 s |
| Phân giải giá 50.000 ghế (5.000 điều chỉnh ghế) | ≤ 200 ms (B-PRC-6) |
| Đánh giá chính sách 1 suất 20 hạng × 10 khu, 6 strategy | ≤ 2 s (B-PRC-7) |

Phương pháp: [benchmark-plan.md](benchmark-plan.md).

## 10. Observability

Metrics: `prc_price_changes_total{reason}`, `prc_price_changed_conflicts_total` (409 khi hold), `prc_lock_latency_ms`, `prc_offer_search_ms`, `prc_offer_fallback_total`, `prc_voucher_reserve_rejected_total{reason}`, `prc_promotion_budget_used_ratio`, `prc_job_lag_seconds`, `prc_policy_adjustments_total{outcome}`, `prc_policy_eval_ms`, `prc_quote_stale_total`, `prc_snapshot_write_ms`, `prc_forecast_fallback_total`. Cảnh báo: fallback > 1%/5 phút, job trễ > 15 phút, đổi giá > 10 lần/giờ/tier.

## 11. Patterns & SOLID

| Pattern / nguyên tắc | Áp dụng |
|---|---|
| Pipeline / Chain of Responsibility | Các bước giá theo BR-PRC-044 (A6): nhân hệ số strategy theo thứ tự cố định → giới hạn tăng tích lũy → floor/ceiling → bước → làm tròn → kẹp lại → khoảng cách |
| Strategy | `PricingStrategy` theo loại (SALES_VELOCITY, TIME_TO_EVENT, OCCUPANCY, REMAINING_SEATS, ZONE_DEMAND, SLOW_ZONE_DISCOUNT); `PriceRule` theo `rule_type`; `BenefitCalculator` theo `benefit_type` |
| Specification | Điều kiện tư cách promotion (thời gian, tier, hạng, số vé) |
| Facade | `PricingService` cho BKG |
| Transactional Outbox | Event giá/redemption |
| SRP / DIP | `pricing-core` thuần không phụ thuộc pg; BKG phụ thuộc `PricingPort` |
| OCP | Thêm strategy = thêm `PricingStrategy` + schema validate; thêm loại khuyến mãi = thêm `BenefitCalculator` + Specification |
| Ports & Adapters | `PromotionReadPort` (MOD-02), `FeeCalculator` (MOD-08), `ApprovalPort` (MOD-01), `ForecastPort` (MOD-11) |
