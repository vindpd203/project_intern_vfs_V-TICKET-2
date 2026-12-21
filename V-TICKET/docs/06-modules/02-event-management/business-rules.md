# Business Rules — MOD-02 EVT

> Phân loại theo [business-invariants.md §1](../../03-business-analysis/business-invariants.md). Giá trị policy là **đề xuất**; mặc định lấy từ [domain-model.md §5](../../08-system-design/domain-model.md) khi có.

## 1. Bảng tóm tắt

| BR | Tên ngắn | Loại | Enforcement Layer | Feature | Test Cases |
|---|---|---|---|---|---|
| BR-EVT-001 | Chỉ tổ chức ACTIVE được tạo/nộp/công khai | Business Rule | Domain (qua ACC) | FEAT-EVT-001, FEAT-EVT-011, FEAT-EVT-012 | TC-EVT-002, TC-EVT-059 |
| BR-EVT-002 | Checklist nộp duyệt | Business Rule | Domain | FEAT-EVT-011 | TC-EVT-022, TC-EVT-036, TC-EVT-037 |
| BR-EVT-003 | SOD-03: người duyệt không thuộc tổ chức | Business Rule (SoD) | Domain + Guard | FEAT-EVT-011, FEAT-EVT-014 | TC-EVT-038, TC-EVT-050 |
| BR-EVT-004 | Ma trận chỉnh sửa theo trạng thái | Business Rule | Domain | FEAT-EVT-002 | TC-EVT-005, TC-EVT-007, TC-EVT-008 |
| BR-EVT-005 | Chính sách có phiên bản, đơn giữ phiên bản lúc mua | Business Rule | Domain + DB (bản ghi bất biến) | FEAT-EVT-008, FEAT-EVT-009 | TC-EVT-028 |
| BR-EVT-006 | Thời gian suất diễn hợp lệ | Business Rule | Backend + Domain | FEAT-EVT-005 | TC-EVT-019, TC-EVT-069 |
| BR-EVT-007 | Không trùng lịch tại venue (buffer) | Configurable Policy | Domain + advisory lock | FEAT-EVT-005, FEAT-EVT-013 | TC-EVT-015, TC-EVT-016 |
| BR-EVT-008 | Suất gắn seat map version PUBLISHED, khóa sau khi mở bán | Invariant ref (INV-008) + Business Rule | Domain + DB | FEAT-EVT-005 | TC-EVT-014, TC-EVT-017, TC-EVT-018, TC-EVT-067 |
| BR-EVT-009 | Mỗi ghế thuộc đúng một hạng vé trong một suất | Business Rule | Domain (phân giải) + DB unique | FEAT-EVT-006 | TC-EVT-021, TC-EVT-022 |
| BR-EVT-010 | Sức chứa/sale cap/holdback không vi phạm HELD+SOLD | Invariant ref (INV-009) | BKG conditional update + Domain | FEAT-EVT-007 | TC-EVT-023, TC-EVT-024 |
| BR-EVT-011 | Giá trị mặc định & giới hạn chính sách bán | Configurable Policy | Domain | FEAT-EVT-001, FEAT-EVT-008 | TC-EVT-001, TC-EVT-026 |
| BR-EVT-012 | Chính sách hoàn tiền; BTC hủy luôn hoàn 100% | Business Rule | Domain (EVT định nghĩa, PAY thực thi) | FEAT-EVT-009 | TC-EVT-029 |
| BR-EVT-013 | Quy tắc đợt mở bán | Business Rule | Domain | FEAT-EVT-010 | TC-EVT-030, TC-EVT-031, TC-EVT-032 |
| BR-EVT-014 | Điều kiện công khai & tự động mở bán | Business Rule | Domain + Scheduler | FEAT-EVT-010, FEAT-EVT-012 | TC-EVT-030, TC-EVT-041 |
| BR-EVT-015 | Đóng băng chính sách bán khi đang ON_SALE | Business Rule | Domain | FEAT-EVT-008 | TC-EVT-027 |
| BR-EVT-016 | Hoãn & dời lịch | Business Rule + Configurable Policy | Domain | FEAT-EVT-013 | TC-EVT-044, TC-EVT-045, TC-EVT-046 |
| BR-EVT-017 | Hủy: lan truyền bắt buộc, không đảo ngược | Business Rule | Domain + Outbox | FEAT-EVT-014 | TC-EVT-048, TC-EVT-051, TC-EVT-061 |
| BR-EVT-018 | Hủy có đơn PAID cần phê duyệt | Business Rule (SoD) | Domain workflow | FEAT-EVT-014 | TC-EVT-049, TC-EVT-050 |
| BR-EVT-019 | Tự động kết thúc | Configurable Policy | Scheduler | FEAT-EVT-015 | TC-EVT-055, TC-EVT-056 |
| BR-EVT-020 | Từ chối phải có lý do | Business Rule | Backend | FEAT-EVT-011 | TC-EVT-039 |
| BR-EVT-021 | Quy tắc sao chép | Business Rule | Domain | FEAT-EVT-003 | TC-EVT-009, TC-EVT-010 |
| BR-EVT-022 | Báo cáo tổng hợp, không PII, eventual | Business Rule | Query/Projection | FEAT-EVT-016 | TC-EVT-057, TC-EVT-070 |
| BR-EVT-023 | Operator tạm dừng bán khẩn cấp | Business Rule | Domain + Guard | FEAT-EVT-010 | TC-EVT-033 |
| BR-EVT-024 | Quy tắc địa điểm | Business Rule | Domain | FEAT-EVT-004 | TC-EVT-011, TC-EVT-012, TC-EVT-068 |
| BR-EVT-025 | Chuyển trạng thái theo state machine | Technical Constraint | Domain (state machine) | Mọi feature vòng đời | TC-EVT-007, TC-EVT-042 |
| BR-EVT-026 | Giới hạn kích thước | Technical Constraint | Backend | FEAT-EVT-001, FEAT-EVT-005, FEAT-EVT-006, FEAT-EVT-007 | TC-EVT-060, TC-EVT-065 |
| BR-EVT-027 | Đổi giá không ảnh hưởng đơn đã bán | Business Rule (+ INV-010) | Domain (BKG lưu giá snapshot) | FEAT-EVT-002, FEAT-EVT-006 | TC-EVT-064 |
| BR-EVT-028 | Domain event qua Transactional Outbox | Technical Constraint | DB transaction | Mọi feature đổi trạng thái | TC-EVT-062 |
| BR-EVT-029 | Xóa cứng chỉ với DRAFT chưa từng nộp | Business Rule | Domain | FEAT-EVT-002 | TC-EVT-063 |
| BR-EVT-030 | Đồng bộ trạng thái Event – Performance | Business Rule | Domain service | FEAT-EVT-005, FEAT-EVT-013, FEAT-EVT-014, FEAT-EVT-015 | TC-EVT-054, TC-EVT-055 |
| BR-EVT-031 | Trạng thái bán của Event tổng hợp từ Performance (14 trạng thái) | Business Rule | Domain service | FEAT-EVT-010, FEAT-EVT-015 | TC-EVT-115 |
| BR-EVT-032 | Bắt đầu/kết thúc suất (`IN_PROGRESS`) | Business Rule + Configurable Policy | Scheduler + Domain | FEAT-EVT-015 | TC-EVT-116 |
| BR-EVT-033 | Lưu trữ sự kiện (`ARCHIVED`) | Business Rule + Configurable Policy | Scheduler + Domain | FEAT-EVT-015 | TC-EVT-116, TC-EVT-117 |
| BR-EVT-034 | Xử lý hoàn tiền sau hủy (`REFUND_PROCESSING`) | Business Rule | Domain + Projection | FEAT-EVT-014 | TC-EVT-117 |
| BR-EVT-035 | Phê duyệt qua engine MOD-01 | Business Rule (SoD) | Domain + Consumer | FEAT-EVT-011, FEAT-EVT-014, FEAT-EVT-032 | TC-EVT-118, TC-EVT-114 |
| BR-EVT-036 | Hiển thị công khai & bộ sưu tập trang chủ | Business Rule | Query + Domain | FEAT-EVT-012, FEAT-EVT-017, FEAT-EVT-018 | TC-EVT-071, TC-EVT-072, TC-EVT-073, TC-EVT-074 |
| BR-EVT-037 | Tìm kiếm, lọc, sắp xếp | Business Rule + Technical Constraint | Backend + Query | FEAT-EVT-018 | TC-EVT-075, TC-EVT-076 |
| BR-EVT-038 | Yêu thích & theo dõi | Business Rule | Backend + DB unique | FEAT-EVT-019 | TC-EVT-077, TC-EVT-078 |
| BR-EVT-039 | Đăng ký thông báo mở bán | Business Rule + Configurable Policy | Domain + Scheduler | FEAT-EVT-020 | TC-EVT-079, TC-EVT-080 |
| BR-EVT-040 | Media & nội dung | Business Rule + Technical Constraint | Backend | FEAT-EVT-021 | TC-EVT-081, TC-EVT-082 |
| BR-EVT-041 | Danh mục sự kiện | Business Rule | Domain + DB | FEAT-EVT-022 | TC-EVT-083 |
| BR-EVT-042 | Nghệ sĩ & nhà tài trợ | Business Rule | Backend | FEAT-EVT-023 | TC-EVT-084 |
| BR-EVT-043 | Điều khoản & độ tuổi | Business Rule | Domain (EVT định nghĩa, BKG/TKT áp dụng) | FEAT-EVT-024 | TC-EVT-085, TC-EVT-086 |
| BR-EVT-044 | Khu vực, cổng, tiện ích, tiếp cận | Business Rule | Domain + DB | FEAT-EVT-025 | TC-EVT-087, TC-EVT-088 |
| BR-EVT-045 | Lịch địa điểm, trùng lịch & bảo trì | Business Rule | Domain + advisory lock | FEAT-EVT-005, FEAT-EVT-026 | TC-EVT-089, TC-EVT-090, TC-EVT-091 |
| BR-EVT-046 | Tạo nhiều suất | Business Rule | Domain (all-or-nothing) | FEAT-EVT-005 | TC-EVT-092, TC-EVT-093 |
| BR-EVT-047 | Khách hàng bị ảnh hưởng | Business Rule | Domain | FEAT-EVT-027 | TC-EVT-094, TC-EVT-095 |
| BR-EVT-048 | Loại vé | Business Rule | Domain (EVT định nghĩa, BKG thực thi) | FEAT-EVT-028 | TC-EVT-096, TC-EVT-097, TC-EVT-098 |
| BR-EVT-049 | Vé mời | Business Rule + Configurable Policy | Domain + BKG conditional update | FEAT-EVT-029 | TC-EVT-099, TC-EVT-100, TC-EVT-101 |
| BR-EVT-050 | Quyền của vé | Business Rule | Domain (snapshot ở BKG/TKT) | FEAT-EVT-009, FEAT-EVT-030 | TC-EVT-102 |
| BR-EVT-051 | Giới hạn vé mỗi người | Configurable Policy | Domain (EVT định nghĩa, BKG thực thi) | FEAT-EVT-008 | TC-EVT-103 |
| BR-EVT-052 | Loại đợt mở bán | Business Rule | Domain | FEAT-EVT-031 | TC-EVT-104 |
| BR-EVT-053 | Quota theo đợt & chuyển vé còn lại | Business Rule | Domain + Scheduler (EVT), BKG đếm | FEAT-EVT-031 | TC-EVT-105, TC-EVT-106, TC-EVT-107 |
| BR-EVT-054 | Tạm dừng bán cấp sự kiện | Business Rule | Domain service | FEAT-EVT-010 | TC-EVT-108 |
| BR-EVT-055 | Cấu hình chương trình khuyến mãi | Business Rule + Configurable Policy | Domain + DB | FEAT-EVT-032 | TC-EVT-109, TC-EVT-110, TC-EVT-121, TC-EVT-122 |
| BR-EVT-056 | Loại ưu đãi & đối tượng | Business Rule | Domain | FEAT-EVT-033 | TC-EVT-111 |
| BR-EVT-057 | Giới hạn lượt, ngân sách, kết hợp | Business Rule | Domain (EVT kiểm tra cấu hình; PRC thực thi) | FEAT-EVT-034 | TC-EVT-112 |
| BR-EVT-058 | Thống kê khuyến mãi | Business Rule | Projection | FEAT-EVT-035 | TC-EVT-113 |
| BR-EVT-059 | Phê duyệt khuyến mãi ngân sách lớn | Business Rule (SoD) + Configurable Policy | Domain + engine MOD-01 | FEAT-EVT-032 | TC-EVT-114 |
| BR-EVT-060 | Chia sẻ sự kiện | Business Rule | Backend (SSR meta) | FEAT-EVT-012 | TC-EVT-119 |
| BR-EVT-061 | Giá niêm yết theo suất | Business Rule | Domain | FEAT-EVT-006 | TC-EVT-120 |
| BR-EVT-062 | Gắn lại seat map version cho suất đã mở bán | Business Rule | Domain EVT + MOD-03 + MOD-12 + engine MOD-01 | FEAT-EVT-005 | TC-EVT-123 |

## 2. Chi tiết

### BR-EVT-001 — Tổ chức ACTIVE
| Mục | Nội dung |
|---|---|
| Description | Tạo sự kiện, nộp duyệt, công khai, tạo venue chỉ khi `organizations.status = ACTIVE` (đọc đồng bộ từ ACC, không chỉ dựa vào event bất đồng bộ) |
| Reason | BR-ACC-018, BR-ACC-033 |
| Trigger | API-EVT-001, 005, 008, 016 |
| Expected Result | 403 `EVT_ORGANIZATION_NOT_ACTIVE` |
| Exception | Sự kiện đang bán khi tổ chức bị đình chỉ **không** bị dừng tự động (Operator quyết định) |

### BR-EVT-002 — Checklist nộp duyệt
| Mục | Nội dung |
|---|---|
| Description | Nộp được khi: (1) ≥ 1 suất SCHEDULED, start trong tương lai; (2) mỗi suất có seat map version PUBLISHED cùng venue; (3) ≥ 1 hạng vé có giá; (4) mọi ghế bán được của mỗi suất có đúng 1 hạng (0 ghế chưa gán) hoặc khu đứng có `gaCapacity` > 0; (5) chính sách bán, hoàn tiền và điều khoản tham gia (`TERMS`, BR-EVT-043) tồn tại; (6) mỗi suất có ≥ 1 đợt mở bán; (7) mô tả ≥ 50 ký tự, có banner chính (`event_media`, BR-EVT-040); (8) có danh mục chính `ACTIVE` (BR-EVT-041) |
| Expected Result | 422 `EVT_SUBMISSION_INCOMPLETE` với `checklist[{item, passed, detail}]` |
| Enforcement | Domain service `SubmissionChecklist` (cũng dùng lại khi công khai) |

### BR-EVT-003 — SOD-03
| Mục | Nội dung |
|---|---|
| Description | Admin/Super Admin là thành viên (bất kỳ trạng thái ACTIVE) của tổ chức sở hữu sự kiện không được duyệt/từ chối sự kiện, không phê duyệt yêu cầu hủy của sự kiện đó. Từ đặc tả v2: kiểm tra được cấu hình thành điều kiện của approval policy `EVENT_REVIEW`/`EVENT_CANCELLATION` trong engine MOD-01 (EVT gửi `organizationId` kèm request) và EVT kiểm tra lại khi nhận `identity.approval.approved` (BR-EVT-035) |
| Reason | [role-overview SOD-03](../../05-roles-permissions/role-overview.md) |
| Expected Result | 403 `EVT_CONFLICT_OF_INTEREST` |
| Exception | Không |

### BR-EVT-004 — Ma trận chỉnh sửa theo trạng thái
| Nhóm trường | DRAFT / REJECTED | PENDING_REVIEW | APPROVED | PUBLISHED / POSTPONED (chưa bán vé nào) | PUBLISHED / POSTPONED (đã có HELD/SOLD) | COMPLETED / CANCELLED |
|---|---|---|---|---|---|---|
| Nội dung (mô tả, ảnh, liên hệ, độ tuổi) | Sửa | Khóa | Sửa | Sửa | Sửa | Khóa |
| Tiêu đề, thể loại | Sửa | Khóa | Sửa → về DRAFT | Sửa (ghi audit) | Khóa | Khóa |
| Venue của sự kiện | Sửa | Khóa | Sửa → về DRAFT | Khóa | Khóa | Khóa |
| Thêm suất / hạng / đợt tương lai | Sửa | Khóa | Sửa → về DRAFT | Sửa | Sửa | Khóa |
| Ngày giờ suất đã có | Sửa | Khóa | Sửa → về DRAFT | Sửa (suất SCHEDULED) | Chỉ qua Hoãn/dời lịch | Khóa |
| Seat map version của suất | Sửa | Khóa | Sửa → về DRAFT | Sửa nếu suất chưa từng mở bán | Khóa (INV-008) | Khóa |
| Giá hạng vé | Sửa | Khóa | Sửa → về DRAFT | Sửa | Sửa, chỉ áp dụng đơn mới (BR-EVT-027) | Khóa |
| Xóa hạng/suất | Sửa | Khóa | Sửa → về DRAFT | Xóa nếu chưa từng mở bán | Khóa (dùng hủy suất) | Khóa |
| Chính sách bán | Sửa | Khóa | Sửa | Sửa nếu không ON_SALE (BR-EVT-015) | Sửa nếu không ON_SALE | Khóa |
| Chính sách hoàn tiền | Sửa | Khóa | Sửa | Sửa (phiên bản mới) | Sửa (phiên bản mới, BR-EVT-005) | Khóa |

Expected Result: trường bị khóa → 409 `EVT_EDIT_RESTRICTED` + `restrictedFields`. "Đã có HELD/SOLD" = có ghế đã cam kết (`HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`, `SOLD`) đọc từ BKG `InventoryQueryService` tại thời điểm sửa.

Ánh xạ 14 trạng thái (đặc tả v2) vào các cột: cột "PUBLISHED / POSTPONED" áp dụng cho `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `POSTPONED`; `IN_PROGRESS` dùng cột "đã có HELD/SOLD" nhưng không thêm suất/hạng/đợt mới; cột "COMPLETED / CANCELLED" áp dụng cho `COMPLETED`, `CANCELLED`, `REFUND_PROCESSING`, `ARCHIVED`. Nhóm "Nội dung" gồm cả media, nghệ sĩ, nhà tài trợ, danh mục (FEAT-EVT-021..023); điều khoản theo BR-EVT-043.

### BR-EVT-005 — Phiên bản chính sách
| Mục | Nội dung |
|---|---|
| Description | `event_policies` là bản ghi bất biến; sửa = insert phiên bản mới (`version+1`), phiên bản cũ có `superseded_at`. BKG lưu `sales_policy_version_id` và `refund_policy_version_id` lên đơn khi tạo đơn; PAY xử lý hoàn tiền theo phiên bản của đơn |
| Exception | Organizer được áp dụng phiên bản mới cho đơn cũ **chỉ khi** có lợi hơn cho khách (hạn dài hơn hoặc phí thấp hơn) |
| Reason | Không thay đổi luật sau khi khách đã trả tiền |

### BR-EVT-006 — Thời gian suất diễn
| Mục | Nội dung |
|---|---|
| Description | `startAt > now + 1h`; `endAt > startAt`; `endAt − startAt ≤ 24h`; `doorsOpenAt ∈ [startAt − 4h, startAt]`; client gửi ISO 8601 có offset, hiển thị và nhập theo `Asia/Ho_Chi_Minh`, lưu UTC |
| Expected Result | 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-007 — Không trùng lịch tại venue
| Mục | Nội dung |
|---|---|
| Description | Hai suất chưa kết thúc (không CANCELLED/COMPLETED) cùng venue không được có khoảng `[startAt − buffer, endAt + buffer)` giao nhau; `performance.venue_buffer_minutes` = 60 |
| Enforcement | `pg_advisory_xact_lock(venue_id)` + truy vấn giao khoảng; (tùy chọn) exclusion constraint `tstzrange` với `btree_gist` |
| Expected Result | 409 `EVT_VENUE_SCHEDULE_CONFLICT` kèm suất xung đột (chỉ id nếu khác tổ chức) |

### BR-EVT-008 — Seat map version của suất (INV-008)
| Mục | Nội dung |
|---|---|
| Description | `performances.seat_map_version_id` phải là phiên bản PUBLISHED của một seat map thuộc venue của sự kiện. Đổi phiên bản tự do chỉ khi suất SCHEDULED và **chưa từng** ON_SALE (`first_sales_opened_at IS NULL`); sau khi đã mở bán chỉ gắn lại theo BR-EVT-062 (yêu cầu thay đổi MOD-03 đã duyệt). MAP không được ARCHIVE phiên bản đang được suất chưa kết thúc tham chiếu — EVT cung cấp `SeatMapUsageQuery` |
| Expected Result | 422 `EVT_SEAT_MAP_NOT_PUBLISHED`; 409 `EVT_SEAT_MAP_LOCKED` |

### BR-EVT-009 — Một ghế một hạng
| Mục | Nội dung |
|---|---|
| Description | Phân bổ theo quy tắc `tier_allocations` với ưu tiên SEAT > ROW > SECTION; hai quy tắc cùng mức trên cùng mục tiêu bị cấm (DB unique `(performance_id, target_type, target_id)`); kết quả phân giải lưu `performance_seats.ticket_tier_id` khi BKG pre-materialize |
| Expected Result | 422 `EVT_TIER_CONFLICT`; ghế chưa gán chặn nộp duyệt (BR-EVT-002) |

### BR-EVT-010 — Không bán vượt (INV-009)
| Mục | Nội dung |
|---|---|
| Description | (a) Holdback ghế đã mở bán: EVT gọi BKG `blockSeats(seatIds, reason)` — một transaction, `UPDATE … WHERE status='AVAILABLE'`, số dòng cập nhật ≠ số ghế → rollback toàn bộ. (b) `sale_cap` của hạng/suất ≥ số đã cam kết (`HELD` + `PAYMENT_PENDING` + `RECOVERY_HOLD` + `SOLD`, INV-009). (c) Khu đứng: `gaCapacity` mới ≥ số đã cam kết của khu. Cùng cơ chế dùng cho kho vé mời (`RESERVED`, BR-EVT-049) |
| Expected Result | 409 `EVT_CAPACITY_BELOW_COMMITTED` |
| Exception | Không role nào vượt được |

### BR-EVT-011 — Chính sách bán: mặc định & giới hạn
| Policy | Mặc định | Giới hạn Organizer được đặt | Ghi chú |
|---|---|---|---|
| `hold.ttl_seconds` | 300 | 120..600 | Mục tiêu 5 phút từ master prompt |
| `order.max_tickets` | 6 | 1..6 | Vượt 6 chỉ qua `booking.override` của BKG (bán đoàn), không qua EVT |
| `hold.max_active_per_user_per_performance` | 1 | 1..2 | — |
| `queue.enabled` | true khi capacity ≥ 5.000 | bool | WRM |
| `allocation.mode` | BOTH | USER_PICK \| BEST_AVAILABLE \| BOTH | MOD-06 |
| `orphan_seat.prevention` | true | bool | MOD-06 |

Expected Result: ngoài giới hạn → 422 `EVT_POLICY_OUT_OF_BOUNDS`.

### BR-EVT-012 — Chính sách hoàn tiền
| Mục | Nội dung |
|---|---|
| Description | `type ∈ {NON_REFUNDABLE, REFUNDABLE_UNTIL}`; `refundableUntilHours` 24..720; `feePercent` 0..30; `refundReturnsInventory` (mặc định true). **Luôn hoàn 100%, không phí** khi sự kiện/suất bị hủy hoặc khách chọn hoàn khi bị hoãn — bất kể policy |
| Reason | Bảo vệ khách khi lỗi thuộc BTC |
| Enforcement | EVT định nghĩa; PAY thực thi theo `reason` của refund |

### BR-EVT-013 — Đợt mở bán
| Mục | Nội dung |
|---|---|
| Description | `startsAt < endsAt ≤ performance.startAt`; các đợt của một suất không chồng lấn; `perUserLimit` 1..`order.max_tickets`; `tierIds` ⊆ hạng của sự kiện; tối đa 10 đợt/suất; đợt ACTIVE chỉ được kéo dài `endsAt` (và nhận quota chuyển sang, BR-EVT-053); đợt ENDED bất biến; mã mời (`INVITE_CODE`, trước đây `PRESALE_CODE`) lưu hash. Loại đợt: BR-EVT-052 |
| Expected Result | 422 `EVT_PHASE_OVERLAP` / `EVT_PHASE_OUT_OF_RANGE` |

### BR-EVT-014 — Công khai & tự động mở bán
| Mục | Nội dung |
|---|---|
| Description | Công khai: event APPROVED, tổ chức ACTIVE, checklist BR-EVT-002 vẫn đạt. Mở bán tự động: event ∈ {PUBLISHED, ON_SALE, SALES_CLOSED (suất SCHEDULED khác đủ điều kiện, D20), SALES_PAUSED (chỉ khi không do tạm dừng cấp sự kiện)} **và** đợt đến `startsAt` → performance ON_SALE, outbox `catalog.performance.sales_opened` + `catalog.sales_phase.opened` (lần đầu: BKG pre-materialize `performance_seats`, đặt `first_sales_opened_at`). Giữa hai đợt: SALES_PAUSED (`BETWEEN_PHASES`). Hết đợt cuối hoặc tới `startAt`: SALES_CLOSED |
| Exception | Event APPROVED nhưng chưa PUBLISHED khi đợt bắt đầu → không mở bán, cảnh báo Organizer |

### BR-EVT-015 — Đóng băng chính sách bán
| Mục | Nội dung |
|---|---|
| Description | Không sửa chính sách bán khi có suất của sự kiện ở ON_SALE; phải tạm dừng bán trước |
| Reason | Công bằng: người mua cùng đợt chịu cùng luật (tinh thần SOD-07) |
| Expected Result | 409 `EVT_POLICY_FROZEN` |

### BR-EVT-016 — Hoãn & dời lịch
| Mục | Nội dung |
|---|---|
| Description | Hoãn: sales tạm dừng, hold ACTIVE bị giải phóng (BKG), hold PAYMENT_PENDING được hoàn tất; vé và ghế giữ nguyên (INV-011). Dời lịch: chỉ đổi thời gian, **giữ venue và seat map version**. Khách được hoàn 100% từ lúc hoãn đến `refundDeadline = min(rescheduledAt + postpone.refund_window_days, newStartAt − 48h)`; `postpone.refund_window_days` = 14; không phản hồi = giữ vé |
| Expected Result | 422 `EVT_RESCHEDULE_VENUE_CHANGE` khi đổi venue/seat map |
| Exception | Đổi địa điểm/sơ đồ cần MOD-12 RCV (ngoài EVT) |

### BR-EVT-017 — Hủy
| Mục | Nội dung |
|---|---|
| Description | Hủy là **không đảo ngược**. Trong 1 transaction: event (và suất chưa kết thúc) → CANCELLED, sales phase → CANCELLED, chương trình khuyến mãi chưa kết thúc → ENDED, đăng ký mở bán → CANCELLED, outbox `catalog.event.cancelled` + `catalog.performance.cancelled` mỗi suất; nếu có đơn PAID → event tiếp tục `CANCELLED → REFUND_PROCESSING` (BR-EVT-034). Bên tiêu thụ bắt buộc: BKG (đóng bán, giải phóng hold, hủy đơn PENDING_PAYMENT), PAY (lô hoàn tiền 100% cho mọi đơn PAID, `REQUESTED → APPROVED` tự động), TKT (thu hồi vé — `REVOKED`), WRM (đóng phòng chờ), ACC (hạn Staff). Thứ tự giữa TKT và BKG do hai module đảm bảo INV-002 |
| Reason | Một nguồn phát, nhiều bên xử lý idempotent theo `eventId` |

### BR-EVT-018 — Phê duyệt hủy
| Mục | Nội dung |
|---|---|
| Description | Hủy hiệu lực ngay chỉ khi người khởi tạo là ORGANIZER **và** số đơn PAID = 0. Ngược lại tạo `event_cancellation_requests` PENDING_APPROVAL kèm approval request ở engine MOD-01 (`subject_type=EVENT_CANCELLATION`, BR-EVT-035), bán bị tạm dừng ngay; Admin/Super Admin khác người khởi tạo, không thuộc tổ chức (BR-EVT-003) phê duyệt trong engine; `confirmationText` phải trùng tiêu đề sự kiện; header `Idempotency-Key` bắt buộc |
| Reason | Hủy kích hoạt hoàn tiền hàng loạt (mục tiêu nghiên cứu 10.000 giao dịch) — cần hai người |
| Expected Result | 202 PENDING_APPROVAL; 403 `EVT_SELF_APPROVAL_FORBIDDEN` |
| Exception | Yêu cầu bị từ chối → bán vẫn tạm dừng cho tới khi Organizer tiếp tục thủ công |

### BR-EVT-019 — Tự động kết thúc
| Mục | Nội dung |
|---|---|
| Description | `performance.auto_complete_hours` = 6: job chuyển suất `IN_PROGRESS` sang `COMPLETED` khi `now ≥ endAt + 6h` (suất vào `IN_PROGRESS` theo BR-EVT-032); Organizer kết thúc thủ công khi `now ≥ endAt`. Suất POSTPONED không bao giờ tự kết thúc |

### BR-EVT-020 — Lý do từ chối
| Mục | Nội dung |
|---|---|
| Description | Từ chối sự kiện bắt buộc `reason` 20..1000 ký tự (engine MOD-01 lưu lý do; EVT sao vào `event_reviews.reason`), hiển thị cho Organizer; REJECTED → sửa → DRAFT |

### BR-EVT-021 — Sao chép
| Mục | Nội dung |
|---|---|
| Description | Sao chép: thông tin, hạng (giá), chính sách hiện hành (thành phiên bản 1 của sự kiện mới), mẫu đợt mở bán (không có ngày). Không sao chép: suất có ngày, phân bổ tier khi đổi venue, tồn kho, đơn, đánh giá duyệt, `published_at`. Seat map version ARCHIVED → bỏ, cảnh báo |

### BR-EVT-022 — Báo cáo
| Mục | Nội dung |
|---|---|
| Description | Chỉ số tổng hợp; không email/tên khách; dữ liệu từ projection cập nhật qua event (eventual), luôn hiển thị `asOf`; doanh thu là doanh thu gộp theo giá trên đơn, số liệu tài chính chính thức thuộc PAY (đối soát) |

### BR-EVT-023 — Tạm dừng khẩn cấp
| Mục | Nội dung |
|---|---|
| Description | Operator tạm dừng bán một suất (ON_SALE → SALES_PAUSED, `pauseReason=EMERGENCY`) với lý do và `incidentId?`; Organizer được thông báo ngay; tiếp tục bởi Organizer hoặc chính Operator đó; Operator không sửa cấu hình |
| Reason | Phản ứng sự cố (DB quá tải, bán trùng nghi ngờ) không chờ BTC |

### BR-EVT-024 — Địa điểm
| Mục | Nội dung |
|---|---|
| Description | Venue thuộc đúng 1 tổ chức; sự kiện chỉ dùng venue của tổ chức mình (Phase 1 không chia sẻ venue giữa tổ chức); không xóa, chỉ ARCHIVED khi không còn suất chưa kết thúc; múi giờ Phase 1 cố định `Asia/Ho_Chi_Minh` |
| Expected Result | 409 `EVT_VENUE_IN_USE`; venue tổ chức khác → 404 |

### BR-EVT-025 — State machine
| Mục | Nội dung |
|---|---|
| Description | Mọi chuyển trạng thái Event/Performance/Sales Phase/Cancellation Request/Promotion/Invitation/Sale Subscription đi qua một hàm `transition(from, to, guard)` duy nhất; chuyển không có trong [state-machine.md](state-machine.md) → 409 `EVT_INVALID_STATE_TRANSITION`; update có điều kiện `WHERE status = :from AND version = :v` |

### BR-EVT-026 — Giới hạn kích thước
| Giới hạn | Giá trị |
|---|---|
| Suất/sự kiện | ≤ 100 |
| Hạng vé/sự kiện | ≤ 20 |
| Đợt mở bán/suất | ≤ 10 |
| Ghế/suất | ≤ 50.000 (**mục tiêu nghiên cứu**, cần PoC-03 và benchmark MOD-13 xác nhận) |
| DRAFT/tổ chức | ≤ 200 |
| Chương trình khuyến mãi chưa kết thúc/sự kiện | ≤ 15 (`promotion.max_per_event`, theo mục tiêu đặc tả v2 — chưa kiểm chứng) |
| Vé mời phát hành/lần | ≤ 200 |
| Nghệ sĩ / nhà tài trợ / media | ≤ 50 / ≤ 30 / theo BR-EVT-040 |

Expected Result: 422 `EVT_LIMIT_EXCEEDED`.

### BR-EVT-027 — Đổi giá sau khi bán
| Mục | Nội dung |
|---|---|
| Description | `ticket_tiers.price_vnd` chỉ ảnh hưởng hold/đơn tạo sau thời điểm đổi; BKG lưu giá vào `order_items` (snapshot) và tính lại tổng phía server (INV-010); outbox `pricing.price.changed` chỉ thuộc PRC (MOD-07, Phase 4) — EVT phát `catalog.ticket_tier.changed` (nội bộ) |

### BR-EVT-028 — Transactional Outbox
| Mục | Nội dung |
|---|---|
| Description | Mọi `catalog.*` được ghi vào `outbox_messages` trong cùng transaction với thay đổi trạng thái; relay đảm bảo at-least-once; consumer idempotent theo `eventId` (ADR-007, Proposed) |

### BR-EVT-029 — Xóa cứng
| Mục | Nội dung |
|---|---|
| Description | Chỉ xóa cứng sự kiện DRAFT chưa từng nộp duyệt (`submitted_at IS NULL`); còn lại phải hủy |
| Expected Result | 409 `EVT_DELETE_NOT_ALLOWED` |

### BR-EVT-030 — Đồng bộ Event – Performance
| Mục | Nội dung |
|---|---|
| Description | (a) Hoãn sự kiện → mọi suất chưa kết thúc POSTPONED. (b) Mọi suất CANCELLED → sự kiện tự CANCELLED (cùng transaction). (c) Sự kiện `IN_PROGRESS` → COMPLETED khi mọi suất `COMPLETED`/`CANCELLED` (domain-model §3.1). (d) Sự kiện POSTPONED → PUBLISHED khi không còn suất POSTPONED. Trạng thái bán `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED`/`IN_PROGRESS`: BR-EVT-031 |
| Enforcement | Domain service `EventLifecycleService` (aggregate root là Event, khóa dòng `events` khi đổi trạng thái suất) |


### BR-EVT-031 — Trạng thái bán của Event tổng hợp từ Performance
| Mục | Nội dung |
|---|---|
| Description | Sau mỗi lần một suất đổi trạng thái, `EventLifecycleService` tính lại trạng thái sự kiện **trong cùng transaction** (khóa dòng `events`), chỉ khi sự kiện ∈ {PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED, IN_PROGRESS}: (1) `PUBLISHED → ON_SALE` hoặc `SALES_CLOSED → ON_SALE` khi ≥ 1 suất `ON_SALE`; (2) `ON_SALE ↔ SALES_PAUSED` **chỉ** do tạm dừng/tiếp tục cấp sự kiện (BR-EVT-054) — suất tạm dừng giữa hai đợt hoặc khẩn cấp không đổi trạng thái sự kiện; (3) `ON_SALE | SALES_PAUSED → SALES_CLOSED` khi không còn suất `ON_SALE`/`SALES_PAUSED` (kể cả khi có suất SCHEDULED tương lai); (4) `ON_SALE | SALES_PAUSED | SALES_CLOSED → IN_PROGRESS` khi suất đầu tiên `IN_PROGRESS`; (5) `IN_PROGRESS → COMPLETED` khi mọi suất `COMPLETED`/`CANCELLED` |
| Reason | domain-model §3.1: trạng thái bán của sự kiện được tổng hợp từ suất diễn; suất vẫn có vòng đời riêng |
| Trigger | Mọi chuyển trạng thái suất (scheduler, Organizer, Operator) |
| Expected Result | Trạng thái sự kiện luôn nhất quán với tập trạng thái suất; mỗi lần đổi ghi `catalog.event.updated` (nội bộ) |
| Exception | D20 chỉ mở lại Event khi suất hợp lệ mở bán. Không hồi sinh Performance SALES_CLOSED. Khi đã IN_PROGRESS, không hạ Event về trạng thái bán. |

### BR-EVT-032 — Bắt đầu và kết thúc suất (`IN_PROGRESS`)
| Mục | Nội dung |
|---|---|
| Description | Job mỗi phút: suất tới `startAt` → nếu `allow_onsite_sales=false` (mặc định) thì đóng bán (`SALES_CLOSED`) rồi `IN_PROGRESS`; nếu `true` thì `ON_SALE`/`SALES_PAUSED → IN_PROGRESS` và đợt `ACTIVE` tiếp tục tới `endsAt` (bán tại chỗ). Phát `catalog.performance.started`. Kết thúc: BR-EVT-019, phát `catalog.performance.completed`. Không hủy suất `IN_PROGRESS` qua luồng thường — sự cố đi qua MOD-12 |
| Reason | Đặc tả v2 trạng thái "Đang diễn ra"; MOD-09 mở check-in, MOD-12 biết suất đang diễn |
| Expected Result | Suất SCHEDULED chưa từng mở bán tới `startAt` → không chuyển (domain-model không có `SCHEDULED → IN_PROGRESS`), cảnh báo Organizer/Operator (EC-EVT-032). Ngoại lệ: suất còn yêu cầu hủy PENDING_APPROVAL chỉ đóng bán, không chuyển `IN_PROGRESS` (EC-EVT-010) |

### BR-EVT-033 — Lưu trữ sự kiện
| Mục | Nội dung |
|---|---|
| Description | `COMPLETED → ARCHIVED` sau `event.archive_after_days` = 30 ngày (đề xuất, đủ cho đối soát WF25) hoặc Organizer lưu trữ sớm khi không còn refund/khiếu nại mở; `CANCELLED → ARCHIVED` khi không có đơn đã thanh toán (job, sau 30 ngày hiển thị thông báo hủy, hoặc Organizer); `REFUND_PROCESSING → ARCHIVED` theo BR-EVT-034. `ARCHIVED` là trạng thái cuối: chỉ đọc, ẩn khỏi khám phá công khai, link trực tiếp trả trang "Sự kiện đã kết thúc"; phát `catalog.event.archived` |
| Expected Result | Lưu trữ khi chưa đủ điều kiện → 409 `EVT_INVALID_STATE_TRANSITION` |
| Exception | Dữ liệu không bị xóa; báo cáo/đối soát vẫn đọc được |

### BR-EVT-034 — Xử lý hoàn tiền sau hủy (`REFUND_PROCESSING`)
| Mục | Nội dung |
|---|---|
| Description | Khi hủy có hiệu lực mà số đơn `PAID` > 0: cùng transaction `CANCELLED → REFUND_PROCESSING`, `refund_processing_started_at`, outbox `catalog.event.refund_processing_started {eventId, paidOrderCount, expectedRefundVnd}`. Job theo dõi `refundProgress` (projection từ `payment.refund.*`): khi `pending = 0` và mọi refund `SUCCEEDED` hoặc được Accountant đánh dấu xử lý thủ công (MOD-08) → `ARCHIVED` |
| Reason | Đặc tả v2 trạng thái "Xử lý hoàn tiền"; Organizer/Admin thấy rõ sự kiện chưa khép lại |
| Expected Result | Không thể `ARCHIVED` khi còn refund `PENDING`/`PROCESSING`/`FAILED` chưa xử lý |

### BR-EVT-035 — Phê duyệt qua engine MOD-01
| Mục | Nội dung |
|---|---|
| Description | EVT tạo approval request ở engine phê duyệt chung của MOD-01 cho: duyệt sự kiện (`EVENT_REVIEW`), yêu cầu hủy có đơn PAID (`EVENT_CANCELLATION`), khuyến mãi ngân sách lớn (`PROMOTION_BUDGET`, BR-EVT-059). Request mang `subjectType`, `subjectId`, `subjectVersion`, `organizationId`. EVT giữ trạng thái riêng (`PENDING_REVIEW`, `PENDING_APPROVAL`) và tiêu thụ `identity.approval.approved` / `identity.approval.rejected`: kiểm tra `subjectVersion` vẫn khớp và SOD-03 rồi chuyển trạng thái; lệch version → bỏ qua, ghi audit, Admin phải quyết định lại |
| Reason | spec-v2-mapping §4 — Approval Workflow là chức năng dùng chung |
| Expected Result | API-EVT-006/007/012 vòng 1 Deprecated; consumer idempotent theo `eventId` của domain event |
| Exception | Khi engine MOD-01 chưa sẵn sàng (thứ tự triển khai Phase 1), chưa có phương án thay thế trong EVT — phụ thuộc cứng |

### BR-EVT-036 — Hiển thị công khai và bộ sưu tập trang chủ
| Mục | Nội dung |
|---|---|
| Description | Sự kiện hiển thị trên danh mục/trang chủ/tìm kiếm khi ∈ {PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED, IN_PROGRESS, POSTPONED}; `COMPLETED` và `CANCELLED`/`REFUND_PROCESSING` chỉ truy cập qua link trực tiếp trong 30 ngày; `ARCHIVED`, `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED` → 404. Bộ sưu tập: Nổi bật (≤ 12, `featured_until > now`, sắp theo `featured_rank`); Đang mở bán; Sắp mở bán (đợt đầu trong 7 ngày); Sắp diễn ra (suất trong 30 ngày); Theo địa điểm (theo tỉnh). Mỗi bộ ≤ 12 thẻ, tie-break `startAt, id` |
| Expected Result | 409 `EVT_FEATURE_NOT_ALLOWED`, 422 `EVT_FEATURED_LIMIT_EXCEEDED` |

### BR-EVT-037 — Tìm kiếm, lọc, sắp xếp
| Mục | Nội dung |
|---|---|
| Description | `q` 2..100 ký tự, so khớp không dấu trên tiêu đề, tên nghệ sĩ, tên địa điểm; lọc giá theo `min_price_vnd` của sự kiện (giá niêm yết thấp nhất của hạng bán công khai, không tính `INVITATION`); `from ≤ to`, `priceMin ≤ priceMax`; sort ∈ {`relevance`, `startAt`, `priceAsc`, `priceDesc`, `newest`}, luôn thêm `id` làm tie-break để cursor ổn định; `limit ≤ 50` |
| Expected Result | 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-038 — Yêu thích và theo dõi
| Mục | Nội dung |
|---|---|
| Description | PUT/DELETE idempotent; khóa `(user_id, event_id)` và `(user_id, organization_id)`; tối đa 1.000 yêu thích, 500 tổ chức theo dõi mỗi user; chỉ với sự kiện công khai và tổ chức `ACTIVE`; tổ chức bị đình chỉ → bản ghi giữ nguyên, không gửi thông báo; `identity.user.deleted` → xóa bản ghi của user |
| Expected Result | 422 `EVT_FAVORITE_LIMIT_EXCEEDED`; 404 khi không công khai |

### BR-EVT-039 — Đăng ký thông báo mở bán
| Mục | Nội dung |
|---|---|
| Description | Một đăng ký `ACTIVE` cho mỗi `(user, event, performance?)`; chỉ khi còn đợt mở bán tương lai; nhắc trước `sale_subscription.reminder_minutes` = 30 phút và thông báo khi đợt mở; mỗi đợt mở chỉ tạo một yêu cầu gửi cho mỗi đăng ký (khóa chống trùng `subscriptionId + phaseId`); kênh theo `notification_preferences` của MOD-01; hoãn/hủy sự kiện → `CANCELLED` |
| Expected Result | 409 `EVT_SUBSCRIPTION_NOT_ALLOWED` |

### BR-EVT-040 — Media và nội dung
| Mục | Nội dung |
|---|---|
| Description | Banner: 1 chính + ≤ 4 phụ; poster ≤ 3; video ≤ 3; ảnh thư viện ≤ 20. Ảnh JPEG/PNG/WebP ≤ 5 MB, video tải lên ≤ 200 MB, chỉ URL thuộc storage hệ thống (MOD-14) hoặc nhà cung cấp video trong danh sách cho phép; `altText` bắt buộc với ảnh; `content_sections` ≤ 10 phần, Markdown giới hạn, sanitize phía server |
| Expected Result | 422 `EVT_MEDIA_LIMIT_EXCEEDED`, `EVT_MEDIA_INVALID_SOURCE` |

### BR-EVT-041 — Danh mục sự kiện
| Mục | Nội dung |
|---|---|
| Description | `code` duy nhất, tối đa 2 cấp; chỉ Admin/Super Admin tạo/sửa; không xóa — chỉ `INACTIVE`; sự kiện có đúng 1 danh mục chính `ACTIVE` khi nộp duyệt và ≤ 3 danh mục phụ |
| Expected Result | 409 `EVT_CATEGORY_CODE_TAKEN`, 422 `EVT_CATEGORY_INACTIVE` |

### BR-EVT-042 — Nghệ sĩ và nhà tài trợ
| Mục | Nội dung |
|---|---|
| Description | ≤ 50 nghệ sĩ, ≤ 30 nhà tài trợ/sự kiện; `performanceIds` thuộc sự kiện; logo/ảnh theo BR-EVT-040; bỏ nghệ sĩ `ARTIST` khi đã có vé `SOLD` → lưu được nhưng phát `catalog.event.updated` với `materialChange=true` để MOD-14 thông báo khách |
| Expected Result | 422 `EVT_LIMIT_EXCEEDED` |

### BR-EVT-043 — Điều khoản tham gia và độ tuổi
| Mục | Nội dung |
|---|---|
| Description | `event_policies.kind=TERMS` có phiên bản bất biến (như BR-EVT-005); khách phải chấp nhận phiên bản hiện hành khi tạo đơn (BKG lưu `terms_policy_version_id`, từ chối nếu phiên bản đã đổi — EC-EVT-030); `minAge` 0..21, chỉ giảm hoặc giữ khi đã có vé `SOLD`; `ageVerification=ID_AT_GATE` → MOD-09 yêu cầu Staff xác nhận độ tuổi khi check-in |
| Expected Result | 409 `EVT_EDIT_RESTRICTED` khi tăng `minAge` sau khi bán |

### BR-EVT-044 — Khu vực, cổng, tiện ích, hỗ trợ tiếp cận
| Mục | Nội dung |
|---|---|
| Description | Mã khu/cổng duy nhất trong venue (`^[A-Z0-9-]{1,10}$`); cổng phục vụ ≥ 1 khu; ≥ 1 cổng `ENTRY`/`BOTH` khi venue có suất; không xóa khu đang được section của seat map version PUBLISHED tham chiếu (MAP cung cấp `ZoneUsageQuery`) — chỉ `INACTIVE`; ≥ 1 cổng tiếp cận khi có khu `accessible_capacity > 0`; cảnh báo (không chặn) khi tổng sức chứa khu ≠ `referenceCapacity` hoặc ghế tiếp cận trên sơ đồ < `accessible_capacity` |
| Expected Result | 409 `EVT_ZONE_IN_USE`, 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-045 — Lịch địa điểm, trùng lịch và bảo trì
| Mục | Nội dung |
|---|---|
| Description | Mở rộng BR-EVT-007: khoảng `[startAt − buffer, endAt + buffer)` của suất không giao mục `venue_schedules` `ACTIVE` toàn địa điểm (`SETUP`, `MAINTENANCE`, `EXTERNAL_BOOKING`, `HOLD`); mục lịch mới không giao suất chưa kết thúc (trừ bảo trì **theo khu** đã xác nhận ảnh hưởng). Bảo trì theo khu trong thời gian suất: ghế của khu → `MAINTENANCE` khi BKG pre-materialize, hoặc `AVAILABLE → MAINTENANCE` nếu đã mở bán; ghế đã cam kết → MOD-12. `HOLD` hết hạn sau `venue.hold_expire_days` = 14 ngày. Một advisory lock theo venue cho mọi kiểm tra |
| Expected Result | 409 `EVT_VENUE_SCHEDULE_CONFLICT`, `EVT_VENUE_MAINTENANCE_CONFLICT` |

### BR-EVT-046 — Tạo nhiều suất
| Mục | Nội dung |
|---|---|
| Description | Quy tắc lặp: khoảng ngày (≤ 90 ngày), ngày trong tuần, danh sách giờ bắt đầu, thời lượng, giờ mở cửa tương đối, seat map version chung; sinh tối đa đến giới hạn 100 suất/sự kiện (BR-EVT-026); **all-or-nothing**: mọi suất qua BR-EVT-006/007/045 hoặc không suất nào được tạo; hỗ trợ `dryRun` để xem trước danh sách và xung đột |
| Expected Result | 409 `EVT_BULK_SCHEDULE_CONFLICT` kèm `conflicts[]` |

### BR-EVT-047 — Khách hàng bị ảnh hưởng
| Mục | Nội dung |
|---|---|
| Description | Hoàn 100% luôn có (BR-EVT-012); đổi suất chỉ sang suất cùng sự kiện ở `SCHEDULED`/`ON_SALE`, cùng hoặc cao hơn hạng vé gốc (chênh lệch giá do MOD-12/MOD-08 xử lý); `responseDeadline ≤ refundDeadline` (BR-EVT-016); thông báo gửi cho chủ vé hiện tại (sau chuyển nhượng); chỉ số tổng hợp, không PII trong API tác động |
| Expected Result | 422 `EVT_CHANGE_OPTION_INVALID` |

### BR-EVT-048 — Loại vé
| Mục | Nội dung |
|---|---|
| Description | `FREE`: giá 0, đăng nhập, `maxPerUser` 1..`order.max_tickets` (mặc định 2), không tính phí dịch vụ; `GROUP`: số vé trong đơn của hạng là bội số của `groupSize` (2..6, ≤ `order.max_tickets`); `MEMBER`: `eligibleMembershipTiers` không rỗng, kiểm tra phía server lúc giữ ghế; `EARLY_BIRD`: có `availableUntil` và/hoặc `quantityLimit`, bắt buộc `fallbackTierId` (hạng `STANDARD` cùng sự kiện), hết điều kiện → job yêu cầu BKG đổi hạng các ghế `AVAILABLE`; `INVITATION`: không xuất hiện trong bảng giá công khai, chỉ phát hành qua FEAT-EVT-029 |
| Expected Result | 422 `EVT_TIER_KIND_INVALID` |
| Enforcement | EVT kiểm tra cấu hình; BKG thực thi lúc giữ ghế/tạo đơn |

### BR-EVT-049 — Vé mời
| Mục | Nội dung |
|---|---|
| Description | Kho mời mỗi suất ≤ `invitation.max_ratio` = 10% sức chứa bán (đề xuất, cấu hình theo sự kiện); đặt kho ghế có số qua BKG `reserveSeats` (all-or-nothing, `WHERE status='AVAILABLE'`); phát hành chỉ từ kho mời; mỗi lời mời một vé; `Idempotency-Key` bắt buộc khi phát hành (tạo đơn 0 đồng); thu hồi chỉ trước `startAt`; vé mời không chuyển nhượng/bán lại trừ khi Organizer bật |
| Expected Result | 409 `EVT_INVITATION_SEAT_UNAVAILABLE`, 422 `EVT_INVITATION_QUOTA_EXCEEDED` |

### BR-EVT-050 — Quyền của vé
| Mục | Nội dung |
|---|---|
| Description | `transferCutoffHours` 0..72 (mặc định 2); `refundOverride ∈ {INHERIT, NON_REFUNDABLE}` — không thể cho phép hoàn khi chính sách sự kiện `NON_REFUNDABLE`; luôn hoàn 100% khi BTC hủy/hoãn bất kể override (BR-EVT-012); `DATE_RANGE` nằm trong `[min(startAt), max(endAt)]` các suất; BKG snapshot quyền vào `order_items`, thay đổi sau chỉ áp dụng đơn mới, nới quyền cho đơn cũ chỉ khi có lợi cho khách |
| Expected Result | 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-051 — Giới hạn vé mỗi người
| Mục | Nội dung |
|---|---|
| Description | `purchase.max_tickets_per_user_per_performance` mặc định 6, giới hạn 1..20; `purchase.max_tickets_per_user_per_event` mặc định null (không giới hạn thêm), 1..100; tính trên hold đang hiệu lực + đơn `PENDING_PAYMENT`/`PAID` của user (không tính vé nhận chuyển nhượng); thuộc chính sách bán có phiên bản (BR-EVT-005, BR-EVT-015) |
| Expected Result | Cấu hình ngoài giới hạn → 422 `EVT_POLICY_OUT_OF_BOUNDS`; vượt giới hạn khi mua → mã lỗi của BKG |
| Enforcement | BKG thực thi khi tạo hold/đơn |

### BR-EVT-052 — Loại đợt mở bán
| Mục | Nội dung |
|---|---|
| Description | `PUBLIC` (thay `ALL`): mọi khách đăng nhập; `PRESALE`: user có đăng ký mở bán của sự kiện hoặc theo dõi BTC trước `startsAt` của đợt, hoặc theo `accessPolicyId` (MOD-16, Phase 4); `MEMBER`: `eligibleMembershipTiers` không rỗng; `INVITE_CODE` (thay `PRESALE_CODE`): mã 6..32 ký tự lưu hash, giới hạn lượt dùng mã tùy chọn. Mỗi suất có tối đa một đợt `PUBLIC` cuối cùng; các đợt vẫn không chồng lấn (BR-EVT-013) |
| Expected Result | 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-053 — Quota theo đợt và chuyển vé còn lại
| Mục | Nội dung |
|---|---|
| Description | `tier_quotas` của đợt: Σ quota của một hạng qua các đợt (không tính phần chuyển sang) ≤ `sale_cap` (hoặc sức chứa) của hạng; BKG ghi `sales_phase_id` lên hold/đơn và chặn khi số đã cam kết trong đợt đạt quota. Khi đợt `ENDED` (hết giờ hoặc đóng thủ công): còn lại = quota + phần nhận chuyển − đã bán trong đợt (đơn `PAID` + đơn đang chờ thanh toán được tính cho đợt cũ); `ROLL_TO_NEXT` cộng vào đợt kế tiếp (theo `starts_at`) của cùng suất trong cùng transaction, ghi `rolled_over_quantity`; không có đợt kế tiếp hoặc `NONE` → không chuyển. Phát `catalog.sales_phase.closed {phaseId, remainingByTier, rolledToPhaseId}` |
| Expected Result | 422 `EVT_PHASE_QUOTA_INVALID`, 409 `EVT_PHASE_NOT_ACTIVE` |

### BR-EVT-054 — Tạm dừng bán cấp sự kiện
| Mục | Nội dung |
|---|---|
| Description | Tạm dừng: mọi suất `ON_SALE` → `SALES_PAUSED` (`pause_reason=EVENT_PAUSE`), sự kiện `ON_SALE → SALES_PAUSED`, lý do 10..500 ký tự; Organizer hoặc Operator (khẩn cấp). Tiếp tục: chỉ các suất có `pause_reason=EVENT_PAUSE` và còn đợt `ACTIVE` → `ON_SALE`; suất do Operator tạm dừng khẩn cấp riêng giữ nguyên (EC-EVT-031); sự kiện → `ON_SALE`. Khi sự kiện `SALES_PAUSED`, scheduler không tự mở suất mới |
| Expected Result | 409 `EVT_INVALID_STATE_TRANSITION`, 422 `EVT_REASON_REQUIRED` |

### BR-EVT-055 — Cấu hình chương trình khuyến mãi
| Mục | Nội dung |
|---|---|
| Description | Chương trình thuộc một sự kiện; `validFrom < validUntil ≤ max(endAt)` các suất; ≤ `promotion.max_per_event` = 15 chương trình chưa kết thúc; mã `^[A-Z0-9-]{6,32}$`, lưu chữ hoa, duy nhất toàn nền tảng; phát mã idempotent theo `Idempotency-Key`, ≤ 10.000 mã/lần; sau lượt dùng đầu tiên chỉ được sửa mô tả, kéo dài `validUntil`, tăng giới hạn (BR-EVT-057), tạm ngưng/kết thúc; sự kiện hủy → `ENDED`, sự kiện/suất hoãn → `SUSPENDED` (tự `ACTIVE` lại khi dời lịch nếu còn hiệu lực). **Bảng `promotions`/`vouchers` không chứa bộ đếm sử dụng** — bộ đếm lượt/ngân sách thuộc PRC |
| Expected Result | 422 `EVT_PROMOTION_LIMIT_EXCEEDED`, 409 `EVT_VOUCHER_CODE_TAKEN`, 409 `EVT_PROMOTION_LOCKED` |

### BR-EVT-056 — Loại ưu đãi và đối tượng
| Mục | Nội dung |
|---|---|
| Description | `PERCENT` 1..100 (lưu basis point), `maxDiscountVnd` tùy chọn; `FIXED_PER_ORDER`/`FIXED_PER_TICKET` > 0, bội số 1.000 ₫; `QUANTITY_TIERED` 1..5 bậc, `minQuantity` tăng dần trong 2..6, giá trị tăng dần; `GROUP`: `minQuantity` 2..`order.max_tickets`; `MEMBER`: ≥ 1 hạng thành viên; tổng giảm của một đơn không làm tổng âm (INV-010 — PRC thực thi) |
| Expected Result | 422 `EVT_PROMOTION_INVALID` |

### BR-EVT-057 — Giới hạn lượt, ngân sách và điều kiện kết hợp
| Mục | Nội dung |
|---|---|
| Description | `usageLimitTotal ≥ 1` hoặc null; `usageLimitPerUser` 1..6 (mặc định 1); `budgetVnd ≥ 100.000` hoặc null; khi đã có lượt dùng: giá trị mới ≥ (đã chốt + đang giữ) đọc từ PRC tại thời điểm lưu; `exclusivityGroup` `^[A-Z0-9_]{1,32}$`; `stackable=false` → đứng một mình; EVT từ chối cấu hình không bao giờ áp dụng được (ví dụ `stackable=true` nhưng mọi chương trình cùng nhóm loại trừ) chỉ ở mức cảnh báo; giới hạn nền tảng (`promotion.max_stack`, `promotion.max_total_discount_ratio`) do PRC thực thi |
| Expected Result | 409 `EVT_PROMOTION_BUDGET_BELOW_USED` |

### BR-EVT-058 — Thống kê khuyến mãi
| Mục | Nội dung |
|---|---|
| Description | Projection `promotion_stats` chỉ cộng/trừ theo domain event có `eventId` chưa xử lý (`processed_events`); `voucher_redemptions` của PRC là nguồn sự thật — job đối soát hằng đêm ghi đè khi lệch; luôn trả `asOf`, `stale`; không PII (top mã hiển thị mã, không hiển thị người dùng) |

### BR-EVT-059 — Phê duyệt khuyến mãi ngân sách lớn
| Mục | Nội dung |
|---|---|
| Description | Gửi kích hoạt chương trình có `budgetVnd ≥ promotion.approval_budget_threshold_vnd` (cấu hình theo tổ chức; chưa có giá trị mặc định chốt) hoặc không đặt ngân sách nhưng giảm `PERCENT ≥ 50` → `PENDING_APPROVAL`, tạo approval request `PROMOTION_BUDGET` (BR-EVT-035); người duyệt: Accountant của tổ chức, khác người tạo/gửi; từ chối → về `DRAFT` kèm lý do |
| Expected Result | Tự duyệt → engine từ chối; EVT chỉ chuyển trạng thái khi nhận `identity.approval.approved` |

### BR-EVT-060 — Chia sẻ sự kiện
| Mục | Nội dung |
|---|---|
| Description | Liên kết chia sẻ là URL chuẩn `/events/:eventSlug` (tham số UTM tùy chọn, không chứa định danh người dùng hay PII); trang render sẵn thẻ Open Graph/Twitter (tiêu đề, banner chính, thời gian suất đầu, địa điểm); chỉ sự kiện ở trạng thái công khai (BR-EVT-036) có thẻ chia sẻ |

### BR-EVT-061 — Giá niêm yết theo suất
| Mục | Nội dung |
|---|---|
| Description | `tier_quotas.list_price_vnd` (null = dùng `ticket_tiers.price_vnd`) cho phép giá khác nhau giữa các suất (ví dụ suất cuối tuần); cùng ràng buộc giá như hạng (0..100.000.000, bội số 1.000; `FREE` luôn 0); đổi giá sau khi bán áp dụng BR-EVT-027; MOD-07 dùng giá này làm giá gốc khi sinh bảng giá (lát cắt Phase 2) |
| Expected Result | 422 `EVT_VALIDATION_FAILED` |

### BR-EVT-062 — Gắn lại seat map version cho suất đã mở bán (WF21)
| Mục | Nội dung |
|---|---|
| Description | Ngoại lệ của BR-EVT-008: suất `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` (chưa `IN_PROGRESS`) được gắn lại sang version mới **chỉ khi** (1) MOD-03 trả yêu cầu thay đổi sơ đồ `APPROVED` qua engine phê duyệt MOD-01 cho đúng suất và `newVersionId` (`getApprovedChangeRequest`, BR-MAP-038); (2) khi yêu cầu cần phục hồi (`RECOVERY_REQUIRED`), phương án xử lý ghế bị ảnh hưởng của MOD-12 đã thực thi xong (SOD-02). EVT tiêu thụ `venue.seat_map_version.change_requested` để khóa đổi cấu hình liên quan (hạng vé, holdback) của các suất trong `performanceIds` tới khi yêu cầu kết thúc. Thực hiện: suất `ON_SALE` → `SALES_PAUSED` (`pause_reason=SEAT_MAP_CHANGE`) → cập nhật `seat_map_version_id`, `seat_map_change_request_id`, `seat_map_rebound_at` trong 1 transaction + outbox `catalog.performance.seat_map_rebound` (nội bộ, BKG tái tạo `performance_seats` theo version mới) → gọi `confirmChangeApplied` của MOD-03 → Organizer tiếp tục bán (BR-EVT-023) |
| Reason | INV-008, INV-011; luồng [WF21 (WF-GEN-021)](../../07-workflows/wf21-seat-map-change-after-sale.md) |
| Expected Result | Không có yêu cầu `APPROVED` → 409 `EVT_SEAT_MAP_LOCKED`; phương án MOD-12 chưa xong → 409 `EVT_SEAT_MAP_REBIND_NOT_READY`; lỗi giữa chừng → giữ version cũ, suất vẫn `SALES_PAUSED` |
| Enforcement | API-EVT-091, PERM-EVT-016; không role nào bỏ qua được điều kiện (1), (2) |
