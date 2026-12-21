# MOD-14 OPS — Use Cases

> Actor chủ yếu là đội kỹ thuật (ngoài RBAC), ROLE-07 Operator, ROLE-09 Admin, ROLE-10 Super Admin; UC-OPS-015 có actor là ROLE-02 Customer (hộp thông báo). Tất cả **dự kiến**.

## Tổng hợp

| UC | Tên | Actor chính | FEAT | AC |
|---|---|---|---|---|
| UC-OPS-001 | Khởi tạo môi trường local | `developer` | 001, 002, 004 | AC-OPS-001 |
| UC-OPS-002 | Kiểm chứng PR qua CI | `developer`, `ci-bot` | 003 | AC-OPS-003 |
| UC-OPS-003 | Triển khai phiên bản kèm migration | `infra-admin`, `ci-bot` | 003, 004 | AC-OPS-003, AC-OPS-004 |
| UC-OPS-004 | Rollback phiên bản | `infra-admin` | 003, 004 | AC-OPS-003 |
| UC-OPS-005 | Theo dõi sức khỏe hệ thống trong Ops Center | Operator | 009, 011 | AC-OPS-011, AC-OPS-017 |
| UC-OPS-006 | Xử lý job DEAD | Operator | 007 | AC-OPS-007, AC-OPS-016 |
| UC-OPS-007 | Phản hồi cảnh báo | `on-call` | 012 | AC-OPS-012, AC-OPS-018 |
| UC-OPS-008 | Truy vết một giao dịch theo correlation id | `on-call`, `developer` | 008, 010 | AC-OPS-008, AC-OPS-010 |
| UC-OPS-009 | Diễn tập sao lưu – khôi phục | `infra-admin` | 013, 014 | AC-OPS-013, AC-OPS-014 |
| UC-OPS-010 | Scale-out trước đợt mở bán | `infra-admin` | 015 | AC-OPS-015 |
| UC-OPS-011 | Bật/tắt feature flag | Admin, Super Admin | 022 | AC-OPS-025 |
| UC-OPS-012 | Lên lịch và thực hiện bảo trì | Super Admin, Admin | 023 | AC-OPS-026 |
| UC-OPS-013 | Điều chỉnh giới hạn hệ thống (gồm rate limit) | Super Admin | 024, 019 | AC-OPS-027, AC-OPS-022 |
| UC-OPS-014 | Quản lý mẫu thông báo | Admin | 028 | AC-OPS-031 |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | Customer (mọi người dùng đã đăng nhập) | 029 | AC-OPS-032 |
| UC-OPS-016 | Gửi lại thông báo thất bại | Operator | 026 | AC-OPS-029 |
| UC-OPS-017 | Theo dõi dashboard vận hành trong cửa sổ mở bán | Operator | 018 | AC-OPS-021 |
| UC-OPS-018 | Kích hoạt kế hoạch phục hồi và ghi nhận thời gian phục hồi | `infra-admin`, Super Admin | 025, 014, 023 | AC-OPS-028 |
| UC-OPS-019 | Rotate secret | `infra-admin` | 001 | AC-OPS-033 |

```mermaid
flowchart LR
    DEV["developer"] --> U1["UC-OPS-001 Khởi tạo local"]
    DEV --> U2["UC-OPS-002 Kiểm chứng PR"]
    CI["ci-bot"] --> U2
    CI --> U3["UC-OPS-003 Triển khai + migration"]
    IA["infra-admin"] --> U3
    IA --> U4["UC-OPS-004 Rollback"]
    IA --> U9["UC-OPS-009 Diễn tập backup/restore"]
    IA --> U10["UC-OPS-010 Scale-out"]
    OP["ROLE-07 Operator"] --> U5["UC-OPS-005 Sức khỏe hệ thống"]
    OP --> U6["UC-OPS-006 Xử lý job DEAD"]
    OC["on-call"] --> U7["UC-OPS-007 Phản hồi cảnh báo"]
    OC --> U8["UC-OPS-008 Truy vết correlation id"]
    AD["ROLE-09 Admin"] --> U11["UC-OPS-011 Feature flag"]
    SA["ROLE-10 Super Admin"] --> U11
    SA --> U12["UC-OPS-012 Bảo trì"]
    AD --> U12
    SA --> U13["UC-OPS-013 Giới hạn hệ thống"]
    AD --> U14["UC-OPS-014 Mẫu thông báo"]
    CU["ROLE-02 Customer"] --> U15["UC-OPS-015 Hộp thông báo"]
    OP --> U16["UC-OPS-016 Gửi lại thông báo"]
    OP --> U17["UC-OPS-017 Dashboard vận hành"]
    IA --> U18["UC-OPS-018 Kế hoạch phục hồi"]
    SA --> U18
    IA --> U19["UC-OPS-019 Rotate secret"]
```

---

## UC-OPS-001 — Khởi tạo môi trường local

| Mục | Nội dung |
|---|---|
| Actor | `developer` |
| Trigger | Developer mới clone repo hoặc cần môi trường sạch |
| Precondition | Docker + Compose v2; Backend/Frontend đã khởi tạo |
| Postcondition | `api` (kèm job nền — Proposed, ADR-018), `web`, `postgres` chạy; migration áp dụng; seed một sự kiện mẫu có sơ đồ ghế và suất diễn `ON_SALE` |
| Main flow | 1) `cp .env.example .env`. 2) `docker compose up -d`. 3) `migrate` chạy xong → `api` khởi động. 4) `seed` tạo dữ liệu local. 5) Mở `http://localhost:8080`. |
| Alternative | A1: thêm `--profile observability` để có Grafana. A2: `docker compose down -v` để reset dữ liệu. |
| Exception | E1: cổng 5432 bị chiếm → đổi `POSTGRES_PORT`. E2: thiếu biến → `api` thoát, log tên biến (BR-OPS-001). |
| BR | BR-OPS-001, BR-OPS-003 |
| Permissions | Ngoài RBAC |
| Requirements | FR-OPS-001, FR-OPS-002, FR-OPS-004 |

## UC-OPS-002 — Kiểm chứng PR qua CI

| Mục | Nội dung |
|---|---|
| Actor | `developer`, `ci-bot` |
| Trigger | Mở/cập nhật PR vào `main` |
| Precondition | Branch protection bật required checks |
| Postcondition | PR có đủ check; artifact test được lưu |
| Main flow | 1) `ci.yml` chạy lint, typecheck, unit. 2) Integration với PostgreSQL Testcontainers (gồm test đồng thời giữ ghế). 3) Migration check. 4) Build image. 5) E2E Playwright trên stack Compose. 6) k6 smoke. 7) Security scan. 8) Reviewer duyệt → merge. |
| Alternative | A1: PR chỉ đổi docs → chạy kiểm tra link Markdown. |
| Exception | E1: test đồng thời phát hiện bán trùng → fail, chặn merge. E2: flaky → 1 lần chạy lại, sau đó gắn nhãn `flaky` và tạo issue. |
| BR | BR-OPS-002, BR-OPS-006 |
| Permissions | Ngoài RBAC |
| Requirements | FR-OPS-003 |

## UC-OPS-003 — Triển khai phiên bản kèm migration

| Mục | Nội dung |
|---|---|
| Actor | `ci-bot` (staging tự động), `infra-admin` (demo) |
| Trigger | Merge `main` (staging); kích hoạt thủ công (demo) |
| Precondition | Image SHA đã build; CI xanh |
| Postcondition | Môi trường chạy SHA mới; lịch sử migration cập nhật |
| Main flow | Theo [WF-OPS-002](workflows.md#wf-ops-002--triển-khai-kèm-migration-expandcontract). |
| Alternative | A1: migration expand-only → không cần backup thủ công. |
| Exception | E1: migration lỗi → dừng, phiên bản cũ tiếp tục phục vụ. E2: smoke sau deploy fail → UC-OPS-004. |
| BR | BR-OPS-004, BR-OPS-005, BR-OPS-007, BR-OPS-008 |
| Permissions | Ngoài RBAC; demo cần phê duyệt người thứ hai |
| Requirements | FR-OPS-003, FR-OPS-004 |

## UC-OPS-004 — Rollback phiên bản

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin` |
| Trigger | Smoke sau deploy fail hoặc cảnh báo P1 ngay sau deploy |
| Precondition | SHA trước đó còn trong GHCR; migration đã chạy là expand-only |
| Postcondition | Môi trường chạy SHA trước; schema giữ nguyên (tương thích ngược) |
| Main flow | 1) Chọn SHA trước trong workflow `deploy-demo` (input). 2) Phê duyệt. 3) Thay image `api` (và `worker` nếu đã tách), `web`; **không** chạy migration ngược. 4) Smoke. |
| Alternative | — |
| Exception | E1: release vừa chạy migration contract → không rollback code được; roll-forward bằng bản sửa (EC-OPS-012). |
| BR | BR-OPS-005, BR-OPS-007 |
| Permissions | Ngoài RBAC |
| Requirements | FR-OPS-003 |

## UC-OPS-005 — Theo dõi sức khỏe hệ thống trong Ops Center

| Mục | Nội dung |
|---|---|
| Actor | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| Trigger | Trước/trong đợt mở bán; khi khách phản ánh không giữ được ghế |
| Precondition | Có PERM-OPS-001 |
| Postcondition | Operator biết thành phần nào suy giảm và có link sang màn hình liên quan |
| Main flow | 1) Mở SCR-OPS-001. 2) Hệ thống gọi API-OPS-003 mỗi 10 giây. 3) Hiển thị DB, worker heartbeat, outbox lag, queue depth, hold success rate, cảnh báo active. |
| Alternative | A1: Thành phần `DEGRADED` → click mở SCR-OPS-002 lọc theo queue. |
| Exception | E1: API-OPS-003 lỗi → banner "Không lấy được trạng thái", giữ số liệu lần cuối kèm thời điểm. |
| BR | BR-OPS-016 |
| Permissions | PERM-OPS-001 |
| Requirements | FR-OPS-009, FR-OPS-011 |

## UC-OPS-006 — Xử lý job DEAD

| Mục | Nội dung |
|---|---|
| Actor | ROLE-07 Operator |
| Trigger | Cảnh báo `JobDeadLettered` hoặc thấy DEAD trên SCR-OPS-002 |
| Precondition | PERM-OPS-002, PERM-OPS-003; nguyên nhân gốc đã được xử lý (ví dụ DB hết quá tải) |
| Postcondition | Job quay lại `QUEUED`, audit ghi lý do |
| Main flow | 1) Lọc `state=DEAD`. 2) Mở chi tiết SCR-OPS-003, đọc `lastError`. 3) Bấm Retry, nhập lý do. 4) API-OPS-007 → `QUEUED`. 5) Theo dõi đến `SUCCEEDED`. |
| Alternative | A1: queue không cho phép retry thủ công → nút bị vô hiệu kèm giải thích, chuyển cho đội kỹ thuật. |
| Exception | E1: job đã được retry bởi người khác → 409 `OPS_JOB_NOT_RETRYABLE`. E2: handler từ chối vì trạng thái nghiệp vụ không cho phép (refund không còn `FAILED`) → job `SUCCEEDED` với kết quả `SKIPPED`. |
| BR | BR-OPS-012, BR-OPS-013 |
| Permissions | PERM-OPS-002, PERM-OPS-003 |
| Requirements | FR-OPS-007 |

## UC-OPS-007 — Phản hồi cảnh báo

| Mục | Nội dung |
|---|---|
| Actor | `on-call` |
| Trigger | Alertmanager gửi thông báo |
| Precondition | Rule có runbook |
| Postcondition | Cảnh báo resolved; nếu ảnh hưởng khách → incident MOD-12 được tạo bởi Operator |
| Main flow | Theo [WF-OPS-005](workflows.md#wf-ops-005--xử-lý-cảnh-báo). |
| Alternative | A1: cảnh báo giả (false positive) → silence có thời hạn + PR chỉnh rule. |
| Exception | E1: `InvariantViolation` (P1) → báo ngay Operator + Organizer, tạm dừng bán suất diễn liên quan qua MOD-02 (Operator thực hiện, không phải on-call). |
| BR | BR-OPS-017 |
| Permissions | Ngoài RBAC; thao tác nghiệp vụ dùng quyền của Operator |
| Requirements | FR-OPS-012 |

## UC-OPS-008 — Truy vết một giao dịch theo correlation id

| Mục | Nội dung |
|---|---|
| Actor | `on-call`, `developer` |
| Trigger | Khách báo "đã trừ tiền nhưng chưa có vé"; Operator chuyển `orderId` hoặc `X-Request-Id` |
| Precondition | Log/trace trong thời gian retention |
| Postcondition | Xác định bước dừng (payment succeeded nhưng `ticket.issue` job DEAD, ví dụ) |
| Main flow | 1) Tìm log theo `orderId` → lấy `correlationId`. 2) Lọc mọi log/span cùng `correlationId`: HTTP thanh toán → outbox `payment.payment.succeeded` → job phát hành vé. 3) Xác định lỗi. 4) Chuyển Operator retry (UC-OPS-006) hoặc tạo bug. |
| Alternative | — |
| Exception | E1: ngoài retention → dùng `domain_events` (MOD-20) để truy vết. |
| BR | BR-OPS-015 |
| Permissions | Ngoài RBAC; log đã che PII |
| Requirements | FR-OPS-008, FR-OPS-010 |

## UC-OPS-009 — Diễn tập sao lưu – khôi phục

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin` |
| Trigger | Lịch hằng tháng; trước khi mở môi trường demo ở Phase 5 |
| Precondition | Backup demo trong retention |
| Postcondition | Nhật ký drill ghi RTO đo được, RPO đạt được, kết quả kiểm tra invariant |
| Main flow | Theo [WF-OPS-006](workflows.md#wf-ops-006--sao-lưu-và-diễn-tập-khôi-phục). |
| Alternative | — |
| Exception | E1: kiểm tra invariant fail trên bản khôi phục → đánh dấu backup set `FAILED`, điều tra, cảnh báo P2. |
| BR | BR-OPS-018, BR-OPS-019, BR-OPS-003 |
| Permissions | Ngoài RBAC |
| Requirements | FR-OPS-013, FR-OPS-014 |

## UC-OPS-010 — Scale-out trước đợt mở bán

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin` |
| Trigger | Organizer lên lịch `sales_phases` cho suất diễn lớn; Operator báo trước |
| Precondition | Kết quả benchmark MOD-13 cho cấu hình tương tự |
| Postcondition | Số replica theo kế hoạch, PgBouncer đủ kết nối |
| Main flow | Theo [WF-OPS-007](workflows.md#wf-ops-007--scale-out-trước-đợt-mở-bán). |
| Alternative | A1: không có số đo → giữ cấu hình 1 replica (AP-08), dựa vào Waiting Room (MOD-05) giới hạn admission. |
| Exception | E1: thêm replica làm p95 tăng do tranh chấp khóa DB → giảm lại, tăng hạn chế admission. |
| BR | BR-OPS-014, BR-OPS-020 |
| Permissions | Ngoài RBAC |
| Requirements | FR-OPS-015 |

## UC-OPS-011 — Bật/tắt feature flag

| Mục | Nội dung |
|---|---|
| Actor | ROLE-09 Admin, ROLE-10 Super Admin |
| Trigger | Bật tính năng của phase mới (ví dụ `resale.marketplace_enabled` khi MOD-10 sẵn sàng ở Phase 4); tắt nhanh tính năng phụ đang lỗi (ví dụ `recommendation.enabled` khi REC làm chậm trang chọn ghế) |
| Precondition | PERM-OPS-005; đăng nhập có MFA (BR-OPS-028) |
| Postcondition | Cờ đổi giá trị, `version` tăng; mọi replica áp dụng ≤ 5 giây (đề xuất); audit có lý do |
| Main flow | 1) Mở SCR-OPS-007, lọc theo module/loại. 2) Chọn cờ, xem mô tả, giá trị mặc định, module sở hữu. 3) Bật/tắt, nhập lý do. 4) API-OPS-011 với `version` hiện tại. 5) Hệ thống ghi audit, phát `ops.feature_flag.changed`. 6) Danh sách cập nhật thời điểm và người đổi. |
| Alternative | A1: cờ `is_public` → frontend nhận giá trị mới ở lần gọi API-OPS-012 tiếp theo (cache 60 giây phía client). |
| Exception | E1: người khác vừa đổi → 409 `OPS_VERSION_CONFLICT`, tải lại. E2: thiếu MFA → 403 `OPS_ADMIN_MFA_REQUIRED`. |
| BR | BR-OPS-030, BR-OPS-028 |
| Permissions | PERM-OPS-004, PERM-OPS-005 |
| Requirements | FR-OPS-022 |
| AC | AC-OPS-025 |

## UC-OPS-012 — Lên lịch và thực hiện bảo trì

| Mục | Nội dung |
|---|---|
| Actor | ROLE-10 Super Admin (mọi loại, kể cả khẩn cấp), ROLE-09 Admin (cửa sổ báo trước ≥ 24 giờ) |
| Trigger | Nâng cấp PostgreSQL, migration contract cần dừng ghi, khôi phục sau sự cố |
| Precondition | PERM-OPS-006; không có sales phase đang/sắp mở trong khoảng, hoặc suất diễn đã được tạm dừng bán qua MOD-02 |
| Postcondition | Cửa sổ `SCHEDULED`; người dùng hoạt động nhận thông báo `SYSTEM_MAINTENANCE`; banner hiện trên 6 portal |
| Main flow | Theo [WF-OPS-010](workflows.md#wf-ops-010--vòng-đời-cửa-sổ-bảo-trì): 1) Mở SCR-OPS-008, tạo cửa sổ (`scope`, `startsAt`, `endsAt`, thông điệp, lý do). 2) Hệ thống kiểm tra chồng lấn sales phase (MOD-02) và cửa sổ khác. 3) `SCHEDULED` + thông báo. 4) Đến `startsAt`, job chuyển `ACTIVE`, phát `ops.maintenance_window.started`, WS `system.maintenance_changed`. 5) Kết thúc theo `endsAt` hoặc bấm "Kết thúc sớm" → `COMPLETED`, phát `ops.maintenance_window.ended`. |
| Alternative | A1: khẩn cấp (Super Admin, `emergency=true`) → `ACTIVE` ngay, thông báo gửi đồng thời. A2: hủy trước khi bắt đầu → `CANCELLED`, thông báo hủy. |
| Exception | E1: chồng lấn sales phase → 409 `OPS_MAINTENANCE_CONFLICTS_SALES` kèm danh sách suất diễn. E2: Admin chọn `emergency=true` → 403. |
| BR | BR-OPS-031 |
| Permissions | PERM-OPS-004, PERM-OPS-006 |
| Requirements | FR-OPS-023 |
| AC | AC-OPS-026 |

## UC-OPS-013 — Điều chỉnh giới hạn hệ thống

| Mục | Nội dung |
|---|---|
| Actor | ROLE-10 Super Admin |
| Trigger | Kết quả benchmark MOD-13 cho thấy cần đổi ngưỡng rate limit giữ ghế; chính sách nền tảng đổi trần số vé/đơn |
| Precondition | PERM-OPS-007; MFA |
| Postcondition | Giá trị mới áp dụng cho request mới; hold/đơn cũ giữ nguyên |
| Main flow | 1) Mở SCR-OPS-009, chọn khóa. 2) Xem giá trị hiện tại, khoảng an toàn, đơn vị, module sở hữu, lịch sử thay đổi. 3) Nhập giá trị mới + lý do. 4) Hệ thống hiển thị trước số cấu hình cấp sự kiện đang vượt trần mới (nếu giảm trần). 5) Xác nhận → API-OPS-019 → audit, phát `ops.system_limit.changed`. |
| Alternative | A1: khóa `ratelimit.*` → hiệu lực ngay ở guard (FEAT-OPS-019). |
| Exception | E1: ngoài khoảng → 422 `OPS_LIMIT_OUT_OF_RANGE`. E2: xung đột version → 409. |
| BR | BR-OPS-032, BR-OPS-027 |
| Permissions | PERM-OPS-004, PERM-OPS-007 |
| Requirements | FR-OPS-024, FR-OPS-019 |
| AC | AC-OPS-027, AC-OPS-022 |

## UC-OPS-014 — Quản lý mẫu thông báo

| Mục | Nội dung |
|---|---|
| Actor | ROLE-09 Admin (ROLE-10 Super Admin tương tự) |
| Trigger | Organizer phản ánh email "vé đã phát hành" thiếu hướng dẫn giờ mở cổng; đổi câu chữ thông báo bảo trì |
| Precondition | PERM-OPS-009; template code đã được module đăng ký |
| Postcondition | Phiên bản mới `ACTIVE`, phiên bản cũ `RETIRED`; notification mới dùng phiên bản mới |
| Main flow | 1) Mở SCR-OPS-010, tìm `TKT.TICKET_ISSUED`. 2) Mở SCR-OPS-011, chọn kênh `EMAIL`, locale `vi`. 3) "Tạo phiên bản" (sao chép `ACTIVE`) → API-OPS-021 tạo `DRAFT`. 4) Sửa subject/body, chèn biến từ danh sách cho phép. 5) Xem trước (API-OPS-023) với dữ liệu mẫu. 6) Kích hoạt (API-OPS-022). |
| Alternative | A1: quay về nội dung cũ → tạo phiên bản mới từ phiên bản `RETIRED` rồi kích hoạt. |
| Exception | E1: biến không cho phép → 422 `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED`, editor đánh dấu vị trí. E2: người khác đã kích hoạt phiên bản mới hơn → 409 `OPS_VERSION_CONFLICT`. |
| BR | BR-OPS-036 |
| Permissions | PERM-OPS-008, PERM-OPS-009 |
| Requirements | FR-OPS-028 |
| AC | AC-OPS-031 |

## UC-OPS-015 — Xem hộp thông báo và đánh dấu đã đọc

| Mục | Nội dung |
|---|---|
| Actor | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| Trigger | Chuông hiển thị số chưa đọc sau khi thanh toán thành công |
| Precondition | Đã đăng nhập (PERM-OPS-010/011) |
| Postcondition | Thông báo đã đọc có `read_at`; số chưa đọc cập nhật |
| Main flow | 1) Nhận WS `notification.created` → chuông tăng số. 2) Mở dropdown (5 thông báo mới nhất) hoặc SCR-OPS-012. 3) Bấm thông báo "Vé đã phát hành" → API-OPS-025 đánh dấu đã đọc → điều hướng deep link tới vé của MOD-09. 4) "Đánh dấu tất cả đã đọc" → API-OPS-026. |
| Alternative | A1: lọc "Chưa đọc", theo loại. A2: mất WS → poll mỗi 60 giây. |
| Exception | E1: deep link tới tài nguyên đã không còn quyền (vé đã chuyển nhượng) → module sở hữu trả 403/404, thông báo vẫn đánh dấu đã đọc. |
| BR | BR-OPS-037 |
| Permissions | PERM-OPS-010, PERM-OPS-011 |
| Requirements | FR-OPS-029 |
| AC | AC-OPS-032 |

## UC-OPS-016 — Gửi lại thông báo thất bại

| Mục | Nội dung |
|---|---|
| Actor | ROLE-07 Operator |
| Trigger | Cảnh báo tỷ lệ `notification.delivery.failed` tăng; khách báo không nhận được email vé (qua hỗ trợ MOD-09) |
| Precondition | PERM-OPS-012, PERM-OPS-013; nguyên nhân lỗi kênh đã được xử lý (SMTP sink hoạt động lại) |
| Postcondition | Delivery quay lại `PENDING` rồi `SENT`; audit có lý do |
| Main flow | Theo [WF-OPS-009](workflows.md#wf-ops-009--giao-retry-và-gửi-lại-thông-báo): 1) Mở SCR-OPS-005, lọc `status=FAILED`, kênh, loại, khoảng thời gian. 2) Xem chi tiết (địa chỉ đã che, `lastErrorCode`, số lần thử). 3) "Gửi lại", nhập lý do → API-OPS-028. 4) Theo dõi đến `SENT`. |
| Alternative | A1: chọn nhiều delivery (≤ 100/lần, đề xuất) gửi lại cùng lý do. |
| Exception | E1: đã `SENT`/đang gửi → 409 `OPS_DELIVERY_NOT_RESENDABLE`. E2: đã gửi lại 3 lần → 422 `OPS_RESEND_LIMIT_REACHED`. E3: lỗi vĩnh viễn (địa chỉ sai) → hướng dẫn khách cập nhật liên hệ ở MOD-01. |
| BR | BR-OPS-035 |
| Permissions | PERM-OPS-012, PERM-OPS-013 |
| Requirements | FR-OPS-026 |
| AC | AC-OPS-029 |

## UC-OPS-017 — Theo dõi dashboard vận hành trong cửa sổ mở bán

| Mục | Nội dung |
|---|---|
| Actor | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| Trigger | 15 phút trước `sales_phases.starts_at` của suất diễn lớn |
| Precondition | PERM-OPS-001 |
| Postcondition | Operator xác định được thành phần nghẽn (API, DB, hàng đợi) và chuyển sang hành động phù hợp |
| Main flow | 1) Mở SCR-OPS-004, chọn `range=15m`. 2) Theo dõi p95 nhóm route `booking.*`, kết nối DB, queue depth, admission rate phòng chờ. 3) Panel vượt ngưỡng chuyển đỏ → mở SCR-OPS-001/002 hoặc runbook. 4) Nếu ảnh hưởng khách → phối hợp MOD-05 giảm tốc độ admission hoặc tạm dừng bán qua MOD-02. |
| Alternative | A1: Redis không dùng → nhóm Redis ẩn. |
| Exception | E1: Prometheus lỗi → banner "số liệu cũ", dùng SCR-OPS-001 (đọc trực tiếp DB). |
| BR | BR-OPS-039 |
| Permissions | PERM-OPS-001 |
| Requirements | FR-OPS-018 |
| AC | AC-OPS-021 |

## UC-OPS-018 — Kích hoạt kế hoạch phục hồi và ghi nhận thời gian phục hồi

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin` (thực hiện), ROLE-10 Super Admin (xác nhận chuyển traffic) |
| Trigger | Cảnh báo `DbDown` kéo dài, hỏng đĩa, xóa nhầm dữ liệu; hoặc lịch diễn tập |
| Precondition | DR plan theo kịch bản; backup `VERIFIED` |
| Postcondition | `recovery_runs` có đủ mốc, RTO/RPO đo được; hệ thống phục vụ trở lại hoặc vẫn ở bảo trì nếu kiểm tra thất bại |
| Main flow | Theo [WF-OPS-011](workflows.md#wf-ops-011--kích-hoạt-kế-hoạch-phục-hồi-và-đo-thời-gian-phục-hồi): 1) Ghi mốc `detected_at` (CLI). 2) Super Admin bật bảo trì khẩn cấp (UC-OPS-012 A1). 3) Restore vào instance mới (FEAT-OPS-014), ghi `restore_started_at`, `restored_at`. 4) Chạy kiểm tra invariant, ghi `verified_at`. 5) Super Admin xác nhận → chuyển traffic, ghi `traffic_switched_at`. 6) Chạy hậu khôi phục (hold quá hạn, outbox phát lại, đối soát MOD-08). 7) Kết thúc bảo trì; RTO hiển thị trên SCR-OPS-006. |
| Alternative | A1: diễn tập (`DRILL`) không bật bảo trì và không chuyển traffic. |
| Exception | E1: invariant fail → `FAILED`, thử thời điểm sớm hơn (bản ghi mới). |
| BR | BR-OPS-033, BR-OPS-019 |
| Permissions | Ngoài RBAC (thực hiện); PERM-OPS-006 (bảo trì), PERM-OPS-014 (xem) |
| Requirements | FR-OPS-025, FR-OPS-014 |
| AC | AC-OPS-028 |

## UC-OPS-019 — Rotate secret

| Mục | Nội dung |
|---|---|
| Actor | `infra-admin` |
| Trigger | Đến hạn rotate (≤ 90 ngày, đề xuất) hoặc nghi lộ (gitleaks báo, log lộ — EC-OPS-014) |
| Precondition | Danh mục secret; khóa ký hỗ trợ `kid` |
| Postcondition | Secret mới có hiệu lực; khóa cũ chỉ còn xác minh đến hết hạn token dài nhất (hoặc bị thu hồi ngay nếu lộ) |
| Main flow | 1) Sinh khóa mới với `kid` mới. 2) Thêm vào tập khóa xác minh. 3) Deploy cấu hình (restart `api`/`worker`). 4) Chuyển khóa ký sang `kid` mới. 5) Sau thời hạn token dài nhất, gỡ khóa cũ. 6) Ghi biên bản vào danh mục secret. |
| Alternative | A1: mật khẩu DB role → tạo mật khẩu mới, cập nhật secret, restart, thu hồi mật khẩu cũ. |
| Exception | E1: lộ khóa ký JWT → gỡ ngay khóa cũ, chấp nhận mọi phiên phải đăng nhập lại; thông báo Super Admin. |
| BR | BR-OPS-040, BR-OPS-002 |
| Permissions | Ngoài RBAC (`infra-admin`) |
| Requirements | FR-OPS-001 |
| AC | AC-OPS-033 |
