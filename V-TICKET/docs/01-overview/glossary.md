# Glossary — V-TICKET 2.0

> Thuật ngữ dùng chung trong toàn bộ tài liệu. Tên thực thể, trạng thái và giá trị mặc định khớp với
> [domain-model.md](../08-system-design/domain-model.md) (nguồn gốc). Khi có khác biệt, domain-model.md đúng.
> Cột "Tham chiếu" chỉ module sở hữu hoặc tài liệu định nghĩa gốc.

## 1. Sự kiện, địa điểm, sơ đồ ghế

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 1 | Sự kiện | Event | Chương trình được bán vé (concert, kịch, trận đấu, suất chiếu, hội nghị…) thuộc một tổ chức. 14 trạng thái theo đặc tả v2: `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`, `POSTPONED`, `CANCELLED`, `REFUND_PROCESSING`; các trạng thái bán được tổng hợp từ suất diễn | EVT, bảng `events`; domain-model §3.1 |
| 2 | Suất diễn | Performance | Một lần diễn ra cụ thể của sự kiện (ngày giờ, địa điểm), gắn một phiên bản sơ đồ ghế. Trạng thái: `SCHEDULED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `COMPLETED`, `POSTPONED`, `CANCELLED` | EVT, `performances` |
| 3 | Hết vé | Sold out | **Thuộc tính dẫn xuất** của suất diễn khi không còn ghế `AVAILABLE`; không phải trạng thái | EVT |
| 4 | Địa điểm | Venue | Nơi tổ chức (nhà hát, sân vận động), thuộc một tổ chức | EVT, `venues` |
| 5 | Tổ chức | Organization | Đơn vị ban tổ chức hoặc chủ địa điểm; phạm vi dữ liệu của ORGANIZER, VENUE_MANAGER… | ACC, `organizations` |
| 6 | Hạng vé | Ticket Tier | Nhóm giá/quyền lợi (VIP, Standard…) ánh xạ tới khu hoặc ghế | EVT, `ticket_tiers` |
| 7 | Đợt mở bán | Sales Phase / Sale Campaign | Khoảng thời gian bán cho một nhóm đối tượng (presale, thành viên, general…), có quota theo đợt và có thể chuyển vé còn lại sang đợt sau; phát `catalog.sales_phase.opened` / `catalog.sales_phase.closed` | EVT, `sales_phases` (FEAT-EVT-031) |
| 8 | Chính sách sự kiện | Event Policy | Tham số cấu hình theo sự kiện: hold TTL, số vé tối đa/đơn, chính sách hoàn | EVT, `event_policies` |
| 9 | Sơ đồ ghế | Seat Map | Bố cục không gian khu, hàng, ghế và phần tử của một địa điểm | MAP, `seat_maps` |
| 10 | Phiên bản sơ đồ ghế | Seat Map Version | Bản chụp của sơ đồ: `DRAFT` → `PUBLISHED` → `ARCHIVED`; bản `PUBLISHED` bất biến (INV-008) | MAP, `seat_map_versions` |
| 11 | Khu | Section | Vùng ghế trên sơ đồ (ví dụ khu A, khán đài B) | MAP, `map_sections` |
| 12 | Hàng | Row | Dãy ghế trong một khu, có thứ tự | MAP, `map_rows` |
| 13 | Ghế (sơ đồ) | Map Seat | Ghế vật lý trên phiên bản sơ đồ, có tọa độ, nhãn, thuộc tính accessibility, vùng giá và trạng thái mặc định khi khởi tạo tồn kho | MAP, `map_seats` |
| 13a | Ghế hạn chế tầm nhìn | Restricted / Obstructed View | **Thuộc tính** của ghế trong sơ đồ (`map_seats.view_restriction`), không phải trạng thái: ghế vẫn bán được kèm cảnh báo, có thể có giá riêng; MOD-04 chụp lại thành `performance_seats.view_restricted` khi khởi tạo tồn kho. Cột cũ `is_obstructed_view` Deprecated (ADR-014) | MAP; spec-v2-mapping §3.1 |
| 14 | Phần tử sơ đồ | Map Element | Sân khấu, lối đi, cột, vật cản — dùng để tính khoảng cách, góc nhìn | MAP, `map_elements` |
| 15 | Ghế theo suất diễn | Performance Seat | Bản ghi tồn kho của một ghế trong một suất diễn — **nguồn sự thật** trạng thái ghế (D-002). 8 trạng thái: `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`. Khách hàng chỉ thấy 4 nhóm (Còn trống / Đang được giữ / Đã bán / Không bán); role nội bộ thấy đủ 8 | BKG, `performance_seats`; domain-model §3.4 |
| 15a | Ghế đang thanh toán | `PAYMENT_PENDING` (seat) | Ghế thuộc hold đang ở trạng thái `PAYMENT_PENDING`; không bị job hết hạn thu hồi trong grace period | BKG |
| 15b | Ghế bảo trì | `MAINTENANCE` | Ghế hỏng/đang bảo trì, không bán; thay cho cách ghi `BLOCKED` với lý do che khuất/không dùng được ở bản trước | BKG, MAP (trạng thái mặc định) |
| 15c | Ghế để dành | `RESERVED` | Ghế không bán công khai (vé mời, nhà tài trợ, nội bộ); chỉ phát hành qua luồng vé mời (đơn 0 đồng `COMPLIMENTARY` hoặc `INTERNAL`) | BKG (`reserved_for`), EVT `event_invitations` |
| 15d | Ghế giữ cho phục hồi | `RECOVERY_HOLD` | Ghế thay thế đang được giữ cho phương án phục hồi MOD-12 bằng hold loại `RECOVERY`; thay cho lý do khóa cũ của bản trước (đã bỏ, Deprecated theo ADR-014) | BKG ← RCV |
| 16 | Khóa ghế | Seat Block | Đưa ghế sang `BLOCKED` với `block_reason` ∈ `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND`. Hai lý do khóa của bản trước đã bỏ: ghế che khuất → thuộc tính `view_restriction`; ghế giữ cho phục hồi → trạng thái `RECOVERY_HOLD` | BKG |
| 17 | Canvas 2D | Canvas 2D | API vẽ 2D của trình duyệt dùng để render sơ đồ đến 50.000 ghế (mục tiêu nghiên cứu, PoC-03) | ADR-006 |

## 2. Đặt vé, thanh toán, vé

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 18 | Giữ ghế | Seat Hold | Quyền tạm thời trên một hoặc nhiều ghế trong thời hạn TTL. Trạng thái: `ACTIVE` → `PAYMENT_PENDING` → `CONVERTED`; hoặc `RELEASED`, `EXPIRED`. Loại: `CUSTOMER`, `RECOVERY` (ghế ở `RECOVERY_HOLD`), `ALLOCATION` (ghế ở `HELD`). Giỏ hàng = hold `CUSTOMER` `ACTIVE` | BKG, `seat_holds` |
| 19 | Thời hạn giữ ghế | Hold TTL | Thời gian hold `ACTIVE` tồn tại; mặc định 300 giây (`hold.ttl_seconds`) | domain-model §5 |
| 20 | Thời gian ân hạn thanh toán | Payment Grace Period | Thời gian thêm cho hold `PAYMENT_PENDING` khi cổng thanh toán chưa phản hồi; đề xuất 120 giây (quyết định mở) | PAY, `payment.grace_seconds` |
| 21 | Đơn hàng | Order | Yêu cầu mua các ghế đã giữ của **một** suất diễn (INV-014). Trạng thái: `PENDING_PAYMENT`, `PAID`, `PARTIALLY_REFUNDED`, `REFUNDED`, `CANCELLED`, `EXPIRED` | BKG, `orders` |
| 21a | Đơn 0 đồng | Zero-total Order | Đơn có tổng tiền 0 (vé miễn phí, vé mời từ ghế `RESERVED`, đơn được giảm toàn bộ) đi thẳng `PENDING_PAYMENT → PAID` **không qua thanh toán**; không vi phạm INV-004 vì không có payment nào (quyết định D7) | BKG, `orders.order_type` |
| 22 | Số vé tối đa mỗi đơn | Max tickets per order | Giới hạn mặc định 6 (`order.max_tickets`), cấu hình theo sự kiện | domain-model §5 |
| 23 | Bán trùng | Double-selling | Một ghế thuộc hai hold hiệu lực, hai đơn `PAID` hoặc hai vé hợp lệ; bị cấm tuyệt đối (INV-001, INV-002) | BKG |
| 24 | Thanh toán | Payment | Giao dịch trả tiền cho đơn: `PENDING` → `SUCCEEDED` / `FAILED` / `CANCELLED`; mỗi đơn tối đa một payment `SUCCEEDED` (INV-004) | PAY, `payments` |
| 25 | Lượt thanh toán | Payment Attempt | Một lần gọi tới provider (mô phỏng) trong một payment | PAY, `payment_attempts` |
| 26 | Provider thanh toán mô phỏng | Simulated Payment Provider | Thành phần giả lập cổng thanh toán (thành công, thất bại, timeout, webhook trùng); không có tiền thật | ADR-013 |
| 27 | Hoàn tiền | Refund | Trả lại tiền cho đơn: `REQUESTED` → `PENDING_APPROVAL` → `APPROVED` → `PROCESSING` → `SUCCEEDED`; hoặc `REJECTED`, `FAILED`. Tổng hoàn ≤ tổng đã trả (INV-005) | PAY, `refunds` |
| 28 | Lô hoàn tiền | Refund Batch | Nhóm refund xử lý hàng loạt (mục tiêu nghiên cứu 10.000 giao dịch), chạy lại không tạo trùng | PAY, `refund_batches` |
| 29 | Ví mô phỏng | Simulated Wallet | Số dư người dùng trong hệ thống, không âm (INV-015) | PAY, `wallets` |
| 29a | Khoản giữ trên ví | Wallet Hold | Số tiền tạm giữ trên ví (`ACTIVE` → `CAPTURED` / `RELEASED` / `EXPIRED`), ví dụ phí chuyển nhượng vé được giữ khi người gửi yêu cầu, thu khi người nhận chấp nhận, nhả khi bị từ chối/hết hạn (quyết định D6) | PAY, `wallet_holds` |
| 30 | Sổ cái kép | Double-entry Ledger | Mô hình kế toán: mỗi bút toán có tổng Nợ = tổng Có; không sửa/xóa, chỉ đảo bút toán (INV-003) | PAY, `ledger_accounts` |
| 31 | Bút toán / Dòng hạch toán | Journal Entry / Ledger Posting | Một nghiệp vụ kế toán (entry) gồm nhiều dòng ghi Nợ/Có (posting) | PAY, `journal_entries`, `ledger_postings` |
| 32 | Đối soát | Reconciliation | So khớp payment, refund, sổ cái và đơn hàng để phát hiện sai lệch; phát `payment.reconciliation.discrepancy_found` khi có chênh lệch | PAY, `reconciliation_runs` |
| 32a | Thanh quyết toán | Settlement | Chốt số tiền phải trả cho ban tổ chức sau sự kiện (doanh thu trừ phí, hoàn tiền), cần phê duyệt qua engine MOD-01 (loại `SETTLEMENT`); hoàn tất phát `payment.settlement.completed` | PAY, `settlements`, `settlement_lines` |
| 32b | Thanh toán thiếu vé | Orphan Payment | Thanh toán `SUCCEEDED` cho đơn đã `PAID` nhưng thiếu vé hợp lệ; phát `payment.payment.orphaned` để xử lý (WF-GEN-015). Thanh toán muộn cho đơn `EXPIRED`/`CANCELLED` là `LATE_PAYMENT`, tự hoàn theo WF-GEN-014 và **không** phát sự kiện này | PAY, TKT, TTM |
| 33 | Vé | Ticket | Quyền vào cửa cho một ghế (hoặc một chỗ khu đứng) của một suất diễn. Trạng thái: `ISSUED`, `CHECKED_IN`, `LOCKED` (`lock_reason` ∈ `RESALE`, `TRANSFER`, `RECOVERY`; “vé đang chuyển nhượng” của đặc tả = `LOCKED` với `TRANSFER`/`RESALE`), `VOIDED` (có vé thay thế), `REVOKED` (không có vé thay thế) | TKT, `tickets` |
| 34 | Chủ sở hữu vé | Ticket Ownership | Người giữ vé hiện tại (đúng một — INV-007) và lịch sử sở hữu | TKT, `ticket_ownerships` |
| 35 | Soát vé / Check-in | Check-in | Xác nhận vé tại cổng; mỗi vé chỉ một lần thành công/suất diễn trừ khi bật re-entry (INV-006) | TKT, `checkins` |
| 36 | Cổng | Gate | Điểm soát vé được phân công cho STAFF | TKT, `gates` |
| 37 | Phân công nhân viên | Staff Assignment | Gán STAFF vào sự kiện/suất diễn/cổng, có thời hạn | TKT, `staff_assignments` |
| 38 | Chuyển nhượng / tặng vé | Ticket Transfer / Gift | Đổi chủ vé có bước người nhận chấp nhận: vé `LOCKED(TRANSFER)` trong lúc chờ, khi chấp nhận vé cũ `VOIDED` và phát hành vé mới cho người nhận. Chính sách chuyển nhượng (`transfer.*`) do MOD-10 sở hữu qua `TransferPolicyService`; MOD-09 dùng giao diện tối thiểu từ Phase 2 (D5) | TKT, `ticket_transfers`; RSL |
| 39 | Niêm yết bán lại | Resale Listing | Vé được rao bán lại trên nền tảng: `ACTIVE`, `RESERVED`, `SOLD`, `CANCELLED`, `EXPIRED`; giá tối đa mặc định 1,10 × giá gốc | RSL, `resale_listings` |

## 3. Phân phối và hàng đợi

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 40 | Phòng chờ ảo | Virtual Waiting Room | Lớp điều tiết đặt trước luồng mua vé, chỉ cho một số người vào mỗi đơn vị thời gian | WRM, `queue_rooms` |
| 41 | Hàng đợi trước giờ mở bán | Pre-queue | Giai đoạn thu nhận người dùng trước giờ mở; tại giờ mở, vị trí được xáo ngẫu nhiên để người đến sớm không có lợi thế | WRM, FAE |
| 42 | Lượt xếp hàng | Queue Entry | Một người trong hàng đợi: `WAITING` → `ADMITTED` → `USED`; hoặc `ABANDONED`, `REJECTED`, `EXPIRED`; MOD-05 bổ sung `SKIPPED` (lỡ lượt, có thể gọi lại) | WRM, `queue_entries` |
| 43 | Token vào bán | Admission Token | Token có chữ ký cấp cho người được vào, hạn mặc định 600 giây; bắt buộc khi tạo hold trong suất diễn có phòng chờ | WRM, `admission_tokens` |
| 44 | Rút thăm | Lottery Draw | Chọn ngẫu nhiên có kiểm toán người được quyền mua; kết quả đã công bố không thể sửa | FAE, `lottery_draws` |
| 45 | Hạn ngạch | Quota Bucket | Số ghế dành cho nhóm đối tượng (accessibility, fan club, nhà tài trợ) | FAE, `quota_buckets` |
| 46 | Truy cập công bằng | Fair Access | Nguyên tắc cơ hội mua không phụ thuộc tốc độ mạng, số tab hay bot | FAE |

## 4. Tối ưu và thuật toán

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 47 | Ghế liền nhau | Contiguous Seats | k ghế kề nhau trong cùng hàng (hoặc theo định nghĩa kề của sơ đồ) không bị lối đi/vật cản chen giữa | SSA |
| 48 | Ghế tốt nhất còn trống | Best Available | Chế độ hệ thống tự chọn ghế theo hàm điểm thay vì khách tự chọn | SSA |
| 49 | Phân bổ ghế thông minh | Smart Seat Allocation | Chọn k ghế tốt nhất cho **một** nhóm theo điểm đa tiêu chí và ràng buộc | MOD-06 |
| 50 | Tối ưu ghế toàn cục | Global Seat Optimization | Phân bổ **nhiều** nhóm cùng lúc để tối đa lấp đầy, tối thiểu ghế lẻ | MOD-15 |
| 51 | Chấm điểm đa tiêu chí | Multi-criteria Scoring | Hàm điểm có trọng số: Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility | SSA, REC |
| 52 | Ràng buộc cứng / mềm | Hard / Soft Constraint | Cứng: phải thỏa (số vé, hạng vé, ngân sách, accessibility, liền nhau). Mềm: ưu tiên (trung tâm, góc nhìn, sở thích) | SSA |
| 53 | Ghế lẻ | Orphan Seat | Ghế `AVAILABLE` bị kẹp giữa ghế không khả dụng/biên hàng nên chỉ bán được cho khách đi một mình | GSO, FRG |
| 54 | Tỷ lệ ghế lẻ | Orphan Seat Rate | Số ghế lẻ / số ghế `AVAILABLE` — chỉ số chính của GSO | [objectives.md](objectives.md) KPI-07 |
| 55 | Phân mảnh ghế | Seat Fragmentation | Mức độ ghế trống bị chia thành các đoạn ngắn; đo bằng fragmentation snapshot | FRG, `fragmentation_snapshots` |
| 56 | Tỷ lệ lấp đầy | Occupancy Rate | Ghế `SOLD` / ghế bán được (không tính `BLOCKED`) | KPI-06 |
| 57 | Gợi ý ghế có giải thích | Explainable Seat Recommendation | Gợi ý ghế kèm đóng góp từng tiêu chí vào điểm, giúp khách hiểu lý do | MOD-18, `recommendation_logs` |
| 58 | Cửa sổ trượt + tổng tiền tố | Sliding Window + Prefix Sum | Kỹ thuật nâng cấp (I1) tìm k ghế liền nhau có tổng điểm tốt nhất trên một hàng trong O(n); baseline MVP là quét cửa sổ B1′, chỉ dùng prefix sum khi p95 đo được > 50 ms (ADR-009 Proposed) | [seat-selection.md](../11-algorithms/seat-selection.md) |
| 59 | Quy hoạch nguyên tuyến tính | Integer Linear Programming (ILP) | Mô hình tối ưu chính xác, giải bằng OR-Tools để đối chiếu heuristic | GSO |
| 60 | Timeout + fallback | Timeout + Fallback Greedy | Thuật toán tối ưu bị cắt khi quá thời gian, trả kết quả greedy để không chặn đặt vé (rủi ro R05) | SSA, GSO |
| 61 | Ghép cặp hai phía | Bipartite Matching / Hungarian | Ghép khách bị ảnh hưởng với ghế thay thế tối thiểu chi phí | RCV, PoC-06 |
| 62 | Luồng cực đại chi phí cực tiểu | Min-Cost Max-Flow | Mô hình đồ thị tái phân bổ nhiều ghế, ràng buộc sức chứa khu | RCV, PoC-06 |
| 63 | Định giá động | Dynamic Pricing | Điều chỉnh giá theo tỷ lệ lấp đầy, tốc độ bán, ghế còn lại, thời gian tới sự kiện, trong giới hạn trần/sàn; chính sách giá (`pricing_policies`) phải được phê duyệt trước khi áp dụng; có khóa giá khi khách đã giữ ghế | PRC, `pricing_policies`, `price_adjustments` |
| 63a | Khuyến mãi / mã giảm giá | Promotion / Voucher | **Cấu hình** chương trình và mã ở MOD-02 (`promotions`, `vouchers`); **áp dụng** (kiểm tra điều kiện, tính giảm, ghi lượt dùng trong `voucher_redemptions`, `pricing_usage_counters`) ở MOD-07 | EVT, PRC; spec-v2-mapping §5 |
| 64 | Khóa giá | Price Lock | Giá được cố định cho hold/đơn để không đổi giữa chừng | PRC, `price_locks` |

## 5. Mô phỏng và phục hồi

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 65 | Bản sao số sự kiện | Event Digital Twin | Mô hình mô phỏng một đợt mở bán/suất diễn (sơ đồ, hành vi, chính sách, sự cố) chạy trên dữ liệu tách biệt | MOD-19 |
| 66 | Mô phỏng sự kiện rời rạc | Discrete-event Simulation (DES) | Mô phỏng tiến theo hàng đợi sự kiện có thời gian, không theo nhịp đồng hồ thật | TWN |
| 67 | Mô phỏng tất định | Deterministic Simulation | Cùng random seed + cùng input → cùng kết quả (PoC-07, KPI-12) | TWN |
| 68 | Random seed | Random Seed | Giá trị khởi tạo PRNG để tái lập kịch bản | TWN, LAB |
| 69 | Kịch bản mô phỏng | Simulation Scenario | Tập tham số hành vi, chính sách, sự cố; lần chạy: `CREATED` → `RUNNING` ↔ `PAUSED` → `COMPLETED`, hoặc `CANCELLED`, `FAILED` | TWN, `sim.scenarios`, `sim.runs` |
| 70 | Sự cố | Incident | Sự kiện vận hành ảnh hưởng ghế/vé đã bán: `REPORTED` → `ASSESSING` → `PLANNING` → `RESOLVING` → `RESOLVED` → `CLOSED`, hoặc `DISMISSED` | RCV, `incidents` |
| 71 | Phân tích tác động | Impact Assessment | Xác định ghế, đơn, khách, nhóm bị ảnh hưởng bởi sự cố | RCV, `impact_assessments` |
| 72 | Phương án phục hồi | Recovery Plan | Tập phương án tái xếp/hoàn tiền: `DRAFT` → `SIMULATED` → `PENDING_APPROVAL` → `APPROVED` → `EXECUTING` → `COMPLETED`; hoặc `REJECTED`, `FAILED`, `SUPERSEDED`. Phê duyệt qua `approval_requests` (loại `RECOVERY_PLAN`); bảng phê duyệt riêng của RCV ở bản trước Deprecated | RCV, `recovery_plans` |
| 73 | Chiến lược phục hồi | Recovery Strategy | Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced | RCV |
| 74 | Đề nghị phục hồi | Recovery Offer | Đề nghị gửi từng khách: `OFFERED` → `ACCEPTED` / `DECLINED` / `EXPIRED`; hết hạn áp dụng hành động mặc định đã duyệt (mặc định hoàn tiền); hạn mặc định 24 giờ, ≥ 2 giờ trước giờ diễn | RCV, `recovery_offers` |
| 75 | Diễn tập khô | Dry-run | Chạy thử phương án phục hồi/phân bổ trước khi phê duyệt, không đổi dữ liệu thật. Trước Phase 5 dùng dry-run nội bộ MOD-12 / dry-run MOD-15; mô phỏng MOD-19 là tùy chọn từ Phase 5 (quyết định D4) | RCV, GSO, TWN |
| 76 | Phiên phát lại | Replay Session | Tái dựng trạng thái từ event log tại một thời điểm để điều tra | TTM, `replay_sessions` |
| 77 | Ảnh chụp trạng thái | State Snapshot | Trạng thái aggregate tại một thời điểm, giúp replay nhanh | TTM, `state_snapshots` |
| 78 | Giao dịch bù trừ | Compensating Transaction | Giao dịch đảo/sửa sai có lý do, phê duyệt (SOD-06) và audit — thay cho sửa/xóa dữ liệu | TTM, `compensations` |

## 6. Kiến trúc, nhất quán, bảo mật

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 79 | Kiến trúc đơn khối mô-đun | Modular Monolith | Một ứng dụng triển khai, chia module theo bounded context, ranh giới rõ | ADR-001 |
| 80 | Ngữ cảnh giới hạn | Bounded Context | Ranh giới mô hình domain (Identity, Catalog, Venue & Layout, Inventory & Booking, Allocation, Payment, Ticketing, Recovery, Simulation…) | [bounded-context.md](../08-system-design/bounded-context.md) |
| 81 | Sự kiện miền | Domain Event | Bản ghi bất biến về điều đã xảy ra, tên `<context>.<aggregate>.<past_verb>` (ví dụ `booking.hold.created`); lưu append-only (INV-013) | `domain_events` |
| 82 | Transactional Outbox | Transactional Outbox | Ghi sự kiện cần phát vào bảng outbox **trong cùng transaction** với thay đổi nghiệp vụ, rồi worker phát đi — tránh mất/thừa sự kiện | ADR-007, `outbox_messages` |
| 83 | Saga | Saga | Chuỗi bước nghiệp vụ liên module (hold → order → payment → ticket) mà mỗi bước có hành động bù trừ khi bước sau thất bại | [consistency-strategy.md](../08-system-design/consistency-strategy.md) |
| 84 | Idempotency | Idempotency | Gửi lại cùng request cho cùng kết quả, không tạo bản ghi trùng; dùng header `Idempotency-Key` cho tạo hold, tạo đơn, thanh toán, hoàn tiền | `idempotency_records`, PoC-02 |
| 85 | Khóa lạc quan | Optimistic Locking | Cột `version` tăng mỗi lần cập nhật; cập nhật thất bại nếu version đã đổi | `performance_seats.version` |
| 86 | Cập nhật có điều kiện | Conditional Update | `UPDATE … WHERE status='AVAILABLE'` trong một transaction để chỉ một request giành được ghế | ADR-012 |
| 87 | Bất biến nghiệp vụ | Business Invariant | Điều kiện luôn đúng, không role nào vượt qua (INV-001..INV-015) | [business-invariants.md](../03-business-analysis/business-invariants.md) |
| 88 | Quy tắc nghiệp vụ | Business Rule | Quy tắc có thể có ngoại lệ được phê duyệt, mã `BR-<CODE>-NNN` | [business-rules.md](../03-business-analysis/business-rules.md) |
| 89 | Chính sách cấu hình | Configurable Policy | Tham số nghiệp vụ có mặc định, đổi theo cấu hình (hold TTL, max vé/đơn…) | domain-model §5 |
| 90 | Phân quyền theo phạm vi | Scoped RBAC | Role gán kèm phạm vi `PLATFORM`, `ORGANIZATION`, `VENUE`, `EVENT`/`PERFORMANCE` | [role-overview.md](../05-roles-permissions/role-overview.md) |
| 91 | Tách biệt nhiệm vụ | Separation of Duties (SoD) | Người đề xuất, người duyệt, người thực thi là khác nhau (SOD-01..07) | role-overview §4 |
| 92 | Truy cập khẩn cấp | Break-glass | Super Admin truy cập khẩn cấp có lý do, tối đa 60 phút (đề xuất), cảnh báo và audit | role-overview §5 |
| 93 | Nhật ký kiểm toán | Audit Log | Ghi hành động nhạy cảm (ai, lúc nào, tài nguyên, trước/sau, lý do, kết quả), append-only; mọi module ghi qua `AuditService`, tra cứu/xuất qua MOD-20 | shared kernel `audit_logs` |
| 94 | Refresh token xoay vòng | Rotating Refresh Token | Refresh token dùng một lần, cấp mới mỗi lần làm mới, lưu cookie httpOnly | ADR-011 |
| 95 | Kiểm chứng khái niệm | Proof of Concept (PoC) | Thử nghiệm nhỏ trước khi chốt thiết kế: PoC-01..03 ở Phase 0; PoC-04/05 đầu Phase 3; PoC-06 đầu Phase 4; PoC-07 đầu Phase 5 | [mindmap](../mindmap/v-ticket.md), [roadmap.md](../17-planning/roadmap.md) |
| 96 | Bản ghi quyết định kiến trúc | Architecture Decision Record (ADR) | Tài liệu ghi bối cảnh, lựa chọn, hệ quả của quyết định kiến trúc | [18-decisions](../18-decisions/README.md) |
| 97 | Mục tiêu benchmark | Benchmark Target | Con số quy mô cần chứng minh (50.000 ghế…); **không phải kết quả đã đạt** | [objectives.md](objectives.md) |

## 7. Bổ sung theo đặc tả v2 (chức năng dùng chung, portal, lộ trình)

| # | Tiếng Việt | English | Định nghĩa | Tham chiếu |
|---|---|---|---|---|
| 98 | Yêu cầu phê duyệt | Approval Request | Bản ghi trong engine phê duyệt chung: module nghiệp vụ tạo yêu cầu với `subject_type`/`subject_id` (ví dụ `EVENT_REVIEW`, `SEAT_MAP_CHANGE`, `PRICING_POLICY`, `REFUND_BATCH`, `SETTLEMENT`, `RECOVERY_PLAN`, `TWIN_CONFIG_PROMOTION`), giữ đối tượng ở `PENDING_APPROVAL` và phản ứng với `identity.approval.approved`/`rejected`. Trạng thái yêu cầu: `PENDING` → `APPROVED` / `REJECTED` / `CANCELLED` / `EXPIRED`; có thể nhiều cấp (`approval_steps`); người đề xuất không tự duyệt | ACC, `approval_requests`, `approval_policies`, `approval_steps` (FEAT-ACC-028, FEAT-ACC-029) |
| 99 | Trung tâm thông báo | Notification Center | Dịch vụ gửi thông báo in-app, email, SMS mô phỏng, push theo template; module nghiệp vụ cung cấp template và phát domain event, Notification Service tiêu thụ, render, gửi và gửi lại khi lỗi (`notification.delivery.failed`). Tùy chọn nhận thông báo của người dùng thuộc MOD-01 | OPS, `notification_templates`, `notifications`, `notification_deliveries`; ACC `notification_preferences` |
| 100 | Yêu cầu hỗ trợ | Support Case | Yêu cầu hỗ trợ/khiếu nại của khách (thanh toán, vé, chuyển nhượng): `NEW` → `ASSIGNED` → `IN_PROGRESS` ↔ `WAITING_CUSTOMER` → `RESOLVED` → `CLOSED`, có `ESCALATED`, `CANCELLED`; khiếu nại thanh toán chuyển Accountant | TKT, `support_cases`, `support_messages`, `support_attachments` (FEAT-TKT-022..027) |
| 101 | Khung báo cáo | Report Framework | Định nghĩa báo cáo, lần chạy và file xuất (CSV/Excel/PDF) dùng chung; dashboard nghiệp vụ vẫn thuộc từng module | AIM, `report_definitions`, `report_runs`, `report_exports` |
| 102 | Chuyển cấu hình mô phỏng sang sự kiện thật | Digital Twin Config Promotion | Đẩy cấu hình đã được đánh giá trong Digital Twin (giá, sơ đồ, chiến lược) sang sự kiện thật; bắt buộc phê duyệt (loại `TWIN_CONFIG_PROMOTION`), phát `twin.config.promotion_requested`. Trạng thái: `PENDING_APPROVAL` → `APPROVED` → `APPLIED` / `APPLY_FAILED`; hoặc `REJECTED`, `CANCELLED`, `EXPIRED` | TWN, `sim.config_promotions` (FEAT-TWN-022) |
| 103 | Yêu cầu đổi sơ đồ sau mở bán | Seat Map Change Request | Thay đổi sơ đồ đã gắn suất diễn đang bán: cần phê duyệt và phân tích tác động phục hồi; phát `venue.seat_map_version.change_requested` (WF-GEN-021) | MAP, `seat_map_change_requests` |
| 104 | Vé mời | Invitation | Vé phát hành từ ghế `RESERVED` cho khách mời/nhà tài trợ/nội bộ qua đơn 0 đồng | EVT `event_invitations`, BKG (FEAT-BKG-029) |
| 105 | Portal | Portal | Khu vực giao diện theo nhóm người dùng trong cùng một frontend: Customer Portal `/`, Organizer Portal `/organizer/...`, Staff Portal `/staff/...`, Finance Portal `/finance/...`, Operations Center `/ops/...`, Admin Portal `/admin/...`. Portal chỉ tổ chức giao diện; quyền vẫn kiểm tra ở backend | spec-v2-mapping §7 |
| 106 | Phase | Phase | Giai đoạn phát triển theo đặc tả v2 §X: Phase 1 nền tảng quản lý, Phase 2 bán vé, Phase 3 tối ưu chỗ ngồi, Phase 4 nghiệp vụ nâng cao, Phase 5 nghiên cứu chuyên sâu; thêm Phase 0 (tài liệu, nền tảng kỹ thuật, PoC rủi ro cao). Thay cho nhãn MVP/P1/P2 của mindmap gốc | [roadmap.md](../17-planning/roadmap.md) |
| 107 | Lát cắt tối thiểu | Minimal Slice | Phần nhỏ của một module được làm sớm hơn phase chính thức để phase trước chạy được (ví dụ bảng giá tĩnh và voucher cơ bản của MOD-07 ở Phase 2) | spec-v2-mapping §2, [mvp-scope.md](../17-planning/mvp-scope.md) |
| 108 | Luồng nghiệp vụ liên module | Cross-module Workflow | 30 luồng `WF01`…`WF30` của đặc tả, mã `WF-GEN-001`…`WF-GEN-030` | [07-workflows](../07-workflows/README.md) |
| 109 | Module điểm nhấn | Highlight Module | 8 module đặc tả v2 §XI đề xuất đầu tư chiều sâu (RCV, GSO, TWN, MAP, FRG, TTM, SSA, FAE) — là **đề xuất**, chưa chứng minh là độc quyền trên thị trường | [product-vision.md](product-vision.md) §5 |
