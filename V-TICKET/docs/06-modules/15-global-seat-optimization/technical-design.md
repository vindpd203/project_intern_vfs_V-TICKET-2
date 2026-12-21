# Technical Design — MOD-15 GSO

> Trạng thái: **Đề xuất**. Phân biệt rõ: **[Đã chốt]** = quyết định có trong mindmap gốc (D-001, D-002) hoặc ADR Accepted;
> **[Đề xuất]** = thiết kế của tài liệu này, cần PoC/ADR trước khi chốt.

## 1. Problem

Phân bổ ghế cho nhiều nhóm cùng lúc trong cửa sổ mở bán, chất lượng tốt hơn xếp tuần tự, kết quả trong thời gian chặn trên, không bao giờ vi phạm nguồn sự thật trạng thái ghế, tái lập được để so sánh thuật toán.

Đặc tả v2 (M15) mở rộng phạm vi: phân tích kho ghế/cấu trúc dãy/nhu cầu theo nhóm, cân bằng lấp đầy giữa khu, hồ sơ trọng số, chạy thử trước khi áp dụng, đánh giá kết quả, so sánh chiến lược (DP, bipartite matching, min-cost max-flow, IP, CP, đa mục tiêu, heuristic) và ràng buộc **không di chuyển ghế đã bán/đang giữ hợp lệ** (BR-GSO-033). Module thuộc **Phase 3**.

## 2. Quyết định nền

| Quyết định | Trạng thái | Nguồn |
|---|---|---|
| Modular Monolith, GSO thuộc backend, lõi thuật toán là TypeScript thuần | [Đã chốt] | D-001 → [ADR-001](../../18-decisions/ADR-001-modular-monolith.md) |
| PostgreSQL là nguồn sự thật trạng thái ghế; GSO không ghi `performance_seats` | [Đã chốt] | D-002 → [ADR-002](../../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) |
| Thuật toán là thư viện TypeScript thuần; OR-Tools Python để đối chiếu | [Đã chốt về công nghệ] (mindmap §6); vị trí package là quyết định mở (OD-GSO-2) | Mindmap; [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md) (Proposed) |
| Timeout + fallback greedy | [Đã chốt về nguyên tắc] | Mindmap "Optimization → Thuật toán" |
| Transactional Outbox cho event | [Đề xuất] | [ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md) (Proposed) |
| Hold `ALLOCATION` qua MOD-04 | [Đề xuất] — loại hold đã có trong domain model | [domain-model.md](../../08-system-design/domain-model.md) §3.5 |
| Batch + worker + lease, các bảng `allocation_batch*` | [Đề xuất] — bảng đã ghi trong domain-model | Tài liệu này |
| Hồ sơ trọng số `allocation_objective_profiles`, chiến lược live/offline | [Đề xuất] | Tài liệu này (BR-GSO-036, 039) |
| Thông báo qua Notification Center MOD-14, audit qua `AuditService`, báo cáo qua MOD-11 | [Đã chốt] | [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md) §4 |

## 3. Proposed solution

```mermaid
flowchart TB
    subgraph API["Express: module gso (HTTP + WS)"]
        C1["BatchController / MyAllocationController / DryRunController / AnalysisController / ProfileController"]
        S1["BatchService (state machine, guards)"]
        S2["RequestIntakeService (rank, idempotency)"]
        S3["CommitService"]
        S4["EventConsumers (booking.hold.*, catalog.performance.*, venue.seat_map_version.change_requested, access.draw.completed)"]
        S5["AnalysisService / ProfileService / EvaluationService"]
    end
    subgraph WK["Worker process (job queue MOD-14)"]
        W1["OptimizationJob"]
        W2["CommitJob"]
    end
    subgraph LIB["Allocation library (pure TS)"]
        L1["SSA: findCandidateBlocks, scoreBlock, countOrphans"]
        L2["GSO: greedy, largestFirst, localSearch, dpSegment, matching, mcmf, objective, validator"]
        L3["FRG: computeSegments, detectOrphans"]
    end
    PY["Python runner: OR-Tools ILP, CP-SAT interval, Pareto (dry-run only)"]
    BKG["MOD-04 BookingService (gateway)"]
    DB[("PostgreSQL: allocation_batches, items, runs; lab schema")]
    C1 --> S1
    C1 --> S2
    S1 --> DB
    S2 --> DB
    S1 -->|enqueue| W1
    W1 --> LIB
    W1 --> DB
    W1 -->|enqueue| W2
    W2 --> S3
    S3 --> BKG
    S4 --> DB
    C1 --> S5
    S5 --> DB
    S5 --> BKG
    S5 --> LIB
    W1 -.->|dry-run ILP| PY
```

| Component | Trách nhiệm | Ghi chú SOLID |
|---|---|---|
| `BatchService` | Chuyển trạng thái batch theo [state-machine.md](state-machine.md), guard, audit | SRP: chỉ vòng đời batch |
| `RequestIntakeService` | Nhận yêu cầu, cấp `priority_rank`, idempotency, đóng batch khi đủ size | |
| `OptimizationJob` | Nạp snapshot, gọi thư viện, chọn run, ghi kết quả | Phụ thuộc `AllocationSolver` interface (DIP) |
| `AllocationSolver` (interface) | `solve(instance, config, deadline, rng): SolverRun` | Strategy: `GreedySolver`, `LargestFirstSolver`, `LocalSearchSolver`, `DpSegmentMatchingSolver`, `McmfZoneSolver` (TS) và `CpSatSolver`, `CpIntervalSolver`, `ParetoEpsilonSolver` (adapter gọi Python) — thêm thuật toán không sửa job (OCP). `SolverRegistry` gắn cờ live/offline (BR-GSO-039) |
| `AnalysisService` | Phân tích kho ghế và nhu cầu (FEAT-GSO-014, 015), chỉ đọc qua `BookingGateway` + thư viện MOD-17 | Không ghi DB; rate limit |
| `ProfileService` | CRUD hồ sơ trọng số, sao chép vào `config` batch (FEAT-GSO-017) | Optimistic lock, audit |
| `EvaluationService` | Tính uplift/kết quả thực, ghi `evaluation` khi `FINALIZED` (FEAT-GSO-019) | Hàm thuần trên runs + items |
| `DryRunApplyService` | Áp dụng chạy thử thành batch `DRAFT` (FEAT-GSO-018) | Chỉ chuyển cấu hình |
| `SolutionValidator` | V1–V9 ([validations.md](validations.md) §6) | Thuần, test độc lập |
| `ObjectiveFunction` | Tính F, Δ tăng dần | Tách khỏi solver để mọi solver dùng chung |
| `CommitService` | Gọi `BookingGateway` theo rank, repair | |
| `BookingGateway` | Anti-corruption layer tới MOD-04, map lỗi `BKG_*` | ISP: chỉ các method GSO cần |
| `EventConsumers` | Idempotent theo `event_id` | |

## 4. Data flow

1. Submit → T1 ghi request + item (khóa dòng batch để cấp rank).
2. Close → T2 snapshot read-only (REPEATABLE READ) → `snapshot_payload`, `snapshot_hash` → enqueue `OptimizationJob(batchId)`.
3. Worker: claim bằng `UPDATE allocation_batches SET status='SOLVING', lease_owner=?, lease_expires_at=? WHERE id=? AND status='CLOSED'` (hoặc lease hết hạn) → giải → T3 ghi kết quả + outbox.
4. Commit → `CommitJob` gọi MOD-04 từng nhóm (idempotency key `gso:{batchId}:{itemId}`) → cập nhật item.
5. Event `booking.hold.*` → cập nhật item → khi tất cả cuối → `FINALIZED`.

## 5. Alternatives đã cân nhắc

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Không batch — chỉ SSA từng khách (online FCFS) | Đơn giản, không chờ | Ghế lẻ, tách nhóm; không đạt trụ cột Optimization | Giữ làm baseline (greedy) |
| ILP/CP-SAT online cho mọi batch | Tối ưu chứng minh được | Phụ thuộc runner Python khi bán thật, thời gian khó đoán (R05) | Chỉ offline (OD-GSO-4) |
| Khóa ghế (hold tạm) ngay khi đóng batch rồi mới giải | Không xung đột khi commit | Khóa N ghế trong thời gian giải, chặn bán thủ công, tăng tải ghi | Không chọn; dùng snapshot + repair |
| Giới hạn batch theo khu riêng (inventory tách cho batch) | Không xung đột với bán thủ công | Giảm linh hoạt nguồn cung | Tùy chọn vận hành qua `tier_ids` |
| Simulated annealing/tabu | Thoát cực trị cục bộ | Phức tạp, tham số nhạy | Ứng viên sau PoC-05 |
| Dùng DP/MCMF làm chiến lược live ngay ở Phase 3 | Nhanh hơn ILP, có tính chất tối ưu trên kế hoạch slot | Chưa có số đo; DP bùng nổ trạng thái ở quy mô lớn | Chỉ offline cho tới khi PoC-05 trả lời Q7 (BR-GSO-039) |
| Chạy thử bằng cách tạo hold tạm rồi hủy | Kết quả sát thực tế hơn | Vi phạm "chạy thử không tác động", tạo tranh chấp ghế | Không chọn; chạy thử chỉ đọc snapshot vào `lab` (BR-GSO-037) |
| Cho tối ưu "dọn chỗ" bằng cách đổi ghế khách đã giữ/đã mua | Lấp đầy cao hơn | Vi phạm ràng buộc đặc tả và INV-011 | Không chọn (BR-GSO-033); đổi ghế đã bán chỉ qua MOD-12 với sự đồng ý của khách |
| Duyệt commit `MANUAL_APPROVAL` qua engine phê duyệt MOD-01 | Thống nhất lịch sử phê duyệt | Đặc tả mục V không liệt kê; thêm độ trễ cho đợt bán | Không chọn; giữ duyệt nội bộ của Organizer (BR-GSO-020) — đây là bước **xác nhận vận hành** trong một allocation batch, không phải phê duyệt quản trị (governance) nên không thuộc registry `approval_requests` của MOD-01 (quyết định D10) |
| Chạy solver trong event loop Express | Không cần worker | Chặn request khác trong ≤ 5 s | Không chọn — worker riêng (OD-GSO-3) |

## 6. Concurrency & transaction

| Vấn đề | Giải pháp |
|---|---|
| Cấp rank duy nhất khi 2.000 request/giây | `SELECT … FOR UPDATE` dòng batch + counter trong batch (hoặc sequence riêng/batch); unique `(batch_id, priority_rank)`. Điểm nghẽn ghi trên 1 dòng — đo ở TC-GSO-059; phương án dự phòng: rank = `(submitted_at, item id)` sắp xếp khi đóng |
| Hai worker cùng giải một batch | Claim bằng conditional UPDATE + lease |
| Ghi kết quả khi batch đã bị hủy | T3 dùng `UPDATE … WHERE status='SOLVING' AND lease_owner=?`; 0 dòng → bỏ kết quả |
| Bán trùng ghế khi commit | MOD-04 cập nhật có điều kiện `WHERE status='AVAILABLE'` (INV-001, [ADR-012](../../18-decisions/ADR-012-seat-hold-concurrency-control.md) Proposed) |
| Commit lặp sau crash | Idempotency key mỗi item |
| Tải lên MOD-04 khi commit | Concurrency giới hạn (đề xuất 20 song song), backoff khi `BKG_*` 5xx |

## 7. Caching

| Dữ liệu | Cache | Invalidation |
|---|---|---|
| Seat map version (hàng, tọa độ, lối đi, accessible) | In-memory worker theo `seat_map_version_id` | Không cần — version `PUBLISHED` bất biến (INV-008) |
| Cửa sổ liền theo k cho một snapshot | Trong phạm vi một run | Hết run |
| Ứng viên theo chữ ký nhóm | Trong phạm vi một run | Hết run |
| Trạng thái ghế | **Không cache** ngoài snapshot của batch | — (nguồn sự thật là PostgreSQL) |

## 8. Error handling

| Lỗi | Xử lý |
|---|---|
| Validation API | 4xx problem+json với `code` `GSO_*` |
| Solver lỗi/timeout | Fallback (BR-GSO-017) |
| MOD-04 lỗi tạm thời | Retry backoff 3 lần → item `UNASSIGNED/CONFLICT` |
| Runner Python lỗi (dry-run) | Run `FAILED/SOLVER_UNAVAILABLE` |
| Lỗi không mong đợi trong worker | Job retry theo lease (≤ 3), sau đó `FAILED` + alert |

## 9. Security

- Kiểm tra permission + scope theo [roles-permissions.md](roles-permissions.md); Customer chỉ truy cập item Own (404 nếu khác).
- Không có endpoint gán ghế thủ công hay sửa kết quả (BR-GSO-026).
- PII: Organizer/Operator/Admin thấy tên che; Analyst thấy hash; dry-run từ batch thật ẩn danh hóa trước khi sao chép vào `lab`.
- Rate limit submit (đề xuất 5/phút/user) + admission token (BR-GSO-032) chống bot chiếm lô.
- Audit: tạo/cấu hình/mở/đóng/duyệt/hủy/ép fallback/giới hạn solver/accept/decline/tạo-sửa hồ sơ trọng số/áp dụng chạy thử — ghi `audit_logs` (shared kernel, append-only INV-013) qua `AuditService`; tra cứu/xuất ở MOD-20.
- Phân tích kho ghế chỉ trả số tổng hợp (BR-GSO-035); chạy thử ẩn danh nhu cầu từ item thật trước khi ghi vào `lab`.
- DB role của worker dry-run chỉ ghi schema `lab` (INV-012).

## 10. Performance, scalability, observability

| Chủ đề | Thiết kế |
|---|---|
| Performance | Deadline T, phân pha có đo thời gian; chi tiết [complexity-analysis.md](complexity-analysis.md) |
| Scalability | Mỗi batch độc lập → mở rộng theo số worker; giới hạn kích thước batch bằng `allocation_solver_limits` |
| Metrics (đề xuất tên) | `gso_batch_latency_ms{phase}`, `gso_batch_fallback_total`, `gso_batch_failed_total`, `gso_commit_conflict_total`, `gso_items_total{status}`, `gso_occupancy_rate`, `gso_orphan_rate`, `gso_priority_inversions`, `gso_customers_served_uplift`, `gso_balance_score`, `gso_dry_run_total{source_kind,algorithm}`, `gso_analysis_requests_total` |
| Logs | Structured log theo `batchId`, `runId`, `seed`, `snapshotHash` |
| Alerts | SOLVING quá T + 10 s; conflict rate > 20% trong một batch; FAILED bất kỳ |
| Tracing | Span: close → solve (candidate/greedy/ls/validate) → commit |

## 11. Design patterns

| Pattern | Áp dụng |
|---|---|
| Strategy | `AllocationSolver` cho 8 thuật toán (algorithms.md §12) |
| Pipeline / Template Method | Candidate → Greedy → LS → Validate → Select |
| State | Vòng đời batch/item với bảng chuyển trạng thái |
| Transactional Outbox | Publish `allocation.batch.*` |
| Idempotent Consumer / Idempotency Key | Event consumer, commit, submit, accept |
| Anti-corruption Layer | `BookingGateway` |
| Lease / Competing Consumers | Worker claim job |

## 12. Testing approach

Unit + property-based cho thư viện (validator, objective, greedy, LS); integration với Testcontainers cho commit/hold; concurrency (k6) cho submit và commit song song với bán thủ công; E2E Playwright cho SCR-GSO-001/002; benchmark theo [benchmark-plan.md](benchmark-plan.md). Danh sách: [test-cases.md](test-cases.md).
