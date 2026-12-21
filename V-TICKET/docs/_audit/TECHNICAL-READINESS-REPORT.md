# TECHNICAL-READINESS-REPORT · V-TICKET · Phase 3 · 21/12/2026

[Remediation](FINAL-READINESS-REPORT.md) · [Theo dõi](REMEDIATION-TRACKER.md) · [Quyết định mở](OPEN-DECISIONS.md) · [ADR](../18-decisions/README.md)

File này gộp tám báo cáo của Phase 3 để không sinh thêm tài liệu trùng nội dung:

- TECHNICAL-BASELINE
- ARCHITECTURE-VALIDATION
- TECHNICAL-DECISIONS
- TECHNICAL-RISK-REGISTER
- CONCURRENCY-VALIDATION
- SEAT-OPTIMIZATION-VALIDATION
- PERFORMANCE-CAPACITY-PLANNING
- TECHNICAL-READINESS-REPORT

Phần thiết kế chi tiết nằm trong tài liệu gốc; báo cáo chỉ tóm tắt và dẫn link.

**Cách làm.** Có sáu reviewer theo chuyên môn, mỗi người chỉ sửa một nhóm file riêng. Sau đó một reviewer độc lập chỉ đọc kiểm tra theo kiểu ATAM, và các mâu thuẫn họ tìm thấy được sửa lại.

**Skill Superpowers đã đọc:** `verification-before-completion` và `receiving-code-review`. Skill `brainstorming` đòi hỏi người dùng duyệt từng thiết kế, nên không áp dụng nguyên trạng. Các quyết định mới vì thế đều để trạng thái Proposed để người dùng duyệt.

## 1. Kết luận

**CONDITIONAL GO TO PHASE 4.**

- Điểm thiết kế là 59 trước và 78,5 sau, trên thang 100. Mức này thuộc nhóm 65–79 ("cần cải thiện kỹ thuật").
- Phần điểm còn thiếu chủ yếu là bằng chứng đo thật: PoC-01 (khóa ghế), PoC-03 (render 50.000 ghế), PoC-04 (thuật toán) và EXPLAIN truy vấn. Phase 3 không thể tạo ra các bằng chứng này vì không được chạy hệ thống.
- Phase 4 được lập kế hoạch với điều kiện đặt các mục ở §8 lên đầu backlog.

## 2. Baseline kỹ thuật

| Thành phần | Thiết kế hiện tại | Bằng chứng | Trạng thái | Rủi ro | Việc cần làm |
|---|---|---|---|---|---|
| Kiến trúc triển khai | Một process Express + PostgreSQL + nginx frontend | `V-TICKET/docker-compose.yml` | IMPLEMENTED | Thấp | Giữ nguyên ([ADR-022](../18-decisions/ADR-022-single-host-deployment-migrations.md)) |
| Kiến trúc code | Modular Monolith, mỗi module chia 4 lớp | `Backend/src/modules/identity`, ADR-001/016 | IMPLEMENTED (chỉ MOD-01) | Trung bình (quá nhiều lớp so với nhu cầu) | Nới quy tắc port ([ADR-016](../18-decisions/ADR-016-clean-architecture-per-module.md)) |
| Database | PostgreSQL, nguồn sự thật của ghế | ADR-002 | APPROVED | Thấp | — |
| Schema | `schema.sql` áp lại mỗi lần khởi động | `shared/infrastructure/database/postgres.ts` | IMPLEMENTED | Trung bình | Migration runner (ADR-022) |
| API | REST `/api/v1`, problem+json | 15 route Identity khớp `openapi.json` | IMPLEMENTED (một phần) | Thấp | — |
| Xác thực | JWT ES256, refresh xoay vòng | ADR-011, code | IMPLEMENTED; thiếu `iss`/`aud` | Trung bình | VT-AUDIT-046 |
| Phân quyền | Mới có `requireUser`, chưa kiểm scope | `middleware.ts` | CONFLICTING (tài liệu cũ ghi NestJS) → DOCUMENTED | **Cao** | [ADR-020](../18-decisions/ADR-020-express-authorization-cross-cutting.md) trước MOD-02 |
| Giữ ghế và đồng thời | Khóa có thứ tự, clock DB, ràng buộc DB làm lớp cuối | ADR-012, [concurrency-strategy](../08-system-design/concurrency-strategy.md) | PROPOSED | Cao cho tới khi chạy PoC-01 | PoC-01 |
| Thanh toán | Provider mô phỏng, HMAC, outbox | ADR-013/017 | PROPOSED | Trung bình | PoC-02 |
| Job nền | Chạy trong process API | [ADR-018](../18-decisions/ADR-018-in-process-jobs-outbox-relay.md) | PROPOSED | Trung bình | — |
| Realtime | WebSocket, snapshot + delta | [ADR-019](../18-decisions/ADR-019-realtime-websocket-snapshot-delta.md) | PROPOSED | Cao (WS-10) | Chốt WS-10/11 |
| Frontend | Template Vite | `Frontend/src/App.tsx` | IMPLEMENTED (khung) | Trung bình | [frontend-architecture](../12-ui-ux/frontend-architecture.md) |
| Sơ đồ ghế | Canvas 2D | ADR-006 | APPROVED, PoC-03 chưa đo | Trung bình | PoC-03 |
| Thuật toán | B1′: quét cửa sổ + DualHeap, scoring v3 bản nháp | ADR-009, [seat-selection §11–13](../11-algorithms/seat-selection.md) | PROPOSED | Trung bình | PoC-04, OD-REM-09 |
| Redis, broker | Không dùng | ADR-008 | PROPOSED (chờ PoC-01) | Thấp | — |
| CI/CD | build, test, smoke, publish | `.github/workflows/ci.yml` | IMPLEMENTED; publish frontend lỗi; chưa có scan | Trung bình | VT-AUDIT-043/044 |
| Quan sát | `console.log`, chưa có request id hay metric | code | IMPLEMENTED (tối thiểu) | Trung bình | [monitoring §9](../16-devops/monitoring.md) |

Kết quả Phase 1–2 tồn đọng ảnh hưởng thiết kế:

- Ba P0 đã ở trạng thái RESOLVED trên tài liệu, chưa VERIFIED.
- Ba issue BLOCKED vì cần sửa code: 043, 044, 046.
- Bốn quyết định PO còn mở: OD-REM-01, 04–09.
- DM-OPEN-01 còn mở.

## 3. Đánh giá kiến trúc

Chi tiết ở [architecture-overview §2a–2b](../08-system-design/architecture-overview.md).

**Giữ:**

- Modular Monolith một process, một PostgreSQL.
- Transaction cục bộ để bảo vệ invariant.
- Outbox trong cùng DB.
- Canvas 2D.
- Thư viện allocation thuần.

**Không cần ở MVP** (mỗi mục có điều kiện kích hoạt riêng):

- microservices;
- message broker;
- Redis;
- CQRS;
- event sourcing;
- distributed transaction;
- Kubernetes;
- worker riêng;
- proxy riêng.

**Đơn giản hóa:**

- repository port chỉ bắt buộc ở BKG và PAY;
- bộ công cụ quan sát rút về mức tối thiểu cho tới sau PoC-01;
- Phase 1 rút về lát cắt ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT + lõi SSA. Hiện Phase 1 có 114 FEAT, quá sức một người. **Đã duyệt 21/12/2026** ([mvp-scope §3.2](../17-planning/mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)).

**Nâng cấp:**

- middleware phân quyền theo scope;
- request id;
- retry và timeout cho transaction;
- readiness và tắt êm;
- migration runner.

Kiểm tra đồ thị phụ thuộc: 42 cạnh đồng bộ, không có chu trình ([module-dependencies §8](../06-modules/module-dependencies.md)). Đã gỡ một chu trình BKG ↔ PAY trong thiết kế checkout ([design-patterns §7](../13-engineering/design-patterns.md)).

## 4. Quyết định kiến trúc

| ADR | Quyết định | Phương án thay thế | Trạng thái | Lý do | Đánh đổi |
|---|---|---|---|---|---|
| 001 | Modular Monolith | Monolith thường, microservices | Accepted. Phase 3 thêm ghi chú NestJS → Express | Invariant cần transaction cục bộ | Phải tự giữ ranh giới module |
| 002 | PostgreSQL là nguồn sự thật của ghế | Redis | Accepted | Ràng buộc và transaction | Thông lượng chờ PoC-01 |
| 006 | Canvas 2D | DOM, SVG, WebGL | Accepted, chờ PoC-03 | 50.000 ghế | Phải làm thêm chế độ danh sách cho accessibility |
| 009 | Thư viện thuần; MVP dùng B1′ | Prefix sum, ILP | Proposed | Đơn giản, tái lập được | Hằng số chưa tối ưu |
| 012 | Khóa có thứ tự, phương án O1b `SKIP LOCKED`, phương án so sánh A′ | SERIALIZABLE, queue | Proposed | Đúng, ít deadlock | Có thể từ chối nhầm, cần đo |
| 013 | Provider mô phỏng; đề xuất ký `timestamp.rawBody` | Provider thật | Proposed | Phạm vi nghiên cứu | Chưa kiểm với provider thật |
| 016 | 4 lớp; port chỉ khi cần (đề xuất điều chỉnh) | Giữ quy tắc chặt, lớp thuần | Proposed | Giảm chi phí | Ranh giới cần lint |
| [017](../18-decisions/ADR-017-payment-attempt-hold-lifecycle.md) | Hold giữ `PAYMENT_PENDING` qua mọi attempt | Trả hold sau mỗi attempt | Proposed | Một nguồn quyết định | Khách phải hủy payment muốn đổi ghế |
| [018](../18-decisions/ADR-018-in-process-jobs-outbox-relay.md) | Job chạy trong process API | Worker riêng, pg-boss, BullMQ | Proposed | Không thêm hạ tầng | Có thể ảnh hưởng p95 API |
| [019](../18-decisions/ADR-019-realtime-websocket-snapshot-delta.md) | WebSocket thuần, seq/epoch | Polling, SSE, Socket.IO | Proposed | Dùng lại thiết kế seq | Tự viết logic reconnect |
| [020](../18-decisions/ADR-020-express-authorization-cross-cutting.md) | Deny-by-default kiểm bằng test, `requirePermission` | Review tay, CASL | Proposed | Quên kiểm quyền thành lỗi test | Phải giữ OpenAPI đồng bộ |
| [021](../18-decisions/ADR-021-ticket-qr-verification.md) | QR là token mờ, xác thực online | Ed25519 offline | Proposed | Thu hồi tức thì | Cần mạng tại cổng |
| [022](../18-decisions/ADR-022-single-host-deployment-migrations.md) | Một host, migration chạy một lần, readiness | Kubernetes | Proposed | Đủ cho demo | Không có HA |

## 5. Đồng thời và nhất quán

Nguồn chi tiết: [concurrency-strategy §2–6](../08-system-design/concurrency-strategy.md), [transaction-strategy](../09-database/transaction-strategy.md), [constraints §5–6](../09-database/constraints.md), [concurrency-testing C18–C21](../14-testing/concurrency-testing.md).

**Năm lỗi thiết kế đã sửa:**

1. Transaction giữ ghế ghi FK trước khi có dòng `seat_holds`.
2. T4 dùng `now()` thay vì `decision_at = clock_timestamp()`.
3. Sweeper khóa theo thứ tự ngược với thanh toán, có thể deadlock.
4. Hai tài liệu mâu thuẫn về câu khóa ghế.
5. Thiết bị check-in gửi lại cùng `scan_id` bị ghi thành từ chối.

| Tình huống | Thiết kế | Bảo đảm ở DB | Mức kiểm chứng |
|---|---|---|---|
| Hai người giữ cùng một ghế | Khóa dòng ghế theo thứ tự, kiểm trạng thái sau khóa | Partial unique trên hold đang hiệu lực của ghế | LOGICALLY VALIDATED + SIMULATED (model-check giao thức, mọi thứ tự xen kẽ: đúng một bên thắng) |
| Hai nhóm giao nhau | Giữ cả nhóm hoặc không gì, khóa theo `id` tăng dần | Như trên | SIMULATED: 0 deadlock, 0 giữ một phần; bản không sắp xếp làm đối chứng thì deadlock |
| Hold hết hạn | Clock DB; kiểm lười khi đọc + sweeper `SKIP LOCKED`, mỗi hold một transaction | `expires_at > decision_at` | SIMULATED: 18.522 tổ hợp, 0 vi phạm |
| Checkout trùng | `Idempotency-Key` + hash payload; khác payload thì 409/422 | Unique key | LOGICALLY VALIDATED |
| Thanh toán trùng | Dedupe theo `eventId`, `UNIQUE (provider, provider_ref)` | `uq_payment_succeeded`, `uq_payment_pending` | LOGICALLY VALIDATED |
| Check-in đồng thời | `UPDATE` có điều kiện, `scan_id` idempotent | Unique check-in hợp lệ | LOGICALLY VALIDATED |

Model-check là script tạm ngoài repository, mô hình hóa giao thức chứ không phải PostgreSQL. Chưa có bài nào EMPIRICALLY TESTED vì máy không có PostgreSQL hay Docker đang chạy.

## 6. Tối ưu chỗ ngồi

Nguồn chi tiết: [seat-selection §2.5, §11–13](../11-algorithms/seat-selection.md), [SSA algorithms](../06-modules/06-smart-seat-allocation/algorithms.md), [complexity-analysis](../06-modules/06-smart-seat-allocation/complexity-analysis.md).

**Thuật toán đề xuất cho MVP (B1′):**

- Mỗi hàng là một mảng ghế theo `sort_index`, đồ thị kề tạo từ ngắt hàng, khe và lối đi (không suy từ nhãn ghế).
- Quét mọi cửa sổ k ghế liền kề và lọc theo ràng buộc cứng.
- Tính điểm v3, dùng DualHeap để giữ top-K′, tính Δ ghế lẻ trong O(1).
- Độ phức tạp thời gian O(N_T·k + W log K′), bộ nhớ O(N_T).

**Kiểm chứng:**

- 13 kịch bản trên giấy, đối chiếu duyệt toàn bộ: khớp 27/27 lượt chạy. Script tạm ngoài repository, không tái lập được; mức kiểm chứng là SIMULATED, không phải benchmark.
- 5 ví dụ tính tay đều đúng.

**Hạn chế:**

- Trọng số vị trí lấn át trọng số phân mảnh.
- AVOID với dung sai 0,05 hiếm khi có tác dụng.
- Lấp ghế lẻ không được thưởng.
- Khách không cần hỗ trợ tiếp cận vẫn có thể được gợi ý ghế WHEELCHAIR hoặc COMPANION (SC-08b).

**Điều kiện nâng cấp:** chuyển sang prefix sum nếu p95 trên 50 ms ở bộ 50.000 ghế; dùng worker thread theo Q4/Q7.

Phần chiều sâu kỹ thuật thật sự của dự án nằm ở thuật toán này kết hợp với chứng minh chống bán trùng.

## 7. Hiệu năng và dung lượng

Mô hình chi tiết: [scalability §5–6](../08-system-design/scalability.md), giả định A1–A10. Kế hoạch k6: [performance-testing §7](../14-testing/performance-testing.md).

Mọi con số đều là ước tính, chưa đo:

- Ở mức Peak, WebSocket cần khoảng 1–2,5 GB bộ nhớ và khoảng 200.000 frame/giây.
- Một snapshot 50.000 ghế nặng khoảng 400 Mbit/s nếu không có cache trình duyệt hoặc CDN.
- Pool `pg` mặc định chỉ 10 kết nối.

Thứ tự tối ưu bắt buộc: đúng đắn → đo → truy vấn → thuật toán → dữ liệu truyền → cache → bất đồng bộ → mở rộng ngang.

## 8. Rủi ro kỹ thuật

| ID | Rủi ro | Mức | Tác động | Giảm thiểu | Trạng thái |
|---|---|---|---|---|---|
| TR-01 | Chưa có middleware phân quyền theo scope | Cao | Lộ dữ liệu chéo tổ chức | ADR-020 trước MOD-02 | Open |
| TR-02 | WS-10: snapshot không ghép được với layout | Cao | Màn SCR-BKG-001 không làm được | Snapshot dạng cột theo thứ tự layout, delta có `seatIdx` | Open (MOD-03 + MOD-04) |
| TR-03 | Thông lượng chỉ dùng PostgreSQL chưa đo | Cao | Mục tiêu benchmark | PoC-01 | Open |
| TR-04 | Hold kẹt `PAYMENT_PENDING` khi payment không tồn tại; event cũ nhả hold của payment mới | Cao | Mất ghế bán được, hoặc nhả nhầm | Luật reconciler mới, guard `payment_id` (ADR-017) | Đã đặc tả, Proposed |
| TR-05 | Phạm vi quá lớn: 20 module, 187 bảng, một người | Cao | Trễ toàn dự án | Lát cắt dọc ở Phase 4 | Open (PO) |
| TR-06 | WS-11: lộ 8 trạng thái ghế nội bộ ra phòng công khai | Trung bình | Lộ thông tin | Server gộp trạng thái | Open (PO) |
| TR-07 | O1b từ chối nhầm ở ghế nóng | Trung bình | Khách nhận 409 | Đo ở PoC-01, rơi về A′ | Open |
| TR-08 | Fan-out WebSocket ở mức Peak | Trung bình | Treo node | k6, ADR-019 | Open |
| TR-09 | Lệch tài liệu và code về thứ tự khóa | Trung bình | Bán trùng | Một repository method, C18/C19 trong CI | Open |
| TR-10 | Token lọt vào log CI, chưa có scan, JWT thiếu `iss`/`aud` | Trung bình | Bảo mật | VT-AUDIT-043/044/046 | Blocked (code) |
| TR-11 | Thiếu readiness, tắt êm, migration | Trung bình | Lỗi khi deploy | ADR-022 | Open |
| TR-12 | Check-in offline chỉ phát hiện trùng sau khi người thứ hai đã vào | Thấp | Gian lận | ADR-021, QR-OD-1 | Open (PO) |

## 9. Gate bắt buộc

Kết quả theo reviewer độc lập, sau khi đã sửa các mâu thuẫn.

| Gate | Kết quả |
|---|---|
| Thiết kế chống bán trùng | CONDITIONAL: thiết kế và ràng buộc DB có; ADR-012 Proposed; PoC-01 chưa chạy |
| Nguồn dữ liệu chuẩn của ghế | PASS (ADR-002) |
| Payment ↔ seat hold | CONDITIONAL: race C4 đúng; ADR-017 chờ duyệt |
| Thanh toán lặp | PASS (mức thiết kế) |
| Đã thu tiền nhưng chưa có vé | PASS (mức thiết kế): R5 + bộ phát hiện orphan |
| Quyền sở hữu dữ liệu | PASS |
| Thuật toán lõi | CONDITIONAL: đã định nghĩa; trọng số chưa hiệu chỉnh |
| ADR mâu thuẫn | Ban đầu FAIL (ADR-021 với MOD-09, ADR-018 với devops) → đã sửa tài liệu theo ADR; CONDITIONAL vì các ADR đó còn Proposed và chưa có lượt review lại |
| Còn P0 | PASS trên tài liệu (3/3 RESOLVED, 0 VERIFIED) |

## 10. Chấm điểm

Điểm do các reviewer chấm theo từng hạng mục. "Trước" là trạng thái tài liệu đầu Phase 3. Điểm phản ánh thiết kế, không phản ánh hiệu năng hay độ tin cậy thật.

| Hạng mục | Tối đa | Trước | Sau | Thiếu chủ yếu |
|---|---:|---:|---:|---|
| Kiến trúc và quyết định | 8 | 5 | 7 | ADR chưa duyệt, PoC-01 |
| Domain và ranh giới module | 8 | 5 | 7 | Chưa có lint ranh giới; DM-OPEN-01 |
| Backend | 6 | 3 | 4 | Phân quyền, tracing, retry chưa làm |
| Frontend | 5 | 2 | 3,5 | WS-10/11, PoC-03 |
| Database | 10 | 7 | 8 | Migration, EXPLAIN |
| Transaction và đồng thời | 12 | 8 | 10 | Chưa chạy trên PostgreSQL thật |
| Thuật toán tối ưu ghế | 12 | 6 | 9 | PoC-04, scoring v3, SC-08b |
| Thanh toán và tài chính | 9 | 6 | 7 | ADR-017, phạm vi chữ ký |
| API và tích hợp | 6 | 4 | 5 | Correlation id, rate limit |
| Bảo mật | 6 | 3,5 | 4,5 | Middleware scope, VT-AUDIT-043/046 |
| Hiệu năng và mở rộng | 5 | 2 | 3,5 | Chưa đo |
| Độ tin cậy và phục hồi | 5 | 3 | 4 | Chưa có drill, chưa fault injection |
| Triển khai và quan sát | 3 | 1,5 | 2 | Readiness, log có cấu trúc |
| Chiến lược kiểm thử | 3 | 2 | 2,5 | Mọi test còn Planned |
| Nhất quán tài liệu | 2 | 1 | 1,5 | Lượt sửa chéo §12 chưa được review lại |
| **Tổng** | **100** | **59** | **78,5** | Nhóm 65–79 |

## 11. Sẵn sàng theo module

| Module | Nghiệp vụ | Kiến trúc | DB | API | Test | Sẵn sàng | Chặn |
|---|---|---|---|---|---|---|---|
| MOD-01 ACC | Tốt | Đã code | Đã code | 15 route | 32 test | Mở rộng được | ADR-020, VT-AUDIT-046 |
| MOD-02 EVT | Tốt | Tốt | Tốt | Tốt | Planned | Có | ADR-020 |
| MOD-03 MAP | Tốt | Tốt | Tốt | Thiếu ánh xạ WS-10 | Planned | Có điều kiện | WS-10 |
| MOD-04 BKG | Tốt | Tốt | Tốt | Tốt | C01–C21 Planned | Có điều kiện | PoC-01, WS-10/11, ADR-017 |
| MOD-06 SSA | Tốt | Thư viện thuần | Tốt | Tốt | TC-SSA-098..100 | Có điều kiện | OD-REM-09, SC-08b |
| MOD-08 PAY | Tốt | Tốt | Tốt | Tốt | Planned | Có điều kiện | ADR-017, PoC-02 |
| MOD-09 TKT | Tốt | Tốt | Tốt | Tốt | Planned | Có điều kiện | ADR-021, QR-OD-1 |
| MOD-05, 07, 10–20 | Đủ đặc tả | — | — | — | — | Chưa đưa vào kế hoạch | Sau lát cắt MVP |

## 12. Kiểm chứng

| Hạng mục | Mức |
|---|---|
| Đối chiếu tài liệu với code (Identity, Compose, CI) | DOCUMENT REVIEWED |
| Đồ thị phụ thuộc không chu trình | TOOL VERIFIED (DFS trên khối Mermaid) |
| S1–S3 đồng thời | SIMULATED (model-check ngoài repository) |
| Thuật toán, 13 kịch bản | SIMULATED (duyệt toàn bộ ngoài repository) |
| Mô hình dung lượng | LOGICALLY VALIDATED (ước tính) |
| `tsc --noEmit` Backend | TOOL VERIFIED (agent backend chạy) |
| Jest Backend, PostgreSQL, k6, EXPLAIN, drill | NOT VERIFIED (không có DB hay Docker đang chạy) |
| Sửa mâu thuẫn sau review độc lập (QR, job nền, port thanh toán, nhả hold, clock, outbox, proxy và health, payload zone, câu chữ "verified") | DOCUMENT REVIEWED. Còn chủ đích giữ: các chỗ Ed25519 trong MOD-09 là phương án offline (QR-OD-1); FM-10 worker riêng cho mô phỏng |
| `check.mjs` / `diagrams.mjs` / `git diff --check` | TOOL VERIFIED: 600 Markdown 0 lỗi; 610 sơ đồ 0 lỗi; sạch |
| Không sửa code, CI, audit gốc trong Phase 3 | TOOL VERIFIED: `find -newer` không có file nào trong Backend, Frontend, `.github`, Compose, `_audit/2026-12-21`. 93 tài liệu sửa, 7 tài liệu mới (ADR-017..022, frontend-architecture) |

## 13. Nợ kỹ thuật

| Nợ | Tác động | Ưu tiên | Khi nào xử lý |
|---|---|---|---|
| Schema áp khi khởi động | Không nâng được module thứ hai | Cao | Trước MOD-02 |
| Chưa có middleware scope, request id, retry | Bảo mật, chẩn đoán | Cao | Trước MOD-02 |
| `ConsoleMailer` in token | Lộ dữ liệu thử | Trung bình | Trước khi deploy dùng chung |
| Pool mặc định, chưa có timeout | Treo dưới tải | Trung bình | Cùng PoC-01 |
| 10 thư mục module rỗng | Gây nhiễu cho người mới | Thấp | Khi bắt đầu module |
| Script kiểm chứng thuật toán không lưu | Không tái lập được | Thấp | Thành property test TC-SSA-100 ở Phase 5 |

## 14. Quyết định mở

Ngoài [OPEN-DECISIONS](OPEN-DECISIONS.md) (OD-REM-01, 04–09) còn:

- **OD-P3-PAY-01:** duyệt ADR-017.
- **WS-10:** hình dạng snapshot (MOD-03 + MOD-04).
- **WS-11:** server gộp trạng thái ghế (PO).
- **QR-OD-1:** check-in offline có thuộc Phase 2 không.
- **DM-OPEN-08:** dùng nginx frontend làm proxy.
- **SC-08b:** chính sách ghế tiếp cận cho khách không cần hỗ trợ (khuyến nghị lọc cứng như GSO).
- ~~**Lát cắt MVP của Phase 1.**~~ Đã duyệt 21/12/2026: lát cắt dọc ở §3.
