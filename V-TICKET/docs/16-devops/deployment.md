# Deployment — V-TICKET 2.0

> Quy trình triển khai và chính sách migration dự kiến (FEAT-OPS-003, FEAT-OPS-004). **Chưa có lần deploy nào.**
> Luồng chi tiết: [WF-OPS-002](../06-modules/14-infrastructure-devops/workflows.md#wf-ops-002--triển-khai-kèm-migration-expandcontract).

## 1. Mô hình triển khai

| Thuộc tính | Lựa chọn | Trạng thái |
|---|---|---|
| Đích | Docker host (VM) chạy Docker Compose | Đề xuất; nơi host mở |
| Chiến lược | Recreate có kiểm soát: `migrate` → thay `worker` → thay `api` → `web` | Đề xuất (Phase 1–4 chạy 1 replica nên có downtime ngắn) |
| Khi có ≥ 2 replica `api` | Rolling: thay từng replica, readiness phải xanh trước khi thay replica kế | Phase 5 (cùng scale ngang FEAT-OPS-015) |
| Artefact | Image GHCR tag SHA, cùng digest giữa các môi trường | BR-OPS-004 |
| Cấu hình | `compose.yaml` + `compose.<env>.yaml` từ repo tại đúng SHA; secret từ GitHub Environment | — |

## 2. Các bước deploy

| # | Bước | Kiểm tra thành công | Khi thất bại |
|---|---|---|---|
| 1 | Xác nhận CI xanh cho SHA | Check `ci.yml` success | Dừng |
| 2 | Phê duyệt (demo) | Người duyệt ≠ người kích hoạt | Dừng |
| 3 | Backup thủ công nếu release chứa `migration:contract` | Backup `COMPLETED` | Dừng |
| 4 | `docker compose pull` | Image có digest mong đợi | Dừng, giữ bản cũ |
| 5 | Chạy `migrate` (one-shot, role `vticket_migrator`) | Exit 0 | Dừng, bản cũ tiếp tục (expand-only nên tương thích) — [EC-OPS-003](../06-modules/14-infrastructure-devops/edge-cases.md) |
| 6 | Thay `worker` | Heartbeat mới xuất hiện; job tiếp tục | Rollback image |
| 7 | Thay `api` | `/api/v1/health/ready` = 200 | Rollback image |
| 8 | Thay `web` | `GET /` 200 | Rollback image |
| 9 | Smoke | Xem `GET /api/v1/events`, giữ rồi nhả một ghế trên performance smoke riêng, health chi tiết không DOWN | Rollback image |
| 10 | Ghi nhận | GitHub Deployment `SUCCEEDED`; Worklog | — |

**Không deploy trong cửa sổ mở bán** của một performance trên demo (từ 30 phút trước `sales_phases.starts_at` đến 2 giờ sau) — trừ bản sửa lỗi cho cảnh báo mức P1 ([monitoring §6](monitoring.md#6-alert-rules)), có Operator đồng ý. Deploy có downtime trên demo được lên lịch là **cửa sổ bảo trì** (`maintenance_windows`, FEAT-OPS-023): không chồng sales phase đang mở (BR-OPS-031), trong cửa sổ API trả 503 + `Retry-After`, người dùng nhận WS `system.maintenance_changed`.

Tính năng mới rủi ro được bật/tắt bằng **feature flag** (FEAT-OPS-022) thay vì deploy lại; flag không được dùng để tắt kiểm soát đúng-sai (BR-OPS-030).

## 3. Rollback

| Tình huống | Cách xử lý |
|---|---|
| Smoke fail, migration của release là expand-only | Chạy lại deploy với SHA trước (vẫn cần phê duyệt trên demo); **không** chạy migration ngược |
| Release có migration contract | Không rollback code → roll-forward bản sửa (EC-OPS-012) |
| Dữ liệu bị ghi sai bởi bản lỗi | Không sửa tay; giao dịch bù trừ qua MOD-20 hoặc restore một phần vào instance tạm ([backup-recovery.md](backup-recovery.md)) |

## 4. Chính sách migration

### 4.1. Công cụ và quyền

| Hạng mục | Quy định |
|---|---|
| Công cụ | Prisma Migrate, thư mục `V-TICKET/Backend/prisma/migrations` |
| Tạo migration | `prisma migrate dev --name <mô_tả>` chỉ ở local |
| Áp dụng | `prisma migrate deploy` ở test/staging/perf-lab/demo, chạy bởi service `migrate` |
| Cấm | `prisma db push`, `migrate reset` trên môi trường dùng chung; sửa migration đã merge |
| Quyền DB | `vticket_migrator` chạy DDL; `vticket_app` không có DDL ([MOD-14 data-model §5](../06-modules/14-infrastructure-devops/data-model.md#5-db-roles-đề-xuất-tạo-bằng-migration)) |

### 4.2. SQL ngoài khả năng của `schema.prisma`

Các ràng buộc bảo vệ invariant phải nằm trong file migration (SQL thủ công) và có integration test tương ứng:

| Invariant | Đối tượng DB (đề xuất) |
|---|---|
| INV-001 | Cập nhật có điều kiện trong code + unique `seat_hold_items(performance_seat_id) WHERE active` (chi tiết do BKG/09-database chốt) |
| INV-002 | Partial unique `tickets(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` |
| INV-003 | Trigger kiểm tra cân bằng `journal_entries`; REVOKE UPDATE/DELETE |
| INV-004 | Partial unique `payments(order_id) WHERE status = 'SUCCEEDED'` |
| INV-006 | Partial unique `checkins(ticket_id) WHERE result = 'ACCEPTED'` |
| INV-008 | Trigger chặn UPDATE `seat_map_versions` khi `PUBLISHED` |
| INV-012, INV-013 | Schema `sim`/`lab`, GRANT theo role; REVOKE UPDATE/DELETE trên `audit_logs`, `domain_events` |

Nguồn chuẩn của ràng buộc: [constraints.md](../09-database/constraints.md).

### 4.3. Expand/contract

| Loại thay đổi | Cách làm |
|---|---|
| Thêm bảng/cột nullable/index | Một release (expand) |
| Thêm cột NOT NULL | Thêm nullable → backfill bằng job chia lô → `SET NOT NULL` ở release sau |
| Đổi tên/kiểu cột | Cột mới + ghi kép → backfill → chuyển đọc → xóa cột cũ (≥ 2 release, BR-OPS-007) |
| Xóa cột/bảng | Ngừng dùng trong code ở release N → contract ở N+1 với nhãn `migration:contract` + backup thủ công |
| Index trên bảng lớn (`performance_seats`, `domain_events`) | `CREATE INDEX CONCURRENTLY`. PostgreSQL cấm lệnh này trong transaction — cần PoC xác minh cách Prisma áp dụng file migration; nếu không tương thích, tách thành bước SQL riêng có runbook |
| Thay đổi dữ liệu lớn | Không trong migration; dùng job chia lô có checkpoint |

### 4.4. Kiểm tra trong CI

Drift, checksum, lint phá hủy, `migrate deploy` trên DB rỗng, test phiên bản N-1 trên schema N cho release expand ([ci-cd.md §2](ci-cd.md#2-stage-của-ciyml)).

## 5. Quyết định còn mở

| Chủ đề | Ghi chú |
|---|---|
| Nơi host demo | VM tự quản vs PaaS hỗ trợ Docker |
| Zero-downtime trước Phase 5 | Phase 1–4 chấp nhận downtime ngắn (qua cửa sổ bảo trì) khi deploy ngoài cửa sổ mở bán |
| Prisma + `CREATE INDEX CONCURRENTLY` | Cần PoC |
