# Technical Design — MOD-13 Simulation & Performance Laboratory (LAB)

> **Đã chốt (từ mindmap):** công cụ k6, Testcontainers, Jest, Playwright; Docker Compose + GitHub Actions; "Benchmark quy đổi quy mô, ghi rõ cấu hình máy";
> dữ liệu mô phỏng/kiểm thử tách khỏi vận hành. Mọi phần còn lại là **đề xuất**. Phương pháp chung: [performance-testing.md](../../14-testing/performance-testing.md),
> [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md).

## 1. Problem

Cần biến các mục tiêu quy mô (50.000 ghế, 200.000 truy cập khi mở bán, 50.000 đồng thời, 10.000 người cùng một ghế, 10.000 hoàn tiền — **đều là mục tiêu, chưa đạt**) thành các phép đo lặp lại được, đặc biệt khi hạ tầng của dự án có thể chỉ là một máy (R07), và không bao giờ có nguy cơ bắn tải vào production.

## 2. Proposed solution — Control plane + Runner

| Thành phần | Vai trò | Nơi chạy |
|---|---|---|
| LAB control plane (module TypeScript `lab`) | Scenario/dataset/run registry, approval, khóa môi trường, ingest, verdict, so sánh, báo cáo, UI Operations Center `/ops/lab` (Lab Settings ở Admin Portal `/admin/lab/settings`); approval qua engine MOD-01 | Instance V-TICKET trong môi trường test (`perf-lab`/`staging`); **không đăng ký** khi `APP_ENV=production` |
| `lab-runner` (CLI Node) | Poll run sẵn sàng theo `environmentId`, kiểm tra đích, chạy k6 / benchmark script / fault injector, gửi chunk, chạy truy vấn invariant, teardown | Máy tạo tải (khuyến nghị tách khỏi SUT); job GitHub Actions |
| k6 | Sinh tải HTTP/WebSocket, thresholds | Trong runner |
| Fault injector | Thực thi fault catalog qua Docker API/Testcontainers (`docker kill`, `docker pause`, restart, ngắt network); v2: điều khiển thử nghiệm của cổng thanh toán mô phỏng (MOD-08), cờ tạm dừng relay/job (MOD-14), driver fault nghiệp vụ gọi API thật bằng tài khoản tổng hợp | Trong runner, chỉ trên môi trường được allowlist |
| Correctness sampler (v2) | Chạy bộ truy vấn chỉ-đọc của BKG/TKT/PAY mỗi `correctnessSampleSeconds` và lần cuối sau TTL + grace | Trong runner, kết nối DB chỉ-đọc của môi trường test |
| Dataset generator | Seed script tất định, gọi service/bulk insert vào DB môi trường test | Job của control plane hoặc runner |
| Allowlist môi trường | File cấu hình triển khai (`lab.environments`: id, kind `EPHEMERAL`/`SHARED`, baseUrl, healthUrl, dockerContext) | Do MOD-14 quản lý trong repo/secret |

```mermaid
flowchart LR
    subgraph TEST["Môi trường test (perf-lab / staging / test)"]
        CP["LAB control plane (module lab)"]
        DB[("PostgreSQL: schema lab + dữ liệu tổng hợp")]
        SUT["V-TICKET SUT: API, worker, WS"]
        MET["Metrics SUT (MOD-14)"]
        CP --> DB
        SUT --> DB
    end
    RN["lab-runner + k6 + fault injector (máy tạo tải)"]
    RN -->|"poll / runner-events (token lab-runner)"| CP
    RN -->|"tải HTTP/WS"| SUT
    RN -->|"đọc metric"| MET
    RN -->|"SQL kiểm tra invariant (chỉ-đọc)"| DB
    GA["GitHub Actions"] -->|"chạy runner + Testcontainers"| RN
    PROD["Production"] -.-|"không có LAB, không trong allowlist"| RN
```

## 3. Alternatives & trade-offs

| Quyết định | Đề xuất | Khác | Lý do |
|---|---|---|---|
| Kiến trúc | Control plane trong monolith (module tắt ở production) + runner ngoài | Công cụ ngoài hoàn toàn (Grafana k6 Cloud, dashboard riêng) | Theo mindmap LAB là một module; giữ dữ liệu kết quả có cấu trúc cho so sánh/baseline; không phụ thuộc dịch vụ trả phí |
| Mô hình giao việc | Runner **pull** | Control plane **push** (SSH/exec vào máy tải) | Control plane không cần quyền vào hạ tầng; runner tự kiểm tra đích |
| Lưu metric | Tóm tắt vào `lab.benchmark_results`, chuỗi thô là artifact (file) | Lưu toàn bộ time-series vào PostgreSQL | Tránh phình DB; truy vấn so sánh chỉ cần tóm tắt |
| Pause run | Không hỗ trợ (Phase 5) | Dùng k6 REST API pause | Tạm dừng làm sai số đo (cache, connection), không có giá trị đo |
| Concurrency barrier | k6 `shared-iterations` + đồng bộ thời điểm bắt đầu (`startTime` chung) | Script Node riêng | Dùng công cụ đã chốt |
| Fault injection | Docker API qua Testcontainers/Compose | Toxiproxy, Chaos Mesh | Ít thành phần; Toxiproxy là lựa chọn mở cho `NETWORK_LATENCY` |

## 4. Data flow

1. Operator tạo run → control plane kiểm tra allowlist, dataset, approval → `CREATED`.
2. Runner poll → control plane cấp run + lấy khóa môi trường (transaction) → `RUNNING`.
3. Runner: health check đích (`environment ≠ production`), xác minh `scriptSha256`, warm-up, chạy, gửi `METRICS_CHUNK`/`HEARTBEAT` mỗi 10 s, nhận `abortRequested` trong response.
4. Kết thúc: truy vấn invariant, recovery checks, teardown, gửi `FINISHED` với metadata máy (thu tự động: `os.cpus()`, `os.totalmem()`, `/proc`, `docker info`, phiên bản runtime).
5. Control plane: lưu kết quả (idempotent), tính verdict, so baseline, publish `lab.run.completed`.

## 5. Phương pháp đo

| Chủ đề | Quy định |
|---|---|
| Phân vị | p50/p95/p99 từ k6 (`http_req_duration` theo tag `name`), chỉ sau warm-up (BR-LAB-009) |
| Lặp lại | Load/concurrency: ≥ 3 lần mỗi cấu hình; benchmark thuật toán: ≥ 5 lần; báo cáo trung vị và khoảng min–max |
| Open vs closed model | Spike/load mở bán dùng **arrival-rate** (open model) để không che giấu độ trễ khi hệ thống chậm (coordinated omission); closed model (VU) chỉ dùng cho kịch bản phiên người dùng |
| Tính đúng | Truy vấn invariant chạy sau khi tải dừng và sau TTL + grace (để hold hết hạn được thu hồi) |
| Tài nguyên | Lấy mẫu CPU/RAM SUT, DB (connections, lock wait), generator mỗi 10–60 s |
| Bão hòa generator | BR-LAB-018 |
| Cách ly nhiễu | Khóa môi trường (BR-LAB-008); ghi `colocated` (BR-LAB-005) |

## 6. Quy đổi quy mô (R07)

| Quy tắc | Nội dung |
|---|---|
| Ưu tiên đo thực | Luôn báo cáo số đo ở quy mô đã chạy, kèm cấu hình máy |
| Khi quy đổi | Chỉ khi có ≥ 3 điểm đo ở các quy mô khác nhau; ghi phương pháp (ví dụ hồi quy tuyến tính/log theo quy mô), giả định (tài nguyên tăng tuyến tính, không có điểm nghẽn mới), và sai số |
| Không được | Nhân tuyến tính một điểm đo; trình bày số quy đổi như số đo; kết luận "đạt mục tiêu" từ số quy đổi (verdict mục tiêu `NOT_VERIFIED`) |
| Lưu trữ | Kết quả quy đổi: `benchmark_results.measured=false`, `test_runs.scaling` |

## 7. Mẫu báo cáo (Markdown)

```text
# LAB Report — <scenario code> v<version> — run <runId>
1. Tóm tắt: verdict, mục tiêu kiểm chứng, giới hạn
2. Metadata tái lập: commit (dirty?), scenario version + script hash, dataset id + seed + checksum,
   môi trường, máy SUT / generator / DB, runtime versions, colocated, thời gian
3. Mục tiêu – Đo được – Quy đổi (bảng 3 cột)
4. Ngưỡng và kết quả từng ngưỡng
5. Tính đúng: invariant checks, recovery checks
6. Biểu đồ (link artifact)
7. So sánh baseline / hồi quy
8. Giới hạn và rủi ro diễn giải (R07, bão hòa, warm-up)
```

## 8. Concurrency, transaction, error handling

| Vấn đề | Giải pháp |
|---|---|
| Hai runner nhận cùng run | UPDATE có điều kiện `status='CREATED'` + `runner_id`; chỉ một thành công |
| Hai run cùng môi trường | Partial unique index (`environment_id`) WHERE `RUNNING` (data-model §4) |
| Chunk trùng | `last_chunk_seq`; results UNIQUE + ON CONFLICT DO NOTHING |
| Runner chết | Job giám sát heartbeat 60 s → `FAILED`; runner quay lại bị 409 |
| Lỗi tính verdict | Run vẫn `COMPLETED` với verdict `INCONCLUSIVE` và lý do; không bao giờ mặc định `PASS` |

## 9. Security

| Rủi ro | Biện pháp |
|---|---|
| Bắn tải vào production | 3 lớp: module tắt ở production; allowlist trong file triển khai; runner kiểm tra health/DNS đích (BR-LAB-001) |
| Token runner bị lộ | Client-credentials ngắn hạn, scope một `environmentId`, chỉ API-LAB-015 |
| Script độc hại | `scriptRef` chỉ trỏ vào repo, đối chiếu hash; script qua code review |
| Fault injector có quyền Docker | Chỉ cấu hình `dockerContext` cho môi trường `EPHEMERAL`/`perf-lab`; không có context production |
| PII | Dữ liệu tổng hợp, domain `@lab.invalid` |

## 10. Observability, scalability, patterns

| Chủ đề | Nội dung |
|---|---|
| Observability | Metrics: `lab_runs_active`, `lab_runner_heartbeat_age_seconds`, `lab_ingest_chunks_total`, `lab_verdict_total{verdict}`; log có `runId`, `environmentId` |
| Scalability | Runner nhiều máy cho tải lớn (k6 phân tán) là Phase 5 bước 2; benchmark thuật toán chạy song song nhiều runner vì không chiếm khóa môi trường |
| Patterns | Strategy (`VerdictPolicy` theo loại test, `ScalingMethod`), Command (lệnh runner), Template Method (vòng đời run của runner: check → warm-up → run → verify → teardown → report), Ports & Adapters (`MetricsSourcePort`, `FaultInjectorPort`) |
| SOLID | SRP: control plane không chạy tải; runner không tính verdict cuối. OCP: thêm loại test = thêm `VerdictPolicy` + profile. DIP: verdict engine phụ thuộc interface metric, test được bằng dữ liệu giả (TC-LAB-013, 032, 033) |

## 11. Quyết định mở

| # | Câu hỏi | Ghi chú |
|---|---|---|
| 1 | Vị trí thư mục script k6/benchmark và `lab-runner` trong repo (repo hiện chỉ có `V-TICKET/Backend`, `V-TICKET/Frontend`) | Cùng nhóm quyết định với `packages/allocation` |
| 2 | ~~Bổ sung `lab.datasets` vào domain model §2~~ | **Đã đóng 20/12/2026**: domain model §2 đã liệt kê |
| 3 | ~~Bổ sung chuyển `CREATED → CANCELLED` vào domain model §3.13~~ | **Đã đóng 20/12/2026**: domain model đã bổ sung; [state-machine.md](state-machine.md) dùng `cancel_reason` |
| 4 | Runner cố định cho CI (máy chia sẻ của GitHub Actions biến động cao) | Đến khi có: hồi quy CI chỉ là cảnh báo |
| 5 | Có môi trường `perf-lab` riêng hay dùng chung `staging` | Ảnh hưởng BR-LAB-013 và lịch chạy |
| 6 | Ngưỡng hiệu năng cụ thể (p95 hold, p95 checkout…) | Chốt sau baseline PoC-01; không đặt số khi chưa đo |
| 7 | Hình thức điều khiển thử nghiệm của cổng thanh toán mô phỏng (endpoint chỉ đăng ký khi `APP_ENV ≠ production` hay cấu hình qua biến môi trường của provider) | Thuộc MOD-08/ADR-013; LAB chỉ cần: đặt độ trễ, tỷ lệ thất bại, số bản webhook, đảo thứ tự theo `runId` |
| 8 | Cơ chế tạm dừng outbox relay/job worker cho `QUEUE_BACKLOG` (feature flag của MOD-14 hay `docker pause` container worker) | `docker pause` đủ cho môi trường Compose; cờ ứng dụng cho phép tách relay khỏi job khác |
| 9 | Vị trí và quy trình review bộ truy vấn tính đúng (module sở hữu cung cấp SQL chỉ-đọc) | Cần thống nhất với BKG, TKT, PAY; tránh LAB tự viết truy vấn trên bảng module khác |
| 10 | Tên môi trường | **Đã chốt (D11):** dùng tên MOD-14 `local`, `test` (CI), `staging`, `perf-lab`, `demo`; tên cũ của LAB `ci` → `test`, `perf` → `perf-lab` |

## 12. Bổ sung theo đặc tả v2

### 12.1. Ranh giới LAB – TWN cho "User Simulation"

| Câu hỏi | LAB (MOD-13) | TWN (MOD-19) |
|---|---|---|
| "Mô phỏng người mua cá nhân/nhóm/bỏ giỏ/thanh toán thất bại" | Người dùng ảo k6 gọi **API thật** của instance test; đo độ trễ, lỗi, tính đúng | Agent trong mô hình sự kiện rời rạc; đo doanh thu, lấp đầy, thời gian chờ |
| Dữ liệu | Schema `lab` + dữ liệu tổng hợp trong DB môi trường test (INV-012) | Schema `sim` |
| Quan hệ | LAB benchmark tính tất định của engine TWN (PoC-07); không dùng kết quả TWN làm số đo hiệu năng | TWN có thể dùng tỷ lệ persona làm tham số đầu vào nhưng không gọi LAB |

### 12.2. Persona engine (FEAT-LAB-013)

- Mỗi persona là một `scenario` k6 riêng (executor `ramping-arrival-rate` cho tải mở bán, `ramping-vus` cho phiên dài), cùng chia arrival rate theo `pct`.
- Lịch gán persona sinh bởi PRNG có seed (`test_runs.seed`) trước khi chạy và ghi vào artifact để tái lập (BR-LAB-021).
- `CART_ABANDONER`: `RELEASE` gọi API nhả ghế của BKG; `TIMEOUT` không làm gì → kiểm tra hold hết hạn đúng TTL 5 phút + grace.
- `PAYMENT_FAILER`: runner đăng ký với điều khiển cổng mô phỏng (theo `runId`) một tập phương thức thanh toán thử nghiệm luôn trả `FAILED`; persona dùng phương thức đó (BR-LAB-022).
- Metric theo persona gắn tag k6 `persona` → `benchmark_results.subject = persona:<NAME>`.

### 12.3. Điều phối Scalability (FEAT-LAB-014)

| Bước | `LOAD` | `SUT_REPLICAS` |
|---|---|---|
| Chuẩn bị điểm | Đặt arrival rate = điểm × tải cơ sở | `docker compose up --scale api=<n> --scale worker=<n>`; chờ health (≤ 120 s) |
| Đo | Warm-up (BR-LAB-009) → giữ `holdSecondsPerPoint` | Như trên, tải tỷ lệ với số replica |
| Tính | E(n) = (Throughput(n) / Throughput(n₁)) / (n / n₁) chỉ trên điểm `MEASURED` | Như trên + tài nguyên bão hòa đầu tiên (CPU API, CPU DB, connections DB, lock wait) |
| Kết thúc | — | Teardown trả số replica về cấu hình ban đầu (BR-LAB-023) |

Không ngoại suy ngoài điểm lớn nhất trên SCR-LAB-011; quy đổi (nếu có) theo §6 và chỉ khi ≥ 3 điểm `MEASURED`.

### 12.4. Correctness sampler (FEAT-LAB-016)

| Bộ đếm | Ý nghĩa (truy vấn do module sở hữu cung cấp) | Invariant | Module cung cấp |
|---|---|---|---|
| `double_sold_seats` | Ghế có > 1 hold hiệu lực, hoặc có hold hiệu lực trong khi đã thuộc đơn `PAID` | INV-001 | BKG |
| `duplicate_tickets` | Ghế `SOLD` có ≠ 1 vé hợp lệ (`ISSUED`/`LOCKED`/`CHECKED_IN`) — chỉ tính ở `FINAL` vì INV-002 là eventual consistency | INV-002 | TKT |
| `duplicate_payments` | Đơn có > 1 payment `SUCCEEDED` | INV-004 | PAY |
| `duplicate_refunds` | Đơn có tổng hoàn > tổng trả, hoặc > 1 refund `SUCCEEDED` cho cùng yêu cầu | INV-005 | PAY |
| `duplicate_ledger_entries` | > 1 bút toán cho cùng payment/refund/webhook | Idempotency của PAY | PAY |
| `duplicate_checkins` | Vé có > 1 check-in `ACCEPTED` cho một suất (không bật re-entry) | INV-006 | TKT |

- Kết nối DB chỉ-đọc riêng, `statement_timeout` = 50% chu kỳ lấy mẫu; vượt → `null` cho bộ đếm đó (không ghi 0).
- Lấy mẫu `LIVE` chỉ dùng để phát hiện sớm; verdict dựa trên `FINAL` sau TTL + grace và khi outbox đã giao hết (để INV-002 eventual consistency hội tụ).
- Bằng chứng: tối đa 100 ID mỗi bộ đếm trong `verdict_details.correctness.evidence`; toàn bộ danh sách (nếu lớn hơn) là artifact theo retention BR-LAB-015.

### 12.5. Fault injection mở rộng (FEAT-LAB-008, FEAT-LAB-015)

| Fault | Port | Adapter đề xuất |
|---|---|---|
| `API_RESTART` | `FaultInjectorPort` | Docker API (`restart` với `GRACEFUL`, `kill` + `start` với `KILL`) |
| `PAYMENT_GATEWAY_SLOW`, `WEBHOOK_DUPLICATE` | `ProviderControlPort` | Điều khiển thử nghiệm của cổng mô phỏng MOD-08 (quyết định mở #7) |
| `QUEUE_BACKLOG` | `FaultInjectorPort` | `docker pause` worker/relay hoặc cờ MOD-14 (quyết định mở #8) |
| `EVENT_CANCEL_BULK_REFUND` | `BusinessFaultPort` | Client HTTP đăng nhập bằng `syntheticActors` của dataset, gọi API thật (BR-LAB-024) |

Mọi adapter từ chối chạy nếu health đích báo `environment=production` (BR-LAB-001) — kiểm tra lặp lại ngay trước khi tiêm từng fault.
