# Business Rules — MOD-16 Fair Access Engine (FAE)

> Phân loại theo [business-invariants.md](../../03-business-analysis/business-invariants.md) §1: **Business Rule**, **Invariant ref** (cụ thể hóa một INV), **Technical Constraint**, **Configurable Policy**.
> Không role nào (kể cả ROLE-09 Admin, ROLE-10 Super Admin) vượt Invariant ref hoặc BR-FAE-003/005.

## 1. Tóm tắt

| BR | Tên | Loại | Features | Test cases |
|---|---|---|---|---|
| BR-FAE-001 | FAE quyết định thứ tự, WRM thực thi admission | Technical Constraint | FEAT-FAE-001, 005, 008 | TC-FAE-001, TC-FAE-024 |
| BR-FAE-002 | Một policy hiệu lực mỗi `sales_phase` | Business Rule | FEAT-FAE-007, 008 | TC-FAE-046 |
| BR-FAE-003 | Không đổi policy khi đợt bán đang diễn ra (SOD-07) | Business Rule | FEAT-FAE-008 | TC-FAE-022, TC-FAE-023 |
| BR-FAE-004 | Ngẫu nhiên commit-reveal | Business Rule | FEAT-FAE-002, 004 | TC-FAE-007 |
| BR-FAE-005 | Kết quả bất biến sau công bố | Business Rule | FEAT-FAE-002, 011 | TC-FAE-009, TC-FAE-045 |
| BR-FAE-006 | Một entry/draw/người; giới hạn số lần trúng/sự kiện | Configurable Policy | FEAT-FAE-002 | TC-FAE-004, TC-FAE-044, TC-FAE-048 |
| BR-FAE-007 | Loại entry chỉ trước khi bốc thăm | Business Rule | FEAT-FAE-002, 011 | TC-FAE-034, TC-FAE-043 |
| BR-FAE-008 | Trọng số giới hạn và công khai | Configurable Policy | FEAT-FAE-003 | TC-FAE-010, TC-FAE-011 |
| BR-FAE-009 | Cửa sổ thời gian ngẫu nhiên hóa | Configurable Policy | FEAT-FAE-004 | TC-FAE-012, TC-FAE-013 |
| BR-FAE-010 | Lớp ưu tiên chống đói | Configurable Policy | FEAT-FAE-005 | TC-FAE-014, TC-FAE-015 |
| BR-FAE-011 | Σ quota ≤ sức chứa tier | Invariant ref (INV-009) | FEAT-FAE-006 | TC-FAE-016, TC-FAE-017, TC-FAE-019 |
| BR-FAE-012 | Hybrid tối đa 3 stage | Technical Constraint | FEAT-FAE-007 | TC-FAE-020, TC-FAE-021 |
| BR-FAE-013 | Hạn nhận quyền của người trúng, đôn danh sách chờ | Configurable Policy | FEAT-FAE-002 | TC-FAE-042 |
| BR-FAE-014 | Số vé yêu cầu ≤ `order.max_tickets` | Configurable Policy | FEAT-FAE-002, 006 | TC-FAE-006 |
| BR-FAE-015 | Mô phỏng chỉ ghi schema `sim` | Invariant ref (INV-012) | FEAT-FAE-009 | TC-FAE-028 |
| BR-FAE-016 | Weighted/Hybrid cần mô phỏng gần đây trước khi kích hoạt | Business Rule | FEAT-FAE-003, 007, 008, 009 | TC-FAE-027 |
| BR-FAE-017 | Báo cáo công bằng tổng hợp, ẩn cohort nhỏ | Configurable Policy | FEAT-FAE-009, 010 | TC-FAE-031, TC-FAE-032 |
| BR-FAE-018 | Audit mọi hành động FAE | Invariant ref (INV-013) | FEAT-FAE-008, 011 | TC-FAE-033 |
| BR-FAE-019 | Tạm dừng khẩn cấp có lý do, không sửa nội dung | Business Rule | FEAT-FAE-008 | TC-FAE-024, TC-FAE-025, TC-FAE-026 |
| BR-FAE-020 | Rate limit đăng ký lottery | Technical Constraint | FEAT-FAE-002 | TC-FAE-047 |
| BR-FAE-021 | Kết quả tất định, tái lập được | Technical Constraint | FEAT-FAE-001, 002, 003, 004, 011 | TC-FAE-008, TC-FAE-029, TC-FAE-037 |
| BR-FAE-022 | Công khai kết quả không lộ PII | Business Rule | FEAT-FAE-002, 011 | TC-FAE-035, TC-FAE-036 |
| BR-FAE-023 | Giới hạn vé tích lũy theo tài khoản, sự kiện và số đơn | Configurable Policy | FEAT-FAE-012 | TC-FAE-050, TC-FAE-051, TC-FAE-053, TC-FAE-054, TC-FAE-055 |
| BR-FAE-024 | Bộ đếm hạn mức cập nhật trong transaction hold | Invariant ref (INV-001, INV-009) | FEAT-FAE-012, 013 | TC-FAE-052, TC-FAE-084 |
| BR-FAE-025 | Giới hạn số hold đồng thời và số lần giữ ghế | Configurable Policy | FEAT-FAE-013 | TC-FAE-056, TC-FAE-057 |
| BR-FAE-026 | Giới hạn phiên mua đồng thời | Configurable Policy | FEAT-FAE-013 | TC-FAE-058 |
| BR-FAE-027 | Khóa cấu hình giới hạn khi sự kiện đã mở bán | Business Rule | FEAT-FAE-012, 013 | TC-FAE-051 |
| BR-FAE-028 | Quyền mua theo cohort: nguồn xác minh, gắn tài khoản, không chuyển nhượng | Business Rule | FEAT-FAE-006, 014 | TC-FAE-059, TC-FAE-060, TC-FAE-061 |
| BR-FAE-029 | Phát hiện dựa trên tín hiệu có bằng chứng, bộ luật có phiên bản | Business Rule | FEAT-FAE-015 | TC-FAE-062, TC-FAE-063, TC-FAE-064, TC-FAE-065, TC-FAE-066 |
| BR-FAE-030 | Điểm rủi ro tất định, có ngưỡng, giải thích được | Technical Constraint | FEAT-FAE-016 | TC-FAE-067, TC-FAE-068, TC-FAE-069 |
| BR-FAE-031 | Hành động tự động bị giới hạn theo mức | Business Rule | FEAT-FAE-016, 017 | TC-FAE-068, TC-FAE-071 |
| BR-FAE-032 | Hạn chế có thời hạn, phạm vi; không ảnh hưởng vé đã phát hành | Invariant ref (INV-007, INV-011) | FEAT-FAE-017 | TC-FAE-070, TC-FAE-071, TC-FAE-072 |
| BR-FAE-033 | Khiếu nại: thời hạn, một khiếu nại mở, SLA, một lần xem xét lại | Configurable Policy | FEAT-FAE-018 | TC-FAE-073 |
| BR-FAE-034 | Tách người xét khiếu nại khỏi người ra quyết định | Business Rule (SoD) | FEAT-FAE-018 | TC-FAE-074, TC-FAE-075 |
| BR-FAE-035 | Một vị trí mỗi cụm danh tính mỗi đợt bán | Business Rule | FEAT-FAE-019 | TC-FAE-076 |
| BR-FAE-036 | Quyền truy cập gắn chủ sở hữu, không tái sử dụng | Business Rule | FEAT-FAE-019 | TC-FAE-077 |
| BR-FAE-037 | Công khai quy tắc trước giờ mở bán, có phiên bản | Business Rule | FEAT-FAE-008 | TC-FAE-082 |
| BR-FAE-038 | Pre-queue: bốc thăm thứ tự người vào trước giờ mở bán | Configurable Policy | FEAT-FAE-004 | TC-FAE-081 |
| BR-FAE-039 | Định nghĩa chỉ số công bằng mở rộng và điều kiện so sánh | Business Rule | FEAT-FAE-010, 020 | TC-FAE-078, TC-FAE-079, TC-FAE-080 |
| BR-FAE-040 | Quyền riêng tư và lưu giữ dữ liệu rủi ro | Business Rule | FEAT-FAE-015, 016, 010 | TC-FAE-083, TC-FAE-086 |

## 2. Chi tiết

### BR-FAE-001 — FAE quyết định thứ tự, WRM thực thi admission
- **Loại:** Technical Constraint (ranh giới bounded context).
- **Mô tả:** FAE chỉ trả `orderingKey`, `class`, tư cách và kế hoạch lô; không ghi `queue_entries`, `admission_tokens`. WRM không tự áp chiến lược khác khi có policy FAE.
- **Lý do:** Một nơi sở hữu một trách nhiệm; tránh hai module cùng ghi trạng thái hàng đợi.
- **Trigger:** WRM gọi API-FAE-020/021/022.
- **Kết quả mong đợi:** WRM admit đúng thứ tự FAE; khi FAE lỗi, WRM fallback FIFO và gắn cờ `fallback=true` trong audit.
- **Ngoại lệ:** Không.
- **Enforcement:** Domain (service interface), DB role của FAE không có quyền ghi bảng WRM.

### BR-FAE-002 — Một policy hiệu lực mỗi `sales_phase`
- **Loại:** Business Rule. **Trigger:** kích hoạt policy.
- **Điều kiện:** Đã có policy `SCHEDULED`/`ACTIVE`/`PAUSED` cho cùng `sales_phase_id`.
- **Kết quả:** Từ chối `FAE_POLICY_CONFLICT` (409). Hybrid được coi là **một** policy.
- **Enforcement:** DB partial unique index `access_policies(sales_phase_id) WHERE status IN ('SCHEDULED','ACTIVE','PAUSED')`.

### BR-FAE-003 — Không đổi policy khi đợt bán đang diễn ra (SOD-07)
- **Loại:** Business Rule (cụ thể hóa SOD-07). **Lý do:** công bằng với người mua đã tham gia theo luật cũ.
- **Trigger:** PATCH/kích hoạt/hủy kích hoạt policy.
- **Điều kiện:** `status ∈ {SCHEDULED (đã qua giờ mở bán), ACTIVE, PAUSED, CLOSED}`.
- **Kết quả:** `FAE_POLICY_LOCKED` (409) với **mọi role**. Ngoại lệ duy nhất: BR-FAE-019.
- **Enforcement:** Domain state guard + DB trigger chặn UPDATE cột `config`, `strategy`, `quota_buckets.capacity` khi policy không phải `DRAFT`.

### BR-FAE-004 — Ngẫu nhiên commit-reveal
- **Loại:** Business Rule.
- **Mô tả:** Seed 256-bit sinh bằng CSPRNG khi kích hoạt; công bố `seedCommitment = SHA-256(seed ‖ drawId ‖ algorithmVersion)` **trước** khi mở đăng ký (Lottery) hoặc trước `T0` (Time Window). Seed bí mật (mã hóa at-rest) đến khi công bố kết quả/đóng cửa sổ, sau đó reveal.
- **Trigger:** kích hoạt, công bố.
- **Kết quả:** Bất kỳ ai kiểm tra `SHA-256(revealedSeed ‖ drawId ‖ algorithmVersion) = seedCommitment`.
- **Ngoại lệ:** Hủy kích hoạt trước giờ mở bán → commitment đánh dấu `REVOKED` công khai, sinh seed mới (không im lặng thay seed).
- **Enforcement:** Domain; cột `seed_commitment` không cho UPDATE sau khi set.

### BR-FAE-005 — Kết quả bất biến sau công bố
- **Loại:** Business Rule (role-overview §5: Admin/Super Admin không đổi kết quả lottery/hàng đợi đã công bố).
- **Trigger:** mọi UPDATE `draw_entries.outcome/rank/weight`, `lottery_draws.result_hash/revealed_seed` khi draw `PUBLISHED`/`COMPLETED`.
- **Kết quả:** Từ chối `FAE_RESULT_IMMUTABLE`. Chỉ cho phép chuyển trạng thái nhận quyền (`WON→CLAIMED|FORFEITED`, `WAITLISTED→WON` theo đúng `rank`) — không đổi `rank`.
- **Ngoại lệ:** Gian lận phát hiện sau công bố xử lý ở cấp **vé** (MOD-09) — không bốc lại.
- **Enforcement:** DB trigger + không có API sửa.

### BR-FAE-006 — Một entry/draw/người; giới hạn trúng/sự kiện
- **Loại:** Configurable Policy (`fae.max_wins_per_event`, mặc định 1).
- **Mô tả:** Mỗi `user_id` tối đa một entry (không tính `WITHDRAWN`) mỗi draw; người đã trúng (`WON`/`CLAIMED`) ở draw khác cùng event đạt giới hạn thì không được đăng ký draw mới.
- **Kết quả:** `FAE_DUPLICATE_ENTRY` / `FAE_WIN_LIMIT_REACHED` (409).
- **Enforcement:** DB unique `draw_entries(draw_id, user_id) WHERE status <> 'WITHDRAWN'`; domain check giới hạn trúng.

### BR-FAE-007 — Loại entry chỉ trước khi bốc thăm
- **Loại:** Business Rule. **Trigger:** API-FAE-016 hoặc event `identity.user.locked`.
- **Điều kiện:** Draw `REGISTRATION_OPEN` hoặc `REGISTRATION_CLOSED`. Loại sau khi đóng đăng ký phải tính lại và công bố lại `entriesHash` **trước** thực thi (phiên bản `entriesHashVersion` tăng, lịch sử công khai).
- **Kết quả:** Entry `EXCLUDED`, có `reason`, `evidenceRef`, thông báo cho người dùng kèm kênh khiếu nại.
- **Ngoại lệ:** Sau `DRAWN` → `FAE_DRAW_ALREADY_EXECUTED`.
- **Enforcement:** Domain state guard.

### BR-FAE-008 — Trọng số giới hạn và công khai
- **Loại:** Configurable Policy (`fae.lottery.max_weight`, mặc định 3; Super Admin đặt trần nền tảng qua PERM-FAE-017).
- **Mô tả:** `weight ∈ [1, max_weight]`; mọi nguồn trọng số hiển thị công khai trên SCR-FAE-003 trước khi mở đăng ký; trọng số tính từ dữ liệu tại thời điểm đóng đăng ký và đóng băng vào `entriesHash`.
- **Enforcement:** Zod schema (API) + domain.

### BR-FAE-009 — Cửa sổ thời gian ngẫu nhiên hóa
- **Loại:** Configurable Policy (`fae.time_window_seconds`, mặc định 900, khoảng 60–3600).
- **Mô tả:** Entry có `joinedAt ∈ [T0, T0+W)` (thời gian DB) nhận key `HMAC-SHA256(windowSeed, userId)`; `joinedAt ≥ T0+W` xếp sau, theo FIFO. Key gắn `userId` nên vào lại không đổi thứ hạng.
- **Enforcement:** Domain (hàm thuần).

### BR-FAE-010 — Lớp ưu tiên chống đói
- **Loại:** Configurable Policy (`fae.priority_min_general_share`, mặc định 0,2).
- **Mô tả:** Mỗi lô admission, lớp `GENERAL` nhận ≥ 20% số lượt khi còn backlog; tối đa 4 lớp; tư cách lớp chỉ từ cờ **đã xác minh** trong ACC.
- **Enforcement:** Domain (API-FAE-022).

### BR-FAE-011 — Σ quota ≤ sức chứa tier
- **Loại:** Invariant ref **INV-009** (không bán vượt sức chứa).
- **Mô tả:** Σ `quota_buckets.capacity` của một tier ≤ sức chứa tier; `used ≤ capacity` mọi thời điểm.
- **Trigger:** kích hoạt policy; `reserveQuota`.
- **Kết quả:** `FAE_QUOTA_CAPACITY_EXCEEDED` (cấu hình) / `FAE_QUOTA_EXCEEDED` (reserve).
- **Enforcement:** DB `CHECK (used >= 0 AND used <= capacity)` + UPDATE có điều kiện `WHERE used + :q <= capacity`.

### BR-FAE-012 — Hybrid tối đa 3 stage
- **Loại:** Technical Constraint (`fae.hybrid_max_stages = 3`). Không lồng Hybrid trong Hybrid; mỗi stage trừ stage cuối phải có `endCondition`.
- **Kết quả:** `FAE_STAGE_LIMIT_EXCEEDED` (422).

### BR-FAE-013 — Hạn nhận quyền của người trúng, đôn danh sách chờ
- **Loại:** Configurable Policy (`fae.winner_claim_window_seconds`, mặc định 3600).
- **Mô tả:** Người `WON` có `claimDeadline`; `booking.order.paid` của user cho performance trong hạn → `CLAIMED`; quá hạn → `FORFEITED` và entry `WAITLISTED` có `rank` nhỏ nhất được đôn thành `WON` với `claimDeadline` mới. Thứ tự đôn = `rank` đã công bố (không bốc lại).
- **Enforcement:** Job định kỳ (MOD-14) + domain.

### BR-FAE-014 — Số vé yêu cầu ≤ `order.max_tickets`
- **Loại:** Configurable Policy (đọc `order.max_tickets` = 6 từ event policy MOD-02).
- **Mô tả:** `requestedQuantity ∈ [1, order.max_tickets]`; quota `reserveQuota.quantity` cũng ≤ giới hạn này.

### BR-FAE-015 — Mô phỏng chỉ ghi schema `sim`
- **Loại:** Invariant ref **INV-012**. Run mô phỏng không ghi `access_policies`, `lottery_draws`, `draw_entries`, `quota_buckets` vận hành.
- **Enforcement:** DB role của simulation worker chỉ có quyền ghi schema `sim` (ADR-010 đề xuất).

### BR-FAE-016 — Weighted/Hybrid cần mô phỏng gần đây
- **Loại:** Business Rule (`fae.simulation_freshness_days`, mặc định 7).
- **Mô tả:** Kích hoạt policy `WEIGHTED_LOTTERY` hoặc `HYBRID` yêu cầu một run `COMPLETED` cho đúng `policyVersion` trong 7 ngày. Lottery/Time Window/FIFO/Priority: khuyến nghị, không bắt buộc.
- **Kết quả:** `FAE_SIMULATION_REQUIRED` (409).

### BR-FAE-017 — Báo cáo công bằng tổng hợp, ẩn cohort nhỏ
- **Loại:** Configurable Policy (`fae.fairness_min_cohort_size`, mặc định 20).
- **Mô tả:** Cohort có < 20 người tham gia hiển thị "< 20"; không trả `userId`, email, điện thoại.

### BR-FAE-018 — Audit mọi hành động FAE
- **Loại:** Invariant ref **INV-013** (`audit_logs` append-only).
- **Mô tả:** Ghi audit: tạo/sửa/kích hoạt/hủy kích hoạt/tạm dừng/tiếp tục policy, đóng đăng ký, thực thi, công bố, loại entry, đọc audit trail, thay đổi template nền tảng.

### BR-FAE-019 — Tạm dừng khẩn cấp
- **Loại:** Business Rule (ngoại lệ SOD-07).
- **Mô tả:** Chỉ Operator (hoặc Super Admin break-glass) tạm dừng `ACTIVE→PAUSED` với `reason` (≥ 20 ký tự) và `incidentRef` tùy chọn; WRM ngừng admit trong ≤ 1 chu kỳ admission; Organizer nhận thông báo ngay. Tiếp tục `PAUSED→ACTIVE` không thay nội dung policy, thứ tự cũ được giữ.
- **Kết quả lỗi:** `FAE_REASON_REQUIRED` (422).

### BR-FAE-020 — Rate limit đăng ký
- **Loại:** Technical Constraint: 5 request/phút/user, 30 request/phút/IP cho API-FAE-009/011.
- **Kết quả:** 429 `FAE_RATE_LIMITED` + `Retry-After`.

### BR-FAE-021 — Tất định, tái lập được
- **Loại:** Technical Constraint.
- **Mô tả:** Cùng `revealedSeed` + cùng tập entry (sắp theo `entryId`, đã chốt bởi `entriesHash`) + cùng `algorithmVersion` ⇒ cùng `resultHash`. Không dùng `Math.random`, thời gian hệ thống hay thứ tự trả về của DB trong thuật toán.

### BR-FAE-022 — Công khai không lộ PII
- **Loại:** Business Rule.
- **Mô tả:** Gói kiểm chứng dùng `pseudonym = HMAC(drawSalt, userId)` (drawSalt reveal cùng seed); mỗi customer xem được pseudonym của chính mình để tự đối chiếu.


### BR-FAE-023 — Giới hạn vé tích lũy theo tài khoản, sự kiện và số đơn
- **Loại:** Configurable Policy (`purchase_limit_policies`; mặc định nền tảng `fae.default_max_tickets_per_event` = 6, `fae.default_max_orders_per_event` = 2 — giá trị cấu hình, không phải số đo).
- **Mô tả:** Với mỗi tài khoản: Σ vé đang tính (ghế `HELD`/`PAYMENT_PENDING` thuộc hold khách hàng + ghế `SOLD` của đơn `PAID`) theo suất diễn ≤ `maxTicketsPerAccountPerPerformance`; theo sự kiện ≤ `maxTicketsPerAccountPerEvent`; số đơn `PAID` + hold/đơn đang hiệu lực (mỗi hold khách hàng thành tối đa một đơn) ≤ `maxOrdersPerAccountPerEvent`. Cohort override chỉ được **nới** trong giới hạn `fae.max_override_tickets_per_event` (do Super Admin đặt).
- **Lý do:** Chặn gom vé bằng nhiều đơn nhỏ (đặc tả v2 §16.1).
- **Trigger:** API-FAE-027 trong transaction tạo hold; `booking.order.paid`, `booking.order.cancelled`, `payment.refund.succeeded`.
- **Kết quả mong đợi:** Vượt → `FAE_PURCHASE_LIMIT_EXCEEDED` / `FAE_ORDER_COUNT_LIMIT_EXCEEDED` (409), MOD-04 rollback hold.
- **Ngoại lệ:** Vé nhận qua chuyển nhượng/tặng/chợ bán lại không đi qua hold MOD-04 nên không trừ hạn mức (EC-FAE-018); hoàn vé chỉ trả hạn mức khi `refundRestoresAllowance=true` (EC-FAE-017). Hold `ALLOCATION`/`RECOVERY` không tính.
- **Enforcement:** DB (UPDATE có điều kiện trên `purchase_allowance_usages`) + Domain.
- **Features / Tests:** FEAT-FAE-012 / TC-FAE-050, 051, 053, 054, 055.

### BR-FAE-024 — Bộ đếm hạn mức cập nhật trong transaction hold
- **Loại:** Invariant ref **INV-001**, **INV-009** (bộ đếm không được lệch khỏi trạng thái hold).
- **Mô tả:** `reservePurchaseAllowance`/`releasePurchaseAllowance` chạy **trong transaction `tx` của MOD-04** tạo/chuyển trạng thái hold (cùng cơ chế API-FAE-023 quota). Mỗi chuyển trạng thái hold xảy ra đúng một lần nên bộ đếm không bị trừ/cộng hai lần. `CHECK (tickets_used >= 0 AND active_holds >= 0)`.
- **Trigger:** Tạo hold, hold `RELEASED`/`EXPIRED`/`CONVERTED`.
- **Kết quả:** Hai hold song song của cùng tài khoản không thể cùng vượt hạn mức (EC-FAE-016). Job đối soát 5 phút so với dữ liệu hold của MOD-04 (đọc qua service interface).
- **Enforcement:** DB + Technical Constraint (không gọi qua event bất đồng bộ).

### BR-FAE-025 — Giới hạn số hold đồng thời và số lần giữ ghế
- **Loại:** Configurable Policy (`maxActiveHoldsPerAccount` mặc định 1; `maxHoldAttemptsPerWindow` mặc định 10, `holdAttemptWindowMinutes` 30).
- **Mô tả:** Một tài khoản không có quá N hold khách hàng đang hiệu lực trong sự kiện; số lần tạo hold trong cửa sổ trượt bị giới hạn. Lần vượt ghi tín hiệu `HOLD_ATTEMPT_LIMIT_HIT` (D2).
- **Kết quả:** `FAE_ACTIVE_HOLD_LIMIT` (409) / `FAE_HOLD_ATTEMPT_LIMIT` (429 + `Retry-After` = thời điểm lần thử cũ nhất rời cửa sổ).
- **Enforcement:** DB (bộ đếm) + Domain.

### BR-FAE-026 — Giới hạn phiên mua đồng thời
- **Loại:** Configurable Policy (`maxConcurrentPurchaseSessions` mặc định 1).
- **Mô tả:** Trước khi MOD-05 cấp quyền truy cập trang đặt vé, FAE so số quyền còn hiệu lực của tài khoản trong sự kiện (MOD-05 tự đếm, truyền vào) với giới hạn. Một quyền dùng tiếp trên thiết bị khác của chính chủ không phải phiên mới.
- **Kết quả:** `FAE_SESSION_LIMIT_EXCEEDED` (409); MOD-05 giữ khách ở trạng thái chờ đến khi phiên cũ kết thúc.
- **Enforcement:** Domain (API-FAE-028); fallback khi FAE không phản hồi: MOD-05 áp mặc định 1 (EC-FAE-026).

### BR-FAE-027 — Khóa cấu hình giới hạn khi sự kiện đã mở bán
- **Loại:** Business Rule (cụ thể hóa SOD-07).
- **Mô tả:** `purchase_limit_policies` sửa được ở `DRAFT`/`PUBLISHED` khi chưa có `sales_phase` nào của sự kiện mở bán; mỗi lần sửa ở `PUBLISHED` tăng `version` và công bố lại (BR-FAE-037). Khi `catalog.sales_phase.opened` đầu tiên của sự kiện → `LOCKED`; không role nào sửa (kể cả Admin/Super Admin).
- **Kết quả:** `FAE_LIMITS_LOCKED` (409).
- **Enforcement:** Domain state guard + DB trigger chặn UPDATE cột giới hạn khi `status = 'LOCKED'`.

### BR-FAE-028 — Quyền mua theo cohort
- **Loại:** Business Rule.
- **Mô tả:** Cohort của người mua chỉ đến từ `purchase_entitlements` `ACTIVE` (hoặc quy tắc hạng hội viên đánh giá từ MOD-01 tại thời điểm kiểm tra) — không bao giờ từ khai báo của khách. Quyền gắn `user_id`, không chuyển nhượng; vé mua bằng quyền vẫn có thể chuyển nhượng theo quy tắc MOD-09 nhưng quyền không đi kèm. `tickets_used ≤ max_tickets`. Thu hồi chỉ ảnh hưởng hold mới; hold đã tạo vẫn hoàn tất.
- **Kết quả:** Không có quyền vào đợt giới hạn → `FAE_ENTITLEMENT_REQUIRED` (403).
- **Enforcement:** DB unique `(sales_phase_id, user_id, cohort) WHERE status <> 'REVOKED'` + Domain.

### BR-FAE-029 — Phát hiện dựa trên tín hiệu có bằng chứng, bộ luật có phiên bản
- **Loại:** Business Rule.
- **Mô tả:** Mỗi `risk_signals` phải có `detector`, `ruleSetVersion`, `evidence` (tham chiếu tới event/hold/order/queue entry cụ thể). Một tín hiệu từ địa chỉ IP **một mình** không bao giờ đủ tạo signal (EC-FAE-019). `risk_rule_sets` chỉ có một phiên bản `ACTIVE`; đổi phiên bản không chấm lại hồi tố các quyết định đã áp. `risk_signals` append-only.
- **Enforcement:** Domain + DB role chỉ INSERT/SELECT trên `risk_signals`.

### BR-FAE-030 — Điểm rủi ro tất định, có ngưỡng, giải thích được
- **Loại:** Technical Constraint.
- **Mô tả:** Cùng tập tín hiệu + cùng phiên bản bộ luật + cùng thời điểm tính ⇒ cùng điểm. Điểm luôn kèm ≥ 1 lý do (detector, đóng góp). Ngưỡng `LOW < MEDIUM < HIGH < CRITICAL` tăng dần. `access.risk.flagged` phát **một lần** khi assessment chuyển từ không tồn tại/`CLOSED` sang mức ≥ `MEDIUM`.
- **Enforcement:** Hàm thuần (A9) + unique partial `risk_assessments(user_id, event_id) WHERE status IN ('OPEN','UNDER_REVIEW','ACTIONED')`.

### BR-FAE-031 — Hành động tự động bị giới hạn theo mức
- **Loại:** Business Rule.
- **Mô tả:** Tự động chỉ được: `MEDIUM` → `VERIFICATION_REQUIRED`; `HIGH`/`CRITICAL` → `HOLD_BLOCKED` phạm vi `EVENT` tối đa `fae.auto_restriction_max_hours` (24) + đưa vào hàng xét duyệt. Hạn chế `QUEUE_BLOCKED`, `LIMIT_REDUCED`, phạm vi `PLATFORM` hoặc > 24 giờ chỉ do Operator quyết định có lý do. Không hành động tự động nào khóa tài khoản, hủy đơn, thu hồi vé.
- **Enforcement:** Domain.

### BR-FAE-032 — Hạn chế có thời hạn, phạm vi; không ảnh hưởng vé đã phát hành
- **Loại:** Invariant ref **INV-007**, **INV-011** (không tước quyền sở hữu/đổi ghế vé đã xác nhận).
- **Mô tả:** Mọi `access_restrictions` có `expires_at` ≤ `created_at` + `fae.max_restriction_days` (30 ngày). Hạn chế chỉ chặn hành động **mới** (vào hàng, đăng ký bốc thăm, tạo hold, mở phiên); vé đã phát hành, đơn `PAID`, hold đang thanh toán không bị hủy bởi FAE (EC-FAE-025). Thu hồi vé do gian lận đi qua quy trình MOD-09 riêng, có audit.
- **Kết quả:** Vượt thời hạn tối đa → `FAE_RESTRICTION_DURATION_EXCEEDED` (422).
- **Enforcement:** Domain + DB `CHECK (expires_at <= created_at + interval '30 days')`.

### BR-FAE-033 — Khiếu nại: thời hạn, một khiếu nại mở, SLA, một lần xem xét lại
- **Loại:** Configurable Policy (`fae.appeal_window_days` 7, `fae.appeal_sla_hours` 48).
- **Mô tả:** Khiếu nại trong 7 ngày kể từ quyết định; tối đa một khiếu nại mở mỗi (`subject_type`, `subject_id`); quá SLA → cảnh báo Operator trực (MOD-14), **không** tự chấp nhận. Sau `REJECTED`, khách được yêu cầu xem xét lại một lần trong 7 ngày; kết quả Admin là cuối cùng.
- **Kết quả:** `FAE_APPEAL_WINDOW_CLOSED`, `FAE_APPEAL_ALREADY_OPEN` (409), `FAE_APPEAL_NOT_ESCALATABLE` (409).
- **Enforcement:** Domain + DB unique partial `access_appeals(subject_type, subject_id) WHERE status IN ('SUBMITTED','UNDER_REVIEW','ESCALATED')`.

### BR-FAE-034 — Tách người xét khiếu nại khỏi người ra quyết định
- **Loại:** Business Rule (Separation of Duties, cùng tinh thần role-overview SoD).
- **Mô tả:** Người xét lần 1 ≠ người ra quyết định gốc (`decided_by` của hạn chế/loại entry); người xét lại (Admin) ≠ người xét lần 1. Quyết định tự động (System) thì Operator bất kỳ được xét.
- **Kết quả:** `FAE_REVIEWER_CONFLICT` (403).
- **Enforcement:** Domain.

### BR-FAE-035 — Một vị trí mỗi cụm danh tính mỗi đợt bán
- **Loại:** Business Rule.
- **Mô tả:** Mỗi (`sales_phase_id`, `cluster_key`) có tối đa một `access_positions` `ACTIVE`; vị trí sau trong cùng cụm xử lý theo `clusterPolicy` (`DEMOTE` → key tiền tố `9:` xếp sau mọi vị trí hợp lệ; `REJECT` → `FAE_DUPLICATE_POSITION`; `FLAG_ONLY` → chỉ ghi tín hiệu). `cluster_key` là HMAC với khóa bí mật của hệ thống, không lưu số điện thoại/thiết bị dạng rõ.
- **Enforcement:** DB unique partial + Domain.

### BR-FAE-036 — Quyền truy cập gắn chủ sở hữu, không tái sử dụng
- **Loại:** Business Rule.
- **Mô tả:** Khi giữ ghế, `queueEntryId` của quyền phải thuộc vị trí của chính `userId`; quyền trúng bốc thăm sau `CLAIMED` không mở chuỗi mua mới; một quyền dùng từ > `fae.max_devices_per_grant` (3) thiết bị khác nhau ghi tín hiệu `ACCESS_SHARING`. Kiểm tra chữ ký/hạn token vẫn thuộc MOD-05 (BR-WRM-006).
- **Kết quả:** `FAE_ACCESS_REUSE_DETECTED` (403) + tín hiệu D3.
- **Enforcement:** Domain (API-FAE-027).

### BR-FAE-037 — Công khai quy tắc trước giờ mở bán, có phiên bản
- **Loại:** Business Rule.
- **Mô tả:** Trang quy tắc (API-FAE-047) phải có nội dung phiên bản ≥ 1 **trước** `fae.rules_publish_lead_hours` (24 giờ) so với đợt mở bán sớm nhất; kích hoạt access policy hoặc công bố giới hạn sau mốc này cho đợt sắp mở → `FAE_RULES_LEAD_TIME_VIOLATED` (409), trừ khi Organizer dời giờ mở bán ở MOD-02. Mỗi thay đổi trước giờ mở bán tăng `rulesVersion`, lưu lịch sử công khai và phát `access.rules.published` (MOD-14 thông báo người đã đăng ký bốc thăm/theo dõi sự kiện).
- **Enforcement:** Domain.

### BR-FAE-038 — Pre-queue: bốc thăm thứ tự người vào trước giờ mở bán
- **Loại:** Configurable Policy.
- **Mô tả:** Với `preQueueOpensAt`, mọi entry có `joinedAt ∈ [preQueueOpensAt, T0 + W)` nhận key `HMAC(windowSeed, userId)` (cùng BR-FAE-009, nhưng cửa sổ bắt đầu sớm hơn). Commitment công bố trước `preQueueOpensAt`; vị trí hiển thị cho khách chỉ là "đang chờ bốc thăm" tới `T0` (không lộ thứ hạng trước khi chốt). Người vào sau `T0 + W` xếp FIFO phía sau.
- **Enforcement:** Domain (hàm thuần A4 mở rộng).

### BR-FAE-039 — Định nghĩa chỉ số công bằng mở rộng và điều kiện so sánh
- **Loại:** Business Rule.
- **Mô tả:** `rejectionRate` = số tài khoản bị FAE từ chối ít nhất một lần (giới hạn, hạn chế, loại entry, vị trí trùng) / số tài khoản tham gia đợt, kèm phân rã theo lý do. `confirmedFalseAlarmRate` = số hạn chế/loại entry/hạ vị trí có khiếu nại `UPHELD` hoặc `PARTIALLY_UPHELD` / tổng số đã áp trong kỳ — là **cận dưới** (người bị nhầm nhưng không khiếu nại không được đếm), luôn hiển thị kèm số khiếu nại. `giniTickets` tính trên số vé `SOLD` mỗi tài khoản có mua; `top1PctShare` theo tài khoản và theo cụm danh tính. So sánh chính sách chỉ dùng báo cáo đã đóng băng, chuẩn hóa theo tỷ lệ cầu/cung, luôn kèm cảnh báo quan sát.
- **Enforcement:** Domain (FairnessService).

### BR-FAE-040 — Quyền riêng tư và lưu giữ dữ liệu rủi ro
- **Loại:** Business Rule.
- **Mô tả:** Chi tiết tín hiệu và điểm chỉ Operator/Admin/Super Admin xem (PERM-FAE-021); Organizer và Analyst chỉ thấy số liệu tổng hợp. Khách thấy loại hạn chế, lý do dạng phân loại (ví dụ "nhiều lần giữ ghế không thanh toán"), thời hạn, kênh khiếu nại — không thấy ngưỡng và trọng số. `risk_signals` giữ 180 ngày (đề xuất) rồi xóa chi tiết bằng chứng, giữ thống kê; `identity.user.deleted` → ẩn danh hóa `user_id` trong dữ liệu FAE.
- **Enforcement:** Domain + phân quyền API + job lưu giữ (MOD-14).
