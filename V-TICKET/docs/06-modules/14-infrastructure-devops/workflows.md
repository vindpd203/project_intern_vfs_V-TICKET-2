# MOD-14 OPS — Workflows

> Luồng vận hành kỹ thuật. Tên stage, service, ngưỡng cụ thể: [16-devops](../../16-devops/). Tất cả **dự kiến**.

| WF | Tên | Actor | FEAT |
|---|---|---|---|
| WF-OPS-001 | Pipeline CI cho PR | `developer`, `ci-bot` | 003 |
| WF-OPS-002 | Triển khai kèm migration (expand/contract) | `ci-bot`, `infra-admin` | 003, 004 |
| WF-OPS-003 | Vòng đời background job | Module nghiệp vụ, worker, Operator | 007 |
| WF-OPS-004 | Outbox relay | Worker | 006 |
| WF-OPS-005 | Xử lý cảnh báo | `on-call`, Operator | 012 |
| WF-OPS-006 | Sao lưu và diễn tập khôi phục | `infra-admin` | 013, 014 |
| WF-OPS-007 | Scale-out trước đợt mở bán | `infra-admin` | 015 |
| WF-OPS-008 | Phát thông báo từ domain event | Notification Dispatcher (worker) | 027, 026 |
| WF-OPS-009 | Giao, retry và gửi lại thông báo | Worker, Operator | 026 |
| WF-OPS-010 | Vòng đời cửa sổ bảo trì | Admin, Super Admin, job tick | 023 |
| WF-OPS-011 | Kích hoạt kế hoạch phục hồi và đo thời gian phục hồi | `infra-admin`, Super Admin | 025, 014, 023 |
| WF-OPS-012 | Lan truyền thay đổi cấu hình vận hành (feature flag, system limit) | Admin, Super Admin, mọi replica | 022, 024, 019 |

## Liên kết workflow đầu-cuối (đặc tả v2 §VI)

Luồng đầu-cuối WF01–WF30 (= WF-GEN-001..030) nằm ở [07-workflows](../../07-workflows/README.md). MOD-14 tham gia trực tiếp WF28 và cung cấp Notification Center, job, log/trace cho các luồng dưới đây.

| Workflow đầu-cuối | Vai trò của MOD-14 | WF-OPS |
|---|---|---|
| [WF01 (WF-GEN-001)](../../07-workflows/wf01-account-registration.md), [WF02 (WF-GEN-002)](../../07-workflows/wf02-organization-onboarding.md) | Thông báo `ACCOUNT` (xác minh, kết quả phê duyệt tổ chức) | WF-OPS-008 |
| [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md) | Thông báo `SALE_OPENING`; kiểm tra lịch bảo trì không trùng sales phase | WF-OPS-008, WF-OPS-010 |
| [WF07 (WF-GEN-007)](../../07-workflows/wf07-waiting-room.md) | Thông báo `QUEUE_TURN`; rate limit join phòng chờ | WF-OPS-008 |
| [WF11 (WF-GEN-011)](../../07-workflows/wf11-seat-hold-release.md) | Job hết hạn hold (logic của MOD-04); thông báo `HOLD_EXPIRING` | WF-OPS-003, WF-OPS-008 |
| [WF13 (WF-GEN-013)](../../07-workflows/wf13-payment-ticket-issuance.md) | Outbox relay `payment.payment.succeeded` → phát hành vé; thông báo `PAYMENT_SUCCEEDED`, `TICKET_ISSUED` | WF-OPS-004, WF-OPS-008 |
| [WF15 (WF-GEN-015)](../../07-workflows/wf15-paid-without-ticket.md) | Job phát hành vé `DEAD` → Operator retry; truy vết theo `correlationId` | WF-OPS-003 |
| [WF16 (WF-GEN-016)](../../07-workflows/wf16-order-cancellation-refund.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md) | Job hoàn tiền chia lô; thông báo `REFUND` theo lô | WF-OPS-003, WF-OPS-008 |
| [WF17 (WF-GEN-017)](../../07-workflows/wf17-ticket-transfer.md), [WF18 (WF-GEN-018)](../../07-workflows/wf18-ticket-gift.md) | Thông báo `TICKET_TRANSFER` cho người chuyển và người nhận | WF-OPS-008 |
| [WF21 (WF-GEN-021)](../../07-workflows/wf21-seat-map-change-after-sale.md), [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md) | Thông báo `EVENT_CHANGED` (hoãn/hủy, đề nghị đổi ghế của MOD-12) | WF-OPS-008 |
| [WF28 (WF-GEN-028)](../../07-workflows/wf28-load-test-failure-recovery.md) | Môi trường perf-lab, metric, dashboard vận hành, cảnh báo, scale-out, bảo trì khẩn cấp, khôi phục và đo RTO | WF-OPS-005, WF-OPS-006, WF-OPS-007, WF-OPS-010, WF-OPS-011 |
| [WF29 (WF-GEN-029)](../../07-workflows/wf29-transaction-trace-complaint.md) | Log/trace theo `correlationId`; nhật ký giao thông báo làm bằng chứng khiếu nại | WF-OPS-009 |

---

## WF-OPS-001 — Pipeline CI cho PR

| Mục | Nội dung |
|---|---|
| Trigger | `pull_request` vào `main`, `push` lên `main` |
| Input | Commit SHA |
| Output | Check status, artifact, image (chỉ `main`) |
| DB changes | Không (DB tạm của Testcontainers bị hủy sau job) |
| Events | Không có domain event |
| Failure handling | Stage fail → dừng stage phụ thuộc, PR bị chặn; flaky → 1 lần chạy lại |

```mermaid
flowchart LR
    A["PR / push"] --> B["lint + format"]
    A --> C["typecheck"]
    B --> D["unit (Jest)"]
    C --> D
    D --> E["integration (Testcontainers PostgreSQL)"]
    D --> F["migration check (drift + lint)"]
    E --> G["build images"]
    F --> G
    G --> H["e2e (Playwright on Compose)"]
    G --> I["k6 smoke"]
    G --> J["security scan (Trivy, gitleaks, audit)"]
    H --> K{"Tất cả xanh?"}
    I --> K
    J --> K
    K -->|"Có, nhánh main"| L["push GHCR tag SHA"]
    K -->|"Có, PR"| M["Cho phép merge"]
    K -->|"Không"| N["Chặn merge"]
```

## WF-OPS-002 — Triển khai kèm migration (expand/contract)

| Mục | Nội dung |
|---|---|
| Trigger | Merge `main` (staging tự động); `workflow_dispatch` (demo) |
| Input | Image SHA, danh sách migration chưa áp dụng |
| Output | Môi trường chạy SHA mới |
| DB changes | lịch sử migration + DDL |
| Rẽ nhánh | Migration có nhãn `migration:contract` → backup thủ công bắt buộc trước |
| Failure handling | Migration fail → dừng, app cũ chạy tiếp; smoke fail → rollback image (UC-OPS-004) |

```mermaid
sequenceDiagram
    participant GH as GitHub Actions
    participant AP as Approver
    participant H as Host Docker
    participant MG as migrate (one-shot)
    participant DB as PostgreSQL
    participant APP as api + worker mới
    GH->>AP: Yêu cầu phê duyệt (chỉ demo)
    AP-->>GH: Approve (người khác người kích hoạt)
    GH->>H: docker compose pull (tag SHA)
    alt Có migration contract
        GH->>H: Chạy backup thủ công
    end
    H->>MG: Áp dụng migration theo phiên bản
    MG->>DB: Áp dụng DDL (role vticket_migrator)
    alt Migration lỗi
        MG-->>H: exit 1
        H-->>GH: Deploy FAILED, giữ phiên bản cũ
    else Thành công
        H->>APP: Khởi động phiên bản mới
        APP->>DB: Readiness kiểm tra schema
        GH->>APP: Smoke test (health, GET events, hold/release thử)
        alt Smoke fail
            GH->>H: Rollback image SHA trước
        end
    end
```

Expand/contract cho thay đổi phá vỡ (ví dụ đổi `seat_holds.expires_at` sang cột mới):

| Release | Migration | Code |
|---|---|---|
| N | Expand: thêm cột mới nullable | Ghi cả hai cột, đọc cột cũ |
| N (job) | Backfill bằng job theo lô | — |
| N+1 | Thêm ràng buộc NOT NULL cột mới | Đọc cột mới, vẫn ghi cả hai |
| N+2 | Contract: xóa cột cũ (backup thủ công trước) | Chỉ dùng cột mới |

## WF-OPS-003 — Vòng đời background job

| Mục | Nội dung |
|---|---|
| Trigger | Module enqueue (ví dụ BKG khi tạo hold enqueue kiểm tra hết hạn) hoặc cron |
| Input | `queue`, `payload`, `dedupeKey`, `runAt` |
| DB changes | `jobs` (trạng thái, attempts, lease) + bảng nghiệp vụ do handler ghi |
| Events | `ops.job.dead_lettered` (nội bộ) |
| Failure handling | Retry backoff → `DEAD` → Operator retry |

```mermaid
flowchart TD
    A["Module enqueue job (dedupeKey)"] --> B{"dedupeKey đã tồn tại và chưa kết thúc?"}
    B -->|"Có"| B1["Bỏ qua, trả jobId hiện có"]
    B -->|"Không"| C["jobs: QUEUED"]
    C --> D["Worker lấy job (SKIP LOCKED, lease 60s)"]
    D --> E["RUNNING: gọi handler của module"]
    E --> F{"Kết quả"}
    F -->|"OK"| G["SUCCEEDED"]
    F -->|"Lỗi, attempts nhỏ hơn max"| H["FAILED, hẹn chạy lại theo backoff"]
    H --> C
    F -->|"Lỗi, attempts = max"| I["DEAD + ops.job.dead_lettered + alert P2"]
    E -->|"Worker chết, lease hết hạn"| C
    I --> J["Operator retry có lý do (API-OPS-007)"]
    J --> C
```

## WF-OPS-004 — Outbox relay

| Mục | Nội dung |
|---|---|
| Trigger | Vòng lặp liên tục trong process API (Proposed, ADR-018; worker riêng chỉ khi đạt điều kiện tách) (poll mặc định 200 ms, cấu hình được) + `LISTEN outbox_new` để đánh thức sớm |
| Input | `outbox_messages` có `published_at IS NULL` |
| DB changes | `outbox_messages.published_at`, `attempts` |
| Events | Giao lại đúng event đã ghi (ví dụ `booking.hold.created` → WS `seat.status_changed`) |
| Failure handling | Handler lỗi → tăng `attempts`, lùi thời điểm thử; giao trùng được consumer khử trùng (BR-OPS-011) |

```mermaid
sequenceDiagram
    participant BK as BookingModule (API)
    participant DB as PostgreSQL
    participant RL as Outbox Relay (worker)
    participant H as Handler nội bộ (TKT, PAY...)
    participant WS as WebSocket Gateway
    BK->>DB: Một transaction gồm UPDATE performance_seats, INSERT domain_events và outbox_messages
    RL->>DB: SELECT ... FOR UPDATE SKIP LOCKED LIMIT 100
    RL->>H: Giao event (eventId)
    H->>DB: Kiểm tra processed_events(eventId), xử lý nếu chưa
    RL->>WS: Phát seat.status_changed tới room performanceId
    RL->>DB: UPDATE outbox_messages SET published_at = now()
    Note over RL,DB: Crash trước UPDATE → giao lại lần sau (at-least-once)
```

## WF-OPS-005 — Xử lý cảnh báo

| Mục | Nội dung |
|---|---|
| Trigger | Alertmanager gửi thông báo |
| Input | Alert (tên, severity, label, runbook URL) |
| Output | Alert resolved; post-mortem với P1 |
| Liên module | Ảnh hưởng khách → Operator tạo incident MOD-12 / tạm dừng bán qua MOD-02 |
| Failure handling | Không acknowledge trong 15 phút (P1) → escalate tới `infra-admin` |

```mermaid
flowchart TD
    A["Alert tới kênh on-call"] --> B["Acknowledge"]
    B --> C{"Severity"}
    C -->|"P1: InvariantViolation, ApiDown, DbDown"| D["Báo Operator ngay"]
    D --> E{"Ảnh hưởng bán vé?"}
    E -->|"Có"| F["Operator tạm dừng bán suất diễn (MOD-02) và tạo incident (MOD-12)"]
    E -->|"Không"| G["Xử lý kỹ thuật theo runbook"]
    F --> G
    C -->|"P2, P3"| G
    G --> H{"Đã hết?"}
    H -->|"Có"| I["Resolve; P1 viết post-mortem trong 48h"]
    H -->|"Không, quá 15 phút với P1"| J["Escalate infra-admin"]
    J --> G
```

## WF-OPS-006 — Sao lưu và diễn tập khôi phục

| Mục | Nội dung |
|---|---|
| Trigger | Backup: lịch hằng ngày + WAL liên tục. Kiểm chứng tự động: hằng đêm (restore base backup mới nhất vào container tạm + truy vấn invariant → `VERIFIED`). Drill đầy đủ có đo RTO: hằng tháng |
| Input | Cluster demo; thời điểm mục tiêu |
| Output | Backup set `VERIFIED`; nhật ký drill (RTO, RPO thực tế) |
| DB changes | Chỉ trên instance khôi phục |
| Failure handling | Kiểm tra fail → backup set `FAILED`, cảnh báo P2 |

```mermaid
flowchart TD
    subgraph BK["Backup hằng ngày"]
        B1["Base backup 02:00 UTC+7"] --> B2["Đẩy object storage, checksum"]
        W1["WAL archive liên tục"] --> B2
    end
    subgraph DR["Diễn tập hằng tháng"]
        R1["Tạo instance PostgreSQL mới, cô lập mạng"] --> R2["Restore PITR tới thời điểm mục tiêu"]
        R2 --> R3["Chạy truy vấn kiểm tra INV-001..INV-005, INV-013"]
        R3 --> R4{"0 vi phạm?"}
        R4 -->|"Có"| R5["Đánh dấu VERIFIED, ghi RTO đo được"]
        R4 -->|"Không"| R6["FAILED, cảnh báo P2, điều tra"]
        R5 --> R7["Hủy instance và dữ liệu sau drill"]
    end
    B2 --> R1
```

Khi khôi phục **thật** (không phải drill), thêm các bước hậu khôi phục theo [backup-recovery.md](../../16-devops/backup-recovery.md): chạy job hết hạn hold, để outbox phát lại (consumer khử trùng), đối soát thanh toán mô phỏng (MOD-08), chuyển traffic sau phê duyệt người thứ hai.

## WF-OPS-007 — Scale-out trước đợt mở bán

| Mục | Nội dung |
|---|---|
| Trigger | `sales_phases.starts_at` của suất diễn lớn trong 24 giờ tới |
| Input | Kế hoạch tải (từ benchmark MOD-13), số replica mục tiêu |
| Output | Stack đã scale, dashboard theo dõi |
| Liên module | MOD-05 điều chỉnh tốc độ admission theo năng lực đo được |
| Failure handling | p95 tăng sau scale → quay về cấu hình trước |

```mermaid
flowchart TD
    A["Lịch mở bán trong 24h"] --> B{"Có số đo benchmark cho cấu hình?"}
    B -->|"Không"| C["Giữ 1 replica, Waiting Room giới hạn admission"]
    B -->|"Có"| D["docker compose up --scale api=N --scale worker=M"]
    D --> E["Kiểm tra PgBouncer: N x DB_POOL_SIZE trong giới hạn"]
    E --> F["Smoke WS fan-out giữa replica"]
    F --> G{"Đạt?"}
    G -->|"Có"| H["Theo dõi dashboard Sale Opening"]
    G -->|"Không"| I["Rollback số replica"]
    I --> C
```

## WF-OPS-008 — Phát thông báo từ domain event

| Mục | Nội dung |
|---|---|
| Actor | Notification Dispatcher (consumer trong worker) |
| Trigger | Outbox relay giao một event thuộc danh mục FEAT-OPS-027 |
| Input | Event envelope (`eventId`, `type`, `correlationId`, `payload`) |
| Bước | 1) Kiểm tra `processed_events(consumer='ops.notification', eventId)`. 2) Tra danh mục → loại thông báo, template code, resolver. 3) Xác định người nhận (payload hoặc resolver của module sở hữu). 4) Với mỗi người nhận: đọc `notification_preferences` (MOD-01), chọn kênh. 5) Render template `ACTIVE` (in-app + từng kênh). 6) Một transaction: `notifications` + `notification_deliveries` + `processed_events` + enqueue job gửi. 7) Sau commit: WS `notification.created`. |
| Rẽ nhánh | `booking.hold.created` → chỉ enqueue job hẹn giờ `HOLD_EXPIRING`; danh sách người nhận lớn (> `notification.bulk_batch_size`) → chia thành job theo lô |
| DB changes | `ops.notifications`, `ops.notification_deliveries`, `kernel.processed_events`, `ops.jobs` |
| Events | Consume: danh mục FEAT-OPS-027; Publish: không (WS `notification.created`) |
| Output | Notification `UNREAD`, delivery `PENDING`/`SKIPPED` |
| Failure handling | Không có template `ACTIVE` → bỏ qua + metric + cảnh báo P3; lỗi DB → event được giao lại (at-least-once), `dedupe_key` chống trùng |

```mermaid
sequenceDiagram
    participant RL as Outbox Relay
    participant DP as Notification Dispatcher
    participant OWN as Module sở hữu template
    participant ACC as MOD-01 (preferences)
    participant DB as PostgreSQL
    participant WS as WebSocket Gateway
    RL->>DP: Giao event (eventId)
    DP->>DB: Kiểm tra processed_events
    alt Đã xử lý
        DP-->>RL: ACK (bỏ qua)
    else Chưa xử lý
        DP->>OWN: Resolver người nhận (nếu payload không có)
        DP->>ACC: Đọc notification_preferences
        DP->>DB: Một transaction gồm notifications, deliveries, processed_events, jobs
        DP->>WS: notification.created tới room user
        DP-->>RL: ACK
    end
```

```mermaid
flowchart TD
    A["booking.hold.created"] --> B["Enqueue job HOLD_EXPIRING tại expiresAt trừ lead"]
    B --> C{"Job chạy: hold còn ACTIVE? (hỏi MOD-04)"}
    C -->|"Có"| D["Tạo notification HOLD_EXPIRING (dedupe theo holdId)"]
    C -->|"Không: CONVERTED, PAYMENT_PENDING, RELEASED, EXPIRED"| E["Bỏ qua, job SUCCEEDED kết quả SKIPPED"]
```

## WF-OPS-009 — Giao, retry và gửi lại thông báo

| Mục | Nội dung |
|---|---|
| Actor | Worker (job `notification.send`), ROLE-07 Operator |
| Trigger | Delivery `PENDING` hoặc `RETRY_SCHEDULED` đến hạn |
| Input | `deliveryId` |
| Bước | 1) Lấy delivery (UPDATE có điều kiện `version`) → `SENDING`. 2) Kiểm tra lại kill switch kênh và tùy chọn người nhận (loại không bắt buộc). 3) Đọc địa chỉ từ MOD-01. 4) Gọi adapter (SMTP sink / SMS mô phỏng / push mô phỏng) với khóa `deliveryId`. 5) Ghi kết quả. |
| Rẽ nhánh | Lỗi tạm thời → `RETRY_SCHEDULED`; lỗi vĩnh viễn hoặc hết 3 lần → `FAILED` + `notification.delivery.failed`; Operator gửi lại → `PENDING` |
| DB changes | `ops.notification_deliveries`, `kernel.audit_logs` (gửi lại), `kernel.outbox_messages` (event failed) |
| Events | Publish `notification.delivery.failed` |
| Failure handling | Worker chết khi `SENDING` → lease hết hạn → chạy lại; adapter khử trùng theo `deliveryId` |

```mermaid
flowchart TD
    P["PENDING"] --> S["SENDING"]
    S --> K{"Kênh còn bật và người nhận cho phép?"}
    K -->|"Không"| SK["SKIPPED"]
    K -->|"Có"| AD{"Adapter trả về"}
    AD -->|"OK"| OK["SENT"]
    AD -->|"Lỗi tạm thời, attempts nhỏ hơn 3"| RS["RETRY_SCHEDULED"]
    RS --> S
    AD -->|"Lỗi vĩnh viễn hoặc attempts = 3"| F["FAILED + notification.delivery.failed"]
    F --> OP["Operator gửi lại có lý do (API-OPS-028)"]
    OP --> P
```

## WF-OPS-010 — Vòng đời cửa sổ bảo trì

| Mục | Nội dung |
|---|---|
| Actor | Admin, Super Admin; job `ops.maintenance-tick`; mọi client |
| Trigger | Admin tạo cửa sổ; đến `startsAt`/`endsAt` |
| Input | `scope`, `startsAt`, `endsAt`, thông điệp, lý do |
| Bước | 1) Tạo → kiểm tra chồng lấn sales phase (MOD-02) và cửa sổ khác. 2) `SCHEDULED` → thông báo `SYSTEM_MAINTENANCE` + banner. 3) Tick tại `startsAt` → kiểm tra lại sales phase → `ACTIVE`, phát `ops.maintenance_window.started`. 4) Middleware chặn ghi theo `scope`. 5) Tại `endsAt` hoặc kết thúc sớm → `COMPLETED`, phát `ops.maintenance_window.ended`, banner tắt. |
| Rẽ nhánh | Khẩn cấp → bỏ qua bước 2, `ACTIVE` ngay; hủy khi còn `SCHEDULED` |
| DB changes | `ops.maintenance_windows`, `kernel.audit_logs`, `kernel.outbox_messages` |
| Liên module | MOD-02 (sales phase, tạm dừng bán), MOD-04 (xử lý hold khi nhận `.started`), MOD-08 (route hoàn tất thanh toán trong allowlist) |
| Failure handling | Sales phase xuất hiện sau khi lên lịch → tick không bắt đầu, cảnh báo P2 cho Operator quyết định (tạm dừng bán hoặc dời bảo trì) |

```mermaid
sequenceDiagram
    participant AD as Admin / Super Admin
    participant API as OPS API
    participant EVT as MOD-02 (sales_phases)
    participant TK as Job maintenance-tick
    participant MW as Middleware bảo trì
    participant FE as Client 6 portal
    AD->>API: POST maintenance-windows
    API->>EVT: Kiểm tra sales phase trong khoảng
    alt Chồng lấn
        API-->>AD: 409 OPS_MAINTENANCE_CONFLICTS_SALES
    else Hợp lệ
        API-->>AD: 201 SCHEDULED
        API->>FE: Thông báo SYSTEM_MAINTENANCE + banner
        TK->>EVT: Kiểm tra lại tại startsAt
        TK->>MW: ACTIVE (ops.maintenance_window.started)
        FE->>MW: POST hold
        MW-->>FE: 503 OPS_MAINTENANCE_MODE + Retry-After
        TK->>MW: COMPLETED tại endsAt (ops.maintenance_window.ended)
    end
```

## WF-OPS-011 — Kích hoạt kế hoạch phục hồi và đo thời gian phục hồi

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin`, ROLE-10 Super Admin |
| Trigger | Sự cố thuộc một kịch bản DR (DB hỏng, mất host, xóa nhầm) hoặc lịch diễn tập |
| Input | Kịch bản, backup set, thời điểm mục tiêu |
| Bước | 1) Ghi `detected_at`, tạo `recovery_runs` `RUNNING`. 2) Bảo trì khẩn cấp `FULL` (WF-OPS-010). 3) Restore PITR vào instance mới bằng image `appSha` của manifest (BR-OPS-041), ghi `restore_started_at`, `restored_at` → `VERIFYING`. 4) Chạy truy vấn invariant, ghi `verified_at`. 5) Super Admin xác nhận → chuyển traffic, ghi `traffic_switched_at`, `confirmed_by`. 6) Hậu khôi phục: job hết hạn hold, outbox phát lại (consumer khử trùng), đối soát MOD-08. 7) Kết thúc bảo trì; `SUCCEEDED`, tính RTO/RPO. 8) Thông báo người dùng nếu có ảnh hưởng (qua sự cố MOD-12 do Operator tạo). |
| Rẽ nhánh | Drill: không bảo trì, không chuyển traffic, xóa instance sau drill |
| DB changes | Instance khôi phục; `ops.recovery_runs`; `ops.maintenance_windows` |
| Failure handling | Invariant fail → `FAILED`, giữ bảo trì, thử thời điểm sớm hơn với bản ghi mới; escalate |

```mermaid
flowchart TD
    A["Phát hiện sự cố: ghi detected_at"] --> B["Bảo trì khẩn cấp FULL"]
    B --> C["Restore PITR vào instance mới (image theo manifest)"]
    C --> D["Kiểm tra INV-001..INV-005, INV-013"]
    D --> E{"0 vi phạm?"}
    E -->|"Không"| F["recovery_runs FAILED, thử thời điểm sớm hơn"]
    F --> C
    E -->|"Có"| G["Super Admin xác nhận chuyển traffic"]
    G --> H["Hậu khôi phục: hold quá hạn, outbox phát lại, đối soát PAY"]
    H --> I["Kết thúc bảo trì, recovery_runs SUCCEEDED, tính RTO và RPO"]
```

## WF-OPS-012 — Lan truyền thay đổi cấu hình vận hành

| Mục | Nội dung |
|---|---|
| Actor | Admin / Super Admin (đổi), mọi replica `api`/`worker` (áp dụng) |
| Trigger | API-OPS-011 (feature flag) hoặc API-OPS-019 (system limit) thành công |
| Bước | 1) Một transaction: cập nhật bảng (`version` + 1), `audit_logs`, outbox `ops.feature_flag.changed` / `ops.system_limit.changed`. 2) Relay giao event tới mọi replica (fan-out FEAT-OPS-015). 3) Mỗi replica làm mới cache cấu hình. 4) Replica không nhận event vẫn tự làm mới sau TTL cache 5 giây. |
| DB changes | `ops.feature_flags` hoặc `ops.system_limits`, `kernel.audit_logs`, `kernel.outbox_messages` |
| Output | Giá trị mới áp dụng cho request mới trên mọi replica |
| Failure handling | Relay chậm → giới hạn trên của độ trễ là TTL cache; thao tác đang chạy dùng giá trị đọc lúc bắt đầu (EC-OPS-024) |

```mermaid
sequenceDiagram
    participant AD as Admin / Super Admin
    participant API as OPS API
    participant DB as PostgreSQL
    participant RL as Outbox Relay
    participant R1 as Replica 1
    participant R2 as Replica 2
    AD->>API: PATCH flag hoặc limit (version)
    API->>DB: UPDATE có điều kiện version, audit, outbox
    API-->>AD: 200
    RL->>R1: ops.feature_flag.changed
    RL->>R2: ops.feature_flag.changed
    R1->>R1: Làm mới cache
    R2->>R2: Làm mới cache
    Note over R1,R2: Không nhận event thì tự làm mới sau TTL 5 giây
```
