# Business Rules — MOD-06 SSA

> Phân loại theo [business-invariants.md §1](../../03-business-analysis/business-invariants.md#1-phân-biệt-các-loại-ràng-buộc): **Business Rule**, **Invariant ref** (tham chiếu INV-NNN, SSA chỉ tuân thủ — module sở hữu thực thi), **Technical Constraint**, **Configurable Policy**.
> Ràng buộc **cứng** của bài toán (số vé, hạng vé, ngân sách, accessibility, liền nhau) = BR-SSA-001, 002, 004, 005, 006. Ràng buộc **mềm** (vị trí trung tâm, góc nhìn, sở thích) đi vào hàm điểm BR-SSA-008.

## 1. Tổng hợp

| BR | Tên | Loại | Enforcement | Features | Test cases |
|---|---|---|---|---|---|
| BR-SSA-001 | Số vé trong [1, `order.max_tickets`] | Configurable Policy | FE + API + Domain | FEAT-SSA-002 | TC-SSA-006..010 |
| BR-SSA-002 | Tổng giá ≤ ngân sách | Business Rule (hard) | Domain (thư viện) | FEAT-SSA-001 | TC-SSA-002..005 |
| BR-SSA-003 | Giá gợi ý chỉ là tham khảo | Invariant ref (INV-010) | Domain + UI | FEAT-SSA-001, 009 | TC-SSA-059 |
| BR-SSA-004 | Lọc cứng theo hạng vé | Business Rule (hard) | Domain | FEAT-SSA-003 | TC-SSA-060 |
| BR-SSA-005 | Đủ ghế tiếp cận | Business Rule (hard) | API + Domain | FEAT-SSA-003, 004 | TC-SSA-013..015 |
| BR-SSA-006 | Liền nhau; tách chỉ theo dạng cho phép | Business Rule (hard) | Domain | FEAT-SSA-004, 009 | TC-SSA-016, 032..034, 062 |
| BR-SSA-007 | Chỉ ghế AVAILABLE trong snapshot | Invariant ref (INV-001) | Domain (SSA) + DB (MOD-04) | FEAT-SSA-004 | TC-SSA-017, 051, 097 |
| BR-SSA-008 | Hàm chấm điểm chuẩn | Technical Constraint | Thư viện | FEAT-SSA-005..007 | TC-SSA-022, 024, 025 |
| BR-SSA-009 | Ràng buộc cứng không cấu hình được | Business Rule (không ngoại lệ) | API schema + Domain | FEAT-SSA-011 | TC-SSA-063 |
| BR-SSA-010 | SSA không giữ ghế | Business Rule | Kiến trúc (ADR-009) | FEAT-SSA-009, 010 | TC-SSA-039, 048, 051 |
| BR-SSA-011 | Chế độ ghế lẻ | Configurable Policy | Thư viện | FEAT-SSA-008 | TC-SSA-026..030 |
| BR-SSA-012 | Số phương án trả về | Configurable Policy | API + Domain | FEAT-SSA-009, 011 | TC-SSA-031 |
| BR-SSA-013 | Tie-break tất định | Technical Constraint | Thư viện | FEAT-SSA-007 | TC-SSA-023 |
| BR-SSA-014 | Giới hạn thời gian tính | Technical Constraint | Thư viện | FEAT-SSA-004, 009 | TC-SSA-035 |
| BR-SSA-015 | Performance đang bán | Business Rule | Application service | FEAT-SSA-009 | TC-SSA-036 |
| BR-SSA-016 | Bắt buộc admission khi có phòng chờ | Business Rule | Guard API | FEAT-SSA-009 | TC-SSA-037 |
| BR-SSA-017 | Rate limit gợi ý | Configurable Policy | API gateway/guard | FEAT-SSA-009 | TC-SSA-038 |
| BR-SSA-018 | Thời hạn hiệu lực gợi ý | Configurable Policy | API + UI | FEAT-SSA-010 | TC-SSA-040..042 |
| BR-SSA-019 | Quy tắc cập nhật policy | Business Rule | API + Domain + DB | FEAT-SSA-011 | TC-SSA-045..047 |
| BR-SSA-020 | Bảo vệ dữ liệu cá nhân trong log | Business Rule | API + DB view | FEAT-SSA-013 | TC-SSA-055 |
| BR-SSA-021 | Tạm dừng gợi ý | Business Rule | Guard API | FEAT-SSA-012 | TC-SSA-050 |
| BR-SSA-022 | Static score theo seat map version | Technical Constraint (dựa INV-008) | Thư viện + cache | FEAT-SSA-005, 006 | TC-SSA-018, 064 |
| BR-SSA-023 | Một nhóm mỗi request | Business Rule | API schema | FEAT-SSA-002, 009 | TC-SSA-065 |
| BR-SSA-024 | Cảnh báo hold đang có | Business Rule | Application service | FEAT-SSA-009 | TC-SSA-061 |
| BR-SSA-025 | Đa dạng hóa phương án gần bằng điểm | Configurable Policy | Thư viện | FEAT-SSA-007, 009 | TC-SSA-054 |
| BR-SSA-026 | Ngân sách mỗi vé | Business Rule (hard) | FE + API + Domain | FEAT-SSA-014 | TC-SSA-066, 067 |
| BR-SSA-027 | Khu vực mong muốn | Business Rule (hard) | API + Domain | FEAT-SSA-014 | TC-SSA-068, 069 |
| BR-SSA-028 | Khoảng cách tối đa tới sân khấu | Business Rule (hard) | API + Domain | FEAT-SSA-014 | TC-SSA-070, 071 |
| BR-SSA-029 | Cờ ưu tiên điều chỉnh trọng số; ngữ nghĩa `preferTogether` | Business Rule | Thư viện | FEAT-SSA-014 | TC-SSA-072, 073 |
| BR-SSA-030 | Chế độ lựa chọn = trọng số + ràng buộc cứng + quy tắc xếp hạng | Business Rule + Configurable Policy (`enabledModes`) | API + Thư viện | FEAT-SSA-015, 006 | TC-SSA-074..080 |
| BR-SSA-031 | Dạng tách mở rộng và mức liền kề | Business Rule (hard) | Thư viện | FEAT-SSA-016, 007 | TC-SSA-081..083 |
| BR-SSA-032 | Tác động phân mảnh lấy từ MOD-17 | Technical Constraint | Application service + thư viện | FEAT-SSA-008 | TC-SSA-094, 095 |
| BR-SSA-033 | Phương án thay thế | Business Rule | API + Domain | FEAT-SSA-017 | TC-SSA-084..086 |
| BR-SSA-034 | Kiểm tra lại trước khi giữ | Business Rule (dựa INV-001) | API + DB đọc trực tiếp | FEAT-SSA-018 | TC-SSA-087..091 |
| BR-SSA-035 | Điểm hiển thị /100 và mã lý do | Business Rule | Thư viện + API | FEAT-SSA-009, 010 | TC-SSA-092, 093 |

## 2. Chi tiết

### BR-SSA-001 — Số vé trong [1, `order.max_tickets`]
| Trường | Nội dung |
|---|---|
| Description | `quantity` ∈ [1, `order.max_tickets`] của sự kiện (mặc định 6 — [domain-model §5](../../08-system-design/domain-model.md#5-chính-sách-cấu-hình-mặc-định-configurable-policy)) |
| Reason | Đồng bộ giới hạn vé/đơn với MOD-04; gợi ý vượt giới hạn sẽ không giữ được |
| Trigger | API-SSA-001, API-SSA-002 |
| Conditions | Policy đọc tại thời điểm request |
| Expected Result | Ngoài khoảng → 422 `SSA_INVALID_QUANTITY` kèm `maxTickets` |
| Exception | Quyền `booking.override` (đoàn lớn) của MOD-04 **không** áp dụng cho SSA; đoàn > 6 dùng MOD-15 |

### BR-SSA-002 — Tổng giá ≤ ngân sách
| Trường | Nội dung |
|---|---|
| Description | Nếu có `budgetVnd`, mọi phương án có Σ giá tham khảo ≤ `budgetVnd` |
| Reason | Ràng buộc cứng từ mindmap |
| Trigger | Quét cửa sổ |
| Conditions | `budgetVnd` ≠ null |
| Expected Result | Không trả phương án vượt; nếu rỗng → `relaxationHints.minBudgetVnd` |
| Exception | Không |

### BR-SSA-003 — Giá gợi ý chỉ là tham khảo
| Trường | Nội dung |
|---|---|
| Description | `totalPriceVnd` trong gợi ý = giá tại `snapshotAt`; giá chốt được tính lại phía server khi tạo đơn (INV-010) bởi MOD-04/MOD-07 |
| Reason | Dynamic pricing của MOD-07 (Phase 4) có thể đổi giá sau gợi ý; client không được dùng giá gợi ý để thanh toán |
| Trigger | Hiển thị gợi ý; tạo đơn |
| Conditions | — |
| Expected Result | UI ghi "Giá tham khảo"; nếu giá chốt khác → MOD-04 thông báo trước khi thanh toán |
| Exception | Không |

### BR-SSA-004 — Lọc cứng theo hạng vé
| Trường | Nội dung |
|---|---|
| Description | Chỉ xét ghế thuộc `tierIds` (rỗng = mọi hạng đang bán của performance) |
| Reason | Ràng buộc cứng "hạng vé" |
| Trigger | Dựng snapshot đã lọc |
| Conditions | Hạng vé phải đang bán trong sales phase hiện tại |
| Expected Result | Hạng không hợp lệ bị bỏ qua + `ignoredTierIds`; tất cả không hợp lệ → 422 `SSA_INVALID_TIER` |
| Exception | Không |

### BR-SSA-005 — Đủ ghế tiếp cận
| Trường | Nội dung |
|---|---|
| Description | `accessibilityCount` = a ∈ [0, k]; mỗi phương án có ≥ a ghế tiếp cận theo `map_seats.seat_type` của MOD-03 (`accessibilityType=WHEELCHAIR` → `WHEELCHAIR`; `EASY_ACCESS` → `WHEELCHAIR` hoặc `EASY_ACCESS`), các ghế còn lại là ghế đi kèm liền kề (ưu tiên `COMPANION` qua thành phần s_acc) |
| Reason | Nhóm "khách cần hỗ trợ tiếp cận" trong mindmap; ràng buộc cứng |
| Trigger | Quét cửa sổ (prefix sum số ghế accessible) |
| Conditions | a > 0 |
| Expected Result | a > k → 422 `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY`; không đủ → `NO_RESULT` với hint `accessibleSeatsRemaining` |
| Exception | Không nới lỏng tự động; không đề xuất tách nhóm xa ghế accessible |

### BR-SSA-006 — Liền nhau; tách chỉ theo dạng cho phép
| Trường | Nội dung |
|---|---|
| Description | Liền nhau = k ghế cùng đoạn hàng (cùng section, cùng hàng, `sort_index` liên tiếp, không lối đi/vật cản chen giữa). Tách chỉ khi `allowSplit=true` **và** (không có khối liền khả thi **hoặc** `preferTogether=false` — BR-SSA-029). Dạng tách gốc `TWO_ROWS`: 2 cửa sổ k₁ + k₂ = k (k₁, k₂ ≥ 1) ở **2 hàng liền kề cùng section**, lệch cột (chênh `sort_index` bắt đầu sau căn chỉnh) ≤ 2. Hai dạng bổ sung `SAME_ROW_AISLE`, `MULTI_ROW`: BR-SSA-031 |
| Reason | Ràng buộc cứng; định nghĩa dùng chung với MOD-15 để kết quả nhất quán |
| Trigger | Quét cửa sổ; fallback |
| Conditions | — |
| Expected Result | Phương án tách có `isSplit=true`, `splitShape` tương ứng, s_adj theo BR-SSA-031 |
| Exception | k = 1 không có khái niệm tách |

### BR-SSA-007 — Chỉ ghế AVAILABLE trong snapshot
| Trường | Nội dung |
|---|---|
| Description | Chỉ ghế `AVAILABLE` được gợi ý. Bảy trạng thái còn lại của `performance_seats` — `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED` (mọi `block_reason`, kể cả `QUOTA`, `INCIDENT`), `MAINTENANCE`, `RESERVED` (vé mời/tài trợ, chỉ phát hành qua luồng vé mời), `RECOVERY_HOLD` (ghế thay thế của MOD-12) — không bao giờ xuất hiện trong gợi ý ([domain-model §3.4](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)). Trạng thái `RECOVERY_RESERVED` của bản trước: Deprecated (ADR-014) → `RECOVERY_HOLD` |
| Reason | Tham chiếu INV-001 — MOD-04 thực thi tuyệt đối bằng UPDATE có điều kiện; SSA lọc để không gợi ý vô ích |
| Trigger | Dựng snapshot |
| Conditions | Snapshot tuổi ≤ `allocation.snapshot_max_age_ms` (1000 ms) |
| Expected Result | Gợi ý có thể lỗi thời trong khoảng tuổi snapshot + thời gian khách quyết định; MOD-04 từ chối khi hold (BR-SSA-010) |
| Exception | Không |

### BR-SSA-008 — Hàm chấm điểm chuẩn
| Trường | Nội dung |
|---|---|
| Description | S(b) = Σ w_i·s_i(b), i ∈ {distance, viewingAngle, adjacency, price, fragmentation, accessibility}; s_i ∈ [0,1]; w_i ∈ [0,1], Σw_i = 1. Mặc định 0.30/0.20/0.15/0.15/0.15/0.05. Công thức từng thành phần: [algorithms.md §3](algorithms.md#3-hàm-chấm-điểm) |
| Reason | Một định nghĩa duy nhất dùng bởi SSA, MOD-15 (độ hài lòng nhóm), MOD-18 (thêm hồ sơ cá nhân + giải thích), MOD-12, MOD-19 |
| Trigger | Mọi lần chấm điểm |
| Conditions | — |
| Expected Result | S ∈ [0,1]; breakdown cộng lại đúng S (sai số ≤ 1e-6 trước làm tròn) |
| Exception | Tiêu chí suy biến (EC-SSA-009) → trọng số được phân bổ lại theo tỉ lệ, ghi `degradedCriteria` |

### BR-SSA-009 — Ràng buộc cứng không cấu hình được
| Trường | Nội dung |
|---|---|
| Description | Policy chỉ chứa trọng số mềm (của chế độ `BALANCED`), chế độ ghế lẻ, số phương án, chế độ được bật, tiêu điểm. Không có trường để tắt lọc số vé, hạng vé, ngân sách (tổng/mỗi vé), khu vực, khoảng cách tối đa, accessibility, liền nhau, trạng thái ghế, hay sửa trọng số/ràng buộc cứng của 7 chế độ cố định |
| Reason | Không role nào (kể cả Admin/Super Admin) được vượt ràng buộc cứng/invariant |
| Trigger | API-SSA-006 |
| Conditions | Schema strict (từ chối trường lạ) |
| Expected Result | Trường lạ → 422 `SSA_INVALID_REQUEST` |
| Exception | Không |

### BR-SSA-010 — SSA không giữ ghế
| Trường | Nội dung |
|---|---|
| Description | SSA không ghi `performance_seats`/`seat_holds`. Khách giữ ghế bằng API hold của MOD-04, truyền `allocationRequestId` + `optionId` để đối chiếu; MOD-04 kiểm tra lại từng ghế |
| Reason | ADR-009 (thư viện thuần); tách trách nhiệm chống bán trùng về một nơi |
| Trigger | Khách bấm "Giữ" |
| Conditions | — |
| Expected Result | Ghế đã mất → MOD-04 trả `BKG_SEAT_UNAVAILABLE`; UI đề nghị gợi ý lại (WF-SSA-003) |
| Exception | Không |

### BR-SSA-011 — Chế độ ghế lẻ
| Trường | Nội dung |
|---|---|
| Description | `orphanPolicy` ∈ {`PENALIZE` (mặc định), `AVOID`, `ALLOW`}. `AVOID`: loại khối có orphanDelta > 0 nếu trong toàn lượt quét trước cắt heap còn khối orphanDelta ≤ 0 có S ≥ S_best − `allocation.orphan_avoid_tolerance` (mặc định 0.05) |
| Reason | Giảm ghế lẻ nhưng không làm khách trắng tay |
| Trigger | Xếp hạng |
| Conditions | — |
| Expected Result | `AVOID` mà mọi khối đều tạo ghế lẻ → vẫn trả + `orphanUnavoidable=true` |
| Exception | Không |

### BR-SSA-012 — Số phương án trả về
| Trường | Nội dung |
|---|---|
| Description | `maxOptions` request ∈ [1,5]; mặc định = policy (3); không vượt policy `maxOptions` |
| Reason | Giới hạn payload và nhiễu lựa chọn |
| Trigger | API-SSA-001 |
| Conditions | — |
| Expected Result | Trả ≤ min(request, policy) phương án, sắp giảm dần theo S |
| Exception | Không |

### BR-SSA-013 — Tie-break tất định
| Trường | Nội dung |
|---|---|
| Description | Trong pool của chế độ, gom hòa theo mốc điểm đầu (chênh <1e−9), riêng nhóm đầu SCORE theo BR-SSA-025. Đề xuất v3 ưu tiên tieBreakKey BR-FRG-023 rồi giá, section.display_order, row.sort_index, seat.sort_index bắt đầu và dãy ID. Xem [algorithms §5.5](algorithms.md) |
| Reason | Tái lập kết quả (PoC-07 simulator tất định, so sánh thuật toán) |
| Trigger | Xếp hạng |
| Conditions | — |
| Expected Result | Cùng input + snapshot + policy + seed → cùng output |
| Exception | Đa dạng hóa BR-SSA-025 dùng seed tất định nên không phá tính tái lập |

### BR-SSA-014 — Giới hạn thời gian tính
| Trường | Nội dung |
|---|---|
| Description | `allocation.ssa_timeout_ms` (mặc định 200) cho phần tính toán; kiểm tra sau mỗi đoạn hàng |
| Reason | Rủi ro R05 "tối ưu quá thời gian"; bảo vệ latency khi mở bán |
| Trigger | Quét cửa sổ |
| Conditions | — |
| Expected Result | Hết giờ → trả top-K hiện có, `status=PARTIAL`, `partial=true` |
| Exception | Không có kết quả nào khi hết giờ → `NO_RESULT` + `partial=true` |

### BR-SSA-015 — Performance đang bán
| Trường | Nội dung |
|---|---|
| Description | Performance `ON_SALE` và khách đủ điều kiện sales phase hiện tại (presale cần quyền truy cập do MOD-02/MOD-16 quy định) |
| Reason | Không gợi ý khi không thể giữ |
| Trigger | API-SSA-001, API-SSA-002 |
| Conditions | — |
| Expected Result | Sai trạng thái → 409 `SSA_PERFORMANCE_NOT_ON_SALE` |
| Exception | Preview của Organizer (API-SSA-011) được chạy với `SCHEDULED`. Suất diễn `IN_PROGRESS` (bán tại chỗ nếu chính sách cho phép) **không** có gợi ý tự động — bán tại chỗ đi qua MOD-04; `POSTPONED` → 409 như trạng thái không bán |

### BR-SSA-016 — Bắt buộc admission khi có phòng chờ
| Trường | Nội dung |
|---|---|
| Description | Nếu performance có queue room đang hoạt động (MOD-05), request phải kèm admission token hợp lệ (cùng token dùng cho hold) |
| Reason | Không cho phép vượt hàng chờ bằng API gợi ý (gây tải 50k ghế × 200k người — mục tiêu nghiên cứu) |
| Trigger | API-SSA-001, 002 |
| Conditions | — |
| Expected Result | Thiếu/hết hạn → 403 `SSA_ADMISSION_REQUIRED` |
| Exception | Không |

### BR-SSA-017 — Rate limit gợi ý
| Trường | Nội dung |
|---|---|
| Description | `allocation.rate_limit_per_minute` = 10 request/user/performance (API-SSA-001 + 002 cộng chung) |
| Reason | Chống dò sơ đồ bằng bot, bảo vệ CPU |
| Trigger | Mỗi request |
| Conditions | — |
| Expected Result | Vượt → 429 `SSA_RATE_LIMITED` + `Retry-After` |
| Exception | Không |

### BR-SSA-018 — Thời hạn hiệu lực gợi ý
| Trường | Nội dung |
|---|---|
| Description | `expiresAt = snapshotAt + allocation.suggestion_ttl_seconds` (30). Sau hạn: UI hiển thị "Có thể đã thay đổi", so sánh (API-SSA-004) kiểm tra lại tính khả dụng. Kết quả lưu `allocation.result_retention_hours` (24) rồi chỉ còn ở log tổng hợp |
| Reason | Gợi ý lỗi thời rất nhanh khi mở bán |
| Trigger | Hiển thị/so sánh |
| Conditions | — |
| Expected Result | `stale=true` khi quá hạn; quá retention → 404 `SSA_REQUEST_NOT_FOUND` |
| Exception | Không |

### BR-SSA-019 — Quy tắc cập nhật policy
| Trường | Nội dung |
|---|---|
| Description | Mỗi w ∈ [0,1], |Σw − 1| ≤ 0.001 (server chuẩn hóa về đúng 1); optimistic lock `If-Match`; áp dụng cho request tạo sau commit; request lưu `policy_snapshot` |
| Reason | Tính nhất quán, truy vết kết quả cũ bằng policy cũ |
| Trigger | API-SSA-006 |
| Conditions | Có performance `ON_SALE` → `reason` bắt buộc |
| Expected Result | Lỗi → 422/409 `SSA_VERSION_CONFLICT`; thành công → version+1, audit, `allocation.policy.updated` |
| Exception | Không |

### BR-SSA-020 — Bảo vệ dữ liệu cá nhân trong log
| Trường | Nội dung |
|---|---|
| Description | `allocation_requests` chỉ lưu `user_id` (không email/tên); API log trả `userId` che cho Organizer/Operator, pseudonym HMAC (khóa xoay theo quý) cho Analyst |
| Reason | Least privilege ([role-overview §3](../../05-roles-permissions/role-overview.md#3-nguyên-tắc-least-privilege)) |
| Trigger | API-SSA-008 |
| Conditions | — |
| Expected Result | Không có PII trong response log |
| Exception | Admin/Super Admin có support case: thấy `userId` thật, có audit |

### BR-SSA-021 — Tạm dừng gợi ý
| Trường | Nội dung |
|---|---|
| Description | Khi có `allocation_suspensions` ACTIVE cho performance: API-SSA-001/002 trả 503 `SSA_SUGGESTION_SUSPENDED`; chọn ghế thủ công, hold, thanh toán không bị ảnh hưởng; thư viện nội bộ cho MOD-15/12 **không** bị chặn (quyết định riêng của module đó); kiểm tra lại trước khi giữ (API-SSA-013) vẫn chạy nhưng không sinh phương án thay thế (BR-SSA-034) |
| Reason | Degrade gracefully khi quá tải/lỗi thuật toán |
| Trigger | API-SSA-007 |
| Conditions | — |
| Expected Result | UI ẩn panel gợi ý, hiện thông báo |
| Exception | Không |

### BR-SSA-022 — Static score theo seat map version
| Trường | Nội dung |
|---|---|
| Description | s_dist, s_angle là hàm của hình học + tiêu điểm → tính một lần cho mỗi (`seat_map_version_id`, `focalPoint`) và cache; version `PUBLISHED` bất biến (INV-008) nên cache không cần vô hiệu hóa trừ khi `focalPoint` policy đổi |
| Reason | Giảm chi phí mỗi request từ tính hình học xuống tra mảng |
| Trigger | `venue.seat_map_version.published`, lần dùng đầu, đổi `focalPoint` |
| Conditions | — |
| Expected Result | Performance dùng đúng version gắn với nó |
| Exception | Không |

### BR-SSA-023 — Một nhóm mỗi request
| Trường | Nội dung |
|---|---|
| Description | API-SSA-001 nhận đúng một nhóm; nhu cầu nhiều nhóm/đoàn lớn đi qua batch MOD-15 |
| Reason | Phân bổ nhiều nhóm là bài toán khác (set packing, NP-hard) |
| Trigger | API-SSA-001 |
| Conditions | — |
| Expected Result | Trường `groups` → 422 `SSA_INVALID_REQUEST` |
| Exception | Không |

### BR-SSA-024 — Cảnh báo hold đang có
| Trường | Nội dung |
|---|---|
| Description | Nếu khách đã có hold `ACTIVE`/`PAYMENT_PENDING` cho performance và `hold.max_active_per_user_per_performance` = 1, response kèm `activeHoldWarning{holdId, expiresAt}` |
| Reason | Tránh khách chọn gợi ý rồi bị MOD-04 từ chối |
| Trigger | API-SSA-001 |
| Conditions | — |
| Expected Result | UI hỏi "Bỏ ghế đang giữ để giữ phương án mới?" — việc nhả ghế do MOD-04 xử lý |
| Exception | Không |

### BR-SSA-025 — Đa dạng hóa phương án gần bằng điểm
| Trường | Nội dung |
|---|---|
| Description | Đề xuất v3: chỉ SCORE và nhóm đầu S ≥ S_best − `allocation.diversify_epsilon` (mặc định 0.02), hoán vị trong cùng khóa BR-FRG-023 bằng seed theo userId, performanceId và phút snapshot. Theo [algorithms §5.5](algorithms.md) |
| Reason | Giảm "herding": hàng nghìn người cùng nhận đúng một khối tốt nhất → tranh chấp hold (mục tiêu nghiên cứu 10.000 người cùng đặt một ghế) |
| Trigger | Xếp hạng (chỉ API khách hàng; GSO/REC/TWN gọi với epsilon = 0) |
| Conditions | ε = 0 tắt đa dạng hóa |
| Expected Result | Tất định với cùng seed (BR-SSA-013) |
| Exception | Không |

### BR-SSA-026 — Ngân sách mỗi vé
| Trường | Nội dung |
|---|---|
| Description | Nếu có `perTicketBudgetVnd` = b₁, mọi ghế s của phương án có π_s ≤ b₁ (lọc trên từng ghế, gộp vào mảng eligible) |
| Reason | Nhu cầu "Ngân sách mỗi vé" mục 6.1 đặc tả v2 — khách chia tiền theo đầu người, không muốn một ghế đắt hơn mức chấp nhận dù tổng vẫn dưới ngân sách |
| Trigger | Dựng snapshot đã lọc |
| Conditions | `perTicketBudgetVnd` ≠ null; có thể dùng cùng `budgetVnd` (BR-SSA-002) |
| Expected Result | Không phương án nào có ghế giá > b₁; không có kết quả → `relaxationHints.minPerTicketBudgetVnd` = giá ghế nhỏ nhất để có khối khả thi |
| Exception | Không |

### BR-SSA-027 — Khu vực mong muốn
| Trường | Nội dung |
|---|---|
| Description | `sectionIds` (rỗng = mọi khu) lọc cứng ghế theo `map_sections` của seat map version gắn với performance |
| Reason | Nhu cầu "Khu vực mong muốn" (mục 6.1); tách biệt với hạng vé vì một hạng có thể trải nhiều khu |
| Trigger | Dựng snapshot đã lọc |
| Conditions | Section phải thuộc đúng seat map version của performance |
| Expected Result | Section lạ bị bỏ qua + `ignoredSectionIds`; tất cả lạ → 422 `SSA_INVALID_SECTION`; không có khối → hint `alternativeSectionIds` |
| Exception | Dạng tách chỉ ghép cửa sổ trong cùng tập section đã chọn |

### BR-SSA-028 — Khoảng cách tối đa tới sân khấu
| Trường | Nội dung |
|---|---|
| Description | Nếu có `maxStageDistanceM` = D, mọi ghế có d_s ≤ D (d_s quy đổi sang mét theo tỉ lệ của seat map version — MOD-03) |
| Reason | Nhu cầu "Khoảng cách tới sân khấu" (mục 6.1) dưới dạng ràng buộc cứng; mức ưu tiên mềm vẫn nằm ở s_dist |
| Trigger | Dựng snapshot đã lọc (d_s có sẵn trong static score cache) |
| Conditions | Sơ đồ có tiêu điểm sân khấu |
| Expected Result | Không có tiêu điểm → bỏ lọc, `ignoredFilters=["maxStageDistanceM"]`; không có khối → hint `minStageDistanceM` |
| Exception | Không nới tự động khi có tiêu điểm |

### BR-SSA-029 — Cờ ưu tiên điều chỉnh trọng số; ngữ nghĩa `preferTogether`
| Trường | Nội dung |
|---|---|
| Description | `preferCenter` = true: w_angle += 0.15; `preferAisle` = true: w_acc += 0.15 (với a = 0, s_acc đo độ gần lối đi). Sau khi cộng, mỗi trọng số chặn ở 0.6 rồi chuẩn hóa Σw = 1 ([algorithms.md §3.6](algorithms.md#36-cờ-ưu-tiên-preference-flags)). `preferTogether` = true (mặc định): chỉ sinh khối tách khi không có khối liền. `preferTogether` = false và `allowSplit` = true: sinh cả khối liền và khối tách, cạnh tranh bằng S |
| Reason | Nhu cầu "Ưu tiên vị trí trung tâm / gần lối đi / ngồi cạnh nhau" (mục 6.1) là mềm; không thêm tiêu chí mới để giữ hợp đồng 6 tiêu chí với MOD-15/MOD-18 |
| Trigger | `resolveWeights` |
| Conditions | Cờ không áp dụng cho chế độ có `rankingRule` ≠ `SCORE` ngoài vai trò tie-break |
| Expected Result | `appliedWeights` phản ánh cờ, Σ = 1 ± 1e-9 |
| Exception | `allowSplit=false` → `preferTogether` không có tác dụng (luôn ngồi cạnh nhau) |

### BR-SSA-030 — Chế độ lựa chọn
| Trường | Nội dung |
|---|---|
| Description | `selectionMode` ∈ 8 chế độ; mỗi chế độ = (trọng số, ràng buộc cứng bổ sung, `rankingRule`) theo bảng cố định [algorithms.md §3.3](algorithms.md#33-chế-độ-lựa-chọn-selection-mode). Ràng buộc cứng của chế độ: `BEST_VIEW` loại ghế tầm nhìn hạn chế; `FAMILY` cần k ≥ 2, buộc `allowSplit=false`, loại ghế tầm nhìn hạn chế; `GROUP` cần k ≥ `allocation.group_mode_min_quantity` (4), cho phép `MULTI_ROW`; `ACCESSIBILITY` cần a ≥ 1, buộc `allowSplit=false`. `rankingRule`: `CHEAPEST` → `PRICE_ASC`, `CLOSEST_TO_STAGE` → `DISTANCE_ASC`, còn lại `SCORE`. Organizer chỉ bật/tắt (`enabledModes`), `BEST_AVAILABLE` và `BALANCED` luôn bật |
| Reason | Bảng chế độ mục 6.2 đặc tả v2; quy tắc cố định để kết quả tái lập và giải thích được |
| Trigger | API-SSA-001, API-SSA-012; API-SSA-006 (`enabledModes`) |
| Conditions | Chế độ thuộc `enabledModes` của sự kiện |
| Expected Result | Sai chế độ → 422 `SSA_INVALID_MODE`; vi phạm điều kiện → 422 `SSA_MODE_CONSTRAINT_VIOLATION`; `enabledModes` thiếu `BEST_AVAILABLE`/`BALANCED` → 422 `SSA_INVALID_REQUEST` |
| Exception | Không role nào đổi trọng số/ràng buộc của 7 chế độ cố định (BR-SSA-009); thay đổi bảng chế độ = thay đổi `scoringVersion` |

### BR-SSA-031 — Dạng tách mở rộng và mức liền kề
| Trường | Nội dung |
|---|---|
| Description | `SAME_ROW_AISLE`: 2 cửa sổ k₁ + k₂ = k trên **cùng hàng**, ở hai đoạn hàng kề nhau qua đúng một lối đi, cửa sổ bên trái kết thúc ở ghế sát lối đi và cửa sổ bên phải bắt đầu ở ghế sát lối đi. `MULTI_ROW`: 3 cửa sổ trên 3 hàng liền kề cùng section, mỗi cửa sổ ≥ 1 ghế, lệch cột giữa hai hàng kế tiếp ≤ 2, chỉ ở chế độ `GROUP` và k ≥ 3. s_adj: không tách 1; `TWO_ROWS`, `SAME_ROW_AISLE` 0.5; `MULTI_ROW` 0.25 |
| Reason | "Tìm ghế cùng hàng" và "Tìm ghế gần nhau giữa nhiều hàng" (mục 6.3) |
| Trigger | Fallback tách nhóm |
| Conditions | `allowSplit=true`; lời gọi thư viện mặc định `splitShapes=[TWO_ROWS]` (giữ tương thích MOD-15/MOD-12), API khách dùng `[TWO_ROWS, SAME_ROW_AISLE]` (+ `MULTI_ROW` khi `GROUP`) |
| Expected Result | `splitShape` ghi vào `allocation_results.split_shape` |
| Exception | Không ghép qua hai lối đi trở lên; không ghép khác section |

### BR-SSA-032 — Tác động phân mảnh lấy từ MOD-17
| Trường | Nội dung |
|---|---|
| Description | Δ dùng cho s_frag lấy từ `FragmentationImpactPort.evaluate` của MOD-17 FRG (FEAT-FRG-006) khi cổng sẵn sàng; định nghĩa ghế lẻ thuộc MOD-17 ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). `orphanDelta` O(1) của SSA là đường nhanh (dùng trong vòng quét) và dự phòng; với Δ theo số ghế lẻ, hai cách phải cho cùng kết quả |
| Reason | Một định nghĩa phân mảnh cho toàn hệ thống; SSA không duy trì định nghĩa riêng lệch với MOD-17 |
| Trigger | Chấm điểm top-K' sau vòng quét (chỉ ≤ 20 khối gọi cổng MOD-17, không gọi cho mọi cửa sổ) |
| Conditions | Ngân sách chung cho toàn pool bằng min(thời gian còn lại, `allocation.frg_timeout_ms` mặc định 20 ms), không đặt lại cho từng khối |
| Expected Result | Khi cổng khớp toàn bộ ghi `allocation_results.fragmentation_source=FRG`, khi dùng dự phòng ghi `LOCAL` |
| Exception | Cổng lỗi kỹ thuật, quá hạn hoặc lệch version, Δ hay khóa hòa → dùng `orphanDelta` và khóa hòa cục bộ cho toàn pool trên cùng snapshot, ghi `fragmentationSource=LOCAL`, tăng `ssa_frg_fallback_total` một lần/request. Loại ứng viên vi phạm ràng buộc cứng kể cả khi đối chiếu lỗi |

### BR-SSA-033 — Phương án thay thế
| Trường | Nội dung |
|---|---|
| Description | API-SSA-012 dùng lại toàn bộ nhu cầu của request gốc, loại trừ mọi ghế đã hiển thị trong chuỗi thay thế, trả tối đa một phương án cho mỗi `alternativeKind` (`NEXT_BEST`, `CHEAPER`, `CLOSER`, `OTHER_SECTION`), tổng ≤ `maxOptions`. Độ sâu chuỗi ≤ `allocation.max_alternative_depth` (3). Tính vào rate limit BR-SSA-017 |
| Reason | "Tìm phương án thay thế" (mục 6.3); chặn dùng chuỗi thay thế để dò toàn bộ sơ đồ |
| Trigger | API-SSA-012; FEAT-SSA-018 (loại `REPLACEMENT`) |
| Conditions | Request gốc thuộc người gọi, chưa quá retention |
| Expected Result | Request mới `alternative_of_request_id`; request gốc giữ nguyên trạng thái |
| Exception | Đạt độ sâu → 409 `SSA_ALTERNATIVE_LIMIT_REACHED` |

### BR-SSA-034 — Kiểm tra lại trước khi giữ
| Trường | Nội dung |
|---|---|
| Description | API-SSA-013 đọc trạng thái k ghế của phương án **trực tiếp từ PostgreSQL** (theo khóa chính, không `FOR UPDATE`, bỏ qua cache snapshot). Đạt chỉ khi mọi ghế `AVAILABLE`; bảy trạng thái còn lại đều không đạt. Response chỉ trả `unavailableSeatIds`, **không** trả trạng thái cụ thể (không lộ ghế `RESERVED`/`RECOVERY_HOLD`). Không đạt → request `STALE` + phương án `REPLACEMENT` (BR-SSA-033). Kiểm tra lại không phải bảo đảm: MOD-04 vẫn quyết định nguyên tử khi hold (INV-001, ADR-012) |
| Reason | "Kiểm tra lại tình trạng ghế trước khi giữ" (mục 6.3) |
| Trigger | Khách bấm "Giữ ghế này" |
| Conditions | Rate limit riêng `allocation.recheck_rate_limit_per_minute` (20/user/performance) |
| Expected Result | `ALL_AVAILABLE` → FE gọi hold; `SOME_UNAVAILABLE` → FE hiển thị SCR-SSA-008 |
| Exception | Gợi ý tạm dừng → vẫn kiểm tra, `replacement=null` |

### BR-SSA-035 — Điểm hiển thị /100 và mã lý do
| Trường | Nội dung |
|---|---|
| Description | `displayScore` = round(100·S) (0–100) chỉ để hiển thị; so sánh/xếp hạng dùng S đầy đủ. Mỗi phương án có nhãn `label` A, B, C… theo thứ hạng và `reasonCodes[]` từ danh mục cố định (ví dụ `WITHIN_BUDGET`, `UNDER_BUDGET_LARGE`, `CENTER_VIEW`, `CLOSE_TO_STAGE`, `NEAR_AISLE`, `ALL_TOGETHER`, `SPLIT_TWO_ROWS`, `SPLIT_ACROSS_AISLE`, `SPLIT_MULTI_ROW`, `NO_ORPHAN_CREATED`, `LEAVES_ORPHAN`, `ACCESSIBLE_SEATS`, `VIEW_RESTRICTED_SEAT`) suy từ breakdown và ràng buộc. MOD-18 REC chuyển mã lý do thành câu giải thích |
| Reason | Bảng ví dụ mục 6.4 dùng thang /100; giải thích thuộc MOD-18 (WF09) |
| Trigger | Trả kết quả API-SSA-001/012/004 |
| Conditions | — |
| Expected Result | Điểm trong ví dụ đặc tả (95, 91, 84) là **minh họa**, không phải kết quả đo hoặc đầu ra của thuật toán |
| Exception | Không |

Enforcement layer chi tiết từng BR nằm ở bảng §1; liên kết feature ↔ BR ↔ TC đầy đủ ở [acceptance-criteria.md](acceptance-criteria.md) và [test-cases.md](test-cases.md).
