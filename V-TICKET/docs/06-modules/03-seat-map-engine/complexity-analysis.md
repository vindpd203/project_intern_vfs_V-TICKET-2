# Complexity Analysis — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Phân tích lý thuyết — **chưa có số đo**. Module: [README](README.md).
> Thuật toán: [algorithms.md](algorithms.md). Lý thuyết chung: [spatial-indexing.md](../../11-algorithms/spatial-indexing.md), [seat-generation.md](../../11-algorithms/seat-generation.md).

Ký hiệu: `n` ghế (≤ 50.000 — mục tiêu nghiên cứu), `m` polygon (section + element, thường ≤ 500), `v` đỉnh/polygon (≤ 64), `k` kết quả truy vấn, `q` đối tượng đang thao tác, `L` = 100 (undo), `B` hệ số nhánh R-tree (~16).

## 1. Bảng độ phức tạp

| Thao tác | Baseline | Cải tiến (đề xuất) | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|---|---|
| Sinh hàng thẳng/cung | Đặt tay O(n) thao tác | Công thức đóng | O(n) | O(n) | Bị chặn bởi insert DB, không phải tính toán |
| Đánh số | — | Duyệt tuần tự + HashSet skip | O(n + \|skip\|) | O(n) | |
| Kiểm tra nhãn trùng | Sắp xếp O(n log n) | HashSet | O(n) | O(n) | |
| Ghế–ghế va chạm | Cặp đôi O(n²) | Lưới đều | O(n) kỳ vọng, O(n²) xấu nhất | O(n) | Xấu nhất bị chặn bởi `MAX_REPORT` + timeout |
| Ghế–element | O(n·m·v) | Lưới + AABB | O(Σ_e k_e·v) | O(n) | k_e = ghế gần element e |
| Section–section | O(m²·v²) | AABB lọc trước | O(m² + p·v²), p = cặp AABB chồng | O(m) | m nhỏ |
| Ghế ngoài section | — | Point-in-polygon | O(n·v) | O(1) thêm | |
| Hạn chế tầm nhìn (`view_restriction` COMPUTED) | — | Lọc góc + cắt đoạn; điểm trong `RESTRICTED_VIEW_ZONE` qua lưới | O(n·m_o·v) | O(1) thêm | m_o = obstacle chặn tầm nhìn + vùng hạn chế |
| Cờ lối đi | — | Duyệt hàng theo `sort_index` | O(n) | O(1) thêm | |
| Build index (viewer) | — | Grid / STR R-tree | O(n) / O(n log n) | O(n) | Viewer: 1 lần mỗi layout |
| Viewport query | Duyệt O(n) | Grid / R-tree | O(ô + k) / O(log_B n + k) | — | Mỗi frame |
| Hit-test | O(n) | Grid / R-tree | O(1) kỳ vọng / O(log_B n) | — | Mỗi pointer move |
| Marquee select | O(n) | Index | O(ô + k) | O(k) | |
| Cập nhật index khi kéo q đối tượng | — | Grid | O(q) | — | R-tree: O(q log n) và suy giảm chất lượng |
| Undo/redo | Snapshot O(n) mỗi bước, O(L·n) bộ nhớ | Command + inverse | O(\|cmd\|) | O(Σ\|cmd\|) ≤ O(L·max_batch_ops) | |
| Diff 2 version | O(n²) so khớp | HashMap theo `seat_key` | O(n₁ + n₂) | O(n) | |
| Checksum publish | — | Tuần tự theo thứ tự ổn định đã index | O(n) (O(n log n) nếu phải sắp) | O(n) | JSON chuẩn hóa |
| Clone version | — | `INSERT … SELECT` | O(n) dòng | O(n) dòng DB | Tăng dung lượng — OD-MAP-4 |
| Render frame | Vẽ mọi ghế O(n) | LOD + culling + layer cache | O(k) | O(tile cache) | |
| Sinh đa giác khu tham số (A10) | Người dùng vẽ tay từng đỉnh | Tessellation theo sai số dây cung | O(V) mỗi khu, O(m·V) toàn sơ đồ | O(V) | V ≤ 64 |
| Khoảng cách & góc nhìn (A11) | Tính ở client mỗi lần xem, mỗi module tự tính | Tính một lần khi validate/publish, lưu cột | O(n·v) | O(1) thêm/ghế | v = đỉnh của STAGE primary |
| Căn chỉnh / phân bố (A12) | Kéo tay từng đối tượng | Hộp bao + composite `move` | O(q) align, O(q log q) distribute | O(q) | |
| Áp delta trạng thái viewer (A13) | Vẽ lại toàn canvas mỗi sự kiện O(n) | HashMap `seat_key`→chỉ số + mảng định kiểu + ô bẩn | O(c) mỗi sự kiện (c ghế đổi), O(k_dirty) mỗi frame | O(n) byte | Gộp nhiều sự kiện trong một frame |
| Lọc ngân sách/hạng (A13) | Duyệt đối tượng JS | Duyệt mảng định kiểu | O(n) khi đổi bộ lọc | O(n) byte | Không chạy mỗi frame |
| Tìm ghế theo mã (A13) | Duyệt O(n) | HashMap nhãn; tiền tố bằng tìm nhị phân | O(1) kỳ vọng; O(log n + r) gợi ý | O(n) | r = số gợi ý (≤ 10) |
| Ghi lịch sử chỉnh sửa | Snapshot O(n) mỗi revision | 1 dòng `ops` tóm tắt | O(\|ops\|) | O(\|ops\|) | Không lưu snapshot |

## 2. Ước lượng quy mô (lý thuyết, không phải số đo)

| Đại lượng | n = 1.000 | n = 10.000 | n = 50.000 |
|---|---|---|---|
| Số cặp baseline va chạm `n(n−1)/2` | ≈ 5,0·10⁵ | ≈ 5,0·10⁷ | ≈ 1,25·10⁹ |
| Số phép so với lưới (≈ 5 ô lân cận × ~4 ghế/ô × n) | ≈ 2·10⁴ | ≈ 2·10⁵ | ≈ 1·10⁶ |
| Kích thước ghế dạng cột trong API (~40 byte/ghế chưa nén, ước lượng) | ≈ 40 KB | ≈ 400 KB | ≈ 2 MB |
| Bộ nhớ index grid (con trỏ + key ô, ước lượng ~16 byte/ghế) | ≈ 16 KB | ≈ 160 KB | ≈ 800 KB |

Mục đích bảng: chọn thuật toán cải tiến; giá trị thực tế (thời gian, byte sau nén, heap) sẽ được **đo** theo [benchmark-plan.md](benchmark-plan.md) và ghi kèm cấu hình máy (mindmap gốc (đánh số cũ): "Benchmark quy đổi quy mô, ghi rõ cấu hình máy").

## 3. Trade-offs

| Lựa chọn | Lợi | Giá | Khi nào đổi |
|---|---|---|---|
| Lưới đều thay R-tree | Đơn giản, cập nhật O(1) | Kém khi kích thước đối tượng chênh lệch lớn (section polygon lớn vs ghế nhỏ) | Benchmark cho thấy query rect chậm ở zoom trung bình → R-tree cho viewer |
| Chặn `MAX_REPORT` | Validate không bùng nổ với dữ liệu xấu | Báo cáo không đầy đủ | Không — người dùng sửa rồi validate lại |
| Dây cung thay cung tròn | Đúng hình học va chạm | Tính `asin` | Không |
| Command + inverse | Bộ nhớ nhỏ | Phải viết inverse đúng cho mỗi lệnh | Không |
| Copy đầy đủ khi clone | FK rõ, query đơn giản | O(n) dòng/version | Dung lượng vượt ngưỡng vận hành (OD-MAP-4) |
| Server validate (Phase 1, bắt buộc) | Một nguồn sự thật | Phản hồi chậm hơn so với client | Client kiểm tra trực tiếp khi kéo chỉ là hỗ trợ trực quan; server vẫn là nguồn quyết định |
| Lưu khoảng cách/góc dẫn xuất | Một nguồn cho viewer, MOD-18, bộ lọc | Thêm 2 cột/ghế; phải tính lại khi đổi STAGE | Không |
| Gộp delta theo frame | Không vẽ lại nhiều lần trong một frame | Độ trễ hiển thị ≤ 1 frame | Không |
