# Workflows — MOD-06 SSA

> Luồng end-to-end liên module (đặc tả v2 mục VI):
> - WF09 (WF-GEN-009) [Đề xuất ghế tự động](../../07-workflows/wf09-seat-recommendation.md) — MOD-06, MOD-17, MOD-18: SSA sinh và xếp hạng phương án (WF-SSA-001, 002, 007, 008), MOD-17 đánh giá tác động phân mảnh, MOD-18 hiển thị giải thích từ mã lý do.
> - WF10 (WF-GEN-010) [Tối ưu phân bổ ghế toàn cục](../../07-workflows/wf10-global-seat-optimization.md) — MOD-06, MOD-15, MOD-17: SSA chỉ cung cấp thư viện (`findCandidateBlocks`, `scoreBlock`) cho MOD-15 (UC-SSA-007).
> - WF08 (WF-GEN-008) [Chọn ghế thủ công](../../07-workflows/wf08-manual-seat-selection.md): SSA chỉ tham gia khi khách bấm "Đánh giá lựa chọn" (UC-SSA-003) hoặc khi gợi ý bị tạm dừng (WF-SSA-006 → khách chọn tay).
> - WF11 (WF-GEN-011) [Giữ và nhả ghế](../../07-workflows/wf11-seat-hold-release.md): bước giữ ghế sau WF-SSA-001/007 do MOD-04 thực hiện.
> SSA không ghi `performance_seats`; cột "DB changes" chỉ gồm bảng của SSA.

| WF | Tên | Loại | Actor | Trigger |
|---|---|---|---|---|
| WF-SSA-001 | Gợi ý thành công và giữ ghế | Thành công, liên module | Customer | Bấm "Tìm ghế" |
| WF-SSA-002 | Không có khối liền: tách nhóm / nới ràng buộc | Thay thế | Customer | Không có cửa sổ khả thi |
| WF-SSA-003 | Gợi ý lỗi thời khi giữ ghế | Thất bại → phục hồi | Customer, MOD-04 | `BKG_SEAT_UNAVAILABLE` |
| WF-SSA-004 | Hết thời gian tính / lỗi snapshot | Thất bại, phục hồi | Hệ thống | Vượt `ssa_timeout_ms` hoặc snapshot lỗi |
| WF-SSA-005 | Cập nhật chính sách phân bổ | Thành công, hủy | Organizer | Lưu policy |
| WF-SSA-006 | Tạm dừng và mở lại gợi ý | Phục hồi vận hành, hết hạn | Operator, Organizer | Cảnh báo tải/lỗi |
| WF-SSA-007 | Kiểm tra lại trước khi giữ | Thành công / thất bại → thay thế | Customer, MOD-04 | Bấm "Giữ ghế này" |
| WF-SSA-008 | Phương án thay thế | Thay thế | Customer | Bấm "Xem phương án khác" |

---

## WF-SSA-001 — Gợi ý thành công và giữ ghế

| Trường | Nội dung |
|---|---|
| Actor / Trigger | Customer / bấm "Tìm ghế" trên SCR-SSA-001 |
| Input | `quantity`, `budgetVnd`, `perTicketBudgetVnd`, `tierIds`, `sectionIds`, `maxStageDistanceM`, `selectionMode`, cờ ưu tiên, `accessibilityCount`, `accessibilityType`, `allowSplit`, admission token |
| DB changes | INSERT `allocation_requests` (`SUGGESTED`) + `allocation_results`; khi nhận `booking.hold.created` → UPDATE `allocation_requests.status=HELD`, `hold_id`, `selected_result_id` |
| Events | Consume `booking.hold.created` (payload có `allocationRequestId`, `optionId`) |
| Output | Phương án → hold `CUSTOMER` (MOD-04) → checkout |
| Failure handling | Log ghi đồng bộ bằng một multi-row INSERT (đề xuất — xem [technical-design.md §6](technical-design.md#6-transaction--persistence)). Ghi log lỗi không chặn response: trả phương án với `requestId=null`, `comparable=false` (UI so sánh phía client, không gọi API-SSA-004); log thiếu chấp nhận được vì không phải dữ liệu giao dịch |

```mermaid
flowchart TD
    A["Khách nhập k, ngân sách, sở thích"] --> B{"Guard: quyền, ON_SALE, admission, rate limit, suspension"}
    B -- "Không đạt" --> X["Trả lỗi 403/409/429/503"]
    B -- "Đạt" --> C["Lấy snapshot (≤ 1 giây) + static score"]
    C --> D["Sliding window + prefix sum"]
    D --> E{"Có cửa sổ khả thi?"}
    E -- "Không" --> W2["WF-SSA-002"]
    E -- "Có" --> F["Chấm điểm S, chính sách ghế lẻ, top-K"]
    F --> G["Đa dạng hóa trong ε, sắp xếp tất định"]
    G --> H["Ghi log + trả options, expiresAt"]
    H --> I["Khách chọn phương án"]
    I --> R{"Kiểm tra lại ghế (API-SSA-013)"}
    R -- "SOME_UNAVAILABLE" --> W7["WF-SSA-007: phương án thay thế"]
    R -- "ALL_AVAILABLE" --> J["MOD-04: tạo hold (Idempotency-Key)"]
    J -- "Thành công" --> K["booking.hold.created → status HELD"]
    J -- "BKG_SEAT_UNAVAILABLE" --> W3["WF-SSA-003"]
```

## WF-SSA-002 — Không có khối liền: tách nhóm / nới ràng buộc

Nếu allowSplit=true, preferTogether=false và chế độ cho phép, chạy nhánh sinh khối tách cả khi có khối liền. Hai loại cùng vào hai heap của [SSA §5](algorithms.md), chọn AVOID trước phá hòa.

| Bước | Hành động | Rẽ nhánh |
|---|---|---|
| 1 | Quét không ra cửa sổ liền nào | — |
| 2 | `allowSplit=true`, k ≥ 2 và chế độ không ép `allowSplit=false` (`FAMILY`, `ACCESSIBILITY`)? | Có → bước 3; Không → bước 5 |
| 3 | Sinh các dạng tách cho phép (BR-SSA-031): `SAME_ROW_AISLE`, `TWO_ROWS` (cùng section, lệch cột ≤ 2), `MULTI_ROW` (chỉ `GROUP`), thỏa B, `perTicketBudgetVnd`, a | Có kết quả → bước 4; không → bước 5 |
| 4 | Chấm điểm (s_adj 0.5 hoặc 0.25), trả `isSplit=true`, `splitShape`, status `SUGGESTED` | Kết thúc |
| 5 | Tính `relaxationHints`: `minBudgetVnd` (khối liền rẻ nhất bỏ qua B), `minPerTicketBudgetVnd`, `alternativeTierIds` (hạng còn khối k ghế), `alternativeSectionIds`, `minStageDistanceM`, `allowSplitWouldHelp`, `maxContiguousAvailable` | — |
| 6 | Trả `status=NO_RESULT` + hints; UI hiển thị nút "Áp dụng" từng gợi ý | Khách áp dụng → quay lại WF-SSA-001 |

DB: INSERT `allocation_requests` (`NO_RESULT` hoặc `SUGGESTED`). Events: không.

## WF-SSA-003 — Gợi ý lỗi thời khi giữ ghế

```mermaid
sequenceDiagram
    actor C as Customer
    participant FE as Frontend
    participant BKG as MOD-04 Booking
    participant SSA as SSA API
    C->>FE: "Giữ phương án #1"
    FE->>BKG: "POST hold (seatIds, allocationRequestId)"
    BKG-->>FE: "409 BKG_SEAT_UNAVAILABLE (seatIds đã mất)"
    FE->>SSA: "POST seat-suggestions (retryOfRequestId)"
    SSA->>SSA: "Đánh dấu request cũ STALE"
    SSA-->>FE: "Phương án mới từ snapshot mới"
    FE-->>C: "Thông báo ghế vừa có người giữ, hiển thị phương án mới"
```

| Trường | Nội dung |
|---|---|
| Recovery | Tự động gợi ý lại **một lần** với cùng tham số; lần thứ hai thất bại → hiển thị sơ đồ chọn tay + nút gợi ý lại (tránh vòng lặp, tốn rate limit) |
| DB changes | UPDATE request cũ `STALE`; INSERT request mới (`retry_of_request_id`) |
| Ghi chú | Lần gợi ý lại tính vào rate limit (BR-SSA-017) |

## WF-SSA-004 — Hết thời gian tính / lỗi snapshot

| Tình huống | Xử lý | Output | DB |
|---|---|---|---|
| Vượt `allocation.ssa_timeout_ms` khi đã có ≥ 1 kết quả | Dừng quét, trả top-K hiện có | `PARTIAL`, `partial=true` | `allocation_requests.status=PARTIAL`, `duration_ms` |
| Vượt thời gian, chưa có kết quả | Trả rỗng | `NO_RESULT`, `partial=true` | như trên |
| Cache snapshot quá tuổi | Nạp lại từ PostgreSQL (1 truy vấn theo `performance_id`, chỉ cột status/tier) | Bình thường | — |
| PostgreSQL không phản hồi trong 500 ms | Không gợi ý | 503 `SSA_SNAPSHOT_UNAVAILABLE`, FE hiện chọn tay | Không ghi |
| Tỉ lệ PARTIAL/503 > 5% trong 5 phút | Cảnh báo Operator (MOD-14) → cân nhắc WF-SSA-006 | — | — |

## WF-SSA-005 — Cập nhật chính sách phân bổ

```mermaid
flowchart TD
    A["Organizer mở SCR-SSA-004"] --> B["GET policy (version v)"]
    B --> C["Chỉnh trọng số / chế độ ghế lẻ"]
    C --> D["Xem trước (API-SSA-011)"]
    D --> E{"Lưu hay hủy?"}
    E -- "Hủy" --> Z["Bỏ thay đổi, không ghi DB"]
    E -- "Lưu" --> F{"Có performance ON_SALE?"}
    F -- "Có" --> G["Bắt buộc nhập lý do"]
    F -- "Không" --> H["PUT policy, If-Match: v"]
    G --> H
    H -- "409 version cũ" --> B
    H -- "422 trọng số sai" --> C
    H -- "200" --> I["version v+1, audit, allocation.policy.updated"]
    I --> J["Request mới dùng policy mới; request cũ giữ policy_snapshot"]
```

DB: UPDATE `allocation_policies` (hoặc INSERT nếu đang kế thừa mặc định), INSERT `audit_logs`, INSERT `outbox_messages`. Events: publish `allocation.policy.updated`.

## WF-SSA-006 — Tạm dừng và mở lại gợi ý

| Bước | Actor | Hành động | DB / Event |
|---|---|---|---|
| 1 | MOD-14 | Cảnh báo p95 gợi ý hoặc CPU vượt ngưỡng | — |
| 2 | Operator | SCR-SSA-006: nhập lý do, `autoResumeAt` (tùy chọn) | — |
| 3 | Hệ thống | API-SSA-007 `enabled=false` | INSERT `allocation_suspensions` (ACTIVE), audit, `allocation.suggestion.suspended` |
| 4 | Hệ thống | Guard API-SSA-001/002 đọc cờ (cache 5 giây) → 503 | — |
| 5a | Operator/Organizer | Mở lại thủ công | UPDATE `LIFTED`, audit, `allocation.suggestion.resumed` |
| 5b | Job | Hết hạn `autoResumeAt` | UPDATE `LIFTED` (`lifted_by = SYSTEM`), audit |

Liên module: Organizer nhận thông báo khi Operator tạm dừng performance của tổ chức.

## WF-SSA-007 — Kiểm tra lại trước khi giữ

| Trường | Nội dung |
|---|---|
| Actor / Trigger | Customer / bấm "Giữ ghế này" trên SCR-SSA-002 hoặc "Giữ phương án này" trên SCR-SSA-003 |
| Input | `requestId`, `optionId`; admission token |
| DB changes | Đọc `performance_seats` trực tiếp (T6); UPDATE `allocation_requests.rechecked_at`, `recheck_count`; nếu thất bại: UPDATE request `STALE` + INSERT request thay thế (`alternative_of_request_id`) |
| Events | Không publish; hold thành công sau đó → consume `booking.hold.created` như WF-SSA-001 |
| Output | `ALL_AVAILABLE` → hold MOD-04; `SOME_UNAVAILABLE` → SCR-SSA-008 với phương án `REPLACEMENT` |
| Failure handling | DB chậm > 500 ms → 503, FE bỏ qua bước kiểm tra và gọi hold trực tiếp (MOD-04 vẫn bảo đảm INV-001); hold vẫn thất bại sau khi kiểm tra đạt → WF-SSA-003 |

```mermaid
sequenceDiagram
    actor C as Customer
    participant FE as Frontend
    participant SSA as SSA API
    participant DB as PostgreSQL
    participant BKG as MOD-04 Booking
    C->>FE: "Giữ phương án A"
    FE->>SSA: "POST availability-check (requestId, optionId)"
    SSA->>DB: "SELECT status của k ghế (không cache)"
    DB-->>SSA: "Trạng thái hiện tại"
    alt "Mọi ghế AVAILABLE"
        SSA-->>FE: "ALL_AVAILABLE"
        FE->>BKG: "POST hold (seatIds, allocationRequestId, optionId, Idempotency-Key)"
        BKG-->>FE: "201 hold ACTIVE hoặc 409 BKG_SEAT_UNAVAILABLE"
    else "Có ghế không còn AVAILABLE"
        SSA->>DB: "Request cũ STALE, ghi request thay thế"
        SSA-->>FE: "SOME_UNAVAILABLE, unavailableSeatIds, replacement"
        FE-->>C: "SCR-SSA-008: ghế vừa thay đổi, đề xuất phương án thay thế"
    end
```

## WF-SSA-008 — Phương án thay thế

| Bước | Actor | Hành động | DB / Event |
|---|---|---|---|
| 1 | Customer | SCR-SSA-002: bấm "Xem phương án khác" (tùy chọn chọn loại: rẻ hơn, gần sân khấu hơn, khu khác) | — |
| 2 | Hệ thống | API-SSA-012: guard (quyền, ON_SALE, admission, rate limit, suspension), kiểm tra độ sâu chuỗi ≤ 3 | — |
| 3 | Hệ thống | Gộp `excluded_seat_ids` = ghế mọi phương án đã hiển thị trong chuỗi; chạy `suggest` với pool 20 ([algorithms.md §5.6](algorithms.md#56-phương-án-thay-thế-feat-ssa-017)) | — |
| 4 | Hệ thống | Chọn tối đa một khối mỗi loại `NEXT_BEST`/`CHEAPER`/`CLOSER`/`OTHER_SECTION`, gắn mã lý do | INSERT `allocation_requests` (`alternative_of_request_id`, `alternative_depth`+1) + `allocation_results` (`alternative_kind`) |
| 5a | Customer | Chọn phương án thay thế → WF-SSA-007 | — |
| 5b | Hệ thống | Không còn ứng viên → `NO_RESULT` + `relaxationHints` | INSERT request `NO_RESULT` |
| 5c | Hệ thống | Độ sâu đạt 3 → 409 `SSA_ALTERNATIVE_LIMIT_REACHED`, UI đề nghị nhập lại nhu cầu (SCR-SSA-001) | Không ghi |

Request gốc giữ nguyên trạng thái ở WF-SSA-008 (khác WF-SSA-007).
