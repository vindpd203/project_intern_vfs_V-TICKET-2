# Technical Design — MOD-06 SSA

> Trạng thái: **đề xuất**, chưa cài đặt. Mục "Đã chốt" chỉ gồm quyết định có trong mindmap gốc (D-001, D-002, D-006) hoặc ADR Accepted.
> Kiến trúc tổng thể: [architecture-overview.md](../../08-system-design/architecture-overview.md) · Thuật toán: [algorithms.md](algorithms.md).

## 1. Problem

Gợi ý top-K khối ghế cho **một** nhóm trên sơ đồ tới 50.000 ghế (mục tiêu nghiên cứu) trong lúc mở bán (200.000 người truy cập — mục tiêu nghiên cứu), với ràng buộc cứng (số vé, hạng vé, khu vực, ngân sách tổng và mỗi vé, khoảng cách tối đa, accessibility, liền nhau/dạng tách, điều kiện chế độ) và mềm (trung tâm, lối đi, góc nhìn, chế độ lựa chọn), kèm phương án thay thế và bước kiểm tra lại trước khi giữ (đặc tả v2 mục 6.1–6.4), **không** trở thành điểm nghẽn hay nguồn bán trùng.

## 2. Proposed solution

| Thành phần | Mô tả |
|---|---|
| Thư viện `allocation` (TypeScript thuần) | `buildStaticScores`, `findCandidateBlocks`, `scoreBlock`, `countOrphans`, `suggest`. Không I/O, không Date.now (đồng hồ inject), PRNG có seed. Vị trí package: **quyết định mở** (mindmap gợi ý `packages/allocation`; repo hiện có `V-TICKET/Backend`, `V-TICKET/Frontend`) |
| Express `AllocationModule` (application layer) | Controller API-SSA-001..011, guard (quyền, admission, rate limit, suspension), `SnapshotProvider`, `StaticScoreCache`, `PolicyService`, `AllocationHistoryPort` (adapter SSA duy nhất dùng `AllocationLogRepository`), consumer event |
| `SnapshotProvider` | Đọc `performance_seats` qua repository chỉ đọc do MOD-04 cung cấp; cache in-process ≤ 1 giây/performance, single-flight |
| `StaticScoreCache` | Mảng s_dist, s_angle, d_s (mét), v_s, section index, `seat_type` theo (`seat_map_version_id`, `focalPoint`) — LRU, bất biến |
| `ModeRegistry` | Bảng 8 chế độ cố định ([algorithms.md §3.3](algorithms.md#33-chế-độ-lựa-chọn-selection-mode)) + `resolveWeights(mode, flags, policy)`; phiên bản theo `scoringVersion` |
| `AvailabilityChecker` | API-SSA-013: đọc k ghế trực tiếp qua repository chỉ đọc của MOD-04, không qua `SnapshotProvider` |
| `FragmentationImpactAdapter` | Gọi `FragmentationImpactPort` của MOD-17 cho top-K' với timeout; dự phòng `orphanDelta` cục bộ |
| PostgreSQL | Log + policy + suspension (bảng SSA) |

## 3. Alternatives

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| A. Thư viện thuần + snapshot cache (đề xuất) | Không khóa, không ghi tồn kho, dùng lại cho GSO/REC/RCV/TWN, test dễ | Gợi ý có thể lỗi thời → stale rate | Chọn — MOD-04 chịu trách nhiệm cuối cùng |
| B. SSA giữ ghế luôn ("suggest-and-hold") | Không lỗi thời | Trộn trách nhiệm, giữ ghế khách chưa chọn → khóa tồn kho vô ích, vi phạm ADR-009 | Loại (dành cho batch MOD-15 với hold ALLOCATION) |
| C. Tính ở client (FE tải toàn bộ trạng thái ghế) | Giảm CPU server | Lộ logic/giá, tải 50k ghế mỗi khách, không log, không chống bot | Loại; FE chỉ render |
| D. Precompute top-K theo k cho cả performance, cập nhật theo event | Đọc O(1) | Mọi thay đổi ghế làm sai cache; phức tạp, không cá nhân hóa ngân sách/hồ sơ | Chỉ cân nhắc dạng "window index" (algorithms.md §6) sau PoC-04 |
| E. Snapshot từ Redis bitmap | Đọc nhanh, chia sẻ giữa instance | Redis đang chờ PoC-01 (ADR-008); thêm nguồn sự thật phụ | Hoãn; interface `SnapshotProvider` cho phép thay |

## 4. Trade-offs chính

| Đánh đổi | Lựa chọn | Hệ quả |
|---|---|---|
| Độ tươi snapshot vs tải DB | Tuổi ≤ 1 giây | Tối đa 1 truy vấn/giây/performance/instance; stale chấp nhận được, đo qua staleRate |
| Tất định vs herding | Tất định + đa dạng hóa có seed (ε) | Tái lập được, nhưng phân tán top-1 |
| Đầy đủ vs latency | Timeout 200 ms + PARTIAL | Có thể bỏ lỡ khối tốt hơn ở đoạn chưa quét → thứ tự quét theo static score giảm dần của section để kết quả PARTIAL vẫn tốt |
| Ghi log đồng bộ vs throughput | Đồng bộ multi-row INSERT | ~1 round-trip DB/request; chuyển buffer bất đồng bộ nếu PoC-01 cho thấy tranh chấp |

## 5. Architecture & components

```mermaid
flowchart TB
    subgraph FE["Frontend (React)"]
        PG["SCR-SSA-001/002/003/008"]
    end
    subgraph API["Express AllocationModule"]
        C["SuggestionController"]
        G["Guards: Auth, Scope, Admission, RateLimit, Suspension"]
        S["SuggestionService"]
        SP["SnapshotProvider (cache ≤ 1s)"]
        SC["StaticScoreCache (LRU)"]
        PS["PolicyService"]
        LR["AllocationLogRepository"]
        EC["HoldCreatedConsumer"]
        AC["AvailabilityChecker"]
        FA["FragmentationImpactAdapter"]
    end
    subgraph LIB["Thư viện allocation (pure)"]
        L1["findCandidateBlocks"]
        L2["scoreBlock"]
        L3["countOrphans"]
    end
    DB[("PostgreSQL")]
    BKG["MOD-04 read repository"]
    FRG["MOD-17 FragmentationImpactPort"]
    WRM["MOD-05 admission"]
    PG --> C --> G --> S
    G --> WRM
    S --> SP --> BKG --> DB
    S --> SC
    S --> PS --> DB
    S --> LIB
    S --> LR --> DB
    EC --> LR
    C --> AC --> BKG
    S --> FA --> FRG
```

## 6. Transaction & persistence

- SSA không mở transaction trên bảng MOD-04; đọc snapshot READ COMMITTED không khóa.
- Ghi log: T1 (1 request + ≤ 5 results) sau khi tính xong; lỗi ghi → trả kết quả `requestId=null` ([workflows WF-SSA-001](workflows.md#wf-ssa-001--gợi-ý-thành-công-và-giữ-ghế)).
- Policy/suspension: transaction kèm `audit_logs` + `outbox_messages` (Transactional Outbox — ADR-007 Proposed).
- Chi tiết: [data-model.md §6](data-model.md#6-transaction-boundaries).

## 7. Data flow

1. Request → guards → `PolicyService.resolve(eventId)` (event policy hoặc mặc định nền tảng, cache 30 giây, vô hiệu bởi `allocation.policy.updated`).
2. `SnapshotProvider.get(performanceId)` → mảng trạng thái theo thứ tự ghế của seat map version (typed array `Uint8Array` status, `Uint16Array` tier index).
3. `StaticScoreCache.get(versionId, focalPoint)` → `Float32Array` s_dist, s_angle, đoạn hàng.
4. `ModeRegistry.resolve(selectionMode, flags, policy)` → trọng số, ràng buộc cứng của chế độ, `rankingRule`, `splitShapes`.
5. Thư viện `suggest()` → hai heap → chọn pool theo AVOID → `FragmentationImpactAdapter` đối chiếu Δ và khóa hòa (MOD-17) → top-K, nhãn A/B/C, `displayScore`, `reasonCodes`.
6. Map `performance_seat_id` → nhãn hiển thị (section/row/number) từ hình học cache.
7. Ghi log, trả response.
8. Khi khách bấm giữ: `AvailabilityChecker` (T6) → `ALL_AVAILABLE` → FE gọi hold MOD-04; ngược lại sinh phương án `REPLACEMENT`.

## 8. Concurrency

| Vấn đề | Giải pháp |
|---|---|
| Nhiều request cùng performance nạp snapshot | Single-flight: một promise nạp chung/performance/instance |
| Nhiều khách giữ cùng phương án | Không xử lý ở SSA; MOD-04 UPDATE có điều kiện `WHERE status='AVAILABLE'` (ADR-012 Proposed) đảm bảo INV-001 |
| Herding | Đa dạng hóa ε (BR-SSA-025) |
| Cập nhật policy đồng thời | Optimistic lock `version` (409 `SSA_VERSION_CONFLICT`) |
| Tạm dừng trùng | Unique partial index |
| CPU tính toán chặn event loop Node.js | Timeout 200 ms; nếu PoC-04 cho thấy p99 > ngưỡng → chuyển tính toán sang `worker_threads` pool (đề xuất, chưa chốt) |

## 9. Caching

| Cache | Key | TTL / Invalidation | Kích thước ước tính |
|---|---|---|---|
| Snapshot | `performanceId` | ≤ 1 giây; xóa khi `sales_paused/closed/cancelled` | 50.000 ghế × 3 byte ≈ 150 KB/performance |
| Static score + đoạn hàng | (`seatMapVersionId`, `focalPoint`) | Bất biến (INV-008), LRU 50 version | 50.000 × (2 × 4 byte + chỉ mục) ≈ 0,6 MB/version |
| Policy | `eventId` | 30 giây; vô hiệu bởi event | Nhỏ |
| Cờ suspension | `performanceId` | 5 giây | Nhỏ |
| Hồ sơ sở thích | — | 5 phút (HTTP cache) | Nhỏ |

Ước tính kích thước là tính toán lý thuyết, chưa đo.

## 10. Error handling

Ánh xạ lỗi thư viện → HTTP tại controller: `AllocationInputError` → 422/503 theo loại; timeout → PARTIAL (không phải lỗi); exception khác → 500 + request `FAILED` + metric. Problem+json theo [error-handling.md](../../13-engineering/error-handling.md). Bảng mã: [api-specification.md §6](api-specification.md#6-bảng-mã-lỗi-module).

## 11. Security

| Mối đe dọa | Biện pháp |
|---|---|
| Bot dò sơ đồ để "săn" ghế tốt | Đăng nhập bắt buộc, admission token, rate limit 10/phút |
| Vượt hàng chờ qua API gợi ý | Guard admission fail-closed |
| IDOR trên `requestId` | Kiểm tra owner, trả 404 |
| Lộ PII qua log | Chỉ `user_id`; mask/pseudonym (BR-SSA-020); xóa `user_id` khi `identity.user.deleted` |
| Dò trạng thái nội bộ của ghế (vé mời `RESERVED`, ghế phục hồi `RECOVERY_HOLD`) | API-SSA-013 chỉ trả `unavailableSeatIds`, không trả trạng thái (BR-SSA-034) |
| Dò toàn bộ sơ đồ bằng chuỗi phương án thay thế | Độ sâu ≤ 3, tính vào rate limit (BR-SSA-033) |
| Cấu hình độc hại (tắt ràng buộc cứng) | Schema strict (BR-SSA-009), audit |
| DoS bằng request nặng (k lớn, split) | Giới hạn k, timeout, kill switch |

## 12. Performance (mục tiêu đề xuất — chưa đo)

| Chỉ số | Mục tiêu đề xuất | Cách kiểm chứng |
|---|---|---|
| Thời gian tính (thư viện) p95, 50.000 ghế, k ≤ 6 | ≤ 50 ms | [benchmark-plan.md](benchmark-plan.md) |
| Latency API-SSA-001 p95 (gồm cache hit, ghi log) | ≤ 150 ms | k6 |
| Tỉ lệ PARTIAL khi mở bán | < 1% | Chỉ số API-SSA-009 trong mô phỏng MOD-19 |

## 13. Scalability

- Stateless trừ cache in-process → scale ngang bằng thêm instance (mỗi instance tự nạp snapshot; tải DB tăng tuyến tính theo số instance × performance hot — cần đo).
- Khi số instance lớn: thay `SnapshotProvider` bằng Redis bitmap (ADR-008 sau PoC-01) hoặc đẩy cập nhật theo event.
- Đợt mở bán cực lớn: Organizer chuyển sang batch MOD-15 để giảm tranh chấp.

## 14. Observability

| Loại | Tên (đề xuất) |
|---|---|
| Metric | `ssa_suggest_duration_ms` (histogram, label `status`, `k`), `ssa_windows_scanned`, `ssa_snapshot_age_ms`, `ssa_snapshot_reload_total`, `ssa_requests_total{status}`, `ssa_stale_total`, `ssa_suspended{performance}` |
| Log | JSON có `requestId`, `performanceId`, `durationMs`, `status`, không PII |
| Trace | Span `ssa.suggest` → `snapshot.load`, `library.suggest`, `log.insert` |
| Alert | PARTIAL rate > 5%/5 phút; p95 > mục tiêu; snapshot reload lỗi |

## 15. Patterns & SOLID

| Nguyên tắc/Pattern | Áp dụng |
|---|---|
| Strategy | `ScoringCriterion` interface — mỗi tiêu chí một class (Distance, ViewingAngle, …); thêm tiêu chí mới không sửa hàm tổng (OCP) |
| Ports & Adapters | `SnapshotProvider`, `PriceProvider`, `Clock`, `Random` là port → adapter DB/Redis/sim (DIP) |
| Pure function core | Thư viện không phụ thuộc Express/pg → dùng lại trong MOD-19 (schema `sim`) và OR-Tools cross-check |
| SRP | Tách `CandidateGenerator` (khả thi), `Scorer` (điểm), `Ranker` (top-K, đa dạng hóa, tie-break) |
| ISP | REC chỉ phụ thuộc `scoreBlock`; GSO phụ thuộc `findCandidateBlocks` + `countOrphans` |
| Specification | Ràng buộc cứng biểu diễn dạng predicate tổ hợp được, kiểm thử riêng |

## 16. Đã chốt vs đề xuất

| Hạng mục | Trạng thái |
|---|---|
| Modular Monolith; PostgreSQL là nguồn sự thật trạng thái ghế; Canvas 2D | **Đã chốt** (D-001, D-002, D-006) |
| Thư viện allocation TypeScript + Python/OR-Tools đối chiếu | Định hướng mindmap; ADR-009 **Proposed** |
| Snapshot cache ≤ 1 giây in-process, đa dạng hóa ε, timeout 200 ms, ghi log đồng bộ | **Đề xuất** — xác nhận bằng PoC-04 |
| `allocation_policies`, `allocation_suspensions` | **Đề xuất** — đã ghi nhận ở domain-model §7 (mức đề xuất) |
| 8 chế độ lựa chọn, cờ ưu tiên, 3 dạng tách, phương án thay thế, kiểm tra lại (đặc tả v2) | **Đề xuất** — bảng trọng số chế độ cần hiệu chỉnh bằng mô phỏng MOD-19 |

## 17. Quyết định mở

| # | Câu hỏi | Phương án |
|---|---|---|
| OD-1 | Vị trí package thư viện | `packages/allocation` (mindmap) vs thư mục trong `V-TICKET/Backend` |
| OD-2 | Tính toán trên event loop hay `worker_threads` | Chờ số đo PoC-04 |
| OD-3 | Đổi trọng số khi đang mở bán có cần duyệt | Hiện: chỉ lý do + audit |
| OD-4 | Snapshot từ Redis | Chờ PoC-01 / ADR-008 |
| OD-5 | Mô hình góc nhìn 3D (độ cao tầng/ban công) | Phase 3 dùng 2D; cần MOD-03 có cao độ |
| OD-6 | ~~Bổ sung `allocation_policies`, `allocation_suspensions` vào domain-model~~ | Đã ghi nhận ở domain-model §7 |
| OD-7 | Chuyển hẳn `countOrphans` sang MOD-17 FRG (spec-v2-mapping §2 giao hàm đếm ghế lẻ cho FRG) | SSA giữ lớp chuyển tiếp; MOD-15 cần đổi phụ thuộc sang MOD-17 — chờ MOD-15/MOD-17 xác nhận |
| OD-8 | Tên thuộc tính tầm nhìn hạn chế của ghế | **Đã chốt (D3):** thuộc tính `map_seats.view_restriction` (MOD-03; `is_obstructed_view` — Deprecated (ADR-014)); SSA đọc snapshot boolean `performance_seats.view_restricted` (MOD-04) |
