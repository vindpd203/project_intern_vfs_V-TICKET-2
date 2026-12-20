# Use Cases — MOD-16 Fair Access Engine (FAE)

## 1. Danh sách

| UC | Tên | Actor chính | Features | Priority |
|---|---|---|---|---|
| UC-FAE-001 | Cấu hình chính sách phân phối | Organizer | FEAT-FAE-001, 003, 004, 005, 006, 007, 008 | Phase 4 |
| UC-FAE-002 | Kích hoạt / hủy kích hoạt chính sách | Organizer | FEAT-FAE-008 | Phase 4 |
| UC-FAE-003 | Đăng ký tham gia lottery | Customer | FEAT-FAE-002, 003 | Phase 4 |
| UC-FAE-004 | Đóng đăng ký và thực thi bốc thăm | Organizer, System | FEAT-FAE-002, 003 | Phase 4 |
| UC-FAE-005 | Công bố và kiểm chứng kết quả | Organizer, Customer, Guest | FEAT-FAE-002, 011 | Phase 4 |
| UC-FAE-006 | Xếp thứ tự admission cho WRM | System (WRM) | FEAT-FAE-001, 004, 005, 007 | Phase 4 |
| UC-FAE-007 | Giữ/giải phóng quota | System (BKG) | FEAT-FAE-006 | Phase 4 |
| UC-FAE-008 | Tạm dừng khẩn cấp và tiếp tục | Operator | FEAT-FAE-008 | Phase 4 |
| UC-FAE-009 | Mô phỏng chính sách | Analyst, Organizer | FEAT-FAE-009 | Phase 4 |
| UC-FAE-010 | Đánh giá tính công bằng | Analyst, Organizer | FEAT-FAE-010 | Phase 4 |
| UC-FAE-011 | Kiểm toán audit trail | Admin, Operator | FEAT-FAE-011 | Phase 4 |
| UC-FAE-012 | Loại entry bot/trùng | Operator | FEAT-FAE-002, 011 | Phase 4 |
| UC-FAE-013 | Kiểm tra giới hạn mua khi giữ ghế | System (MOD-04, MOD-05) | FEAT-FAE-012, 013, 017, 019 | Phase 4 |
| UC-FAE-014 | Cấu hình giới hạn mua và giữ ghế | Organizer | FEAT-FAE-012, 013 | Phase 4 |
| UC-FAE-015 | Quản lý quyền mua thành viên/nhóm khách | Organizer | FEAT-FAE-014, 006 | Phase 4 |
| UC-FAE-016 | Phát hiện lạm dụng và chấm điểm rủi ro | System | FEAT-FAE-015, 016 | Phase 4 |
| UC-FAE-017 | Xử lý hồ sơ rủi ro | Operator | FEAT-FAE-016, 017 | Phase 4 |
| UC-FAE-018 | Hoàn tất xác minh bổ sung | Customer | FEAT-FAE-017 | Phase 4 |
| UC-FAE-019 | Gửi và theo dõi khiếu nại | Customer | FEAT-FAE-018 | Phase 4 |
| UC-FAE-020 | Xét khiếu nại và xem xét lại | Operator, Admin | FEAT-FAE-018 | Phase 4 |
| UC-FAE-021 | Kiểm tra vị trí trùng và tái sử dụng quyền truy cập | System (MOD-05, MOD-04) | FEAT-FAE-019 | Phase 4 |
| UC-FAE-022 | So sánh hiệu quả chính sách | Analyst, Organizer, Operator | FEAT-FAE-020, 010 | Phase 4 |
| UC-FAE-023 | Xem quy tắc công khai và tham gia pre-queue | Guest, Customer | FEAT-FAE-008, 004 | Phase 4 |
| UC-FAE-024 | Quản lý bộ luật rủi ro | Admin, Super Admin | FEAT-FAE-015, 016 | Phase 4 |

```mermaid
flowchart LR
    CU["Customer"] --> UC3["UC-FAE-003 Đăng ký lottery"]
    CU --> UC5["UC-FAE-005 Kiểm chứng kết quả"]
    GU["Guest"] --> UC5
    ORG["Organizer"] --> UC1["UC-FAE-001 Cấu hình"]
    ORG --> UC2["UC-FAE-002 Kích hoạt"]
    ORG --> UC4["UC-FAE-004 Bốc thăm"]
    ORG --> UC9["UC-FAE-009 Mô phỏng"]
    OP["Operator"] --> UC8["UC-FAE-008 Tạm dừng khẩn cấp"]
    OP --> UC12["UC-FAE-012 Loại entry"]
    OP --> UC11["UC-FAE-011 Audit"]
    AN["Analyst"] --> UC9
    AN --> UC10["UC-FAE-010 Công bằng"]
    AD["Admin"] --> UC11
    WRM["MOD-05 WRM"] --> UC6["UC-FAE-006 Xếp thứ tự"]
    BKG["MOD-04 BKG"] --> UC7["UC-FAE-007 Quota"]
```

Use case bổ sung khi đồng bộ đặc tả v2 (§16.1–16.4):

```mermaid
flowchart LR
    CU["Customer"] --> UC18["UC-FAE-018 Xác minh bổ sung"]
    CU --> UC19["UC-FAE-019 Khiếu nại"]
    CU --> UC23["UC-FAE-023 Quy tắc công khai, pre-queue"]
    GU["Guest"] --> UC23
    ORG["Organizer"] --> UC14["UC-FAE-014 Giới hạn mua"]
    ORG --> UC15["UC-FAE-015 Quyền mua thành viên"]
    OP["Operator"] --> UC17["UC-FAE-017 Hồ sơ rủi ro"]
    OP --> UC20["UC-FAE-020 Xét khiếu nại"]
    AD["Admin"] --> UC20
    AD --> UC24["UC-FAE-024 Bộ luật rủi ro"]
    AN["Analyst"] --> UC22["UC-FAE-022 So sánh chính sách"]
    BKG["MOD-04 BKG"] --> UC13["UC-FAE-013 Kiểm tra giới hạn"]
    WRM["MOD-05 WRM"] --> UC21["UC-FAE-021 Vị trí trùng, tái sử dụng"]
    SYS["Event consumer"] --> UC16["UC-FAE-016 Phát hiện, chấm điểm"]
```

## 2. Chi tiết

### UC-FAE-001 — Cấu hình chính sách phân phối
| Mục | Nội dung |
|---|---|
| Actors | Organizer (chính) |
| Trigger | Organizer mở SCR-FAE-001 cho một `sales_phase` |
| Preconditions | Event thuộc tổ chức; `sales_phase` chưa bắt đầu; Organizer có PERM-FAE-002/003/016 |
| Main flow | 1. Chọn chiến lược. 2. Nhập config (cửa sổ, lớp, trọng số, quota, stage). 3. Hệ thống validate realtime (Zod) và server-side. 4. Lưu DRAFT (API-FAE-001/003) |
| Alternative | A1. Sao chép policy của phase khác làm mẫu. A2. Chạy mô phỏng ngay (UC-FAE-009) |
| Exception | E1. Σ quota > sức chứa → `FAE_QUOTA_CAPACITY_EXCEEDED`. E2. > 3 stage → `FAE_STAGE_LIMIT_EXCEEDED`. E3. Policy không ở DRAFT → `FAE_POLICY_LOCKED` |
| Postconditions | Policy DRAFT với `version` mới; audit |
| BR | BR-FAE-003, BR-FAE-008, BR-FAE-009, BR-FAE-010, BR-FAE-011, BR-FAE-012, BR-FAE-018 |
| Permissions | PERM-FAE-002, PERM-FAE-003, PERM-FAE-016 |
| Requirements | FR-FAE-001, FR-FAE-003, FR-FAE-004, FR-FAE-005, FR-FAE-006, FR-FAE-007, FR-FAE-008 |
| AC | AC-FAE-015, AC-FAE-016 |

### UC-FAE-002 — Kích hoạt / hủy kích hoạt chính sách
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Nhấn "Kích hoạt" / "Hủy kích hoạt" |
| Preconditions | Policy DRAFT hợp lệ; không có policy hiệu lực khác cho phase; mô phỏng gần đây nếu Weighted/Hybrid |
| Main flow | 1. API-FAE-004. 2. Validate đầy đủ. 3. Sinh seed + commitment (chiến lược ngẫu nhiên), tạo `lottery_draws` `SCHEDULED` nếu Lottery. 4. `SCHEDULED`. 5. `catalog.performance.sales_opened` → `ACTIVE` |
| Alternative | A1. Hủy kích hoạt trước giờ mở bán (API-FAE-005) → DRAFT, commitment `REVOKED` |
| Exception | E1. `FAE_POLICY_CONFLICT`. E2. `FAE_SIMULATION_REQUIRED`. E3. Hủy kích hoạt sau giờ mở bán → `FAE_POLICY_LOCKED` |
| Postconditions | Commitment công khai qua API-FAE-008; event `access.policy.activated` |
| BR | BR-FAE-002, BR-FAE-003, BR-FAE-004, BR-FAE-016 |
| Permissions | PERM-FAE-004 |
| Requirements | FR-FAE-008 |
| AC | AC-FAE-018 |

### UC-FAE-003 — Đăng ký tham gia lottery
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Customer nhấn "Đăng ký" trên SCR-FAE-003 |
| Preconditions | Draw `REGISTRATION_OPEN`; tài khoản xác minh email + điện thoại, không khóa; chưa đạt `fae.max_wins_per_event` |
| Main flow | 1. Nhập số vé mong muốn (1–6). 2. API-FAE-009 với `Idempotency-Key`. 3. Tạo entry `REGISTERED`, trả `entryId`, `pseudonym` |
| Alternative | A1. Rút đăng ký (API-FAE-011) → `WITHDRAWN`, được đăng ký lại trước khi đóng. A2. Gửi lại cùng `Idempotency-Key` → trả kết quả cũ |
| Exception | E1. `FAE_DUPLICATE_ENTRY`. E2. `FAE_REGISTRATION_CLOSED`. E3. `FAE_WIN_LIMIT_REACHED`. E4. 429 `FAE_RATE_LIMITED` |
| Postconditions | Entry hiển thị trên SCR-FAE-004 |
| BR | BR-FAE-006, BR-FAE-014, BR-FAE-020 |
| Permissions | PERM-FAE-007, PERM-FAE-008 |
| Requirements | FR-FAE-002, FR-FAE-003 |
| AC | AC-FAE-003 |

### UC-FAE-004 — Đóng đăng ký và thực thi bốc thăm
| Mục | Nội dung |
|---|---|
| Actors | Organizer, System (scheduler), Operator (chỉ retry) |
| Trigger | Đến `registrationClosesAt` hoặc Organizer nhấn "Đóng đăng ký" |
| Preconditions | Draw `REGISTRATION_OPEN` |
| Main flow | 1. API-FAE-012: chốt tập entry `REGISTERED`, tính trọng số (Weighted), công bố `entriesHash` → `REGISTRATION_CLOSED`. 2. Cửa sổ loại entry cuối (UC-FAE-012). 3. API-FAE-013: giải mã seed, tính key, chọn người trúng theo cung vé → `DRAWN` (chưa công khai) |
| Alternative | A1. Entry hợp lệ ≤ cung → tất cả `WON` (EC-FAE-001). A2. 0 entry → draw `COMPLETED`, vé chuyển stage kế/bán thường (EC-FAE-002) |
| Exception | E1. Không giải mã được seed → giữ `REGISTRATION_CLOSED`, cảnh báo Operator, **không sinh seed mới** (EC-FAE-003). E2. Lỗi giữa chừng → rollback toàn bộ, Operator retry |
| Postconditions | `resultHash` lưu; mỗi entry có `rank` |
| BR | BR-FAE-004, BR-FAE-007, BR-FAE-008, BR-FAE-021 |
| Permissions | PERM-FAE-009 |
| Requirements | FR-FAE-002, FR-FAE-003 |
| AC | AC-FAE-004, AC-FAE-006 |

### UC-FAE-005 — Công bố và kiểm chứng kết quả
| Mục | Nội dung |
|---|---|
| Actors | Organizer (công bố), Customer, Guest (kiểm chứng) |
| Trigger | Organizer nhấn "Công bố" hoặc lịch `resultsPublishAt` |
| Preconditions | Draw `DRAWN` |
| Main flow | 1. API-FAE-014: reveal seed + drawSalt, khóa kết quả → `PUBLISHED`. 2. Outbox phát `access.draw.completed`. 3. Customer xem kết quả (SCR-FAE-004). 4. Bất kỳ ai tải gói kiểm chứng (API-FAE-015) và chạy lại thuật toán |
| Alternative | A1. Gọi publish lặp lại → idempotent, trả cùng kết quả |
| Exception | E1. WRM chưa nhận event → outbox retry (EC-FAE-010 liên quan tạm dừng) |
| Postconditions | Kết quả bất biến; thông báo người trúng kèm `claimDeadline` |
| BR | BR-FAE-005, BR-FAE-013, BR-FAE-021, BR-FAE-022 |
| Permissions | PERM-FAE-010, PERM-FAE-011 |
| Requirements | FR-FAE-002, FR-FAE-011 |
| AC | AC-FAE-004, AC-FAE-005, AC-FAE-024 |

### UC-FAE-006 — Xếp thứ tự admission cho WRM
| Mục | Nội dung |
|---|---|
| Actors | System — MOD-05 WRM gọi FAE |
| Trigger | `queue.entry.joined` (WRM gọi đồng bộ API-FAE-020) và mỗi chu kỳ admission (API-FAE-022) |
| Preconditions | Policy `ACTIVE` |
| Main flow | 1. WRM gửi `{salesPhaseId, userId, queueEntryId, joinedAt}`. 2. FAE trả `{class, orderingKey}`. 3. Chu kỳ: WRM gửi `batchSize`, backlog theo lớp → FAE trả số lượt mỗi lớp + `admissionAllowed`. 4. Với Lottery: WRM gọi API-FAE-021 kiểm tra tư cách (chỉ `WON`) |
| Alternative | A1. Hybrid: key có tiền tố `stageOrder` |
| Exception | E1. Policy `PAUSED` → `admissionAllowed=false`. E2. FAE timeout > 50 ms → WRM fallback FIFO, gắn cờ |
| Postconditions | WRM admit đúng thứ tự |
| BR | BR-FAE-001, BR-FAE-009, BR-FAE-010, BR-FAE-012 |
| Permissions | Internal (service-to-service) |
| Requirements | FR-FAE-001, FR-FAE-004, FR-FAE-005, FR-FAE-007 |
| AC | AC-FAE-001, AC-FAE-002, AC-FAE-008, AC-FAE-009, AC-FAE-010, AC-FAE-011, AC-FAE-014 |

### UC-FAE-007 — Giữ/giải phóng quota
| Mục | Nội dung |
|---|---|
| Actors | System — MOD-04 BKG |
| Trigger | BKG tạo hold; `booking.hold.released/expired` |
| Preconditions | Policy có quota bucket cho tier |
| Main flow | 1. BKG gọi API-FAE-023 `reserveQuota(bucketId, q)` trong transaction tạo hold; BKG lưu `quota_bucket_id`, `quota_quantity` trên `seat_holds`. 2. UPDATE có điều kiện `used + q ≤ capacity`. 3. Khi hold `RELEASED`/`EXPIRED`, BKG gọi `releaseQuota` **trong cùng transaction chuyển trạng thái hold** — chuyển trạng thái chỉ xảy ra một lần nên không trừ hai lần |
| Alternative | A1. `fallbackToGeneral` → reserve bucket `GENERAL`. A2. Tới `releaseAt` → phần dư trả về `GENERAL` (`access.quota.released`) |
| Exception | E1. `FAE_QUOTA_EXCEEDED` → BKG rollback hold. E2. Lệch bộ đếm → job đối soát (EC-FAE-011) |
| Postconditions | `used` chính xác |
| BR | BR-FAE-011, BR-FAE-014 |
| Permissions | Internal |
| Requirements | FR-FAE-006 |
| AC | AC-FAE-012, AC-FAE-013 |

### UC-FAE-008 — Tạm dừng khẩn cấp và tiếp tục
| Mục | Nội dung |
|---|---|
| Actors | Operator (Super Admin qua break-glass) |
| Trigger | Sự cố (bot tấn công, lỗi thanh toán, quá tải) |
| Preconditions | Policy `ACTIVE` |
| Main flow | 1. Operator nhập lý do (≥ 20 ký tự), `incidentRef`. 2. API-FAE-006 → `PAUSED`, event `access.policy.paused`. 3. WRM ngừng admit. 4. Organizer được thông báo. 5. Hết sự cố → API-FAE-007 → `ACTIVE` |
| Alternative | A1. Performance chuyển `SALES_PAUSED` (MOD-02) → FAE tự chuyển `PAUSED` với lý do hệ thống |
| Exception | E1. `FAE_REASON_REQUIRED`. E2. Organizer gọi → 403 |
| Postconditions | Nội dung policy không đổi; audit mức cao |
| BR | BR-FAE-003, BR-FAE-018, BR-FAE-019 |
| Permissions | PERM-FAE-005 |
| Requirements | FR-FAE-008 |
| AC | AC-FAE-017 |

### UC-FAE-009 — Mô phỏng chính sách
| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer |
| Trigger | Nhấn "Mô phỏng" trên SCR-FAE-002 |
| Preconditions | Policy tồn tại; trong hạn mức run |
| Main flow | 1. Chọn ≤ 4 policy, tham số quần thể, seed. 2. API-FAE-017 → 202 + `runId`. 3. MOD-19 chạy trong schema `sim`. 4. `simulation.run.completed` → FAE tính chỉ số. 5. Hiển thị so sánh |
| Alternative | A1. Chạy lại cùng seed để xác nhận tái lập |
| Exception | E1. Run `FAILED`/timeout (EC-FAE-014) |
| Postconditions | Run gắn `policyVersion` để thỏa BR-FAE-016 |
| BR | BR-FAE-015, BR-FAE-016, BR-FAE-017 |
| Permissions | PERM-FAE-012 |
| Requirements | FR-FAE-009 |
| AC | AC-FAE-019, AC-FAE-020 |

### UC-FAE-010 — Đánh giá tính công bằng
| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer |
| Trigger | Mở SCR-FAE-007 |
| Preconditions | Run `COMPLETED` hoặc policy `ACTIVE`/`CLOSED` |
| Main flow | 1. API-FAE-018. 2. Tổng hợp theo cohort. 3. Ẩn cohort nhỏ. 4. Hiển thị Jain's index, tỉ lệ thành công, tỉ lệ loại, thời gian chờ |
| Alternative | A1. Policy `ACTIVE` → báo cáo tạm |
| Exception | E1. `FAE_REPORT_NOT_READY` |
| Postconditions | Khi policy `CLOSED`, báo cáo được đóng băng |
| BR | BR-FAE-017 |
| Permissions | PERM-FAE-013 |
| Requirements | FR-FAE-010 |
| AC | AC-FAE-021, AC-FAE-022 |

### UC-FAE-011 — Kiểm toán audit trail
| Mục | Nội dung |
|---|---|
| Actors | Admin, Operator, Organizer (tổ chức mình) |
| Trigger | Khiếu nại của khách, kiểm tra định kỳ |
| Preconditions | PERM-FAE-014 |
| Main flow | 1. API-FAE-019 lọc theo policy/draw/actor/thời gian. 2. Xem diff config, lý do tạm dừng, danh sách loại entry. 3. Đối chiếu gói kiểm chứng |
| Alternative | A1. Xuất nhật ký qua tra cứu/xuất audit của MOD-20 TTM (theo quyền, PII che) |
| Exception | E1. Ngoài scope → 404 |
| Postconditions | Hành động đọc audit cũng được ghi |
| BR | BR-FAE-018, BR-FAE-005 |
| Permissions | PERM-FAE-014 |
| Requirements | FR-FAE-011 |
| AC | AC-FAE-023, AC-FAE-005 |

### UC-FAE-012 — Loại entry bot/trùng
| Mục | Nội dung |
|---|---|
| Actors | Operator; System (khi `identity.user.locked`) |
| Trigger | Cờ nghi vấn từ WRM/OPS, báo cáo trùng danh tính |
| Preconditions | Draw `REGISTRATION_OPEN`/`REGISTRATION_CLOSED` |
| Main flow | 1. SCR-FAE-009 liệt kê entry nghi vấn. 2. Operator chọn, nhập `reason` + `evidenceRef`. 3. API-FAE-016 → `EXCLUDED`. 4. Nếu draw đã `REGISTRATION_CLOSED` → tính lại `entriesHash` (phiên bản mới, công khai). 5. Thông báo người dùng |
| Alternative | A1. `identity.user.locked` → tự động loại với `ACCOUNT_LOCKED` |
| Exception | E1. `FAE_DRAW_ALREADY_EXECUTED`. E2. `FAE_REASON_REQUIRED` |
| Postconditions | Tỉ lệ loại được tính vào báo cáo công bằng |
| BR | BR-FAE-007, BR-FAE-018 |
| Permissions | PERM-FAE-015 |
| Requirements | FR-FAE-002, FR-FAE-011 |
| AC | AC-FAE-025 |

### UC-FAE-013 — Kiểm tra giới hạn mua khi giữ ghế
| Mục | Nội dung |
|---|---|
| Actors | System — MOD-04 BKG (giữ ghế), MOD-05 WRM (cấp quyền truy cập) |
| Trigger | Khách bấm giữ ghế (MOD-04); MOD-05 chuẩn bị cấp quyền truy cập trang đặt vé |
| Preconditions | Có `purchase_limit_policies` của sự kiện (hoặc mặc định nền tảng) |
| Main flow | 1. MOD-05 gọi API-FAE-028 với `activeAdmissionsForUserInEvent` → FAE kiểm tra giới hạn phiên, hạn chế, vị trí. 2. Khách chọn ghế, MOD-04 mở transaction tạo hold. 3. MOD-04 gọi API-FAE-021 lấy cohort/quyền, rồi API-FAE-027 `reservePurchaseAllowance(tx, …)`. 4. FAE kiểm tra hạn chế, quyền truy cập (BR-FAE-036), UPDATE có điều kiện bộ đếm suất/sự kiện/đơn/hold đồng thời/cửa sổ thử. 5. MOD-04 gọi API-FAE-023 nếu có quota, COMMIT. 6. Hold kết thúc → `releasePurchaseAllowance` trong transaction chuyển trạng thái hold |
| Alternative | A1. Không có cấu hình riêng → mặc định nền tảng. A2. Hold `ALLOCATION`/`RECOVERY` → bỏ qua kiểm tra hạn mức |
| Exception | E1. `FAE_PURCHASE_LIMIT_EXCEEDED`, `FAE_ORDER_COUNT_LIMIT_EXCEEDED`, `FAE_ACTIVE_HOLD_LIMIT` (409). E2. `FAE_HOLD_ATTEMPT_LIMIT` (429). E3. `FAE_ACCESS_RESTRICTED`, `FAE_VERIFICATION_REQUIRED`, `FAE_ACCESS_REUSE_DETECTED` (403). E4. `FAE_SESSION_LIMIT_EXCEEDED` (MOD-05). Mọi lỗi → MOD-04 rollback, không ghế nào đổi trạng thái |
| Postconditions | Bộ đếm khớp trạng thái hold; mỗi lần bị chặn sinh tín hiệu cho UC-FAE-016 |
| BR | BR-FAE-023, BR-FAE-024, BR-FAE-025, BR-FAE-026, BR-FAE-032, BR-FAE-036 |
| Permissions | Internal (service-to-service) |
| Requirements | FR-FAE-012, FR-FAE-013, FR-FAE-017, FR-FAE-019 |
| AC | AC-FAE-026, AC-FAE-027, AC-FAE-028, AC-FAE-029, AC-FAE-030 |

### UC-FAE-014 — Cấu hình giới hạn mua và giữ ghế
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Organizer mở SCR-FAE-010 |
| Preconditions | Event thuộc tổ chức; chưa đợt nào mở bán; PERM-FAE-018 |
| Main flow | 1. Hệ thống hiển thị mặc định nền tảng và trần. 2. Organizer nhập giới hạn suất/sự kiện/số đơn, hold đồng thời, cửa sổ thử, phiên đồng thời, cohort override. 3. Lưu DRAFT (API-FAE-024). 4. Công bố → `PUBLISHED`, trang quy tắc tăng phiên bản |
| Alternative | A1. Sửa sau khi công bố, trước mốc công khai → `version` mới, `access.rules.published` |
| Exception | E1. Override vượt trần → 422 `FAE_POLICY_INVALID`. E2. Đã mở bán → `FAE_LIMITS_LOCKED`. E3. Sau mốc công khai → `FAE_RULES_LEAD_TIME_VIOLATED`. E4. `If-Match` lệch → `FAE_VERSION_CONFLICT` |
| Postconditions | Policy giới hạn `PUBLISHED`; tự `LOCKED` khi `catalog.sales_phase.opened` đầu tiên |
| BR | BR-FAE-023, BR-FAE-025, BR-FAE-026, BR-FAE-027, BR-FAE-037 |
| Permissions | PERM-FAE-018 |
| Requirements | FR-FAE-012, FR-FAE-013 |
| AC | AC-FAE-026, AC-FAE-048 |

### UC-FAE-015 — Quản lý quyền mua thành viên/nhóm khách
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Organizer mở SCR-FAE-011 cho một đợt presale/hội viên |
| Preconditions | `sales_phase` thuộc tổ chức, chưa kết thúc; PERM-FAE-020 |
| Main flow | 1. Chọn nguồn: quy tắc hạng hội viên, nhập danh sách email, cấp thủ công. 2. Gắn `cohort`, `maxTickets`, thời hạn. 3. API-FAE-029 → kết quả đếm (tạo, trùng, không khớp). 4. Liên kết cohort với bucket quota (FEAT-FAE-006) và lớp ưu tiên |
| Alternative | A1. Thu hồi quyền chưa dùng (API-FAE-031). A2. Xem danh sách có lọc (API-FAE-030) |
| Exception | E1. Thêm quyền khi đợt đã mở → 409 `FAE_LIMITS_LOCKED`. E2. Danh sách > 50.000 dòng → 422 |
| Postconditions | Quyền `ACTIVE`; audit; tên cohort xuất hiện trên trang quy tắc công khai |
| BR | BR-FAE-028, BR-FAE-011 |
| Permissions | PERM-FAE-020 |
| Requirements | FR-FAE-014, FR-FAE-006 |
| AC | AC-FAE-031, AC-FAE-032 |

### UC-FAE-016 — Phát hiện lạm dụng và chấm điểm rủi ro
| Mục | Nội dung |
|---|---|
| Actors | System (consumer domain event, API-FAE-032) |
| Trigger | `booking.hold.*`, `booking.order.*`, `resale.listing.created`, `ml.anomaly.detected`, `identity.session.suspicious_login_detected`, tín hiệu đồng bộ từ MOD-05/MOD-04 |
| Preconditions | `risk_rule_sets` `ACTIVE` |
| Main flow | 1. Consumer kiểm tra `processed_events` (idempotent). 2. Cập nhật bộ đếm cửa sổ trượt theo (user, event). 3. Bộ phát hiện vượt ngưỡng → INSERT `risk_signals`. 4. Tính lại điểm (A9). 5. Vượt `MEDIUM` lần đầu → `risk_assessments` `OPEN`, outbox `access.risk.flagged`. 6. Áp hành động tự động theo mức (BR-FAE-031), outbox `access.restriction.applied` |
| Alternative | A1. Tín hiệu trùng trong cửa sổ khử trùng → tăng `occurrences`. A2. Điểm giảm dưới ngưỡng và không còn hạn chế → assessment `CLOSED` |
| Exception | E1. Event đến trễ (EC-FAE-020). E2. Consumer dừng (EC-FAE-026) |
| Postconditions | Hồ sơ rủi ro sẵn sàng cho Operator (UC-FAE-017) |
| BR | BR-FAE-029, BR-FAE-030, BR-FAE-031, BR-FAE-040 |
| Permissions | Internal |
| Requirements | FR-FAE-015, FR-FAE-016 |
| AC | AC-FAE-033, AC-FAE-034, AC-FAE-035, AC-FAE-036, AC-FAE-037 |

### UC-FAE-017 — Xử lý hồ sơ rủi ro
| Mục | Nội dung |
|---|---|
| Actors | Operator |
| Trigger | Hồ sơ mới trên SCR-FAE-012 (WebSocket `access.risk_flagged`), cảnh báo từ WF26 |
| Preconditions | PERM-FAE-021, PERM-FAE-022; hồ sơ `OPEN`/`UNDER_REVIEW` |
| Main flow | 1. Operator nhận hồ sơ → `UNDER_REVIEW`. 2. Xem điểm, lý do, dòng thời gian tín hiệu, cụm danh tính, hạn chế tự động đã có. 3. Chọn: bỏ qua (`DISMISSED`), yêu cầu xác minh, hạn chế (loại, phạm vi, thời hạn ≤ 30 ngày, lý do). 4. API-FAE-035 → `ACTIONED`, hạn chế tạo/sửa, outbox |
| Alternative | A1. Gỡ sớm hạn chế tự động khi thấy nhầm (API-FAE-036). A2. Cần khóa tài khoản → chuyển đề nghị sang quy trình MOD-01 (ngoài FAE) |
| Exception | E1. `FAE_RESTRICTION_DURATION_EXCEEDED`. E2. `FAE_REASON_REQUIRED`. E3. Hồ sơ đã được Operator khác xử lý → 409 `FAE_VERSION_CONFLICT` |
| Postconditions | Quyết định có `decided_by`, lý do, audit mức cao; khách được thông báo qua MOD-14 |
| BR | BR-FAE-031, BR-FAE-032, BR-FAE-018 |
| Permissions | PERM-FAE-021, PERM-FAE-022, PERM-FAE-023 |
| Requirements | FR-FAE-016, FR-FAE-017 |
| AC | AC-FAE-039 |

### UC-FAE-018 — Hoàn tất xác minh bổ sung
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Thao tác bị chặn với `FAE_VERIFICATION_REQUIRED`; thông báo từ MOD-14 |
| Preconditions | Hạn chế `VERIFICATION_REQUIRED` `ACTIVE`; PERM-FAE-024, PERM-FAE-025 |
| Main flow | 1. Khách mở SCR-FAE-016 (API-FAE-037). 2. Nhận thử thách (OTP gửi qua dịch vụ MOD-01, hoặc thử thách tương tác). 3. Gửi trả lời (API-FAE-038). 4. Đúng → hạn chế `SATISFIED`, quay lại luồng mua |
| Alternative | A1. Thử thách hết hạn → cấp thử thách mới |
| Exception | E1. Sai 5 lần → `FAE_CHALLENGE_FAILED`, giữ hạn chế, tín hiệu mới. E2. Không nhận được OTP → khách khiếu nại (UC-FAE-019) |
| Postconditions | Audit; điểm rủi ro không bị xóa nhưng hành động tự động mức `MEDIUM` không lặp lại trong `fae.verification_grace_hours` (24) |
| BR | BR-FAE-031 |
| Permissions | PERM-FAE-024, PERM-FAE-025 |
| Requirements | FR-FAE-017 |
| AC | AC-FAE-038 |

### UC-FAE-019 — Gửi và theo dõi khiếu nại
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Khách nhấn "Khiếu nại" trên SCR-FAE-016 hoặc trong thông báo |
| Preconditions | Quyết định thuộc khách, trong thời hạn; PERM-FAE-026 |
| Main flow | 1. Chọn quyết định cần khiếu nại. 2. Nhập trình bày, tùy chọn liên kết yêu cầu hỗ trợ MOD-09. 3. API-FAE-039 (`Idempotency-Key`) → `SUBMITTED`, `dueAt`. 4. Theo dõi trên SCR-FAE-015 (WebSocket `access.appeal_status_changed`) |
| Alternative | A1. Rút khiếu nại khi còn `SUBMITTED`. A2. Bị từ chối → yêu cầu xem xét lại (API-FAE-048) |
| Exception | E1. `FAE_APPEAL_WINDOW_CLOSED`. E2. `FAE_APPEAL_ALREADY_OPEN`. E3. `FAE_APPEAL_NOT_ESCALATABLE` |
| Postconditions | Outbox `access.appeal.submitted` |
| BR | BR-FAE-033 |
| Permissions | PERM-FAE-026, PERM-FAE-027 |
| Requirements | FR-FAE-018 |
| AC | AC-FAE-040 |

### UC-FAE-020 — Xét khiếu nại và xem xét lại
| Mục | Nội dung |
|---|---|
| Actors | Operator (lần 1), Admin (xem xét lại) |
| Trigger | Khiếu nại mới trên SCR-FAE-014; khiếu nại `ESCALATED` trên SCR-FAE-020 |
| Preconditions | PERM-FAE-028; người xét thỏa BR-FAE-034 |
| Main flow | 1. Nhận khiếu nại → `UNDER_REVIEW`. 2. Xem quyết định gốc, bằng chứng, trình bày của khách, kết quả xác minh. 3. Quyết định `UPHELD`/`PARTIALLY_UPHELD`/`REJECTED` + lý do (API-FAE-042). 4. `UPHELD` → gỡ hạn chế/khôi phục vị trí cho các đợt chưa chốt, đánh dấu `FALSE_POSITIVE`, cùng transaction. 5. Outbox `access.appeal.resolved` |
| Alternative | A1. Admin xét khiếu nại `ESCALATED` — kết quả cuối |
| Exception | E1. `FAE_REVIEWER_CONFLICT`. E2. Bốc thăm đã thực thi → không đổi kết quả (BR-FAE-005, EC-FAE-021) |
| Postconditions | Số liệu cảnh báo nhầm cập nhật cho FEAT-FAE-010 |
| BR | BR-FAE-033, BR-FAE-034, BR-FAE-005 |
| Permissions | PERM-FAE-028, PERM-FAE-023 |
| Requirements | FR-FAE-018 |
| AC | AC-FAE-041 |

### UC-FAE-021 — Kiểm tra vị trí trùng và tái sử dụng quyền truy cập
| Mục | Nội dung |
|---|---|
| Actors | System — MOD-05 WRM (join), MOD-04 BKG (giữ ghế) |
| Trigger | Join phòng chờ (API-FAE-020); tạo hold (API-FAE-027) |
| Preconditions | Access policy `ACTIVE`, có `clusterPolicy` |
| Main flow | 1. MOD-05 gửi `clusterHints`. 2. FAE INSERT `access_positions` (unique theo cụm). 3. Trùng → `DEMOTE`/`REJECT`/`FLAG_ONLY`, tín hiệu `MULTI_ACCOUNT_POSITION`. 4. Khi giữ ghế, đối chiếu `queueEntryId` ↔ chủ vị trí, đếm thiết bị dùng quyền |
| Alternative | A1. Khách chưa đăng nhập → chỉ áp tầng MOD-05 (FEAT-WRM-008) |
| Exception | E1. `FAE_DUPLICATE_POSITION`. E2. `FAE_ACCESS_REUSE_DETECTED` |
| Postconditions | Đúng một vị trí `ACTIVE` mỗi cụm mỗi đợt |
| BR | BR-FAE-035, BR-FAE-036 |
| Permissions | Internal |
| Requirements | FR-FAE-019 |
| AC | AC-FAE-042, AC-FAE-043 |

### UC-FAE-022 — So sánh hiệu quả chính sách
| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer (tổ chức mình), Operator |
| Trigger | Mở SCR-FAE-019 hoặc tab so sánh của SCR-FAE-007 |
| Preconditions | PERM-FAE-030; ≥ 2 policy `CLOSED` hoặc run `COMPLETED` |
| Main flow | 1. Chọn 2–6 mục. 2. API-FAE-046. 3. Xem bảng chỉ số chuẩn hóa theo cầu/cung, biểu đồ, cảnh báo |
| Alternative | A1. Xuất qua khung báo cáo MOD-11 |
| Exception | E1. `FAE_COMPARISON_INVALID`. E2. Mục ngoài phạm vi → 404 |
| Postconditions | Không thay đổi dữ liệu |
| BR | BR-FAE-039, BR-FAE-017 |
| Permissions | PERM-FAE-030 |
| Requirements | FR-FAE-020, FR-FAE-010 |
| AC | AC-FAE-044, AC-FAE-045, AC-FAE-046 |

### UC-FAE-023 — Xem quy tắc công khai và tham gia pre-queue
| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Mở trang sự kiện → "Quy tắc mua vé công bằng" (SCR-FAE-018) |
| Preconditions | Quy tắc đã công bố (BR-FAE-037) |
| Main flow | 1. API-FAE-047 trả quy tắc phiên bản hiện hành + lịch sử. 2. Khách xem mốc thời gian, giới hạn, nhóm có quyền, chính sách hạn chế/khiếu nại. 3. Nếu có pre-queue: từ `preQueueOpensAt` khách vào phòng chờ (MOD-05), thấy "đang chờ bốc thăm thứ tự"; tại `T0` nhận vị trí theo key HMAC |
| Alternative | A1. Quy tắc đổi trước giờ mở bán → thông báo phiên bản mới |
| Exception | E1. Chưa công bố → 404 `FAE_RULES_NOT_PUBLISHED` |
| Postconditions | — |
| BR | BR-FAE-037, BR-FAE-038 |
| Permissions | PERM-FAE-001 |
| Requirements | FR-FAE-008, FR-FAE-004 |
| AC | AC-FAE-047, AC-FAE-048 |

### UC-FAE-024 — Quản lý bộ luật rủi ro
| Mục | Nội dung |
|---|---|
| Actors | Admin, Super Admin |
| Trigger | Điều chỉnh ngưỡng sau báo cáo cảnh báo nhầm cao hoặc kiểu lạm dụng mới |
| Preconditions | PERM-FAE-029 |
| Main flow | 1. Mở SCR-FAE-017, sao chép phiên bản `ACTIVE` thành `DRAFT`. 2. Sửa tham số bộ phát hiện, trọng số, ngưỡng mức, nửa đời decay (API-FAE-044). 3. Admin khác kích hoạt (API-FAE-045) → phiên bản cũ `RETIRED` |
| Alternative | A1. Xem so sánh tỷ lệ cảnh báo nhầm theo phiên bản (FEAT-FAE-010) trước khi đổi |
| Exception | E1. Ngưỡng không tăng dần → 422 `FAE_RULE_SET_INVALID`. E2. Người tạo tự kích hoạt (Admin) → 403 `FAE_REVIEWER_CONFLICT` |
| Postconditions | Áp dụng cho tín hiệu mới; quyết định cũ giữ nguyên (BR-FAE-029) |
| BR | BR-FAE-029, BR-FAE-030 |
| Permissions | PERM-FAE-029 |
| Requirements | FR-FAE-015, FR-FAE-016 |
| AC | AC-FAE-033, AC-FAE-036 |
