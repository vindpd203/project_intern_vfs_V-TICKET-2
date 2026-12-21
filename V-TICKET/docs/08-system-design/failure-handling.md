# Failure Handling — V-TICKET 2.0

> Chế độ lỗi dự kiến, cách phát hiện, giảm thiểu, giảm cấp (degradation) và phục hồi. Danh sách lỗi bám theo
> mục "Mô phỏng sự cố" trong mindmap gốc (Redis down, DB quá tải, worker dừng, WebSocket mất kết nối) và bổ sung
> outbox lag, payment provider timeout. Trạng thái: **Proposed**; kịch bản kiểm thử tại [failure-simulation.md](../14-testing/failure-simulation.md).

## 1. Nguyên tắc

1. **An toàn trước, khả dụng sau:** khi không chắc, từ chối giữ ghế/thu tiền thay vì có nguy cơ bán trùng (INV-001) hoặc thu trùng (INV-004).
2. Không mất dữ liệu đã commit: event đi qua outbox, job có checkpoint.
3. Mọi trạng thái trung gian có timeout và đường bù trừ ([consistency-strategy.md §4](consistency-strategy.md#4-saga)).
4. Giảm cấp có chủ đích, có thông báo cho khách và Operator (ROLE-07) — không im lặng.

## 2. Ma trận chế độ lỗi

| ID | Lỗi | Phát hiện | Giảm thiểu | Giảm cấp | Phục hồi |
|---|---|---|---|---|---|
| FM-01 | PostgreSQL quá tải (pool cạn, lock wait tăng) | Metric: pool wait, `lock_timeout` errors, p95 hold latency, CPU DB | Giới hạn pool, `lock_timeout`/`statement_timeout`, phòng chờ giảm tốc độ nhả, pre-check từ chối sớm | Trả `503` có `Retry-After` cho hold mới; trang xem sự kiện vẫn chạy từ CDN; Operator có thể `sales_paused` (`catalog.performance.sales_paused`) | Tăng tốc độ nhả dần; hold đã tạo vẫn còn TTL, không mất |
| FM-02 | PostgreSQL không khả dụng | Health check, lỗi kết nối | Không có (source of truth) | Toàn bộ thao tác ghi dừng; SPA hiển thị trang bảo trì; WS ngừng phát delta | Khôi phục DB ([backup-recovery.md](../16-devops/backup-recovery.md)); scheduler chạy bù expire hold; outbox relay gửi tiếp từ chỗ dừng |
| FM-03 | Redis down (nếu ADR-008 chấp nhận Redis) | Health check, lỗi client Redis | Redis **không** giữ dữ liệu quyết định → không ảnh hưởng tính đúng | Rate limit chuyển in-memory theo node; WS fan-out nhiều node chuyển sang `LISTEN/NOTIFY` hoặc client poll snapshot mỗi N giây; vị trí hàng đợi đọc từ PostgreSQL | Tự động dùng lại khi Redis lên; không cần đồng bộ ngược |
| FM-04 | Worker dừng | Heartbeat worker, tuổi hold `ACTIVE` quá hạn lớn nhất, outbox lag | Job chạy trong process API (ADR-018 Proposed), khóa advisory + `SKIP LOCKED`; restart chạy lại an toàn. Worker dự phòng chỉ khi đã tách worker | Ghế đã hết hạn chưa được trả về → giảm tồn kho bán được tạm thời; **bảo vệ**: điều kiện hold trong BKG luôn kiểm tra `expires_at > now()` nên hold quá hạn không thể thanh toán | Worker lên lại xử lý tồn đọng theo lô; cảnh báo Operator nếu quá ngưỡng |
| FM-05 | WebSocket mất kết nối (client hoặc node WS) | Client: heartbeat timeout; server: số kết nối giảm đột ngột | Reconnect với backoff + jitter (tránh herd) | Client hiển thị "Đang kết nối lại", poll snapshot định kỳ; đồng hồ hold vẫn chạy theo `expiresAt` | Khi nối lại gửi `lastSeq`; hở `seq` → tải lại snapshot |
| FM-06 | Outbox lag (relay chậm hoặc message lỗi lặp) | Metric: tuổi message chưa gửi lâu nhất, số message pending, số `dead_letter` | Relay theo lô, retry backoff, poison message chuyển `dead_letter` không chặn hàng | Ghế trên UI cập nhật chậm; vé phát hành chậm — dữ liệu nguồn vẫn đúng | Sửa consumer, phát lại `dead_letter` (idempotent nên an toàn); đối soát §6 của [consistency-strategy.md](consistency-strategy.md) |
| FM-07 | Payment provider timeout / không phản hồi | Timeout gọi provider, attempt `PENDING` quá ngưỡng | Hold và ghế chuyển `PAYMENT_PENDING` → có `payment.grace_seconds`; gọi lại bằng cùng Idempotency-Key; job hỏi trạng thái (status inquiry) | Khách thấy "Đang xác nhận thanh toán", không cho bấm thanh toán lần hai | Kết quả về sau grace → đơn đã `EXPIRED`: hoàn tiền `LATE_PAYMENT` tự động (FM-11); kết quả về trong grace: xác nhận đơn |
| FM-08 | Callback thanh toán trùng / sai thứ tự | Unique `provider_txn_id` vi phạm; state guard từ chối | Consumer idempotent | — | Ghi log, không xử lý lại |
| FM-09 | Allocation vượt thời gian (R05) | Timeout trong thư viện | Timeout + fallback greedy | Trả gợi ý kém tối ưu hơn kèm cờ `fallback=true` | Ghi log cho benchmark |
| FM-10 | Simulation chạy nặng ảnh hưởng vận hành | CPU/IO DB tăng khi có `sim.runs` `RUNNING` | Chạy ở worker riêng, DB role `sim` bị giới hạn tài nguyên (đề xuất) | Tạm dừng run (`PAUSED`) | Tiếp tục khi tải giảm |
| FM-11 | Thanh toán thành công sau khi hold hết hạn (WF-GEN-014) | Consumer BKG nhận `payment.payment.succeeded` cho đơn `EXPIRED`/`CANCELLED`; metric tỷ lệ thanh toán muộn | Grace period + status inquiry (FM-07) | Không cấp ghế, không giành lại ghế từ khách khác (INV-001) | Refund `LATE_PAYMENT` tự duyệt; tỷ lệ tăng đột biến → Operator mở incident MOD-12 xử lý theo lô (Phase 4) |
| FM-12 | Đã thu tiền nhưng không có vé (WF-GEN-015) | Job orphan detector PAY (mỗi 60 giây): đơn `PAID` thiếu `ticket.ticket.issued` quá `payment.orphan_detect_minutes` | Phát hành vé idempotent, retry consumer | Khách thấy "Vé đang được phát hành" | `payment.payment.orphaned` → TKT phát hành lại; quá `payment.orphan_resolution_minutes` → refund `TICKET_NOT_ISSUED`; MOD-20 truy vết (Phase 5) |
| FM-13 | Gửi thông báo thất bại (SMTP sink/adapter lỗi) | `notification_deliveries` `FAILED`, metric tỷ lệ lỗi theo kênh | Retry backoff theo kênh | In-app vẫn có (bản ghi `notifications`) | Thất bại cuối → `notification.delivery.failed`; Operator gửi lại; MOD-09 hỗ trợ khách |
| FM-14 | Consumer quyết định phê duyệt bị kẹt | Đối tượng `PENDING_APPROVAL` trong khi request đã quyết định (đối soát) | Consumer idempotent, retry | Đối tượng chưa đổi trạng thái — an toàn (không thực thi khi chưa xử lý quyết định) | Phát lại event từ `dead_letter` |
| FM-15 | Cần bảo trì / sự cố hạ tầng kéo dài | Operator, health check | Chế độ bảo trì `maintenance_windows` (MOD-14): không chồng lấn đợt mở bán đang mở trừ khi suất đã `SALES_PAUSED`; trong cửa sổ chặn ghi theo phạm vi, allowlist gồm route hoàn tất thanh toán của MOD-08 (BR-OPS-031) | Trả `503 OPS_MAINTENANCE_MODE` + `Retry-After`; WS `system.maintenance_changed`; khách đang `PAYMENT_PENDING` vẫn hoàn tất được | Kết thúc cửa sổ; ghi `recovery_runs` nếu là khôi phục sau sự cố |

## 3. Phân tích chi tiết: Payment provider timeout (FM-07)

**Problem.** Khách bấm thanh toán ở phút thứ 4:50 của hold 5 phút; provider không trả lời trong 30 giây.

**Options.**
(a) Coi timeout là thất bại → trả ghế: khách có thể bị trừ tiền mà mất ghế.
(b) Giữ ghế vô thời hạn tới khi biết kết quả: ghế bị khóa lâu, có thể bị lạm dụng.
(c) Grace period có giới hạn + status inquiry + hoàn tiền tự động nếu kết quả đến muộn.

**Trade-offs.** (c) cân bằng giữa quyền lợi khách và tồn kho; đánh đổi là cần saga bù trừ.

**Proposed Decision.** (c) với `payment.grace_seconds` = 120 (đề xuất, domain-model §5 — quyết định mở). **Consequences:** có thể phát sinh refund tự động; phải đo tỷ lệ trong load test MOD-13 (Phase 5) và mô phỏng MOD-19.

## 4. Giám sát tối thiểu cần có (Phase 1–2)

| Tín hiệu | Ngưỡng cảnh báo (đề xuất, cần hiệu chỉnh) |
|---|---|
| Tuổi outbox message pending lâu nhất | > 10 giây |
| Hold `ACTIVE` quá hạn chưa expire | > 30 giây |
| Tỷ lệ `409 BKG_SEAT_UNAVAILABLE` | Chỉ để quan sát (cao là bình thường khi mở bán) |
| Tỷ lệ `5xx` trên `POST` hold | > 1% trong 1 phút |
| Payment `PENDING` quá grace | > 0 |
| Vi phạm đối soát INV-002/INV-004 | > 0 (cảnh báo nghiêm trọng) |
| Ghế bán trùng (bộ đếm tính đúng `double_sold_seats`, MOD-13) | > 0 (cảnh báo nghiêm trọng; mục tiêu đặc tả v2 0%) |
| Payment `orphan_status = DETECTED` | > 0 |
| `notification_deliveries` `FAILED` cuối cùng | Tỷ lệ > 1% trong 15 phút (đề xuất) |

Chi tiết công cụ: [monitoring.md](../16-devops/monitoring.md).

## 5. FMEA (Phase 3 — 21/12/2026)

> Thẩm định thiết kế, **chưa kiểm chứng bằng tiêm lỗi**. Phân loại phục hồi: **Auto** (hệ thống tự hồi, không cần người), **Recon** (job đối soát phát hiện, xử lý bằng lệnh bù trừ idempotent đã định nghĩa — không sửa dữ liệu tay), **Manual** (Operator/on-call quyết định). Bổ sung cho bảng §2; mã FM cũ được tham chiếu, không đánh số lại.

| ID | Failure | Cause | Impact | Detection | Prevention | Recovery | Loại | Residual |
|---|---|---|---|---|---|---|---|---|
| FM-16 | Backend crash / restart | Lỗi không bắt, OOM, deploy | Request đang chạy mất; tx chưa commit rollback | `ApiDown`, Docker restart count | Tx ngắn, không trạng thái trong RAM quyết định đúng sai; graceful shutdown ([deployment §6.4](../16-devops/deployment.md#64-health-readiness-và-graceful-shutdown)) | Docker `restart: unless-stopped`; client retry cùng `Idempotency-Key` | Auto | Client có thể thấy lỗi mạng một lần. **Hiện tại** code chưa xử lý SIGTERM |
| FM-02 | DB không khả dụng | Container dừng, đĩa đầy | Mọi ghi dừng | `DbDown`, readiness fail | Volume theo dõi đĩa (`DiskUsageHigh`) | Khôi phục; sweeper và relay chạy bù | Auto (DB lên lại) / Manual (restore) | Mất dữ liệu ≤ RPO nếu phải restore |
| FM-17 | Transaction thất bại giữa chừng | `lock_timeout`, `statement_timeout`, deadlock, vi phạm constraint | Một request lỗi | Tỷ lệ lỗi theo mã, `pg_stat_database.deadlocks` | Một use case = một tx; outbox cùng tx; thứ tự khóa cố định theo `performance_seat_id` | ROLLBACK toàn bộ; trả 409/503; client retry cùng key | Auto | Không trạng thái lai nếu outbox cùng tx |
| FM-03 | Cache/Redis down | — (chưa dùng Redis) | Không ảnh hưởng tính đúng | Health | Redis không giữ dữ liệu quyết định | Tự dùng lại | Auto | Chỉ áp dụng nếu ADR-008 Accepted |
| FM-04 | Job/relay crash (trong process API theo ADR-018 Proposed = FM-16; `worker` riêng nếu đã tách) | OOM, lỗi job | Hold quá hạn chưa trả, vé phát chậm, thông báo chậm | Heartbeat, `HoldExpiryStalled`, outbox lag | `SKIP LOCKED`, lease job; BKG kiểm `expires_at > now()` lazy (TC-BKG-019) | Worker lên lại xử lý tồn | Auto | Tồn kho bán được giảm tạm; không bán trùng |
| FM-18 | Queue/broker down | Không áp dụng: không có broker, không pg-boss; scheduler + outbox relay chạy trong process API, hàng việc nằm trong PostgreSQL (Proposed, ADR-018) | = FM-02 | — | Không thêm broker trước khi có số đo (ADR-001) | — | — | — |
| FM-07 | Payment timeout | Provider chậm | Khách chờ, ghế `PAYMENT_PENDING` | Attempt `PENDING` quá ngưỡng | Grace + status inquiry | §3 | Auto / Recon | Hoàn tiền `LATE_PAYMENT` nếu thành công muộn |
| FM-13 | Notification thất bại | Adapter lỗi | Khách không nhận email | `notification_deliveries FAILED` | Retry backoff, in-app luôn có | Operator gửi lại | Auto → Manual | Thấp — vé vẫn xem được trong app |
| FM-19 | Event trùng | Relay giao lại sau crash, callback lặp | Có thể phát vé/ghi sổ hai lần nếu consumer sai | Unique vi phạm trong log, bộ đếm tính đúng | `processed_events(consumer, event_id)` cùng tx + partial unique INV-002/004 | Bỏ qua bản trùng | Auto | 0 nếu constraint có migration |
| FM-20 | Network partition app ↔ DB | Mạng Docker, Toxiproxy | Kết quả commit không rõ với app (commit xong nhưng mất phản hồi) | Lỗi kết nối, timeout | Idempotency record ghi **trong** tx nghiệp vụ | Client retry cùng key → nhận lại kết quả đã commit | Auto | Client cần giữ key; key mới = request mới |
| FM-21 | Deploy dở dang | Migration xong nhưng `api` mới lỗi; `worker` mới, `api` cũ (khi đã tách worker) | Hai phiên bản code cùng chạy trên một schema | Smoke fail, readiness, phiên bản trong log | Expand/contract; migration tương thích N-1 ([deployment §4.3](../16-devops/deployment.md#43-expandcontract)) | Rollback image (expand-only) hoặc roll-forward | Manual | Release có migration contract không rollback được |
| FM-22 | Hold hết hạn đúng lúc thanh toán | Race sweeper vs callback | Bán ghế đã trả / trả ghế đang trả tiền | C05, TC-PAY-026 | Trạng thái `PAYMENT_PENDING` + grace; UPDATE có điều kiện trên trạng thái | Late success → refund `LATE_PAYMENT` (FM-11) | Auto / Recon | Khách trả tiền nhưng không có ghế, được hoàn tự động |
| FM-23 | Thanh toán không nhất quán | Payment `SUCCEEDED` mà đơn chưa `PAID`, hoặc ngược lại | Mất tiền khách / vé không tiền | Đối soát [consistency §6](consistency-strategy.md#6-đối-soát-reconciliation), `vticket_invariant_violations_total` | Payment + journal + outbox một tx | §6.1 | Recon | Chậm tối đa chu kỳ đối soát |
| FM-24 | Check-in trùng | Hai cổng quét cùng QR; offline | Hai người vào bằng một vé | `REJECTED_ALREADY_CHECKED_IN`, `duplicate_offline_total` | UPDATE có điều kiện + unique `checkins` (INV-006) | Online: không cần; offline: cảnh báo Staff/Operator | Auto (online) / Manual (offline) | Offline: phát hiện sau khi người thứ hai vào ([security-overview §6.6](../15-security/security-overview.md#66-giới-hạn-check-in-offline-br-tkt-022)) |
| FM-25 | Lệch đồng hồ | Container/host lệch NTP; thiết bị Staff lệch giờ | Hold hết hạn sớm/muộn; QR động sai cửa sổ; JWT `exp` sai | Chênh `now()` DB với giờ app trong log khởi động | Mọi hạn nghiệp vụ tính bằng `now()` của DB; QR động chấp nhận ±1 cửa sổ; JWT `clockTolerance` nhỏ | Đồng bộ NTP host | Auto / Manual | Thiết bị offline lệch giờ chỉ ảnh hưởng QR động (Phase 4) |
| FM-12 | Đã trả tiền chưa có vé | Consumer TKT lỗi, relay dừng | Khách mất tiền tạm | Orphan detector | §6.2 | §6.2 | Recon | Refund `TICKET_NOT_ISSUED` sau `orphan_resolution_minutes` |

Mâu thuẫn đã xử lý: [consistency-strategy §6](consistency-strategy.md#6-đối-soát-reconciliation) nói đối soát "không tự sửa", còn WF-GEN-014/015 tự phát lại vé hoặc tự hoàn tiền. Cách hiểu thống nhất: job đối soát **không** UPDATE dữ liệu trực tiếp; nó chỉ phát lệnh bù trừ đã định nghĩa, idempotent, có audit (phát lại `booking.order.paid`, refund `LATE_PAYMENT`/`TICKET_NOT_ISSUED`). Mọi lệch khác → Operator.

## 6. Walk-through tiền và vé

### 6.1. Crash giữa commit thanh toán và phát hành vé

| Bước | Transaction | Nếu crash ngay sau bước | Trạng thái để lại | Ai đưa về đúng |
|---|---|---|---|---|
| 1 | PAY: callback ký hợp lệ → payment `SUCCEEDED` + journal + outbox `payment.payment.succeeded` (một tx) | Trước COMMIT | Không gì đổi; provider gửi lại callback (idempotent theo `provider_txn_id`) | Auto |
| 2 | Relay giao event cho BKG | Sau COMMIT bước 1, trước relay | Message `pending` trong `outbox_messages` | Relay lên lại gửi tiếp — Auto |
| 3 | BKG: `processed_events` + đơn `PAID` + ghế `SOLD` + hold `CONVERTED` + outbox `booking.order.paid` (một tx) | Giữa tx | ROLLBACK; message vẫn chưa được đánh dấu xử lý → giao lại | Auto |
| 4 | TKT: `processed_events` + `tickets ISSUED` + outbox `ticket.ticket.issued` (một tx) | Sau bước 3, trước bước 4 | Đơn `PAID`, chưa có vé (orphan) | Relay giao lại — Auto; nếu consumer lỗi lặp → dead-letter → §6.2 |
| 5 | Notification | Sau bước 4 | Vé có, chưa có email | Retry — Auto; khách vẫn xem vé trong app |

Bất biến được giữ ở mọi điểm dừng: không có vé không có đơn `PAID` (vé chỉ sinh từ event của đơn `PAID`), không có hai vé cho một ghế (partial unique INV-002), không có hai payment `SUCCEEDED` (INV-004).

### 6.2. Đã trả tiền nhưng không có vé (WF-GEN-015)

1. Orphan detector (60 s) chọn đơn `PAID` thiếu vé quá `payment.orphan_detect_minutes` (đề xuất 10) → `orphan_status = DETECTED`, outbox `payment.payment.orphaned`, metric `vticket_orphan_payments` tăng.
2. TKT nhận event → lệnh phát hành idempotent; thành công → orphan tự khép.
3. Quá `payment.orphan_resolution_minutes` (đề xuất 60) vẫn thiếu → refund `TICKET_NOT_ISSUED`; refund `APPROVED` thắng vé phát hành muộn (vé muộn bị `REVOKED`).
4. Operator nhận cảnh báo ở bước 1 nếu số orphan > 0 kéo dài, xem dead-letter, sửa consumer rồi replay.

Kiểm chứng sau implementation: TC-PAY-079, TC-PAY-080, F10, F11 ([failure-simulation](../14-testing/failure-simulation.md)).
