# Benchmark Plan — MOD-17 FRG

> **Kế hoạch — chưa có kết quả.** Mọi con số trong cột "Mục tiêu" là mục tiêu nghiên cứu, không phải kết quả đạt được. Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [performance-testing.md](../../14-testing/performance-testing.md). Thực thi trong MOD-13 LAB; kết quả lưu `lab.benchmark_results` kèm cấu hình máy (rủi ro R07 — benchmark trên một máy).

## 1. Câu hỏi cần trả lời

| # | Câu hỏi | Liên quan |
|---|---|---|
| Q1 | Snapshot 50.000 ghế mất bao lâu, chi phí trội ở I/O hay tính toán? | TC-FRG-041, BR-FRG-012 |
| Q2 | Đối chiếu `evaluateImpact` cho tối đa K′≤20 khối có đáp ứng ngân sách chung của SSA? | TC-FRG-042, BR-FRG-010 |
| Q3 | Snapshot có làm tăng latency giữ ghế của BKG không? | TC-FRG-036, BR-FRG-001 |
| Q4 | Mô hình E(L) (V(L) chung + λ) dự báo số ghế bán được sai lệch bao nhiêu so với mô phỏng? | FEAT-FRG-004 |
| Q5 | Tiêu chí Fragmentation có giảm orphan rate cuối đợt bán của SSA/GSO không? | FEAT-FRG-006, phối hợp MOD-06/MOD-15 |
| Q6 | Tìm vị trí thay thế có đủ nhanh cho tương tác chọn ghế của khách? | TC-FRG-072, FEAT-FRG-011 |
| Q7 | Quy tắc hòa (BR-FRG-023) có giữ được nhiều năng lực phục vụ nhóm hơn khi đóng bán so với chỉ dùng tiêu chí cơ bản? | FEAT-FRG-006, FEAT-FRG-009 — cần mô phỏng TWN (Phase 5) |
| Q8 | Cảnh báo khu vực có ổn định (ít nhấp nháy) và có báo trước khi khu vực chỉ còn ghế đơn? | FEAT-FRG-010, BR-FRG-026 |

## 2. Dataset (sinh tất định bằng PRNG có seed — PoC-07)

| ID | Ghế | Hình dạng | Mẫu lấp đầy | Mục đích |
|---|---|---|---|---|
| D1 | 1.000 | 20 hàng × 50 | 30% / 60% / 90% ngẫu nhiên đều | Kiểm đúng, so brute force |
| D2 | 10.000 | 100 hàng × 100, 2 lối đi dọc | Ngẫu nhiên + cụm (nhóm 1–6 theo prior) | Quy mô trung bình |
| D3 | 10.000 | Hàng cong, đánh số chẵn/lẻ, box 1 ghế, chỗ xe lăn | Như D2 | Edge case hình học |
| D4 | 50.000 | 1.000 hàng × 50, 4 section, 3 tier | 30% / 60% / 90% / 98% | Mục tiêu quy mô |
| D5 | 50.000 | 100 hàng × 500 (sân vận động) | Xen kẽ đối kháng `.S.S` + 90% | Trường hợp xấu nhất |

Ứng viên cho Q2: 1.000.000 tập C ngẫu nhiên (|C| = 1..6) trên D2/D4. Q6: 10.000 phương án gốc ngẫu nhiên trên D4 (section 50 hàng × 50 ghế) và D5 (section 50 hàng × 500 ghế). Q7, Q8: chuỗi snapshot từ mô phỏng TWN với seed cố định. Dữ liệu cho Q4: 100 lượt mô phỏng TWN mỗi cấu hình (seed cố định), phân bố nhóm 3 kiểu (nhiều khách lẻ, nhiều cặp, gia đình).

## 3. Chỉ số

| Chỉ số | Định nghĩa | Mục tiêu (nghiên cứu) |
|---|---|---|
| `snapshot_latency` p50/p95/p99 | Từ `RUNNING` tới `COMPLETED`, tách: đọc DB / tính / ghi JSONB | p95 ≤ 2 s với D4 |
| `snapshot_peak_memory` | Heap Node.js tăng thêm | ≤ 100 MB với D4 |
| `snapshot_jsonb_size` | Kích thước `segments` + `heatmap` | Ghi nhận; > 1 MB kích hoạt OD-FRG-03 |
| `impact_eval_latency` p50/p95/p99 | Một lời gọi `evaluateImpact` | p95 ≤ 1 ms |
| `impact_eval_throughput` | Lời gọi/giây/lõi | Ghi nhận |
| `bkg_hold_latency_delta` | p95 tạo hold khi có vs không có snapshot chạy song song | Không tăng có ý nghĩa thống kê; không có lock wait do FRG |
| `correctness_rate` | Tỷ lệ kết quả trùng brute force (segment, orphan, Δ) | 100% |
| `forecast_mae` | MAE giữa E(L) và số ghế bán được trong mô phỏng, theo L | Ghi nhận; dùng để hiệu chỉnh λ hoặc chọn Monte Carlo/mô hình thay thế |
| `forecast_brier` | Brier score của P_full(L) so với cụm được lấp đầy trong mô phỏng | Ghi nhận |
| `orphan_rate_end` | Orphan rate khi đóng bán trong mô phỏng: SSA không/có tiêu chí Fragmentation (trọng số 0 / 0.1 / 0.2) | Ghi nhận chênh lệch; không giả định trước kết quả |
| `alternatives_latency` p50/p95/p99 | Một lời gọi `suggestAlternatives`, kèm `W` (số cửa sổ xét) | Ghi nhận; chưa đặt mục tiêu |
| `servable_groups_end` | `servableGroups[2..6]` khi đóng bán trong mô phỏng: có/không quy tắc hòa | Ghi nhận chênh lệch |
| `alert_flaps` | Số lần một khu vực mở → đóng → mở lại trong một đợt bán mô phỏng | Ghi nhận; dùng để hiệu chỉnh N và biên trễ |
| `alert_lead_time` | Thời gian từ lúc mở cảnh báo đến lúc `servableGroups[2]` của khu vực về 0 | Ghi nhận |

## 4. Phương pháp

| Bước | Nội dung |
|---|---|
| Môi trường | Docker Compose: PostgreSQL + backend; ghi CPU, RAM, phiên bản Node/PostgreSQL, cấu hình container |
| Micro-benchmark | Jest/benchmark harness cho hàm thuần (D1–D5, Q2), warm-up 5 lần, 30 lần đo |
| Integration | Testcontainers PostgreSQL nạp D4; đo snapshot end-to-end (Q1) |
| Tải đồng thời | k6 tạo hold liên tục (tốc độ cố định) + chạy snapshot định kỳ (Q3); so với lượt không chạy snapshot |
| Mô phỏng | TWN chạy discrete-event với seed cố định; FRG chạy trigger `SIMULATION` ở các mốc 25/50/75/100% thời gian bán (Q4, Q5) |
| Đối chiếu | Truy vấn SQL `LAG/LEAD` làm oracle cho segment trên D1/D4 |

## 5. Tiêu chí quyết định

| Kết quả | Hành động |
|---|---|
| Q1 vượt mục tiêu do I/O | Chỉ đọc cột cần, đọc theo section, cân nhắc replica |
| Q1 vượt do JSONB | OD-FRG-03 → bảng con |
| Q2 vượt mục tiêu | Cache segment theo hàng trong phiên chấm điểm của SSA |
| Q3 có lock wait | Lỗi thiết kế — chặn release, xem lại BR-FRG-001 |
| Q4 sai lệch lớn có hệ thống | Ước lượng λ theo section/tier, dùng Monte Carlo cho báo cáo, hoặc mô hình AIM (Phase 5) |
| Q6 chậm với section lớn | Áp tối ưu vị trí ứng viên ([algorithms.md](algorithms.md) §2.9) hoặc giới hạn số hàng lân cận (OD-FRG-08) |
| Q8 nhiều nhấp nháy | Tăng `alert_consecutive_snapshots` hoặc `alert_resolve_margin` |

## 6. Báo cáo

Mỗi lượt chạy ghi: commit, dataset ID + seed, cấu hình máy, số lần lặp, p50/p95/p99, độ lệch chuẩn, ghi chú bất thường. Kết quả chỉ được trích dẫn trong tài liệu khi có bản ghi `lab.benchmark_results` tương ứng.

## Kiểm tra trước khi công bố kết quả

Đối chiếu bộ đếm cập nhật cục bộ với quét lại cả hàng sau mỗi giữ, nhả và bán. Bao gồm ghế ở hai đầu hàng và cạnh lối đi.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.
