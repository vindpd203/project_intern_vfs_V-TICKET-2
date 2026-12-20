# WF-GEN-021 — Thay đổi sơ đồ sau khi bán vé

> Đặc tả v2: **WF21** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md)). Module theo đặc tả: M03, M12, M15.
> Trạng thái: **⬜ Not Started (Planned)**. Tên bảng, trạng thái theo [domain-model.md](../08-system-design/domain-model.md); quy tắc đánh số theo [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md).
> Luồng này mô tả **yêu cầu thay đổi, phê duyệt và gắn lại version**; khi có vé đã bán bị ảnh hưởng, phần xử lý khách hàng chạy ở [WF-GEN-022](wf22-bulk-reallocation.md) và phải **xong trước** khi gắn lại version (BR-EVT-062, BR-MAP-038).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-021 (spec WF21) |
| Module chính | MOD-03 MAP (diff, đánh giá tác động, `seat_map_change_requests`), MOD-12 RCV (incident `SEAT_MAP_CHANGE`, FEAT-RCV-024), MOD-15 GSO (bộ giải ghép ghế thay thế toàn cục) |
| Module liên quan | MOD-01 ACC (engine phê duyệt chung FEAT-ACC-028), MOD-02 EVT (tạm dừng bán, gắn lại version — WF-EVT-016), MOD-04 BKG (tồn kho `performance_seats`), MOD-09 TKT (khóa/phát hành lại vé), MOD-17 FRG (snapshot `PRE_CHANGE`/`POST_CHANGE`), MOD-14 OPS (Notification Center) |
| Actor | ROLE-04 Venue Manager hoặc ROLE-03 Organizer (tạo yêu cầu); người phê duyệt theo policy `SEAT_MAP_CHANGE` (§8); ROLE-07 Operator (bước đánh giá tác động phục hồi, lập phương án); ROLE-02 Customer (nhận thông báo/offer) |
| Trigger | Bố cục thực tế thay đổi khi suất diễn đã có ghế `HELD`/`PAYMENT_PENDING`/`SOLD`: dời sân khấu, thêm/bớt hàng, chuyển một khu thành khu kỹ thuật, giảm sức chứa theo yêu cầu an toàn |
| Input | `newVersionId` (V2 `PUBLISHED`), `performanceIds` (các suất dùng V1), `reason`, `incidentId?`, bằng chứng (biên bản địa điểm, ảnh) |
| Điều kiện trước | Suất diễn ở `ON_SALE`, `SALES_PAUSED` hoặc `SALES_CLOSED` (chưa `IN_PROGRESS`); V2 cùng seat map với V1; V2 validate 0 lỗi (BR-MAP-018); `seat_key` ổn định giữa hai version (BR-MAP-012); chưa có yêu cầu mở khác cho seat map (BR-MAP-038) |
| Output | (a) Yêu cầu `APPLIED`: suất gắn V2, `performance_seats` đồng bộ, bán lại bình thường; (b) như (a) sau khi phương án MOD-12 đã thực thi cho khách bị ảnh hưởng (WF-GEN-022); (c) yêu cầu `REJECTED`/`CANCELLED`, suất giữ V1 |
| Phase | Đánh giá tác động: Phase 2 (FEAT-MAP-025). Bộ giải ghép ghế: Phase 3 (MOD-15). Xử lý khách bị ảnh hưởng: **Phase 4** (MOD-12, FEAT-RCV-024). Trước Phase 4, yêu cầu có kết quả `RECOVERY_REQUIRED` không thể áp dụng (EVT trả `EVT_SEAT_MAP_REBIND_NOT_READY`) — chỉ `REBIND_ALLOWED` được gắn lại |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Các bước

1. **Tạo version mới.** Venue Manager/Organizer clone V1 thành draft (WF-MAP-003) hoặc khôi phục version cũ (FEAT-MAP-034), chỉnh sửa trong Seat Map Studio (`/organizer/studio/...`), validate và publish V2 (FEAT-MAP-023). V2 `PUBLISHED` bất biến (INV-008) nhưng **chưa gắn** vào suất diễn nào.
2. **Đánh giá tác động.** MAP chạy diff theo `seat_key` (API-MAP-015) rồi đánh giá tác động (API-MAP-018, SCR-MAP-010, BR-MAP-013). Mỗi ghế được phân loại: `unchanged`, `relabeled`, `moved`, `categoryChanged`, `removed`, `added`. MAP đọc trạng thái tồn kho từ BKG; BKG không trả lời → 503, không ra quyết định (fail-closed, WF-MAP-004).
3. **Phân loại kết quả** (BR-MAP-038 chi tiết ở BR-MAP-013):
   - `REBIND_ALLOWED`: ghế bị ảnh hưởng chỉ ở `AVAILABLE`/`BLOCKED`/`MAINTENANCE`/`RESERVED` (ghế `RESERVED` kèm cảnh báo để Organizer xử lý vé mời chưa phát hành).
   - `RECOVERY_REQUIRED`: có ít nhất một ghế `HELD`/`PAYMENT_PENDING`/`SOLD`/`RECOVERY_HOLD` bị xóa, di chuyển, đổi nhãn, đổi hạng hoặc vùng giá. Ghế khách đã mua chỉ được đổi qua MOD-12 (INV-011); ghế cùng `seat_key` và cùng hạng không coi là đổi ghế (BR-RCV-032).
4. **Tạo yêu cầu thay đổi** (API-MAP-025, SCR-MAP-016, WF-MAP-008): MAP INSERT `seat_map_change_requests` `PENDING_APPROVAL`, tạo approval request ở MOD-01 với `subject_type = SEAT_MAP_CHANGE` (`identity.approval.requested`) và phát `venue.seat_map_version.change_requested` (kèm `performanceIds`, tóm tắt tác động).
5. **Phản ứng ngay với yêu cầu** (trước khi duyệt, **không** phong tỏa ghế):
   - EVT khóa đổi hạng vé/holdback của các suất liên quan tới khi yêu cầu kết thúc (BR-EVT-062).
   - GSO hủy batch phân bổ chưa commit của suất (`SEAT_MAP_CHANGE_PENDING`, BR-GSO-028, WF-GSO-006).
   - Phase 4: RCV tạo incident `SEAT_MAP_CHANGE` (nguồn `SYSTEM`) ở `ASSESSING`, lưu `impact_assessments.map_diff` và dự toán chi phí (FEAT-RCV-024, WF-RCV-008); người duyệt xem tại SCR-RCV-012 (API-RCV-033).
6. **Phê duyệt** (API-ACC-077 tại hộp phê duyệt SCR-ACC-029 / SCR-ACC-030). Người tạo không được tự duyệt (BR-ACC-053).
   - **Từ chối** (`identity.approval.rejected`): yêu cầu `REJECTED`, incident `DISMISSED` (`CHANGE_REJECTED`), suất giữ V1; V2 có thể archive nếu không suất nào dùng (WF-MAP-007).
   - **Duyệt** (`identity.approval.approved`): yêu cầu `APPROVED`.
7. **Xử lý khách bị ảnh hưởng** (chỉ khi `RECOVERY_REQUIRED`, Phase 4): RCV xác nhận incident, khóa ghế bị xóa/đổi hạng có khách (`SOLD → BLOCKED`, `block_reason = INCIDENT`, `booking.seat.blocked`; vé vẫn hợp lệ), khóa vé (`ticket.ticket.locked`, `lock_reason = RECOVERY`) và chạy [WF-GEN-022](wf22-bulk-reallocation.md): bộ giải MOD-15 ghép **toàn bộ** booking bị ảnh hưởng với ghế tồn tại ở cả hai version, không di chuyển ghế `SOLD`/`HELD` hợp lệ khác; phương án qua phê duyệt `RECOVERY_PLAN` riêng (SOD-02) và thực thi. Khi không còn ghế bán bị ảnh hưởng, RCV báo "có thể gắn lại version".
8. **Gắn lại version** (API-EVT-091, WF-EVT-016, BR-EVT-062): EVT gọi `getApprovedChangeRequest` của MAP; điều kiện (1) yêu cầu `APPROVED` cho đúng suất và `newVersionId`, (2) phương án MOD-12 đã thực thi nếu `RECOVERY_REQUIRED`. Một transaction: suất `ON_SALE → SALES_PAUSED` (`pause_reason = SEAT_MAP_CHANGE`), cập nhật `seat_map_version_id`, `seat_map_change_request_id`, `seat_map_rebound_at`, outbox `catalog.performance.seat_map_rebound` (nội bộ). BKG đồng bộ `performance_seats` theo `seat_key`: `unchanged`/`relabeled` giữ trạng thái và trỏ sang `map_seat` của V2; `added` INSERT ở trạng thái mặc định của `map_seats` (thường `AVAILABLE`); `removed` giữ dòng ở `BLOCKED` (§12). EVT gọi `confirmChangeApplied` → yêu cầu `APPLIED`.
9. **Sau khi gắn.** FRG tạo snapshot `POST_CHANGE` (WF-FRG-001); `fragmentation.alert.raised` nếu khu vực sau thay đổi có rủi ro cao. Organizer mở bán lại (API-EVT-026, `catalog.performance.sales_opened`).
10. **Thông báo.** MOD-14 gửi thông báo "thay đổi sự kiện" tới chủ vé hiện tại (INV-007) của ghế `relabeled` (TKT phát hành lại vé với nhãn mới, `ticket.ticket.reissued`); khách bị đổi ghế nhận offer ở WF-GEN-022.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor VM as Venue Manager hoặc Organizer
    participant MAP as MOD-03 MAP
    participant BKG as MOD-04 BKG
    participant ACC as MOD-01 ACC Approval
    actor AP as Người phê duyệt
    participant RCV as MOD-12 RCV
    participant EVT as MOD-02 EVT
    VM->>MAP: API-MAP-025 tạo yêu cầu V2 cho các suất
    MAP->>BKG: Đọc trạng thái ghế bị ảnh hưởng
    BKG-->>MAP: Trạng thái theo seat_key
    MAP->>ACC: Approval request SEAT_MAP_CHANGE
    MAP-->>RCV: venue.seat_map_version.change_requested
    MAP-->>EVT: venue.seat_map_version.change_requested
    RCV->>RCV: Incident SEAT_MAP_CHANGE ASSESSING, không phong tỏa
    AP->>ACC: API-ACC-077 duyệt
    ACC-->>MAP: identity.approval.approved
    MAP->>MAP: Yêu cầu APPROVED
    alt RECOVERY_REQUIRED
        ACC-->>RCV: identity.approval.approved
        RCV->>BKG: Khóa ghế bị ảnh hưởng, BLOCKED INCIDENT
        Note over RCV: WF-GEN-022, phương án RECOVERY_PLAN duyệt riêng và thực thi
        RCV-->>VM: Có thể gắn lại version
    end
    VM->>EVT: API-EVT-091 gắn lại version
    EVT->>MAP: getApprovedChangeRequest
    MAP-->>EVT: APPROVED, newVersionId
    EVT->>EVT: SALES_PAUSED, gắn V2, catalog.performance.seat_map_rebound
    EVT-->>BKG: Đồng bộ performance_seats theo seat_key
    EVT->>MAP: confirmChangeApplied
    MAP->>MAP: Yêu cầu APPLIED
    VM->>EVT: API-EVT-026 mở bán lại
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["V2 PUBLISHED, chọn suất diễn"] --> B["Diff theo seat_key"]
    B --> C{"BKG trả trạng thái ghế?"}
    C -- "Không" --> X["503, không quyết định"]
    C -- "Có" --> D{"Ghế bị ảnh hưởng ở HELD, PAYMENT_PENDING, SOLD, RECOVERY_HOLD?"}
    D -- "Không" --> E["REBIND_ALLOWED"]
    D -- "Có" --> G["RECOVERY_REQUIRED"]
    E --> H{"Phê duyệt SEAT_MAP_CHANGE?"}
    G --> H
    H -- "Từ chối" --> R["REJECTED, giữ V1"]
    H -- "Duyệt" --> J{"RECOVERY_REQUIRED?"}
    J -- "Không" --> K["API-EVT-091 gắn V2, APPLIED"]
    J -- "Có" --> F{"Đã có MOD-12 (Phase 4)?"}
    F -- "Chưa" --> N["Không gắn được, EVT_SEAT_MAP_REBIND_NOT_READY"]
    F -- "Có" --> L["WF-GEN-022: phương án duyệt và thực thi"]
    L --> M{"Còn ghế bán bị ảnh hưởng?"}
    M -- "Không" --> K
    M -- "Có" --> L
    K --> O["Mở bán lại"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Không ghế đã bán bị ảnh hưởng | Duyệt → gắn V2 → mở bán lại; FRG snapshot mới |
| Alternative — có ghế bị ảnh hưởng | `RECOVERY_REQUIRED` | Duyệt → WF-GEN-022 → gắn V2 sau khi phương án thực thi |
| Alternative — chỉ đổi nhãn | Ghế `SOLD` chỉ `relabeled` | Phát hành lại vé với nhãn mới (`ticket.ticket.reissued`), thông báo khách, không đổi trạng thái ghế |
| Alternative — nhiều suất dùng chung V1 | `performanceIds` nhiều suất | EVT gắn lại từng suất; lỗi một suất → yêu cầu vẫn `APPROVED`, EVT thử lại suất đó (WF-MAP-008) |
| Failure — BKG/MAP/ACC lỗi khi tạo yêu cầu | Timeout, 5xx | 503, rollback, không có yêu cầu; người dùng thử lại |
| Failure — đã có yêu cầu mở | Yêu cầu `PENDING_APPROVAL`/`APPROVED` chưa áp dụng cho seat map | 409 `MAP_CHANGE_REQUEST_EXISTS` |
| Failure — gắn lại khi chưa đủ điều kiện | Không có yêu cầu `APPROVED` / phương án MOD-12 chưa xong | 409 `EVT_SEAT_MAP_LOCKED` / `EVT_SEAT_MAP_REBIND_NOT_READY` |
| Cancellation | Người tạo hủy yêu cầu còn chờ (API-MAP-027) | Yêu cầu `CANCELLED`, approval request hủy; V2 không gắn |
| Expiry | Suất bắt đầu (`IN_PROGRESS`) trước khi áp dụng (EC-MAP-029); suất còn < `recovery.min_lead_time_minutes` (BR-RCV-004) | Yêu cầu `CANCELLED`; với lead time ngắn chỉ còn phương án hoàn tiền cho booking bị ảnh hưởng |
| Recovery | Lỗi giữa chừng khi gắn lại | Transaction EVT rollback: giữ V1, suất vẫn `SALES_PAUSED`; `confirmChangeApplied` idempotent, chạy lại an toàn |

## 6. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| MAP | `seat_map_versions`, `map_seats`, `map_sections`, `map_rows` | V2 `DRAFT → PUBLISHED`; V1 giữ `PUBLISHED`, `→ ARCHIVED` khi không còn suất dùng |
| MAP | `seat_map_change_requests` | `PENDING_APPROVAL → APPROVED → APPLIED`; hoặc `REJECTED`/`CANCELLED` |
| ACC | `approval_requests`, `approval_steps` | Yêu cầu `SEAT_MAP_CHANGE` và quyết định |
| EVT | `performances` | `ON_SALE ↔ SALES_PAUSED` (`pause_reason = SEAT_MAP_CHANGE`); `seat_map_version_id`, `seat_map_change_request_id`, `seat_map_rebound_at` |
| BKG | `performance_seats`, `seat_holds` | `BLOCKED` lý do `INCIDENT` (khi phục hồi); đồng bộ theo `seat_key`; INSERT ghế `added`; tăng `version` |
| RCV | `incidents`, `impact_assessments`, `affected_bookings` | Incident `SEAT_MAP_CHANGE` (Phase 4) |
| TKT | `tickets` | `ISSUED → LOCKED` (RECOVERY); vé `relabeled`: phát hành lại |
| FRG | `fragmentation_snapshots` | Snapshot `PRE_CHANGE`/`POST_CHANGE` |
| GSO | `allocation_batches` | Batch chưa commit của suất `CANCELLED` (`SEAT_MAP_CHANGE_PENDING`) |
| Shared kernel | `audit_logs`, `domain_events`, `outbox_messages` | Mọi bước ghi |

## 7. Domain events

| Event | Phát bởi | Tiêu thụ |
|---|---|---|
| `venue.seat_map_version.published` | MAP | EVT |
| `venue.seat_map_version.change_requested` | MAP | EVT, RCV, GSO, OPS |
| `identity.approval.requested` / `approved` / `rejected` | ACC | MAP, RCV |
| `catalog.performance.seat_map_rebound` (nội bộ EVT) | EVT | BKG, RCV, MAP |
| `catalog.performance.sales_paused` / `sales_opened` | EVT | WRM, BKG, GSO, FAE |
| `booking.seat.blocked` | BKG | RCV, EVT (projection), FRG |
| `recovery.incident.reported` | RCV | PAY (freeze escrow), OPS |
| `ticket.ticket.locked`, `ticket.ticket.reissued` | TKT | OPS (thông báo) |
| `fragmentation.alert.raised` | FRG | EVT, Operations Center |

## 8. Phê duyệt (MOD-01)

Đặc tả v2 mục V.4 "Phê duyệt thay đổi sơ đồ đã mở bán". Loại phê duyệt `SEAT_MAP_CHANGE` (registry MOD-01, quyết định D9) qua engine chung (FEAT-ACC-028, WF-ACC-013). Policy mặc định đề xuất theo BR-ACC-054:

| Cấp | Người duyệt | Hộp phê duyệt |
|---|---|---|
| 1 | Organizer của sự kiện (khác người tạo yêu cầu) | SCR-ACC-029 |
| 2 | ROLE-07 Operator — đánh giá tác động phục hồi | SCR-ACC-030 |

Loại rủi ro cao: không cấu hình xuống 1 cấp. Luôn áp dụng: người đề xuất ≠ người duyệt (BR-ACC-053); Admin/Super Admin không vượt INV-008, INV-011 (BR-MAP-019). Phương án phục hồi cho khách bị ảnh hưởng được duyệt riêng (`RECOVERY_PLAN`, WF-GEN-022).

## 9. Xử lý lỗi và bù trừ

- Mọi lệnh liên module gửi `Idempotency-Key` dẫn xuất từ `changeRequestId` + bước; consumer `change_requested` idempotent theo `changeRequestId`.
- Không bao giờ sửa V1 tại chỗ; quay lại = khôi phục V1 thành draft mới (FEAT-MAP-034) và đi qua một yêu cầu thay đổi mới có duyệt.
- Phương án phục hồi thực thi xong nhưng gắn lại lỗi: ghế cũ đã `BLOCKED INCIDENT`, suất `SALES_PAUSED` — an toàn; Organizer gọi lại API-EVT-091.
- Khách đã `CHECKED_IN` không xuất hiện vì luồng chỉ chạy trước `IN_PROGRESS`.

## 10. Quy tắc và invariant liên quan

INV-001, INV-002, INV-008, INV-009, INV-011, INV-013 · BR-MAP-001, BR-MAP-003, BR-MAP-012, BR-MAP-013, BR-MAP-018, BR-MAP-019, BR-MAP-022, BR-MAP-038 · BR-EVT-008, BR-EVT-062, BR-EVT-023 · BR-RCV-001, BR-RCV-004, BR-RCV-032 · BR-GSO-026, BR-GSO-028 · BR-ACC-053, BR-ACC-054.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-MAP-003, WF-MAP-004, WF-MAP-007, WF-MAP-008, WF-EVT-016, WF-ACC-013, WF-BKG-009, WF-RCV-008, WF-GSO-006, WF-FRG-001 |
| Feature | FEAT-MAP-019, FEAT-MAP-023, FEAT-MAP-025, FEAT-MAP-034, FEAT-EVT-005, FEAT-ACC-028, FEAT-ACC-029, FEAT-BKG-016, FEAT-RCV-024, FEAT-GSO-003 |
| API | API-MAP-015, API-MAP-018, API-MAP-025, API-MAP-026, API-MAP-027, API-EVT-091, API-EVT-025, API-EVT-026, API-ACC-077, API-RCV-033 |
| Màn hình | SCR-MAP-005, SCR-MAP-010, SCR-MAP-016, SCR-ACC-029, SCR-ACC-030, SCR-RCV-012 |
| Permission | PERM-MAP-011, PERM-MAP-015, PERM-MAP-016, PERM-EVT-016, PERM-ACC-052, PERM-RCV-029 |

## 12. Quyết định mở

- Ghế `removed` giữ dòng `performance_seats` (trỏ `map_seat` của V1) hay chuyển sang bảng lịch sử — ảnh hưởng ràng buộc FK với version đang gắn.
- Ngưỡng coi `moved` là "đổi ghế": BR-RCV-032 coi ghế cùng `seat_key` và cùng hạng là không đổi ghế, trong khi BR-MAP-038 xếp mọi ghế bán bị di chuyển/đổi nhãn vào `RECOVERY_REQUIRED` — cần MAP/RCV thống nhất.

## Liên kết

[WF-GEN-004](wf04-venue-seat-map-design.md) · [WF-GEN-022](wf22-bulk-reallocation.md) · [overall-flows.md](overall-flows.md) · [MOD-03 workflows](../06-modules/03-seat-map-engine/workflows.md) · [MOD-12 workflows](../06-modules/12-adaptive-recovery/workflows.md) · [business-invariants.md](../03-business-analysis/business-invariants.md)
