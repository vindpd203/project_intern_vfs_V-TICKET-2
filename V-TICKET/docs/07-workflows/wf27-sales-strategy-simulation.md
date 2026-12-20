# WF-GEN-027 — Mô phỏng chiến lược bán vé

> Đặc tả v2: **WF27** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M19 §19.1–19.4; bước "Mô phỏng sự kiện" của luồng ban tổ chức §VII.2). Module theo đặc tả: M07, M15, M17, M19.
> Trạng thái: **⬜ Not Started (Planned)**. Mọi số liệu kết quả trong file là **giả định**; mô phỏng không tạo dữ liệu vận hành (INV-012, [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-027 (spec WF27) |
| Module chính | MOD-19 TWN (digital twin, chạy kịch bản tất định), MOD-07 PRC (chính sách giá ở chế độ đánh giá thuần), MOD-15 GSO (chiến lược phân bổ), MOD-17 FRG (chỉ số phân mảnh) |
| Module liên quan | MOD-02 EVT (cấu hình sự kiện, đợt mở bán, chính sách bán), MOD-03 MAP (sơ đồ, chỉ đọc), MOD-05 WRM và MOD-16 FAE (chính sách hàng đợi), MOD-06 SSA (chiến lược chọn ghế), MOD-11 AIM (mô hình nhu cầu, tùy chọn), MOD-01 ACC (engine phê duyệt FEAT-ACC-028, loại `TWIN_CONFIG_PROMOTION`), MOD-14 OPS (Notification Center) |
| Actor | ROLE-03 Organizer (sự kiện của tổ chức mình); ROLE-08 Analyst; ROLE-04 Venue Manager (kịch bản đổi sơ đồ/sức chứa); ROLE-07 Operator (chính sách hàng đợi); ROLE-06 Accountant (duyệt chính sách giá khi áp dụng thật) |
| Trigger | Trước khi gửi kiểm duyệt/mở bán (§VII.2: "Mô phỏng sự kiện → Phương án phù hợp?"), hoặc giữa đợt bán để đánh giá thay đổi chiến lược cho đợt sau |
| Input | Snapshot chỉ-đọc của sự kiện: seat map version, hạng vé, bảng giá/chính sách giá, đợt mở bán, chính sách bán (hold TTL 300 giây, tối đa 6 vé/đơn); tập khách giả lập (phân khúc, cỡ nhóm, nhạy cảm giá/vị trí, tỷ lệ bỏ hàng đợi, tỷ lệ thanh toán thành công); biến thể kịch bản; **seed** |
| Điều kiện trước | Người dùng có quyền mô phỏng trong phạm vi tổ chức (BR-TWN-015); số ghế ≤ `simulation.max_seats` (BR-TWN-007) |
| Output | `sim.runs` `COMPLETED` + KPI; bảng so sánh kịch bản; phân tích quyết định `sim.decision_analyses`; báo cáo có nhãn "Kết quả mô phỏng giả định" (BR-TWN-035); (tùy chọn) `sim.config_promotions` — yêu cầu đưa cấu hình đã chọn sang sự kiện thật, qua phê duyệt |
| Phase | **Phase 5** (MOD-19). Thành phần dùng được sớm hơn: so sánh thuật toán GSO (Phase 3, WF-GSO-005), mô phỏng chính sách FAE (Phase 4). Chính sách FAE Weighted Lottery và Hybrid chỉ kích hoạt được từ Phase 5 vì cần mô phỏng MOD-19 (BR-FAE-016, quyết định D4) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Các bước

1. **Dựng twin** (đặc tả §19.1): TWN sao chép cấu hình sự kiện, sơ đồ, chính sách giá, cấu hình mở bán vào `sim.scenarios` — chỉ đọc từ vận hành (BR-TWN-001), không tham chiếu ghi.
2. **Cấu hình khách giả lập** (FEAT-TWN-015, API-TWN-023): phân khúc (tổng tỷ lệ = 100%, BR-TWN-008), phân bố cỡ nhóm 1–6, nhạy cảm giá/vị trí, tỷ lệ bỏ hàng đợi, tỷ lệ thanh toán thành công; sinh tất định từ seed, không PII (BR-TWN-024).
3. **Định nghĩa kịch bản** (§19.2): mỗi kịch bản đổi một nhóm tham số — thời gian giữ ghế, chính sách giá động (MOD-07), chiến lược tối ưu ghế (MOD-06 tuần tự vs MOD-15 toàn cục — FEAT-TWN-017, BR-TWN-026), giới hạn vé, chính sách hàng đợi (FIFO/lottery — MOD-16), tăng/giảm sức chứa (FEAT-TWN-016, BR-TWN-025), đóng một khu, đổi sơ đồ (chỉ trong mô hình, BR-TWN-018).
4. **Chạy** (API-TWN-009): `sim.runs` `CREATED → RUNNING → COMPLETED`; vòng lặp sự kiện rời rạc với PRNG có seed và đồng hồ mô phỏng (BR-TWN-002, BR-TWN-003). Chọn/phân bổ ghế gọi **cùng thư viện allocation** với vận hành (BR-TWN-005, ADR-009); giá tính bằng engine MOD-07 ở chế độ thuần, không ghi `price_history` (BR-TWN-020); MOD-17 tính số ghế lẻ, số cụm trống, số nhóm 2–6 người còn phục vụ được sau mỗi bước.
5. **So sánh** (API-TWN-018, SCR-TWN-006): 2–4 run cùng snapshot gốc (BR-TWN-012). Ví dụ kết quả **giả định** theo đặc tả §19.3:

   | Chỉ số | Kịch bản A | Kịch bản B | Kịch bản C |
   |---|---|---|---|
   | Thời gian giữ ghế | 5 phút | 3 phút | 7 phút |
   | Tỷ lệ lấp đầy | 91% | 95% | 87% |
   | Ghế lẻ | 420 | 180 | 610 |
   | Thời gian chờ | 15 phút | 9 phút | 22 phút |
   | Doanh thu | 45 tỷ | 47 tỷ | 43 tỷ |

6. **What-if** (API-TWN-019, SCR-TWN-007): đổi một tham số trên baseline, dùng lại seed (BR-TWN-013). **Dự báo rủi ro** (FEAT-TWN-019, API-TWN-024, SCR-TWN-009): chạy lặp 2–30 seed tất định (BR-TWN-029).
7. **Hỗ trợ quyết định** (§19.4, FEAT-TWN-018, FEAT-TWN-020, API-TWN-025, SCR-TWN-010): chi phí/lợi ích, rủi ro, tác động tới khách; xếp hạng 1–4 ứng viên minh bạch, tất định (BR-TWN-028, BR-TWN-030); xuất báo cáo (API-TWN-020, API-TWN-033) kèm seed, phiên bản engine, phiên bản thư viện allocation (BR-TWN-014). Lịch sử mô phỏng: FEAT-TWN-021, API-TWN-028, SCR-TWN-011.
8. **Chưa phù hợp** → quay lại cấu hình giá và chính sách (vòng lặp §VII.2).
9. **Đưa cấu hình được chọn sang sự kiện thật** (§19.4, FEAT-TWN-022, WF-TWN-007): Organizer (Operator chỉ với `QUEUE_POLICY`) gửi API-TWN-029 trên SCR-TWN-012 kèm `categories[]`, `reason`, `Idempotency-Key`. TWN kiểm tra drift so với `source_versions` (BR-TWN-032), trạng thái đích (BR-TWN-034), một yêu cầu mở mỗi (suất diễn, danh mục) (BR-TWN-033); hợp lệ → mỗi danh mục một `sim.config_promotions` `PENDING_APPROVAL` + một approval request MOD-01 `subject_type = TWIN_CONFIG_PROMOTION`, phát `twin.config.promotion_requested`. **Module đích** tự xác thực, giữ thay đổi `PENDING_APPROVAL` trong dữ liệu của mình và chỉ áp dụng sau `identity.approval.approved`, rồi báo kết quả qua API-TWN-034; TWN không ghi bảng vận hành (BR-TWN-031):
   - `SALES_POLICY` → MOD-02: TTL giữ ghế, tối đa vé/đơn, lịch đợt bán — chỉ khi suất chưa `ON_SALE` hoặc cho đợt mở bán sau (BR-EVT-015).
   - `PRICING` → MOD-07: lịch giá, tham số quy tắc giá động; bảng giá đã công bố bất biến (BR-PRC-027).
   - `QUEUE_POLICY` → MOD-05 / MOD-16: chính sách phân phối cho đợt sau — không đổi khi đợt đang chạy (SOD-07).
   - `SEAT_STRATEGY` → MOD-15 / MOD-06: cấu hình batch phân bổ cho đợt sau (bất biến khi batch `OPEN`, BR-GSO-024).
   - Thay đổi sơ đồ/sức chứa không chuyển qua luồng này — làm ở [WF-GEN-004](wf04-venue-seat-map-design.md) hoặc [WF-GEN-021](wf21-seat-map-change-after-sale.md).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor ORG as Organizer hoặc Analyst
    participant TWN as MOD-19 TWN
    participant ALG as Thư viện allocation GSO và SSA
    participant PRC as MOD-07 PRC chế độ thuần
    participant FRG as MOD-17 FRG
    participant SIM as Schema sim
    participant ACC as MOD-01 Approval
    actor AP as Người duyệt
    ORG->>TWN: Dựng twin từ snapshot sự kiện
    TWN->>SIM: INSERT sim.scenarios
    ORG->>TWN: Tạo kịch bản A, B, C với seed
    loop Mỗi run
        TWN->>SIM: sim.runs CREATED rồi RUNNING
        loop Mỗi sự kiện mô phỏng
            TWN->>PRC: Báo giá thuần
            TWN->>ALG: Chọn hoặc phân bổ ghế
            TWN->>FRG: Chỉ số phân mảnh
            TWN->>SIM: Append sim.run_events
        end
        TWN-->>ORG: simulation.run.completed
    end
    ORG->>TWN: So sánh A, B, C
    TWN-->>ORG: Bảng chênh lệch KPI
    ORG->>TWN: API-TWN-029 đưa kịch bản B sang sự kiện thật
    TWN->>TWN: Kiểm tra drift, trạng thái đích, yêu cầu trùng
    TWN->>ACC: Approval request TWIN_CONFIG_PROMOTION
    TWN-->>PRC: twin.config.promotion_requested
    PRC->>PRC: Lưu thay đổi PENDING_APPROVAL
    ACC->>AP: identity.approval.requested
    AP->>ACC: API-ACC-077 duyệt, khác người tạo
    ACC-->>TWN: identity.approval.approved
    ACC-->>PRC: identity.approval.approved
    PRC->>PRC: Áp dụng cấu hình
    PRC->>TWN: API-TWN-034 kết quả APPLIED
    TWN-->>ORG: Thông báo qua MOD-14
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Dựng twin từ snapshot"] --> B["Cấu hình khách giả lập"]
    B --> C["Định nghĩa kịch bản và seed"]
    C --> D["Chạy run"]
    D --> E{"Run COMPLETED?"}
    E -- "FAILED hoặc quá giới hạn" --> F["Xem lỗi, sửa kịch bản"]
    F --> C
    E -- "Có" --> G["So sánh, what-if"]
    G --> H{"Phương án phù hợp?"}
    H -- "Chưa" --> I["Điều chỉnh giá và chính sách"]
    I --> C
    H -- "Có" --> J{"Đưa sang sự kiện thật?"}
    J -- "Không" --> K["Lưu lịch sử, xuất báo cáo"]
    J -- "Có" --> L{"Drift, trạng thái đích sai hoặc đã có yêu cầu mở?"}
    L -- "Có" --> K2["409 hoặc 422, không tạo yêu cầu"]
    L -- "Không" --> N["TWIN_CONFIG_PROMOTION, module đích giữ PENDING_APPROVAL"]
    N --> O{"Phê duyệt?"}
    O -- "Duyệt" --> P{"Module đích áp dụng được?"}
    P -- "Có" --> P1["APPLIED"]
    P -- "Không" --> P2["APPLY_FAILED"]
    O -- "Từ chối" --> K
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Run hoàn tất, cấu hình được duyệt | Áp dụng ở module sở hữu |
| Alternative — chỉ phân tích | Không đưa sang sự kiện thật | Lưu run, báo cáo |
| Alternative — tạm dừng | Analyst tạm dừng xem trạng thái | `RUNNING ↔ PAUSED`; quá `simulation.max_pause_hours` → `CANCELLED` (BR-TWN-022) |
| Failure — kịch bản không hợp lệ | Tỷ lệ phân khúc sai, vượt giới hạn | 422 trước khi chạy |
| Failure — run lỗi/quá thời gian | Vượt `simulation.max_wall_clock_minutes` | `FAILED`, giữ seed và sự kiện cuối để tái lập (BR-TWN-021) |
| Failure — không tái lập được | Chạy lại cùng seed ra kết quả khác | Đánh dấu run không tất định, báo lỗi PoC-07 |
| Cancellation | Người dùng hủy | `CANCELLED`, giữ dữ liệu đã chạy |
| Expiry | Dữ liệu `sim.run_events` quá hạn lưu | Job xóa, giữ KPI tổng hợp (BR-TWN-019) |
| Recovery | Worker dừng giữa run | Chạy lại từ checkpoint (WF-TWN-005) |
| Failure — cấu hình nguồn đã đổi | Drift so với `source_versions` | 409 `TWN_PROMOTION_SOURCE_DRIFTED`, chạy lại mô phỏng trên snapshot mới |
| Failure — module đích từ chối sau duyệt | Vi phạm quy tắc module đích | `APPLY_FAILED` (EC-TWN-017) |
| Expiry — yêu cầu chuyển cấu hình | Suất chuyển `SALES_CLOSED`/`CANCELLED`/`POSTPONED` khi đang chờ | `EXPIRED` (EC-TWN-021) |

## 6. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| TWN | `sim.scenarios`, `sim.runs`, `sim.run_events`, `sim.decision_analyses`, `sim.config_promotions` | Chỉ schema `sim`; vòng đời run theo domain-model §3.13; promotion `PENDING_APPROVAL → APPROVED → APPLIED` / `APPLY_FAILED`, `REJECTED`, `CANCELLED`, `EXPIRED` |
| PRC | `pricing_policies`, `price_tables` | Thay đổi chờ duyệt sau `twin.config.promotion_requested`; áp dụng sau duyệt |
| EVT | `event_policies`, `sales_phases` | Phiên bản chính sách mới cho đợt sau |
| GSO / SSA | `allocation_objective_profiles`, `allocation_policies` | Cấu hình cho batch/đợt sau |
| WRM / FAE | `queue_rooms`, `access_policies` | Chính sách cho đợt sau |
| ACC | `approval_requests`, `approval_steps` | `TWIN_CONFIG_PROMOTION` |

## 7. Domain events

`simulation.run.completed` (TWN), `twin.config.promotion_requested` (TWN), `identity.approval.requested` / `approved` / `rejected` (ACC), `pricing.price.changed` (PRC, khi bảng giá mới có hiệu lực). Nội bộ TWN: `twin.config.promotion_applied` / `failed` / `rejected` / `cancelled` / `expired`.

## 8. Phê duyệt

- Chạy mô phỏng không cần phê duyệt (không tác dụng phụ thật — BR-TWN-006).
- Đưa cấu hình sang sự kiện thật luôn qua MOD-01 với `subject_type = TWIN_CONFIG_PROMOTION` (registry D9; BR-TWN-031, PERM-TWN-014 "Approval Required"); quyết định qua API-ACC-077; người duyệt khác người tạo (BR-ACC-053). Người duyệt cụ thể theo approval policy MOD-01 (API-ACC-080) — chưa có giá trị mặc định trong BR-ACC-054, xem §12.

## 9. Xử lý lỗi và bù trừ

- TWN không có quyền DB ghi schema vận hành (INV-012); lỗi trong mô phỏng không lan sang vận hành.
- `twin.config.promotion_requested` được consumer xử lý idempotent theo `scenarioId` + `runId`; bản nháp trùng bị bỏ qua.
- Cấu hình áp dụng sai → module sở hữu tạo phiên bản mới (bảng giá đã công bố bất biến, BR-PRC-027).

## 10. Quy tắc và invariant liên quan

INV-012 · SOD-07 · BR-TWN-001, BR-TWN-002, BR-TWN-003, BR-TWN-005, BR-TWN-006, BR-TWN-012, BR-TWN-013, BR-TWN-014, BR-TWN-018, BR-TWN-020, BR-TWN-024, BR-TWN-025, BR-TWN-026, BR-TWN-028, BR-TWN-029, BR-TWN-030, BR-TWN-031, BR-TWN-032, BR-TWN-033, BR-TWN-034, BR-TWN-035 · BR-ACC-053 · BR-PRC-013, BR-PRC-027 · BR-EVT-015 · BR-GSO-023, BR-GSO-024, BR-GSO-025 · BR-FAE-015, BR-FAE-016.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TWN-001, WF-TWN-002, WF-TWN-004, WF-TWN-005, WF-TWN-006, WF-TWN-007, WF-ACC-013, WF-PRC-001, WF-PRC-002, WF-GSO-005, WF-FRG-001, WF-FRG-002, WF-FAE-001 |
| Feature | FEAT-TWN-001, FEAT-TWN-002, FEAT-TWN-003, FEAT-TWN-004, FEAT-TWN-005, FEAT-TWN-006, FEAT-TWN-008, FEAT-TWN-011, FEAT-TWN-012, FEAT-TWN-013, FEAT-TWN-014, FEAT-TWN-015 → FEAT-TWN-022, FEAT-ACC-028, FEAT-PRC-001, FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004, FEAT-GSO-010, FEAT-FRG-004, FEAT-FRG-005, FEAT-FRG-006, FEAT-FAE-009 |
| API | API-TWN-001, API-TWN-007, API-TWN-009, API-TWN-017, API-TWN-018, API-TWN-019, API-TWN-020, API-TWN-023, API-TWN-024, API-TWN-025, API-TWN-028, API-TWN-029, API-TWN-030, API-TWN-032, API-TWN-033, API-TWN-034, API-ACC-077, API-PRC-001, API-GSO-017, API-GSO-018, API-FRG-008, API-FAE-017 |
| Màn hình | SCR-TWN-001 → SCR-TWN-012, SCR-GSO-007 |
| Thuật toán | [simulation.md](../11-algorithms/simulation.md), [dynamic-pricing.md](../11-algorithms/dynamic-pricing.md), [global-optimization.md](../11-algorithms/global-optimization.md) |

## 12. Quyết định mở

- Người duyệt mặc định của policy `TWIN_CONFIG_PROMOTION` chưa có trong BR-ACC-054 (MOD-01); các module đích (MOD-02, MOD-05, MOD-06, MOD-07, MOD-15, MOD-16) chưa mô tả consumer `twin.config.promotion_requested` / lời gọi API-TWN-034.
- Organizer flow đặt "Mô phỏng sự kiện" trước "Gửi kiểm duyệt" ở Phase 1, nhưng MOD-19 thuộc Phase 5 — trước Phase 5 bước này được bỏ qua (theo lộ trình 5 phase).

## Liên kết

[overall-flows.md](overall-flows.md) · [WF-GEN-005](wf05-sales-configuration.md) · [WF-GEN-010](wf10-global-seat-optimization.md) · [MOD-19 workflows](../06-modules/19-event-digital-twin/workflows.md) · [MOD-07 workflows](../06-modules/07-dynamic-pricing/workflows.md)
