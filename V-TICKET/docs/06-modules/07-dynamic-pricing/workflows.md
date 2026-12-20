# Workflows — MOD-07 Dynamic Pricing Engine (PRC)

> Luồng end-to-end liên module (đặc tả v2 §VI): [WF-GEN-005 Cấu hình và mở bán vé](../../07-workflows/wf05-sales-configuration.md) (WF05), [WF-GEN-011 Giữ và nhả ghế](../../07-workflows/wf11-seat-hold-release.md) (WF11), [WF-GEN-012 Tạo đơn và áp voucher](../../07-workflows/wf12-order-voucher.md) (WF12), [WF-GEN-013 Thanh toán và phát hành vé](../../07-workflows/wf13-payment-ticket-issuance.md) (WF13), [WF-GEN-016 Hủy đơn và hoàn vé](../../07-workflows/wf16-order-cancellation-refund.md) (WF16), [WF-GEN-021 Thay đổi sơ đồ sau khi bán](../../07-workflows/wf21-seat-map-change-after-sale.md) (WF21), [WF-GEN-023 Hoãn hoặc hủy sự kiện](../../07-workflows/wf23-event-postpone-cancel.md) (WF23), [WF-GEN-027 Mô phỏng chiến lược bán vé](../../07-workflows/wf27-sales-strategy-simulation.md) (WF27). File này mô tả phần nội bộ PRC.
>
> Cấu hình và vòng đời khuyến mãi/voucher thuộc MOD-02 §2.7 (ADR-014); WF-PRC-005 giữ để truy vết.

## 1. Danh sách

| WF | Tên | Kịch bản bao phủ |
|---|---|---|
| WF-PRC-001 | Phiên bản và duyệt bảng giá | thành công, cần duyệt, từ chối, rate limit |
| WF-PRC-002 | Tính lại giá động định kỳ | thay đổi, không đổi, đóng băng, job lỗi |
| WF-PRC-003 | Báo giá và khóa giá khi giữ ghế | thành công, giá đổi, hold hết hạn, chuyển đổi |
| WF-PRC-004 | Áp ưu đãi và vòng đời redemption | thành công, hết lượt, retry, đơn hết hạn, thanh toán, hoàn tiền |
| WF-PRC-005 | Vòng đời khuyến mãi — **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| WF-PRC-006 | Tìm tổ hợp ưu đãi tốt nhất | exact, fallback |
| WF-PRC-007 | Đóng băng giá khẩn cấp | đóng băng, gỡ |
| WF-PRC-008 | Phê duyệt chính sách định giá | dưới ngưỡng, hai bước, từ chối, rút, phê duyệt muộn |
| WF-PRC-009 | Đánh giá chính sách theo điểm giá | tăng, kẹp giới hạn, bỏ qua khoảng cách, khu bán chậm, thiếu dữ liệu |
| WF-PRC-010 | Chốt ảnh chụp giá vào đơn | thành công, quote cũ, hold chuyển đổi, hold hết hạn |
| WF-PRC-011 | Phân tích, dự báo và mô phỏng giá | so sánh, dự báo, mô phỏng, dữ liệu không đủ |

---

## WF-PRC-001 — Phiên bản và duyệt bảng giá

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Accountant |
| Trigger | Tạo/thay đổi giá theo hạng/khu/hàng/ghế (bước 5 của [WF-GEN-005](../../07-workflows/wf05-sales-configuration.md)) |
| Input | base, floor, ceiling, mode, rules (tĩnh: ZONE/ROW/SEAT, SALES_PHASE, biến thể), `changeReason` |
| Output | Phiên bản PUBLISHED |
| DB changes | `price_tables` (INSERT phiên bản, UPDATE status), `price_rules` (INSERT), `price_history` (INSERT khi giá đổi) |
| Events | `pricing.price.changed` (khi list price đổi), `pricing.price_table.published` (nội bộ) |

```mermaid
flowchart TD
    A["Organizer tạo DRAFT"] --> B["Sửa giá, rule"]
    B --> C["Publish"]
    C --> D{"Đang bán và publish lần trước dưới 1 giờ?"}
    D -->|Có| E["PRC_RATE_LIMITED"]
    D -->|Không| F{"DYNAMIC lần đầu hoặc đổi trần/sàn?"}
    F -->|Không| G["PUBLISHED, bản cũ SUPERSEDED"]
    F -->|Có| H["PENDING_APPROVAL"]
    H --> R["Tạo approval request qua engine MOD-01"]
    R --> I{"Accountant khác người gửi duyệt?"}
    I -->|"identity.approval.approved"| G
    I -->|"identity.approval.rejected"| B
    G --> J["Ghi price_history nếu giá đổi, outbox pricing.price.changed"]
```

| Nhánh | Xử lý |
|---|---|
| Hủy | Performance hủy → mọi phiên bản ARCHIVED; lock đang ACTIVE vẫn giữ tới khi hold kết thúc |
| Phục hồi | Publish trong một transaction (status + history + outbox); lỗi → rollback, DRAFT giữ nguyên |
| Giá động | Strategy động không nằm trong bảng giá mà trong `pricing_policies` (WF-PRC-008, WF-PRC-009) |

## WF-PRC-002 — Tính lại giá động định kỳ

> Phiên bản đầu (một hệ số chung cho tier). Từ đặc tả v2, job đánh giá theo từng điểm giá và theo chính sách `ACTIVE` — chi tiết ở WF-PRC-009; luồng dưới vẫn đúng cho khung (lịch, khóa, giao dịch).

| Mục | Nội dung |
|---|---|
| Actor | System (job 5 phút) |
| Trigger | Lịch |
| Input | Tín hiệu tổng hợp: tốc độ bán, tỉ lệ còn lại, backlog hàng đợi |
| Output | `price_history` mới hoặc không |
| DB changes | `price_history` INSERT |
| Events | `pricing.price.changed`; WebSocket `price.changed` |

```mermaid
flowchart TD
    S["Job theo performance (advisory lock)"] --> A{"ON_SALE và không đóng băng?"}
    A -->|Không| X["Bỏ qua"]
    A -->|Có| B["Đọc tín hiệu tổng hợp BKG, WRM"]
    B --> C["p = base × m_time × m_inv × m_demand"]
    C --> D["clamp floor ceiling"]
    D --> E["Giới hạn bước ±10%"]
    E --> F["Làm tròn 1.000 VND, clamp lại"]
    F --> G{"Khác giá hiện hành và đã qua 900 s?"}
    G -->|Không| X
    G -->|Có| H["INSERT price_history + outbox (1 transaction)"]
```

| Nhánh | Xử lý |
|---|---|
| Thất bại đọc tín hiệu | Giữ giá, metric `prc_signal_unavailable_total`, cảnh báo |
| Job chết giữa chừng | Transaction chưa commit → không có bản ghi; lần chạy sau tính lại (tất định theo cùng tín hiệu) |
| Chạy chồng | Advisory lock theo `performance_id` |

## WF-PRC-003 — Báo giá và khóa giá khi giữ ghế

| Mục | Nội dung |
|---|---|
| Actor | Customer, MOD-04 BKG |
| Trigger | Tạo hold |
| Input | Items, `expectedPriceVersions` (theo `pricePointKey`), `salesPhaseId`, eligibility facts (hạng thành viên, kích thước nhóm) |
| Output | Locks hoặc `PRC_PRICE_CHANGED` |
| DB changes | `price_locks` INSERT/UPDATE status (cùng transaction với `seat_holds`) |
| Events | Không (BKG phát `booking.hold.*`) |

```mermaid
sequenceDiagram
    participant CU as Customer
    participant BKG as BKG
    participant PRC as PRC
    participant DB as PostgreSQL
    CU->>BKG: Giữ ghế (seats, expectedPriceVersions, Idempotency-Key)
    BKG->>DB: BEGIN, UPDATE performance_seats WHERE status AVAILABLE
    BKG->>PRC: lockPrices(tx, holdId, items, expectedPriceVersions)
    alt Phiên bản giá khớp
        PRC->>DB: INSERT price_locks ACTIVE
        PRC-->>BKG: locks
        BKG->>DB: COMMIT
        BKG-->>CU: Hold + giá đã khóa
    else Giá đã đổi
        PRC-->>BKG: PRC_PRICE_CHANGED + giá mới
        BKG->>DB: ROLLBACK
        BKG-->>CU: 409, yêu cầu xác nhận giá mới
    end
    Note over BKG,PRC: Tạo đơn thì attachOrderSnapshot (WF-PRC-010). Hold CONVERTED thì consumeLocks, RELEASED hoặc EXPIRED thì releaseLocks, cùng transaction BKG
```

| Nhánh | Xử lý |
|---|---|
| Hết hạn | Hold EXPIRED → lock RELEASED; hold mới nhận giá hiện hành |
| Grace thanh toán | Hold PAYMENT_PENDING → lock vẫn ACTIVE |
| Phục hồi | Lock nằm trong transaction hold — không thể có hold không lock hoặc lock mồ côi |

## WF-PRC-004 — Áp ưu đãi và vòng đời redemption

| Mục | Nội dung |
|---|---|
| Actor | Customer, BKG, PAY (qua event) |
| Trigger | Tạo đơn ([WF-GEN-012](../../07-workflows/wf12-order-voucher.md)) |
| Input | holdId, codes, user context |
| Output | Breakdown, redemptions |
| DB changes | `pricing_usage_counters` (UPDATE có điều kiện, giới hạn đọc từ `promotions`/`vouchers` của MOD-02 trong cùng transaction), `voucher_redemptions` |
| Events | `pricing.voucher.redeemed` (khi COMMITTED) |

```mermaid
sequenceDiagram
    participant BKG as BKG
    participant PRC as PRC
    participant DB as PostgreSQL
    participant OB as Outbox
    BKG->>PRC: applyOffers(tx, order, codes)
    PRC->>PRC: Lọc ứng viên, tìm tổ hợp tốt nhất
    PRC->>DB: SELECT giới hạn từ promotions, vouchers (MOD-02, chỉ đọc)
    PRC->>DB: UPDATE pricing_usage_counters có điều kiện
    alt Đủ lượt
        PRC->>DB: INSERT voucher_redemptions RESERVED
        PRC-->>BKG: breakdown item-level
    else Lượt cuối bị lấy mất
        PRC->>PRC: Loại ứng viên, tìm lại tổ hợp
        PRC-->>BKG: breakdown + rejected
    end
    Note over BKG: booking.order.paid
    BKG->>PRC: event order.paid
    PRC->>DB: UPDATE redemptions SET COMMITTED WHERE status RESERVED
    PRC->>OB: pricing.voucher.redeemed
    Note over BKG: booking.order.expired hoặc cancelled
    BKG->>PRC: event
    PRC->>DB: RELEASED, trả bộ đếm và ngân sách
```

| Nhánh | Xử lý |
|---|---|
| Retry | Cùng đơn → unique `(order_id, voucher_id)` → trả redemption cũ |
| Hoàn tiền | COMMITTED giữ nguyên (mặc định); `restore_on_refund` → REVERSED + trả lượt ([WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md)) |
| Event trùng/sai thứ tự | Chuyển trạng thái có điều kiện; bỏ qua nếu không khớp |

## WF-PRC-005 — Vòng đời khuyến mãi (Deprecated)

> **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Vòng đời do MOD-02 sở hữu và phát `catalog.promotion.*`. Sơ đồ dưới giữ để truy vết.

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Accountant, Admin, Operator, System |
| Trigger | Tạo khuyến mãi |
| DB changes | `promotions.status` |
| Events | Bản cũ: `pricing.promotion.*` (Deprecated) |

```mermaid
flowchart LR
    D["DRAFT"] -->|"submit, dưới ngưỡng"| S["SCHEDULED"]
    D -->|"submit, vượt ngưỡng"| P["PENDING_APPROVAL"]
    P -->|"Accountant duyệt"| S
    P -->|"từ chối"| D
    S -->|"validFrom"| A["ACTIVE"]
    A -->|"đình chỉ"| U["SUSPENDED"]
    U -->|"tiếp tục"| A
    A -->|"validUntil hoặc kết thúc sớm"| E["ENDED"]
    S -->|"hủy"| C["CANCELLED"]
```

## WF-PRC-006 — Tìm tổ hợp ưu đãi tốt nhất

| Mục | Nội dung |
|---|---|
| Actor | System |
| Trigger | Báo giá (API-PRC-010) hoặc `applyOffers` |
| Input | Items, ứng viên |
| Output | Tổ hợp + lý do loại |

```mermaid
flowchart TD
    A["Ứng viên đủ điều kiện"] --> B{"Nhiều hơn 12?"}
    B -->|Có| C["Giữ 12 có giảm đơn lẻ lớn nhất"]
    B -->|Không| D["Liệt kê tổ hợp kích thước ≤ max_stack"]
    C --> D
    D --> E["Loại tổ hợp vi phạm nhóm loại trừ, non-stackable"]
    E --> F["Gán ưu đãi ITEM cho vé tối ưu, áp ORDER theo thứ tự chuẩn"]
    F --> G["Áp trần 50%, tổng ≥ 0"]
    G --> H{"Quá 50 ms?"}
    H -->|Có| I["Greedy fallback, đánh dấu"]
    H -->|Không| J["Chọn max discount, tie-break tất định"]
```

## WF-PRC-007 — Đóng băng giá khẩn cấp

| Mục | Nội dung |
|---|---|
| Actor | Operator, Organizer |
| Trigger | Sự cố |
| DB changes | `price_tables.pricing_frozen*` của các phiên bản PUBLISHED của performance; `price_history` (lý do FREEZE/UNFREEZE, giá giữ nguyên) |
| Events | `pricing.pricing.frozen`, `pricing.pricing.unfrozen` (nội bộ) |

```mermaid
sequenceDiagram
    participant OP as Operator
    participant PRC as PRC
    participant JOB as Job giá động
    participant ORG as Organizer
    OP->>PRC: freeze(performanceId, reason)
    PRC->>PRC: pricing_frozen true, audit
    PRC-->>ORG: Thông báo
    JOB->>PRC: Tính lại
    PRC-->>JOB: Bỏ qua (frozen)
    OP->>PRC: unfreeze
    PRC->>PRC: Lần chạy sau tính từ trạng thái hiện tại, vẫn giới hạn bước
```

## WF-PRC-008 — Phê duyệt chính sách định giá

| Mục | Nội dung |
|---|---|
| Actor | Organizer (soạn, gửi), Accountant (duyệt bước 1), Admin (bước 2 khi giới hạn tăng > 2.000 bp), System |
| Trigger | API-PRC-029 `submit` |
| Input | `pricing_policies` `DRAFT`, kết quả mô phỏng gần nhất (khuyến nghị) |
| Output | Chính sách `APPROVED` → `ACTIVE` (theo `effectiveFrom`) hoặc trở lại `DRAFT` |
| DB changes | `pricing_policies` (UPDATE status, `approval_request_id`, `approved_*`); bản `ACTIVE` cũ → `SUPERSEDED`; `approval_requests` thuộc MOD-01 |
| Events | `pricing.policy.approved`; consume `identity.approval.approved`/`identity.approval.rejected` (API-PRC-037) |
| Liên quan | Bước 5 [WF-GEN-005](../../07-workflows/wf05-sales-configuration.md); BR-PRC-013, 034, 035 |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant PRC as PRC
    participant ACC as MOD-01 Approval
    participant AC as Accountant
    participant OB as Outbox
    ORG->>PRC: submit(policyId)
    PRC->>PRC: Validate §7, DRAFT sang PENDING_APPROVAL
    PRC->>ACC: createApprovalRequest(PRICING_POLICY, steps)
    AC->>ACC: Duyệt hoặc từ chối (không phải người gửi)
    alt Duyệt đủ bước
        ACC-->>PRC: identity.approval.approved
        PRC->>PRC: APPROVED, bản ACTIVE cũ SUPERSEDED khi bản mới hiệu lực
        PRC->>OB: pricing.policy.approved
    else Từ chối
        ACC-->>PRC: identity.approval.rejected
        PRC->>PRC: Trở lại DRAFT, lưu lý do
    end
```

| Nhánh | Xử lý |
|---|---|
| Rút yêu cầu | Organizer `withdraw` khi `PENDING_APPROVAL` → hủy request MOD-01, về `DRAFT` |
| Phê duyệt muộn | Suất đã kết thúc/hủy → `APPROVED` rồi `RETIRED` ngay, không áp giá (EC-PRC-019) |
| Event trùng | Chuyển trạng thái có điều kiện theo `approval_request_id`; bỏ qua nếu không khớp |
| Ngừng | API-PRC-030 → `RETIRED`; giá giữ mức hiện hành, job ngừng điều chỉnh |

## WF-PRC-009 — Đánh giá chính sách theo điểm giá

| Mục | Nội dung |
|---|---|
| Actor | System (job theo `evaluationIntervalSeconds`) |
| Trigger | Lịch; `catalog.performance.sales_opened` bắt đầu, `catalog.performance.sales_closed`/`catalog.performance.started` dừng |
| Input | Chính sách `ACTIVE`; tín hiệu tổng hợp theo điểm giá: tốc độ bán, thời gian tới suất, lấp đầy và ghế còn lại (trên số ghế bán được), nhu cầu khu |
| Output | `price_adjustments` (mọi đề xuất kể cả bị bỏ qua) và `price_history` khi giá đổi |
| DB changes | `price_adjustments` INSERT; `price_history` INSERT (`reason` `POLICY`, `price_adjustment_id`) |
| Events | `pricing.price.changed`; WebSocket `price.changed`, `price.adjustment_recorded` |
| Liên quan | BR-PRC-035…038, 044; thuật toán A6 ([algorithms.md](algorithms.md)) |

```mermaid
flowchart TD
    S["Job theo performance, advisory lock"] --> A{"Chính sách ACTIVE, không đóng băng?"}
    A -->|"Đóng băng"| K1["Ghi adjustment SKIPPED_FROZEN"]
    A -->|"Không có chính sách"| X["Bỏ qua"]
    A -->|Có| B["Đọc tín hiệu tổng hợp theo điểm giá"]
    B --> C{"Đủ dữ liệu tối thiểu?"}
    C -->|Không| K2["SKIPPED_INSUFFICIENT_DATA"]
    C -->|Có| D["Tính hệ số theo từng strategy bật"]
    D --> E["Nhân hệ số theo thứ tự cố định, gồm giảm khu bán chậm"]
    E --> F["Kẹp giới hạn tăng tích lũy, floor ceiling, bước mỗi lần"]
    F --> G["Làm tròn 1.000 VND, kẹp floor ceiling"]
    G --> H{"Đã qua minChangeIntervalSeconds?"}
    H -->|Không| K3["SKIPPED_INTERVAL"]
    H -->|Có| I["APPLIED hoặc CAPPED: INSERT price_adjustments, price_history, outbox trong 1 transaction"]
```

| Nhánh | Xử lý |
|---|---|
| Thiếu tín hiệu | Giữ giá, ghi `SKIPPED_INSUFFICIENT_DATA`, metric cảnh báo |
| Ghế đổi trạng thái giữa chừng | Tín hiệu là ảnh chụp tại thời điểm đọc; lần chạy sau dùng số mới |
| Sơ đồ đổi sau khi bán ([WF-GEN-021](../../07-workflows/wf21-seat-map-change-after-sale.md)) | `venue.seat_map_version.published` → kiểm tra lại rule ZONE/ROW/SEAT (EC-PRC-017), lần đánh giá sau dùng tập điểm giá mới; lock đã cấp giữ nguyên |
| Hoãn suất ([WF-GEN-023](../../07-workflows/wf23-event-postpone-cancel.md)) | `catalog.performance.postponed` → dịch đoạn `TIME_TO_EVENT` theo giờ mới |

## WF-PRC-010 — Chốt ảnh chụp giá vào đơn

| Mục | Nội dung |
|---|---|
| Actor | Customer, MOD-04 BKG, MOD-08 PAY (phí) |
| Trigger | Tạo đơn ([WF-GEN-012](../../07-workflows/wf12-order-voucher.md)) |
| Input | holdId, `quoteHash` từ API-PRC-010, mã ưu đãi |
| Output | `price_locks.snapshot` gắn `order_id`/`order_item_id`; breakdown gồm phí |
| DB changes | `price_locks` UPDATE (`order_id`, `order_item_id`, `snapshot`), `voucher_redemptions` INSERT; cùng transaction tạo đơn của BKG |
| Events | Không (BKG phát `booking.order.created`) |
| Liên quan | BR-PRC-039, 040, 041; FEAT-PRC-020, 021 |

```mermaid
sequenceDiagram
    participant CU as Customer
    participant BKG as BKG
    participant PRC as PRC
    participant PAY as MOD-08 FeeCalculator
    participant DB as PostgreSQL
    CU->>BKG: Tạo đơn (holdId, codes, quoteHash)
    BKG->>DB: BEGIN
    BKG->>PRC: applyOffers(tx, order, codes)
    PRC->>PAY: calculateFees(items)
    PAY-->>PRC: Các dòng phí
    alt Hash khớp
        PRC->>DB: attachOrderSnapshot(tx, holdId, orderId, breakdown)
        PRC-->>BKG: breakdown
        BKG->>DB: COMMIT
        BKG-->>CU: Đơn PENDING_PAYMENT
    else Tổng đã đổi
        PRC-->>BKG: PRC_QUOTE_STALE + tổng mới
        BKG->>DB: ROLLBACK
        BKG-->>CU: 409, xác nhận tổng mới
    end
    Note over BKG,PRC: Hold CONVERTED thì consumeLocks, ảnh chụp không đổi sau đó (trigger chặn ghi đè)
```

| Nhánh | Xử lý |
|---|---|
| Thanh toán ([WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md)) | Số tiền thu bằng tổng trong ảnh chụp; giá niêm yết đổi sau đó không ảnh hưởng |
| Hold hết hạn trước khi tạo đơn | `releaseLocks`; không có ảnh chụp |
| Phí không tính được | `GEN_SERVICE_UNAVAILABLE` (503), không tạo đơn |
| Tra cứu | API-PRC-036 đọc ảnh chụp (khách sở hữu đơn, Accountant, Support theo scope) |

## WF-PRC-011 — Phân tích, dự báo và mô phỏng giá

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Analyst, Accountant (xem) |
| Trigger | Mở SCR-PRC-015/016/017; Organizer chạy mô phỏng trước khi gửi duyệt |
| Input | `price_history`, `price_adjustments`, số liệu bán tổng hợp (MOD-04, MOD-11), chính sách ứng viên |
| Output | So sánh chính sách, tỷ lệ chuyển đổi theo dải giá, dự báo doanh thu (dải), đường giá mô phỏng |
| DB changes | Chỉ đọc; `pricing_policies.last_simulation` UPDATE khi mô phỏng chính sách `DRAFT` |
| Events | Không |
| Liên quan | [WF-GEN-027](../../07-workflows/wf27-sales-strategy-simulation.md) (MOD-19 dùng mô hình giá của PRC); FEAT-PRC-022…025 |

```mermaid
flowchart LR
    A["Chọn suất, khoảng thời gian"] --> B{"Loại phân tích"}
    B -->|"So sánh"| C["Tổng hợp theo phiên bản chính sách"]
    B -->|"Chuyển đổi"| D["Gom theo dải giá, tính tỷ lệ"]
    B -->|"Dự báo"| E["Baseline theo tốc độ bán, dải P10 P90"]
    B -->|"Mô phỏng"| F["Phát lại chính sách trên kịch bản cầu"]
    C --> G{"Đủ mẫu?"}
    D --> G
    E --> G
    F --> H["Đường giá, số lần đổi, doanh thu ước tính"]
    G -->|Không| I["Gắn cờ insufficientData"]
    G -->|Có| J["Trả kết quả, nhãn Ước lượng"]
```

| Nhánh | Xử lý |
|---|---|
| Dịch vụ dự báo MOD-11 không sẵn sàng | `PRC_FORECAST_UNAVAILABLE`, cho phép dùng baseline nội bộ |
| Mô phỏng quá lớn | `PRC_SIMULATION_TOO_LARGE` |
| Kết quả | Luôn là ước lượng, không phải số liệu đo thực tế |
