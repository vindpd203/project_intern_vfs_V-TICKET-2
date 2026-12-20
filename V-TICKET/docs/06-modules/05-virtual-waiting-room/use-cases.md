# Use Cases — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Danh mục

| UC | Tên | Actor chính | Feature | Phase |
|---|---|---|---|---|
| UC-WRM-001 | Tham gia phòng chờ và nhận số thứ tự | Guest, Customer | FEAT-WRM-001, FEAT-WRM-002, FEAT-WRM-008 | Phase 2 |
| UC-WRM-002 | Theo dõi vị trí và thời gian chờ | Guest, Customer | FEAT-WRM-003, FEAT-WRM-004 | Phase 2 |
| UC-WRM-003 | Được tiếp nhận và nhận admission token | Customer | FEAT-WRM-005 | Phase 2 |
| UC-WRM-004 | Kết nối lại sau khi mất kết nối | Guest, Customer | FEAT-WRM-007 | Phase 2 |
| UC-WRM-005 | Xử lý phiên trùng | System | FEAT-WRM-008 | Phase 2 |
| UC-WRM-006 | Rời hàng đợi | Guest, Customer | FEAT-WRM-001 | Phase 2 |
| UC-WRM-007 | Cấu hình và vận hành vòng đời phòng chờ | Organizer, Operator | FEAT-WRM-011 | Phase 2 |
| UC-WRM-008 | Điều chỉnh tốc độ tiếp nhận | Operator, Organizer | FEAT-WRM-009 | Phase 2 |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator, Organizer, Analyst | FEAT-WRM-010, FEAT-WRM-008 | Phase 2 |
| UC-WRM-010 | Điều tiết lưu lượng khi tải đột biến | System | FEAT-WRM-006 | Phase 2 |
| UC-WRM-011 | Xác minh admission token khi tạo hold | System (MOD-04) | FEAT-WRM-012 | Phase 2 |
| UC-WRM-012 | Bỏ lượt và quay lại hàng | Guest, Customer; System | FEAT-WRM-014 | Phase 2 |
| UC-WRM-013 | Tự động giảm lưu lượng khi quá tải | System; Operator | FEAT-WRM-015 | Phase 2 |
| UC-WRM-014 | Cấu hình chế độ hàng đợi (ưu tiên, ngẫu nhiên, theo đợt, chờ tối đa) | Organizer; MOD-16 | FEAT-WRM-016, FEAT-WRM-017, FEAT-WRM-018 | Phase 2 (chế độ ngoài FIFO khi MOD-16 sẵn sàng) |
| UC-WRM-015 | Tham gia hàng đợi có điều kiện tư cách | Customer | FEAT-WRM-017 | Phase 2 |
| UC-WRM-016 | Nhận thông báo đến lượt | Customer, Guest; MOD-14 | FEAT-WRM-013 | Phase 2 |

```mermaid
flowchart LR
    G["Guest"] --> U1["UC-WRM-001 Tham gia"]
    C["Customer"] --> U1
    C --> U2["UC-WRM-002 Theo dõi vị trí"]
    C --> U3["UC-WRM-003 Nhận token"]
    C --> U4["UC-WRM-004 Kết nối lại"]
    C --> U6["UC-WRM-006 Rời hàng"]
    ORG["Organizer"] --> U7["UC-WRM-007 Vòng đời phòng"]
    OP["Operator"] --> U7
    OP --> U8["UC-WRM-008 Điều tốc"]
    OP --> U9["UC-WRM-009 Giám sát"]
    AN["Analyst"] --> U9
    SYS["System"] --> U5["UC-WRM-005 Phiên trùng"]
    SYS --> U10["UC-WRM-010 Điều tiết lưu lượng"]
    BKG["MOD-04 Booking"] --> U11["UC-WRM-011 Xác minh token"]
    C --> U12["UC-WRM-012 Quay lại hàng"]
    SYS --> U13["UC-WRM-013 Bảo vệ quá tải"]
    OP --> U13
    ORG --> U14["UC-WRM-014 Chế độ hàng đợi"]
    C --> U15["UC-WRM-015 Join có tư cách"]
    C --> U16["UC-WRM-016 Thông báo đến lượt"]
```

## 2. Đặc tả

### UC-WRM-001 — Tham gia phòng chờ và nhận số thứ tự

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer; System |
| Trigger | Khách bấm "Mua vé" ở suất diễn có phòng chờ |
| Preconditions | Room `OPEN/PAUSED`; nếu `require_login_to_join=true` thì đã đăng nhập |
| Postconditions | 1 entry `WAITING` có `queue_number`; `queue.entry.joined` |
| Main Flow | 1. Client gửi API-WRM-001 với `clientSessionId` → 2. System kiểm rate limit, danh tính, trạng thái room → 3. Cấp `queue_number`, tạo entry → 4. Trả vị trí, ETA; client mở WS → 5. Hiển thị SCR-WRM-001 |
| Alternative Flows | 2a. Đã có entry hiệu lực → trả entry cũ (UC-WRM-005). 2b. Room `PAUSED` → join, hiển thị tạm dừng |
| Exception Flows | Room chưa mở → đếm ngược tới `opensAt`; room đóng → thông báo kết thúc bán; 429 → tự thử lại theo `Retry-After` |
| Business Rules | BR-WRM-001, BR-WRM-002, BR-WRM-003, BR-WRM-012, BR-WRM-022 |
| Permissions | PERM-WRM-001 |
| Requirements | FR-WRM-001, FR-WRM-002 |
| Acceptance Criteria | AC-WRM-001, AC-WRM-002, AC-WRM-003 |

### UC-WRM-002 — Theo dõi vị trí và thời gian chờ

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Entry `WAITING`, client đang mở SCR-WRM-001 |
| Preconditions | Sở hữu entry |
| Postconditions | Không đổi dữ liệu (trừ `last_seen_at`) |
| Main Flow | 1. Nhận `queue.position_updated` → 2. Cập nhật vị trí (không tăng), ETA khoảng → 3. Lặp đến khi `queue.admitted` |
| Alternative Flows | 1a. Không có WS → poll API-WRM-002 theo `pollAfterSeconds`. 2a. `SOLD_OUT` → hiển thị lựa chọn chờ tiếp/rời |
| Exception Flows | `PAUSED` → ETA null; room `CLOSED` → kết thúc, thông báo; room có `max_wait_minutes`: còn 5 phút → banner cảnh báo (`queue.max_wait_warning`), hết hạn → `EXPIRED` (`MAX_WAIT_EXCEEDED`), nút "Xếp hàng lại" (FEAT-WRM-018); chế độ `RANDOMIZED_PRE_OPEN` trước khi cửa sổ đóng → chưa có vị trí, hiển thị giờ xáo trộn |
| Business Rules | BR-WRM-017, BR-WRM-018, BR-WRM-027, BR-WRM-030 |
| Permissions | PERM-WRM-002 |
| Requirements | FR-WRM-003, FR-WRM-004, FR-WRM-018 |
| Acceptance Criteria | AC-WRM-004, AC-WRM-005, AC-WRM-029 |

### UC-WRM-003 — Được tiếp nhận và nhận admission token

| Mục | Nội dung |
|---|---|
| Actors | Customer (Guest phải đăng nhập); System |
| Trigger | Tick tiếp nhận chọn entry; client nhận `queue.admitted` |
| Preconditions | Entry `ADMITTED`, chưa quá `exp` |
| Postconditions | Client giữ token; điều hướng sang trang chọn ghế của MOD-04 |
| Main Flow | 1. Tick chuyển entry `ADMITTED` → 2. Push `queue.admitted` → 3. SCR-WRM-002 hiện đếm ngược → 4. Client gọi API-WRM-005 → 5. Nhận token, chuyển trang chọn ghế |
| Alternative Flows | 4a. Guest → đăng nhập → claim (gộp/kiểm trùng UC-WRM-005). 4b. Mất token → claim lại nhận cùng `jti`, `exp` |
| Exception Flows | Quá `exp` → `EXPIRED`, thông báo và nút "Xếp hàng lại"; entry bị `REJECTED` khi gộp → thông báo dùng entry còn lại |
| Business Rules | BR-WRM-005, BR-WRM-006, BR-WRM-007, BR-WRM-008, BR-WRM-022 |
| Permissions | PERM-WRM-004 |
| Requirements | FR-WRM-005 |
| Acceptance Criteria | AC-WRM-006, AC-WRM-007 |

```mermaid
sequenceDiagram
    participant W as Admission Worker
    participant DB as PostgreSQL
    participant C as Client
    participant API as WRM API
    participant B as MOD-04 Booking
    W->>DB: SELECT WAITING ORDER BY queue_number FOR UPDATE SKIP LOCKED
    W->>DB: UPDATE status=ADMITTED, INSERT admission_tokens, outbox
    W-->>C: WS queue.admitted
    C->>API: POST claim (JWT)
    API-->>C: admissionToken (JWS, exp)
    C->>B: POST hold + X-Admission-Token
    B->>API: verify(token, performanceId, userId)
    API-->>B: VALID
    B-->>C: hold ACTIVE
```

### UC-WRM-004 — Kết nối lại sau khi mất kết nối

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer; System |
| Trigger | WS đóng bất thường, mạng chập chờn, đóng/mở lại tab |
| Preconditions | Client còn `entryId` + credential (JWT hoặc `entryAccessToken`) |
| Postconditions | Entry giữ nguyên số nếu chưa bị `ABANDONED` |
| Main Flow | 1. Client backoff 1→2→4…≤30 giây → 2. Kết nối lại WS hoặc gọi API-WRM-002 → 3. Nhận trạng thái hiện tại |
| Alternative Flows | 3a. Entry đã `ADMITTED` trong lúc mất kết nối → nhận token, thời gian còn lại = `exp − now` |
| Exception Flows | Entry `ABANDONED` (`DISCONNECTED`) → thông báo, nút "Xếp hàng lại" (số mới) |
| Business Rules | BR-WRM-009, BR-WRM-010 |
| Permissions | PERM-WRM-002 |
| Requirements | FR-WRM-007 |
| Acceptance Criteria | AC-WRM-009, AC-WRM-010 |

### UC-WRM-005 — Xử lý phiên trùng

| Mục | Nội dung |
|---|---|
| Actors | System |
| Trigger | Join lặp, đăng nhập của guest có entry, tab/thiết bị thứ hai |
| Preconditions | Có entry hiệu lực cho danh tính |
| Postconditions | Đúng 1 entry hiệu lực; phiên cũ được báo |
| Main Flow | 1. Phát hiện entry hiện có theo `user_id`/`visitor_id` → 2. Ghi `client_session_id` mới → 3. Push `queue.session_replaced` tới phiên cũ |
| Alternative Flows | 1a. Guest đăng nhập, user đã có entry khác → giữ số nhỏ hơn, entry kia `REJECTED` (`DUPLICATE`), `queue.entry.rejected` |
| Exception Flows | Race insert → unique violation → đọc lại entry thắng |
| Business Rules | BR-WRM-002, BR-WRM-010 |
| Permissions | — (System) |
| Requirements | FR-WRM-008 |
| Acceptance Criteria | AC-WRM-011, AC-WRM-012 |

### UC-WRM-006 — Rời hàng đợi

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Bấm "Rời hàng đợi" |
| Preconditions | Entry `WAITING` hoặc `ADMITTED` |
| Postconditions | Entry `ABANDONED` (`LEFT`); token (nếu có) bị thu hồi |
| Main Flow | 1. Xác nhận hộp thoại → 2. API-WRM-003 → 3. Cập nhật trạng thái → 4. Về trang sự kiện |
| Alternative Flows | — |
| Exception Flows | Entry đã kết thúc → 409 `WRM_ENTRY_ALREADY_TERMINAL` (UI coi như đã rời) |
| Business Rules | BR-WRM-002 |
| Permissions | PERM-WRM-003 |
| Requirements | FR-WRM-001 |
| Acceptance Criteria | AC-WRM-001 |

### UC-WRM-007 — Cấu hình và vận hành vòng đời phòng chờ

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator; System |
| Trigger | Organizer bật phòng chờ cho performance; lịch `opens_at`; sự kiện `catalog.performance.*` |
| Preconditions | Performance chưa kết thúc; quyền PERM-WRM-006/007 |
| Postconditions | Room đúng trạng thái; audit |
| Main Flow | 1. Organizer tạo room (SCR-WRM-003) → 2. Cấu hình tham số → 3. `schedule` → 4. Scheduler `OPEN` → 5. `sales_opened` → tiếp nhận → 6. `sales_closed` → `CLOSED` |
| Alternative Flows | 5a. `sales_paused` → `PAUSED`. 5b. Operator `pause` khẩn cấp có lý do, sau đó `resume` |
| Exception Flows | Đổi tham số khóa khi chạy → 409 `WRM_CONFIG_LOCKED`; transition sai → 409 `WRM_INVALID_TRANSITION` |
| Business Rules | BR-WRM-001, BR-WRM-008, BR-WRM-011, BR-WRM-015, BR-WRM-016, BR-WRM-019 |
| Permissions | PERM-WRM-005, PERM-WRM-006, PERM-WRM-007 |
| Requirements | FR-WRM-011 |
| Acceptance Criteria | AC-WRM-016, AC-WRM-017 |

### UC-WRM-008 — Điều chỉnh tốc độ tiếp nhận

| Mục | Nội dung |
|---|---|
| Actors | Operator, Organizer; System (adaptive) |
| Trigger | Độ trễ/lỗi MOD-04 tăng, hoặc hàng xả chậm khi hệ thống khỏe |
| Preconditions | Room chưa `CLOSED`; quyền PERM-WRM-008 |
| Postconditions | Tốc độ mới hiệu lực từ tick kế tiếp; audit; `queue.room.rate_changed` |
| Main Flow | 1. Xem SCR-WRM-004 → 2. Nhập tốc độ + lý do → 3. API-WRM-010 → 4. Hiển thị giá trị hiệu lực |
| Alternative Flows | 3a. Chuyển `ADAPTIVE`: hệ thống tự điều chỉnh trong biên. 3b. Đổi tham số vận hành khác (`maxConcurrentAdmitted`, grace, `maxWaitMinutes`, guard) qua API-WRM-008 theo BR-WRM-033 |
| Exception Flows | Ngoài biên → 422; xung đột version → 409, tải lại |
| Business Rules | BR-WRM-007, BR-WRM-015, BR-WRM-020, BR-WRM-033 |
| Permissions | PERM-WRM-006, PERM-WRM-008 |
| Requirements | FR-WRM-009 |
| Acceptance Criteria | AC-WRM-013, AC-WRM-014, AC-WRM-034 |

### UC-WRM-009 — Giám sát hàng đợi và xử lý entry bất thường

| Mục | Nội dung |
|---|---|
| Actors | Operator; Organizer, Analyst (chỉ số liệu); Admin, Super Admin (chỉ đọc) |
| Trigger | Mở bán, cảnh báo, entry có `risk_flags` |
| Preconditions | PERM-WRM-009 |
| Postconditions | Không đổi dữ liệu, trừ khi Operator loại entry (audit) |
| Main Flow | 1. Mở SCR-WRM-004 → 2. Theo dõi số liệu → 3. Mở SCR-WRM-005 với `caseRef` → 4. Loại entry vi phạm qua API-WRM-013 |
| Alternative Flows | 2a. Analyst chỉ xem tổng hợp, không thấy SCR-WRM-005. 1a. Organizer mở SCR-WRM-007 trên Organizer Portal: cùng KPI (gồm `avgWaitMinutes`, biểu đồ lưu lượng), chỉ đọc. 3a. Khách đọc `queueCode` cho bộ phận hỗ trợ → Operator tra theo mã kèm `caseRef` |
| Exception Flows | Thiếu `caseRef` → 422 `WRM_CASE_REF_REQUIRED`; entry đã kết thúc → 409 |
| Business Rules | BR-WRM-004, BR-WRM-015 |
| Permissions | PERM-WRM-009, PERM-WRM-010, PERM-WRM-011 |
| Requirements | FR-WRM-010, FR-WRM-008, FR-WRM-002 |
| Acceptance Criteria | AC-WRM-015, AC-WRM-020, AC-WRM-030, AC-WRM-033 |

### UC-WRM-010 — Điều tiết lưu lượng khi tải đột biến

| Mục | Nội dung |
|---|---|
| Actors | System |
| Trigger | Lưu lượng vượt ngưỡng BR-WRM-012 |
| Preconditions | — |
| Postconditions | Request vượt ngưỡng nhận 429/503 có `Retry-After` |
| Main Flow | 1. Middleware đếm theo khóa → 2. Vượt → 429 → 3. Client chờ `Retry-After` + jitter |
| Alternative Flows | 1a. Trạng thái phòng công khai phục vụ từ cache 2 giây |
| Exception Flows | Bộ đếm lỗi → join fail-closed 503, đọc fail-open |
| Business Rules | BR-WRM-012 |
| Permissions | — |
| Requirements | FR-WRM-006 |
| Acceptance Criteria | AC-WRM-008 |

### UC-WRM-011 — Xác minh admission token khi tạo hold

| Mục | Nội dung |
|---|---|
| Actors | System (MOD-04 gọi WRM) |
| Trigger | Request tạo hold cho performance có phòng chờ |
| Preconditions | Header `X-Admission-Token` |
| Postconditions | Hold được phép/không; entry `USED` ở hold đầu |
| Main Flow | 1. MOD-04 gọi API-WRM-014 → 2. Kiểm chữ ký, `aud`, `exp`, `pid`, `sub`, `jti` → 3. `VALID` → 4. MOD-04 tạo hold, phát `booking.hold.created` → 5. WRM đặt `USED` |
| Alternative Flows | 4a. Hold thất bại vì ghế đã có người giữ → token vẫn dùng được đến `exp` |
| Exception Flows | Token sai/hết hạn/thu hồi/sai chủ → MOD-04 trả 403, client về SCR-WRM-001 |
| Business Rules | BR-WRM-006, BR-WRM-013, BR-WRM-014 |
| Permissions | Service nội bộ |
| Requirements | FR-WRM-012 |
| Acceptance Criteria | AC-WRM-018, AC-WRM-019 |

### UC-WRM-012 — Bỏ lượt và quay lại hàng

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer; System |
| Trigger | Đến lượt khi khách mất kết nối quá grace, hoặc khách không claim token trước hạn |
| Preconditions | `recall_count < queue.max_recalls` |
| Postconditions | Entry `SKIPPED`; nếu khách recall trong hạn → `WAITING` cùng số, được tiếp nhận ở tick kế tiếp có quota |
| Main Flow | 1. System chuyển entry `SKIPPED`, đặt `recall_deadline` → 2. Gửi WS `queue.turn_missed` + thông báo `WRM_TURN_MISSED` → 3. Khách mở SCR-WRM-001, thấy "Bạn đã lỡ lượt" và đếm ngược → 4. Bấm "Quay lại hàng" → API-WRM-016 → 5. Entry `WAITING` → 6. Tick kế tiếp tiếp nhận → UC-WRM-003 |
| Alternative Flows | 4a. Khách bấm "Rời hàng đợi" → `ABANDONED` (`LEFT`). 5a. Room `PAUSED` → chờ `resume` với vị trí đầu hàng |
| Exception Flows | Quá `recall_deadline` → `ABANDONED` (`SKIP_TIMEOUT`), recall → 409 `WRM_RECALL_NOT_ALLOWED`; đã dùng hết lượt recall → không vào `SKIPPED` mà kết thúc ngay; room đóng → `REJECTED` |
| Business Rules | BR-WRM-009, BR-WRM-024 |
| Permissions | PERM-WRM-013 |
| Requirements | FR-WRM-014 |
| Acceptance Criteria | AC-WRM-022, AC-WRM-023 |

```mermaid
sequenceDiagram
    participant W as Admission Worker
    participant N as MOD-14 Notification
    participant C as Khách
    participant API as WRM API
    W->>W: Đến lượt, last_seen quá grace
    W->>API: entry SKIPPED, recall_deadline = now + 300s
    W--)N: queue.entry.skipped
    N-->>C: Thông báo lỡ lượt kèm link quay lại
    C->>API: POST /queue/entries/{id}/recall
    API-->>C: WAITING, cùng queueNumber
    W->>API: Tick kế tiếp: ADMITTED
```

### UC-WRM-013 — Tự động giảm lưu lượng khi quá tải

| Mục | Nội dung |
|---|---|
| Actors | System (guard); Operator |
| Trigger | Cửa sổ 10 giây có tín hiệu vượt ngưỡng (`queue.overload.*`) hoặc mất tín hiệu MOD-04 |
| Preconditions | Room `OPEN`, `overload_guard_enabled = true` |
| Postconditions | `overload_factor` mới; tốc độ hiệu lực giảm; cảnh báo vận hành; khi factor = 0 khách thấy thông điệp quá tải |
| Main Flow | 1. Guard đọc tín hiệu → 2. Giảm factor theo bậc → 3. Ghi room + outbox `queue.room.overload_changed` → 4. MOD-14 phát cảnh báo cho Operator → 5. Operator theo dõi trên SCR-WRM-004 → 6. Tín hiệu khỏe 3 cửa sổ → factor tăng dần |
| Alternative Flows | 5a. Operator xác định tín hiệu sai → tắt guard có `reason` (API-WRM-008) → factor 1, audit. 5b. Operator chủ động `pause` room (UC-WRM-007) |
| Exception Flows | Mất tín hiệu → factor ≤ 0,5; guard không chạy → giữ factor cuối, cảnh báo |
| Business Rules | BR-WRM-025, BR-WRM-015 |
| Permissions | PERM-WRM-006 (tắt guard), PERM-WRM-009 (xem) |
| Requirements | FR-WRM-015 |
| Acceptance Criteria | AC-WRM-024 |

### UC-WRM-014 — Cấu hình chế độ hàng đợi

| Mục | Nội dung |
|---|---|
| Actors | Organizer; System (MOD-16 FAE, MOD-02 EVT) |
| Trigger | Organizer chuẩn bị mở bán cho performance có nhiều đợt hoặc cần thứ tự đặc biệt |
| Preconditions | Room `DRAFT/SCHEDULED`; PERM-WRM-006; đợt bán (`sales_phases`) đã tạo ở MOD-02 |
| Postconditions | Mỗi đợt có `queue_enabled` có một room; room có `ordering_policy`, `access_policy_id`, `max_wait_minutes` hợp lệ |
| Main Flow | 1. Mở SCR-WRM-003, xem danh sách đợt bán (API-WRM-017) → 2. Tạo room cho đợt (API-WRM-007, `salesPhaseId`) → 3. Chọn chế độ thứ tự `FIFO`/`PRIORITY`/`RANDOMIZED_PRE_OPEN`/`FAE_POLICY` + policy MOD-16 → 4. Đặt `maxWaitMinutes` → 5. `schedule` (API-WRM-009) |
| Alternative Flows | 3a. MOD-16 chưa triển khai → chỉ `FIFO`. 2a. Performance không chia đợt → một room không có `salesPhaseId` |
| Exception Flows | 501 `WRM_MODE_NOT_AVAILABLE`; 422 `WRM_INVALID_CONFIG` (thiếu policy, đợt không thuộc performance); 409 `WRM_ROOM_ALREADY_EXISTS`; đổi khi room chạy → 409 `WRM_CONFIG_LOCKED` |
| Business Rules | BR-WRM-019, BR-WRM-026, BR-WRM-027, BR-WRM-028, BR-WRM-030 |
| Permissions | PERM-WRM-005, PERM-WRM-006, PERM-WRM-007 |
| Requirements | FR-WRM-016, FR-WRM-017, FR-WRM-018 |
| Acceptance Criteria | AC-WRM-025, AC-WRM-026, AC-WRM-027 |

### UC-WRM-015 — Tham gia hàng đợi có điều kiện tư cách

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Mua vé" trong đợt mở bán trước/thành viên/mã mời |
| Preconditions | Room `OPEN/PAUSED`, `eligibility ≠ ALL`; khách đã đăng nhập |
| Postconditions | Đủ tư cách → entry `WAITING` (UC-WRM-001); không đủ → không có entry |
| Main Flow | 1. SCR-WRM-001 hiển thị yêu cầu của đợt (nhập mã mời hoặc "dành cho thành viên") → 2. Khách gửi API-WRM-001 (kèm `presaleCode` nếu cần) → 3. WRM kiểm tư cách (mã qua MOD-02, thành viên/policy qua API-FAE-021) → 4. Cấp số, tạo entry |
| Alternative Flows | 1a. Guest → chuyển đăng nhập (MOD-01) rồi quay lại |
| Exception Flows | 403 `WRM_NOT_ELIGIBLE` (thông báo theo `reason`, gợi ý giờ mở đợt công khai); 429 khi nhập sai mã quá 5 lần/10 phút; 503 khi dịch vụ kiểm tư cách lỗi (khách thử lại sau `Retry-After`) |
| Business Rules | BR-WRM-022, BR-WRM-029 |
| Permissions | PERM-WRM-001 |
| Requirements | FR-WRM-017 |
| Acceptance Criteria | AC-WRM-028 |

### UC-WRM-016 — Nhận thông báo đến lượt

| Mục | Nội dung |
|---|---|
| Actors | Customer, Guest; System (WRM, MOD-14 Notification Center) |
| Trigger | Entry chuyển `ADMITTED` |
| Preconditions | Customer: có ít nhất một kênh bật trong tùy chọn thông báo (MOD-01); Guest: tab mở hoặc đã cho phép Web Notification |
| Postconditions | Khách biết đã đến lượt và mở SCR-WRM-002 trước `tokenExpiresAt` |
| Main Flow | 1. WRM phát `queue.entry.admitted` + WS `queue.admitted` → 2. MOD-14 gửi `WRM_TURN_ARRIVED` theo kênh → 3. Khách bấm thông báo → deep link SCR-WRM-002 → 4. Claim (UC-WRM-003) |
| Alternative Flows | 2a. Guest → chỉ WS/Web Notification. 3a. Khách đang ở SCR-WRM-001 → tự chuyển SCR-WRM-002 |
| Exception Flows | Thông báo tới trễ sau `tokenExpiresAt` → khách thấy trạng thái `SKIPPED` (UC-WRM-012) hoặc `EXPIRED` |
| Business Rules | BR-WRM-005, BR-WRM-023 |
| Permissions | PERM-WRM-002 (chủ entry) |
| Requirements | FR-WRM-013 |
| Acceptance Criteria | AC-WRM-021 |
