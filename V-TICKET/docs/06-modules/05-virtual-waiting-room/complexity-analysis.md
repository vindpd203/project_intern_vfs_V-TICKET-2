# Phân tích độ phức tạp — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Ký hiệu theo [algorithms.md §1](algorithms.md). Thêm: `Q` = quota một tick, `m` = số request/giây, `R` = số room đang mở, `k` = số entry trong cửa sổ tín hiệu. B-tree trên PostgreSQL coi là O(log n). Đây là phân tích lý thuyết; số đo thực tế chỉ có sau [benchmark-plan.md](benchmark-plan.md).

## 1. Theo thao tác

| Thao tác | Thời gian | Bộ nhớ / lưu trữ | Ghi chú |
|---|---|---|---|
| Join (API-WRM-001) | O(log n) — `nextval` O(1) + kiểm unique index + INSERT | O(1) mỗi entry (~300–400 byte/dòng + index) | Không khóa dòng dùng chung |
| Join lặp (idempotent) | O(log n) | O(1) | Tra partial unique index |
| Poll trạng thái (API-WRM-002) | O(log n) PK + O(1) snapshot | O(1) | Baseline COUNT là O(pᵢ) — loại khi tải cao |
| Heartbeat | O(log n) nếu ghi; O(1) nếu bị gộp | O(1) | Ghi tối đa 1 lần/30 giây/entry |
| Tick tiếp nhận | O(Q · log n) + O(d · log n) với d = entry bị bỏ qua | O(Q) | `SKIP LOCKED` theo index `(room_id, queue_number) WHERE WAITING` |
| Đếm `S(t)` | O(log n + S) | O(1) | Có thể duy trì bộ đếm trong `stats` để O(1) |
| Vị trí ước tính (§3.3) | O(1) / entry | O(1) | Phụ thuộc snapshot `h`, `a_gap` |
| Xếp hạng chính xác theo chu kỳ (§3.4) | O(n) / chu kỳ / room | O(n) tạm thời ở publisher | 200.000 entry → một index-only scan mỗi 5 giây |
| Redis `ZRANK` (chờ PoC) | O(log n) / truy vấn | O(n) trong Redis | Chỉ sau ADR-008 |
| ETA | O(1) | O(1) | EWMA |
| Gộp trùng khi claim | O(log n) | O(1) | 2 lookup + 2 UPDATE trong 1 transaction |
| Tín hiệu cụm IP | O(k) / cửa sổ với GROUP BY, hoặc O(1) amortized với bộ đếm trượt | O(số ip_hash khác nhau) | Chạy nền, không trên đường join |
| Verify token | O(1) chữ ký (Ed25519 ~ hằng số) + O(log N_tok) PK lookup | O(số khóa) | N_tok = số token của room |
| Expiry job | O(E · log n) / lần chạy, E = token hết hạn | O(lô 1.000) | |
| Đóng room | O(n) | O(1) | UPDATE theo lô 5.000 để tránh transaction dài |
| Bảo vệ quá tải (§6) | O(1) / cửa sổ / room + chi phí đọc metrics | O(1) | Chạy 10 giây/lần, ngoài đường join |
| Join có khóa MOD-16 (§7.1) | O(log n) + 1 lời gọi in-process (timeout 50 ms) | O(1) | Gọi trước transaction |
| Kiểm tư cách đợt bán | O(1) so hash hoặc 1 lời gọi API-FAE-021 (index `draw_id, user_id` phía FAE) | O(1) | Fail-closed |
| Tick `PRIORITY` (§7.2) | O(c · log n) đếm backlog + O(Q · log n) chọn, c = số lớp (≤ 4) | O(Q) | |
| Xếp hạng khi cửa sổ ngẫu nhiên đóng (§7.3) | O(n) một lần / room | O(n) tạm thời ở publisher | Sau đó §3.4 |
| Recall (§8.1) | O(log n) | O(1) | 1 UPDATE có guard |
| Chờ tối đa (§8.2) | O(k · log n) / lần chạy, k = entry chạm ngưỡng | O(lô) | Dừng sớm theo `joined_at` |
| Flush `queue_room_metrics` | O(R) INSERT / 10 giây | O(R · số bucket) | R = room đang mở |

## 2. Theo hệ thống (trường hợp mục tiêu 200.000 người — giả định, chưa đo)

| Đại lượng | Ước lượng lý thuyết | Giả định |
|---|---|---|
| Ghi khi join | ≈ m_join INSERT/giây; nếu 200.000 join trong 60 giây ⇒ ~3.300 INSERT/giây đỉnh | Phân bố đều trong 60 giây — thực tế dồn vào vài giây đầu, rate limit + retry jitter dàn tải |
| Ghi heartbeat | ≤ n / 30 ≈ 6.700 UPDATE/giây với n = 200.000 | Nếu WS ping chỉ cập nhật bộ nhớ và chỉ ghi khi thay đổi trạng thái kết nối, giảm đáng kể — cần benchmark B2 |
| Đọc poll (khi WS down) | n / `pollAfterSeconds` ≈ 20.000 PK read/giây với 10 giây | Snapshot room in-memory, không đếm |
| Tick | Q ≤ r · 1 giây; với hard cap 6.000/phút ⇒ ≤ 100 entry/tick | Rẻ so với join |
| WS fan-out | n message / 5 giây ≈ 40.000 msg/giây | Gateway WS (MOD-14) là điểm nghẽn tiềm năng |
| Lưu trữ | n · ~1 KB (dòng + 4–5 index) ≈ 200 MB / room đỉnh | Ước lượng thô |

## 3. So sánh phương án tính vị trí

| Phương án | Mỗi request | Mỗi chu kỳ (cả room) | Độ chính xác | Phụ thuộc |
|---|---|---|---|---|
| COUNT theo request | O(pᵢ) | O(n²) nếu mọi người poll | Chính xác | PostgreSQL |
| Ước tính từ `h` (FIFO, mặc định) | O(1) | O(n) để đẩy | Xấp xỉ, không tăng | PostgreSQL |
| Quét xếp hạng theo chu kỳ | O(1) (đọc kết quả) | O(n) | Chính xác tại thời điểm quét | PostgreSQL |
| Redis sorted set | O(log n) | O(n log n) | Chính xác | Redis (chờ PoC-01) |

## 4. Điểm nghẽn dự đoán (cần kiểm chứng)

| # | Điểm nghẽn | Giảm thiểu đề xuất |
|---|---|---|
| 1 | WAL/IO do INSERT join + UPDATE heartbeat | Gộp ghi heartbeat; `fillfactor` thấp cho `queue_entries`; cân nhắc UNLOGGED không được (cần bền vững) |
| 2 | Kết nối DB khi join đột biến | Pool giới hạn + rate limit trước pool; 503 nhanh thay vì xếp hàng trong pool |
| 3 | WS fan-out | Throttle 5 giây, gửi delta, chỉ gửi khi vị trí đổi ≥ 1% |
| 4 | Index bloat sau nhiều đợt bán | Xóa/partition dữ liệu room `CLOSED` theo lifecycle |
