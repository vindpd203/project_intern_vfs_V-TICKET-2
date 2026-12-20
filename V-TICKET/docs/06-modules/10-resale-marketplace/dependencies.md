# Dependencies — MOD-10 Resale Marketplace (RSL)

> Tổng thể: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"user, membership, identity.user.locked"| RSL["MOD-10 RSL"]
    EVT["MOD-02 EVT"] -->|"event_policies, giờ diễn, catalog events"| RSL
    BKG["MOD-04 BKG"] -->|"mệnh giá order_items"| RSL
    MAP["MOD-03 MAP"] -->|"tọa độ ghế (đọc)"| RSL
    RSL -->|"lock, unlock, reissueForResale"| TKT["MOD-09 TKT"]
    TKT -->|"ticket.ticket.revoked, checked_in"| RSL
    RSL -->|"payment, ledger entry, refund"| PAY["MOD-08 PAY"]
    PAY -->|"payment.payment.*, payment.refund.*"| RSL
    RCV["MOD-12 RCV"] -->|"suspendForIncident"| RSL
    RSL -->|"resale.* events"| TTM["MOD-20 TTM"]
    RSL -->|"resale.* events"| AIM["MOD-11 AIM"]
    OPS["MOD-14 OPS"] -->|"jobs, alerts, notification"| RSL
    TKT -->|"TransferPolicyService.evaluate, openFromSupportCase"| RSL
    AIM -->|"ml.anomaly.detected"| RSL
    FAE["MOD-16 FAE"] -->|"access.risk.flagged"| RSL
    RSL -->|"approval request"| ACC
    ACC -->|"identity.approval.approved/rejected"| RSL
```

## 1. Upstream (RSL cần)

| Module | Dữ liệu / dịch vụ | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-09 TKT | Trạng thái vé, lock/unlock, reissue | Sync (in-process service, cùng DB) | Tạo listing thất bại (rollback); SWAP retry → bù trừ | Không có; không tạo listing khi TKT lỗi |
| MOD-08 PAY | Tạo payment, ledger entry, refund từ escrow | Sync gọi + async kết quả (event) | Giao dịch ở `PAYMENT_PENDING`/`ESCROWED` chờ retry | Saga retry, `stuck` |
| MOD-02 EVT | `event_policies.resale.*`, `start_at`, `end_at`, trạng thái suất diễn | Sync đọc; async events | Không đọc được policy → từ chối tạo listing (fail-closed) | Không |
| MOD-04 BKG | `order_items.unit_price`, trạng thái đơn | Sync đọc | Từ chối tạo listing | Không |
| MOD-01 ACC | Thành viên tổ chức (SoD), trạng thái khóa tài khoản | Sync đọc; async `identity.user.locked` | SoD không kiểm được → chặn assign (fail-closed) | Không |
| MOD-03 MAP | Tọa độ ghế để vẽ marketplace | Sync đọc (cacheable vì version `PUBLISHED` bất biến) | Hiển thị danh sách không có sơ đồ | Danh sách văn bản |
| MOD-11 AIM | `ml.anomaly.detected` (FEAT-AIM-008) làm tín hiệu `ML_ANOMALY`; khung báo cáo/xuất file cho dashboard | Async | Không có tín hiệu AIM → chỉ dùng tín hiệu nội bộ | Điểm đầu cơ thấp hơn, không chặn nghiệp vụ |
| MOD-16 FAE | `access.risk.flagged` làm tín hiệu `ACCESS_RISK` | Async | Như trên | Như trên |
| MOD-01 ACC (engine phê duyệt) | `approval_requests`, `identity.approval.approved/rejected` cho hoàn tiền tranh chấp | Sync tạo + async kết quả | Tranh chấp giữ `PENDING_APPROVAL`, payout giữ | Không tự duyệt thay |
| MOD-09 TKT (Customer Support) | Yêu cầu hỗ trợ chuyển cấp thành tranh chấp; nhận kết quả | Sync in-process | Không chuyển cấp được → khách mở tranh chấp trực tiếp (API-RSL-016) | API-RSL-016 |
| MOD-14 OPS | Job scheduler, alert, notification, lưu tệp bằng chứng | Async | Job trễ → reservation/cutoff/giải ngân trễ; dữ liệu vẫn đúng nhờ guard thời gian khi đọc | Tìm kiếm lọc thêm `expires_at > now` |

## 2. Downstream (dùng dữ liệu RSL)

| Module | Dữ liệu | Kiểu |
|---|---|---|
| MOD-09 TKT | Lệnh lock/unlock/reissue | Sync |
| MOD-08 PAY | Yêu cầu entry/refund | Sync |
| MOD-12 RCV | Trạng thái listing của vé bị ảnh hưởng | Sync (`suspendForIncident`) |
| MOD-09 TKT | `TransferPolicyService.evaluate` cho chuyển nhượng/tặng (WF17, WF18); `resale.transaction.completed` cho thống kê chuyển nhượng | Sync in-process + async |
| MOD-14 OPS (Notification Center) | Domain event + template thông báo chuyển nhượng (technical-design §14) | Async |
| MOD-20 TTM | `resale.*` events để truy vết, replay | Async (event log) |
| MOD-11 AIM | `resale.listing.*` cho dữ liệu nhu cầu thứ cấp | Async (export) |
| MOD-19 TWN | Mô phỏng hành vi bán lại (tùy chọn, Phase 5) | Không trực tiếp |

## 3. Events

| Publish | Consume |
|---|---|
| `resale.listing.created`, `resale.listing.reserved`, `resale.listing.sold`, `resale.listing.cancelled`, `resale.transaction.completed` (canonical) + nội bộ (xem [api-specification §5](api-specification.md)) | `payment.payment.succeeded`, `payment.payment.failed`, `payment.refund.succeeded`, `payment.refund.failed`, `ticket.ticket.revoked`, `ticket.ticket.checked_in`, `ticket.ticket.issued`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.cancelled`, `catalog.event.postponed`, `identity.user.locked`, `identity.approval.approved`, `identity.approval.rejected`, `ml.anomaly.detected`, `access.risk.flagged` |

Tất cả publish qua Transactional Outbox ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)); consumer lưu `event_id` đã xử lý (inbox) để idempotent.

## 4. Lan truyền lỗi

| Lỗi | Ảnh hưởng RSL | Ảnh hưởng ngược |
|---|---|---|
| PAY ngừng | Không mua mới được (payment không tạo); giao dịch đang chạy chờ | Không |
| TKT ngừng | Không tạo listing; SWAP chờ → có thể bù trừ | Không |
| RSL ngừng | Marketplace không truy cập được | Không ảnh hưởng bán vé chính (BKG) và check-in (vé `LOCKED` vẫn bị từ chối tại cổng — đúng nghiệp vụ) |
| Job OPS trễ | Listing quá cutoff vẫn `ACTIVE` trong DB | Đọc/ghi luôn kiểm `expires_at`, `reserved_until` so với `now()` nên không bán sai |

## 5. Yêu cầu gửi module khác (cần xác nhận)

| Module | Yêu cầu |
|---|---|
| MOD-09 TKT | Cột `lock_reason`, `lock_ref`, `issue_reason`, `origin_ticket_id`, `resale_transaction_id` (unique); lệnh `reissueForResale` idempotent; check-in trả `REJECTED_VOIDED` |
| MOD-08 PAY | `payments.reference_type/reference_id` (OD-RSL-6); tài khoản `RESALE_ESCROW`, `PLATFORM_FEE_REVENUE`; `LedgerService.post` idempotent theo key |
| MOD-02 EVT | Khóa policy `resale.enabled`, `resale.max_price_ratio`, `resale.listing_cutoff_minutes`, `resale.max_purchases_per_buyer_per_performance` trong `event_policies` |
| MOD-12 RCV | Gọi `suspendForIncident` trước khi khóa vé đang niêm yết |
| MOD-09 TKT (đặc tả v2) | (1) Gọi `TransferPolicyService.evaluate` trước chuyển nhượng/tặng thay cho BR-TKT-017 tự định nghĩa ngưỡng; đổi tên khóa `transfer_enabled`, `ticket.max_transfers`, `ticket.transfer_cutoff_hours` sang `transfer.enabled`, `transfer.max_count`, `transfer.cutoff_hours`. (2) Tăng `transfer_count` cả khi `reissueForResale`; không tăng khi cấp lại do phục hồi. (3) Cột `issue_source` (`SALE`, `COMPLIMENTARY`) trên `tickets` để áp BR-RSL-039. (4) Đồng bộ `lock_reason` theo domain-model §3.9 (`RESALE`, `TRANSFER`, `RECOVERY`) thay cho `RESALE_LISTING`, `RECOVERY_PENDING` đang ghi ở data-model MOD-09. (5) Customer Support: danh mục "khiếu nại chuyển nhượng", gọi `openFromSupportCase`, nhận `linkResolution` |
| MOD-02 EVT (đặc tả v2) | `event_policies.kind` thêm giá trị cho chính sách chuyển nhượng (`TRANSFER` hoặc gộp `RESALE_TRANSFER`) |
| MOD-01 ACC (đặc tả v2) | Approval policy `RESALE_DISPUTE_REFUND` (người duyệt cần PERM-RSL-017, ≠ người quyết định) |
| MOD-11 AIM, MOD-16 FAE | Payload `ml.anomaly.detected` / `access.risk.flagged` mang tham chiếu người dùng giải được (hoặc dịch vụ ánh xạ bút danh) để RSL gắn tín hiệu |
