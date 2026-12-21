# Failure Simulation — V-TICKET 2.0

> **Dự kiến** — chưa thực thi. Kiểm chứng trụ cột **Recovery** ở tầng kỹ thuật: hệ thống suy giảm có kiểm soát, không vi phạm invariant, và tự phục hồi giao dịch dở dang.
> Danh mục sự cố lấy từ mindmap (Redis down, DB quá tải, worker dừng, WebSocket mất kết nối) + các điểm rủi ro của checkout/outbox.
> Khác với **MOD-19 Digital Twin** (mô phỏng sự cố nghiệp vụ trên dữ liệu `sim`), file này tiêm lỗi hạ tầng thật vào môi trường `test`/`perf-lab`.
> Danh mục lỗi chuẩn hóa để chạy lặp lại do MOD-13 sở hữu (FEAT-LAB-008, catalog tại [business-rules MOD-13 §3](../06-modules/13-performance-laboratory/business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi)); ánh xạ ở §2.1.

## 1. Kỹ thuật tiêm lỗi

| Kỹ thuật | Công cụ đề xuất | Dùng cho |
|---|---|---|
| Dừng/tạm dừng container | `docker stop`, `docker pause` | DB down, Redis down, worker kill |
| Kill tiến trình đột ngột | `docker kill -s KILL` | Worker chết giữa transaction/batch |
| Độ trễ / cắt mạng | Toxiproxy (đề xuất) giữa app và PostgreSQL/Redis/provider mô phỏng | DB chậm, timeout, mất kết nối WebSocket |
| Lỗi có chủ đích | Cấu hình `SimulatedPaymentAdapter` (timeout, callback trễ, callback trùng) | Payment timeout (R03) |
| Feature flag test-only | Dừng outbox relay, dừng job expire | Outbox relay stop |

Mọi tiêm lỗi chỉ trên môi trường `test` hoặc `perf-lab` ([environments](../16-devops/environments.md)), không bao giờ trên `staging` dùng chung khi chưa được duyệt hay `demo`; tải nền từ k6 profile P1 Smoke/P2 Load thu nhỏ ([performance-testing §2](performance-testing.md)).

## 2. Danh mục kịch bản

| # | Sự cố | Cách tiêm | Hành vi mong đợi trong sự cố | Phục hồi mong đợi | Kiểm sau phục hồi |
|---|---|---|---|---|---|
| F01 | **DB chậm** (p99 truy vấn tăng mạnh) | Toxiproxy thêm latency vào kết nối PostgreSQL | Request giữ ghế chậm nhưng đúng; timeout có kiểm soát → 503 `GEN_SERVICE_UNAVAILABLE` + `Retry-After`; pool không cạn vô hạn | Hết latency → latency về mức nền, không cần restart | INV-001, INV-004; không hold "mồ côi" (ghế HELD không có hold hiệu lực) |
| F02 | **DB down** | `docker stop` PostgreSQL 60 giây | API ghi trả 503; health check `readiness` fail → không nhận traffic mới; không ghi dữ liệu nửa vời | DB lên lại → app tự kết nối lại; job expire xử lý bù các hold đã quá hạn | Hold quá hạn được expire; không đơn `PAID` thiếu vé |
| F03 | **Redis down** (nếu ADR-008 chấp nhận Redis) | `docker stop` Redis | Bán vé vẫn đúng vì PostgreSQL là nguồn sự thật (ADR-002); mất cache → đọc DB; rate limit/hàng đợi chuyển chế độ dự phòng đã định nghĩa (fail-closed cho WRM: tạm dừng admit) | Redis lên → cache làm nóng lại; hàng đợi khôi phục từ `queue_entries` | 0 double-sell; vị trí hàng đợi không bị đảo |
| F04 | **Worker kill** giữa job expire hold | `docker kill` khi đang xử lý lô | Hold đang xử lý: transaction rollback, không trạng thái lai | Worker mới tiếp tục lô (job idempotent, khóa job có lease hết hạn) | Mọi hold quá hạn `EXPIRED`, ghế `AVAILABLE` |
| F05 | Worker kill giữa **batch hoàn tiền** | Kill ở giữa 10.000 refund (mục tiêu nghiên cứu) | Refund đã commit giữ nguyên; refund đang dở rollback | Job tiếp tục từ refund chưa xong, không hoàn lần hai | INV-003, INV-005; tổng hoàn = kỳ vọng |
| F06 | Worker kill giữa **thực thi phương án Recovery** | Kill khi đã tạo một phần hold `RECOVERY`/offer | Plan ở trạng thái lưu DB, không có vé bị đổi khi khách chưa chấp nhận | Tiếp tục hoặc plan `FAILED` + giải phóng hold `RECOVERY` | INV-011; không ghế bị giữ vĩnh viễn |
| F07 | **WebSocket drop** | Toxiproxy cắt kết nối `/ws` 30 giây | FE hiển thị "đang kết nối lại", không cho checkout dựa trên trạng thái cũ mà không xác nhận lại server | Reconnect → refetch snapshot trạng thái ghế qua REST rồi áp delta; countdown hold đồng bộ theo `expiresAt` server | Trạng thái ghế trên client khớp DB |
| F08 | **Payment timeout** | Adapter không phản hồi quá timeout | Payment giữ `PENDING`; hold và ghế ở `PAYMENT_PENDING` trong `payment.grace_seconds`, sweeper không thu hồi; không tạo attempt mới mù quáng | Truy vấn trạng thái provider; hết TTL + grace → ghế `AVAILABLE`; thành công muộn sau đó → hoàn tiền tự động `LATE_PAYMENT`, không phát vé, không giành lại ghế (WF-GEN-014) | INV-004; không double charge; không ghế kẹt `PAYMENT_PENDING` |
| F09 | Callback provider trùng / đến trễ | Adapter gửi callback 2 lần, lần 2 sau 10 phút | Lần 2 bị bỏ qua idempotent | — | Một payment `SUCCEEDED`, một bộ vé |
| F10 | **Outbox relay stop** | Feature flag dừng relay 10 phút | Giao dịch vẫn commit; event dồn trong `outbox_messages`; vé chưa phát (đơn `PAID` chờ) — cảnh báo outbox lag; quá ngưỡng → `payment.payment.orphaned` (WF-GEN-015) | Relay chạy lại → giao theo thứ tự, handler idempotent; orphan tự khép khi vé được phát | Mọi đơn `PAID` có vé; không vé trùng (INV-002); thông báo không gửi trùng |
| F11 | Handler event lỗi liên tục (poison message) | Handler phát vé ném lỗi với một event | Retry có backoff, sau N lần → dead-letter + cảnh báo; event khác vẫn chạy | Sửa + replay từ dead-letter | Không mất event |
| F12 | Mất đồng hồ / lệch giờ giữa instance | Đặt clock lệch trên một instance test | Hết hạn hold dựa trên thời gian DB (`now()`), không phụ thuộc giờ instance | — | Không hold hết hạn sớm/muộn bất thường |

Mỗi dòng sẽ được định nghĩa thành `TC-<CODE>-NNN` loại `recovery` trong module sở hữu (BKG: F01–F04, F07, F12; PAY: F05, F08, F09; RCV: F06; OPS/TTM: F10, F11).

### 2.1. Ánh xạ sang danh mục lỗi của MOD-13

| Kịch bản file này | Fault MOD-13 (BR-LAB-017) | TC đã có ở MOD-13 |
|---|---|---|
| F01 DB chậm | `NETWORK_LATENCY` | — |
| F02 DB down | `DB_CONNECTION_DROP`, `DB_RESTART` | TC-LAB-045 |
| F03 Redis down | `REDIS_DOWN` (chỉ khi môi trường có Redis) | — |
| F04 Worker kill | `WORKER_KILL` | TC-LAB-009 |
| F05 Kill giữa hoàn tiền hàng loạt | `EVENT_CANCEL_BULK_REFUND` (FEAT-LAB-015) + `WORKER_KILL` | — |
| F07 WebSocket drop | `WS_DROP` | — |
| F08 Payment timeout | `PAYMENT_GATEWAY_SLOW` | TC-LAB-061 |
| F09 Callback trùng | `WEBHOOK_DUPLICATE` | TC-LAB-062 |
| F10 Outbox relay stop | `QUEUE_BACKLOG` | TC-LAB-063 |
| Server API khởi động lại (bổ sung theo đặc tả v2) | `API_RESTART` | TC-LAB-060 |
| F06, F11, F12 | Chưa có trong catalog MOD-13 — kiểm ở tầng integration của module sở hữu | — |

Mọi lượt chạy fault đều thu **bộ đếm tính đúng** (`double_sold_seats`, `duplicate_tickets`, `duplicate_payments`, `duplicate_refunds`, `duplicate_ledger_entries`, `duplicate_checkins` — BR-LAB-025); giá trị yêu cầu = 0, không đo được thì ghi "Không đo được" chứ không ghi 0.

## 3. Quan sát bắt buộc trong mỗi lần chạy

| Tín hiệu | Mục đích |
|---|---|
| Tỷ lệ lỗi theo mã (`GEN_SERVICE_UNAVAILABLE`, `BKG_*`) | Phân biệt suy giảm có kiểm soát và lỗi không phân loại (500) |
| Outbox lag (tuổi message cũ nhất chưa giao) | F10, F11 |
| Số hold quá hạn chưa expire | F02, F04 |
| Thời gian phục hồi (từ lúc gỡ lỗi đến khi chỉ số về nền) | So sánh giữa các phiên bản |
| Kết quả truy vấn invariant | Điều kiện pass bắt buộc |

## 4. Liên kết

[failure-handling](../08-system-design/failure-handling.md) · [backup-recovery](../16-devops/backup-recovery.md) · [error-handling](../13-engineering/error-handling.md) · [MOD-20 Transaction Time Machine](../06-modules/20-transaction-time-machine/README.md)

## 5. Kịch bản bổ sung theo FMEA Phase 3 (21/12/2026)

Planned. Nguồn: [failure-handling §5](../08-system-design/failure-handling.md#5-fmea-phase-3--21122026).

| # | Sự cố (FM) | Cách tiêm | Hành vi mong đợi | Kiểm sau phục hồi |
|---|---|---|---|---|
| F13 | Mất kết nối sau COMMIT (FM-20) | Toxiproxy cắt kết nối ngay sau lệnh COMMIT của `POST /holds` | Client nhận lỗi; retry cùng `Idempotency-Key` nhận lại đúng hold đã tạo | Một hold, không hold mồ côi |
| F14 | SIGTERM `api` giữa tải (FM-16) | `docker compose stop api` khi k6 P1 chạy | Readiness 503, request đang chạy hoàn tất hoặc lỗi rõ; không tx dở | 0 vi phạm invariant |
| F15 | Deploy dở dang (FM-21) | Migration expand + `worker` mới, `api` cũ | Hai phiên bản cùng chạy đúng trên schema N | Smoke đạt; không lỗi cột thiếu |
| F16 | Crash giữa thanh toán và phát vé (FM-12, [walk-through §6.1](../08-system-design/failure-handling.md#61-crash-giữa-commit-thanh-toán-và-phát-hành-vé)) | `docker kill` worker sau COMMIT của BKG `PAID`, trước TKT | Relay giao lại; vé phát đúng một lần | `duplicate_tickets = 0`; truy vấn orphan = 0 |
