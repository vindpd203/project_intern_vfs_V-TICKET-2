# Features — MOD-16 Fair Access Engine (FAE)

> Mỗi `FEAT-FAE-NNN` có yêu cầu chức năng tương ứng `FR-FAE-NNN` (cùng số) tại [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Tất cả feature: **Implementation Status = ⬜ Not Started (Planned)**.
> Nguyên tắc ranh giới: **FAE quyết định thứ tự/tư cách — MOD-05 WRM thực thi admission** (BR-FAE-001).
> Phase: toàn module thuộc **Phase 4 — Nghiệp vụ nâng cao** ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Cột "Priority" dưới đây ghi Phase thay cho nhãn MVP/P1/P2 cũ.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M16. Fair Access Engine** (16.1–16.4). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần. Coverage: `Đã có` = FEAT hiện có đáp ứng đủ; `Mở rộng` = FEAT hiện có được bổ sung trong vòng đồng bộ này; `Mới` = FEAT mới.

| Mục | Gạch đầu dòng đặc tả v2 | FEAT | Coverage |
|---|---|---|---|
| 16.1 Fairness Policy | Giới hạn vé theo tài khoản | FEAT-FAE-012 | Mới |
| 16.1 | Giới hạn vé theo sự kiện | FEAT-FAE-012 | Mới |
| 16.1 | Giới hạn vé qua nhiều đơn hàng | FEAT-FAE-012 | Mới |
| 16.1 | Giới hạn số lượt giữ ghế | FEAT-FAE-013 | Mới |
| 16.1 | Giới hạn số phiên mua vé đồng thời | FEAT-FAE-013 | Mới |
| 16.1 | Cấu hình chính sách ưu tiên | FEAT-FAE-005, FEAT-FAE-008 | Đã có |
| 16.1 | Cấu hình phân bổ hạn ngạch | FEAT-FAE-006 | Đã có |
| 16.1 | Quản lý quyền mua vé thành viên | FEAT-FAE-014 | Mới |
| 16.2 Anti-abuse | Phát hiện mở nhiều tab để chiếm lượt | FEAT-FAE-015 | Mới |
| 16.2 | Phát hiện giữ và thả ghế liên tục | FEAT-FAE-015 | Mới |
| 16.2 | Phát hiện hành vi đặt vé tự động bất thường | FEAT-FAE-015 | Mới |
| 16.2 | Phát hiện tạo nhiều đơn không thanh toán | FEAT-FAE-015 | Mới |
| 16.2 | Phát hiện dấu hiệu đầu cơ | FEAT-FAE-015 | Mới |
| 16.2 | Chấm điểm rủi ro | FEAT-FAE-016 | Mới |
| 16.2 | Yêu cầu xác minh bổ sung | FEAT-FAE-017 | Mới |
| 16.2 | Tạm hạn chế tài khoản có dấu hiệu vi phạm | FEAT-FAE-017 | Mới |
| 16.2 | Cho phép khiếu nại và xem xét lại | FEAT-FAE-018 | Mới |
| 16.3 Fair Queue | Xếp hàng theo thứ tự | FEAT-FAE-001 | Đã có |
| 16.3 | Bốc thăm thứ tự cho người tham gia trước giờ mở bán | FEAT-FAE-004 (pre-queue), FEAT-FAE-002 | Mở rộng |
| 16.3 | Chống chiếm nhiều vị trí | FEAT-FAE-019 | Mới |
| 16.3 | Chống sử dụng lại quyền truy cập | FEAT-FAE-019 | Mới |
| 16.3 | Phân bổ quyền mua theo từng nhóm khách | FEAT-FAE-006, FEAT-FAE-014 | Mở rộng |
| 16.3 | Công khai quy tắc và thời gian áp dụng | FEAT-FAE-008 | Mở rộng |
| 16.4 Fairness Analytics | Tỷ lệ mua vé thành công theo nhóm | FEAT-FAE-010 | Đã có |
| 16.4 | Phân bố số vé trên mỗi tài khoản | FEAT-FAE-010 | Mở rộng |
| 16.4 | Thời gian chờ trung bình | FEAT-FAE-010 | Mở rộng |
| 16.4 | Tỷ lệ người dùng bị từ chối | FEAT-FAE-010 | Mở rộng |
| 16.4 | Tỷ lệ cảnh báo nhầm được xác nhận | FEAT-FAE-010 (số liệu từ FEAT-FAE-018) | Mở rộng |
| 16.4 | Đánh giá mức độ tập trung vé | FEAT-FAE-010 | Mở rộng |
| 16.4 | So sánh hiệu quả các chính sách công bằng | FEAT-FAE-020 (kế thừa FEAT-FAE-009 cho mô phỏng) | Mới |

Tổng: 30 gạch đầu dòng — 4 `Đã có`, 8 `Mở rộng`, 18 `Mới`, 0 `Thuộc module khác`.

Chức năng dùng chung (đặc tả v2 §V) áp dụng cho FAE, không tạo FEAT riêng: thông báo (kết quả bốc thăm, hạn chế, yêu cầu xác minh, kết quả khiếu nại) do **Notification Center MOD-14** gửi khi tiêu thụ domain event `access.*` theo template FAE cung cấp; audit ghi qua `AuditService` vào `audit_logs` (shared kernel), tra cứu/xuất toàn hệ thống ở MOD-20 TTM; xuất báo cáo công bằng định kỳ qua khung báo cáo MOD-11 AIM; khiếu nại FAE có thể liên kết một yêu cầu hỗ trợ của Customer Support MOD-09 (`supportCaseId`). Không chức năng FAE nào cần engine phê duyệt MOD-01.

## Tổng quan

| FEAT | Tên | Actor chính | Priority | UC | US | AC |
|---|---|---|---|---|---|---|
| FEAT-FAE-001 | FIFO | System, Customer | Phase 4 | UC-FAE-006 | US-FAE-001 | AC-FAE-001, AC-FAE-002 |
| FEAT-FAE-002 | Lottery | Customer, Organizer, System | Phase 4 | UC-FAE-003, UC-FAE-004, UC-FAE-005, UC-FAE-012 | US-FAE-002, US-FAE-003, US-FAE-014 | AC-FAE-003, AC-FAE-004, AC-FAE-005 |
| FEAT-FAE-003 | Weighted Lottery | Organizer, System | Phase 4 | UC-FAE-003, UC-FAE-004 | US-FAE-004 | AC-FAE-006, AC-FAE-007 |
| FEAT-FAE-004 | Time Window (+ pre-queue trước giờ mở bán) | System, Customer | Phase 4 | UC-FAE-006, UC-FAE-023 | US-FAE-005, US-FAE-028 | AC-FAE-008, AC-FAE-009, AC-FAE-047 |
| FEAT-FAE-005 | Priority Queue | System, Customer | Phase 4 | UC-FAE-006 | US-FAE-006 | AC-FAE-010, AC-FAE-011 |
| FEAT-FAE-006 | Quota Allocation (theo nhóm khách) | Organizer, System | Phase 4 | UC-FAE-007, UC-FAE-015 | US-FAE-007, US-FAE-018 | AC-FAE-012, AC-FAE-013, AC-FAE-031 |
| FEAT-FAE-007 | Hybrid Queue | Organizer, System | Phase 4 | UC-FAE-001, UC-FAE-006 | US-FAE-008 | AC-FAE-014, AC-FAE-015 |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Organizer, Operator, Guest, Customer | Phase 4 | UC-FAE-001, UC-FAE-002, UC-FAE-008, UC-FAE-023 | US-FAE-009, US-FAE-010, US-FAE-028 | AC-FAE-016, AC-FAE-017, AC-FAE-018, AC-FAE-048 |
| FEAT-FAE-009 | Mô phỏng chính sách | Analyst, Organizer | Phase 4 | UC-FAE-009 | US-FAE-011 | AC-FAE-019, AC-FAE-020 |
| FEAT-FAE-010 | Đánh giá tính công bằng (+ phân bố, tập trung, từ chối, cảnh báo nhầm) | Analyst, Organizer, Operator | Phase 4 | UC-FAE-010, UC-FAE-022 | US-FAE-012, US-FAE-027 | AC-FAE-021, AC-FAE-022, AC-FAE-045, AC-FAE-046 |
| FEAT-FAE-011 | Kiểm toán kết quả | Admin, Operator, Customer, Guest | Phase 4 | UC-FAE-005, UC-FAE-011, UC-FAE-012 | US-FAE-003, US-FAE-013, US-FAE-014 | AC-FAE-023, AC-FAE-024, AC-FAE-025 |
| FEAT-FAE-012 | Giới hạn mua theo tài khoản, sự kiện và nhiều đơn | Organizer, Customer, System | Phase 4 | UC-FAE-013, UC-FAE-014 | US-FAE-015, US-FAE-016 | AC-FAE-026, AC-FAE-027, AC-FAE-028 |
| FEAT-FAE-013 | Giới hạn lượt giữ ghế và phiên mua đồng thời | Organizer, System | Phase 4 | UC-FAE-013, UC-FAE-014 | US-FAE-017 | AC-FAE-029, AC-FAE-030 |
| FEAT-FAE-014 | Quyền mua thành viên và nhóm khách | Organizer, Customer, System | Phase 4 | UC-FAE-015 | US-FAE-018 | AC-FAE-031, AC-FAE-032 |
| FEAT-FAE-015 | Phát hiện hành vi lạm dụng | System, Operator, Admin | Phase 4 | UC-FAE-016, UC-FAE-024 | US-FAE-019 | AC-FAE-033, AC-FAE-034, AC-FAE-035 |
| FEAT-FAE-016 | Chấm điểm rủi ro | System, Operator | Phase 4 | UC-FAE-016, UC-FAE-017 | US-FAE-020 | AC-FAE-036, AC-FAE-037 |
| FEAT-FAE-017 | Xác minh bổ sung và tạm hạn chế | Operator, Customer, System | Phase 4 | UC-FAE-017, UC-FAE-018 | US-FAE-021, US-FAE-022 | AC-FAE-038, AC-FAE-039 |
| FEAT-FAE-018 | Khiếu nại và xem xét lại | Customer, Operator, Admin | Phase 4 | UC-FAE-019, UC-FAE-020 | US-FAE-023, US-FAE-024 | AC-FAE-040, AC-FAE-041 |
| FEAT-FAE-019 | Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | System, Operator | Phase 4 | UC-FAE-021 | US-FAE-025 | AC-FAE-042, AC-FAE-043 |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Analyst, Organizer, Operator | Phase 4 | UC-FAE-022 | US-FAE-026 | AC-FAE-044 |

---

## FEAT-FAE-001 — FIFO

| Trường | Nội dung |
|---|---|
| Tên chức năng | FIFO (First-In-First-Out) |
| Mô tả | Thứ tự admission theo thời điểm vào hàng đợi do server ghi nhận (`joinedAt`), hòa thì so `queueEntryId` (UUIDv7) |
| Mục đích | Chiến lược mặc định, dễ hiểu, dễ kiểm chứng cho sự kiện cầu thấp hơn cung |
| Actor | System (WRM gọi FAE), Customer (thụ hưởng) |
| Điều kiện trước | `access_policies.strategy = FIFO` ở trạng thái `SCHEDULED`/`ACTIVE` cho `sales_phase` |
| Điều kiện sau | Mỗi queue entry có `orderingKey` bất biến; WRM admit theo key tăng dần |
| Input | `salesPhaseId`, `userId`, `joinedAt` (server time), `queueEntryId` |
| Output | `{ class: "GENERAL", orderingKey: "<joinedAtMicros>:<queueEntryId>" }` |
| Business Rules | BR-FAE-001, BR-FAE-002, BR-FAE-021 |
| Main Flow | 1. Customer vào phòng chờ (WRM). 2. WRM gọi API-FAE-020 `getOrderingKey`. 3. FAE tra policy (cache) → trả key. 4. WRM lưu key vào `queue_entries`, admit theo thứ tự |
| Alternative Flow | A1. Không có policy FAE (Phase 2–3, trước khi FAE triển khai ở Phase 4) → WRM dùng FIFO nội bộ cùng công thức key |
| Exception Flow | E1. Policy `PAUSED` → FAE trả key nhưng `admissionAllowed=false` (API-FAE-022) → WRM ngừng admit. E2. Lỗi tra policy → WRM fallback FIFO và ghi cảnh báo (EC-FAE-007 xử lý hòa timestamp) |
| Validation | `joinedAt` chỉ lấy từ server, bỏ qua mọi timestamp client |
| Permissions | Không cần permission người dùng (internal); xem policy công khai: PERM-FAE-001 |
| Màn hình liên quan | SCR-FAE-001 (chọn chiến lược), SCR-FAE-006 (giám sát) |
| API dự kiến | API-FAE-020, API-FAE-022, API-FAE-008 |
| Dependencies | MOD-05 WRM (gọi đồng bộ), MOD-02 EVT (`sales_phases`) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-001, AC-FAE-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-002 — Lottery

| Trường | Nội dung |
|---|---|
| Tên chức năng | Lottery (bốc thăm đồng xác suất) |
| Mô tả | Người mua đăng ký trong khoảng thời gian; sau khi đóng đăng ký, hệ thống bốc thăm bằng seed đã cam kết (commit-reveal), chọn người trúng đến khi hết số vé dành cho lottery; người còn lại vào danh sách chờ theo thứ hạng |
| Mục đích | Loại bỏ lợi thế tốc độ (bot, mạng nhanh) khi cầu ≫ cung; kết quả kiểm chứng được |
| Actor | Customer (đăng ký, xem kết quả), Organizer (đóng đăng ký, thực thi, công bố), System (tự động theo lịch) |
| Điều kiện trước | Policy `LOTTERY` đã `SCHEDULED`; `lottery_draws.seed_commitment` đã công bố trước khi mở đăng ký (BR-FAE-004) |
| Điều kiện sau | `lottery_draws.status = PUBLISHED`; mỗi entry có `outcome` (`WON`/`WAITLISTED`) và `rank`; `access.draw.completed` phát ra; kết quả bất biến (BR-FAE-005) |
| Input | Đăng ký: `drawId`, `requestedQuantity` (1–6), `Idempotency-Key`. Thực thi: `drawId` |
| Output | Entry: `entryId`, `status`, `rank`, `claimDeadline`. Draw: `seedCommitment`, `entriesHash`, `revealedSeed`, `resultHash`, `algorithmVersion` |
| Business Rules | BR-FAE-004, BR-FAE-005, BR-FAE-006, BR-FAE-007, BR-FAE-013, BR-FAE-014, BR-FAE-020, BR-FAE-021, BR-FAE-022 |
| Main Flow | 1. Organizer kích hoạt policy → hệ thống sinh seed 256-bit, lưu mã hóa, công bố `seedCommitment`. 2. Customer đăng ký (API-FAE-009). 3. Hết hạn đăng ký → đóng (API-FAE-012): đóng băng tập entry, công bố `entriesHash`. 4. Thực thi (API-FAE-013): tính key từng entry, chọn người trúng. 5. Công bố (API-FAE-014): reveal seed, khóa kết quả, phát `access.draw.completed`. 6. WRM admit người trúng theo `rank` trong `claimDeadline` |
| Alternative Flow | A1. Customer rút đăng ký trước khi đóng (API-FAE-011). A2. Số entry hợp lệ ≤ cung → tất cả trúng (EC-FAE-001). A3. Người trúng bỏ lượt (`FORFEITED`) → người `WAITLISTED` kế tiếp được đôn lên theo `rank` (BR-FAE-013) |
| Exception Flow | E1. Đăng ký trùng → `FAE_DUPLICATE_ENTRY`. E2. Sau thời hạn → `FAE_REGISTRATION_CLOSED`. E3. Thực thi lỗi giữa chừng → retry cùng seed, không công bố một phần (EC-FAE-003). E4. Performance bị hủy → draw `CANCELLED` (EC-FAE-005) |
| Validation | `requestedQuantity` ∈ [1, `order.max_tickets`]; tài khoản đã xác minh email + điện thoại; chưa bị khóa |
| Permissions | PERM-FAE-007, PERM-FAE-008, PERM-FAE-009, PERM-FAE-010, PERM-FAE-011 |
| Màn hình liên quan | SCR-FAE-003, SCR-FAE-004, SCR-FAE-005 |
| API dự kiến | API-FAE-009, API-FAE-010, API-FAE-011, API-FAE-012, API-FAE-013, API-FAE-014, API-FAE-015, API-FAE-021 |
| Dependencies | MOD-01 ACC (xác minh tài khoản), MOD-05 WRM (admit người trúng), MOD-04 BKG (`booking.order.paid` để đánh dấu `CLAIMED`) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-003, AC-FAE-004, AC-FAE-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-003 — Weighted Lottery

| Trường | Nội dung |
|---|---|
| Tên chức năng | Weighted Lottery (bốc thăm có trọng số) |
| Mô tả | Như Lottery nhưng mỗi entry có trọng số `w ∈ [1, fae.lottery.max_weight]` từ các nguồn công khai (ví dụ hạng hội viên, "thua lần trước" — loser's bonus); xác suất trúng tỉ lệ thuận `w` (Efraimidis–Spirakis) |
| Mục đích | Ưu tiên có kiểm soát mà không loại trừ hoàn toàn nhóm khác |
| Actor | Organizer (khai báo nguồn trọng số), System (tính trọng số tại thời điểm đóng đăng ký) |
| Điều kiện trước | Policy `WEIGHTED_LOTTERY` hợp lệ; đã có mô phỏng + báo cáo công bằng trong `fae.simulation_freshness_days` ngày (BR-FAE-016) |
| Điều kiện sau | `draw_entries.weight` được đóng băng trong `entriesHash`; kết quả như FEAT-FAE-002 |
| Input | `weightRules[]`: `{source: MEMBER_TIER|PREVIOUS_LOSS, value, weight}` |
| Output | Entry có `weight`, `rank`; báo cáo kỳ vọng xác suất theo nhóm trọng số |
| Business Rules | BR-FAE-008, BR-FAE-016, BR-FAE-021 + toàn bộ BR của FEAT-FAE-002 |
| Main Flow | 1. Organizer khai báo `weightRules` (SCR-FAE-001). 2. Chạy mô phỏng (FEAT-FAE-009). 3. Kích hoạt. 4. Khi đóng đăng ký, FAE tính `weight` mỗi entry, đưa vào `entriesHash`. 5. Bốc thăm theo key `−ln(u)/w` |
| Alternative Flow | A1. Mọi trọng số bằng nhau → tương đương Lottery thường (EC-FAE-012) |
| Exception Flow | E1. `weight > max_weight` → `FAE_POLICY_INVALID`. E2. Thiếu mô phỏng → `FAE_SIMULATION_REQUIRED` |
| Validation | Trọng số nguyên dương hoặc thập phân 1 chữ số; tối đa 5 `weightRules`; nguồn trọng số phải công khai trên SCR-FAE-003 |
| Permissions | PERM-FAE-002, PERM-FAE-003, PERM-FAE-004 |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-002, SCR-FAE-003 |
| API dự kiến | API-FAE-001, API-FAE-003, API-FAE-017, API-FAE-013 |
| Dependencies | MOD-01 ACC (hạng hội viên), MOD-19 TWN |
| Priority | Phase 4 — kích hoạt cần mô phỏng MOD-19 (Phase 5), xem BR-FAE-016 |
| Acceptance Criteria | AC-FAE-006, AC-FAE-007 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-004 — Time Window

| Trường | Nội dung |
|---|---|
| Tên chức năng | Time Window (cửa sổ ngẫu nhiên hóa) |
| Mô tả | **Mở rộng đặc tả v2 §16.3 (pre-queue):** tùy chọn `config.preQueueOpensAt` < `T0` — phòng chờ (MOD-05) mở trước giờ mở bán, mọi người vào trong `[preQueueOpensAt, T0 + W)` được bốc thăm thứ tự như nhau (BR-FAE-038), thứ tự công bố lúc `T0`. Không có pre-queue: mọi người vào phòng chờ trong `[T0, T0 + fae.time_window_seconds]` được xếp **ngẫu nhiên** với key `HMAC(windowSeed, userId)`; người đến sau cửa sổ xếp FIFO phía sau toàn bộ nhóm trong cửa sổ |
| Mục đích | Không cần "canh giây" khi mở bán; vẫn giữ thứ tự cho người đến muộn |
| Actor | System, Customer |
| Điều kiện trước | Policy `TIME_WINDOW`; `windowSeedCommitment` công bố trước `T0` |
| Điều kiện sau | Key bất biến theo `userId` (vào lại không đổi thứ tự — chống reroll) |
| Input | `userId`, `joinedAt`, `T0`, `W`, `preQueueOpensAt?` |
| Output | `orderingKey` = `0:<hmacHex>` (trong cửa sổ) hoặc `1:<joinedAtMicros>:<queueEntryId>` (sau cửa sổ) |
| Business Rules | BR-FAE-004, BR-FAE-009, BR-FAE-021, BR-FAE-038 |
| Main Flow | 1. Kích hoạt → sinh `windowSeed`, công bố commitment. 2. WRM gọi API-FAE-020 với mỗi entry. 3. Đóng cửa sổ → WRM bắt đầu admit theo key. 4. Sau khi cửa sổ đóng, reveal `windowSeed` để kiểm chứng |
| Alternative Flow | A1. Người dùng rời và vào lại trong cửa sổ → nhận lại đúng key cũ |
| Exception Flow | E1. Lệch đồng hồ tại biên `T0+W` → chỉ dùng thời gian DB (EC-FAE-006) |
| Validation | `W` ∈ [60, 3600] giây; `preQueueOpensAt` ∈ [`T0` − 24 giờ, `T0` − 5 phút] và sau thời điểm công khai quy tắc (BR-FAE-037) |
| Permissions | PERM-FAE-002, PERM-FAE-003 (cấu hình); PERM-FAE-011 (kiểm chứng) |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-005, SCR-FAE-006, SCR-FAE-018 |
| API dự kiến | API-FAE-020, API-FAE-015 |
| Dependencies | MOD-05 WRM |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-008, AC-FAE-009, AC-FAE-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-005 — Priority Queue

| Trường | Nội dung |
|---|---|
| Tên chức năng | Priority Queue (hàng đợi nhiều lớp ưu tiên) |
| Mô tả | Entry thuộc một lớp (`ACCESSIBILITY`, `MEMBER_PRESALE`, `GENERAL`, tối đa 4 lớp); mỗi lô admission được chia theo tỉ lệ lớp (weighted round-robin) với sàn chống đói cho `GENERAL` |
| Mục đích | Phục vụ khách cần hỗ trợ tiếp cận, hội viên mà không bỏ đói khách phổ thông |
| Actor | System, Customer |
| Điều kiện trước | Policy `PRIORITY` khai báo lớp, điều kiện tư cách, tỉ lệ; lớp và tỉ lệ công khai |
| Điều kiện sau | WRM nhận kế hoạch lô `{class → số lượt}` |
| Input | Lớp của user (từ ACC: cờ đã xác minh), `batchSize` |
| Output | API-FAE-022: `{ACCESSIBILITY: n1, MEMBER_PRESALE: n2, GENERAL: n3}`; trong lớp xếp FIFO |
| Business Rules | BR-FAE-010, BR-FAE-001 |
| Main Flow | 1. WRM gọi API-FAE-020 → nhận `class` + key FIFO. 2. Mỗi chu kỳ, WRM gọi API-FAE-022 với `batchSize` và backlog từng lớp. 3. FAE trả phân bổ theo tỉ lệ, dồn phần dư của lớp rỗng sang lớp khác |
| Alternative Flow | A1. Lớp ưu tiên hết backlog → toàn bộ lô cho lớp còn lại |
| Exception Flow | E1. Lớp ưu tiên bị "tràn" do khai báo gian lận → chỉ chấp nhận cờ đã xác minh (EC-FAE-009) |
| Validation | Σ tỉ lệ = 1; `GENERAL` ≥ `fae.priority_min_general_share` |
| Permissions | PERM-FAE-002, PERM-FAE-003 |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-006 |
| API dự kiến | API-FAE-020, API-FAE-022 |
| Dependencies | MOD-01 ACC, MOD-05 WRM |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-010, AC-FAE-011 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-006 — Quota Allocation

| Trường | Nội dung |
|---|---|
| Tên chức năng | Quota Allocation (phân bổ hạn ngạch) |
| Mô tả | Chia số vé của `ticket_tier` thành các `quota_buckets` theo cohort (ví dụ 30% hội viên, 5% hỗ trợ tiếp cận, còn lại phổ thông). Chế độ `COUNT`: bộ đếm vé; chế độ `SEAT_RESERVED`: ghế cụ thể bị MOD-04 khóa `BLOCKED/QUOTA` cho tới khi người thuộc cohort giữ |
| Mục đích | Đảm bảo mỗi nhóm có phần tối thiểu. **Mở rộng đặc tả v2 §16.3 "Phân bổ quyền mua theo từng nhóm khách":** cohort của người mua được xác định bởi quyền mua (FEAT-FAE-014) — BKG chọn bucket theo `cohort` mà API-FAE-021 trả về, không theo khai báo của khách |
| Actor | Organizer (cấu hình), System (reserve/release khi BKG tạo/giải phóng hold) |
| Điều kiện trước | Policy có `quotaBuckets[]`; Σ capacity ≤ sức chứa tier (BR-FAE-011) |
| Điều kiện sau | `quota_buckets.used` phản ánh số vé có ghế `HELD`/`PAYMENT_PENDING`/`SOLD` theo cohort |
| Input | `bucketId`, `holdId`, `quantity` |
| Output | `RESERVED` hoặc `FAE_QUOTA_EXCEEDED` (khi đó BKG từ chối hoặc fallback bucket phổ thông theo cấu hình) |
| Business Rules | BR-FAE-011, BR-FAE-014, BR-FAE-028 |
| Main Flow | 1. BKG tạo hold → gọi API-FAE-023 `reserveQuota` trong cùng transaction DB (BKG lưu `quota_bucket_id`, `quota_quantity` trên hold). 2. Cập nhật có điều kiện `used + q ≤ capacity`. 3. BKG gọi `releaseQuota` trong cùng transaction chuyển hold sang `RELEASED`/`EXPIRED` (mỗi hold chỉ chuyển một lần → không trừ hai lần). 4. Tới `releaseAt` → phần chưa dùng trả về bucket phổ thông |
| Alternative Flow | A1. `fallbackToGeneral=true` → hết quota cohort thì dùng bucket `GENERAL` |
| Exception Flow | E1. Lệch bộ đếm (bug, sửa tay) → job đối soát đếm lại từ `seat_holds` qua service interface BKG (EC-FAE-011) |
| Validation | `capacity` nguyên ≥ 0; `releaseAt` < giờ đóng bán |
| Permissions | PERM-FAE-016 |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-006 |
| API dự kiến | API-FAE-023, API-FAE-003 |
| Dependencies | MOD-04 BKG, MOD-02 EVT (`ticket_tiers`) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-012, AC-FAE-013, AC-FAE-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-007 — Hybrid Queue

| Trường | Nội dung |
|---|---|
| Tên chức năng | Hybrid Queue (kết hợp nhiều giai đoạn) |
| Mô tả | Chuỗi tối đa 3 stage tuần tự, mỗi stage là một chiến lược cơ bản (LOTTERY, WEIGHTED_LOTTERY, TIME_WINDOW, PRIORITY, FIFO) với điều kiện chuyển stage (hết thời gian/hết vé của stage) — ví dụ: Lottery hội viên (30% vé) → Time Window phổ thông → FIFO |
| Mục đích | Mô hình hóa chiến dịch mở bán thực tế nhiều đợt |
| Actor | Organizer, System |
| Điều kiện trước | Có mô phỏng trong `fae.simulation_freshness_days` ngày (BR-FAE-016) |
| Điều kiện sau | Mỗi stage có policy con; stage kế thừa vé chưa bán của stage trước |
| Input | `stages[]`: `{order, strategy, config, endCondition}` |
| Output | Key = `<stageOrder>:<keyCủaStage>` để WRM so sánh |
| Business Rules | BR-FAE-012, BR-FAE-016, BR-FAE-002 |
| Main Flow | 1. Cấu hình stage. 2. Validate ≤ 3 stage, không lồng hybrid. 3. Mô phỏng. 4. Kích hoạt. 5. Khi `endCondition` thỏa → phát `access.policy.stage_advanced` |
| Alternative Flow | A1. Stage lottery không được nhận hết → vé dư chuyển stage kế (EC-FAE-013) |
| Exception Flow | E1. 4 stage → `FAE_STAGE_LIMIT_EXCEEDED` |
| Validation | Stage đầu không phải FIFO nếu có stage sau (vô nghĩa); `endCondition` bắt buộc trừ stage cuối |
| Permissions | PERM-FAE-002, PERM-FAE-003, PERM-FAE-004 |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-002 |
| API dự kiến | API-FAE-001, API-FAE-003, API-FAE-020 |
| Dependencies | MOD-19 TWN, MOD-05 WRM |
| Priority | Phase 4 — kích hoạt cần mô phỏng MOD-19 (Phase 5), xem BR-FAE-016 |
| Acceptance Criteria | AC-FAE-014, AC-FAE-015 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-008 — Cấu hình chính sách

| Trường | Nội dung |
|---|---|
| Tên chức năng | Cấu hình chính sách phân phối |
| Mô tả | Tạo/sửa policy DRAFT, kích hoạt (gắn với `sales_phase`, khóa nội dung), hủy kích hoạt trước giờ mở bán; Operator tạm dừng khẩn cấp/tiếp tục khi đang bán. **Mở rộng đặc tả v2 §16.3 "Công khai quy tắc và thời gian áp dụng":** trang quy tắc công khai theo sự kiện (SCR-FAE-018, API-FAE-047) gộp chiến lược từng đợt, mốc thời gian (mở/đóng đăng ký, `T0`, cửa sổ, pre-queue, `releaseAt` quota, hạn nhận quyền), giới hạn mua (FEAT-FAE-012/013), nhóm khách có quyền (tên nhóm, không danh sách người), chính sách hạn chế và kênh khiếu nại; có số phiên bản và lịch sử thay đổi (BR-FAE-037) |
| Mục đích | Chính sách tường minh, không đổi giữa chừng (SOD-07) |
| Actor | Organizer (tạo, sửa, kích hoạt), Operator (tạm dừng/tiếp tục khẩn cấp) |
| Điều kiện trước | Event thuộc tổ chức của Organizer; `sales_phase` chưa bắt đầu (khi sửa/kích hoạt) |
| Điều kiện sau | Đúng một policy `SCHEDULED`/`ACTIVE`/`PAUSED` mỗi `sales_phase` (BR-FAE-002); mọi thay đổi có audit |
| Input | `salesPhaseId`, `strategy`, `config` (JSON theo schema từng chiến lược), `quotaBuckets[]`, `If-Match: <version>` |
| Output | Policy + `version`; commitment (seed) nếu chiến lược ngẫu nhiên |
| Business Rules | BR-FAE-002, BR-FAE-003, BR-FAE-016, BR-FAE-018, BR-FAE-019, BR-FAE-037 |
| Main Flow | 1. Organizer tạo DRAFT (API-FAE-001). 2. Sửa (API-FAE-003). 3. Kích hoạt (API-FAE-004) → validate đầy đủ, sinh seed + commitment, `SCHEDULED`. 4. `catalog.sales_phase.opened` (hoặc `catalog.performance.sales_opened`) → `ACTIVE`; giới hạn mua của sự kiện `LOCKED` |
| Alternative Flow | A1. Hủy kích hoạt trước giờ mở bán (API-FAE-005) → `DRAFT`, seed cũ bị hủy, commitment cũ đánh dấu `REVOKED` công khai. A2. Operator tạm dừng (API-FAE-006) → `PAUSED`; tiếp tục (API-FAE-007) |
| Exception Flow | E1. Sửa khi `ACTIVE`/`PAUSED` → `FAE_POLICY_LOCKED` (mọi role, kể cả Admin). E2. `If-Match` lệch → `FAE_VERSION_CONFLICT`. E3. Tạm dừng không lý do → `FAE_REASON_REQUIRED` |
| Validation | Xem [validations.md](validations.md) §1 |
| Permissions | PERM-FAE-002, PERM-FAE-003, PERM-FAE-004, PERM-FAE-005, PERM-FAE-006, PERM-FAE-016, PERM-FAE-017 |
| Màn hình liên quan | SCR-FAE-001, SCR-FAE-006, SCR-FAE-018 |
| API dự kiến | API-FAE-001 … API-FAE-008, API-FAE-047 |
| Dependencies | MOD-02 EVT, MOD-05 WRM (nhận tín hiệu pause), Shared kernel audit |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-016, AC-FAE-017, AC-FAE-018, AC-FAE-048 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-009 — Mô phỏng chính sách

| Trường | Nội dung |
|---|---|
| Tên chức năng | Mô phỏng chính sách |
| Mô tả | Chạy policy DRAFT trên quần thể người mua tổng hợp qua engine MOD-19 TWN (schema `sim`), có seed để tái lập; so sánh tối đa 4 policy |
| Mục đích | Ra quyết định dựa trên bằng chứng thay vì cảm tính |
| Actor | Analyst, Organizer |
| Điều kiện trước | Policy tồn tại; tham số quần thể (số người, tỉ lệ bot, phân bố đến, cohort) hợp lệ |
| Điều kiện sau | `sim.runs` `COMPLETED`; báo cáo công bằng gắn `runId`; không đổi dữ liệu vận hành (BR-FAE-015) |
| Input | `policyIds[]` (≤ 4), `population` {size ≤ 1.000.000, botRatio, arrivalDistribution, cohorts}, `seed` |
| Output | `runId` (202 Accepted) → khi xong: chỉ số FEAT-FAE-010 cho từng policy |
| Business Rules | BR-FAE-015, BR-FAE-016, BR-FAE-017 |
| Main Flow | 1. Gửi API-FAE-017. 2. FAE tạo scenario tại MOD-19 (tái dùng thư viện chiến lược thuần). 3. Nhận `simulation.run.completed`. 4. Tính chỉ số, lưu vào kết quả run |
| Alternative Flow | A1. Cùng seed → kết quả trùng khớp (tái lập) |
| Exception Flow | E1. Run lỗi/timeout → `FAILED`, cho phép chạy lại (EC-FAE-014) |
| Validation | `size` ∈ [100, 1.000.000]; `botRatio` ∈ [0, 0.9] |
| Permissions | PERM-FAE-012 |
| Màn hình liên quan | SCR-FAE-002 |
| API dự kiến | API-FAE-017, API-FAE-018 |
| Dependencies | MOD-19 TWN |
| Priority | Phase 4 (thiết kế) — chạy được khi MOD-19 TWN sẵn sàng (Phase 5) |
| Acceptance Criteria | AC-FAE-019, AC-FAE-020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-010 — Đánh giá tính công bằng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Đánh giá tính công bằng |
| Mô tả | Tính chỉ số cho mô phỏng hoặc đợt bán thật: tỉ lệ thành công theo cohort, Jain's fairness index trên tỉ lệ thành công các cohort, tỉ lệ loại bot/trùng, tương quan thứ hạng – thời điểm đến (Spearman ρ) với Time Window, chi-square đồng đều với Lottery, thời gian chờ p50/p95 theo lớp. **Mở rộng đặc tả v2 §16.4:** phân bố số vé trên mỗi tài khoản (histogram 1, 2, …, 6, 7–10, > 10), mức độ tập trung vé (hệ số Gini, tỷ trọng vé của 1% tài khoản/cụm danh tính mua nhiều nhất, HHI theo cụm), thời gian chờ **trung bình** (bổ sung cạnh p50/p95), tỷ lệ người dùng bị từ chối theo lý do, tỷ lệ cảnh báo nhầm được xác nhận (khiếu nại `UPHELD`/`PARTIALLY_UPHELD` trên số hạn chế/loại entry đã áp dụng — BR-FAE-039) |
| Mục đích | Định lượng "công bằng" để so sánh chính sách |
| Actor | Analyst, Organizer |
| Điều kiện trước | Có run mô phỏng `COMPLETED` hoặc policy `CLOSED` |
| Điều kiện sau | Báo cáo đóng băng (`fairness_report` JSONB) khi policy `CLOSED` |
| Input | `policyId`, `source=simulation|actual`, `runId?` |
| Output | `{ cohorts:[{name, participants, successRate}], jainIndex, exclusionRate, spearmanRho?, chiSquareP?, waitP50, waitP95, waitMean, ticketsPerAccountHistogram, giniTickets, top1PctShare, hhiClusters, rejectionRate, rejectionsByReason, confirmedFalseAlarmRate, falseAlarmSample }` |
| Business Rules | BR-FAE-017, BR-FAE-039, BR-FAE-040 |
| Main Flow | 1. API-FAE-018. 2. Đọc dữ liệu tổng hợp/ẩn danh. 3. Ẩn cohort < `fae.fairness_min_cohort_size`. 4. Trả báo cáo |
| Alternative Flow | A1. Policy đang `ACTIVE` → báo cáo tạm (`provisional=true`), không đóng băng |
| Exception Flow | E1. Chưa đủ dữ liệu → `FAE_REPORT_NOT_READY` |
| Validation | `source` hợp lệ; `runId` thuộc policy |
| Permissions | PERM-FAE-013 |
| Màn hình liên quan | SCR-FAE-007, SCR-FAE-002, SCR-FAE-019 |
| API dự kiến | API-FAE-018 |
| Dependencies | MOD-05 WRM (thời gian chờ tổng hợp), MOD-04 BKG (đơn PAID và số vé theo tài khoản, tổng hợp), MOD-19 TWN, FEAT-FAE-018 (kết quả khiếu nại); xuất báo cáo định kỳ qua khung báo cáo MOD-11 AIM |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-021, AC-FAE-022, AC-FAE-045, AC-FAE-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-011 — Kiểm toán kết quả

| Trường | Nội dung |
|---|---|
| Tên chức năng | Kiểm toán kết quả |
| Mô tả | (a) Audit trail nội bộ mọi hành động trên policy/draw/entry; (b) Trang kiểm chứng công khai: commitment, seed đã reveal, entries hash, danh sách entry ẩn danh (pseudonym), thuật toán + phiên bản, result hash — bất kỳ ai tái lập được kết quả; (c) Operator loại entry bot/trùng **trước khi thực thi bốc thăm** |
| Mục đích | Minh bạch, chống can thiệp, phục vụ tranh chấp |
| Actor | Admin, Operator, Organizer (đọc audit); Customer, Guest (kiểm chứng công khai) |
| Điều kiện trước | Draw `PUBLISHED` (kiểm chứng công khai); draw `REGISTRATION_OPEN`/`REGISTRATION_CLOSED` (loại entry) |
| Điều kiện sau | Audit append-only (INV-013); loại entry ghi lý do + bằng chứng |
| Input | `policyId`/`drawId`; loại entry: `entryId`, `reason`, `evidenceRef` |
| Output | Danh sách audit (cursor); gói kiểm chứng JSON tải về |
| Business Rules | BR-FAE-005, BR-FAE-007, BR-FAE-018, BR-FAE-021, BR-FAE-022 |
| Main Flow | 1. Admin mở SCR-FAE-008 → API-FAE-019. 2. Customer mở SCR-FAE-005 → API-FAE-015 → script tái lập (tài liệu thuật toán công khai) |
| Alternative Flow | A1. Phát hiện gian lận sau công bố → không sửa kết quả; xử lý vé qua quy trình thu hồi vé (MOD-09) có audit (EC-FAE-004) |
| Exception Flow | E1. Loại entry sau khi thực thi → `FAE_DRAW_ALREADY_EXECUTED`. E2. Thiếu lý do → `FAE_REASON_REQUIRED` |
| Validation | `reason` ∈ {`BOT_SUSPECTED`, `DUPLICATE_IDENTITY`, `ACCOUNT_LOCKED`, `TERMS_VIOLATION`}; `evidenceRef` bắt buộc trừ `ACCOUNT_LOCKED` |
| Permissions | PERM-FAE-011, PERM-FAE-014, PERM-FAE-015 |
| Màn hình liên quan | SCR-FAE-005, SCR-FAE-008, SCR-FAE-009 |
| API dự kiến | API-FAE-015, API-FAE-016, API-FAE-019 |
| Dependencies | Shared kernel `audit_logs`, MOD-01 ACC (`identity.user.locked`), MOD-20 TTM (truy vết event) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-023, AC-FAE-024, AC-FAE-025 |
| Implementation Status | ⬜ Not Started (Planned) |

---

> Các FEAT dưới đây được bổ sung khi đồng bộ đặc tả v2 (20/12/2026, [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)). Nguyên tắc chung của nhóm anti-abuse: **FAE phát hiện, chấm điểm và áp hạn chế tạm thời trong phạm vi mua vé**; khóa tài khoản vĩnh viễn/dài hạn thuộc MOD-01 ACC; mô hình ML phát hiện bất thường thuộc MOD-11 AIM (FAE chỉ tiêu thụ `ml.anomaly.detected` như một tín hiệu).

## FEAT-FAE-012 — Giới hạn mua theo tài khoản, sự kiện và nhiều đơn

| Trường | Nội dung |
|---|---|
| Tên chức năng | Purchase Limits (giới hạn vé tích lũy) |
| Mô tả | Organizer cấu hình một `purchase_limit_policies` cho mỗi sự kiện: `maxTicketsPerAccountPerPerformance`, `maxTicketsPerAccountPerEvent` (cộng dồn mọi suất diễn), `maxOrdersPerAccountPerEvent` (giới hạn qua nhiều đơn), `refundRestoresAllowance`, và ngoại lệ theo cohort (ví dụ hội viên `MEMBER_GOLD` được 8 vé/sự kiện). Giới hạn **mỗi đơn** (`order.max_tickets` = 6) vẫn thuộc chính sách sự kiện MOD-02 do MOD-04 kiểm tra; FAE kiểm tra giới hạn **tích lũy qua nhiều đơn**. Không có cấu hình riêng → dùng mặc định nền tảng (template, PERM-FAE-017) |
| Mục đích | Ngăn một tài khoản gom vé bằng cách tách thành nhiều đơn ≤ 6 vé |
| Actor | Organizer (cấu hình), Customer (xem hạn mức còn lại), System (MOD-04 BKG gọi trong transaction hold) |
| Điều kiện trước | Event thuộc tổ chức của Organizer; chưa có `sales_phase` nào của event mở bán khi sửa (BR-FAE-027) |
| Điều kiện sau | `purchase_allowance_usages` của (policy, user) phản ánh số vé đang tính hạn mức; vượt hạn mức → hold bị từ chối, không có ghế nào đổi trạng thái |
| Input | Cấu hình: `eventId`, `limits{}`, `cohortOverrides[]`, `If-Match`. Kiểm tra: `userId`, `eventId`, `performanceId`, `holdId`, `quantity`, `cohort?` |
| Output | `RESERVED` + `remaining{perPerformance, perEvent, orders}` hoặc lỗi `FAE_PURCHASE_LIMIT_EXCEEDED` / `FAE_ORDER_COUNT_LIMIT_EXCEEDED` kèm `limitType`, `limit`, `used` |
| Business Rules | BR-FAE-023, BR-FAE-024, BR-FAE-027, BR-FAE-014 |
| Main Flow | 1. Organizer lưu và công bố giới hạn (API-FAE-024). 2. Customer xem hạn mức còn lại (API-FAE-026, SCR-FAE-016). 3. MOD-04 tạo hold → gọi API-FAE-027 `reservePurchaseAllowance` **trong cùng transaction**. 4. UPDATE có điều kiện `tickets_used + q ≤ limit` cho từng phạm vi. 5. Hold `RELEASED`/`EXPIRED` → `releasePurchaseAllowance` trong transaction chuyển trạng thái hold. 6. Hold `CONVERTED` (đơn `PAID`) → vé và lượt đơn giữ nguyên trong hạn mức, chỉ giảm số hold đang hiệu lực |
| Alternative Flow | A1. `refundRestoresAllowance=true` → `payment.refund.succeeded` trả lại hạn mức (EC-FAE-017). A2. Cohort override áp dụng khi API-FAE-021 xác định cohort của người mua (FEAT-FAE-014) |
| Exception Flow | E1. Hai hold song song của cùng tài khoản → một hold bị từ chối nhờ UPDATE có điều kiện (EC-FAE-016). E2. Sửa sau khi mở bán → `FAE_LIMITS_LOCKED` |
| Validation | [validations.md](validations.md) §5 |
| Permissions | PERM-FAE-018, PERM-FAE-019 |
| Màn hình liên quan | SCR-FAE-010, SCR-FAE-016, SCR-FAE-018 |
| API dự kiến | API-FAE-024, API-FAE-025, API-FAE-026, API-FAE-027 |
| Dependencies | MOD-04 BKG (transaction hold, `booking.order.paid`, `booking.order.cancelled`), MOD-08 PAY (`payment.refund.succeeded`), MOD-02 EVT (`order.max_tickets`) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-026, AC-FAE-027, AC-FAE-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-013 — Giới hạn lượt giữ ghế và phiên mua đồng thời

| Trường | Nội dung |
|---|---|
| Tên chức năng | Hold & Session Limits |
| Mô tả | Cùng `purchase_limit_policies` có: `maxActiveHoldsPerAccount` (số hold `ACTIVE`/`PAYMENT_PENDING` đồng thời mỗi tài khoản trong sự kiện, mặc định 1), `maxHoldAttemptsPerWindow` + `holdAttemptWindowMinutes` (số lần tạo hold trong cửa sổ trượt, mặc định 10 lần/30 phút), `maxConcurrentPurchaseSessions` (số quyền truy cập trang đặt vé còn hiệu lực đồng thời trên mọi phòng chờ của sự kiện, mặc định 1). Hold dùng cho phân bổ tự động (`ALLOCATION`) và hold phục hồi (`RECOVERY`) không tính |
| Mục đích | Hạn chế giữ ghế "chiếm chỗ" và mở nhiều phiên mua song song |
| Actor | Organizer (cấu hình), System (MOD-04 khi tạo hold, MOD-05 trước khi cấp quyền truy cập) |
| Điều kiện trước | Policy giới hạn đã `PUBLISHED`/`LOCKED` hoặc mặc định nền tảng |
| Điều kiện sau | Vượt giới hạn → yêu cầu bị từ chối; mỗi lần vượt sinh tín hiệu rủi ro (`HOLD_ATTEMPT_LIMIT_HIT`, `SESSION_LIMIT_HIT`) cho FEAT-FAE-015 |
| Input | Hold: như FEAT-FAE-012. Phiên: `userId`, `eventId`, `salesPhaseId`, `activeAdmissionsForUserInEvent` (MOD-05 tự đếm trên dữ liệu của mình) |
| Output | `ALLOWED` / `FAE_ACTIVE_HOLD_LIMIT` (409) / `FAE_HOLD_ATTEMPT_LIMIT` (429 + `Retry-After`) / `FAE_SESSION_LIMIT_EXCEEDED` (409) |
| Business Rules | BR-FAE-025, BR-FAE-026, BR-FAE-027 |
| Main Flow | 1. MOD-05 chuẩn bị cấp quyền truy cập → gọi API-FAE-028 `checkSessionAdmission`. 2. FAE so `activeAdmissionsForUserInEvent` với giới hạn, kiểm tra hạn chế (FEAT-FAE-017) và vị trí (FEAT-FAE-019). 3. MOD-04 tạo hold → API-FAE-027 tăng `active_holds`, ghi một lần thử vào cửa sổ trượt. 4. Hold kết thúc → giảm `active_holds` |
| Alternative Flow | A1. Phiên cũ hết hạn/được dùng xong → MOD-05 đếm lại, phiên mới được phép. A2. Đổi thiết bị của chính chủ khi phiên còn hiệu lực → không tính là phiên mới (EC-FAE-024) |
| Exception Flow | E1. Vượt số lần thử → 429, tín hiệu rủi ro. E2. FAE không phản hồi trong 50 ms khi MOD-05 cấp quyền → MOD-05 áp giới hạn mặc định 1 phiên/tài khoản (fail-safe, EC-FAE-026) |
| Validation | [validations.md](validations.md) §5 |
| Permissions | PERM-FAE-018 (cấu hình); internal |
| Màn hình liên quan | SCR-FAE-010, SCR-FAE-016 |
| API dự kiến | API-FAE-024, API-FAE-027, API-FAE-028 |
| Dependencies | MOD-04 BKG, MOD-05 WRM |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-029, AC-FAE-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-014 — Quyền mua thành viên và nhóm khách

| Trường | Nội dung |
|---|---|
| Tên chức năng | Purchase Entitlements (quyền mua theo cohort) |
| Mô tả | Gắn quyền mua với một `sales_phase` (đợt presale/hội viên/nhóm khách do MOD-02 định nghĩa): quy tắc `MEMBER_TIER_AT_LEAST:<tier>` (hạng hội viên từ MOD-01), danh sách nhập (`IMPORTED_LIST` — ánh xạ email đã xác minh sang tài khoản), cấp thủ công (`MANUAL`). Mỗi quyền có `cohort`, `maxTickets` trong đợt, `validFrom/validUntil`. Quyền **gắn tài khoản, không chuyển nhượng**. Cohort này quyết định bucket quota (FEAT-FAE-006), lớp ưu tiên (FEAT-FAE-005) và ngoại lệ giới hạn (FEAT-FAE-012) |
| Mục đích | Quản lý quyền mua hội viên và phân bổ quyền mua theo từng nhóm khách có kiểm chứng |
| Actor | Organizer (quản lý), Customer (thụ hưởng), System (kiểm tra khi vào phòng chờ/giữ ghế) |
| Điều kiện trước | `sales_phase` thuộc tổ chức, chưa kết thúc; với `IMPORTED_LIST`, email phải khớp tài khoản đã xác minh |
| Điều kiện sau | `purchase_entitlements` `ACTIVE`; API-FAE-021 trả `cohort` + `entitlementId` cho người có quyền |
| Input | `salesPhaseId`, `source`, `rule` hoặc `emails[]` (≤ 50.000/lần), `cohort`, `maxTickets`, `validFrom`, `validUntil` |
| Output | Số quyền tạo/trùng/không khớp tài khoản (không trả lại email không khớp quá dạng đếm, tránh dò tài khoản) |
| Business Rules | BR-FAE-028, BR-FAE-011, BR-FAE-023 |
| Main Flow | 1. Organizer chọn đợt → nhập quy tắc/danh sách (API-FAE-029). 2. FAE ánh xạ, tạo quyền (unique theo `sales_phase_id, user_id, cohort`). 3. Khi khách vào phòng chờ/giữ ghế, API-FAE-021 trả cohort. 4. Hold chuyển `CONVERTED` → `tickets_used` của quyền tăng; hết → `EXHAUSTED` |
| Alternative Flow | A1. Quy tắc theo hạng hội viên được đánh giá tại thời điểm kiểm tra (không chép danh sách). A2. Thu hồi quyền chưa dùng (API-FAE-031) → `REVOKED`, audit |
| Exception Flow | E1. Người không có quyền vào đợt hội viên → `FAE_ENTITLEMENT_REQUIRED` (403). E2. Hạ hạng hội viên giữa đợt (EC-FAE-023). E3. Danh sách quá lớn → 422 `FAE_POLICY_INVALID` |
| Validation | [validations.md](validations.md) §6 |
| Permissions | PERM-FAE-020 |
| Màn hình liên quan | SCR-FAE-011, SCR-FAE-016, SCR-FAE-018 |
| API dự kiến | API-FAE-021 (mở rộng), API-FAE-029, API-FAE-030, API-FAE-031 |
| Dependencies | MOD-01 ACC (hạng hội viên, email đã xác minh), MOD-02 EVT (`sales_phases`), MOD-05 WRM, MOD-04 BKG |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-031, AC-FAE-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-015 — Phát hiện hành vi lạm dụng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Abuse Detection (bộ phát hiện theo luật) |
| Mô tả | Năm bộ phát hiện tất định, tham số nằm trong `risk_rule_sets` có phiên bản: **D1 `MULTI_SESSION`** — mở nhiều tab/phiên để chiếm lượt (số lần phiên bị thay thế, số `visitorId` khác nhau trên cùng thiết bị trong 10 phút, do MOD-05 báo qua API-FAE-032); **D2 `HOLD_CYCLING`** — giữ và thả ghế liên tục (≥ N chu kỳ `booking.hold.created` → `released/expired` không thanh toán trên cùng suất diễn trong cửa sổ); **D3 `AUTOMATED_BOOKING`** — nhịp yêu cầu đều bất thường, tốc độ vượt ngưỡng người thật, cờ bot từ MOD-05, hoặc `ml.anomaly.detected` (MOD-11, Phase 5); **D4 `UNPAID_ORDERS`** — ≥ N đơn `booking.order.expired/cancelled` chưa thanh toán trong 24 giờ; **D5 `SPECULATION`** — mua gần trần giới hạn ở nhiều sự kiện cầu cao, đăng bán lại sớm với giá cao (`resale.listing.created` trong X giờ sau khi vé phát hành), cụm tài khoản chung thiết bị/số điện thoại cùng mua một sự kiện. Mỗi phát hiện ghi một `risk_signals` (append-only) kèm bằng chứng tham chiếu |
| Mục đích | Phát hiện sớm, có bằng chứng, trước khi kẻ lạm dụng chiếm vé |
| Actor | System; Admin (quản lý bộ luật, PERM-FAE-029); Operator (xem tín hiệu) |
| Điều kiện trước | Có `risk_rule_sets` `ACTIVE` |
| Điều kiện sau | Tín hiệu được lưu với `detector`, `severity`, `evidence`, `ruleSetVersion`; FEAT-FAE-016 tính lại điểm |
| Input | Domain event tiêu thụ (xem [dependencies.md](dependencies.md) §3) + lời gọi API-FAE-032 từ MOD-05/MOD-04/FAE nội bộ |
| Output | `risk_signals` mới; không trực tiếp chặn ai (việc chặn đi qua FEAT-FAE-016/017) |
| Business Rules | BR-FAE-029, BR-FAE-040 |
| Main Flow | 1. Consumer nhận event (idempotent theo `eventId`) hoặc tín hiệu đồng bộ. 2. Cập nhật bộ đếm cửa sổ trượt theo (user, event). 3. Vượt ngưỡng của bộ luật → INSERT `risk_signals`. 4. Gọi chấm điểm (FEAT-FAE-016) |
| Alternative Flow | A1. MOD-11 chưa có (trước Phase 5) → D3 chỉ dùng tín hiệu luật từ MOD-05/MOD-04. A2. Tín hiệu trùng trong cửa sổ khử trùng (10 phút) → gộp, tăng `occurrences` |
| Exception Flow | E1. Event đến trễ (EC-FAE-020). E2. Nhiều người dùng chung IP công cộng (EC-FAE-019): IP không bao giờ là tín hiệu đủ để tạo signal một mình |
| Validation | [validations.md](validations.md) §7 |
| Permissions | PERM-FAE-021 (xem), PERM-FAE-029 (bộ luật) |
| Màn hình liên quan | SCR-FAE-012, SCR-FAE-013, SCR-FAE-017 |
| API dự kiến | API-FAE-032, API-FAE-043, API-FAE-044, API-FAE-045 |
| Dependencies | MOD-05 WRM, MOD-04 BKG, MOD-10 RSL (`resale.listing.created`), MOD-11 AIM (`ml.anomaly.detected`), MOD-01 ACC (`identity.session.suspicious_login_detected`) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-033, AC-FAE-034, AC-FAE-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-016 — Chấm điểm rủi ro

| Trường | Nội dung |
|---|---|
| Tên chức năng | Risk Scoring |
| Mô tả | Điểm 0–100 cho mỗi cặp (tài khoản, sự kiện) và một điểm nền tảng: `score = min(100, Σ wᵈ · severity · 2^(−Δt/halfLife))` trên các tín hiệu còn hiệu lực (thuật toán A9, [algorithms.md](algorithms.md)). Mức: `LOW` < 40 ≤ `MEDIUM` < 70 ≤ `HIGH` < 90 ≤ `CRITICAL` (ngưỡng trong bộ luật). Mỗi điểm kèm **top lý do** (detector, đóng góp, bằng chứng) để giải thích được. Vượt ngưỡng `MEDIUM` lần đầu trong sự kiện → mở `risk_assessments` và phát `access.risk.flagged` |
| Mục đích | Một thước đo thống nhất, giải thích được, để quyết định xác minh/hạn chế |
| Actor | System (tính), Operator (xem, ra quyết định) |
| Điều kiện trước | Có tín hiệu mới hoặc đến lịch giảm điểm (decay) |
| Điều kiện sau | `risk_assessments.score/level/reasons` cập nhật; hành động tự động theo mức (BR-FAE-031): `MEDIUM` → yêu cầu xác minh bổ sung; `HIGH`/`CRITICAL` → hạn chế giữ ghế tạm thời ≤ `fae.auto_restriction_max_hours` + đưa vào hàng xét duyệt Operator |
| Input | `userId`, `eventId`, tín hiệu, `ruleSetVersion` |
| Output | `{score, level, reasons[], ruleSetVersion, computedAt}` |
| Business Rules | BR-FAE-030, BR-FAE-031, BR-FAE-040 |
| Main Flow | 1. Tín hiệu mới → tính lại điểm (tất định theo tập tín hiệu + phiên bản luật). 2. So ngưỡng. 3. Lần đầu ≥ `MEDIUM` → tạo assessment `OPEN`, outbox `access.risk.flagged`. 4. Áp hành động tự động (FEAT-FAE-017). 5. Operator xem trên SCR-FAE-012/013 |
| Alternative Flow | A1. Điểm giảm dưới `MEDIUM` do decay và hạn chế tự động đã hết hạn → assessment `CLOSED` tự động. A2. `identity.user.locked` → assessment đóng với lý do "đã xử lý ở MOD-01" |
| Exception Flow | E1. Chấm điểm lỗi/backlog → giữ nguyên hạn chế đã có trong DB, không tự mở hạn chế mới cho tới khi bắt kịp (EC-FAE-026) |
| Validation | Điểm ∈ [0, 100]; ngưỡng tăng dần; `halfLife` ∈ [1, 168] giờ |
| Permissions | PERM-FAE-021, PERM-FAE-022 |
| Màn hình liên quan | SCR-FAE-012, SCR-FAE-013 |
| API dự kiến | API-FAE-033, API-FAE-034, API-FAE-035 |
| Dependencies | FEAT-FAE-015; MOD-14 OPS (job decay, Notification Center) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-036, AC-FAE-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-017 — Xác minh bổ sung và tạm hạn chế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Step-up Verification & Temporary Restriction |
| Mô tả | `access_restrictions` với 4 loại: `VERIFICATION_REQUIRED` (thử thách: xác minh lại số điện thoại bằng OTP qua dịch vụ OTP của MOD-01, hoặc thử thách tương tác chống bot do FAE cấp; khách vượt qua → `SATISFIED`), `HOLD_BLOCKED` (không tạo hold mới trong sự kiện), `QUEUE_BLOCKED` (không vào phòng chờ/đăng ký bốc thăm của sự kiện), `LIMIT_REDUCED` (hạn mức vé giảm còn `reducedLimit`). Phạm vi `EVENT` hoặc `PLATFORM`. Thời hạn bắt buộc: tự động ≤ `fae.auto_restriction_max_hours` (24), Operator ≤ `fae.max_restriction_days` (30); dài hơn hoặc vĩnh viễn → đề nghị MOD-01 khóa tài khoản (ngoài FAE) |
| Mục đích | Ngăn lạm dụng mà không trừng phạt quá mức người dùng hợp lệ |
| Actor | System (tự động theo mức điểm), Operator (quyết định thủ công), Customer (hoàn tất xác minh) |
| Điều kiện trước | Assessment `OPEN`/`UNDER_REVIEW` (thủ công) hoặc vượt ngưỡng (tự động) |
| Điều kiện sau | Hạn chế `ACTIVE` có `expiresAt`; outbox `access.restriction.applied` (MOD-14 gửi thông báo kèm lý do dạng phân loại và đường dẫn khiếu nại); **vé đã phát hành, đơn đã thanh toán không bị ảnh hưởng** (BR-FAE-032) |
| Input | `assessmentId`, `type`, `scope`, `durationHours`, `reason` (≥ 20 ký tự), `reducedLimit?` |
| Output | `restrictionId`, `expiresAt`, `challengeId?` |
| Business Rules | BR-FAE-031, BR-FAE-032, BR-FAE-018 |
| Main Flow | 1. Operator mở SCR-FAE-013 → chọn hành động (API-FAE-035). 2. FAE tạo hạn chế, audit, outbox. 3. Các điểm kiểm tra (API-FAE-009, 021, 027, 028) trả `FAE_ACCESS_RESTRICTED` hoặc `FAE_VERIFICATION_REQUIRED` + `challengeId`. 4. Khách mở SCR-FAE-016 → hoàn tất thử thách (API-FAE-038) → `SATISFIED`, được tiếp tục |
| Alternative Flow | A1. Hết `expiresAt` → `EXPIRED` (job), outbox `access.restriction.lifted`. A2. Operator gỡ sớm (API-FAE-036). A3. Khiếu nại được chấp nhận → gỡ (FEAT-FAE-018) |
| Exception Flow | E1. Vượt thời hạn tối đa → 422 `FAE_RESTRICTION_DURATION_EXCEEDED`. E2. Thử thách sai quá 5 lần → `FAE_CHALLENGE_FAILED`, giữ hạn chế, tín hiệu D3. E3. Thử thách quá hạn → `FAE_CHALLENGE_EXPIRED`, cấp thử thách mới. E4. Hạn chế áp khi khách đang có hold hiệu lực (EC-FAE-025) |
| Validation | [validations.md](validations.md) §7 |
| Permissions | PERM-FAE-022, PERM-FAE-023, PERM-FAE-024, PERM-FAE-025 |
| Màn hình liên quan | SCR-FAE-013, SCR-FAE-016 |
| API dự kiến | API-FAE-035, API-FAE-036, API-FAE-037, API-FAE-038 |
| Dependencies | MOD-01 ACC (OTP, khóa tài khoản), MOD-14 OPS (Notification Center), MOD-04/MOD-05 (điểm kiểm tra) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-038, AC-FAE-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-018 — Khiếu nại và xem xét lại

| Trường | Nội dung |
|---|---|
| Tên chức năng | Appeals |
| Mô tả | Customer khiếu nại một quyết định FAE ảnh hưởng mình: hạn chế (`RESTRICTION`), loại entry bốc thăm (`DRAW_EXCLUSION`), vị trí bị hạ do trùng cụm danh tính (`POSITION_DEMOTION`). Một khiếu nại mở mỗi đối tượng; trong `fae.appeal_window_days` (7) kể từ quyết định. Operator **khác người ra quyết định gốc** xét trong `fae.appeal_sla_hours` (48 giờ; ưu tiên khi sự kiện đang mở bán). Kết quả `UPHELD` (gỡ hạn chế, quyết định gốc đánh dấu `FALSE_POSITIVE`), `PARTIALLY_UPHELD` (rút ngắn/giảm mức), `REJECTED`. Bị từ chối → khách được yêu cầu **xem xét lại một lần** bởi Admin (`ESCALATED`), kết quả Admin là cuối cùng |
| Mục đích | Bảo vệ người dùng hợp lệ bị nhận diện nhầm; tạo dữ liệu đo "cảnh báo nhầm được xác nhận" |
| Actor | Customer (gửi, theo dõi, yêu cầu xem xét lại), Operator (xét lần 1), Admin (xét lại) |
| Điều kiện trước | Quyết định thuộc về chính khách; trong thời hạn; chưa có khiếu nại mở cho cùng đối tượng |
| Điều kiện sau | `access_appeals` có kết quả + lý do; outbox `access.appeal.submitted` / `access.appeal.resolved` (MOD-14 thông báo; MOD-09 đóng yêu cầu hỗ trợ liên kết nếu có) |
| Input | `subjectType`, `subjectId`, `statement` (20–2.000 ký tự), `supportCaseId?`, `Idempotency-Key` |
| Output | `appealId`, `status`, `dueAt` |
| Business Rules | BR-FAE-033, BR-FAE-034, BR-FAE-005, BR-FAE-018 |
| Main Flow | 1. Khách mở SCR-FAE-015 → gửi (API-FAE-039). 2. Operator nhận việc trên SCR-FAE-014 (API-FAE-041). 3. Xem bằng chứng, ra quyết định (API-FAE-042). 4. `UPHELD` → gỡ hạn chế cùng transaction, đánh dấu `FALSE_POSITIVE`. 5. Khách xem kết quả (API-FAE-040) |
| Alternative Flow | A1. Khách rút khiếu nại khi còn `SUBMITTED`. A2. Bị từ chối → khách yêu cầu xem xét lại (API-FAE-048) → Admin xét trên SCR-FAE-020. A3. Hạn chế tự hết hạn khi khiếu nại đang mở → khiếu nại vẫn được xét để ghi nhận đúng/nhầm |
| Exception Flow | E1. Quá hạn → `FAE_APPEAL_WINDOW_CLOSED`. E2. Đã có khiếu nại mở → `FAE_APPEAL_ALREADY_OPEN`. E3. Người xét là người ra quyết định gốc → `FAE_REVIEWER_CONFLICT`. E4. Xem xét lại lần 2 → `FAE_APPEAL_NOT_ESCALATABLE`. E5. Khiếu nại đúng nhưng bốc thăm đã thực thi/đợt bán đã đóng → không đổi kết quả đã công bố (BR-FAE-005), chỉ gỡ hạn chế cho các đợt sau (EC-FAE-021) |
| Validation | [validations.md](validations.md) §8 |
| Permissions | PERM-FAE-026, PERM-FAE-027, PERM-FAE-028 |
| Màn hình liên quan | SCR-FAE-014, SCR-FAE-015, SCR-FAE-020 |
| API dự kiến | API-FAE-039, API-FAE-040, API-FAE-041, API-FAE-042, API-FAE-048 |
| Dependencies | MOD-09 TKT (Customer Support — liên kết `supportCaseId`), MOD-14 OPS (Notification Center) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-040, AC-FAE-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-019 — Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập

| Trường | Nội dung |
|---|---|
| Tên chức năng | Single Position & Access Reuse Guard |
| Mô tả | (a) **Một vị trí mỗi cụm danh tính mỗi đợt bán**: MOD-05 đã đảm bảo một entry/tài khoản/phòng (FEAT-WRM-008); FAE bổ sung tầng **liên tài khoản** — khóa cụm `clusterKey` = băm của số điện thoại đã xác minh hoặc dấu vân tay thiết bị do MOD-05 cung cấp; tài khoản thứ hai trong cùng cụm ở cùng đợt bị **xếp cuối** (`DEMOTED`) hoặc bị từ chối tùy `clusterPolicy` (`DEMOTE`/`REJECT`/`FLAG_ONLY`) của access policy. (b) **Chống sử dụng lại quyền truy cập**: chữ ký/hạn của admission token do MOD-05 kiểm tra (FEAT-WRM-012); FAE kiểm tra thêm khi MOD-04 tạo hold: quyền gắn đúng tài khoản sở hữu vị trí (`access_positions`), quyền trúng bốc thăm chỉ dùng cho một chuỗi mua (sau `CLAIMED` không mở lại), một quyền dùng từ > `fae.max_devices_per_grant` thiết bị khác nhau → tín hiệu `ACCESS_SHARING` |
| Mục đích | Không ai giữ nhiều chỗ trong hàng đợi bằng nhiều tài khoản; quyền vào mua không bị chia sẻ/bán lại |
| Actor | System (MOD-05, MOD-04 gọi FAE), Operator (xem cụm nghi vấn) |
| Điều kiện trước | Access policy `ACTIVE`; tài khoản có số điện thoại đã xác minh (bắt buộc với đợt có `clusterPolicy` ≠ `FLAG_ONLY`) |
| Điều kiện sau | `access_positions` có đúng một vị trí `ACTIVE` mỗi (`sales_phase_id`, `cluster_key`) |
| Input | API-FAE-020 (mở rộng): `clusterHints{phoneHash, deviceHash}`; API-FAE-027 (mở rộng): `queueEntryId`, `deviceHash` |
| Output | `orderingKey` (tiền tố `9:` khi `DEMOTED`), hoặc `FAE_DUPLICATE_POSITION` (409); khi giữ ghế: `FAE_ACCESS_REUSE_DETECTED` (403) |
| Business Rules | BR-FAE-035, BR-FAE-036 |
| Main Flow | 1. MOD-05 gọi API-FAE-020 kèm gợi ý cụm. 2. FAE INSERT `access_positions` (unique partial theo cụm). 3. Trùng → áp `clusterPolicy`, ghi tín hiệu `MULTI_ACCOUNT_POSITION`. 4. MOD-04 tạo hold → API-FAE-027 đối chiếu `queueEntryId` ↔ `user_id` của vị trí; lệch → từ chối + tín hiệu |
| Alternative Flow | A1. Vị trí đầu tiên của cụm kết thúc (rời hàng/hết hạn) → vị trí `DEMOTED` kế tiếp không tự đôn (thứ tự đã công bố không đổi). A2. Chính chủ đổi mạng/thiết bị (EC-FAE-024) |
| Exception Flow | E1. Không có gợi ý cụm (khách vãng lai chưa đăng nhập) → chỉ áp tầng một-tài-khoản của MOD-05. E2. Hạ vị trí nhầm (gia đình dùng chung thiết bị) → khiếu nại `POSITION_DEMOTION` (FEAT-FAE-018) |
| Validation | `clusterPolicy` ∈ {`DEMOTE`, `REJECT`, `FLAG_ONLY`}; hash 64 hex |
| Permissions | Internal; xem cụm: PERM-FAE-021 |
| Màn hình liên quan | SCR-FAE-012, SCR-FAE-006 |
| API dự kiến | API-FAE-020, API-FAE-027 (mở rộng) |
| Dependencies | MOD-05 WRM (FEAT-WRM-008, FEAT-WRM-012), MOD-04 BKG, MOD-01 ACC (số điện thoại đã xác minh) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-042, AC-FAE-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FAE-020 — So sánh hiệu quả chính sách công bằng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Policy Effectiveness Comparison |
| Mô tả | So sánh 2–6 chính sách trên cùng bộ chỉ số FEAT-FAE-010: chính sách thật đã `CLOSED` (các đợt/sự kiện trong phạm vi người xem) và/hoặc run mô phỏng (FEAT-FAE-009). Chuẩn hóa theo **tỷ lệ cầu/cung** (số người tham gia / số vé) và quy mô; hiển thị cảnh báo "so sánh quan sát — không phải thí nghiệm có đối chứng" khi trộn sự kiện khác nhau. Chỉ số gồm: tỷ lệ thành công theo nhóm, Jain, Gini, tỷ trọng top 1%, thời gian chờ trung bình, tỷ lệ từ chối, tỷ lệ cảnh báo nhầm, tỷ lệ thành công của bot (chỉ mô phỏng) |
| Mục đích | Biết chính sách nào hiệu quả hơn bằng số liệu, làm đầu vào cho lần mở bán sau |
| Actor | Analyst, Organizer (tổ chức mình), Operator |
| Điều kiện trước | Mỗi policy có báo cáo đóng băng (`CLOSED`) hoặc run `COMPLETED` |
| Điều kiện sau | Bảng so sánh; có thể xuất qua khung báo cáo MOD-11 |
| Input | `policyIds[]` (2–6), `runIds[]?`, `normalize=demandRatio` |
| Output | `{ items:[{policyId|runId, strategy, demandRatio, metrics{}}], caveats[] }` |
| Business Rules | BR-FAE-039, BR-FAE-017 |
| Main Flow | 1. Chọn policy/run (SCR-FAE-019). 2. API-FAE-046. 3. FAE đọc `fairness_report` đóng băng — không tính lại từ dữ liệu thô. 4. Hiển thị bảng + biểu đồ |
| Alternative Flow | A1. Policy chưa `CLOSED` → loại khỏi so sánh, báo lý do |
| Exception Flow | E1. < 2 mục hợp lệ → 422 `FAE_COMPARISON_INVALID`. E2. Policy ngoài phạm vi → 404 |
| Validation | 2 ≤ số mục ≤ 6; cùng đơn vị đo |
| Permissions | PERM-FAE-030 |
| Màn hình liên quan | SCR-FAE-019, SCR-FAE-002 |
| API dự kiến | API-FAE-046 |
| Dependencies | FEAT-FAE-009, FEAT-FAE-010; MOD-11 AIM (xuất báo cáo) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-FAE-044 |
| Implementation Status | ⬜ Not Started (Planned) |
