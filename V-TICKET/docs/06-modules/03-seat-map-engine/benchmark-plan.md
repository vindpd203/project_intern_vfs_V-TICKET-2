# Benchmark Plan — MOD-03 Seat Map Engine (MAP)

> Trạng thái: **Kế hoạch — chưa chạy, chưa có kết quả.** Module: [README](README.md).
> Chiến lược benchmark chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md) · [performance-testing.md](../../14-testing/performance-testing.md) · Thực thi tại [MOD-13 LAB](../13-performance-laboratory/README.md).
> Liên quan: **PoC-03 render 50k ghế** (mindmap gốc (đánh số cũ), giai đoạn M1; tương ứng Phase 1 của lộ trình đặc tả v2).

## 1. Mục tiêu

| # | Câu hỏi cần trả lời | Quyết định phụ thuộc |
|---|---|---|
| B1 | Canvas 2D có render/pan/zoom mượt sơ đồ 50.000 ghế (mục tiêu nghiên cứu) trên thiết bị tham chiếu không? | Giữ ADR-006 hay chuyển WebGL; ngưỡng LOD `z1`, `z2` |
| B2 | Uniform grid hay R-tree cho viewer/editor? | OD-MAP-2 |
| B3 | Validate (A4) cho 50.000 ghế mất bao lâu; baseline O(n²) chậm hơn bao nhiêu? | `seat_map.validate_timeout_ms`, validate phía server (Phase 1) |
| B4 | Sinh/import/clone 50.000 ghế mất bao lâu trong PostgreSQL? | Batch size, `statement_timeout` |
| B5 | Payload và độ trễ API-MAP-016 khi nhiều khách cùng tải sơ đồ lúc mở bán | Snapshot jsonb (OD-MAP-3), cache |
| B6 | Bộ nhớ undo stack trường hợp xấu | `studio.undo_limit`, `studio.max_batch_ops` |
| B7 | Viewer có giữ được độ mượt khi nhận delta trạng thái liên tục lúc mở bán? | Gộp delta theo frame, kích thước ô lưới viewer, OD-MAP-11 (payload khách) |
| B8 | Tính khoảng cách/góc nhìn khi publish L tốn bao nhiêu so với tổng thời gian publish? | Giữ tính trong transaction publish hay tách bước |

## 2. Dataset

Sinh tất định bằng chính thư viện A1/A2 với seed cố định; lưu dạng JSON import (FEAT-MAP-020) trong `lab` (INV-012 — không ghi vào schema vận hành).

| Dataset | Số ghế | Cấu trúc | Mục đích |
|---|---|---|---|
| S | 1.000 | 4 section thẳng | Smoke, so baseline O(n²) đầy đủ |
| M | 10.000 | 12 section, 2 hàng cung | Nhà hát lớn |
| L | 50.000 | 40 section (thẳng + cung), 200 element, 1% ghế tiếp cận | Mục tiêu nghiên cứu 50.000 ghế/sự kiện |
| XL | 100.000 | Nhân đôi L | Stress — tìm điểm gãy, **không** phải mục tiêu |
| L-bad | 50.000 | 5% ghế trùng tọa độ, polygon 64 đỉnh | Trường hợp xấu cho A4 (EC-MAP-018) |

## 3. Môi trường

| Thành phần | Cấu hình ghi lại bắt buộc |
|---|---|
| Client desktop tham chiếu | CPU, RAM, GPU, trình duyệt + phiên bản, độ phân giải, DPR |
| Client mobile tham chiếu | Model, Chrome Android; dùng CPU throttling 4× của DevTools làm mô phỏng tầm thấp (ghi rõ là mô phỏng) |
| Server | CPU, RAM, phiên bản Node.js, PostgreSQL (Docker Compose), số kết nối pool |
| Mạng (B5) | k6 chạy cùng máy hay khác máy; băng thông |

Mọi kết quả phải kèm cấu hình máy, commit hash, dataset, số lần lặp (mindmap gốc (đánh số cũ): "Benchmark quy đổi quy mô, ghi rõ cấu hình máy"; rủi ro R07 benchmark trên một máy).

## 4. Kịch bản & metrics

| ID | Kịch bản | Metrics | Công cụ | Ngưỡng mục tiêu đề xuất (chưa kiểm chứng) |
|---|---|---|---|---|
| BM-01 | Mở viewer với dataset S/M/L/XL | Time-to-first-render (ms), parse JSON (ms), heap sau tải (MB) | Playwright + Performance API, DevTools trace | L desktop: first render ≤ 1.500 ms |
| BM-02 | Pan liên tục 10 s, zoom in/out 10 chu kỳ | FPS trung bình, p5 FPS, long tasks > 50 ms | Playwright + `requestAnimationFrame` sampler | L desktop: FPS trung bình ≥ 50; mobile mô phỏng ≥ 30 |
| BM-03 | Hit-test 10.000 điểm ngẫu nhiên (seed) | µs/truy vấn p50/p95 theo grid vs R-tree vs tuyến tính | Vitest/Jest bench (tinybench) | p95 ≤ 0,1 ms với L |
| BM-04 | Viewport query 1.000 khung ngẫu nhiên ở 3 mức zoom | µs/truy vấn, số ghế trả về | tinybench | — (so sánh tương đối) |
| BM-05 | Validate A4 trên S/M/L/L-bad | Thời gian (ms), số cặp ứng viên, bộ nhớ; baseline O(n²) chỉ trên S/M | Jest bench (Node) | L ≤ 2.000 ms server |
| BM-06 | Sinh 50.000 ghế (API-MAP-007 nhiều section), import L, clone L | Thời gian transaction (ms), số dòng/giây, WAL bytes | Testcontainers + script | Import L ≤ 30 s |
| BM-07 | k6: N người dùng ảo cùng GET API-MAP-016 trong 60 s (N = 100, 1.000, 5.000) | p50/p95/p99 latency, RPS, byte/response (gzip, brotli), tỷ lệ 304, CPU server | k6 | p95 ≤ 300 ms tại N = 1.000 (không gồm CDN) |
| BM-08 | Undo stack: 100 lệnh delete, mỗi lệnh 10.000 đối tượng | Heap (MB) | Playwright heap snapshot | ≤ 200 MB tăng thêm |
| BM-09 | Publish L (validate + checksum + update) | Thời gian (ms), thời gian giữ lock | Testcontainers | ≤ 5 s |
| BM-10 | Viewer dataset L nhận delta trạng thái mô phỏng 500 delta/giây (mỗi delta 1–6 ghế) trong 60 s, đồng thời pan liên tục | Thời gian áp delta (µs/sự kiện p50/p95), thời gian vẽ lại mỗi frame, FPS trung bình, long tasks, số lần tải lại snapshot | Playwright + WS giả lập (seed cố định) | Desktop: FPS trung bình ≥ 50, p95 áp delta ≤ 1 ms |
| BM-11 | Tính `distance_to_stage`, `view_angle_deg` (A11) và tessellation khu tham số (A10) trên L | Thời gian (ms), tỷ lệ so với BM-09 | Jest bench (Node) | ≤ 10% thời gian publish |

Ngưỡng là **giả thuyết để đánh giá**, sẽ được sửa sau lần đo đầu tiên; không được báo cáo như kết quả đã đạt. Quy mô 200.000 người truy cập khi mở bán (mục tiêu hệ thống) không thuộc phạm vi BM-07 — tải đó được [MOD-05 WRM](../05-virtual-waiting-room/README.md) điều tiết trước khi tới trang chọn ghế.

## 5. Quy trình

1. Sinh dataset (seed cố định) → lưu checksum dataset.
2. Warm-up 3 lần, đo 10 lần (client) / 5 lần (server); báo cáo median và p95, kèm độ lệch chuẩn.
3. So sánh cặp (grid vs R-tree, baseline vs cải tiến) trên **cùng** máy, cùng dataset.
4. Lưu kết quả vào `lab.benchmark_results` (MOD-13) và ghi tóm tắt + ADR nếu dẫn tới quyết định (ADR-006 xác nhận/điều chỉnh, OD-MAP-2/3).
5. Cập nhật TC-MAP-049, 051, 060, 061, 094 với kết quả thực tế **có bằng chứng** (BM-11 gắn với TC-MAP-051 vì cùng bước validate/publish).

## 6. Tiêu chí kết luận

| Kết quả | Hành động |
|---|---|
| BM-01/02 đạt ngưỡng với grid | Chốt Canvas 2D + grid; ghi `z1`, `z2` |
| BM-02 không đạt dù có LOD | Thử layer cache theo tile; vẫn không đạt → ADR mới đánh giá WebGL |
| BM-05 vượt ngưỡng | Validate theo section song song (worker thread) hoặc tăng timeout có kiểm soát |
| BM-07 payload lớn | Áp OD-MAP-3 (snapshot jsonb nén sẵn) |
| BM-10 không đạt | Gộp delta theo frame chặt hơn; giảm vẽ lại ở LOD thấp (chỉ cập nhật màu section theo tỷ lệ); cân nhắc OffscreenCanvas trong worker |
| BM-11 vượt ngưỡng | Tách tính khoảng cách/góc ra trước bước khóa version của publish (tính trên draft khi validate, publish chỉ kiểm checksum) |

## 7. Rủi ro đo lường

| Rủi ro | Giảm thiểu |
|---|---|
| Chỉ một máy đo (R07) | Ghi cấu hình; ưu tiên so sánh tương đối; khi có thể chạy lại trên máy thứ hai |
| Mobile mô phỏng ≠ thiết bị thật | Ghi rõ "mô phỏng"; bổ sung thiết bị thật nếu có |
| JIT warm-up làm sai lệch micro-benchmark | Warm-up + nhiều lần lặp, báo cáo phân phối |

## Kiểm tra trước khi công bố kết quả

So sánh hit-test với quét tuyến tính trên cùng tọa độ, kể cả khi zoom và khi hai khung bao giao nhau. Ghi sai lệch trước khi báo FPS.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.
