# Use Cases — MOD-04 Booking Engine

> 22 use case (UC-BKG-014..022 bổ sung theo đặc tả v2, ADR-014). Requirement `FR-BKG-NNN` tương ứng `FEAT-BKG-NNN`. Catalog toàn hệ thống: [use-case-catalog.md](../../04-requirements/use-case-catalog.md).

## 1. Sơ đồ tổng quan

```mermaid
flowchart LR
    CU["Customer"]
    GU["Guest"]
    OR["Organizer"]
    VM["Venue Manager"]
    OP["Operator"]
    SYS["System / Job"]
    M17["MOD-12 / MOD-15"]
    M02["MOD-02"]
    UC1(["UC-BKG-001 Chọn và giữ ghế"])
    UC2(["UC-BKG-002 Giải phóng ghế"])
    UC3(["UC-BKG-003 Tạo đơn hàng"])
    UC4(["UC-BKG-004 Hủy đơn chờ thanh toán"])
    UC5(["UC-BKG-005 Hết hạn hold"])
    UC6(["UC-BKG-006 Thanh toán sát hạn / muộn"])
    UC7(["UC-BKG-007 Theo dõi sơ đồ thời gian thực"])
    UC8(["UC-BKG-008 Dùng hold trên nhiều tab"])
    UC9(["UC-BKG-009 Tra cứu trạng thái"])
    UC10(["UC-BKG-010 Khóa / mở khóa ghế"])
    UC11(["UC-BKG-011 Phục hồi giao dịch"])
    UC12(["UC-BKG-012 Hold hệ thống"])
    UC13(["UC-BKG-013 Khởi tạo tồn kho"])
    UC14(["UC-BKG-014 Giữ vé khu đứng"])
    UC15(["UC-BKG-015 Giữ nhóm ghế"])
    UC16(["UC-BKG-016 Đổi ghế"])
    UC17(["UC-BKG-017 Checkout: người tham dự, voucher, xác nhận"])
    UC18(["UC-BKG-018 Lịch sử và tìm kiếm đơn"])
    UC19(["UC-BKG-019 Xử lý đơn bất thường"])
    UC20(["UC-BKG-020 Phát hành vé mời"])
    UC21(["UC-BKG-021 Khôi phục sau tải lại / sự cố máy chủ"])
    UC22(["UC-BKG-022 Đồng bộ kho vé"])
    M01["MOD-01 Approval"]
    CU --- UC1 & UC2 & UC3 & UC4 & UC6 & UC7 & UC8 & UC9
    CU --- UC14 & UC15 & UC16 & UC17 & UC18 & UC21
    GU --- UC7
    OR --- UC9 & UC10 & UC18 & UC20
    VM --- UC10
    OP --- UC9 & UC10 & UC11 & UC18 & UC19 & UC22
    SYS --- UC5 & UC6 & UC11 & UC19 & UC21 & UC22
    M01 --- UC20
    M17 --- UC12
    M02 --- UC13
```

## 2. Đặc tả

### UC-BKG-001 — Chọn và giữ ghế

| Mục | Nội dung |
|---|---|
| Actors | Customer (chính); MOD-05 (verify token) |
| Trigger | Khách bấm "Giữ ghế" sau khi chọn 1..6 ghế |
| Preconditions | Đăng nhập; performance `ON_SALE`; không có hold hiệu lực khác ở performance; admission token nếu phòng chờ bật |
| Postconditions | Hold `ACTIVE`, ghế `HELD`, `booking.hold.created`, delta WS |
| Main Flow | 1. Khách chọn ghế trên SCR-BKG-001. 2. Client gửi API-BKG-003 + `Idempotency-Key`. 3. Hệ thống kiểm tra rate limit, idempotency, trạng thái bán, token. 4. Giữ toàn bộ ghế trong một transaction. 5. Trả hold + `expiresAt`; UI bắt đầu đếm ngược và chuyển "Tiếp tục thanh toán". |
| Alternative | A1. Đã có hold → client gắn vào hold đó, thêm ghế qua API-BKG-006. A2. Retry mạng → cùng key, cùng kết quả. A3. Đợt mở bán có điều kiện (presale) → khách nhập `presaleCode`; hold ghi `salesPhaseId` và đếm vào `per_user_limit` của đợt (FEAT-BKG-021). |
| Exception | E1. Một ghế mất → 409, không ghế nào được giữ, UI bỏ chọn ghế mất và giữ ghế còn lại trong selection. E2. Token thiếu → chuyển về phòng chờ. E3. 429 → nút "Giữ ghế" disable theo `Retry-After`. E4. Hạng vé ngoài đợt `ACTIVE` → 422 `BKG_SALES_PHASE_NOT_ELIGIBLE`; vượt giới hạn đợt → 422 `BKG_PHASE_LIMIT_EXCEEDED`; mã presale sai → 403 `BKG_PRESALE_CODE_INVALID`. |
| Business Rules | BR-BKG-001, 002, 003, 004, 005, 007, 008, 009, 010, 011, 024, 033 |
| Permissions | PERM-BKG-001, PERM-BKG-002 |
| Requirements | FR-BKG-001, FR-BKG-002, FR-BKG-011 |
| Acceptance Criteria | AC-BKG-001..006, AC-BKG-018, AC-BKG-048, AC-BKG-049 |

### UC-BKG-002 — Giải phóng ghế

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Bỏ ghế" / "Bỏ giữ tất cả" |
| Preconditions | Hold `ACTIVE` của khách |
| Postconditions | Ghế `AVAILABLE`; hold `RELEASED` (nếu bỏ hết); đơn chờ → `CANCELLED` |
| Main Flow | 1. Khách bấm. 2. API-BKG-007/008. 3. Transaction cập nhật. 4. Delta WS cho mọi client. |
| Alternative | A1. Bỏ ghế cuối → release toàn bộ. |
| Exception | E1. PAYMENT_PENDING → 409, UI giải thích "đang thanh toán". E2. Đã có đơn mà bỏ từng ghế → 409 `BKG_HOLD_HAS_ORDER`. |
| Business Rules | BR-BKG-020, BR-BKG-026 |
| Permissions | PERM-BKG-003 |
| Requirements | FR-BKG-003 |
| Acceptance Criteria | AC-BKG-007, AC-BKG-008 |

### UC-BKG-003 — Tạo đơn hàng

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Xác nhận đặt vé" trên SCR-BKG-002 |
| Preconditions | Hold `ACTIVE` còn ≥ 15 giây; chưa có đơn |
| Postconditions | Đơn `PENDING_PAYMENT`; chuyển sang màn hình thanh toán MOD-08 |
| Main Flow | 1. Khách điền thông tin người mua. 2. API-BKG-009 + key. 3. Server tính giá, tạo đơn + items. 4. Trả đơn, client mở thanh toán. |
| Alternative | A1. Double-click/retry → cùng đơn. A2. Hai tab cùng bấm với key khác → một đơn, tab kia nhận `orderId` có sẵn. |
| Exception | E1. Hold hết hạn → 409, SCR-BKG-005. E2. Còn < 15 giây → 409, đề nghị giữ lại ghế. |
| Business Rules | BR-BKG-003, 006, 007, 011, 012, 013 |
| Permissions | PERM-BKG-004 |
| Requirements | FR-BKG-007, FR-BKG-012 |
| Acceptance Criteria | AC-BKG-013, 014, 019, 020 |

### UC-BKG-004 — Hủy đơn chờ thanh toán

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Hủy đơn" |
| Preconditions | Đơn `PENDING_PAYMENT`, hold `ACTIVE` |
| Postconditions | Đơn `CANCELLED`, hold `RELEASED`, ghế `AVAILABLE` |
| Main Flow | 1. Xác nhận modal. 2. API-BKG-011. 3. Cập nhật + event. |
| Alternative | A1. Hủy lặp → trả trạng thái hiện tại. |
| Exception | E1. Đơn PAID → 409, liên kết tới yêu cầu hoàn tiền (MOD-08). E2. PAYMENT_PENDING → 409. |
| Business Rules | BR-BKG-016, BR-BKG-026 |
| Permissions | PERM-BKG-005 |
| Requirements | FR-BKG-008 |
| Acceptance Criteria | AC-BKG-015 |

### UC-BKG-005 — Hết hạn hold

| Mục | Nội dung |
|---|---|
| Actors | System (sweeper), Customer (nhận thông báo) |
| Trigger | `expires_at ≤ now()` hoặc `payment_deadline_at ≤ now()` |
| Preconditions | Hold `ACTIVE` / `PAYMENT_PENDING` |
| Postconditions | Hold `EXPIRED`, ghế `AVAILABLE`, đơn `EXPIRED`, `hold.status_changed` tới user |
| Main Flow | 1. Mốc 60 giây: `hold.expiring`. 2. Sweeper chọn batch. 3. Expire từng hold. 4. Client hiện modal hết hạn. |
| Alternative | A1. Lazy expiry khi khách thao tác trước khi sweeper chạy. A2. PAYMENT_PENDING quá deadline → hỏi MOD-08 trước khi expire. |
| Exception | E1. Sweeper trễ > 30 giây → alert; lazy check vẫn đảm bảo đúng. |
| Business Rules | BR-BKG-002, 013, 014, 017 |
| Permissions | — (system) |
| Requirements | FR-BKG-004, FR-BKG-005 |
| Acceptance Criteria | AC-BKG-009, 010, 011 |

### UC-BKG-006 — Thanh toán sát hạn và thanh toán muộn

| Mục | Nội dung |
|---|---|
| Actors | Customer, MOD-08, System |
| Trigger | Khách bấm "Thanh toán" khi hold còn ít thời gian; hoặc kết quả payment về muộn |
| Preconditions | Đơn `PENDING_PAYMENT` |
| Postconditions | Đơn `PAID` + vé (MOD-09); hoặc đơn `EXPIRED` + hoàn tiền tự động |
| Main Flow | 1. MOD-08 gọi API-BKG-022 trước `expires_at`. 2. Hold PAYMENT_PENDING, deadline = `expires_at` + 120 giây. 3. Payment SUCCEEDED trong deadline → chuyển đổi nguyên tử. 4. MOD-09 phát hành vé. |
| Alternative | A1. Payment FAILED còn TTL → hold về ACTIVE, khách thử phương thức khác. |
| Exception | E1. Bắt đầu thanh toán sau `expires_at` → 409. E2. SUCCEEDED sau deadline → late payment, hoàn tiền, thông báo khách. |
| Business Rules | BR-BKG-014, 015, 028 |
| Permissions | — (service MOD-08) |
| Requirements | FR-BKG-014 |
| Acceptance Criteria | AC-BKG-022, AC-BKG-023 |

### UC-BKG-007 — Theo dõi sơ đồ ghế thời gian thực

| Mục | Nội dung |
|---|---|
| Actors | Customer, Guest |
| Trigger | Mở trang chọn ghế; mất/khôi phục kết nối |
| Preconditions | Performance có tồn kho |
| Postconditions | Trạng thái client khớp server theo `version` |
| Main Flow | 1. Subscribe `performance:{id}`. 2. Snapshot + `asOfSeq`. 3. Áp delta theo `seq`, `version`. |
| Alternative | A1. Gap → API-BKG-002. A2. Reconnect → resubscribe `lastSeq`. |
| Exception | E1. 410 → snapshot. E2. WS bị chặn → polling 5 giây. |
| Business Rules | BR-BKG-018, 020, 021 |
| Permissions | PERM-BKG-001 |
| Requirements | FR-BKG-006, FR-BKG-013 |
| Acceptance Criteria | AC-BKG-012, AC-BKG-021 |

### UC-BKG-008 — Dùng hold trên nhiều tab / thiết bị

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở thêm tab/thiết bị cùng suất diễn |
| Preconditions | Có hold hiệu lực |
| Postconditions | Mọi tab hiển thị cùng hold |
| Main Flow | 1. Tab mới gọi API-BKG-005. 2. Hiển thị ghế đã giữ + countdown. 3. Thay đổi ở tab nào → `hold.status_changed` + BroadcastChannel tới tab khác. |
| Alternative | A1. Tab cũ thao tác trên hold đã thay đổi → 409, modal xung đột, refetch. |
| Exception | E1. Không hỗ trợ BroadcastChannel → refetch khi tab focus. |
| Business Rules | BR-BKG-004, BR-BKG-019 |
| Permissions | PERM-BKG-006 |
| Requirements | FR-BKG-010 |
| Acceptance Criteria | AC-BKG-017 |

### UC-BKG-009 — Tra cứu trạng thái hold / đơn / tồn kho

| Mục | Nội dung |
|---|---|
| Actors | Customer, Organizer, Operator, Accountant |
| Trigger | Mở SCR-BKG-003/004/006/008 |
| Preconditions | Đăng nhập; có permission + scope |
| Postconditions | Không đổi dữ liệu (trừ lazy expiry) |
| Main Flow | 1. Gọi API đọc. 2. Kiểm tra scope. 3. Trả dữ liệu, PII che theo role. |
| Alternative | A1. Organizer xuất CSV danh sách đơn (audit). |
| Exception | E1. Ngoài scope → 404 với mọi role (không lộ tồn tại); trong scope nhưng thiếu quyền hành động → 403. |
| Business Rules | BR-BKG-017 |
| Permissions | PERM-BKG-006, 007, 008, 016 |
| Requirements | FR-BKG-009 |
| Acceptance Criteria | AC-BKG-016, AC-BKG-030 |

### UC-BKG-010 — Khóa / mở khóa ghế

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Venue Manager, Operator |
| Trigger | Ghế không bán được (thiết bị, sự cố, quota, không mở bán), cần bảo trì, hoặc cần để dành cho khách mời/nhà tài trợ |
| Preconditions | Ghế `AVAILABLE` (khóa/bảo trì/để dành) hoặc `BLOCKED`/`MAINTENANCE`/`RESERVED` (mở); role có lý do/trạng thái đích phù hợp (BR-BKG-031) |
| Postconditions | Trạng thái đổi; `booking.seat.blocked`/`unblocked` và `booking.seat.status_changed`; audit |
| Main Flow | 1. Chọn vùng ghế trên SCR-BKG-007. 2. Chọn trạng thái đích (`BLOCKED` + lý do / `MAINTENANCE` / `RESERVED` + `reservedFor`), ghi chú. 3. API-BKG-015. 4. Hiển thị kết quả. |
| Alternative | A1. Chế độ PARTIAL → bỏ qua ghế không khả dụng. A2. Venue Manager đặt `MAINTENANCE` cho ghế thuộc địa điểm mình. A3. Organizer đặt `RESERVED` rồi phát hành vé mời (UC-BKG-020). |
| Exception | E1. Ghế HELD/PAYMENT_PENDING/SOLD/RECOVERY_HOLD → 409 `BKG_SEAT_NOT_BLOCKABLE`. E2. Lý do/trạng thái đích không thuộc role → 403 `BKG_BLOCK_REASON_NOT_ALLOWED`. E3. `RESERVED` thiếu `reservedFor` → 400 `BKG_RESERVED_FOR_REQUIRED`. |
| Business Rules | BR-BKG-022, BR-BKG-027, BR-BKG-030, BR-BKG-031 |
| Permissions | PERM-BKG-009, PERM-BKG-010, PERM-BKG-017, PERM-BKG-018 |
| Requirements | FR-BKG-016 |
| Acceptance Criteria | AC-BKG-026, AC-BKG-042 |

### UC-BKG-011 — Phục hồi giao dịch

| Mục | Nội dung |
|---|---|
| Actors | System (reconciler), Operator |
| Trigger | Lịch 60 giây; Operator bấm "Chạy reconcile"; alert anomaly |
| Preconditions | Không có run khác cùng phạm vi |
| Postconditions | Anomaly được sửa theo quy tắc hoặc chuyển Operator |
| Main Flow | 1. Quét anomaly (technical-design §8). 2. Đối chiếu MOD-08/MOD-09. 3. Áp hành động. 4. Ghi báo cáo + audit. |
| Alternative | A1. Dry-run. A2. Operator force-release hold kẹt (API-BKG-019). |
| Exception | E1. Nguồn sự thật không phản hồi → giữ nguyên, retry. E2. Phát hiện vi phạm invariant → không tự sửa, alert P1. |
| Business Rules | BR-BKG-025, BR-BKG-027 |
| Permissions | PERM-BKG-008, 011, 012 |
| Requirements | FR-BKG-015 |
| Acceptance Criteria | AC-BKG-024, 025, 029 |

### UC-BKG-012 — Hold hệ thống

| Mục | Nội dung |
|---|---|
| Actors | MOD-12 (Operator thực thi plan đã duyệt), MOD-15 |
| Trigger | Thực thi recovery plan; chạy allocation batch |
| Preconditions | Plan `APPROVED` / batch hợp lệ |
| Postconditions | Hold RECOVERY/ALLOCATION; kết thúc bằng convert, handover, release hoặc expire |
| Main Flow | 1. API-BKG-020 `createSystemHold`. 2. All-or-nothing. 3. Trả `holdId`. |
| Alternative | A1. Offer ACCEPTED → `convertRecoveryHold`. A2. Batch xong → `handoverAllocationHold`. |
| Exception | E1. Ghế không khả dụng → caller tính lại. |
| Business Rules | BR-BKG-001, 008, 023 |
| Permissions | PERM-BKG-013 |
| Requirements | FR-BKG-017 |
| Acceptance Criteria | AC-BKG-027 |

### UC-BKG-013 — Khởi tạo tồn kho

| Mục | Nội dung |
|---|---|
| Actors | MOD-02 (service) |
| Trigger | Organizer chuyển performance sang mở bán (MOD-02) |
| Preconditions | Seat map version PUBLISHED |
| Postconditions | `performance_seats` đầy đủ; MOD-02 được phép chuyển `ON_SALE` |
| Main Flow | 1. MOD-02 gọi API-BKG-021. 2. Sinh theo lô. 3. Trả thống kê. |
| Alternative | A1. Gọi lại → idempotent. |
| Exception | E1. Version chưa PUBLISHED → lỗi, không mở bán. |
| Business Rules | BR-BKG-021 |
| Permissions | PERM-BKG-015 |
| Requirements | FR-BKG-018 |
| Acceptance Criteria | AC-BKG-028 |

### UC-BKG-014 — Giữ vé khu đứng

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách chọn số lượng vé khu đứng (GA) trên SCR-BKG-001 |
| Preconditions | Đăng nhập; performance `ON_SALE`; khu `STANDING` có dòng `performance_zone_inventories`; hạng vé thuộc đợt bán `ACTIVE` |
| Postconditions | Hold `ACTIVE` có item khu đứng (`zone_inventory_id`, `quantity`); `held_qty` tăng; `zone.availability_changed` |
| Main Flow | 1. Client tải số chỗ còn (API-BKG-023). 2. Khách chọn số lượng. 3. Chưa có hold → API-BKG-003 với `zoneItems`; đã có hold → API-BKG-024 (PUT số lượng). 4. Tăng `held_qty` bằng UPDATE có điều kiện sức chứa. 5. Giỏ hiển thị vé khu đứng cùng ghế có số. |
| Alternative | A1. Giảm số lượng / đặt 0 → trả lại `held_qty`. A2. Gửi lại cùng giá trị → kết quả như cũ (PUT giá trị tuyệt đối). |
| Exception | E1. Hết chỗ → 409 `BKG_ZONE_SOLD_OUT` kèm `available`. E2. Tổng vé > `order.max_tickets` → 422 `BKG_MAX_TICKETS_EXCEEDED`. E3. Khu không thuộc suất → 422 `BKG_ZONE_NOT_FOUND`. |
| Business Rules | BR-BKG-003, BR-BKG-032, BR-BKG-033, BR-BKG-035 |
| Permissions | PERM-BKG-001, PERM-BKG-002 |
| Requirements | FR-BKG-019 |
| Acceptance Criteria | AC-BKG-031, AC-BKG-045, AC-BKG-046 |

### UC-BKG-015 — Giữ nhóm ghế nguyên vẹn

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách chọn nhiều ghế và bật "Giữ cùng nhau" |
| Preconditions | Như UC-BKG-001; các ghế cùng performance |
| Postconditions | Hold có các item cùng `seat_group_key`; hoặc không ghế nào bị giữ |
| Main Flow | 1. Khách chọn ghế, bật "Giữ cùng nhau" (tùy chọn "Liền kề"). 2. API-BKG-003 với `seatGroups`. 3. Hệ thống kiểm tra liền kề theo dữ liệu sơ đồ bất biến. 4. Giữ toàn bộ nhóm trong một transaction. |
| Alternative | A1. Bỏ cả nhóm: không xóa lẻ từng ghế; dùng API-BKG-008 (bỏ toàn bộ hold) hoặc đổi nguyên nhóm qua UC-BKG-016. |
| Exception | E1. Một ghế mất → 409, không ghế nào được giữ; UI gợi ý chọn nhóm khác. E2. Không liền kề → 422 `BKG_GROUP_NOT_ADJACENT`. E3. Bỏ 1 ghế của nhóm → 409 `BKG_GROUP_SPLIT_NOT_ALLOWED`. |
| Business Rules | BR-BKG-001, BR-BKG-008, BR-BKG-034 |
| Permissions | PERM-BKG-002, PERM-BKG-003 |
| Requirements | FR-BKG-022 |
| Acceptance Criteria | AC-BKG-050 |

### UC-BKG-016 — Đổi ghế trong giỏ

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách bấm "Đổi ghế" trên giỏ/sơ đồ |
| Preconditions | Hold `ACTIVE` của khách; đơn (nếu có) chưa xác nhận; `swap_count < hold.max_swaps` |
| Postconditions | Ghế mới `HELD`, ghế cũ `AVAILABLE`; `expiresAt` không đổi; `booking.hold.items_swapped` |
| Main Flow | 1. Khách chọn ghế cũ và ghế mới. 2. API-BKG-025 + `Idempotency-Key`. 3. Trong một transaction: giữ ghế mới rồi trả ghế cũ; tính lại đơn nếu có. 4. UI cập nhật giỏ. |
| Alternative | A1. Đổi nguyên nhóm `keepTogether`. |
| Exception | E1. Ghế mới không khả dụng → 409 `BKG_SEAT_UNAVAILABLE`, giỏ giữ ghế cũ. E2. Vượt số lần → 409 `BKG_SWAP_LIMIT_EXCEEDED`. E3. Đơn đã xác nhận → 409 `BKG_ORDER_CONFIRMED`. |
| Business Rules | BR-BKG-002, BR-BKG-036 |
| Permissions | PERM-BKG-002 |
| Requirements | FR-BKG-023 |
| Acceptance Criteria | AC-BKG-051 |

### UC-BKG-017 — Checkout: người tham dự, voucher, xác nhận

| Mục | Nội dung |
|---|---|
| Actors | Customer; MOD-07 (áp voucher/giá); MOD-08 (fee policy, thanh toán) |
| Trigger | Khách bấm "Tiếp tục" từ giỏ (SCR-BKG-002) |
| Preconditions | Hold `ACTIVE` của khách; đơn `PENDING_PAYMENT` đã tạo (UC-BKG-003) |
| Postconditions | Đơn có `confirmed_at`; chuyển sang thanh toán (SCR-PAY-002) hoặc đơn 0 đồng `PAID` |
| Main Flow | 1. Bước "Thông tin": nhập người tham dự theo `attendee_info_mode` (API-BKG-026, `If-Match`). 2. Bước "Ưu đãi": nhập voucher (API-BKG-027), xem phí dịch vụ và tổng. 3. Bước "Xác nhận": đồng ý điều khoản, gửi API-BKG-029 với `pricingVersion`. 4. Hệ thống kiểm tra lại hold, người tham dự, voucher, giá; đặt `confirmed_at`. 5. Trả `nextAction = PAYMENT` → chuyển `/checkout/{orderId}/payment`. |
| Alternative | A1. Tổng = 0 → trong cùng transaction đơn `PAID`, ghế `SOLD`, `nextAction = DONE`. A2. Gỡ voucher (API-BKG-028). A3. Gửi lại cùng key → cùng kết quả. |
| Exception | E1. Thiếu người tham dự → 422 `BKG_ATTENDEE_INFO_REQUIRED`. E2. Voucher bị từ chối → 422 `BKG_VOUCHER_REJECTED`. E3. Giá đổi → 409 `BKG_PRICE_CHANGED`, UI hiển thị giá mới để khách xác nhận lại. E4. Hai tab sửa cùng lúc → 409 `BKG_ORDER_VERSION_CONFLICT`. E5. Hold hết hạn → 409 `BKG_HOLD_EXPIRED`. |
| Business Rules | BR-BKG-012, BR-BKG-037, BR-BKG-038, BR-BKG-039, BR-BKG-040, BR-BKG-043, BR-BKG-044 |
| Permissions | PERM-BKG-021 |
| Requirements | FR-BKG-024, FR-BKG-025, FR-BKG-026 |
| Acceptance Criteria | AC-BKG-034, AC-BKG-037, AC-BKG-038, AC-BKG-052..055 |

### UC-BKG-018 — Lịch sử và tìm kiếm đơn

| Mục | Nội dung |
|---|---|
| Actors | Customer, Organizer, Operator |
| Trigger | Mở SCR-BKG-004 / SCR-BKG-006 / SCR-BKG-009 |
| Preconditions | Đăng nhập; quyền đọc theo scope |
| Postconditions | Danh sách đơn đúng scope; tìm kiếm của role nền tảng có audit |
| Main Flow | 1. Chọn bộ lọc (thời gian, trạng thái, sự kiện) hoặc nhập mã đơn/email/SĐT/nhãn ghế. 2. API-BKG-012 / 013 / 030. 3. Hiển thị theo trang, PII che theo role. 4. Mở chi tiết (API-BKG-010). |
| Alternative | A1. Customer mở yêu cầu hoàn vé từ chi tiết đơn → SCR-PAY-004 (MOD-08). |
| Exception | E1. Tiêu chí tìm không hợp lệ (mẫu, quá ngắn) → 422 `BKG_SEARCH_CRITERIA_INVALID`. E2. Đơn ngoài scope → 404. |
| Business Rules | BR-BKG-026, BR-BKG-047 |
| Permissions | PERM-BKG-006, PERM-BKG-007, PERM-BKG-008 |
| Requirements | FR-BKG-027 |
| Acceptance Criteria | AC-BKG-056, AC-BKG-057 |

### UC-BKG-019 — Xử lý đơn bất thường

| Mục | Nội dung |
|---|---|
| Actors | System (reconciler phát hiện), Operator |
| Trigger | Reconciler ghi `order_anomalies`; Operator mở SCR-BKG-010 |
| Preconditions | Anomaly `OPEN`/`IN_REVIEW` |
| Postconditions | Anomaly `RESOLVED` hoặc `ESCALATED`; hành động ghi audit |
| Main Flow | 1. Operator lọc anomaly theo loại/tuổi. 2. Xem chi tiết đơn, payment, vé. 3. Chọn hành động hợp lệ cho loại (`RECONCILE`, `REQUEST_REFUND`, `LINK_SUPPORT_CASE`, `ESCALATE_TTM`, `MARK_RESOLVED`) + lý do. 4. API-BKG-031 + `Idempotency-Key`. 5. Hệ thống thực hiện qua module sở hữu (MOD-08 hoàn tiền, MOD-09 support). |
| Alternative | A1. Reconciler tự sửa được → anomaly `RESOLVED` tự động. |
| Exception | E1. Thiếu lý do → 400 `BKG_REASON_REQUIRED`. E2. Hành động không hợp lệ → 422 `BKG_ANOMALY_ACTION_NOT_ALLOWED`. E3. Anomaly đã đóng → 409 `BKG_ANOMALY_CLOSED`. |
| Business Rules | BR-BKG-025, BR-BKG-027, BR-BKG-048 |
| Permissions | PERM-BKG-008, PERM-BKG-020 |
| Requirements | FR-BKG-028 |
| Acceptance Criteria | AC-BKG-058 |

### UC-BKG-020 — Phát hành vé mời

| Mục | Nội dung |
|---|---|
| Actors | Organizer; MOD-01 (phê duyệt khi vượt ngưỡng); MOD-09 (phát vé) |
| Trigger | Organizer chọn ghế `RESERVED` trên SCR-BKG-011 và nhập người nhận |
| Preconditions | Suất diễn thuộc tổ chức; ghế `RESERVED`; người nhận có tài khoản |
| Postconditions | Đơn `COMPLIMENTARY` 0 đồng `PAID`, ghế `SOLD`, `booking.order.paid`; hoặc đơn chờ phê duyệt |
| Main Flow | 1. Chọn ghế `RESERVED`. 2. Nhập email người nhận, ghi chú. 3. API-BKG-032 + `Idempotency-Key`. 4. ≤ ngưỡng: trong một transaction tạo đơn `PAID`, ghế `RESERVED → SOLD`. 5. MOD-09 phát vé và gửi qua MOD-14. |
| Alternative | A1. > `invitation.approval_threshold_seats` → 202, đơn `PENDING_PAYMENT` có `approval_request_id`; `identity.approval.approved` → `PAID`; `rejected`/quá hạn → `CANCELLED`/`EXPIRED`, ghế vẫn `RESERVED`. |
| Exception | E1. Ghế không `RESERVED` → 409 `BKG_SEAT_NOT_RESERVED`. E2. Người nhận không tồn tại → 422 `BKG_RECIPIENT_NOT_FOUND`. E3. Ngoài scope → 404. |
| Business Rules | BR-BKG-027, BR-BKG-041 |
| Permissions | PERM-BKG-018, PERM-BKG-019 |
| Requirements | FR-BKG-029 |
| Acceptance Criteria | AC-BKG-059, AC-BKG-060 |

### UC-BKG-021 — Khôi phục sau tải lại trang / sự cố máy chủ

| Mục | Nội dung |
|---|---|
| Actors | Customer, System |
| Trigger | Khách tải lại trang, mở lại trình duyệt, mất kết nối; hoặc instance khởi động lại |
| Preconditions | Khách có hold/đơn hiệu lực; hoặc có giao dịch dở dang trước sự cố |
| Postconditions | UI về đúng bước với dữ liệu server; trạng thái server nhất quán trước khi nhận ghi |
| Main Flow | 1. Client gọi API-BKG-005 và API-BKG-010 khi khởi tạo. 2. Mở lại bước checkout theo trạng thái đơn (`confirmedAt`, người tham dự, voucher). 3. Countdown theo `serverNow`. 4. WS `seat.subscribe` với `epoch`/`lastSeq` → delta hoặc snapshot. |
| Alternative | A1. Hold `PAYMENT_PENDING` → hiển thị "Đang xử lý thanh toán", không cho sửa. A2. Server khởi động lại → lượt reconcile giới hạn `recovery.startup_window_minutes`, tăng `epoch`, rồi mới báo readiness. |
| Exception | E1. Hold đã hết hạn → modal "Hết thời gian giữ ghế", về sơ đồ. E2. `epoch` khác → `seat.snapshot_required` (`EPOCH_CHANGED`). |
| Business Rules | BR-BKG-019, BR-BKG-020, BR-BKG-045 |
| Permissions | PERM-BKG-001, PERM-BKG-006 |
| Requirements | FR-BKG-010, FR-BKG-013, FR-BKG-015 |
| Acceptance Criteria | AC-BKG-036, AC-BKG-039, AC-BKG-041 |

### UC-BKG-022 — Đồng bộ kho vé

| Mục | Nội dung |
|---|---|
| Actors | System (job định kỳ), Operator |
| Trigger | Lịch đồng bộ; Operator chạy từ SCR-BKG-008 (API-BKG-018 phạm vi tồn kho) |
| Preconditions | Không có run khác cùng phạm vi |
| Postconditions | Dữ liệu dẫn xuất khớp nguồn; báo cáo sai lệch I1..I4; audit |
| Main Flow | 1. Kiểm tra I1 (số dòng tồn kho vs sơ đồ), I2 (bộ đếm khu đứng vs item), I3 (ghế vs hold/item), I4 (đã bán vs `sale_cap`). 2. Dry-run báo cáo. 3. Chạy thật sửa dữ liệu dẫn xuất. 4. Ghi báo cáo + audit. |
| Alternative | A1. Chỉ dry-run khi Operator không có quyền chạy thật. |
| Exception | E1. Sai lệch chạm ghế `SOLD`/đơn `PAID` → không tự sửa, tạo anomaly `INVARIANT_VIOLATION` (UC-BKG-019). E2. Run khác đang chạy → 409 `BKG_RECONCILIATION_RUNNING`. |
| Business Rules | BR-BKG-025, BR-BKG-046 |
| Permissions | PERM-BKG-012 |
| Requirements | FR-BKG-020 |
| Acceptance Criteria | AC-BKG-047 |
