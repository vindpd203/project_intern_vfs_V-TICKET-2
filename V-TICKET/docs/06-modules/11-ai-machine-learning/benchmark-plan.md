# Benchmark Plan — MOD-11 AI & Machine Learning (AIM)

> **Chưa thực hiện, chưa có kết quả.** Kế hoạch đánh giá chất lượng mô hình (offline) và hiệu năng (thời gian, tài nguyên). Mọi ngưỡng là **mục tiêu đề xuất**. Tuân thủ nguyên tắc mindmap: "So sánh thuật toán tái lập được", "Mô phỏng tất định", "Benchmark quy đổi quy mô, ghi rõ cấu hình máy" (rủi ro R07).
> Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [performance-testing.md](../../14-testing/performance-testing.md).

## 1. Mục tiêu

1. Xác định mô hình cải tiến có vượt baseline trên metric chính không (BR-AIM-010).
2. Định lượng **khoảng cách mô phỏng–thực tế** khi có dữ liệu thật.
3. Đo thời gian huấn luyện/suy luận và tài nguyên so với giới hạn vận hành (timeout 60 phút, batch ≤ chu kỳ lịch).

## 2. Datasets

| ID | Nguồn | Nội dung | Kích thước dự kiến | Nhãn | Dùng cho |
|---|---|---|---|---|---|
| DS-AIM-01 | MOD-19 mô phỏng bán vé | Đường cong bán theo giờ, giá, hàng đợi; ≥ 200 run, 3 cỡ địa điểm (2.000 / 10.000 / 50.000 ghế), 5 thể loại; seed huấn luyện ≠ seed đánh giá | ~1,44 triệu dòng feature giờ | Doanh số thật của run | A1, A2, A3 |
| DS-AIM-02 | MOD-19 + kịch bản bot | Như DS-AIM-01, tiêm 0,5–2% thực thể bot với 4 kiểu: giữ ghế xoay vòng, quét nhiều suất, thanh toán lỗi hàng loạt, nhiều tài khoản/IP | 50 run | `is_bot` theo kiểu | A4 |
| DS-AIM-03 | MOD-19 hàng đợi | Phòng chờ 20.000–200.000 lượt (200.000 là mục tiêu nghiên cứu), hành vi bỏ theo hàm hazard phụ thuộc thời gian chờ | 30 run | `ABANDONED` trong 10 phút | A7 |
| DS-AIM-04 | MOD-19 khách dài hạn | 100.000 khách tổng hợp, 12 tháng, ~500 sự kiện, sở thích ẩn theo thể loại/thành phố | ~300.000 tương tác | Tương tác cuối bị ẩn | A5, A6 |
| DS-AIM-05 | Event log thật (staging/production) | Khi có hoạt động thật | Chưa có | Doanh số thật | Đánh giá lại mọi họ, đo sim-to-real gap |
| DS-AIM-06 | MOD-13 load test | Event sinh bởi k6 | Theo kịch bản tải | Không có ý nghĩa hành vi | **Chỉ** benchmark hiệu năng pipeline, không huấn luyện |
| DS-AIM-07 | MOD-19 mô phỏng mở bán (đặc tả v2) | Bộ đếm phòng chờ theo phút, đăng ký bốc thăm, ≥ 100 đợt bán | Hàng trăm đợt | Lưu lượng thực tế mô phỏng | TRAFFIC_FORECAST |
| DS-AIM-08 | MOD-19 chọn ghế (đặc tả v2) | Lịch sử chọn khối ghế với tập lựa chọn tại thời điểm chọn, sở thích ẩn đã biết | 100.000 lần mua | Khối được chọn | SEAT_PREFERENCE, gợi ý khu |
| DS-AIM-09 | MOD-19 giá & khuyến mãi (đặc tả v2) | Thay đổi giá, chương trình khuyến mãi có độ co giãn ẩn đã biết | ≥ 200 run | ε thật, lượt dùng | PRICE_ELASTICITY, PROMOTION_IMPACT |
| DS-AIM-10 | MOD-19 + kịch bản lạm dụng nghiệp vụ (đặc tả v2) | Tiêm giữ ghế xoay vòng, lỗi thanh toán dồn, chuỗi chuyển nhượng, bán lại nhanh; kèm nhóm hợp lệ chung IP | Như DS-AIM-02 | Nhãn từng quy tắc | ANOMALY_DETECTION + A13 |
| DS-AIM-11 | Fixture báo cáo (đặc tả v2) | Event log tổng hợp 1 tháng: 10.000–500.000 vé | Theo cấu hình | Tổng đối chiếu tính tay | Projection, chạy báo cáo, xuất file (hiệu năng) |

Ghi chú trung thực: DS-AIM-01..04 phản ánh giả định của người viết kịch bản. Mô hình "tốt" trên các dataset này chỉ chứng minh pipeline đúng và mô hình học được cấu trúc giả định — **không** chứng minh dự báo đúng thị trường thật.

## 3. Metrics

| Họ | Metric chính | Metric phụ | Guardrail đề xuất |
|---|---|---|---|
| DEMAND_FORECAST | WAPE | MAE, MAPE (y > 0), pinball loss | Coverage P10–P90 ∈ [70%, 90%] |
| REVENUE_FORECAST | APE doanh thu cuối tại T−7 ngày | APE tại T−30, T−1 | Coverage |
| SELLOUT_TIME | Brier score | MAE giờ của T_{0.5}, calibration | — |
| ANOMALY_DETECTION | F1 | Precision, recall, PR-AUC, cảnh báo/cửa sổ | ≤ 50 cảnh báo/cửa sổ 15 phút |
| EVENT_RECOMMENDATION | NDCG@10 | Precision@10, recall@10, coverage, novelty | Coverage ≥ 30% |
| CUSTOMER_SEGMENTATION | Silhouette | Davies–Bouldin, ARI bootstrap | Nhóm nhỏ nhất ≥ 10; ARI ≥ 0,7 |
| QUEUE_ABANDONMENT | AUC-ROC | PR-AUC, Brier, ECE, MAE số bỏ/10 phút | ECE ≤ 0,05 |
| Hiệu năng | Thời gian huấn luyện, thời gian batch, p95 API serving | RAM đỉnh, CPU | Huấn luyện ≤ 60 phút; batch nhu cầu ≤ 10 phút; p95 gợi ý ≤ 150 ms |
| TRAFFIC_FORECAST | WAPE (người vào 60 phút đầu) | Coverage, sai số giờ cao điểm | Coverage P10–P90 ∈ [70%, 90%] |
| OCCUPANCY_FORECAST | MAE điểm % lấp đầy | Sai số tỷ lệ có mặt | Coverage |
| SEAT_PREFERENCE | Log-loss | Hit-rate@3 | Không thấp hơn baseline |
| PROMOTION_IMPACT | WAPE lượt dùng | Sai số doanh thu ròng | Coverage |
| PRICE_ELASTICITY | RMSE log-sales (holdout) | Sai số ε so với giá trị ẩn (dữ liệu mô phỏng) | Dấu ε ≤ 0 trên ≥ 80% hạng |
| Hiệu năng (đặc tả v2) | Thời gian một chu kỳ chấm điểm bất thường; độ trễ projection; thời gian chạy run và xuất theo định dạng | RAM đỉnh | Mục tiêu đề xuất: chu kỳ < 5 phút (không chạy chồng); xuất 500.000 dòng XLSX ≤ 5 phút; p95 gợi ý khu ≤ 200 ms — **chưa đo** |

## 4. Quy trình

1. **Chuẩn bị:** sinh DS-AIM-01..04 với seed ghi lại; lưu `ml_datasets` có checksum.
2. **Chia dữ liệu:** rolling-origin 4 fold theo thời gian; với mô phỏng, nhóm run theo seed: 70% seed huấn luyện, 30% seed đánh giá (không trộn run giữa hai tập).
3. **Chạy baseline** của họ trên mọi fold.
4. **Chạy mô hình cải tiến** với 3 seed khác nhau; báo trung bình ± độ lệch chuẩn.
5. **So sánh:** cải thiện % = (baseline − model) / baseline cho metric "nhỏ hơn tốt hơn"; kiểm định ý nghĩa bằng bootstrap 1.000 lần trên fold (khoảng tin cậy 95% của chênh lệch không chứa 0).
6. **Kiểm tra leakage:** chạy lại với feature bị xáo trộn theo thời gian — metric phải giảm mạnh; nếu không, nghi ngờ leakage.
7. **Hiệu năng:** đo trên cấu hình ghi rõ; lặp 3 lần, báo trung vị.
8. **Sim-to-real (khi có DS-AIM-05):** đánh giá mô hình huấn luyện trên mô phỏng trên dữ liệu thật; báo chênh lệch metric; nếu sai số thật > baseline → không giữ ở PRODUCTION.

## 5. Môi trường (phải ghi trong mỗi báo cáo)

| Mục | Ghi nhận |
|---|---|
| CPU / số lõi / RAM | Ví dụ máy cá nhân của nhóm — ghi chính xác model |
| OS, Docker version, giới hạn container | 4 GB RAM / 2 vCPU (đề xuất cho pipeline) |
| Python, scikit-learn, NumPy, pandas/polars | Phiên bản chính xác (lock file) |
| PostgreSQL version | |
| Git SHA pipeline, seed, dataset checksum | Bắt buộc |

## 6. Mẫu báo cáo kết quả

| Họ | Dataset | Fold | Baseline | Mô hình | Cải thiện % | CI 95% | Guardrail | Thời gian huấn luyện | Cấu hình |
|---|---|---|---|---|---|---|---|---|---|
| (điền sau khi chạy) | | | | | | | | | |

Bảng trên **cố ý để trống** — chỉ điền khi đã chạy, kèm đường dẫn artifact và log.

## 7. Tiêu chí kết luận

| Kết luận | Điều kiện |
|---|---|
| Đủ điều kiện đề xuất promote | Cải thiện ≥ 5% metric chính, CI 95% không chứa 0, guardrail đạt, leakage test đạt |
| Giữ baseline | Không đạt điều kiện trên — baseline vẫn được phục vụ (đơn giản, giải thích được) |
| Chặn hướng khách hàng | `syntheticRatio ≥ 0,5` với họ gợi ý (BR-AIM-007) |

## 8. Liên kết test

TC-AIM-012 (tái lập), TC-AIM-022 (bất thường), TC-AIM-035 (báo cáo đánh giá), TC-AIM-050, 051, 052 (hiệu năng); đặc tả v2: TC-AIM-062 (lưu lượng), TC-AIM-064, 065 (khu, sở thích), TC-AIM-067, 069 (khuyến mãi, giá), TC-AIM-071..073 (quy tắc bất thường), TC-AIM-077 (giám sát), TC-AIM-086 (projection), TC-AIM-089, 090 (hiệu năng xuất, chu kỳ chấm điểm).

## Kiểm tra trước khi công bố kết quả

Chia tập theo thời gian sự kiện, giữ tập đánh giá riêng và so với dự báo đơn giản. Báo lỗi theo từng phân khúc, loại dữ liệu phát sinh sau thời điểm dự báo.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.
