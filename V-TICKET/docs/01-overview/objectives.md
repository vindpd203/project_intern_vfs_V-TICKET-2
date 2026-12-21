# Objectives — V-TICKET 2.0

> Mục tiêu nghiệp vụ, mục tiêu kỹ thuật và chỉ số thành công đo được.
> **Mọi con số quy mô dưới đây là mục tiêu nghiên cứu/benchmark, CHƯA đạt được.** Chưa có số đo benchmark.
> Mã `BO-NN` (business objective), `TO-NN` (technical objective), `KPI-NN` chỉ dùng trong tài liệu tổng quan để tham chiếu.

## 1. Mục tiêu nghiệp vụ (Business Objectives)

| Mã | Mục tiêu | Vấn đề liên quan | Module | Cách chứng minh |
|---|---|---|---|---|
| BO-01 | Bán vé có ghế đánh số end-to-end: sự kiện → suất diễn → giữ ghế → đơn → thanh toán mô phỏng → vé → check-in | VĐ-02 | EVT, MAP, BKG, PAY, TKT | Kịch bản E2E Playwright chạy qua toàn luồng |
| BO-02 | Phân phối vé công bằng khi cầu vượt cung: hàng đợi có thứ tự, không ưu tiên người F5 nhanh hay bot | VĐ-01 | WRM, FAE | Mô phỏng phân bố cơ hội mua theo thời điểm vào pre-queue |
| BO-03 | Xếp nhóm ngồi liền nhau và giảm ghế lẻ | VĐ-03, VĐ-04 | SSA, GSO, FRG | So sánh orphan rate, group satisfaction với baseline trên cùng seed. Đây là đánh giá thuật toán trên mô phỏng, không kết luận về sở thích người mua. Nghiên cứu người dùng theo [product-vision.md](product-vision.md) chỉ chạy khi PO duyệt (OD-REM-08), chưa có kết quả |
| BO-04 | Cho BTC thử chính sách bán vé trước khi mở bán | VĐ-05 | TWN, PRC | Báo cáo so sánh ≥ 2 kịch bản chính sách trên cùng seed |
| BO-05 | Xử lý sự cố đóng khu ghế / đổi sơ đồ sau khi bán có quy trình: phân tích tác động → phương án → phê duyệt → khách xác nhận → phát hành lại/hoàn tiền | VĐ-06 | RCV, GSO, PAY, TKT | Demo kịch bản "đóng một khu ghế" end-to-end (Phase 4), mở rộng các loại sự cố của đặc tả v2 §12.2 |
| BO-06 | Mọi giao dịch tiền và vé truy vết được, sai sót sửa bằng giao dịch bù trừ có phê duyệt | VĐ-07 | PAY, TTM | Replay event log tái dựng đúng trạng thái một đơn |

## 2. Mục tiêu kỹ thuật (Technical Objectives)

### 2.1. Mục tiêu quy mô — **mục tiêu nghiên cứu, chưa đạt**

| Mã | Mục tiêu nghiên cứu | Giá trị mục tiêu | Loại | Kiểm chứng dự kiến | Trạng thái |
|---|---|---|---|---|---|
| TO-01 | Kích thước sơ đồ ghế một sự kiện | 50.000 ghế | Benchmark target | PoC-03 render Canvas 2D; sinh `performance_seats` | ⬜ Not Started |
| TO-02 | Lượt truy cập khi mở bán | 200.000 người | Benchmark target | k6 vào WRM, đo quy đổi trên một máy | ⬜ Not Started |
| TO-03 | Người dùng đồng thời | 50.000 | Benchmark target | k6 + WebSocket | ⬜ Not Started |
| TO-04 | Tranh chấp một ghế | 10.000 người cùng đặt một ghế, đúng 1 thành công | Benchmark target + correctness | PoC-01 concurrency | ⬜ Not Started |
| TO-05 | Thời gian giữ ghế | 5 phút (`hold.ttl_seconds` = 300) | Configurable policy | Test expire job | ⬜ Not Started |
| TO-06 | Số vé tối đa/đơn | 6 (`order.max_tickets`) | Configurable policy | Test validation | ⬜ Not Started |
| TO-07 | Tái phân bổ khi sự cố | 500–5.000 ghế | Benchmark target | PoC-06 recovery matching | ⬜ Not Started |
| TO-08 | Hoàn tiền hàng loạt | 10.000 giao dịch | Benchmark target | Refund batch idempotent, đối soát sổ cái | ⬜ Not Started |
| TO-15 | Số hạng vé mỗi sự kiện | 8 hạng (đặc tả v2 §I.1) | Thiết kế/cấu hình | Test cấu hình `ticket_tiers` và bảng giá với 8 hạng | ⬜ Not Started |
| TO-16 | Chương trình khuyến mãi mỗi sự kiện | 15 chương trình (cấu hình ở MOD-02, áp dụng ở MOD-07) | Thiết kế/cấu hình | Test cấu hình `promotions` và kiểm tra điều kiện kết hợp khi áp dụng | ⬜ Not Started |
| TO-17 | Tỷ lệ bán trùng ghế cho phép | 0% | Correctness (INV-001) | Concurrency test + truy vấn kiểm tra INV-001/INV-002 (KPI-01) | ⬜ Not Started |

Mã TO-15..TO-17 bổ sung theo đặc tả v2 §I.1 ([spec-v2-mapping.md §8](../04-requirements/spec-v2-mapping.md#8-mục-tiêu-quy-mô-bổ-sung)); tất cả là mục tiêu thiết kế/kiểm thử, chưa được đo.

Ràng buộc đo: benchmark chạy trên **một máy** (rủi ro R07 trong mindmap) — mọi kết quả phải ghi cấu hình phần cứng, dữ liệu, seed, phiên bản; số liệu quy mô lớn hơn chỉ là **quy đổi**, không phải đo trực tiếp. Chiến lược: [benchmark-strategy.md](../11-algorithms/benchmark-strategy.md), [performance-testing.md](../14-testing/performance-testing.md).

### 2.2. Mục tiêu chất lượng kiến trúc

| Mã | Mục tiêu | Liên kết |
|---|---|---|
| TO-09 | Modular Monolith với ranh giới module rõ (module chỉ ghi bảng mình sở hữu) | [ADR-001](../18-decisions/ADR-001-modular-monolith.md), [domain-model.md](../08-system-design/domain-model.md) |
| TO-10 | PostgreSQL là nguồn sự thật trạng thái ghế; quyết định dùng Redis chỉ sau PoC-01 | [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), [ADR-008](../18-decisions/ADR-008-redis-usage.md) |
| TO-11 | Domain event append-only + Transactional Outbox, không mất sự kiện khi crash | [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| TO-12 | Thuật toán allocation là thư viện thuần, dùng chung cho hệ thống thật và simulator | [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md) |
| TO-13 | Mô phỏng tất định: cùng seed + cùng input → cùng event log | PoC-07 |
| TO-14 | Thuật toán tối ưu có timeout + fallback greedy, không chặn luồng đặt vé | Rủi ro R05 |

## 3. Chỉ số thành công (Success Metrics)

Ngưỡng tuyệt đối về hiệu năng **chưa được chốt** — sẽ chốt sau PoC tương ứng và ghi trong [non-functional-requirements.md](../04-requirements/non-functional-requirements.md). Các chỉ số correctness có ngưỡng cố định ngay từ đầu.

| Mã | Chỉ số | Định nghĩa / công thức | Mục tiêu | Loại ngưỡng | Nguồn dữ liệu | Module |
|---|---|---|---|---|---|---|
| KPI-01 | Double-sell count | Số `performance_seat` gắn với > 1 hold hiệu lực hoặc > 1 vé hợp lệ | **= 0** trong mọi test, kể cả test 10.000 request đồng thời | Cố định (INV-001, INV-002) | Truy vấn kiểm tra sau test | BKG |
| KPI-02 | Duplicate payment count | Số đơn có > 1 payment `SUCCEEDED` | **= 0** | Cố định (INV-004) | `payments` | PAY |
| KPI-03 | Ledger imbalance | Số `journal_entry` có Σ Nợ ≠ Σ Có | **= 0** | Cố định (INV-003) | `ledger_postings` | PAY |
| KPI-04 | Hold success rate | Số hold tạo thành công / số yêu cầu hold hợp lệ có ghế còn `AVAILABLE` tại thời điểm xử lý | Báo cáo theo mức tải; lỗi do hệ thống (5xx, timeout) mục tiêu → 0 | Chốt sau PoC-01 | Log API, `seat_holds` | BKG |
| KPI-05 | Hold → paid conversion | Số hold `CONVERTED` / số hold tạo | Theo dõi (không đặt ngưỡng; phụ thuộc hành vi mô phỏng) | Quan sát | `seat_holds` | BKG |
| KPI-06 | Occupancy rate | Ghế `SOLD` / ghế bán được (trừ `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) cuối đợt | GSO ≥ baseline greedy trên cùng seed | Tương đối | `performance_seats`, `sim.runs` | GSO |
| KPI-07 | Orphan seat rate | Ghế `AVAILABLE` bị kẹp giữa ghế không khả dụng (không thể bán cho nhóm ≥ 2) / ghế `AVAILABLE` | GSO < baseline greedy trên cùng seed | Tương đối | Fragmentation snapshot | GSO, FRG |
| KPI-08 | Group satisfaction rate | Nhóm được xếp đủ ghế liền nhau / tổng nhóm yêu cầu liền nhau | SSA/GSO ≥ baseline | Tương đối | `allocation_results` | SSA, GSO |
| KPI-09 | Allocation latency | Thời gian thuật toán trả kết quả (p50/p95/p99) | Ngưỡng chốt sau PoC-04/05; luôn ≤ timeout cấu hình (fallback greedy) | Chốt sau PoC | `allocation_requests` | SSA, GSO |
| KPI-10 | Recovery reallocation rate | Khách bị ảnh hưởng được đề nghị ghế thay thế hợp lệ / tổng khách bị ảnh hưởng | So sánh 3 thuật toán PoC-06; báo cáo theo chiến lược | Tương đối | `recovery_options` | RCV |
| KPI-11 | Group kept-together rate (recovery) | Nhóm được tái xếp cùng nhau / nhóm bị ảnh hưởng | Theo dõi theo chiến lược | Tương đối | `recovery_options` | RCV |
| KPI-12 | Simulation reproducibility | Hai lần chạy cùng seed cho event log giống hệt (so hash) | **100%** | Cố định | `sim.run_events` | TWN |
| KPI-13 | Queue fairness | Tương quan giữa thời điểm vào pre-queue (trước giờ mở) và vị trí được cấp | Không có tương quan có ý nghĩa thống kê | Kiểm định trên mô phỏng | `queue_entries` | WRM, FAE |
| KPI-14 | Refund batch completeness | Refund `SUCCEEDED` + `FAILED` có lý do / tổng refund trong batch; chạy lại batch không tạo refund trùng | 100%, 0 trùng | Cố định | `refunds`, `refund_batches` | PAY |

## 4. Mục tiêu học tập (dự án thực tập)

| Mục tiêu | Bằng chứng |
|---|---|
| Áp dụng Requirements Engineering, DDD, ADR | Bộ tài liệu `V-TICKET/docs`, ADR trong [18-decisions](../18-decisions/README.md) |
| Bottom-up validation bằng PoC trước khi code chính thức | Báo cáo PoC-01..03 (Phase 0), PoC-04/05 (đầu Phase 3), PoC-06 (đầu Phase 4), PoC-07 (đầu Phase 5) |
| Kiểm thử concurrency và hiệu năng có thể tái lập | Test plan trong [14-testing](../14-testing/test-strategy.md) |

## 5. Liên kết

[problem-statement.md](problem-statement.md) · [project-scope.md](project-scope.md) · [business-invariants.md](../03-business-analysis/business-invariants.md) · [milestones.md](../17-planning/milestones.md)
