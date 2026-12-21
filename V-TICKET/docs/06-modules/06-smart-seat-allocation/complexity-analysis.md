# Complexity Analysis — MOD-06 SSA

> Phân tích lý thuyết cho thuật toán tại [algorithms.md](algorithms.md). Chưa có số đo thực nghiệm; kiểm chứng bằng [benchmark-plan.md](benchmark-plan.md).
> Ký hiệu: N = số ghế của performance (mục tiêu nghiên cứu 50.000), N_T = số ghế thuộc hạng vé T (N_T ≤ N), k ≤ 6, K ≤ 5, K' = K + pool (≤ 20), W = số cửa sổ khả thi (W ≤ N_T), L = độ dài đoạn hàng, R = số cặp hàng liền kề.

## 1. Tiền xử lý

| Bước | Thời gian | Bộ nhớ | Tần suất |
|---|---|---|---|
| `buildStaticScores` (d_s, θ_s, chuẩn hóa, dựng đoạn hàng) | O(N) | O(N) — 2 × Float32 + chỉ mục đoạn ≈ 0,6 MB với N = 50.000 (lý thuyết) | Một lần/seat map version (+ khi đổi `focalPoint`) |
| Nạp snapshot (trạng thái + hạng vé) | O(N) đọc DB + O(N) dựng mảng | O(N) — ≈ 150 KB (Uint8 + Uint16) | ≤ 1 lần/giây/performance/instance |
| `runLeft`/`runRight` cho ghế lẻ | O(N) | O(N) | Cùng lần nạp snapshot |
| Window index v2 (tùy chọn) | O(6 · N log N) | O(6 · N) | Cùng lần nạp snapshot |

## 2. Mỗi request

| Thuật toán | Thời gian | Bộ nhớ thêm | Ghi chú |
|---|---|---|---|
| B0 Brute force tổ hợp | O(Σ_sec C(n_sec, k) · k) | O(số tổ hợp) nếu lưu hết | Không khả thi khi n lớn: C(1.000, 6) ≈ 1,4 × 10^15. Chỉ oracle ≤ 200 ghế/section |
| B1 Quét ngây thơ + sort | O(N_T · k + W log W) | O(W) | k ≤ 6 nên phần quét chỉ chậm hơn I1 hằng số ≤ 6; chi phí chính là sort và cấp phát W phần tử |
| I1 Sliding window + prefix sum + heap | O(N_T + W log K') | O(L_max + K') | Hai heap tối đa 2K′ phần tử, tối đa hai lần offer/cửa sổ. Prefix dựng theo đoạn, tái dùng buffer; log K' ≤ 5 |
| I1 + split fallback | thêm O(R · k · L · 5) = O(N · k) | O(L) | Chỉ khi không có khối liền |
| I1 + hints (`NO_RESULT`) | thêm ≤ O(\|tiers\| · N) | O(1) | Chỉ khi không có kết quả |
| I2 Window index + early termination | O(X log K') với X = số cửa sổ duyệt trước khi UB < ngưỡng; tệ nhất O(N) | O(1) | Hiệu quả phụ thuộc độ chặt ngân sách/hạng vé |
| `scoreBlock` (một khối) | O(1) với prefix; O(k) không prefix | O(1) | Dùng bởi MOD-15/18 |
| `orphanDelta` | O(1) | O(1) | Nhờ `runLeft/runRight` |
| `countOrphans(snapshot)` | O(N) | O(1) | |
| Sắp khóa hòa và đa dạng hóa | O(K′ log K′) | O(K') | |
| Lọc cứng mở rộng (khu vực, ngân sách mỗi vé, khoảng cách tối đa, tầm nhìn theo chế độ) | O(N_T) gộp vào lượt dựng mảng eligible | O(1) thêm | Không đổi bậc của I1; d_s và v_s lấy từ static cache |
| Quy tắc xếp hạng từ điển (`PRICE_ASC`, `DISTANCE_ASC`) | O(W log K') | O(K') | Cùng heap, khác khóa so sánh |
| Split `SAME_ROW_AISLE` | O(A · k) với A = số lối đi cắt hàng (A ≤ N) | O(1) | Mỗi cặp đoạn chỉ xét k−1 cách chia |
| Split `MULTI_ROW` (chỉ `GROUP`) | O(R₃ · C(k) · L · 5 · 5) = O(N) với k ≤ 6 (C(k) ≤ 10 cách chia, R₃ = số bộ 3 hàng liền kề) | O(L) | Hằng số lớn hơn `TWO_ROWS` ≈ 50 lần trong trường hợp xấu nhất — cần đo trong PoC-04 |
| Tác động phân mảnh MOD-17 (top-K') | K' lời gọi cổng FRG, mỗi lời gọi trên ≤ 3 hàng bị ảnh hưởng | O(L) | Có timeout `allocation.frg_timeout_ms`; dự phòng O(1) cục bộ |
| Phương án thay thế (API-SSA-012) | O(N_T + W log 20) + O(20) chọn theo loại | O(20) | Một lượt `suggest` với pool 20 |
| Kiểm tra lại (API-SSA-013) | O(k) truy vấn theo khóa chính | O(k) | Không phụ thuộc N |

| B1′ Quét trực tiếp + DualHeap (đề xuất Phase 3 đầu) | O(N_T · k + W log K') | O(K') | Như B1 nhưng không cấp phát W phần tử, không sort; Δ O(1) từ `runLeft/runRight`. Lộ trình nâng cấp: [seat-selection §11.2](../../11-algorithms/seat-selection.md#112-lộ-trình-thuật-toán-và-điều-kiện-nâng-cấp) |

**Kết luận lý thuyết:** I1 tuyến tính theo N_T với hằng số nhỏ; với k ≤ 6, lợi thế tiệm cận của prefix sum so với B1 chỉ là hằng số (≤ k), lợi ích thực tế đến từ (1) static score cache, (2) bỏ sort toàn bộ, (3) nhảy qua ghế không eligible, (4) không cấp phát danh sách W phần tử. Cần benchmark để xác nhận mức chênh thực tế — không giả định trước.

## 3. Ước lượng số phép toán (lý thuyết, không phải số đo)

| N_T | k | Cửa sổ xét tối đa (I1) | Phép heap tối đa mỗi heap |
|---|---|---|---|
| 5.000 | 4 | ≤ 5.000 | ≤ 5.000 × log₂20 ≈ 22.000 |
| 20.000 | 6 | ≤ 20.000 | ≤ 87.000 |
| 50.000 | 6 | ≤ 50.000 | ≤ 216.000 |

Đếm thực tế trên kịch bản giấy SC-01…SC-13 (21/12/2026, script ngoài repo): W từ 4 đến 10 cửa sổ so với 6 đến 252 tập con của B0. Đây là số phép duyệt, không phải thời gian.

Với occupancy cao, W giảm mạnh (nhiều ghế không eligible bị nhảy qua) ⇒ I1 nhanh hơn khi sơ đồ gần đầy; split fallback chỉ chạy khi không còn khối liền.

## 4. Tải hệ thống

| Thành phần | Chi phí theo request | Ghi chú |
|---|---|---|
| CPU | O(N_T) | Chạy trên event loop Node.js → p99 của request khác bị ảnh hưởng nếu thời gian tính lớn (OD-2 `worker_threads`) |
| DB | 1 INSERT multi-row (log) + 0–1 SELECT snapshot (phần lớn cache hit) | Snapshot ≤ 1 truy vấn/giây/performance/instance |
| Bộ nhớ | Buffer tạm O(L_max) tái dùng | Không phụ thuộc số request đồng thời ngoài buffer mỗi lời gọi |

Throughput lý thuyết một core ≈ 1 / (thời gian tính trung bình) — chỉ xác định được sau benchmark.

## 5. So sánh với MOD-15

SSA giải bài toán một nhóm chính xác trong O(N). MOD-15 giải nhiều nhóm (set packing, NP-hard) và gọi `findCandidateBlocks` cho từng nhóm: chi phí sinh ứng viên O(G · N) nếu gọi độc lập, hoặc O(6 · N + G · M) nếu dùng chung cửa sổ theo k như [MOD-15 algorithms §3](../15-global-seat-optimization/algorithms.md) mô tả.
