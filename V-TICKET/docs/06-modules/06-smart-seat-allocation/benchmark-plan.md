# Benchmark Plan — MOD-06 SSA (PoC-04 ghế liền nhau)

> Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md) · Hạ tầng đo: [MOD-13 Performance Laboratory](../13-performance-laboratory/README.md) · Kiểm thử hiệu năng: [performance-testing.md](../../14-testing/performance-testing.md).
> **Chưa chạy. Không có kết quả.** Mọi con số dưới đây là mục tiêu đề xuất hoặc kích thước dataset, không phải số đo. Theo rủi ro R07 (benchmark trên một máy), mọi kết quả sau này phải kèm cấu hình máy và không được ngoại suy thành năng lực production.

## 1. Mục tiêu PoC-04

| # | Câu hỏi | Tiêu chí trả lời |
|---|---|---|
| Q1 | B1′ và I1 có trả **đúng** top-K như oracle B0? | 100% trùng điểm top-1 và tập top-K (sai số 1e-9) trên dataset S |
| Q2 | Thời gian tính p95 của B1′ (baseline MVP; I1 nếu cần nâng cấp) với 50.000 ghế, k ≤ 6? | So với mục tiêu đề xuất ≤ 50 ms |
| Q3 | B1′ và I1 nhanh hơn B1 bao nhiêu lần, ở occupancy nào? | Tỉ số median theo từng ô ma trận |
| Q4 | I2 (window index) có đáng độ phức tạp thêm? | Chỉ chấp nhận nếu I1 không đạt Q2 và I2 cải thiện ≥ 2× p95 |
| Q5 | Đa dạng hóa ε giảm tranh chấp hold bao nhiêu? | Số khối top-1 khác nhau và stale rate trong mô phỏng |
| Q6 | Chính sách ghế lẻ ảnh hưởng orphan rate/occupancy thế nào? | So PENALIZE/AVOID/ALLOW trong mô phỏng bán hết |
| Q7 | Có cần `worker_threads` (OD-2)? | Ảnh hưởng của tính toán lên p99 request khác cùng process |
| Q8 | Chi phí của 8 chế độ và split `MULTI_ROW` (đặc tả v2) | Compute p95 theo từng `selectionMode` trên XL; `GROUP` + `allowSplit` ở occupancy 80/95% |
| Q9 | Kiểm tra lại trước khi giữ (API-SSA-013) giảm hold thất bại bao nhiêu? | Stale rate có/không bước kiểm tra lại trong mô phỏng MOD-19 với khách đồng thời; latency p95 của API-SSA-013 |

## 2. Thuật toán so sánh

| Mã | Thuật toán | Vai trò |
|---|---|---|
| B0 | Brute force tổ hợp | Oracle đúng đắn (chỉ dataset S) |
| B1 | Quét ngây thơ + sort | Baseline hiệu năng |
| B1′ | Quét cửa sổ trực tiếp theo đoạn ghế liền kề + DualHeap + Δ ghế lẻ O(1) | **Baseline MVP** (ADR-009 đang Proposed; [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md), [complexity-analysis](complexity-analysis.md)) |
| I1 | Sliding window + prefix sum + heap | Nâng cấp — chỉ khi p95 thư viện trên XL của B1′ > 50 ms |
| I2 | I1 + window index + early termination | Tùy chọn |
| X1 | Mô hình ILP một nhóm bằng Python + OR-Tools | Đối chiếu độc lập (cross-check công thức điểm, dataset S/M) |

## 3. Dataset (sinh tất định bởi MOD-13, seed cố định, lưu ở schema `lab` — INV-012)

| Tên | Số ghế | Cấu trúc | Mục đích |
|---|---|---|---|
| S | 500 | 2 section × 10 hàng × 25 ghế, 1 lối đi/hàng | Đúng đắn (B0, X1) |
| M | 5.000 | Nhà hát 5 section, 3 hạng vé | Hiệu năng trung bình |
| L | 20.000 | Arena 12 section, hàng cong, nhiều lối đi | Hình học phức tạp |
| XL | 50.000 | Sân vận động (mục tiêu nghiên cứu), 40 section, ghế accessible 1% | Mục tiêu quy mô |
| ADV | 5.000 | Mẫu đối nghịch: ô bàn cờ, run dài 1–2, hàng ngắn | Split fallback, NO_RESULT, ghế lẻ |

Trạng thái chiếm chỗ: occupancy ∈ {0%, 50%, 80%, 95%} × mẫu phân bố {ngẫu nhiên đều, cụm (giống bán thật từ trung tâm ra), bàn cờ (đối nghịch)}.

Request: k ∈ {1, 2, 4, 6}; ngân sách ∈ {null, chặt (≈ khối rẻ nhất × 1,1), lỏng}; `selectionMode` ∈ 8 chế độ (thay 5 hồ sơ bản trước — Deprecated (ADR-014)); a ∈ {0, 1}; allowSplit ∈ {false, true}; có/không `sectionIds`, `perTicketBudgetVnd`. Mỗi ô: 1.000 request sinh tất định.

## 4. Chỉ số

| Chỉ số | Định nghĩa | Nguồn |
|---|---|---|
| Compute latency p50/p95/p99/max | Thời gian `suggest()` (không I/O), đo bằng `process.hrtime.bigint()` | Microbenchmark |
| API latency p50/p95/p99 | Tính cả guard, cache, ghi log | k6 |
| Throughput | Request/giây/core ở p95 ≤ mục tiêu | k6 |
| Windows scanned | Số cửa sổ xét | Counter thư viện |
| Bộ nhớ | Heap used trước/sau, static cache/version | `process.memoryUsage` |
| Correctness | % khớp oracle (top-1 score, tập top-K) | So với B0/X1 |
| PARTIAL rate | % request hết thời gian | Thư viện |
| Diversity | Số khối top-1 khác nhau / 1.000 user cùng tham số | Q5 |
| Stale rate | % hold thất bại do ghế đã mất (mô phỏng MOD-19 với khách đồng thời) | Q5, Q9 |
| Recheck fail rate | % lần API-SSA-013 trả `SOME_UNAVAILABLE` | Q9 |
| Orphan seat rate | Số ghế orphan / N_sell khi kết thúc mô phỏng bán | Q6 (định nghĩa [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md)) |
| Occupancy rate | Ghế bán / tổng ghế bán được khi kết thúc mô phỏng | Q6 |

## 5. Mục tiêu đề xuất (để đánh giá đạt/không đạt — chưa phải kết quả)

| Chỉ số | Mục tiêu đề xuất |
|---|---|
| Correctness vs B0 | 100% |
| Compute p95, XL, k ≤ 6, occupancy bất kỳ | ≤ 50 ms |
| Compute p99, XL | ≤ 200 ms (= timeout, PARTIAL rate < 1%) |
| API p95 (cache hit) | ≤ 150 ms |
| Static cache / version XL | ≤ 2 MB |

## 6. Môi trường & quy trình

| Hạng mục | Quy định |
|---|---|
| Phần cứng | Ghi đủ CPU (model, số core), RAM, OS, phiên bản Node.js, PostgreSQL, Docker; cố định CPU governor nếu có thể |
| Warm-up | 1.000 lời gọi bỏ qua trước khi đo (JIT) |
| Lặp | 5 lần lặp mỗi ô, báo cáo median của p95 và khoảng biến thiên |
| Tái lập | Seed dataset, seed request, commit hash, cấu hình policy lưu trong `lab.test_runs` |
| Cô lập | Không chạy song song benchmark khác; microbenchmark chạy ngoài Express |
| Báo cáo | Bảng theo ô ma trận + biểu đồ latency theo occupancy; kết luận Q1–Q7; cập nhật ADR-009 và [technical-design.md](technical-design.md) OD-2 |

### 6.1. Kiểm chứng trên giấy đã làm (không phải benchmark)

Ngày 21/12/2026: 27 lượt kịch bản giấy [seat-selection §13](../../11-algorithms/seat-selection.md#13-kịch-bản-giấy-đối-chiếu-vét-cạn-phase-3) khớp giữa vét cạn và quét cửa sổ, bằng script Python dùng một lần ngoài repository. Không đo thời gian. Khi có code, chuyển thành TC-SSA-098..100 và chạy property-based với Jest + fast-check.

## 7. Tiêu chí hoàn thành PoC-04

- Q1 đạt 100% trên S; X1 cho cùng top-1 trên S và M.
- Có số đo Q2–Q4 với cấu hình máy ghi rõ.
- Q5–Q6 có số đo từ ít nhất 1 kịch bản mô phỏng MOD-19 tất định (PoC-07).
- Q8–Q9 có số đo cho ít nhất `BALANCED`, `CHEAPEST`, `GROUP` (cấu hình máy ghi rõ).
- Kết luận chọn B1′, I1 hoặc I2 theo điều kiện nâng cấp ở [seat-selection §11.2](../../11-algorithms/seat-selection.md#112-lộ-trình-thuật-toán-và-điều-kiện-nâng-cấp), quyết định OD-2, ghi vào ADR-009.
- Q6 trả lời được: tỷ lệ ghế lẻ và năng lực nhận nhóm 5–6 khi khối trung tâm luôn thắng (ví dụ §13.1).

Trạng thái: ⬜ Not Started (Planned).

## Kiểm tra trước khi công bố kết quả

Với hàng ngắn, liệt kê mọi đoạn k ghế hợp lệ làm đối chứng. Kiểm không băng lối đi, thứ tự khi đồng điểm và trường hợp không đủ chỗ.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

## Quy ước đo bổ sung

Chốt tập request theo suất, cửa sổ thời gian và phiên bản. Tách dữ liệu mô phỏng, PARTIAL và fallback. Mẫu số 0 báo N/A, luôn ghi tử và mẫu. Chưa có kết quả thực nghiệm.

- Recommendation latency đo ms từ nhận đến trả gợi ý, p50/95/99, tách thời gian thư viện. Mục tiêu đề xuất p95 API ≤150 ms và thư viện ≤50 ms tại 50.000 ghế.
- Group adjacency rate = nhóm k≥2 nhận khối liền / nhóm k≥2 nhận phương án. Báo thêm tỷ lệ không có phương án.
- Seat utilization cuối kỳ = SOLD/N_sell. Theo dõi riêng occupancy có tính hold khi mở bán.
- Orphan seat rate = tổng số ghế trong run đủ điều kiện ngắn hơn k_min / N_sell theo FRG, ghi ngưỡng và ngoại lệ.
- Recommendation acceptance rate = số request có hold thành công / số request ban đầu trả SUGGESTED hoặc PARTIAL có phương án, đếm mỗi ID một lần kể cả khi trạng thái đã đổi.
- Constraint satisfaction rate = khối qua validator độc lập / tổng khối trả ra. Bắt buộc 100%, báo từng vi phạm theo loại ràng buộc.
