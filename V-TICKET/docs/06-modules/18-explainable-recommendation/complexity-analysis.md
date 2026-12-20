# Complexity Analysis — MOD-18 REC

> Phân tích lý thuyết cho [algorithms.md](algorithms.md). Số đo thực tế do [benchmark-plan.md](benchmark-plan.md) thu thập; chưa có kết quả.

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa | Tham chiếu thiết kế |
|---|---|---|
| N | Ghế có số | ≤ 50.000 (mục tiêu nghiên cứu) |
| q | Số ghế mỗi phương án | 1..6 |
| M | Số phương án ứng viên | ≤ N (một hàng) ; ≤ ~N·q nếu cho phép tách 2 hàng |
| K, K' | Top-K và dự trữ | K ≤ 10, K' = 3K ≤ 30 |
| C | Số section | ~10–100 |
| P | Số phiên ACTIVE của performance | Phụ thuộc tải (giới hạn bởi phòng chờ) |
| Δ | Số ghế đổi trạng thái trong một lô debounce | — |
| L_seg | Độ dài segment bị ảnh hưởng | ≤ L_max (≤ 100 điển hình) |

## 2. Thời gian và bộ nhớ

| Thao tác | Baseline | Cải tiến | Bộ nhớ |
|---|---|---|---|
| Dựng cache tiêu chí (1 lần/performance/q) | — | O(M · cost_SSA) ; sliding window + prefix sum trong SSA cho O(N) mỗi q | M × 6 × 4 byte (`Float32Array`) ≈ 1,2 MB cho M = 50.000; ≤ 7,2 MB cho 6 giá trị q |
| Chấm điểm 1 request | O(M · cost_SSA) | O(6M) tích vô hướng | O(1) thêm |
| Top-K | O(M log M) | O(M log K'); với cắt tỉa: O(M_visited log K') + O(C log C) sắp section | O(K') |
| Đa dạng | — | O(K' · K) | O(K) |
| Phân rã + làm tròn | — | O(6 log 6) / phương án | O(6) |
| Giải thích | — | O(6) + template | O(1) |
| So sánh | — | O(6 · 4²) | O(24) |
| Cập nhật 1 ghế (cache chung) | Tính lại cache O(M) | O(q + L_seg · q) (cửa sổ chứa ghế + cửa sổ cùng segment cần tính lại Fragmentation) | Chỉ mục seat → option: O(N · q) |
| Cập nhật phiên do 1 lô | O(P · M log M) | O(Σ_{phiên bị ảnh hưởng} (|thay đổi| · log K')) ; dự trữ cạn → O(M log K') cho phiên đó | Chỉ mục seat → phiên: O(P · K' · q) |
| Giải thích theo tiêu chí + `alternativeNote` | — | O(6) + O(M) duyệt ứng viên vượt ngân sách ≤ Δ (hoặc O(K') nếu chỉ xét heap dự trữ mở rộng) | O(1) |
| Phễu "không tìm được ghế" | — | O(4 · M) (4 bước lọc trên cùng cache) | O(1) đếm |
| Tính lại theo ưu tiên mới | Tạo phiên mới O(M log K') | O(M log K') (cùng chi phí Top-K, không dựng lại cache) + O(P_pin · log M) xếp hạng phương án ghim | O(K') |
| What-if `INCREASE_BUDGET` | — | O(s · M log 1) với s ≤ 3 bước | O(1) |
| What-if `ACCEPT_FARTHER` | — | O(M) một lượt quét, gom theo dải | O(số dải) |
| What-if `SPLIT_TWO_GROUPS` | O(M²) ghép mọi cặp | O(M · L · w_row) với L hàng kề, w_row cửa sổ/hàng; heap Top-3 | O(1) |
| What-if `OTHER_PERFORMANCE` | — | O(Σ_{p ≤ 5} (build_p + M_p)) ; build_p = 0 nếu cache suất p đã có | Cache mỗi suất như dòng đầu bảng |

## 3. Trường hợp xấu nhất

| Trường hợp | Ảnh hưởng | Biện pháp |
|---|---|---|
| Trọng số dồn vào price/fragmentation → cận trên section lỏng | Cắt tỉa ít, gần O(M log K') | Vẫn tuyến tính; deadline + `degraded` |
| `allowSplitRows` với q = 6 | M tăng ~ q lần | Giới hạn cặp hàng kề cùng section; benchmark R5 |
| Ghế được giải phóng hàng loạt (hold hết hạn đồng loạt) | Nhiều phương án mới cần so với K-th score của mọi phiên: O(P · Δ · q) | Gom theo lô; so với max score mới trước để loại nhanh phiên không bị ảnh hưởng |
| Rất nhiều phiên trên một performance | Bộ nhớ chỉ mục seat → phiên | Giới hạn bởi admission của phòng chờ; TTL 900 s |
| What-if `OTHER_PERFORMANCE` lúc cao điểm, 5 suất chưa có cache | 5 lần dựng cache O(M) | Deadline riêng, `NOT_EVALUATED`, LRU cache theo suất; rate limit tính theo số suất (BR-REC-018) |
| `SPLIT_TWO_GROUPS` với q = 6, `sameSectionOnly=false` | Số cặp tăng theo số section | Giới hạn L hàng kề, heap Top-3, deadline |

## 4. Kết luận lý thuyết

- Chi phí theo request tuyến tính theo M với hằng số nhỏ (6 phép nhân-cộng), độc lập với số phiên nhờ cache chung.
- Cập nhật tăng dần có chi phí phụ thuộc vào số ghế đổi và số phiên bị ảnh hưởng, không phụ thuộc N — điều kiện cần cho tải mở bán; cần đo (TC-REC-049).
- Phân rã chính xác O(1) mỗi phương án nhờ mô hình tuyến tính.
- Các chức năng spec v2 (giải thích theo tiêu chí, phễu không có kết quả, tính lại, What-if) dùng lại cache ứng viên nên chi phí mỗi lần là tuyến tính theo M; ngoại lệ là `OTHER_PERFORMANCE` (dựng cache suất khác) và `SPLIT_TWO_GROUPS` (ghép cặp) — cần đo (benchmark-plan Q6, Q7).
