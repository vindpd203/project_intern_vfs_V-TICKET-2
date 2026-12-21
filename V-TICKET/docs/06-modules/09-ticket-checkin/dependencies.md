# Dependencies — MOD-09 Ticket Issuance & Check-in (TKT)

> Tổng quan: [module-dependencies.md](../module-dependencies.md). Đồng bộ = service interface in-process (ADR-001); bất đồng bộ = domain event qua outbox (ADR-007).

```mermaid
flowchart LR
    BKG["MOD-04 Booking"] -->|"booking.order.paid"| TKT["MOD-09 TKT"]
    TKT -->|"port ngoài refund, swapSeat (cùng TX)"| BKG
    PAY["MOD-08 PAY"] -->|"payment.refund.approved"| TKT
    TKT -->|"holdTransferFee, captureTransferFee, releaseTransferFee"| PAY
    TKT -->|"ticket.ticket.revoked, revoke_skipped"| PAY
    EVT["MOD-02 Event Management"] -->|"giờ diễn, policy, venue_gates, quyền chuyển theo hạng vé, performance cancelled/postponed"| TKT
    MAP["MOD-03 Seat Map"] -->|"section, nhãn ghế"| TKT
    ACC["MOD-01 Identity"] -->|"user, role STAFF scope"| TKT
    TKT -->|"tạo/thu hồi role assignment STAFF, approval request CHECKIN_EXCEPTION"| ACC
    ACC -->|"identity.approval.approved/rejected"| TKT
    RCV["MOD-12 Recovery"] -->|"reissueForRecovery, lock/unlock"| TKT
    RSL["MOD-10 Resale (Phase 4)"] -->|"lock, transfer khi bán, chính sách chuyển nhượng"| TKT
    TKT -->|"ticket.*, support.case.*"| TTM["MOD-20 Time Machine (Phase 5)"]
    TTM -->|"timeline API-TTM-001"| TKT
    TKT -->|"ticket.checkin.rejected, support.case.*, chỉ số check-in"| AIM["MOD-11 AI and Reporting"]
    OPS["MOD-14 Infra and Notification Center"] -->|"outbox relay, WS gateway, secret store, alert, notification.delivery.failed"| TKT
    TKT -->|"yêu cầu gửi email/push theo template"| OPS
```

## 1. Upstream

| Module | Dữ liệu / dịch vụ | Kiểu | Nếu lỗi | Fallback |
|---|---|---|---|---|
| MOD-04 BKG | `booking.order.paid`; port `releaseSoldSeat` ngoài refund, `swapSeat`, đọc `performance_seats.status` | Async + sync cùng TX | Không nhận event → vé chậm; port lỗi → TX rollback | Outbox retry; reconciler INV-002 |
| MOD-08 PAY | `payment.refund.approved`; `holdTransferFee`/`captureTransferFee`/`releaseTransferFee` (API-PAY-021, D6: giữ khi yêu cầu, chốt khi chấp nhận, nhả khi không thành); form yêu cầu hoàn vé (API-PAY-008, SCR-PAY-004); ngữ cảnh payment/refund cho khiếu nại thanh toán | Async + sync | PAY lỗi → không chuyển nhượng được (fail closed); khiếu nại vẫn tạo được, ngữ cảnh trống | Chuyển nhượng tạm ngưng; check-in không ảnh hưởng |
| MOD-02 EVT | `starts_at/ends_at`, trạng thái performance, `event_policies` (`transfer_enabled`, `static_qr_enabled`, cửa sổ check-in; đề xuất thêm `attendee_name_required`, `dynamic_qr_enabled`), `venue_gates` (danh mục cổng địa điểm — nguồn của `gates` theo suất), quyền chuyển nhượng theo hạng vé, tiện ích địa điểm cho hướng dẫn vào cửa | Sync read (cache 60 s) + async | Không đọc được → check-in dùng cache gần nhất; chuyển nhượng từ chối 503 | Cache; event `catalog.performance.*` làm mới cache |
| MOD-03 MAP | `map_sections`, nhãn ghế | Sync read khi phát hành (snapshot) | Phát hành chậm | Retry consumer |
| MOD-01 ACC | Tra user theo email, role assignment STAFF, `identity.user.locked`; engine phê duyệt (`approval_requests`, `identity.approval.approved/rejected`) cho ngoại lệ check-in | Sync + async | Không tra được người nhận → 503; engine phê duyệt lỗi → không tạo được ngoại lệ (Staff hướng khách tới quầy hỗ trợ) | — |
| MOD-12 RCV | Lệnh cấp lại có đổi ghế, khóa/mở khóa vé | Sync | — | Idempotent theo `recoveryOfferId` |
| MOD-10 RSL | Chính sách chuyển nhượng (số lần, thời hạn, loại vé bị cấm — đặc tả 10.4) | Sync read (Phase 4) | Chưa có → dùng mặc định `transfer.*` (BR-TKT-017) | Mặc định |
| MOD-10 RSL — hợp đồng (D5) | MOD-09 gọi `TransferPolicyService.evaluate(ticketId, action, actorUserId)` (chủ sở hữu MOD-10, API-RSL-026 / service in-process) trước chuyển nhượng/tặng; Phase 2 MOD-09 tự triển khai tối thiểu **cùng interface** (OD-RSL-9), Phase 4 chuyển sang bản của MOD-10 | Sync in-process | Không đánh giá được → từ chối (fail-closed, BR-RSL-036) | Không |
| MOD-20 TTM | Timeline giao dịch API-TTM-001 cho người xử lý khiếu nại | Sync read (Phase 5) | Chưa có / lỗi → ẩn link timeline, dùng ngữ cảnh đọc từ MOD-04/MOD-08 | Ngữ cảnh port |
| MOD-14 OPS | Outbox relay, WebSocket gateway, secret store (khóa Ed25519), alert; Notification Center (email vé, thông báo chuyển nhượng/điều phối/hỗ trợ), object storage riêng tư + quét mã độc cho tệp đính kèm | Hạ tầng | Secret store lỗi → không ký token mới (app dùng token đã tải); WS lỗi → dashboard poll | Token tải trước 3 giờ |

## 2. Downstream

| Module | Dữ liệu / event | Tác động nếu TKT lỗi |
|---|---|---|
| MOD-04 BKG | Port cập nhật ghế khi thu hồi/đổi ghế | — (cùng TX) |
| MOD-08 PAY | `ticket.ticket.revoked`, `revoke_skipped`, `ticket.ticket.transferred`; trạng thái vé cho kiểm tra hoàn tiền | PAY không duyệt hoàn được khi không đọc trạng thái vé (fail closed) |
| MOD-10 RSL (Phase 4) | `ticket.ticket.locked/voided/issued` | Niêm yết không tạo được |
| MOD-12 RCV | Danh sách vé bị ảnh hưởng theo ghế/khu; kết quả cấp lại | Phương án phục hồi không thực thi được |
| MOD-20 TTM | Toàn bộ `ticket.*`, `support.case.*` | Mất dấu vết tạm thời; outbox bù |
| MOD-11 AIM | `ticket.checkin.rejected`, `scan_anomalies`, `support.case.created/resolved`, chỉ số check-in theo cổng (khung báo cáo, phát hiện bất thường WF26) | Báo cáo/thống kê chậm; không ảnh hưởng vận hành |
| MOD-14 Notification Center | `ticket.ticket.issued/reissued/transferred`, `ticket.transfer.requested/accepted`, `support.case.created/resolved`; yêu cầu thông báo điều phối cổng | Khách không nhận email; vé vẫn có trong app |
| MOD-19 TWN | Dữ liệu check-in lịch sử (ẩn danh) làm tham số mô phỏng luồng vào cửa | Không ảnh hưởng vận hành |

## 3. Events

| Published | Consumed |
|---|---|
| `ticket.ticket.issued`, `ticket.ticket.checked_in`, `ticket.ticket.locked`, `ticket.ticket.voided`, `ticket.ticket.revoked`, `ticket.ticket.transferred`, `ticket.ticket.reissued`, `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.checkin.rejected`, `support.case.created`, `support.case.resolved`; module-internal: `ticket.ticket.unlocked`, `ticket.ticket.revoke_skipped`, `ticket.checkin.duplicate_detected`, `ticket.transfer.declined`/`cancelled`/`expired`, `ticket.gate.overloaded`, `ticket.scan.anomaly_detected`, `support.case.escalated`/`closed` | `booking.order.paid`, `payment.refund.approved`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.performance.completed`, `recovery.offer.accepted`, `identity.user.locked`, `identity.approval.approved`, `identity.approval.rejected`, `notification.delivery.failed` |

## 4. Failure propagation

| Sự cố | Lan truyền | Chặn bằng |
|---|---|---|
| Consumer `booking.order.paid` dừng | Khách đã trả tiền chưa thấy vé | Alert lag > 60 s; outbox giữ event; job đối chiếu đơn `PAID` không vé > 5 phút |
| Consumer refund dừng | Vé còn dùng được dù tiền đã duyệt hoàn | Alert lag; đối soát chéo hằng ngày (MOD-08); check-in kiểm tra item có refund `APPROVED` chưa xử lý (fail-safe đọc từ PAY) |
| Mạng tại địa điểm | Không check-in online | Hotspot dự phòng; offline (Phase 2 mở rộng) có giới hạn |
| Khóa ký bị lộ | QR giả hợp lệ | Rotate `compromised` + tăng `qr_version` |
| Notification Center lỗi | Khách không nhận email vé/thông báo chuyển nhượng | Vé luôn có trong app; `notification.delivery.failed` → nút gửi lại (BR-TKT-030); hạn chuyển nhượng vẫn chạy (khách thấy yêu cầu trong app) |
| Engine phê duyệt MOD-01 lỗi | Không duyệt được ngoại lệ check-in | Ngoại lệ hết hạn an toàn (không check-in); Staff hướng khách tới quầy hỗ trợ |
| Job SLA hỗ trợ dừng | Case không tự chuyển cấp | Alert job; hàng đợi lọc `slaBreached` cho Operator |
