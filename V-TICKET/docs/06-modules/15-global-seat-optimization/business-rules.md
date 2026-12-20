# Business Rules — MOD-15 GSO

> Phân loại theo [business-invariants.md](../../03-business-analysis/business-invariants.md) §1:
> **BR** = Business Rule · **INV** = tham chiếu Invariant (không role nào vượt) · **TC** = Technical Constraint · **CP** = Configurable Policy.
> Hàm chấm điểm nhóm (S) là quy tắc của MOD-06 (BR-SSA-008); GSO chỉ tham chiếu.

## 1. Bảng tổng hợp

| BR | Tên | Loại | Enforcement Layer | Features | Test Cases |
|---|---|---|---|---|---|
| BR-GSO-001 | Chỉ nhận yêu cầu khi batch OPEN và performance ON_SALE | BR | API guard + Domain | FEAT-GSO-001 | TC-GSO-001, 002, 003 |
| BR-GSO-002 | Mỗi khách tối đa 1 item hiệu lực/batch, không đồng thời có hold CUSTOMER | CP | Domain + DB partial unique | FEAT-GSO-001 | TC-GSO-004, 005, 006, 059, 061 |
| BR-GSO-003 | Số vé 1..`order.max_tickets` | CP | Frontend + Backend | FEAT-GSO-001 | TC-GSO-007 |
| BR-GSO-004 | Đóng batch theo cửa sổ hoặc kích thước | CP | Scheduler + Domain | FEAT-GSO-001 | TC-GSO-012, 013 |
| BR-GSO-005 | Snapshot ghế nhất quán tại thời điểm đóng | TC | Domain (đọc REPEATABLE READ) | FEAT-GSO-002, 003 | TC-GSO-015, 036 |
| BR-GSO-006 | Một ghế tối đa một nhóm trong lời giải (INV-001) | INV | Validator + DB (MOD-04) | FEAT-GSO-003 | TC-GSO-018, 019, 046 |
| BR-GSO-007 | Ràng buộc cứng nhóm, gán trọn hoặc không | BR | Library + Validator | FEAT-GSO-002, 003, 006 | TC-GSO-015, 016 |
| BR-GSO-008 | Không vượt ngân sách (3 lần kiểm tra) | BR | Library + Validator + Commit | FEAT-GSO-005, 008 | TC-GSO-031, 032 |
| BR-GSO-009 | Tách nhóm có điều kiện | CP | Library | FEAT-GSO-006 | TC-GSO-027, 028 |
| BR-GSO-010 | Định nghĩa "liền nhau" theo MOD-06 | BR | Library | FEAT-GSO-002, 006 | TC-GSO-015, 027 |
| BR-GSO-011 | Hàm mục tiêu đa mục tiêu, trọng số Σ=1 | CP | Domain config + Library | FEAT-GSO-003, 004, 005, 016, 017 | TC-GSO-024, 025, 062, 084 |
| BR-GSO-012 | GSO không đổi giá, không đổi hạng vé | BR | Library + Validator | FEAT-GSO-005, 008 | TC-GSO-026 |
| BR-GSO-013 | Phạt/giới hạn ghế lẻ | CP | Library | FEAT-GSO-007 | TC-GSO-029, 030, 085 |
| BR-GSO-014 | Giới hạn priority inversion | CP | Library + Validator | FEAT-GSO-009 | TC-GSO-033 |
| BR-GSO-015 | Ngưỡng satisfaction tối thiểu | CP | Library + Validator | FEAT-GSO-009 | TC-GSO-034 |
| BR-GSO-016 | Timeout solver | TC | Worker | FEAT-GSO-011 | TC-GSO-041, 056 |
| BR-GSO-017 | Thứ tự fallback | BR | Worker | FEAT-GSO-003, 011 | TC-GSO-041, 042 |
| BR-GSO-018 | Validator bắt buộc trước khi chọn/commit | INV | Domain | FEAT-GSO-003, 012 | TC-GSO-018, 045 |
| BR-GSO-019 | Commit qua hold ALLOCATION, all-or-nothing/nhóm, repair | BR | Domain + MOD-04 transaction | FEAT-GSO-008, 012 | TC-GSO-045, 046, 047 |
| BR-GSO-020 | Chế độ commit và người duyệt | CP | Domain + Permission | FEAT-GSO-012 | TC-GSO-048, 049 |
| BR-GSO-021 | TTL hold ALLOCATION | CP | MOD-04 hold expiry | FEAT-GSO-012, 013 | TC-GSO-045, 053 |
| BR-GSO-022 | Phản hồi khách, không phân bổ lại trong batch | BR | Domain | FEAT-GSO-013 | TC-GSO-051, 052, 053 |
| BR-GSO-023 | DRY_RUN không bao giờ commit, chỉ schema `lab` (INV-012) | INV | Domain + DB role | FEAT-GSO-010 | TC-GSO-038 |
| BR-GSO-024 | Cấu hình bất biến khi batch OPEN | BR | Domain | FEAT-GSO-001 | TC-GSO-014 |
| BR-GSO-025 | Tính tất định | TC | Library | FEAT-GSO-002, 003, 010 | TC-GSO-036, 054 |
| BR-GSO-026 | Không role nào gán ghế/sửa lời giải/vượt validator | INV | API surface + Domain | Tất cả | TC-GSO-018, 048 |
| BR-GSO-027 | Phạm vi hiển thị dữ liệu | BR | API + Query scope | FEAT-GSO-010, 013 | TC-GSO-050, 060 |
| BR-GSO-028 | Phản ứng khi performance tạm dừng/hoãn/hủy hoặc đổi sơ đồ | BR | Event consumer | FEAT-GSO-001, 012 | TC-GSO-055, 083 |
| BR-GSO-029 | Ghế tiếp cận ưu tiên nhóm cần tiếp cận | CP | Library | FEAT-GSO-002 | TC-GSO-017 |
| BR-GSO-030 | Batch LOTTERY: rank bất biến, inversion = 0 | BR | Domain | FEAT-GSO-001, 009 | TC-GSO-035 |
| BR-GSO-031 | Một batch = một performance (INV-014, INV-009) | INV | Domain + FK | FEAT-GSO-003, 012 | TC-GSO-018 |
| BR-GSO-032 | Cần admission token khi phòng chờ bật | BR | API guard | FEAT-GSO-001 | TC-GSO-009 |
| BR-GSO-033 | Không di chuyển ghế đã bán hoặc đang giữ hợp lệ; chỉ ghế AVAILABLE là ứng viên | INV | Snapshot filter + Validator + MOD-04 conditional update | FEAT-GSO-002, 003, 012, 014, 018 | TC-GSO-064, 065, 066 |
| BR-GSO-034 | Cân bằng lấp đầy giữa khu (f_bal) | CP | Library + Domain config | FEAT-GSO-016 | TC-GSO-071, 072 |
| BR-GSO-035 | Phân tích kho ghế/nhu cầu chỉ đọc, tổng hợp, không PII | BR | API + Query scope | FEAT-GSO-014, 015 | TC-GSO-067, 068, 069, 070 |
| BR-GSO-036 | Hồ sơ trọng số: tổng = 1, trần doanh thu, sao chép vào batch | CP | Domain + DB | FEAT-GSO-005, 017 | TC-GSO-073, 074, 075, 081 |
| BR-GSO-037 | Chạy thử không tạo hold, chỉ schema lab, hết hạn; áp dụng chỉ chuyển cấu hình | INV | Domain + DB role | FEAT-GSO-018 | TC-GSO-076, 077, 078 |
| BR-GSO-038 | Đánh giá so với baseline GREEDY trên cùng snapshot; bất biến khi FINALIZED | BR | Domain | FEAT-GSO-019 | TC-GSO-079, 080 |
| BR-GSO-039 | Chiến lược live và chiến lược chỉ-offline | TC | Domain config + Worker | FEAT-GSO-010, 018 | TC-GSO-063, 078, 082 |

## 2. Chi tiết

### BR-GSO-001 — Chỉ nhận yêu cầu khi batch OPEN và performance ON_SALE
| Mục | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | API-GSO-001 chỉ tạo item khi `allocation_batches.status = 'OPEN'` và performance `ON_SALE` |
| Reason | Không nhận yêu cầu cho đợt đã đóng hoặc suất không bán |
| Trigger | Customer gửi yêu cầu |
| Conditions | `now ∈ [window_opens_at, window_closes_at)` |
| Expected Result | 201, item `QUEUED` |
| Exception | 409 `GSO_BATCH_NOT_OPEN` / `GSO_PERFORMANCE_NOT_ON_SALE` |

### BR-GSO-002 — Một item hiệu lực mỗi khách mỗi batch
| Mục | Nội dung |
|---|---|
| Loại | Configurable Policy — `gso.max_items_per_user_per_batch` = 1 |
| Description | Khách có tối đa 1 item không ở trạng thái `WITHDRAWN/CANCELLED` trong batch; không được gửi nếu đang có hold `CUSTOMER` hiệu lực cùng suất diễn (`hold.max_active_per_user_per_performance`) |
| Reason | Chống chiếm nhiều phần nguồn cung, chống spam |
| Trigger | Gửi yêu cầu |
| Expected Result | Yêu cầu thứ hai bị từ chối; replay cùng `Idempotency-Key` trả lại item cũ |
| Exception | 409 `GSO_DUPLICATE_REQUEST`, 409 `GSO_ACTIVE_HOLD_EXISTS`. Tài khoản bị khóa (`identity.user.locked`) → item `CANCELLED` |
| Enforcement | Partial unique index `(batch_id, user_id) WHERE status NOT IN ('WITHDRAWN','CANCELLED')` |

### BR-GSO-003 — Số vé hợp lệ
| Loại | Configurable Policy — `order.max_tickets` (mặc định 6, event policy) |
|---|---|
| Description | `quantity` ∈ [1, `order.max_tickets`]; `accessibilityCount` ≤ `quantity` |
| Exception | 422 `GSO_QUANTITY_OUT_OF_RANGE` |

### BR-GSO-004 — Đóng batch
| Mục | Nội dung |
|---|---|
| Loại | Configurable Policy — `gso.batch_window_seconds` = 60, `gso.batch_max_requests` = 2.000, `gso.auto_rollover` = true |
| Description | Batch `OPEN → CLOSED` khi `now ≥ window_closes_at` hoặc số item `QUEUED` = `batch_max_requests` (đóng trong cùng transaction nhận item cuối) |
| Reason | Cân bằng giữa chất lượng tối ưu (lô lớn) và thời gian chờ của khách |
| Expected Result | Yêu cầu tới sau thời điểm đóng: vào batch kế tiếp nếu `auto_rollover`, ngược lại 409 |
| Exception | Timer trễ (job chậm) → yêu cầu đến sau `window_closes_at` vẫn bị từ chối theo so sánh thời gian server |

### BR-GSO-005 — Snapshot ghế nhất quán
| Loại | Technical Constraint |
|---|---|
| Description | Khi `CLOSED`, đọc một snapshot `performance_seats` chỉ gồm ghế `AVAILABLE` (loại 7 trạng thái còn lại: `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` — BR-GSO-033), thuộc `tier_ids` của batch, + giá trong một transaction read-only; lưu `snapshot_payload` nén + `snapshot_hash` (SHA-256) + `seat_map_version_id`. Ghế bị che khuất tầm nhìn vẫn là ứng viên (thuộc tính `view_restriction`, chấm điểm thấp hơn qua S của MOD-06) |
| Reason | Solver chạy trên dữ liệu không đổi → tất định, tái lập; dữ liệu thật có thể thay đổi sau đó (được bắt ở commit) |
| Exception | Snapshot lỗi → batch `FAILED` |

### BR-GSO-006 — Một ghế tối đa một nhóm trong lời giải
| Loại | Invariant reference — INV-001 (áp dụng mức lời giải; mức dữ liệu do MOD-04 đảm bảo) |
|---|---|
| Description | Với mọi ghế s: Σ nhóm được gán chứa s ≤ 1 |
| Enforcement | Validator trong GSO; MOD-04 cập nhật có điều kiện `WHERE status='AVAILABLE'` khi tạo hold |
| Exception | Validator fail → run bị loại, không bao giờ commit |

### BR-GSO-007 — Ràng buộc cứng của nhóm
| Loại | Business Rule |
|---|---|
| Description | Khối gán phải: đúng `quantity` ghế; mọi ghế thuộc `tierIds`; ≥ `accessibilityCount` ghế accessible; liền nhau (hoặc tách hợp lệ — BR-GSO-009). Nhóm được gán **trọn** hoặc `UNASSIGNED`, không gán thiếu ghế |
| Hard constraints | số vé, hạng vé, ngân sách, accessibility, liền nhau (mindmap) |
| Soft constraints | vị trí trung tâm, góc nhìn, sở thích (qua S) |

### BR-GSO-008 — Không vượt ngân sách
| Loại | Business Rule |
|---|---|
| Description | `Σ price(seat) ≤ budgetVnd` (nếu có). Kiểm tra: (1) sinh ứng viên, (2) validator, (3) commit với giá hiện hành do MOD-04 trả |
| Exception | Lần (3) vượt → item `CONFLICTED` → repair (BR-GSO-019) |

### BR-GSO-009 — Tách nhóm có điều kiện
| Loại | Configurable Policy — `gso.max_split_parts` = 2 |
|---|---|
| Description | Chỉ khi `allowSplit = true` và `quantity ≥ 2`; mỗi phần ≥ 1 ghế liền; cùng section; hàng liền kề; lệch cột ≤ 2 ghế; phạt trọng số `split` |
| Exception | Không thỏa → `UNASSIGNED/NO_CONTIGUOUS_BLOCK` |

### BR-GSO-010 — Định nghĩa liền nhau
| Loại | Business Rule (tham chiếu MOD-06) |
|---|---|
| Description | Khối liền = các ghế cùng hàng, số thứ tự liên tiếp, không bị lối đi/vật cản chen giữa — dùng đúng định nghĩa của thư viện SSA ([algorithms.md MOD-06](../06-smart-seat-allocation/algorithms.md)) để kết quả GSO và SSA nhất quán |

### BR-GSO-011 — Hàm mục tiêu
| Mục | Nội dung |
|---|---|
| Loại | Configurable Policy — `gso.objective_mode` = `WEIGHTED_SUM` \| `LEXICOGRAPHIC`; `gso.objective_weights` = {occupancy 0.30, satisfaction 0.25, orphan 0.15, split 0.10, fairness 0.10, revenue 0.10, balance 0.00} |
| Description | F = Σ λ_i·f_i với f_i chuẩn hóa [0,1] (xem [algorithms.md](algorithms.md) §2.3); λ_i ≥ 0, Σλ_i = 1; `revenue` ≤ `gso.max_revenue_weight` (BR-GSO-036). Trọng số `balance` (FEAT-GSO-016) mặc định 0 nên bộ mặc định bản trước giữ nguyên. Có thể lấy từ hồ sơ trọng số (FEAT-GSO-017) |
| Exception | 422 `GSO_WEIGHTS_INVALID` |

### BR-GSO-012 — Không đổi giá/hạng vé
| Loại | Business Rule |
|---|---|
| Description | GSO đọc giá, không ghi giá; không gán ghế ngoài `tierIds` khách chọn; mục tiêu doanh thu chỉ tác động lên việc **chọn** khối |
| Reason | Tránh "đẩy giá" khách — tôn trọng lựa chọn |

### BR-GSO-013 — Ghế lẻ
| Loại | Configurable Policy — trọng số `orphan`; `gso.max_orphans_created_per_group` = null (chỉ phạt mềm) |
|---|---|
| Description | Ghế lẻ định nghĩa tại [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md) và đếm bằng hàm `detectOrphans` của MOD-17 FRG (FEAT-FRG-002, cùng ngưỡng `fragmentation.k_min`); đếm trên toàn lời giải. Khi đặt giới hạn cứng, khối tạo nhiều ghế lẻ hơn bị loại |
| Exception | Nhóm hết ứng viên → `UNASSIGNED/ORPHAN_LIMIT` |

### BR-GSO-014 — Priority inversion
| Loại | Configurable Policy — `gso.max_priority_inversions` = 0 |
|---|---|
| Description | Inversion (i, j): rank(i) < rank(j), i `UNASSIGNED`, j được gán, ∃ b ∈ C_i chỉ xung đột với ghế của j. Số inversion ≤ giới hạn |
| Exception | Run vi phạm bị validator loại; greedy theo rank luôn có 0 inversion nên luôn có run hợp lệ |

### BR-GSO-015 — Satisfaction floor
| Loại | Configurable Policy — `gso.min_group_satisfaction` = 0.5 |
|---|---|
| Description | `sat_g = S(b_g) / S(best_g)` với `best_g` là ứng viên tốt nhất của g trên snapshot; nhóm được gán phải có `sat_g ≥` ngưỡng |
| Reason | Không hy sinh nặng một nhóm để tăng chỉ số tổng |

### BR-GSO-016 — Timeout
| Loại | Technical Constraint — `gso.solver_timeout_ms` = 5.000; giới hạn nền tảng `allocation_solver_limits.max_timeout_ms` = 30.000 |
|---|---|
| Description | Solver live dừng tại deadline; ghi kết quả trước `closed_at + timeout + 1.000 ms` |

### BR-GSO-017 — Thứ tự fallback
| Loại | Business Rule |
|---|---|
| Description | (1) incumbent tốt nhất qua validator → (2) greedy baseline → (3) batch `FAILED`, items `UNASSIGNED/SOLVER_FAILED`, thông báo khách chuyển sang chọn ghế thủ công |

### BR-GSO-018 — Validator bắt buộc
| Loại | Invariant reference — INV-001, INV-009, INV-014 |
|---|---|
| Description | Không run nào được chọn/commit nếu không qua validator (BR-GSO-006, 007, 008, 012, 014, 015, 031) |

### BR-GSO-019 — Commit và repair
| Mục | Nội dung |
|---|---|
| Loại | Business Rule — `gso.max_repair_rounds` = 2 |
| Description | Theo thứ tự `priority_rank`, mỗi nhóm một lời gọi MOD-04 tạo hold `ALLOCATION` all-or-nothing, idempotency key `gso:{batchId}:{itemId}`. Ghế không còn AVAILABLE hoặc giá vượt ngân sách → `CONFLICTED`. Sau mỗi vòng: chụp snapshot mới, greedy cho nhóm `CONFLICTED` theo rank; hết vòng → `UNASSIGNED/CONFLICT` |
| Reason | Ghế có thể bị khách khác giữ thủ công giữa snapshot và commit (PostgreSQL là nguồn sự thật — ADR-002) |

### BR-GSO-020 — Chế độ commit
| Loại | Configurable Policy — `gso.commit_mode` = `AUTO` (BEST_AVAILABLE) / `MANUAL_APPROVAL` (bắt buộc với LOTTERY); `gso.approval_timeout_seconds` = 600 |
|---|---|
| Description | AUTO: hệ thống commit ngay khi `SOLVED`. MANUAL: chỉ Organizer của tổ chức duyệt; Operator/Admin/SA không duyệt. Quá hạn → `CANCELLED`. Bước duyệt này là quyết định nội bộ module (đặc tả v2 mục V không đưa vào Approval Workflow) nên giữ trạng thái `PENDING_APPROVAL` riêng của batch, không tạo `approval_requests` ở MOD-01; Notification Center MOD-14 báo Organizer khi batch chờ duyệt |

### BR-GSO-021 — TTL hold ALLOCATION
| Loại | Configurable Policy — `gso.allocation_hold_ttl_seconds` = 900 (đề xuất, quyết định mở OD-GSO-1) |
|---|---|
| Description | Hold `ALLOCATION` hết hạn theo cơ chế expiry của MOD-04; ghế về `AVAILABLE` |

### BR-GSO-022 — Phản hồi của khách
| Loại | Business Rule |
|---|---|
| Description | Accept → MOD-04 tạo order từ hold (`ACCEPTED`); `booking.hold.converted` → `CONVERTED`. Decline → release (`DECLINED`). `booking.hold.expired` → `EXPIRED`. Ghế trả lại **không** được phân bổ lại cho nhóm khác trong cùng batch (vào kho chung, batch sau hoặc chọn thủ công) |
| Reason | Tránh vòng lặp vô hạn và kết quả khó giải thích |

### BR-GSO-023 — DRY_RUN tách biệt
| Loại | Invariant reference — INV-012 |
|---|---|
| Description | Batch `DRY_RUN` lưu ở schema `lab`, DB role của worker dry-run không có quyền ghi schema vận hành; không gọi MOD-04 |

### BR-GSO-024 — Cấu hình bất biến khi OPEN
| Loại | Business Rule (cùng tinh thần SOD-07) |
|---|---|
| Description | PATCH cấu hình chỉ khi `DRAFT`. Khi `OPEN`: chỉ đóng sớm/hủy có lý do + audit |
| Exception | 409 `GSO_CONFIG_LOCKED` |

### BR-GSO-025 — Tất định
| Loại | Technical Constraint |
|---|---|
| Description | Cùng `snapshot_hash` + cấu hình + `seed` → cùng lời giải. Tie-break: (S giảm dần, `priority_rank` tăng, seat id nhỏ nhất). Local search dùng PRNG có seed; giới hạn theo **số vòng lặp** khi so sánh tái lập (dry-run), theo **thời gian** khi live (live chỉ tất định với cùng số vòng đã ghi `iterations` trong run) |

### BR-GSO-026 — Không bypass
| Loại | Invariant reference — INV-001, INV-009 |
|---|---|
| Description | Không có API gán ghế thủ công, sửa `allocation_results`, commit bỏ validator. Admin/SA chỉ đọc (business-invariants §3) |

### BR-GSO-027 — Phạm vi hiển thị
| Loại | Business Rule |
|---|---|
| Description | Customer: chỉ item của mình. Organizer: items của tổ chức, PII che. Operator/Admin/SA: PII che. Analyst: ẩn danh (hash user), không email/phone |

### BR-GSO-028 — Performance tạm dừng/hủy
| Loại | Business Rule |
|---|---|
| Description | `catalog.performance.sales_paused` / `sales_closed` / `cancelled` / `postponed`, hoặc `venue.seat_map_version.change_requested` cho sơ đồ của performance (WF21 — đổi sơ đồ sau khi bán) → batch ∈ {OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL} → `CANCELLED` (`cancel_reason` = `PERFORMANCE_SALES_STOPPED` hoặc `SEAT_MAP_CHANGE_PENDING`), items `CANCELLED`; `COMMITTING` → dừng tạo hold mới; hold đã tạo do MOD-04 xử lý. Khi đóng batch, nếu `seat_map_version_id` của performance khác phiên bản lúc mở → `CANCELLED` (`SEAT_MAP_CHANGED`) |

### BR-GSO-029 — Ghế tiếp cận
| Loại | Configurable Policy — `gso.release_accessible_to_general` = false |
|---|---|
| Description | Ghế accessible chỉ vào ứng viên của nhóm có `accessibilityCount > 0`; khi bật policy, nhóm khác được dùng ghế accessible còn lại sau khi mọi nhóm cần tiếp cận đã được xử lý |

### BR-GSO-030 — Batch LOTTERY (Phase 4, phụ thuộc MOD-16)
| Loại | Business Rule |
|---|---|
| Description | Tạo từ `access.draw.completed`; `priority_rank` = rank bốc thăm, bất biến; `max_priority_inversions` cố định 0; `commit_mode = MANUAL_APPROVAL` |

### BR-GSO-031 — Một batch một performance
| Loại | Invariant reference — INV-014, INV-009 |
|---|---|
| Description | Mọi ghế trong lời giải thuộc `performance_id` của batch; mỗi nhóm thành một hold/đơn của đúng suất đó; tổng ghế gán theo tier ≤ ghế AVAILABLE của tier trong snapshot |

### BR-GSO-032 — Admission token
| Loại | Business Rule |
|---|---|
| Description | Nếu performance có phòng chờ MOD-05 đang hoạt động, API-GSO-001 yêu cầu admission token hợp lệ (xác minh qua service MOD-05) |
| Exception | 403 `GSO_ADMISSION_REQUIRED` |

### BR-GSO-033 — Không di chuyển ghế đã bán hoặc đang giữ hợp lệ (đặc tả v2, 15.C)
| Mục | Nội dung |
|---|---|
| Loại | Invariant reference — INV-001, INV-009, INV-011 |
| Description | Mục tiêu tối ưu không bao giờ được đạt bằng cách di chuyển ghế của người khác. Tập ứng viên của mọi thuật toán GSO (live, dry-run, chạy thử) chỉ gồm ghế `AVAILABLE` trong snapshot. Ghế `SOLD`, `HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD` (đang giữ hợp lệ) và `BLOCKED`, `MAINTENANCE`, `RESERVED` (không bán công khai) **không** là ứng viên và không có move nào giải phóng chúng. Ngoại lệ duy nhất: ghế thuộc hold `ALLOCATION` do **chính item đó** của batch tạo, khi commit gọi lại idempotent (`gso:{batchId}:{itemId}`) — đó không phải di chuyển ghế của người khác. Khi MOD-12 gọi thư viện GSO trong tái phân bổ (WF21, WF22), MOD-12 truyền tập ứng viên = ghế `AVAILABLE` + ghế `RECOVERY_HOLD` của chính phương án đang giải; GSO không tự mở rộng tập này |
| Reason | Ràng buộc đặc tả v2; quyền lợi khách đã mua/đang giữ (INV-011); chống bán trùng (INV-001) |
| Trigger | Chụp snapshot, sinh ứng viên, validator, commit |
| Conditions | Mọi batch type, mọi chiến lược |
| Expected Result | 0 ghế ngoài `AVAILABLE` trong ứng viên/lời giải; 0 hold/đơn hiện có bị thay đổi bởi GSO |
| Exception | Ghế đổi khỏi `AVAILABLE` giữa snapshot và commit (giữ thủ công, chuyển `MAINTENANCE`/`RESERVED`/`RECOVERY_HOLD`) → MOD-04 từ chối cập nhật có điều kiện → item `CONFLICTED` → repair (BR-GSO-019); không ghi đè (EC-GSO-026) |
| Enforcement | (1) Snapshot lọc `status = 'AVAILABLE'`; (2) validator V2 kiểm tra lại; (3) MOD-04 `UPDATE … WHERE status = 'AVAILABLE'`; (4) không tồn tại API/move di dời ghế đã gán |

### BR-GSO-034 — Cân bằng lấp đầy giữa các khu
| Mục | Nội dung |
|---|---|
| Loại | Configurable Policy — trọng số `balance` (mặc định 0), `gso.zone_definition`, `gso.zone_targets` |
| Description | `occ_z` = (ghế không `AVAILABLE` trong sức chứa bán được + ghế được gán) / sức chứa bán được của khu z; sức chứa bán được loại `BLOCKED`, `MAINTENANCE`, `RESERVED`. `f_bal = clamp(1 − 2·Σ_z w_z·\|occ_z − target_z\|, 0, 1)`, `w_z = cap_z/Σcap`, `target_z` = mục tiêu riêng hoặc lấp đầy chung sau gán. Mỗi section thuộc đúng một khu |
| Reason | Đặc tả v2 (15.F8): cân bằng lấp đầy giữa khu vực |
| Exception | Khu sức chứa bán được = 0 → bỏ khỏi tổng (EC-GSO-023); cấu hình sai → 422 `GSO_ZONE_TARGETS_INVALID` |

### BR-GSO-035 — Phân tích chỉ đọc
| Mục | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | API phân tích kho ghế và nhu cầu (API-GSO-021, 022) chỉ đọc, không khóa dòng `performance_seats`, không ghi bảng nào; trả số tổng hợp theo khu/hạng vé/cỡ nhóm, không trả `user_id`, tên, email hay danh sách đơn. Kết quả kèm `asOf` vì kho ghế thay đổi liên tục. Giới hạn `gso.analysis_rate_limit_per_minute` mỗi user |
| Reason | Phân tích không được cản trở bán vé (đọc 50.000 ghế — mục tiêu nghiên cứu) và không lộ PII |
| Exception | Vượt rate limit → 429 |

### BR-GSO-036 — Hồ sơ trọng số
| Mục | Nội dung |
|---|---|
| Loại | Configurable Policy |
| Description | 7 trọng số ≥ 0, tổng = 1 (sai số 1e-6), `revenue` ≤ `gso.max_revenue_weight` (0.5). Tên duy nhất trong (tổ chức, phạm vi, sự kiện). Hồ sơ mẫu chỉ đọc: `BALANCED` {occ .30, sat .25, orph .15, split .10, fair .10, rev .10, bal 0}; `MAX_SERVED` {.50, .15, .15, .05, .10, .05, 0}; `GROUP_FIRST` {.25, .25, .10, .25, .10, .05, 0}; `REVENUE_POLICY` {.25, .20, .10, .10, .10, .25, 0}; `ZONE_BALANCE` {.25, .20, .10, .10, .10, .05, .20}. Batch/dry-run **sao chép** giá trị và `profile_version` vào `config`; batch `OPEN` trở đi không đổi khi hồ sơ đổi |
| Reason | Cấu hình nhất quán, tái lập được; doanh thu không lấn át trải nghiệm |
| Exception | 422 `GSO_WEIGHTS_INVALID`; 409 `GSO_PROFILE_NAME_TAKEN`, `GSO_PROFILE_READ_ONLY`, `GSO_VERSION_CONFLICT` |

### BR-GSO-037 — Chạy thử trước khi áp dụng
| Mục | Nội dung |
|---|---|
| Loại | Invariant reference — INV-012 |
| Description | Dry-run nguồn `LIVE_INVENTORY` chỉ đọc kho ghế, lưu ở schema `lab`, không gọi MOD-04 tạo hold, có `expires_at = created_at + gso.dry_run_ttl_hours`. Áp dụng (API-GSO-026) chỉ khi dry-run `FINALIZED`, chưa hết hạn, chiến lược được chọn thuộc nhóm live (BR-GSO-039); kết quả là batch `BEST_AVAILABLE` `DRAFT` mới với cấu hình của chiến lược — **không** sao chép lời giải hay ghế |
| Reason | "Chạy thử" không được tác động kho ghế thật; lời giải cũ không còn đúng khi kho ghế đổi |
| Exception | 409 `GSO_DRY_RUN_EXPIRED`, `GSO_DRY_RUN_NOT_READY`; 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE` |

### BR-GSO-038 — Đánh giá kết quả
| Mục | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Baseline của đánh giá là run `GREEDY` của chính batch (cùng snapshot, cùng ứng viên). Uplift = chỉ số run được chọn − chỉ số baseline. Phần thực tế (chấp nhận, chuyển đổi, doanh thu thực) chỉ tính khi batch `FINALIZED`; `allocation_batches.evaluation` ghi một lần tại `FINALIZED` và không sửa |
| Reason | So sánh công bằng (cùng đầu vào); số liệu đánh giá không bị chỉnh sau khi chốt |
| Exception | 409 `GSO_EVALUATION_NOT_READY` khi chưa `SOLVED` |

### BR-GSO-039 — Chiến lược live và chỉ-offline
| Mục | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | Batch thật chỉ dùng `GREEDY`, `LOCAL_SEARCH`, `LARGEST_FIRST_GREEDY` (TypeScript, có deadline). `DP_SEGMENT_MATCHING`, `MCMF_ZONE_BALANCE`, `ILP_CPSAT`, `CP_SAT_INTERVAL`, `PARETO_EPSILON` chỉ chạy trong dry-run/chạy thử cho đến khi PoC-05 có số đo và ADR chấp nhận. `LARGEST_FIRST_GREEDY` không theo thứ tự ưu tiên nên vẫn phải qua validator công bằng (BR-GSO-014); run vi phạm bị loại |
| Reason | Rủi ro R05 (quá thời gian); runner Python không nằm trên đường bán thật (OD-GSO-4) |
| Exception | 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE` khi cấu hình batch hoặc áp dụng chạy thử với chiến lược chỉ-offline |

## 3. Danh mục Configurable Policy của module

| Key | Mặc định | Phạm vi | Giới hạn |
|---|---|---|---|
| `gso.batch_window_seconds` | 60 | Batch | 10..600 |
| `gso.batch_max_requests` | 2.000 | Batch | 1..`max_batch_requests` |
| `gso.auto_rollover` | true | Batch | boolean |
| `gso.max_items_per_user_per_batch` | 1 | Platform | cố định 1 ở Phase 3 |
| `gso.candidates_per_group` (M) | 20 | Batch | 1..`max_candidates_per_group` |
| `gso.solver_timeout_ms` | 5.000 | Batch | 500..`max_timeout_ms` |
| `gso.objective_mode` | `WEIGHTED_SUM` | Batch | enum |
| `gso.objective_weights` | xem BR-GSO-011 (7 trọng số) | Batch / hồ sơ | λ ≥ 0, Σ = 1, `revenue` ≤ `gso.max_revenue_weight` |
| `gso.max_revenue_weight` | 0.5 | Platform | 0..1 |
| `gso.zone_definition` | `SECTION` | Batch / hồ sơ | `SECTION` hoặc danh sách nhóm section |
| `gso.zone_targets` | null (mục tiêu = lấp đầy chung) | Batch / hồ sơ | mỗi giá trị 0..1 |
| `gso.dry_run_ttl_hours` | 24 | Platform | 1..168 |
| `gso.analysis_rate_limit_per_minute` | 30 | Platform (mỗi user) | 1..300 |
| `gso.max_split_parts` | 2 | Batch | 1..3 |
| `gso.max_orphans_created_per_group` | null | Batch | null hoặc 0..6 |
| `gso.max_priority_inversions` | 0 | Batch | 0..50 (LOTTERY: 0) |
| `gso.min_group_satisfaction` | 0.5 | Batch | 0..1 |
| `gso.satisfaction_threshold` (θ, chỉ để đo) | 0.8 | Batch | 0..1 |
| `gso.commit_mode` | `AUTO` | Batch | enum |
| `gso.approval_timeout_seconds` | 600 | Batch | 60..3.600 |
| `gso.allocation_hold_ttl_seconds` | 900 | Event | 300..3.600 |
| `gso.max_repair_rounds` | 2 | Platform | 0..3 |
| `gso.release_accessible_to_general` | false | Event | boolean |
