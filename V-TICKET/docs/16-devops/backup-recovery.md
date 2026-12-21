# Backup & Recovery — V-TICKET 2.0

> Chiến lược sao lưu và khôi phục dự kiến (FEAT-OPS-013, FEAT-OPS-014, FEAT-OPS-025 — DR plan và đo thời gian phục hồi). Phase: `pg_dump` staging ở Phase 2; PITR demo, kiểm chứng `VERIFIED`, manifest, object lock, `recovery_runs` ở Phase 5 (MOD-14). **Chưa có backup nào; RPO/RTO là đề xuất, chưa đo.**
> Phân biệt: tài liệu này nói về **khôi phục dữ liệu hạ tầng**. "Recovery" nghiệp vụ (tái phân bổ ghế khi sự cố sự kiện) thuộc [MOD-12](../06-modules/12-adaptive-recovery/README.md); sửa sai giao dịch bằng bù trừ thuộc [MOD-20](../06-modules/20-transaction-time-machine/README.md).

## 1. Phạm vi dữ liệu

| Dữ liệu | Backup? | Lý do |
|---|---|---|
| PostgreSQL schema vận hành theo context + `kernel` + `ops` (ghế, hold, đơn, sổ cái, vé, `domain_events`, `audit_logs`, `jobs`) | **Có** — PITR | Nguồn sự thật (ADR-002); mất = mất tiền/vé của khách |
| Schema `ops` (jobs, Notification Center, `feature_flags`, `system_limits`, `maintenance_windows`, `recovery_runs`) | Có (cùng cluster) | Job dở dang được reaper xử lý sau restore; delivery thông báo đang `PENDING` được retry, consumer khử trùng theo `processed_events` nên không gửi trùng |
| Object storage: bucket `private` (tệp hỗ trợ, hồ sơ tổ chức, vé PDF, file xuất), `media` | Chưa chốt (§8) | Tệp chỉ được tham chiếu từ DB (`storage_key`); vé PDF sinh lại được từ DB |
| Bucket `backup` | Versioning + object lock theo retention (BR-OPS-041) | Không ghi đè/xóa được kể cả bằng credential ứng dụng |
| Schema `sim`, `lab` | Có (cùng cluster), ưu tiên thấp | Tái tạo được bằng seed + PRNG có seed (PoC-07); `lab.benchmark_results` nên export thêm CSV vào báo cáo |
| Redis (nếu dùng) | **Không** | Không giữ nguồn sự thật (BR-OPS-010) |
| Log, metric, trace | Không | Retention ngắn, không phải dữ liệu nghiệp vụ |
| Image Docker | Không (GHCR + build lại từ git SHA) | |
| Secret | Lưu ở GitHub Environments + kho secret của `infra-admin` (ngoài repo) | |
| Cấu hình Grafana/alert rule | Trong git | |

## 2. Mục tiêu RPO/RTO (đề xuất)

| Môi trường | RPO | RTO | Cơ chế |
|---|---|---|---|
| demo | ≤ 15 phút | ≤ 1 giờ (NFR-014, đề xuất) | Base backup hằng ngày + WAL archiving liên tục (`archive_timeout` 5 phút) lên **kho ngoài host** |
| staging | ≤ 24 giờ | ≤ 4 giờ | `pg_dump` hằng ngày |
| perf-lab, local, test | Không áp dụng | — | Seed lại |

Cả hai con số cho demo phải được **đo** qua drill (§5) trước khi công bố trong báo cáo cuối.

**Chính sách thống nhất với [deployment.md §6.6](deployment.md#66-backup-và-rollback--tóm-tắt-quyết-định) (áp dụng 21/12/2026):** giữ mục tiêu NFR-014 (RPO ≤ 15 phút, RTO ≤ 1 giờ) cho demo, chưa đo. `pg_dump` hằng ngày chỉ là **mức nền Phase 2** (RPO tối đa khoảng 24 giờ, không đạt 15 phút). Trước demo bắt buộc bật WAL archiving lên kho ngoài host; không có WAL ngoài host thì không được công bố RPO 15 phút. Kho cụ thể (bucket, nhà cung cấp, MinIO hay dịch vụ khác) là **NEEDS_DECISION** (§8). Hiện chưa có backup, WAL hay drill nào.

## 3. Cơ chế backup (demo)

| Thành phần | Đề xuất |
|---|---|
| Công cụ | pgBackRest **hoặc** WAL-G (mở — chọn khi dựng demo) |
| Manifest | Mỗi backup set ghi `schemaVersion`, `appSha`, WAL range, checksum (BR-OPS-041); khôi phục chọn image theo `appSha` tương thích |
| Base backup | Full hằng tuần + differential hằng ngày 02:00 Asia/Ho_Chi_Minh (ngoài giờ mở bán thông thường) |
| WAL | Archive liên tục lên object storage S3-compatible (MinIO là đề xuất cho local/staging/demo — quyết định mở) |
| Mã hóa | Mã hóa phía client (AES-256) trước khi đẩy; khóa giữ bởi `infra-admin`, không nằm trên host DB |
| Retention | 7 bản hằng ngày, 4 bản hằng tuần; WAL đủ để PITR trong 7 ngày |
| Quyền | Role `vticket_backup`; bucket có credential riêng, không ghi đè/xóa được bởi credential của app |
| Giám sát | `vticket_backup_last_verified_timestamp_seconds`, `WalArchiveFailing`, `BackupStale` ([monitoring §6](monitoring.md#6-alert-rules)) |
| Backup thủ công | Bắt buộc trước migration `migration:contract` và trước restore |

## 4. Kiểm chứng tự động hằng đêm

Một backup chỉ được tính là **VERIFIED** khi khôi phục được (BR-OPS-018):

1. Restore base backup mới nhất + WAL tới thời điểm gần nhất vào container PostgreSQL tạm (job `backup-verify` trong `nightly.yml`).
2. Chạy bộ truy vấn kiểm tra (§6).
3. Đạt → cập nhật metric VERIFIED; không đạt → cảnh báo mức P2 ([monitoring §6](monitoring.md#6-alert-rules)), backup set đánh dấu `FAILED`.
4. Ghi một bản ghi `recovery_runs` loại `NIGHTLY_VERIFY` (Phase 5, FEAT-OPS-025).
5. Hủy container và dữ liệu tạm.

## 5. Diễn tập khôi phục (restore drill)

| Hạng mục | Quy định |
|---|---|
| Tần suất | Hằng tháng; bắt buộc trước milestone M5 và trước mỗi buổi trình diễn quan trọng |
| Kịch bản luân phiên | Theo DR plan của FEAT-OPS-025: (a) mất toàn bộ host Docker → dựng lại từ backup; (b) hỏng PostgreSQL/đĩa; (c) PITR về trước thao tác sai (xóa nhầm, migration lỗi); (d) lộ secret → rotate (BR-OPS-040); (e) mất object storage. Mỗi kịch bản có người chịu trách nhiệm, điều kiện kích hoạt, RTO/RPO mục tiêu (đề xuất) |
| Đích | Luôn là instance **mới**, cô lập mạng (BR-OPS-019); không bao giờ đè instance đang phục vụ |
| Drill mốc commit và mất host | Mỗi drill PITR: (1) ghi một dòng marker có `committed_at` vào bảng thử, ghi lại thời điểm; (2) chờ ít nhất một chu kỳ `archive_timeout`, thực hiện thêm vài commit; (3) mô phỏng mất host (dừng và hủy host DB, chỉ giữ kho ngoài host); (4) restore vào instance mới tới thời điểm sau marker; (5) xác nhận marker có mặt, đo RPO và RTO thực tế; (6) chạy §6, người phê duyệt (Super Admin ≠ người thực hiện) ký kết quả vào `recovery_runs`. Ít nhất một lần trước demo phải thuộc kịch bản (a) mất toàn bộ host. RPO đo > 15 phút hoặc RTO > 1 giờ → drill **không đạt**, không công bố NFR-014 |
| Đo | Mốc `detected_at`, `restore_started_at`, `restored_at`, `verified_at`, `traffic_switched_at` ghi vào `ops.recovery_runs` qua CLI runbook (không nhập tay RTO). RTO = `traffic_switched_at` (hoặc `verified_at` với drill) − `detected_at`; RPO = `detected_at` − thời điểm commit cuối có trong bản khôi phục (BR-OPS-033) |
| Ghi nhận | `recovery_runs` (loại `DRILL`) — xem trên SCR-OPS-006 (PERM-OPS-014, API-OPS-029); vấn đề gặp phải và cải tiến ghi vào [Worklog.md](../../../Worklog.md) khi thực hiện |
| Dữ liệu sau drill | Hủy instance (BR-OPS-003) |

```mermaid
flowchart TD
    A["Chọn kịch bản và thời điểm mục tiêu"] --> B["Backup thủ công bản đang chạy"]
    B --> C["Tạo instance mới, cô lập mạng"]
    C --> D["Restore base backup + replay WAL tới thời điểm mục tiêu, ghi mốc recovery_runs"]
    D --> E["Chạy truy vấn kiểm tra §6"]
    E --> F{"Đạt?"}
    F -->|"Không"| G["Thử thời điểm sớm hơn hoặc escalate"]
    G --> D
    F -->|"Có"| H{"Drill hay sự cố thật?"}
    H -->|"Drill"| I["Ghi RTO/RPO, hủy instance"]
    H -->|"Sự cố thật"| J["Các bước hậu khôi phục §7"]
    J --> K["Người thứ hai xác nhận, chuyển traffic"]
```

## 6. Bộ truy vấn kiểm tra sau khôi phục

| Kiểm tra | Điều kiện đạt |
|---|---|
| INV-001 | Không `performance_seat` nào thuộc > 1 hold hiệu lực hoặc vừa hold hiệu lực vừa đơn `PAID` |
| INV-002 tiền kiểm (ngay sau restore, trước replay) | Mỗi ghế và mỗi `order_item` có **tối đa một** vé `ISSUED`/`LOCKED`/`CHECKED_IN`. Vé trùng → **chặn**, không mở bán. Ghế `SOLD` hoặc đơn `PAID` chưa có vé **không** là lỗi ở bước này (PAID trước consumer phát vé là trạng thái hợp lệ, xử lý theo [WF15](../07-workflows/wf15-paid-without-ticket.md)); fixture "PAID chưa vé" phải qua tiền kiểm |
| INV-002 hậu hội tụ (sau replay outbox và đối soát WF15 hoàn tất) | Mỗi ghế `SOLD` có **đúng một** vé hợp lệ khớp item; không còn đơn `PAID` thiếu vé chưa xử lý. Đây là điều kiện để mở bán lại |
| INV-003 | Mọi `journal_entry`: tổng Nợ = tổng Có |
| INV-004 | Không đơn nào có > 1 payment `SUCCEEDED` |
| INV-005 | Tổng hoàn ≤ tổng đã thanh toán theo đơn |
| INV-013 | Số dòng `domain_events`, `audit_logs` không giảm so với bản backup trước (đơn điệu) |
| Tính liên tục | `max(domain_events.occurred_at)` gần thời điểm mục tiêu trong phạm vi RPO |
| Schema | lịch sử migration khớp phiên bản image sẽ chạy |

## 7. Bước hậu khôi phục (sự cố thật)

| Bước | Lý do V-TICKET cụ thể |
|---|---|
| Bật bảo trì khẩn cấp `FULL` ngay khi phát hiện (WF-OPS-011, FEAT-OPS-023) | Chặn giữ ghế/thanh toán mới trên dữ liệu đang hỏng; khách thấy 503 + `Retry-After` và WS `system.maintenance_changed` |
| Khởi động `api` với bảo trì `FULL` còn bật, chạy ngay `booking.expire-holds` (job trong process `api`, ADR-018 Proposed; nếu đã tách `worker` thì khởi động `worker` trước) | Hold đã quá 5 phút trong thời gian downtime phải trả ghế trước khi mở lại bán |
| Chạy tiền kiểm INV-002 (§6) trên bản restore | Vé trùng chặn mở bán; PAID chưa vé chưa chặn vì consumer chưa chạy |
| Replay outbox **cô lập**: relay chỉ phát cho consumer trong instance khôi phục, chặn gửi email/thông báo và gọi provider ra ngoài; để relay phát lại message chưa đánh dấu | Consumer khử trùng theo `eventId` (BR-OPS-011) — không phát hành vé/hoàn tiền trùng; replay không gây tác dụng phụ ra ngoài |
| Chạy đối soát WF15 và đối soát thanh toán mô phỏng (MOD-08) | Đơn `PAID` thiếu vé phát hành tiếp hoặc hoàn tiền theo WF15; thanh toán đã xử lý ở provider mô phỏng nhưng mất trong DB (sau thời điểm RPO) cần đối soát lại |
| Chạy lại toàn bộ §6 gồm INV-002 hậu hội tụ | Chỉ khi đạt mới được mở bán lại; chưa đạt thì giữ bảo trì `FULL` |
| Operator kiểm tra performance đang `ON_SALE` | Có thể tạm dừng bán (MOD-02) cho đến khi xác nhận ổn |
| Thông báo cho khách bị ảnh hưởng (giao dịch sau thời điểm RPO) qua Notification Center MOD-14 (FEAT-OPS-027) | Phối hợp MOD-12 nếu cần phương án; thanh toán đã trừ nhưng không có vé xử lý theo [WF15](../07-workflows/wf15-paid-without-ticket.md) |
| Super Admin (người thứ hai) xác nhận chuyển traffic (`recovery_runs.confirmed_by`) rồi tắt bảo trì | Không một người tự quyết mở lại hệ thống sau sự cố |
| Không sửa tay dữ liệu bị lệch | Dùng giao dịch bù trừ MOD-20 (BR-OPS-021) |
| Post-mortem trong 48 giờ | — |

## 8. Quyết định còn mở

- pgBackRest vs WAL-G.
- Nhà cung cấp object storage cho demo (MinIO là đề xuất của MOD-14).
- Cách sao lưu chéo bucket `private`/`media`.
- Chuẩn đo BR-OPS-033 tại [technical-design MOD-14 §14](../06-modules/14-infrastructure-devops/technical-design.md#14-dr-và-đo-thời-gian-phục-hồi-feat-ops-025). Chỉ chốt mục tiêu sau khi chủ dự án xem bằng chứng drill.
- RPO/RTO cuối cùng — chỉ công bố sau khi drill đo được.
- **NEEDS_DECISION:** kho ngoài host cho base backup và WAL của demo (nhà cung cấp, bucket, region, credential riêng `vticket_backup`) và chủ sở hữu khoản chi phí. Chọn xong mới dựng được WAL archiving (§3) và drill (§5). Phương án thay thế nếu chủ dự án chấp nhận RPO dài hơn bằng văn bản: hạ NFR-014 thay vì giữ cả hai chính sách.
