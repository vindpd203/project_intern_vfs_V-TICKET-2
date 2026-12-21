# MOD-14 OPS — Validations

> Tầng: **FE** (Ops Center), **BE** (bootstrap/API), **Business** (guard trạng thái), **DB** (constraint), **CI** (pipeline).
> Giá trị mặc định là **đề xuất**, chốt khi khởi tạo.

## 1. Biến môi trường

Validate bằng schema Zod khi `api`/`worker` khởi động (BR-OPS-001). Lỗi → thoát mã 1, log **tên** biến và lý do, không in giá trị.

**Hiện trạng code (21/12/2026) và việc còn lại.** [config.ts](../../../Backend/src/config.ts) mới validate `PORT`, `DATABASE_URL`, `JWT_PRIVATE_KEY`, `APP_URL`, `LOG_LEVEL` (`debug|info|warn|error|silent`), `APP_DB_USER`, `APP_DB_PASSWORD`. Chưa có `APP_ENV`, `NODE_ENV` ràng buộc, `DB_POOL_SIZE`, các biến Redis/OTel/worker/seed/MFA/object storage/SMTP bên dưới (thiết kế đích). JWT_ACCESS_SECRET và JWT_REFRESH_SECRET **không tồn tại**: token ký ES256 bằng `JWT_PRIVATE_KEY` (ADR-011). **Việc code chưa làm:** `JWT_PRIVATE_KEY` hiện luôn tùy chọn nên `staging`/`demo` vẫn chạy được với khóa tạm và mất phiên sau restart; cần bắt buộc theo `APP_ENV` (VT-P567-009). Ca nghiệm thu: demo thiếu khóa → exit 1; restart cùng khóa → token cũ hợp lệ; token có `kid` cũ vẫn xác minh được sau khi xoay.

| Field | Type | Required | Min | Max | Rule | Error message |
|---|---|---|---|---|---|---|
| `APP_ENV` | enum | Có | — | — | `local` \| `test` \| `staging` \| `perf-lab` \| `demo` | `APP_ENV phải là một trong local, test, staging, perf-lab, demo` |
| `NODE_ENV` | enum | Có | — | — | `development` \| `test` \| `production`; `demo`/`staging`/`perf-lab` bắt buộc `production` | `NODE_ENV không khớp APP_ENV` |
| `DATABASE_URL` | URL | Có | — | — | Scheme `postgresql://`; ở `demo` phải có `sslmode=require` (trừ khi DB cùng host Docker network — ghi rõ ngoại lệ) | `DATABASE_URL không hợp lệ` |
| `DB_POOL_SIZE` | int | Không (mặc định 10) | 1 | 100 | `DB_POOL_SIZE × số replica ≤ PGBOUNCER_DEFAULT_POOL` (kiểm tra khi deploy) | `DB_POOL_SIZE ngoài khoảng 1–100` |
| `JWT_PRIVATE_KEY` | string (PEM ES256/P-256, `\n` một dòng được chấp nhận) | `local`/`test`: Không. `staging`/`demo`: **Có** | — | — | Phải chứa `PRIVATE KEY`, là khóa EC P-256. `local`/`test` bỏ trống → sinh khóa tạm (token mất sau restart). `staging`/`demo` thiếu hoặc sai → **thoát mã 1, không khởi động**. Restart với cùng khóa → token cũ còn hợp lệ. Xoay khóa dùng `kid`: token ký bằng khóa cũ còn xác minh được đến khi hết hạn (ADR-011). Không trùng khóa mẫu trong `.env.example` | `JWT_PRIVATE_KEY bắt buộc và phải là khóa ES256 ở APP_ENV này` |
| `APP_URL` | URL | Không (mặc định `http://localhost:5173`) | — | — | Gốc URL frontend để tạo link xác minh email/đặt lại mật khẩu; `staging`/`demo` bắt buộc `https` và khác giá trị mặc định | `APP_URL không hợp lệ` |
| `PORT` | int | Không (mặc định 8000) | 1 | 65535 | Cổng `api` (ADR-022 giữ 8000) | `PORT ngoài khoảng 1–65535` |
| `APP_DB_USER` | string | Không (mặc định `vticket_api`) | 1 | 63 | `^[a-z_][a-z0-9_]{0,62}$`; chỉ `migrate` dùng, tạo role đăng nhập cho `api` | `APP_DB_USER không hợp lệ` |
| `APP_DB_PASSWORD` | string | Không ở `local`/`test`; **Có** ở `staging`/`demo` | 8 | — | Chỉ `migrate` dùng; không đặt thì bỏ qua bước tạo role. Không trùng giá trị trong `.env.example`; không log | `APP_DB_PASSWORD quá ngắn hoặc là giá trị mẫu` |
| `REDIS_ENABLED` | boolean | Không (mặc định `false`) | — | — | Chỉ `true` sau khi ADR-008 Accepted | — |
| `REDIS_URL` | URL | Có nếu `REDIS_ENABLED=true` | — | — | Scheme `redis://` \| `rediss://` | `REDIS_URL bắt buộc khi REDIS_ENABLED=true` |
| `LOG_LEVEL` | enum | Không (mặc định `info`) | — | — | `fatal` \| `error` \| `warn` \| `info` \| `debug` \| `trace`; `demo` cấm `trace` | `LOG_LEVEL không hợp lệ` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL | Không | — | — | Nếu trống → tắt tracing export, vẫn log | — |
| `OTEL_TRACES_SAMPLER_ARG` | number | Không (mặc định 1.0 local, 0.1 demo) | 0 | 1 | Tỷ lệ sampling | `Sampling ratio phải trong [0,1]` |
| `WORKER_CONCURRENCY` | int | Không (mặc định 4) | 1 | 64 | Số job song song mỗi process chạy job (`api`; `worker` nếu đã tách — ADR-018 Proposed) | `WORKER_CONCURRENCY ngoài khoảng 1–64` |
| `JOB_LEASE_SECONDS` | int | Không (mặc định 60) | 10 | 3600 | > thời gian chạy p99 của job dài nhất trong queue (refund batch chia lô) | `JOB_LEASE_SECONDS ngoài khoảng` |
| `METRICS_PORT` | int | Không (9464 api / 9465 worker) | 1024 | 65535 | Không trùng cổng HTTP | `METRICS_PORT trùng cổng ứng dụng` |
| `SEED_PROFILE` | enum | Không | — | — | `none` \| `local-sample` \| `perf-50k` \| `demo`; `perf-50k` chỉ khi `APP_ENV ∈ {local, perf-lab}` (BR-OPS-003) | `SEED_PROFILE không được phép ở APP_ENV này` |
| `LOAD_TEST_ALLOWED_HOSTS` | list | Có với k6 | 1 phần tử | — | Không chứa host demo (BR-OPS-023) | `Host đích không nằm trong allowlist` |
| `ADMIN_MFA_REQUIRED` | boolean | Không (mặc định `true`) | — | — | Bắt buộc `true` khi `APP_ENV ∈ {staging, demo}` (BR-OPS-028) | `ADMIN_MFA_REQUIRED không được tắt ở APP_ENV này` |
| `ADMIN_IP_ALLOWLIST` | list CIDR | Không | 0 phần tử | 50 | Mỗi phần tử là CIDR IPv4/IPv6 hợp lệ; rỗng = tắt allowlist | `ADMIN_IP_ALLOWLIST chứa CIDR không hợp lệ` |
| `OBJECT_STORAGE_ENDPOINT` | URL | Có từ Phase 1 | — | — | `http(s)://`; ở `demo` bắt buộc `https` | `OBJECT_STORAGE_ENDPOINT không hợp lệ` |
| `OBJECT_STORAGE_BUCKET_MEDIA`, `OBJECT_STORAGE_BUCKET_PRIVATE` | string | Có | 3 | 63 | Tên bucket S3 hợp lệ, hai bucket khác nhau | `Tên bucket không hợp lệ hoặc trùng nhau` |
| `OBJECT_STORAGE_BACKUP_*` | — | **Không được có** trong env của `api`/`worker` | — | — | Credential backup chỉ ở công cụ backup (BR-OPS-025) | `Credential backup không được cấp cho api/worker` |
| `SMTP_URL` | URL | Có từ Phase 1 | — | — | `smtp://` tới SMTP sink; host phải thuộc danh sách sink cho phép (BR-OPS-038) | `SMTP_URL phải trỏ tới SMTP sink của môi trường` |
| `NOTIFICATION_SMS_ADAPTER`, `NOTIFICATION_PUSH_ADAPTER` | enum | Không (mặc định `simulated`) | — | — | Chỉ `simulated` trong phạm vi dự án | `Adapter ngoài phạm vi dự án nghiên cứu` |

## 2. Tham số API và job

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `jobId` (path) | UUID | Có | — | — | UUID hợp lệ | `OPS_JOB_NOT_FOUND` (không tiết lộ định dạng) | BE |
| `queue` (query) | string | Không | — | 64 | Thuộc registry queue | `OPS_INVALID_QUERY: queue không tồn tại` | BE |
| `state` (query) | enum[] | Không | — | 6 | Giá trị trạng thái Job | `OPS_INVALID_QUERY: state không hợp lệ` | FE + BE |
| `from`, `to` | ISO 8601 | Không | — | — | `to ≥ from`, khoảng ≤ 7 ngày | `Khoảng thời gian tối đa 7 ngày` | FE + BE |
| `limit` | int | Không | 1 | 100 | Mặc định 20 | `OPS_INVALID_QUERY: limit 1–100` | BE |
| `group` (API-OPS-009) | enum | Có | — | — | `api` \| `database` \| `redis` \| `queues` \| `edge` | `OPS_INVALID_QUERY: group không hợp lệ` | FE + BE |
| `range` (API-OPS-009) | enum | Không (mặc định `1h`) | — | — | `15m` \| `1h` \| `6h` \| `24h`; tham số khác (ví dụ `query`) bị từ chối (BR-OPS-039) | `OPS_INVALID_QUERY: range không hợp lệ` | FE + BE |
| `reason` (retry) | string | Có | 10 | 500 | Trim; không chỉ khoảng trắng | `OPS_RETRY_REASON_INVALID: Lý do 10–500 ký tự` | FE + BE |
| Trạng thái job khi retry | enum | — | — | — | `FAILED` \| `DEAD` | `OPS_JOB_NOT_RETRYABLE` | Business (UPDATE có điều kiện) |
| `payload` (enqueue) | JSON | Có | — | 64 KB | Validate bằng schema của queue (registry); không chứa field PII (`email`, `phone`, `fullName`) | Lỗi lập trình → throw khi enqueue | BE + DB CHECK |
| `queue` (enqueue) | string | Có | — | 64 | `^[a-z]+\.[a-z0-9-]+$`, tiền tố = context sở hữu | Lỗi lập trình | BE + DB CHECK |
| `dedupe_key` | string | Không | 1 | 200 | Unique một phần (queue, dedupe_key) | Trả jobId hiện có, không lỗi | DB |

## 3. Quy tắc pipeline

| Quy tắc | Kiểm tra | Hành động khi vi phạm |
|---|---|---|
| Không secret trong diff | gitleaks | Fail, chặn merge (BR-OPS-002) |
| Migration đã merge không bị sửa | So checksum file trong thư mục migration với `main` | Fail (BR-OPS-006) |
| Không drift schema | Không có chênh lệch giữa schema chuẩn và DB dựng lại từ migration | Fail |
| Thao tác phá hủy có nhãn | Regex `DROP COLUMN`, `DROP TABLE`, `ALTER COLUMN ... TYPE`, `SET NOT NULL` → cần nhãn PR `migration:contract` | Fail (BR-OPS-007) |
| Image deploy không dùng `latest` | Kiểm tra tag là SHA 40 ký tự hoặc digest | Fail (BR-OPS-004) |
| Base image pin digest | Lint Dockerfile (hadolint) | Cảnh báo → fail ở `main` |
| Image không có CVE CRITICAL đã có bản vá | Trivy | Fail ở `main` |
| Alert rule hợp lệ | `promtool check rules` + `promtool test rules` | Fail (BR-OPS-017) |
| Metric không có label cardinality cao | Lint danh sách label cấm (`userId`, `orderId`, `seatId`, `email`) | Fail (BR-OPS-022) |

## 4. Phân tầng

| Tầng | Trách nhiệm |
|---|---|
| Edge (reverse proxy) | Kích thước body, `X-Request-Id`, allowlist IP quản trị, rate limit thô theo IP |
| Frontend | Độ dài lý do, khoảng ngày, khoảng an toàn giới hạn, biến template, disable nút theo trạng thái/permission — chỉ để trải nghiệm |
| Backend | Schema env, DTO query/body, permission, registry queue |
| Business | Guard trạng thái job (`FAILED`/`DEAD`), `manualRetryAllowed`, handler kiểm tra lại trạng thái nghiệp vụ; guard trạng thái delivery/cửa sổ bảo trì/phiên bản template; chồng lấn sales phase; optimistic lock `version` |
| Database | CHECK `state`, `queue`, kích thước payload; unique một phần `dedupe_key`; GRANT theo role; partial unique template `ACTIVE`; exclusion constraint cửa sổ bảo trì; CHECK `min_value ≤ value ≤ max_value`; CHECK thứ tự mốc `recovery_runs` |
| CI | Quy tắc §3 |

## 5. Edge, rate limit và object storage

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| Body REST | bytes | — | — | 1 MB (đề xuất) | Proxy từ chối body lớn hơn; file đi qua presigned URL | 413 (proxy) | Edge |
| `X-Request-Id` (từ client) | UUID | Không | — | 36 | Không phải UUID → proxy sinh mới | — (không lỗi) | Edge |
| `ratelimit.<group>.per_minute` | int | Có | 1 | Theo `max_value` registry | Nhóm route phải có trong registry | `OPS_LIMIT_OUT_OF_RANGE` | BE + DB CHECK |
| `ratelimit.<group>.burst` | int | Có | 1 | `per_minute` | `burst ≤ per_minute` | `OPS_LIMIT_OUT_OF_RANGE` | BE |
| `key` (object) | string | Có | 1 | 512 | `^[a-z]{3}/[a-z_-]+/[0-9a-f-]{36}(\.[a-z0-9]+)?$`; không chứa email/tên người | Lỗi lập trình | BE (port `ObjectStorage`) |
| `ttlSeconds` (presigned) | int | Có | 60 | 900 | BR-OPS-025 | Lỗi lập trình | BE |
| `maxSizeBytes` | int | Có | 1 | `upload.max_file_size_mb` | Lấy từ `system_limits` | Lỗi của module sở hữu | BE |
| `contentType` | string | Có | — | — | Thuộc allowlist module khai báo (ví dụ `image/png`, `image/jpeg`, `application/pdf`) | Lỗi của module sở hữu | BE |

## 6. Cấu hình vận hành (feature flag, bảo trì, giới hạn)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `flagKey` (path) | string | Có | 3 | 100 | `^[a-z]+\.[a-z_]+$`, có trong registry | `OPS_FLAG_NOT_FOUND` | BE |
| `enabled` | boolean | Có | — | — | — | `OPS_INVALID_QUERY` | BE |
| `reason` (flag, limit, bảo trì, gửi lại) | string | Có | 10 | 500 | Trim; không chỉ khoảng trắng | `OPS_REASON_INVALID: Lý do 10–500 ký tự` | FE + BE |
| `version` | int | Có (PATCH) | 1 | — | Khớp giá trị hiện tại | `OPS_VERSION_CONFLICT` | Business |
| `limitKey` (path) | string | Có | 3 | 100 | Có trong registry | `OPS_LIMIT_NOT_FOUND` | BE |
| `value` (limit) | number | Có | `min_value` | `max_value` | Số nguyên với đơn vị đếm (vé, ghế, giây) | `OPS_LIMIT_OUT_OF_RANGE: Giá trị phải trong [min, max]` | FE + BE + DB CHECK |
| `title` (bảo trì) | string | Có | 5 | 120 | — | `OPS_MAINTENANCE_INVALID_WINDOW: Tiêu đề 5–120 ký tự` | FE + BE |
| `message` (bảo trì) | string | Có | 10 | 500 | Hiển thị cho người dùng; không chứa HTML | `OPS_MAINTENANCE_INVALID_WINDOW: Thông điệp 10–500 ký tự` | FE + BE |
| `scope` | enum | Có | — | — | `READ_ONLY` \| `FULL` | `OPS_MAINTENANCE_INVALID_WINDOW` | BE |
| `startsAt`, `endsAt` | ISO 8601 UTC | Có | — | — | `endsAt > startsAt`; thời lượng ≤ 12 giờ (đề xuất); không khẩn cấp: `startsAt ≥ now + 24h`; khẩn cấp: `startsAt = now` | `OPS_MAINTENANCE_INVALID_WINDOW` | FE + BE + DB CHECK |
| Chồng lấn | — | — | — | — | Exclusion constraint với cửa sổ `SCHEDULED`/`ACTIVE`; kiểm tra sales phase qua MOD-02 | `OPS_MAINTENANCE_INVALID_WINDOW` / `OPS_MAINTENANCE_CONFLICTS_SALES` | Business + DB |
| `emergency` | boolean | Không (mặc định `false`) | — | — | `true` chỉ với Super Admin | 403 | BE |

## 7. Notification Center

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `templateCode` (path) | string | Có | 5 | 64 | `^[A-Z]{3}\.[A-Z_]+$`, có trong registry | `OPS_TEMPLATE_NOT_FOUND` | BE |
| `channel` | enum | Có | — | — | `IN_APP` \| `EMAIL` \| `SMS` \| `PUSH` và thuộc kênh khai báo của template | `OPS_INVALID_TEMPLATE` | BE |
| `locale` | string | Không (mặc định `vi`) | 2 | 5 | BCP 47 (`vi`, `en`) | `OPS_INVALID_TEMPLATE` | BE |
| `subject` | string | Có với `EMAIL`, `PUSH` | 1 | 200 | Không có với `IN_APP`, `SMS` | `OPS_INVALID_TEMPLATE: Tiêu đề 1–200 ký tự` | FE + BE |
| `body` | string | Có | 1 | 20.000 (email), 2.000 (in-app/push), 480 (SMS) | Biến `{{name}}` thuộc `allowed_variables`; không có `<script>`; email được sanitize HTML | `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED` / `OPS_INVALID_TEMPLATE` | FE + BE |
| `notificationId`, `deliveryId` (path) | UUID | Có | — | — | UUID hợp lệ; notification phải thuộc người gọi | `OPS_NOTIFICATION_NOT_FOUND` / `OPS_DELIVERY_NOT_FOUND` | BE |
| `type` (query inbox) | enum[] | Không | — | 10 | Thuộc danh mục loại thông báo | `OPS_INVALID_QUERY` | FE + BE |
| `unreadOnly` | boolean | Không | — | — | — | `OPS_INVALID_QUERY` | BE |
| `limit` (inbox) | int | Không | 1 | 50 | Mặc định 20 | `OPS_INVALID_QUERY` | BE |
| `before` (read-all) | ISO 8601 | Không | — | — | ≤ now | `OPS_INVALID_QUERY` | BE |
| `status` (deliveries) | enum[] | Không | — | 6 | Giá trị trạng thái delivery | `OPS_INVALID_QUERY` | FE + BE |
| Số delivery gửi lại một lần | int | — | 1 | 100 | Chọn nhiều trên SCR-OPS-005 | `OPS_INVALID_QUERY: tối đa 100` | FE + BE |
| Trạng thái khi gửi lại | enum | — | — | — | `FAILED` và `manual_resend_count < 3` | `OPS_DELIVERY_NOT_RESENDABLE` / `OPS_RESEND_LIMIT_REACHED` | Business |
| `dedupe_key` | string | Có | 1 | 300 | Unique | Bỏ qua (không lỗi) | DB |
| `link` (notification) | string | Không | 1 | 500 | Đường dẫn tương đối bắt đầu bằng `/`, không chứa scheme (chống open redirect) | Lỗi lập trình | BE + DB CHECK |

## 8. Recovery runs

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `run_type` | enum | Có | — | — | `NIGHTLY_VERIFY` \| `DRILL` \| `REAL_RESTORE` | CLI từ chối | CLI + DB CHECK |
| `scenario` | string | Có | 3 | 64 | Mã kịch bản có trong DR plan | CLI từ chối | CLI |
| Các mốc thời gian | timestamptz | Theo bước | — | — | `detected_at ≤ restore_started_at ≤ restored_at ≤ verified_at ≤ traffic_switched_at` | CLI từ chối, DB CHECK | CLI + DB |
| `confirmed_by` | userId | Có khi ghi `traffic_switched_at` | — | — | Super Admin, khác người chạy CLI | CLI từ chối | CLI + DB CHECK |
| `type`, `status`, `from`, `to` (API-OPS-029) | — | Không | — | — | Giá trị hợp lệ; `to ≥ from` | `OPS_INVALID_QUERY` | BE |
