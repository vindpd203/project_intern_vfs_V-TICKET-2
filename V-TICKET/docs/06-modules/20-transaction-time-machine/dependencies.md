# Dependencies — MOD-20 Transaction Time Machine (TTM)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    SK[("Shared kernel: domain_events, audit_logs")] -->|"SELECT only"| TTM["MOD-20 TTM"]
    BKG["MOD-04 BKG"] -->|"StateProjector, query API"| TTM
    PAY["MOD-08 PAY"] -->|"StateProjector, query API"| TTM
    TKT["MOD-09 TKT"] -->|"StateProjector, query API"| TTM
    RCV["MOD-12 RCV"] -->|"projector RecoveryOffer, query API, events"| TTM
    OPS["MOD-14 OPS"] -->|"telemetry backend, jobs"| TTM
    ACC["MOD-01 ACC"] -->|"auth, role, user pseudonym"| TTM
    TTM -->|"compensation commands (idempotent)"| PAY
    TTM -->|"compensation commands"| TKT
    TTM -->|"compensation commands"| BKG
    TTM -->|"ttm.compensation.* events"| OUT["Outbox"]
    EVT["MOD-02 EVT"] -->|"policy versions, performance map version"| TTM
    MAP["MOD-03 MAP"] -->|"seat map versions"| TTM
    PRC["MOD-07 PRC"] -->|"price history, price locks"| TTM
    ACC -->|"approval engine, identity.approval.*"| TTM
    TTM -->|"AuditQueryPort (activity log)"| ACC
    TTM -->|"ttm.investigation.completed, ttm.compensation.proposed"| OUT
```

## 1. Upstream

| Nguồn | Dữ liệu / năng lực | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| Shared kernel `domain_events` | Event có sequence, version, correlation/trace id | Read (ưu tiên read replica) | TTM không hoạt động | Không |
| Shared kernel `audit_logs` | Audit entry | Read | Timeline thiếu audit, có cảnh báo | Hiển thị event |
| BKG, PAY, TKT, RCV | `StateProjector` (hàm thuần event → state) cho aggregate của mình; query API đọc trạng thái hiện tại; upcaster | In-process (Modular Monolith) | Aggregate đó không tái dựng được (EC-TTM-011) | Timeline vẫn hoạt động |
| MOD-14 OPS | Telemetry backend (trace), job runner, DB role/schema provisioning | Sync HTTP / in-process | Trace 503 (FEAT-TTM-008) | Event-only |
| MOD-01 ACC | Xác thực, role assignment, pseudonym người dùng | Sync | 503 | — |
| MOD-01 ACC (v2) | Engine phê duyệt chung: tạo approval request cho compensation, event `identity.approval.approved/rejected`, query lịch sử phê duyệt cho audit | Sync (tạo request) + Async (event) | Submit trả 503 `TTM_APPROVAL_REQUEST_FAILED`, compensation giữ `DRAFT`; audit hiển thị thiếu lịch sử phê duyệt + cảnh báo | Thử lại |
| MOD-02 EVT, MOD-03 MAP, MOD-07 PRC (v2) | Projector/query: phiên bản `event_policies`, `performances.seat_map_version_id`, `seat_map_versions`, `price_history`, `price_locks` | In-process | Facet POLICY/MAP_VERSION/PRICE `UNAVAILABLE` (EC-TTM-016) | Facet khác vẫn trả |
| MOD-08 PAY (v2) | `payment.payment.orphaned` (mở hồ sơ), query `reconciliation_items` + sổ cái cho luật C3 | Async + in-process | Không tự mở hồ sơ; luật C3 `partial` | Mở tay |
| MOD-09 TKT (v2) | `support_cases` làm nguồn hồ sơ; adapter chạy lại phát hành vé; audit `ticket.issue` `FAILED` cho lần phát hành lỗi | In-process | Thiếu audit lỗi → bước phát hành hiện `MISSING` thay vì `FAILED` | Timeline vẫn hoạt động |

## 2. Downstream (TTM gọi để thực thi bù trừ)

| Module | Action | API của module (đặc tả tại module sở hữu) | Bảo vệ |
|---|---|---|---|
| MOD-08 PAY | `PAYMENT_REVERSAL`, `REFUND_ISSUE`, `WALLET_CREDIT` | Lệnh đảo bút toán / tạo refund / credit ví | INV-003, INV-004, INV-005, Idempotency-Key |
| MOD-09 TKT | `TICKET_ISSUE` (v2), `TICKET_REISSUE`, `TICKET_REVOKE` | Lệnh phát hành vé còn thiếu cho order_item `PAID` / void+issue / revoke | INV-002, INV-007 |
| MOD-04 BKG | `HOLD_RELEASE`, `ORDER_CANCEL` | Release hold kẹt / hủy đơn `PENDING_PAYMENT` | INV-001, INV-014 |

Các lệnh này phải là API nội bộ có `Idempotency-Key` và kiểm tra `expectedVersion`; nếu module sở hữu chưa cung cấp, action tương ứng chưa được bật trong danh mục (BR-TTM-003).

## 3. Phụ thuộc ngược

| Module | Dùng TTM |
|---|---|
| MOD-12 RCV | Liên kết "Điều tra trong Time Machine" từ SCR-RCV-007 cho booking `RESOLUTION_FAILED` |
| MOD-13 LAB | Có thể dùng replay để tái hiện tải (Phase 5, quyết định mở) |
| MOD-09 TKT (v2) | Nhận `ttm.investigation.completed` để cập nhật support case; liên kết "Truy vết" từ support case sang SCR-TTM-010 |
| MOD-01 ACC (v2) | Nhật ký hoạt động người dùng (SCR-ACC-009) đọc qua `AuditQueryPort` của TTM |
| MOD-08 PAY (v2) | Nút "Truy vết" trên mục đối soát mở SCR-TTM-013 (WF25) |

## 4. Events

| Hướng | Event |
|---|---|
| Published | `ttm.compensation.proposed` (v2, thay `recovery.compensation.requested` — `Deprecated (ADR-014)`), `ttm.investigation.completed` (v2); `ttm.compensation.approved`, `.rejected`, `.cancelled`, `.executed`, `.failed`; `recovery.replay_session.completed` |
| Consumed | `recovery.incident.closed`; (v2) `identity.approval.approved`, `identity.approval.rejected`, `payment.payment.orphaned` |
| Read (không subscribe) | Toàn bộ `domain_events` |

## 5. Failure propagation

| Lỗi | Ảnh hưởng | Chặn |
|---|---|---|
| Replay nặng làm chậm DB vận hành | Ảnh hưởng checkout | Đọc từ read replica; giới hạn BR-TTM-013; job ưu tiên thấp |
| Module đích lỗi khi bù trừ | Compensation `FAILED` | Retry idempotent, không rollback ngầm |
| TTM lỗi | Không ảnh hưởng luồng bán vé (TTM nằm ngoài đường đi giao dịch) | Cô lập module |
