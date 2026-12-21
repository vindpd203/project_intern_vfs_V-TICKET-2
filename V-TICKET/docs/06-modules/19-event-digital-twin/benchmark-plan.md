# Benchmark Plan — MOD-19 Event Digital Twin (TWN)

> Kế hoạch đo — **chưa thực hiện, chưa có kết quả**. Phương pháp chung: [11-algorithms/benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md),
> [14-testing/performance-testing.md](../../14-testing/performance-testing.md). Thực thi và lưu kết quả qua [MOD-13 LAB](../13-performance-laboratory/README.md)
> (`lab.test_runs`, `lab.benchmark_results`, loại `BENCHMARK`).
> Mọi quy mô 50.000 ghế / 200.000 agent là **mục tiêu nghiên cứu**, chưa đạt được.

## 1. Mục tiêu đo

| # | Câu hỏi | Liên quan |
|---|---|---|
| B1 | Engine có **tất định** không (cùng input → cùng hash) trên cùng máy và giữa hai máy cùng phiên bản Node? | PoC-07, BR-TWN-002 |
| B2 | Wall-clock và sự kiện/giây của một run theo quy mô ghế/agent ở chế độ `MAX` | BR-TWN-021 (timeout 60 phút đề xuất) |
| B3 | Tỷ trọng thời gian trong allocation vs engine vs ghi DB | complexity-analysis §5 |
| B4 | Bộ nhớ đỉnh của worker | Định cỡ worker |
| B5 | Thời gian fast-forward khi phục hồi tại 25/50/75% | WF-TWN-005 |
| B6 | Ảnh hưởng của worker mô phỏng lên p95 API bán vé chạy song song | Dependencies §5 |
| B7 | Wall-clock của nhóm chạy lặp N = 10 và 30 ở TB-1/TB-2; tính tất định của tập `resultHash` theo `masterSeed` | BR-TWN-029, FEAT-TWN-019 |
| B8 | Chi phí thêm của chiến lược `GSO_BATCH` và `fragmentationPenalty` so với `SSA_RECOMMEND` (thời gian trong port allocation, số lần fallback) | BR-TWN-026, FEAT-TWN-017 |
| B9 | Thời gian sinh tập khách 200.000 (mục tiêu nghiên cứu) và preview; thời gian tạo phân tích quyết định 4 ứng viên × 30 replication | FEAT-TWN-015, FEAT-TWN-018 |

## 2. Tầng quy mô (dataset tổng hợp, có seed)

| Tầng | Ghế | Agent | Log | Mục đích |
|---|---|---|---|---|
| TB-1 | 1.000 | 3.000 | FULL | Kiểm tra tất định, CI |
| TB-2 | 10.000 | 40.000 | SUMMARY + FULL | Quy mô trung gian |
| TB-3 | 50.000 | 200.000 | SUMMARY | Quy mô mục tiêu |
| TB-4 | 50.000 | 200.000 | FULL | Áp lực ghi DB (TC-TWN-044) |

Mỗi tầng chạy 3 cấu hình hành vi: Mặc định, Concert đông khách (đỉnh mở bán mạnh, nhiều nhóm), Có sự cố (`SECTION_CLOSURE` + `DB_OVERLOAD`).

## 3. Phương pháp

| Bước | Quy định |
|---|---|
| Lặp | 5 lần mỗi cấu hình, cùng seed (B1) + 5 seed khác nhau (phân tán kết quả B2) |
| Warm-up | 1 run TB-1 trước mỗi loạt (JIT) — loại khỏi số liệu |
| Đo | Wall-clock (`performance.now()` ngoài engine), sự kiện/giây, `process.memoryUsage().heapUsed` đỉnh, thời gian tích lũy trong `AllocationPort`, thời gian ghi DB |
| Ghi nhận bắt buộc | Cấu hình máy (CPU model, số core, RAM, ổ đĩa, OS), phiên bản Node/PostgreSQL, giới hạn container, commit SHA, `engine_version`, `allocation_lib_version`, seed, dataset id; có chạy chung máy với DB không (rủi ro R07) |
| Quy đổi quy mô | Báo cáo **số đo tại quy mô đã chạy**; nếu ngoại suy lên quy mô mục tiêu phải ghi rõ phương pháp (ví dụ hồi quy theo TB-1..TB-3) và tách riêng khỏi số đo |
| Công cụ | Jest/script benchmark TypeScript trong CI (TB-1), chạy thủ công/Lab cho TB-2..TB-4; B6 dùng k6 do MOD-13 điều phối |

## 4. Tiêu chí

| Tiêu chí | Ngưỡng | Loại |
|---|---|---|
| B1 tất định | 100% run cùng input có hash giống nhau | Bắt buộc (pass/fail) |
| B2 TB-3 wall-clock | Đề xuất ≤ 10 phút ở `MAX` trên cấu hình máy dev chuẩn được ghi lại | Mục tiêu đề xuất — chốt sau baseline PoC-07 |
| B4 bộ nhớ | Đề xuất ≤ 1 GB heap cho TB-3 | Mục tiêu đề xuất |
| B6 ảnh hưởng | p95 API hold không tăng quá ngưỡng hồi quy của LAB (BR-LAB-016) khi có 1 run TB-3 song song | Mục tiêu đề xuất |
| B7 tất định nhóm lặp | 100% `resultHash` trùng khi chạy lại cùng `masterSeed` | Bắt buộc (pass/fail) |
| B9 phân tích quyết định | Đề xuất ≤ 2 giây cho 4 × 30 replication (chỉ đọc `kpi_summary`) | Mục tiêu đề xuất |

Ngưỡng "đề xuất" không phải cam kết; nếu không đạt → ghi nhận, phân tích (complexity-analysis §5), điều chỉnh `simulation.max_*` thay vì báo cáo đạt.

## 5. Kết quả

Chưa có. Kết quả sẽ được lưu trong `lab.benchmark_results` và báo cáo theo mẫu của MOD-13; không ghi số liệu vào file này khi chưa có bằng chứng.

## Kiểm tra trước khi công bố kết quả

Cùng seed và phiên bản, đối chiếu hash log sau khi chuẩn hóa trường thời gian thực. Kiểm thứ tự sự kiện đồng thời, sau đó đổi một policy duy nhất để đo ảnh hưởng.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.
