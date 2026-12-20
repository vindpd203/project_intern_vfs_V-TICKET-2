# WF-GEN-005 — Cấu hình và mở bán vé (spec WF05)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M02 2.4–2.7, M03 3.3, M07 7.1–7.3](../04-requirements/product-specification-v2.md) (WF05) · ánh xạ: [spec-v2-mapping.md §2 (lát cắt tối thiểu), §3, §5 (tách khuyến mãi)](../04-requirements/spec-v2-mapping.md) · trạng thái sự kiện, suất diễn, ghế: [domain-model.md §3.1, §3.2, §3.4](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-02](../06-modules/02-event-management/workflows.md), [MOD-07](../06-modules/07-dynamic-pricing/workflows.md), [MOD-04](../06-modules/04-booking-engine/workflows.md), [MOD-05](../06-modules/05-virtual-waiting-room/workflows.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. "8 hạng vé", "15 chương trình khuyến mãi mỗi sự kiện", "50.000 ghế/sự kiện" là mục tiêu cấu hình/nghiên cứu, **chưa đo**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-005 = spec **WF05** |
| Module | MOD-02 EVT (hạng vé, ánh xạ ghế–hạng, chính sách, đợt mở bán, cấu hình khuyến mãi, scheduler, trạng thái bán) · MOD-03 MAP (danh sách ghế của version, nhãn hạng/khu, đánh dấu mặc định) · MOD-07 PRC (bảng giá, khóa giá; định giá động cần phê duyệt) · hỗ trợ: MOD-04 BKG (sinh `performance_seats`), MOD-05 WRM (phòng chờ theo đợt), MOD-16 FAE (chính sách phân phối, tùy chọn), MOD-01 ACC (phê duyệt chính sách giá) |
| Phase | Cấu hình hạng vé, đợt mở bán, chính sách, khuyến mãi: **Phase 1**. Bảng giá tĩnh + khóa giá trong hold + áp khuyến mãi: lát cắt tối thiểu MOD-07 ở **Phase 2** trước khi mở bán thật (D19). Sinh tồn kho và mở bán thật: **Phase 2** (MOD-04, MOD-05). Định giá động + phê duyệt chính sách giá, chính sách công bằng: **Phase 4** |
| Actor | ROLE-03 Organizer (cấu hình, mở/tạm dừng/đóng bán thủ công); ROLE-04 Venue Manager (khóa ghế sản xuất/không bán trong scope địa điểm); ROLE-06 Accountant (duyệt chính sách giá động, thay đổi giá trần/sàn); ROLE-07 Operator (tạm dừng khẩn cấp); hệ thống: scheduler đợt mở bán |
| Trigger | Organizer mở các tab "Hạng & số lượng", "Chính sách", "Đợt mở bán" của SCR-EVT-004 cho sự kiện `DRAFT`/`APPROVED`; mở bán được kích hoạt khi tới `sales_phases.starts_at` của sự kiện `PUBLISHED` |
| Input | Hạng vé (VIP, Standard, Premium…; loại vé có số ghế, không phân ghế, miễn phí, vé mời, nhóm, thành viên, Early Bird; giới hạn vé/người, vé/đơn; quyền chuyển nhượng, hoàn vé; thời hạn sử dụng); ánh xạ ghế/section/hàng → hạng theo từng suất; `event_policies` (hold TTL 300 giây, tối đa 6 vé/đơn, chính sách hoàn tiền); `sales_phases` (trước, công khai, thành viên, mã mời; quota; thời gian; chuyển vé còn lại); bảng giá theo hạng/khu/hàng/ghế/suất/đợt, giá trần–sàn; chương trình khuyến mãi và voucher; cấu hình phòng chờ (tùy chọn) |
| Preconditions | Mỗi suất diễn đã gắn `seat_map_version` `PUBLISHED` ([WF-GEN-004](wf04-venue-seat-map-design.md)); để mở bán: sự kiện `PUBLISHED` ([WF-GEN-003](wf03-event-creation-review.md)), bảng giá của suất đã công bố |
| Output / Postconditions | Suất diễn `ON_SALE` với đầy đủ `performance_seats` (8 trạng thái), sự kiện `ON_SALE`; phòng chờ mở theo đợt; các đợt sau tự chuyển `SALES_PAUSED` giữa hai đợt, `SALES_CLOSED` khi hết đợt cuối |
| Portal | Organizer Portal (SCR-EVT-006, SCR-EVT-007, SCR-EVT-008, SCR-EVT-024, SCR-EVT-025 khuyến mãi; SCR-PRC-001, SCR-PRC-002, SCR-PRC-012, SCR-PRC-013 chính sách giá động; SCR-WRM-003, SCR-FAE-001) · Finance Portal (hộp phê duyệt SCR-ACC-028 với panel SCR-PRC-006 duyệt giá, SCR-EVT-026 duyệt ngân sách khuyến mãi) · Operations Center (SCR-EVT-014 tạm dừng khẩn cấp) |

## 2. Các bước chính

### 2.1. Cấu hình (trước khi nộp duyệt)

1. **Hạng vé.** API-EVT-028 tạo `ticket_tiers` với loại vé (miễn phí, nhóm, thành viên, Early Bird — FEAT-EVT-028) và quyền của vé (chuyển nhượng, hoàn vé, thời hạn — FEAT-EVT-030). Vé không phân ghế gắn với khu đứng có `capacity` (INV-009 dùng bộ đếm có điều kiện). Vé mời không bán công khai: kho vé mời (API-EVT-072, FEAT-EVT-029, BR-EVT-049) giữ ghế ở trạng thái `RESERVED`.
2. **Ánh xạ ghế–hạng theo suất.** Tại SCR-EVT-006 (Canvas, chọn lasso theo section/hàng/ghế), Organizer gán hạng; nhãn hạng/khu từ MOD-03 chỉ là gợi ý ban đầu. API-EVT-031 lưu ánh xạ (`tier_allocations`); mọi ghế bán được thuộc **đúng một** hạng trong một suất (BR-EVT-009). Holdback (ghế giữ lại cho sản xuất, máy quay) đánh dấu ở bước này (WF-EVT-003).
3. **Chính sách.** API-EVT-033 (bán: `hold.ttl_seconds` = 300, `order.max_tickets` = 6, `hold.max_active_per_user_per_performance` = 1 — mặc định ở [domain-model §5](../08-system-design/domain-model.md)); API-EVT-034 (hoàn tiền, `refund_returns_inventory`). Chính sách có phiên bản; đơn giữ phiên bản lúc mua (BR-EVT-005).
4. **Đợt mở bán.** API-EVT-036 tạo `sales_phases` cho từng suất: loại đợt (BR-EVT-052), `starts_at < ends_at ≤ performance.start_at`, không chồng lấn, `perUserLimit`, hạng áp dụng, quota, mã mời lưu dạng hash (BR-EVT-013); quota theo đợt và cờ chuyển số vé chưa bán sang đợt kế tiếp (FEAT-EVT-031, BR-EVT-053, [WF-EVT-011](../06-modules/02-event-management/workflows.md)); ghế quota của đợt được MOD-04 giữ `BLOCKED/QUOTA` kèm `allocated_phase_id` (FEAT-BKG-021).
5. **Giá.** MOD-07: API-PRC-001 tạo `price_tables` `DRAFT` cho suất (giá gốc theo hạng/khu/hàng/ghế — FEAT-PRC-015, BR-PRC-031; theo đợt — FEAT-PRC-016; giá thành viên/nhóm/Early Bird — FEAT-PRC-009, 011, 012; trần–sàn), API-PRC-006 thêm `price_rules`. Mức sẵn sàng giá của từng suất (mọi ghế bán được có giá) được kiểm tra qua API-MAP-023 (FEAT-MAP-033, BR-MAP-035). Công bố (API-PRC-004):
   - Bảng giá tĩnh, trần/sàn không đổi → `PUBLISHED` ngay, ghi `price_history`, phát `pricing.price.changed` nếu giá đổi.
   - Lần đầu bật giá động hoặc đổi trần/sàn → `PENDING_APPROVAL` (BR-PRC-013) → MOD-07 tạo approval request loại `PRICE_TABLE` qua engine MOD-01 → Accountant (khác người gửi) duyệt trong hộp phê duyệt Finance (SCR-ACC-028, panel SCR-PRC-006, API-ACC-077) → `identity.approval.approved` → API-PRC-037 chuyển `PUBLISHED`. API-PRC-005 cũ Deprecated (ADR-014).
   - Chính sách định giá động (Phase 4, FEAT-PRC-017, FEAT-PRC-026): API-PRC-026 tạo `pricing_policies` `DRAFT` → API-PRC-029 gửi duyệt loại `PRICING_POLICY` (thêm bước Admin khi trần tăng > 2.000 bp — BR-PRC-034, [WF-PRC-008](../06-modules/07-dynamic-pricing/workflows.md)) → `APPROVED` → `ACTIVE`, phát `pricing.policy.approved`.
6. **Khuyến mãi.** MOD-02 cấu hình `promotions`, `vouchers` tại SCR-EVT-024/025 (API-EVT-079 … API-EVT-087; loại ưu đãi và đối tượng — FEAT-EVT-033; giới hạn lượt, ngân sách, điều kiện kết hợp — FEAT-EVT-034; BR-EVT-055). Khuyến mãi ngân sách lớn cần phê duyệt qua engine MOD-01 (API-EVT-083, BR-EVT-059, SCR-EVT-026). MOD-02 chỉ giữ **cấu hình**; kiểm tra điều kiện, ghi redemption và bộ đếm lượt/ngân sách (`voucher_redemptions`, `pricing_usage_counters`) thuộc MOD-07 lúc đặt vé ([WF-GEN-012](wf12-order-voucher.md), D18). Khi chương trình tới thời điểm hiệu lực → `catalog.promotion.activated` ([WF-EVT-013](../06-modules/02-event-management/workflows.md)).
7. **Phòng chờ và phân phối (tùy chọn).** Organizer cấu hình `queue_rooms` cho suất có nhu cầu cao (SCR-WRM-003, API-WRM-007; phòng mở trước giờ bán `queue.pre_open_minutes` = 30 — BR-WRM-011). Phase 4: gắn `access_policies` cho đợt (SCR-FAE-001), khóa trước khi đợt bắt đầu (SOD-07).
8. **Nộp duyệt và công khai** theo [WF-GEN-003](wf03-event-creation-review.md) (checklist BR-EVT-002 kiểm tra bước 1–5).

### 2.2. Mở bán (scheduler)

9. **Đến giờ.** Job scheduler (mỗi 15 giây, đề xuất — WF-EVT-004) lấy `sales_phases` đến hạn bằng `FOR UPDATE SKIP LOCKED`. Chỉ xử lý khi sự kiện `PUBLISHED`/`ON_SALE`/`SALES_PAUSED` và suất có bảng giá `PUBLISHED`.
10. **Sinh tồn kho (lần mở bán đầu tiên của suất).** MOD-02 gọi `InventoryService.prepareInventory` (API-BKG-021, FEAT-BKG-018). MOD-04 đọc ghế của version qua API-MAP-019 (kèm `default_status` — BR-MAP-031), INSERT `performance_seats` theo lô (`ON CONFLICT (performance_id, map_seat_id) DO NOTHING`), trạng thái khởi tạo:

    | Nguồn | Trạng thái `performance_seats` |
    |---|---|
    | Ghế bán được, có hạng | `AVAILABLE` |
    | `map_seats.sellable = false` hoặc `default_status = NOT_FOR_SALE` | `BLOCKED`, `block_reason = NOT_FOR_SALE` |
    | Holdback sản xuất (bước 2) | `BLOCKED`, `block_reason = PRODUCTION` |
    | Ghế dành cho quota của một đợt mở bán sau | `BLOCKED`, `block_reason = QUOTA`, `allocated_phase_id` |
    | `default_status = MAINTENANCE` ở MOD-03 (hỏng/bảo trì) | `MAINTENANCE` (`block_reason = MAINTENANCE`) |
    | `default_status = RESERVED` hoặc kho vé mời (vé mời, nhà tài trợ, nội bộ) | `RESERVED`, `reserved_for` |

    Ghế bị che khuất vẫn `AVAILABLE`; `performance_seats.view_restricted` là bản chụp boolean của `map_seats.view_restriction` (D3, không phải trạng thái).
11. **Chuyển trạng thái bán.** Trong một transaction MOD-02: `sales_phases` → đang hoạt động, `performances SCHEDULED → ON_SALE` (ghi `first_sales_opened_at`), `events PUBLISHED → ON_SALE` (tổng hợp từ suất — domain-model §3.1), outbox `catalog.sales_phase.opened`, `catalog.performance.sales_opened`.
12. **Các module phản ứng.** MOD-05 bắt đầu cấp quyền vào bán nếu có phòng chờ; MOD-07 bắt đầu tính giá động (nếu bật); MOD-17 bắt đầu chụp snapshot phân mảnh định kỳ (Phase 3); Notification Center gửi "đã mở bán" cho người đăng ký nhận thông báo (`sale_subscriptions`).
13. **Giữa hai đợt / tạm dừng / đóng.** Hết đợt còn đợt sau → `ON_SALE → SALES_PAUSED` (lý do giữa hai đợt), phát `catalog.sales_phase.closed`, `catalog.performance.sales_paused`; vé chưa bán chuyển sang đợt sau nếu cấu hình. Organizer tạm dừng/tiếp tục (API-EVT-025/026); Operator tạm dừng khẩn cấp có lý do (BR-EVT-023). Hết đợt cuối hoặc tới giờ diễn → `SALES_CLOSED` (`catalog.performance.sales_closed`); sự kiện `SALES_CLOSED` khi không còn suất `ON_SALE`/`SALES_PAUSED`; một đợt mở bán sau có thể mở lại (`SALES_CLOSED → ON_SALE`, D20).

## 3. Sơ đồ tuần tự (mở bán)

```mermaid
sequenceDiagram
    autonumber
    participant SCH as Scheduler MOD-02
    participant EVT as MOD-02 EVT
    participant PRC as MOD-07 PRC
    participant BKG as MOD-04 BKG
    participant MAP as MOD-03 MAP
    participant OB as Outbox relay
    participant WRM as MOD-05 WRM
    participant NOTI as MOD-14 Notification Center
    SCH->>EVT: Đợt đến starts_at, khóa FOR UPDATE SKIP LOCKED
    EVT->>EVT: Kiểm tra event PUBLISHED, tổ chức ACTIVE
    EVT->>PRC: Bảng giá của suất đã PUBLISHED?
    PRC-->>EVT: Có
    EVT->>BKG: API-BKG-021 prepareInventory
    BKG->>MAP: API-MAP-019 danh sách ghế của version
    MAP-->>BKG: Ghế, thuộc tính sellable, đánh dấu mặc định
    BKG->>BKG: INSERT performance_seats theo lô, ON CONFLICT DO NOTHING
    BKG-->>EVT: Thống kê AVAILABLE, BLOCKED, MAINTENANCE, RESERVED
    EVT->>EVT: TX phase hoạt động, performance ON_SALE, event ON_SALE, outbox
    OB->>WRM: catalog.performance.sales_opened
    WRM->>WRM: Bắt đầu cấp admission theo tốc độ cấu hình
    OB->>PRC: catalog.performance.sales_opened
    OB->>NOTI: catalog.sales_phase.opened
    NOTI-->>NOTI: Gửi thông báo mở bán cho người đăng ký
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Cấu hình hạng vé, ánh xạ ghế, chính sách, đợt"] --> B["Bảng giá DRAFT"]
    B --> C{"Giá động lần đầu hoặc đổi trần, sàn?"}
    C -- "Có" --> D["PENDING_APPROVAL, approval request"]
    D --> E{"Accountant khác người gửi duyệt?"}
    E -- "Từ chối" --> B
    E -- "Duyệt" --> F["Bảng giá PUBLISHED"]
    C -- "Không" --> F
    F --> G["Nộp duyệt và công khai sự kiện, WF-GEN-003"]
    G --> H{"Tới starts_at của đợt?"}
    H -- "Chưa" --> H
    H -- "Có" --> I{"Event PUBLISHED và bảng giá PUBLISHED?"}
    I -- "Không" --> I1["Không mở bán, cảnh báo Organizer"]
    I -- "Có" --> J{"Đã có performance_seats?"}
    J -- "Chưa" --> K["Sinh tồn kho theo lô"]
    K --> L{"Sinh đủ?"}
    L -- "Lỗi giữa chừng" --> K
    L -- "Đủ" --> M["Performance ON_SALE, event ON_SALE"]
    J -- "Có" --> M
    M --> N{"Hết đợt hiện tại?"}
    N -- "Còn đợt sau" --> O["SALES_PAUSED giữa hai đợt"]
    O --> H
    N -- "Đợt cuối hoặc tới giờ diễn" --> P["SALES_CLOSED"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Cấu hình đủ, sự kiện `PUBLISHED`, đến giờ | Bước 1–12 | Suất `ON_SALE`, ghế có trạng thái đúng |
| Alternative — không phòng chờ | Suất ít cầu, không cấu hình `queue_rooms` | MOD-04 không yêu cầu admission token | Khách vào chọn ghế trực tiếp |
| Alternative — đợt mã mời | Đợt loại mã mời | Khách nhập mã; so khớp hash | Chỉ người có mã giữ được ghế trong đợt |
| Alternative — vé mời/nội bộ | Hạng vé mời | Ghế `RESERVED`; Organizer phát hành (API-EVT-073 → MOD-04 API-BKG-032, FEAT-BKG-029, [WF-EVT-012](../06-modules/02-event-management/workflows.md)): đơn tổng 0 đi `PENDING_PAYMENT → PAID` không cần thanh toán (D7), ghế `RESERVED → SOLD`; số lượng lớn cần phê duyệt `INVITATION_ISSUANCE` | Không xuất hiện như ghế bán công khai |
| Failure — giá chưa sẵn sàng | Bảng giá còn `PENDING_APPROVAL` hoặc có ghế bán được chưa có giá khi đợt bắt đầu (BR-MAP-035) | MOD-02 không mở bán suất đó, cảnh báo Organizer và Accountant | Suất giữ `SCHEDULED` |
| Failure — chưa công khai | Sự kiện `APPROVED` nhưng chưa `PUBLISHED` khi đợt bắt đầu | Không mở bán (BR-EVT-014) | Cảnh báo Organizer |
| Failure — holdback xung đột | Holdback chạm ghế đã `HELD`/`SOLD` | `409 EVT_CAPACITY_BELOW_COMMITTED`, không khóa ghế nào | Cấu hình không lưu |
| Failure — sửa chính sách khi đang bán | Có suất `ON_SALE` | Bị chặn (BR-EVT-015), phải tạm dừng bán trước | Người mua cùng đợt chịu cùng luật |
| Cancellation | Organizer hủy đợt chưa bắt đầu | API-EVT-038 xóa đợt `SCHEDULED` | Không ảnh hưởng tồn kho |
| Alternative — đóng đợt sớm | Organizer đóng đợt đang mở (API-EVT-078) | Đóng đợt, chuyển vé còn lại nếu cấu hình (BR-EVT-053) | `SALES_PAUSED` hoặc `SALES_CLOSED` |
| Cancellation — tạm dừng | Organizer/Operator tạm dừng (theo suất API-EVT-025, cả sự kiện API-EVT-076) | `ON_SALE → SALES_PAUSED`; MOD-05 ngừng cấp lượt, MOD-04 từ chối hold mới, hold hiện có vẫn thanh toán được tới hạn | Tiếp tục bằng API-EVT-026 |
| Expiry | Hết `ends_at` của đợt | Đóng đợt, chuyển vé còn lại nếu cấu hình | `SALES_PAUSED` hoặc `SALES_CLOSED` |
| Recovery — sinh tồn kho lỗi | Lỗi giữa các lô INSERT | Không chuyển `ON_SALE`; gọi lại `prepareInventory` tiếp tục nhờ `ON CONFLICT DO NOTHING` | Idempotent |
| Recovery — scheduler dừng | Worker không chạy trong khoảng thời gian | Lần chạy sau xử lý mọi đợt quá hạn theo thứ tự thời gian; UPDATE `WHERE status = :from` nên không phát event trùng | Trạng thái đúng, trễ có giới hạn |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1–4 | `ticket_tiers`, `event_policies`, `sales_phases` (EVT) | INSERT/UPDATE cấu hình |
| 2, 4 | `tier_allocations`, `tier_quotas` (EVT, bảng nội bộ module) | INSERT/UPDATE ánh xạ ghế–hạng và quota |
| 5 | `price_tables`, `price_rules`, `price_history` (PRC) | INSERT `DRAFT`; UPDATE `PENDING_APPROVAL`/`PUBLISHED`; INSERT lịch sử khi giá đổi |
| 5 | `pricing_policies` (PRC, Phase 4) | `DRAFT → PENDING_APPROVAL → APPROVED → ACTIVE` |
| 5 | `approval_requests`, `approval_steps` (ACC) | INSERT/UPDATE khi giá cần duyệt |
| 6 | `promotions`, `vouchers` (EVT) | INSERT/UPDATE **cấu hình** (bộ đếm lượt dùng ở `pricing_usage_counters` của PRC — D18) |
| 7 | `queue_rooms` (WRM); `access_policies`, `quota_buckets` (FAE) | INSERT cấu hình |
| 10 | `performance_seats` (BKG) | INSERT theo lô với trạng thái khởi tạo ở bảng bước 10 |
| 11 | `sales_phases`, `performances`, `events` (EVT) | UPDATE `SCHEDULED → ON_SALE`; `PUBLISHED → ON_SALE` |
| 13 | `performances`, `events` (EVT) | UPDATE `ON_SALE ↔ SALES_PAUSED`, `→ SALES_CLOSED` |
| Mọi bước | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT cùng transaction |

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `identity.approval.requested` / `identity.approval.approved` / `identity.approval.rejected` | MOD-01 ACC | MOD-07 PRC, MOD-14 OPS | Bước 5, giá cần duyệt |
| `pricing.policy.approved` | MOD-07 PRC | MOD-14 OPS | Bước 5, chính sách giá được duyệt |
| `pricing.price.changed` | MOD-07 PRC | MOD-03 viewer (giá hiển thị), MOD-18 REC (vô hiệu cache điểm giá) | Công bố bảng giá làm giá đổi |
| `catalog.promotion.activated` | MOD-02 EVT | MOD-07 PRC (nạp điều kiện áp dụng), MOD-14 OPS | Bước 6 |
| `catalog.sales_phase.opened` / `catalog.sales_phase.closed` | MOD-02 EVT | MOD-05 WRM, MOD-16 FAE, MOD-14 OPS | Bước 11, 13 |
| `catalog.performance.sales_opened` | MOD-02 EVT | MOD-05 WRM, MOD-07 PRC, MOD-15 GSO, MOD-17 FRG, MOD-14 OPS | Bước 11 |
| `catalog.performance.sales_paused` | MOD-02 EVT | MOD-05 WRM (ngừng cấp lượt), MOD-04 BKG (từ chối hold mới), MOD-15 GSO (hủy/dừng batch) | Bước 13 |
| `catalog.performance.sales_closed` | MOD-02 EVT | MOD-05 WRM (đóng phòng), MOD-07 PRC (dừng giá động) | Bước 13 |

Sinh tồn kho không phát event cho từng ghế (khối lượng lớn); client đọc snapshot trạng thái ghế khi mở trang chọn ghế.

## 8. Xử lý lỗi và bù trừ

- Thứ tự an toàn: **sinh tồn kho trước, chuyển `ON_SALE` sau**. Không bao giờ có suất `ON_SALE` thiếu `performance_seats`.
- Sinh tồn kho idempotent theo khóa `(performance_id, map_seat_id)`; lô 5.000 ghế/transaction (đề xuất của MOD-04) để transaction không quá dài với sơ đồ lớn.
- Holdback: MOD-02 gọi MOD-04 khóa ghế trước, lưu cấu hình sau; nếu lưu MOD-02 lỗi → gọi bù mở khóa idempotent theo `requestId` (WF-EVT-003).
- Bảng giá công bố trong một transaction (trạng thái + lịch sử + outbox); lỗi → giữ `DRAFT`.
- Không có tiền thật phát sinh; không cần giao dịch bù trừ tài chính.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-001, INV-009 | Mỗi ghế một trạng thái hiệu lực; số ghế đang giữ/bán của hạng ≤ sức chứa hạng |
| Invariant | INV-008, INV-010 | Version sơ đồ bất biến; giá tính phía server |
| SoD | SOD-07 | Chính sách phân phối không đổi khi đợt đang diễn ra |
| Business rule | BR-EVT-005, BR-EVT-009, BR-EVT-010, BR-EVT-011, BR-EVT-013, BR-EVT-014, BR-EVT-015, BR-EVT-023, BR-EVT-030 | Chính sách có phiên bản; ghế đúng một hạng; sức chứa/holdback; mặc định chính sách bán; quy tắc đợt; điều kiện mở bán; đóng băng chính sách; tạm dừng khẩn cấp; đồng bộ trạng thái sự kiện–suất |
| Business rule | BR-EVT-049, BR-EVT-052, BR-EVT-053, BR-EVT-055, BR-EVT-059 | Vé mời; loại đợt; quota và chuyển vé còn lại; cấu hình khuyến mãi; phê duyệt khuyến mãi ngân sách lớn |
| Business rule | BR-PRC-002, BR-PRC-004, BR-PRC-013, BR-PRC-027, BR-PRC-031, BR-PRC-034 | Sàn ≤ giá ≤ trần; lịch sử giá append-only; bảng giá động/trần sàn duyệt qua engine MOD-01 (`PRICE_TABLE`); bảng giá đã công bố bất biến; thứ tự phân giải giá; chính sách giá chỉ áp dụng sau phê duyệt (`PRICING_POLICY`) |
| Business rule | BR-MAP-031, BR-MAP-035 | Trạng thái mặc định của ghế khi khởi tạo tồn kho; sẵn sàng giá theo suất |
| Business rule | BR-WRM-011, BR-FAE-002, BR-FAE-003 | Giờ mở phòng chờ; một policy mỗi đợt; không đổi policy khi đợt đang diễn ra |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-EVT-001, WF-EVT-003 (holdback), WF-EVT-004 (scheduler đợt mở bán), WF-EVT-011 (quota và chuyển vé còn lại), WF-EVT-012 (vé mời), WF-EVT-013 (khuyến mãi), WF-PRC-001 (phiên bản và duyệt bảng giá), WF-PRC-008 (phê duyệt chính sách định giá), WF-BKG-010 (khởi tạo tồn kho), WF-MAP-003, WF-WRM-006 (vòng đời phòng theo trạng thái bán), WF-FAE-001 (vòng đời policy) |
| Feature | FEAT-EVT-005, FEAT-EVT-006 Quản lý hạng vé, FEAT-EVT-007 Quản lý số lượng vé, FEAT-EVT-008 Chính sách bán vé, FEAT-EVT-009 Chính sách hoàn tiền, FEAT-EVT-010 Đợt mở bán, FEAT-EVT-028 Loại vé, FEAT-EVT-029 Vé mời, FEAT-EVT-030 Quyền của vé, FEAT-EVT-031 Loại đợt/quota/chuyển vé còn lại, FEAT-EVT-032 … FEAT-EVT-034 Khuyến mãi và mã giảm giá; FEAT-MAP-024, FEAT-MAP-032, FEAT-MAP-033; FEAT-PRC-001 Quản lý bảng giá, FEAT-PRC-005 Giá trần và giá sàn, FEAT-PRC-006 Khóa giá, FEAT-PRC-009, 011, 012 (giá nhóm/Early Bird/thành viên), FEAT-PRC-015, FEAT-PRC-016, FEAT-PRC-017, FEAT-PRC-026; FEAT-BKG-018 Khởi tạo tồn kho, FEAT-BKG-021 Phân bổ ghế theo đợt, FEAT-BKG-029 Phát hành vé mời; FEAT-WRM-011 Cấu hình phòng chờ; FEAT-FAE-008 Cấu hình chính sách |
| API | API-EVT-025, API-EVT-026, API-EVT-027, API-EVT-028 … API-EVT-038, API-EVT-072, API-EVT-073, API-EVT-076, API-EVT-077, API-EVT-078, API-EVT-079 … API-EVT-087; API-MAP-019, API-MAP-023; API-PRC-001 … API-PRC-004, API-PRC-006, API-PRC-007, API-PRC-008, API-PRC-026, API-PRC-029, API-PRC-037 (API-PRC-005 Deprecated (ADR-014) → engine MOD-01); API-ACC-077; API-BKG-014, API-BKG-021, API-BKG-032; API-WRM-007, API-WRM-009; API-FAE-001, API-FAE-004 |
| Screen | SCR-EVT-004, SCR-EVT-006, SCR-EVT-007, SCR-EVT-008, SCR-EVT-014, SCR-EVT-024, SCR-EVT-025, SCR-EVT-026; SCR-PRC-001, SCR-PRC-002, SCR-PRC-006, SCR-PRC-012, SCR-PRC-013; SCR-ACC-028; SCR-WRM-003; SCR-FAE-001 |

## 11. Ghi chú và quyết định mở

- Lý do khóa ghế theo MOD-04 v2: `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND`, `MAINTENANCE`; ghế khuất tầm nhìn là thuộc tính, ghế giữ cho phục hồi là trạng thái `RECOVERY_HOLD` (D3, D16).
- Tên loại phê duyệt khuyến mãi ngân sách lớn: MOD-02 dùng `PROMOTION_BUDGET` (BR-EVT-035, BR-EVT-059), loại này chưa có trong registry D9 của MOD-01 (BR-ACC-052) — cần MOD-01/MOD-02 thống nhất.
- Người duyệt `PRICE_TABLE`/`PRICING_POLICY`: MOD-07 giao Accountant (SCR-PRC-006 ở Finance Portal), còn policy mặc định đề xuất của MOD-01 (BR-ACC-054) ghi "Organizer khác người tạo" — module sở hữu (MOD-07) chốt; luồng này theo MOD-07.
- `SALES_CLOSED → ON_SALE` khi đợt sau mở lại theo D20; state machine MOD-02 hiện vẫn coi chuyển này không hợp lệ và chỉ vào `SALES_CLOSED` khi không còn đợt tương lai — cần MOD-02 đồng bộ.
