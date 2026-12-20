# Technical Design — MOD-10 Resale Marketplace (RSL)

> Ký hiệu: **[Đã chốt]** = theo ADR Accepted / mindmap gốc; **[Đề xuất]** = chưa chốt, cần review/ADR.

## 1. Problem

Hoán đổi quyền sở hữu vé giữa hai khách hàng liên quan **ba** module sở hữu dữ liệu khác nhau (RSL listing/giao dịch, PAY tiền, TKT vé) và một bước bất đồng bộ (thanh toán mô phỏng). Yêu cầu: không mất tiền, không mất vé, không có hai vé hợp lệ cho một ghế (INV-002), một chủ sở hữu (INV-007), sổ cái cân bằng (INV-003), chịu được crash giữa chừng.

## 2. Proposed solution

| Thành phần | Thiết kế | Trạng thái |
|---|---|---|
| Kiến trúc | Module `resale` trong NestJS modular monolith; gọi TKT/PAY qua service interface in-process | [Đã chốt] ADR-001 |
| Điều phối | **Saga orchestration** trong RSL (`ResaleSagaOrchestrator`), trạng thái lưu ở `resale_transactions.saga_step` | [Đề xuất] |
| Hoán đổi vé | Một DB transaction **bên trong TKT** (`reissueForResale`): void → insert → ownership → outbox | [Đề xuất] |
| Idempotency | Key theo bước `rsl:{txId}:{step}`; TKT/PAY lưu và trả kết quả cũ | [Đề xuất] (PoC-02 áp dụng) |
| Event | Transactional Outbox + inbox dedupe ở consumer | [Đề xuất] ADR-007 |
| Thanh toán | PAY mô phỏng | [Đề xuất] ADR-013 |
| Job | Reservation expiry (15 s), cutoff (60 s), saga resume (30 s), payout (5 phút), speculation scan (15 phút), risk case apply (theo lô) qua job runner MOD-14 | [Đề xuất] |
| Chính sách chuyển nhượng | `TransferPolicyService` (hàm thuần trên dữ liệu vé + chính sách) do RSL sở hữu, MOD-09 gọi in-process cho chuyển nhượng/tặng | [Đề xuất] (đặc tả v2 mục 10.4) |
| Phê duyệt | Engine phê duyệt chung MOD-01 cho hoàn tiền tranh chấp | [Đã chốt] spec-v2-mapping §4, ADR-014 |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| A. Một DB transaction lớn cho mọi bước (RSL + PAY + TKT) | Đơn giản, nguyên tử | Không bao được bước thanh toán bất đồng bộ; giữ khóa lâu; vi phạm ranh giới module | Loại |
| B. Choreography (mỗi module tự phản ứng event) | Lỏng ghép | Khó thấy trạng thái tổng, khó bù trừ, khó cho Operator can thiệp | Loại cho luồng tiền |
| C. **Orchestration saga trong RSL** | Trạng thái tập trung, retry/bù trừ rõ ràng, phù hợp Operations Center | RSL phụ thuộc interface TKT/PAY | **Chọn** |
| D. Chuyển nhượng QR cũ (không phát hành vé mới) | Ít bước | Người bán còn ảnh QR → dùng hai lần | Loại (vi phạm mục tiêu chống gian lận) |

Trade-off chính: giải ngân trễ (sau suất diễn + 48 h) bảo vệ người mua nhưng làm người bán chờ tiền — chấp nhận vì là mô phỏng, ghi OD-RSL-3.

## 4. Data flow

```mermaid
flowchart LR
    U["Buyer"] -->|"purchase"| R1["RSL: RESERVE"]
    R1 -->|"createPayment"| P1["PAY"]
    P1 -->|"payment.payment.succeeded"| R2["RSL: CAPTURE_ESCROW"]
    R2 -->|"LedgerService.post"| P2["PAY ledger"]
    R2 --> R3["RSL: SWAP"]
    R3 -->|"reissueForResale"| T["TKT (1 transaction)"]
    T --> R4["RSL: MARK_SOLD + outbox"]
    R4 -.->|"payout job"| R5["RSL: SETTLE"]
    R5 -->|"LedgerService.post"| P2
```

## 5. Concurrency

| Điểm tranh chấp | Cơ chế |
|---|---|
| Nhiều buyer một listing | `UPDATE resale_listings SET status='RESERVED' … WHERE id=$1 AND status='ACTIVE' RETURNING *` — 0 dòng = thua; partial unique trên giao dịch không kết thúc làm lưới an toàn |
| Seller hủy vs buyer reserve | Cùng UPDATE có điều kiện trên `status`; chỉ một thắng |
| Tạo listing vs check-in/chuyển nhượng vé | TKT UPDATE có điều kiện `status='ISSUED'`; partial unique `resale_listings(ticket_id)` |
| Hai worker cùng xử lý một saga | `SELECT … FOR UPDATE SKIP LOCKED` khi lấy việc + `version` |
| Operator thao tác đồng thời | `If-Match` + `version` |

Không cần Redis lock: tranh chấp ở mức một dòng listing, PostgreSQL xử lý đủ (nhất quán với ADR-002; ADR-012 cho ghế). Kiểm chứng bằng TC-RSL-020, TC-RSL-050.

## 6. Transaction & consistency

- Mỗi bước saga = một local transaction ở module sở hữu + một local transaction RSL cập nhật `saga_step` (idempotent).
- Thứ tự an toàn: luôn ghi **kết quả bước** trước khi chuyển `saga_step`; nếu crash giữa hai transaction, chạy lại bước nhận kết quả cũ nhờ key (TC-RSL-045).
- Quy tắc bù trừ: trước SWAP → hoàn escrow (entry đảo); từ SWAP → chỉ tiến (BR-RSL-016).
- Thời gian đọc: mọi truy vấn hiển thị/ghi đều kiểm `expires_at > now()` và `reserved_until > now()` → job trễ không gây bán sai.

## 7. Bút toán sổ cái (PAY thực hiện, RSL yêu cầu)

| Bước | Nợ | Có | Số tiền |
|---|---|---|---|
| Capture | `PAYMENT_CLEARING` (hoặc ví buyer nếu trả bằng ví) | `RESALE_ESCROW` | P |
| Settle | `RESALE_ESCROW` | Ví seller / `PLATFORM_FEE_REVENUE` | P_net = (P_net − F) + F |
| Refund (bù trừ/tranh chấp/hủy) | `RESALE_ESCROW` | Ví buyer / `PAYMENT_CLEARING` | R |

Ví dụ P = 1.100.000, 500 bps: F = 55.000, payout = 1.045.000. Tất cả BIGINT, `floor` cho phí.

## 8. Caching

Baseline không cache. Tìm kiếm dùng index composite; dữ liệu tọa độ ghế từ seat map version `PUBLISHED` (bất biến) có thể cache phía client theo `seatMapVersionId`. Redis chỉ cân nhắc sau PoC-01 (ADR-008).

## 9. Error handling

- Lỗi nghiệp vụ → problem+json với `code` `RSL_*` (api-specification §3).
- Lỗi tạm thời từ TKT/PAY → retry có backoff; lỗi nghiệp vụ từ TKT (vé không còn LOCKED) → không retry, chuyển bù trừ ngay.
- `last_error` lưu mã lỗi, không lưu stack/PII.

## 10. Security

- Kiểm tra quyền theo [role-overview §2.4](../../05-roles-permissions/role-overview.md); "not owner" trả 404 để không lộ tồn tại vé/listing.
- Search response theo allowlist field (BR-RSL-033), có contract test.
- Rate limit đề xuất: purchase 10 request/phút/người dùng; tạo listing 30/giờ/người dùng (chống bot quét giá) — Configurable.
- Audit mọi hành động nhạy cảm (BR-RSL-030); `simulatedOutcome` bị bỏ qua ở production.

## 11. Performance & scalability

| Hạng mục | Mục tiêu đề xuất (**chưa đo**) | Cơ sở |
|---|---|---|
| Search p95 | ≤ 300 ms với 50.000 listing/suất diễn | Cận trên = 50.000 ghế/sự kiện (mục tiêu nghiên cứu) |
| Purchase (reserve) p95 | ≤ 200 ms | Một UPDATE + INSERT |
| Saga end-to-end (không gồm thời gian khách trả tiền) | ≤ 5 s p95 | 3 local transaction + outbox |

Resale có lưu lượng thấp hơn nhiều so với mở bán chính; không đặt mục tiêu 50.000 người dùng đồng thời cho RSL. Benchmark theo TC-RSL-049, TC-RSL-050, ghi rõ cấu hình máy (rủi ro R07).

## 12. Observability

| Metric | Ý nghĩa | Cảnh báo |
|---|---|---|
| `resale_saga_stuck_total` | Giao dịch `stuck` | > 0 trong 5 phút |
| `resale_escrow_balance_vnd` vs Σ giao dịch mở | Lệch đối soát | Bất kỳ chênh lệch |
| `resale_reserve_conflict_ratio` | Tỷ lệ 409 khi mua | Theo dõi (bot) |
| `resale_saga_step_duration_seconds{step}` | Độ trễ từng bước | p95 > 30 s |
| `resale_listing_active_total{performance}` | Quy mô thị trường | — |

Log có `transactionId`, `sagaStep`, `correlationId`; trace xuyên RSL → PAY → TKT.

## 13. Patterns & SOLID

| Pattern | Dùng ở |
|---|---|
| Saga (Orchestrator) + State | `ResaleSagaOrchestrator`, mỗi bước một `SagaStepHandler` |
| Strategy | `DisputeOutcomeHandler` theo `outcome` |
| Policy Object | `ResalePricePolicy` (tính trần, phí — hàm thuần, unit test dễ) |
| Outbox / Inbox | Publish/consume event |
| Anti-corruption layer | Adapter `TicketGateway`, `PaymentGateway` để RSL không phụ thuộc model nội bộ TKT/PAY |

SOLID: SRP — tách `ResalePricePolicy`, `ListingService`, `ResaleSagaOrchestrator`, `DisputeService`; OCP — thêm bước saga/outcome bằng handler mới; DIP — RSL phụ thuộc interface `TicketGateway`/`PaymentGateway`, test bằng stub (TC-RSL-041, 043).

## 14. Bổ sung theo đặc tả v2

### 14.1. Chính sách chuyển nhượng dùng chung

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| A. Mỗi module tự giữ ngưỡng (MOD-09 cho chuyển/tặng, MOD-10 cho bán lại) | Ít phụ thuộc | Hai nguồn quy tắc lệch nhau; phe vé đi đường có ngưỡng lỏng hơn | Loại |
| B. **RSL sở hữu `TransferPolicyService`**, MOD-09 gọi in-process | Một nguồn quy tắc; đúng đặc tả 10.4; dễ test bằng hàm thuần | MOD-09 phụ thuộc MOD-10 (Phase 4) trong khi chuyển nhượng thuộc Phase 2 | **Chọn** [Đề xuất] — trước Phase 4, MOD-09 dùng cài đặt tối thiểu cùng interface với 3 khóa `transfer.*` (lát cắt tối thiểu, tương tự spec-v2-mapping §2) |
| C. Đưa chính sách sang MOD-02 | Gần `event_policies` | MOD-02 không biết `transfer_count`, nguồn phát hành vé | Loại |

`TransferPolicyService.evaluate` là hàm thuần nhận `TicketSnapshot` + `EffectivePolicy` + `RestrictionState`, trả `{eligible, reasons[]}` — unit test bao phủ mọi tổ hợp (TC-RSL-058, 060). Không cache kết quả; chính sách sự kiện được cache theo `policyVersionId` (bất biến).

### 14.2. Phát hiện đầu cơ

- Quy tắc + trọng số cố định (BR-RSL-041), **không** huấn luyện mô hình trong RSL: giải thích được cho Admin và cho khiếu nại. Học máy thuộc MOD-11; RSL chỉ tiêu thụ cảnh báo.
- Truy vấn tín hiệu dùng index sẵn có (`(seller_user_id, status)`, `(buyer_user_id, performance_id, status)`); job chỉ xét người dùng có hoạt động mới từ lần quét trước (watermark `updated_at`).
- Trọng số/ngưỡng là giả định ban đầu, cần hiệu chỉnh bằng dữ liệu mô phỏng của MOD-13/MOD-19 (Phase 5) — chưa có số đo tỷ lệ báo động giả.

### 14.3. Tạm ngừng và saga

- `review_hold` là cờ chặn ở job resume (`WHERE review_hold = false`), không phải bước saga mới → không đổi state machine giao dịch.
- Áp dụng/gỡ tạm ngừng theo lô ≤ 500 bản ghi, mỗi UPDATE có điều kiện trạng thái để chạy lại an toàn; đua với mua lại được giải bằng UPDATE có điều kiện trên listing (TC-RSL-075).

### 14.4. Notification (MOD-14) và Audit

| Template RSL cung cấp | Event kích hoạt | Người nhận |
|---|---|---|
| `resale.listing_reserved` | `resale.listing.reserved` | Người bán |
| `resale.transaction_completed` | `resale.transaction.completed` | Người mua (vé mới), người bán (chờ giải ngân) |
| `resale.payout_settled` | `resale.transaction.settled` | Người bán |
| `resale.refunded` | `resale.transaction.refunded` | Người mua |
| `resale.listing_cancelled` | `resale.listing.cancelled` | Người bán (kèm lý do, không nêu tín hiệu đầu cơ) |
| `resale.dispute_updated` | `resale.dispute.opened`, `resale.dispute.resolved` | Hai bên |
| `resale.account_restricted` | `resale.risk_case.opened` (SUSPENDED), `resale.risk_case.resolved` | Người dùng bị hạn chế |

Audit qua `AuditService` (kernel `audit_logs`): mọi hành động BR-RSL-030 cộng thay đổi chính sách chuyển nhượng, SUSPEND/CLEAR/CONFIRM hồ sơ rủi ro, chuyển cấp khiếu nại. Tra cứu/xuất audit thuộc MOD-20.

### 14.5. Observability bổ sung

| Metric | Ý nghĩa | Cảnh báo |
|---|---|---|
| `resale_risk_cases_open_total` | Hồ sơ chờ Admin | > 0 quá 24 giờ |
| `resale_review_hold_total` | Giao dịch bị giữ xét duyệt | Bất kỳ giao dịch còn < 6 giờ tới cutoff |
| `transfer_policy_evaluate_total{action,result}` | Tỷ lệ bị từ chối theo lý do | Theo dõi |
