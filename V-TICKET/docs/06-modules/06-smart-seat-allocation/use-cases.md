# Use Cases — MOD-06 SSA

> Danh mục tổng hợp: [use-case-catalog.md](../../04-requirements/use-case-catalog.md). Requirement: FR-SSA-NNN tương ứng FEAT-SSA-NNN.

## Sơ đồ tổng quan

```mermaid
flowchart LR
    CU(["Customer"]) --> UC1["UC-SSA-001 Nhận gợi ý ghế"]
    CU --> UC2["UC-SSA-002 So sánh và giữ ghế"]
    CU --> UC3["UC-SSA-003 Chấm điểm lựa chọn thủ công"]
    OR(["Organizer"]) --> UC4["UC-SSA-004 Cấu hình và xem trước policy"]
    OR --> UC5["UC-SSA-005 Tạm dừng / mở lại gợi ý"]
    OP(["Operator"]) --> UC5
    OR --> UC6["UC-SSA-006 Xem log và chỉ số"]
    AN(["Analyst"]) --> UC6
    OP --> UC6
    SYS(["MOD-15 / 18 / 19 / 12"]) --> UC7["UC-SSA-007 Gọi thư viện nội bộ"]
    CU --> UC9["UC-SSA-009 Xem phương án thay thế"]
    CU --> UC10["UC-SSA-010 Kiểm tra lại và giữ phương án"]
    UC10 -.->|"include hold"| BKG
    SA(["Super Admin"]) --> UC8["UC-SSA-008 Mặc định nền tảng"]
    UC2 -.->|"include hold"| BKG["MOD-04 Booking"]
```

## Tổng hợp

| UC | Tên | Actor chính | Features | BR chính | AC |
|---|---|---|---|---|---|
| UC-SSA-001 | Nhận gợi ý ghế cho nhóm | Customer | FEAT-SSA-001..009, 014, 015, 016 | BR-SSA-001..008, 011..018, 021, 023..032, 035 | AC-SSA-001..022, 035..044, 051..053 |
| UC-SSA-002 | So sánh phương án và giữ ghế | Customer | FEAT-SSA-010 | BR-SSA-010, 018 | AC-SSA-023, 024, 025 |
| UC-SSA-003 | Chấm điểm lựa chọn thủ công | Customer | FEAT-SSA-007, 010 | BR-SSA-008, 015..017 | AC-SSA-015, 024 |
| UC-SSA-004 | Cấu hình và xem trước chính sách phân bổ | Organizer | FEAT-SSA-011 | BR-SSA-009, 011, 012, 019 | AC-SSA-026, 027, 028 |
| UC-SSA-005 | Tạm dừng / mở lại gợi ý | Operator, Organizer | FEAT-SSA-012 | BR-SSA-021 | AC-SSA-030, 031 |
| UC-SSA-006 | Xem log và chỉ số phân bổ | Organizer, Analyst, Operator | FEAT-SSA-013 | BR-SSA-020 | AC-SSA-032, 033, 034 |
| UC-SSA-007 | Gọi thư viện phân bổ nội bộ | Hệ thống | FEAT-SSA-004, 007, 008 | BR-SSA-006, 008, 013 | AC-SSA-017 |
| UC-SSA-008 | Cấu hình mặc định nền tảng | Super Admin | FEAT-SSA-011 | BR-SSA-009, 019 | AC-SSA-029 |
| UC-SSA-009 | Xem phương án thay thế | Customer | FEAT-SSA-017 | BR-SSA-033, 017 | AC-SSA-045, 046 |
| UC-SSA-010 | Kiểm tra lại và giữ phương án | Customer | FEAT-SSA-018, 010 | BR-SSA-034, 010 | AC-SSA-047, 048, 049, 050 |

---

## UC-SSA-001 — Nhận gợi ý ghế cho nhóm

| Trường | Nội dung |
|---|---|
| Actors | Customer (chính); MOD-04, MOD-05, MOD-03 (phụ) |
| Trigger | Khách mở panel "Gợi ý chỗ ngồi" (SCR-SSA-001) và bấm "Tìm ghế" |
| Preconditions | Đăng nhập; performance `ON_SALE`; admission token hợp lệ nếu có phòng chờ; gợi ý không bị tạm dừng |
| Postconditions | `allocation_requests` + ≤ K `allocation_results` được ghi; tồn kho không đổi |
| Permissions | PERM-SSA-001 |
| Requirements | FR-SSA-001..FR-SSA-009, FR-SSA-014, FR-SSA-015, FR-SSA-016 |

**Main flow**

1. Khách nhập số vé k, ngân sách tổng B và/hoặc ngân sách mỗi vé (tùy chọn), hạng vé, khu vực, khoảng cách tối đa tới sân khấu, chế độ lựa chọn (8 chế độ), cờ ưu tiên trung tâm / gần lối đi / ngồi cạnh nhau, số ghế tiếp cận a và loại nhu cầu, cho phép tách.
2. FE validate (Zod) và gọi API-SSA-001 kèm admission token.
3. Server kiểm tra quyền, trạng thái performance, admission, rate limit, suspension (BR-SSA-015, 016, 017, 021).
4. Server lấy snapshot tồn kho (cache ≤ 1 giây) và static score theo seat map version.
5. Thư viện lọc cứng (T, khu vực, giá mỗi ghế, khoảng cách, ràng buộc chế độ, chỉ ghế `AVAILABLE`), sliding window + prefix sum tìm cửa sổ k ghế liền thỏa B, a.
6. Chấm điểm S với trọng số của chế độ (+ cờ ưu tiên), áp chính sách ghế lẻ (tác động phân mảnh từ MOD-17), xếp hạng theo `rankingRule` của chế độ, giữ top-K bằng heap.
7. Đa dạng hóa trong ngưỡng ε, sắp xếp tất định.
8. Gắn nhãn A/B/C, `displayScore`, `reasonCodes`; ghi log, trả `options[]`, `snapshotAt`, `expiresAt`, `appliedWeights`. MOD-18 REC hiển thị giải thích từ mã lý do (WF09).
9. SCR-SSA-002 tô các phương án trên Canvas, khách chọn một phương án → UC-SSA-002.

**Alternative flows**

| ID | Điều kiện | Xử lý |
|---|---|---|
| A1 | Không có khối liền (hoặc `preferTogether=false`), `allowSplit=true` | Sinh các dạng tách `SAME_ROW_AISLE`, `TWO_ROWS`, `MULTI_ROW` (chỉ `GROUP`) (BR-SSA-006, BR-SSA-031), trả `isSplit=true`, `splitShape` |
| A2 | Không có kết quả | `status=NO_RESULT`, `relaxationHints` (ngân sách tối thiểu, hạng vé khác còn khối, bật tách nhóm, số ghế liền tối đa còn lại) |
| A3 | Hết thời gian tính | `status=PARTIAL`, trả kết quả đã có |
| A4 | Khách đang giữ hold khác | Kèm `activeHoldWarning` (BR-SSA-024) |
| A5 | Seat map thiếu sân khấu/tiêu điểm | Bỏ tiêu chí Distance/Angle, `degradedCriteria`; bỏ lọc `maxStageDistanceM` (`ignoredFilters`) (EC-SSA-009) |
| A6 | Chế độ `CHEAPEST` / `CLOSEST_TO_STAGE` | Xếp hạng từ điển theo tổng giá / khoảng cách, bằng nhau theo S (BR-SSA-030) |
| A7 | Cổng phân mảnh MOD-17 lỗi | Dùng `orphanDelta` cục bộ, `fragmentationSource=LOCAL` (EC-SSA-025) |

**Exception flows**

| ID | Điều kiện | Kết quả |
|---|---|---|
| E1 | Input sai | 422 `SSA_INVALID_QUANTITY` / `SSA_INVALID_BUDGET` / `SSA_INVALID_MODE` / `SSA_MODE_CONSTRAINT_VIOLATION` / `SSA_INVALID_TIER` / `SSA_INVALID_SECTION` / `SSA_INVALID_DISTANCE` / `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY` |
| E2 | Performance không bán | 409 `SSA_PERFORMANCE_NOT_ON_SALE` |
| E3 | Thiếu admission | 403 `SSA_ADMISSION_REQUIRED` |
| E4 | Vượt rate limit | 429 `SSA_RATE_LIMITED` |
| E5 | Gợi ý tạm dừng | 503 `SSA_SUGGESTION_SUSPENDED` |
| E6 | Không nạp được snapshot | 503 `SSA_SNAPSHOT_UNAVAILABLE` |

```mermaid
sequenceDiagram
    actor C as Customer
    participant FE as Frontend
    participant API as SSA API
    participant WRM as MOD-05
    participant INV as Snapshot cache
    participant LIB as Allocation library
    participant DB as PostgreSQL
    C->>FE: "Nhập k, B, sở thích"
    FE->>API: "POST seat-suggestions"
    API->>WRM: "Kiểm tra admission token"
    WRM-->>API: "Hợp lệ"
    API->>INV: "Lấy snapshot (≤ 1 giây)"
    INV-->>API: "Trạng thái ghế + static score"
    API->>LIB: "suggest(snapshot, request, policy)"
    LIB-->>API: "Top-K phương án"
    API->>DB: "INSERT allocation_requests, allocation_results"
    API-->>FE: "200 options, expiresAt"
    FE-->>C: "Tô phương án trên sơ đồ"
```

## UC-SSA-002 — So sánh phương án và giữ ghế

| Trường | Nội dung |
|---|---|
| Actors | Customer; MOD-04 |
| Trigger | Khách tích chọn 2–3 phương án và bấm "So sánh", hoặc bấm "Giữ ghế" trên một phương án |
| Preconditions | Có `requestId` của chính khách, chưa quá retention |
| Postconditions | Không đổi ở SSA; nếu giữ thành công: MOD-04 tạo hold `CUSTOMER`, phát `booking.hold.created` có `allocationRequestId` → SSA cập nhật `status=HELD` |
| Permissions | PERM-SSA-003 (so sánh); quyền giữ ghế thuộc MOD-04 |
| Requirements | FR-SSA-010 |

**Main flow:** 1. Gọi API-SSA-004 → 2. Server đọc kết quả, kiểm tra trạng thái ghế hiện tại → 3. SCR-SSA-003 hiển thị bảng delta (nhãn A/B/C, giá mỗi vé, ngân sách còn lại, điểm /100 — ví dụ đặc tả v2 mục 6.4 ở [features.md FEAT-SSA-010](features.md#feat-ssa-010--so-sánh-phương-án)) → 4. Khách bấm "Giữ" → kiểm tra lại (UC-SSA-010) → FE gọi API hold của MOD-04 ([api-specification MOD-04](../04-booking-engine/api-specification.md)) với `seatIds`, `allocationRequestId`, `optionId`, `Idempotency-Key` → 5. Hold thành công → chuyển checkout.

**Alternative:** A1. Một phương án đã mất ghế → cột "Không còn khả dụng". A2. Quá `expiresAt` → nhãn "Có thể đã thay đổi" + nút "Gợi ý lại".

**Exception:** E1. MOD-04 trả `BKG_SEAT_UNAVAILABLE` → SSA ghi `status=STALE`, UI gọi lại UC-SSA-001 với cùng tham số (WF-SSA-003). E2. Request không thuộc khách → 404 `SSA_REQUEST_NOT_FOUND`.

## UC-SSA-003 — Chấm điểm lựa chọn thủ công

| Trường | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách tự chọn ghế trên sơ đồ rồi bấm "Đánh giá lựa chọn" |
| Preconditions | Như UC-SSA-001; ghế thuộc performance |
| Postconditions | `allocation_requests` source `SSA_EVALUATE` + 1 kết quả; có `evaluationId` để đưa vào so sánh |
| Permissions | PERM-SSA-002 |
| Requirements | FR-SSA-007, FR-SSA-010 |

**Main flow:** 1. API-SSA-002 với `seatIds` → 2. Thư viện xác định liền/tách/rời rạc, tính breakdown, orphanDelta → 3. Trả điểm + `availability` từng ghế.
**Alternative:** A1. Ghế rời rạc không theo dạng tách hợp lệ → s_adj = 0, nhãn "Nhóm bị tách".
**Exception:** E1. Ghế không thuộc performance hoặc trùng lặp, > `order.max_tickets` → 422 `SSA_INVALID_SEAT_SELECTION`.

## UC-SSA-004 — Cấu hình và xem trước chính sách phân bổ

| Trường | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Mở SCR-SSA-004 của sự kiện |
| Preconditions | Organizer thuộc tổ chức sở hữu sự kiện; sự kiện không ở `COMPLETED`, `ARCHIVED`, `CANCELLED`, `REFUND_PROCESSING` (14 trạng thái sự kiện — domain-model §3.1) |
| Postconditions | `allocation_policies` version+1; audit; `allocation.policy.updated` |
| Permissions | PERM-SSA-004, PERM-SSA-005, PERM-SSA-006 |
| Requirements | FR-SSA-011 |

**Main flow:** 1. API-SSA-005 đọc policy (hoặc mặc định kế thừa) → 2. Organizer kéo thanh trượt trọng số (tổng luôn hiển thị = 100%), chọn chế độ ghế lẻ, số phương án, hồ sơ bật → 3. Bấm "Xem trước" → API-SSA-011 trên một performance, k = 1..6 → 4. So sánh với policy hiện hành → 5. Lưu → API-SSA-006 kèm `If-Match`.
**Alternative:** A1. Có performance `ON_SALE` → bắt buộc nhập lý do, hiển thị cảnh báo.
**Exception:** E1. Σw ≠ 1 → 422 `SSA_POLICY_INVALID_WEIGHTS`. E2. Xung đột version → 409 `SSA_VERSION_CONFLICT`, tải lại.

## UC-SSA-005 — Tạm dừng / mở lại gợi ý

| Trường | Nội dung |
|---|---|
| Actors | Operator (mọi performance), Organizer (tổ chức) |
| Trigger | Cảnh báo latency/CPU cao từ MOD-14, hoặc phát hiện gợi ý sai |
| Preconditions | Performance tồn tại |
| Postconditions | `allocation_suspensions` mới (ACTIVE) hoặc cập nhật LIFTED; audit; thông báo Organizer |
| Permissions | PERM-SSA-008 |
| Requirements | FR-SSA-012 |

**Main flow:** 1. Operator mở SCR-SSA-006 → 2. Nhập lý do, tùy chọn `autoResumeAt` → 3. API-SSA-007 `enabled=false` → 4. API-SSA-001 trả 503 cho performance; FE ẩn panel.
**Alternative:** A1. Tự mở lại khi tới `autoResumeAt`.
**Exception:** E1. Đã tạm dừng → 409 `SSA_ALREADY_SUSPENDED`. E2. Chưa tạm dừng mà mở lại → 409 `SSA_NOT_SUSPENDED`.

## UC-SSA-006 — Xem log và chỉ số phân bổ

| Trường | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator |
| Trigger | Mở SCR-SSA-005 |
| Preconditions | Có quyền trong phạm vi |
| Postconditions | Không đổi dữ liệu |
| Permissions | PERM-SSA-009, PERM-SSA-010 |
| Requirements | FR-SSA-013 |

**Main flow:** 1. API-SSA-009 lấy chỉ số (acceptance rate, stale rate, NO_RESULT rate, latency p50/p95/p99, phân bố rank được giữ, orphanDelta TB) → 2. API-SSA-008 lấy log phân trang cursor → 3. Lọc theo status/khoảng thời gian.
**Alternative:** A1. Analyst xem pseudonym.
**Exception:** E1. Ngoài phạm vi → 404 `SSA_EVENT_NOT_FOUND`. E2. Khoảng > 31 ngày → 422 `SSA_INVALID_RANGE`.

## UC-SSA-007 — Gọi thư viện phân bổ nội bộ

| Trường | Nội dung |
|---|---|
| Actors | MOD-15 GSO (sinh ứng viên, độ hài lòng), MOD-18 REC (chấm điểm + giải thích), MOD-12 RCV (ứng viên ghế thay thế), MOD-19 TWN (mô phỏng) |
| Trigger | Lời gọi in-process tới `findCandidateBlocks`, `scoreBlock`, `countOrphans` |
| Preconditions | Module gọi tự kiểm tra quyền và cung cấp snapshot (thật hoặc schema `sim` — INV-012) |
| Postconditions | Không side effect; module gọi tự ghi log với `source` tương ứng (`GSO_BATCH`, `REC`, `RCV`, `SIM`) |
| Permissions | Không qua RBAC (lời gọi nội bộ); quyền thuộc API của module gọi |
| Requirements | FR-SSA-004, FR-SSA-007, FR-SSA-008 |

**Main flow:** Module gọi truyền snapshot + request + policy (+ `diversifyEpsilon=0`) → nhận kết quả tất định.
**Exception:** Input không hợp lệ → thư viện ném `AllocationInputError` (không phải HTTP); module gọi tự ánh xạ lỗi.

## UC-SSA-008 — Cấu hình mặc định nền tảng

| Trường | Nội dung |
|---|---|
| Actors | Super Admin |
| Trigger | Mở SCR-SSA-007 |
| Preconditions | Role SUPER_ADMIN |
| Postconditions | Dòng `allocation_policies` có `event_id IS NULL` version+1; audit |
| Permissions | PERM-SSA-007 |
| Requirements | FR-SSA-011 |

**Main flow:** Như UC-SSA-004 nhưng không có preview theo sự kiện; áp dụng cho mọi sự kiện chưa có policy riêng.
**Exception:** Như UC-SSA-004 E1, E2.

## UC-SSA-009 — Xem phương án thay thế

| Trường | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Xem phương án khác" trên SCR-SSA-002, hoặc nút trên cột "Không còn khả dụng" ở SCR-SSA-003 |
| Preconditions | Request gốc thuộc khách, chưa quá retention; guard như UC-SSA-001 |
| Postconditions | Request mới có `alternative_of_request_id`; request gốc giữ nguyên trạng thái |
| Permissions | PERM-SSA-001, PERM-SSA-003 |
| Requirements | FR-SSA-017 |

**Main flow:** 1. Khách chọn loại thay thế (mặc định tất cả) → 2. API-SSA-012 → 3. Server loại trừ ghế đã hiển thị trong chuỗi, chạy gợi ý với pool 20 → 4. Chọn tối đa một khối cho mỗi loại `NEXT_BEST`, `CHEAPER`, `CLOSER`, `OTHER_SECTION` → 5. SCR-SSA-002 hiển thị kèm nhãn loại.
**Alternative:** A1. Một loại không có ứng viên → bỏ loại đó. A2. Không còn ứng viên → `NO_RESULT` + `relaxationHints`.
**Exception:** E1. Độ sâu chuỗi đạt 3 → 409 `SSA_ALTERNATIVE_LIMIT_REACHED`. E2. Request của người khác → 404 `SSA_REQUEST_NOT_FOUND`. E3. Guard như UC-SSA-001.

## UC-SSA-010 — Kiểm tra lại và giữ phương án

| Trường | Nội dung |
|---|---|
| Actors | Customer; MOD-04 (phụ) |
| Trigger | Khách bấm "Giữ ghế này" (SCR-SSA-002) hoặc "Giữ phương án này" (SCR-SSA-003) |
| Preconditions | Request + option thuộc khách; performance `ON_SALE`; admission token nếu có phòng chờ |
| Postconditions | `ALL_AVAILABLE`: hold do MOD-04 tạo (SSA nhận `booking.hold.created` → `HELD`). `SOME_UNAVAILABLE`: request `STALE`, request thay thế được ghi |
| Permissions | PERM-SSA-003; quyền giữ ghế thuộc MOD-04 |
| Requirements | FR-SSA-018, FR-SSA-010 |

**Main flow:** 1. FE gọi API-SSA-013 → 2. SSA đọc trạng thái k ghế trực tiếp từ DB → 3. Mọi ghế `AVAILABLE` → `ALL_AVAILABLE` → 4. FE gọi hold MOD-04 với `allocationRequestId`, `optionId`, `Idempotency-Key` → 5. Chuyển checkout.
**Alternative:** A1. Có ghế ở `HELD`/`PAYMENT_PENDING`/`SOLD`/`BLOCKED`/`MAINTENANCE`/`RESERVED`/`RECOVERY_HOLD` → `SOME_UNAVAILABLE` + `unavailableSeatIds` (không kèm trạng thái) + phương án `REPLACEMENT` → SCR-SSA-008: khách giữ phương án thay thế (quay lại bước 1 với option mới) hoặc quay về sơ đồ. A2. Gợi ý đang tạm dừng → vẫn kiểm tra, `replacement=null`.
**Exception:** E1. Kiểm tra đạt nhưng hold thất bại `BKG_SEAT_UNAVAILABLE` → WF-SSA-003. E2. DB không phản hồi → 503 `SSA_SNAPSHOT_UNAVAILABLE`, FE gọi hold trực tiếp. E3. Vượt 20 lần/phút → 429 `SSA_RATE_LIMITED`.
