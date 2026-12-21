# Non-functional Requirements — V-TICKET 2.0

> Định nghĩa gốc của các mã `NFR-NNN`. Mọi giá trị là **mục tiêu (target)**, chưa có số đo nào.
> Cột **Research target = Có** nghĩa là mục tiêu nghiên cứu/benchmark: dùng để định hướng thiết kế và đo lường,
> **không phải cam kết hay kết quả đã đạt**. Kết quả đo (khi có) ghi tại Performance Lab (MOD-13) kèm cấu hình máy.
> Cột **Phase** theo lộ trình 5 phase của đặc tả v2 ([spec-v2-mapping.md §2](spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)): phase mà yêu cầu bắt đầu phải được đáp ứng (thay cho nhãn MVP/P1/P2 của bản trước). Việc **đo** các mục tiêu quy mô lớn dựa vào Performance Lab (MOD-13, Phase 5); trước đó chỉ kiểm chứng đúng đắn ở quy mô nhỏ. Môi trường đo mặc định: Docker Compose trên một máy (xem rủi ro R07), môi trường `perf-lab` theo [environments.md](../16-devops/environments.md).
> NFR-001..NFR-044 giữ nguyên mã và nội dung từ bản trước (chỉ đổi ưu tiên sang phase); NFR-045..NFR-050 bổ sung theo mục tiêu quy mô và chức năng dùng chung của [đặc tả v2](product-specification-v2.md) (§I.1, §V, §VIII).

## 1. Mục tiêu benchmark của dự án

Nguồn: master prompt và [đặc tả v2 §I.1 "Quy mô mục tiêu"](product-specification-v2.md#1-quy-mô-mục-tiêu). Đây là **mục tiêu nghiên cứu và benchmark, không phải kết quả đã đạt được** — đặc tả v2 cũng ghi rõ đây là "mục tiêu thiết kế và kiểm thử, chưa phải năng lực thực tế đã được chứng minh".

| Mục tiêu | Giá trị | Nguồn | NFR hiện thực |
|---|---|---|---|
| Số ghế mỗi sự kiện | 50.000 | Master prompt, đặc tả v2 | NFR-008, NFR-002 |
| Người truy cập khi mở bán | 200.000 | Master prompt, đặc tả v2 | NFR-009 |
| Người dùng đồng thời | 50.000 | Master prompt, đặc tả v2 | NFR-010 |
| Người cùng đặt một ghế | 10.000 | Master prompt | NFR-011 |
| Thời gian giữ ghế | 5 phút (300 giây, cấu hình được) | Master prompt, đặc tả v2 | NFR-017 |
| Số vé tối đa mỗi đơn | 6 (cấu hình được) | Master prompt, đặc tả v2 | NFR-019 |
| Tỷ lệ bán trùng ghế cho phép | 0% | Đặc tả v2 | NFR-015 (đã có — zero double-sell, INV-001/INV-002) |
| Số hạng vé | 8 (mỗi sự kiện) | Đặc tả v2 | NFR-045 |
| Chương trình khuyến mãi | 15 (mỗi sự kiện, `promotion.max_per_event`) | Đặc tả v2 | NFR-046, NFR-047 |
| Tái phân bổ ghế | 500–5.000 ghế | Master prompt | NFR-006 |
| Hoàn tiền hàng loạt | 10.000 giao dịch | Master prompt | NFR-007 |
| 6 portal trong một frontend | Customer, Organizer, Staff, Finance, Operations Center, Admin | Đặc tả v2 §VIII | NFR-048 |
| Chức năng dùng chung | Notification Center, Approval Workflow, Audit & Activity Log | Đặc tả v2 §V | NFR-049, NFR-050 (cùng NFR-028) |

Số module (20) và số role (10) trong bảng quy mô của đặc tả v2 là ràng buộc cấu trúc, không phải NFR đo được — xem [docs/README.md §4](../README.md#4-danh-mục-module-và-mã) và [role-overview.md](../05-roles-permissions/role-overview.md).

## 2. Danh sách NFR

### 2.1. Performance

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-001 | Độ trễ API giữ ghế | p95 ≤ 300 ms, p99 ≤ 800 ms tại tải 1.000 request/giây vào booking (sau phòng chờ) | k6 trong Performance Lab, đo phía server + client | Phase 2 | Có |
| NFR-002 | Render sơ đồ ghế lớn | Sơ đồ 50.000 ghế: hiển thị lần đầu ≤ 2 s, pan/zoom ≥ 30 fps trên laptop tham chiếu (ghi cấu hình) | PoC-03, Chrome DevTools Performance | Phase 1 (viewer khách: Phase 2) | Có |
| NFR-003 | Lan truyền trạng thái ghế | p95 ≤ 1 s từ lúc commit đến khi client nhận `seat.status_changed` | Đồng hồ server trong payload + client đo, k6 WebSocket | Phase 2 | Có |
| NFR-004 | Gợi ý ghế một nhóm (≤ 6 ghế) | p95 ≤ 200 ms trên sơ đồ 50.000 ghế | Benchmark thư viện allocation (Jest bench/LAB) | Phase 3 | Có |
| NFR-005 | Phân bổ lô nhiều nhóm | Luôn trả kết quả trong timeout cấu hình (mặc định đề xuất 5 s); quá timeout dùng fallback greedy | Benchmark LAB với bộ dữ liệu seed | Phase 3 | Có |
| NFR-006 | Sinh phương án phục hồi | 500–5.000 ghế bị ảnh hưởng: sinh và chấm điểm ≥ 1 phương án ≤ 60 s | PoC-06, benchmark LAB | Phase 4 | Có |
| NFR-007 | Hoàn tiền hàng loạt | 10.000 giao dịch hoàn tất ≤ 30 phút, 0 hoàn trùng, chạy lại chỉ xử lý phần `FAILED` | LAB + truy vấn kiểm tra INV-005 | Phase 2 (đo quy mô 10.000: Phase 5) | Có |

### 2.2. Scalability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-008 | Quy mô tồn kho | 50.000 `performance_seats`/suất diễn mà không suy giảm NFR-001 | Seed dữ liệu 50.000 ghế + k6 | Phase 2 | Có |
| NFR-009 | Hấp thụ lưu lượng mở bán | 200.000 người truy cập trong cửa sổ mở bán: tham gia hàng đợi p95 ≤ 1 s; tốc độ cho vào booking do admission rate kiểm soát, không vượt năng lực NFR-001 | k6 kịch bản spike; quy đổi quy mô có ghi phương pháp | Phase 2 | Có |
| NFR-010 | Người dùng đồng thời | 50.000 kết nối đồng thời (HTTP + WebSocket) với tỷ lệ lỗi ≤ 1% | k6 + giám sát tài nguyên; nếu một máy không đủ, đo theo bậc và ngoại suy có ghi rõ | Phase 5 (LAB) | Có |
| NFR-011 | Tranh chấp một ghế | **(a) Tính đúng — C01, nghiêm ngặt:** 10.000 request giữ cùng một ghế đồng thời → đúng 1 × 201 và đúng 9.999 × `409 BKG_SEAT_UNAVAILABLE`, **0 response 5xx**; một 503 hoặc 5xx bất kỳ = FAIL C01 (ví dụ 1 × 201 + 9.998 × 409 + 1 × 503 là FAIL); lượt chạy phải có start barrier và log overlap chứng minh request chồng lấn. **(b) Chạy tải/stress (L2, L6):** lỗi 5xx ≤ 0,1% ở các bậc tải dưới điểm gãy; ngưỡng này **không** áp dụng cho (a) | PoC-01, test đồng thời (Testcontainers + k6); (a) theo [concurrency-testing C01](../14-testing/concurrency-testing.md#2-kịch-bản), (b) theo [performance-testing §7](../14-testing/performance-testing.md#7-kế-hoạch-load-test-cho-giai-đoạn-implementation) | Phase 2 | Có |
| NFR-045 | Quy mô cấu hình hạng vé | Sự kiện có **8 hạng vé** (mục tiêu đặc tả v2; giới hạn cứng 20 hạng theo BR-EVT-026) trên sơ đồ 50.000 ghế: báo giá đơn tối đa 6 vé p95 ≤ 150 ms; tổng hợp tồn kho theo hạng × 8 trạng thái ghế cho một suất p95 ≤ 500 ms; chú giải 8 hạng phân biệt được không chỉ bằng màu (NFR-032) | Dataset LAB `ticketTypes = 8` (FEAT-LAB-002) + k6; kiểm tra chú giải bằng axe-core | Phase 2 (đo quy mô: Phase 5) | Có |
| NFR-046 | Quy mô khuyến mãi mỗi sự kiện | Với **15 chương trình khuyến mãi** chưa kết thúc trên một sự kiện (`promotion.max_per_event` = 15, mục tiêu đặc tả v2), kiểm tra điều kiện, kết hợp và tính giảm giá vào báo giá (MOD-07) p95 ≤ 200 ms; chương trình thứ 16 bị từ chối ở MOD-02 | Benchmark báo giá với 15 chương trình + 1 voucher mỗi đơn (k6/Jest bench) | Phase 2 (voucher cơ bản); Phase 4 (đầy đủ) | Có |

### 2.3. Availability & Resilience

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-012 | Sẵn sàng trong cửa sổ mở bán | ≥ 99,5% request thành công hoặc lỗi nghiệp vụ hợp lệ (không phải 5xx/timeout) trong kịch bản mở bán | k6 + metrics | Phase 5 (LAB) | Có |
| NFR-013 | Suy giảm có kiểm soát | Khi Redis (nếu dùng) hoặc worker dừng: giữ ghế vẫn đúng (fallback PostgreSQL), hold hết hạn được thu hồi sau khi worker khởi động lại ≤ 60 s | Failure simulation (MOD-19/MOD-13) | Phase 2 | Không |
| NFR-014 | Sao lưu và khôi phục | RPO ≤ 15 phút, RTO ≤ 1 giờ cho PostgreSQL trong môi trường demo | Diễn tập khôi phục từ backup | Phase 5 (hoàn thiện MOD-14) | Không |
| NFR-049 | Giao thông báo tin cậy | Mỗi bộ (domain event, người nhận, template) sinh **đúng một** notification (consumer idempotent); thông báo in-app hiển thị p95 ≤ 5 s sau khi domain event được commit; delivery email/SMS/push mô phỏng lỗi tạm thời được retry theo BR-OPS-035 và mọi delivery đều kết thúc ở `SENT`/`SKIPPED` hoặc `FAILED` kèm đúng một `notification.delivery.failed` — không delivery nào kẹt ở `SENDING`/`RETRY_SCHEDULED` quá tổng thời gian backoff + 5 phút | Failure simulation adapter mô phỏng (lỗi tạm thời, lỗi vĩnh viễn, worker chết giữa chừng) + truy vấn kiểm tra `notification_deliveries` | Phase 1 (cơ bản); Phase 5 (hoàn thiện MOD-14) | Có (độ trễ) |

### 2.4. Consistency & Correctness

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-015 | **Zero double-sell** | 0 vi phạm INV-001, INV-002 trong mọi test đồng thời, mọi run mô phỏng, mọi kịch bản sự cố | Truy vấn kiểm tra invariant tự động sau mỗi run | Phase 2 | Không — yêu cầu bắt buộc |
| NFR-016 | Zero double-charge | 0 đơn có > 1 payment `SUCCEEDED` (INV-004); retry cùng `Idempotency-Key` trả cùng kết quả | Test retry/callback trùng; truy vấn kiểm tra | Phase 2 | Không — yêu cầu bắt buộc |
| NFR-017 | Hết hạn giữ ghế chính xác | Ghế trả về `AVAILABLE` ≤ 10 s sau `expires_at` (TTL mặc định 300 s) với hold không ở `PAYMENT_PENDING` | Test tích hợp có đồng hồ giả lập + đo trong LAB | Phase 2 | Không |
| NFR-018 | Sổ cái cân bằng | 0 `journal_entry` lệch Nợ/Có (INV-003); đối soát chênh lệch = 0 trên dữ liệu kiểm thử | Truy vấn kiểm tra sau mỗi test PAY | Phase 2 | Không |
| NFR-019 | Giới hạn vé/đơn | 100% đơn ≤ `order.max_tickets` (mặc định 6) kể cả khi gửi request song song, trừ override có audit | Test đồng thời + test business rule | Phase 2 | Không |
| NFR-020 | Giao hàng domain event | At-least-once; consumer idempotent; độ trễ outbox → consumer p95 ≤ 2 s | Metrics outbox lag; test kill worker giữa chừng | Phase 1 (nền tảng outbox) | Có (độ trễ) |
| NFR-047 | Giới hạn lượt dùng khuyến mãi dưới tải | **0** lượt dùng voucher/khuyến mãi vượt giới hạn lượt hoặc ngân sách khi nhiều đơn áp cùng mã đồng thời (bộ đếm `pricing_usage_counters` của MOD-07 cập nhật trong cùng transaction với redemption); hoàn tiền có trả lượt chỉ trả đúng một lần | Test đồng thời (Testcontainers + k6): N request song song cho mã còn 1 lượt → đúng 1 redemption thành công; truy vấn kiểm tra bộ đếm = số redemption hiệu lực | Phase 2 | Không — yêu cầu bắt buộc |

### 2.5. Security

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-021 | Xác thực | Access token JWT TTL ~15 phút; refresh token opaque xoay vòng trong cookie httpOnly, Secure, SameSite; phát hiện tái sử dụng → thu hồi cả chuỗi (ADR-011); mật khẩu băm Argon2id hoặc bcrypt | Test bảo mật tự động | Phase 1 | Không |
| NFR-022 | Phân quyền | 100% endpoint khai báo permission; deny-by-default; test ma trận quyền tự động cho 10 role | Test permission sinh từ [permission-matrix.md](../05-roles-permissions/permission-matrix.md) | Phase 1 | Không |
| NFR-023 | Bảo mật ứng dụng | 0 lỗ hổng mức High/Critical từ SAST và quét dependency trước mỗi release; tham chiếu OWASP Top 10 | CI (GitHub Actions) | Phase 1 | Không |
| NFR-024 | Chống lạm dụng | Rate limit theo user/IP cho đăng nhập, giữ ghế, hàng đợi, thanh toán (BR-GEN-016); khóa tạm tài khoản sau 5 lần đăng nhập sai liên tiếp (đề xuất) | Test tích hợp + k6 | Phase 1 (đăng nhập); Phase 2 (giữ ghế, hàng đợi, thanh toán) | Không |
| NFR-025 | Bảo vệ đường truyền và bí mật | TLS 1.2+ cho mọi lưu lượng ngoài; không có secret trong repository | Quét secret trong CI; kiểm tra cấu hình | Phase 1 | Không |

### 2.6. Privacy

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-026 | Tối thiểu hóa và che PII | Staff/Operator/Analyst/Admin nhận PII dạng che theo mặc định (BR-GEN-007); dữ liệu cho Analyst/AIM ẩn danh | Test serializer theo role; review dataset | Phase 1 | Không |
| NFR-027 | Quyền của chủ thể dữ liệu | Yêu cầu xóa/ẩn danh tài khoản được xử lý ≤ 30 ngày; dữ liệu tài chính giữ lại ở dạng ẩn danh theo yêu cầu kế toán | Test luồng xóa tài khoản | Phase 1 | Không |

### 2.7. Auditability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-028 | Audit log đầy đủ | 100% hành động nhạy cảm (BR-GEN-003) có bản ghi audit; append-only (INV-013); tra cứu theo thực thể p95 ≤ 2 s | Test tích hợp + kiểm tra quyền DB | Phase 1 (nền tảng `audit_logs`) | Không |
| NFR-029 | Truy vết giao dịch | 100% đơn tái dựng được vòng đời từ `domain_events` | Test replay (MOD-20) | Phase 5 (MOD-20; `domain_events` ghi từ Phase 1) | Không |
| NFR-050 | Kiểm toán phê duyệt | 100% quyết định của engine phê duyệt chung (MOD-01, mọi `subject_type`) có bản ghi `approval_steps` và `audit_logs` gồm người yêu cầu, người duyệt, quyết định, lý do (bắt buộc khi từ chối), thời điểm, `correlation_id`; **0** trường hợp người yêu cầu tự duyệt (SoD, BR-ACC-053); lịch sử phê duyệt của một đối tượng truy vấn p95 ≤ 2 s | Test tích hợp theo từng `subject_type` + test permission SoD; truy vấn đối chiếu `approval_steps` ↔ `audit_logs` | Phase 1 | Không |

### 2.8. Observability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-030 | Log, metrics, trace | Log JSON có `correlationId`; metrics RED cho API + chỉ số nghiệp vụ (hold/giây, tỷ lệ xung đột giữ ghế, độ dài hàng đợi, outbox lag, orphan rate); tracing phân tán ở Phase 5 | Review cấu hình, dashboard Operations Center | Phase 1 (log, metrics); Phase 5 (trace) | Không |
| NFR-031 | Cảnh báo | Cảnh báo phát ra ≤ 1 phút khi tỷ lệ 5xx > 1%, outbox lag > 10 s, hoặc hold hết hạn không được thu hồi | Failure simulation | Phase 5 (cơ bản: Phase 1) | Không |

### 2.9. Usability & Accessibility

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-032 | Accessibility luồng khách hàng | **WCAG 2.1 AA** cho xem sự kiện, chọn ghế, checkout, vé của tôi, phản hồi recovery offer; sơ đồ Canvas có chế độ danh sách thay thế dùng được bằng bàn phím và trình đọc màn hình | axe-core trong Playwright (0 vi phạm mức serious/critical) + checklist thủ công | Phase 1 (khám phá sự kiện); Phase 2 (chọn ghế, checkout, vé) | Không |
| NFR-033 | Responsive | Luồng khách hàng dùng được ở chiều rộng 360 px; app Staff thao tác một tay, kết quả quét hiển thị ≤ 1 s | Playwright viewport + test thủ công | Phase 2 | Không |
| NFR-034 | Rõ ràng | Mọi mã lỗi nghiệp vụ có thông điệp tiếng Việt dễ hiểu; đồng hồ đếm ngược hold luôn hiển thị trong checkout | Review UI theo [error-codes.md](../10-api/error-codes.md) | Phase 2 | Không |
| NFR-048 | Đáp ứng của 6 portal | Customer Portal và Staff Portal mobile-first, dùng được từ 360 px (NFR-033); Organizer Portal, Finance Portal, Operations Center, Admin Portal tối ưu desktop ≥ 1280 px (breakpoint `bp.xl`, [design-system.md](../12-ui-ux/design-system.md)), Seat Map Studio tối thiểu 1280×720; mỗi portal tách bundle theo route prefix (`/`, `/organizer`, `/staff`, `/finance`, `/ops`, `/admin`); trang đầu của mỗi portal LCP p75 ≤ 2,5 s và INP p75 ≤ 200 ms trên cấu hình tham chiếu (ghi rõ máy và mạng giả lập) | Lighthouse CI + Playwright trace trên bản build production cục bộ, mỗi portal một kịch bản | Theo phase của portal: Organizer, Admin: Phase 1; Customer, Staff, Finance: Phase 2; Operations Center: Phase 1 (cơ bản) → Phase 5 | Có |

### 2.10. Maintainability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-035 | Ranh giới module | 0 truy cập trực tiếp bảng của module khác (chỉ qua service interface/event) | Kiểm tra dependency tự động trong CI | Phase 1 | Không |
| NFR-036 | Chất lượng mã | Lint/format pass 100%; coverage ≥ 80% cho tầng domain và thư viện allocation | CI | Phase 1 (thư viện allocation: Phase 3) | Không |
| NFR-037 | Quyết định có hồ sơ | 100% quyết định kiến trúc có ADR; tài liệu module đồng bộ khi đổi chức năng | Review PR theo [AGENTS.md](../../../AGENTS.md) | Phase 1 | Không |

### 2.11. Testability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-038 | Bao phủ quy tắc | Mỗi INV-NNN và BR-<CODE>-NNN có ≥ 1 test case | [requirements-traceability.md](requirements-traceability.md) | Phase 1 | Không |
| NFR-039 | Test tái lập | Test đồng thời và tích hợp chạy trên Testcontainers, cho kết quả ổn định (0 test flaky được chấp nhận trong CI) | CI history | Phase 1 | Không |

### 2.12. Portability

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-040 | Chạy một lệnh | Toàn hệ thống khởi động bằng Docker Compose trên máy dev mới trong ≤ 15 phút theo README | Thử trên máy sạch | Phase 1 | Không |
| NFR-041 | Không khóa nhà cung cấp | Không phụ thuộc dịch vụ cloud độc quyền trong cả 5 phase | Review kiến trúc | Phase 1 | Không |

### 2.13. Determinism of Simulation

| ID | Yêu cầu | Mục tiêu đo được | Phương pháp đo | Phase | Research target |
|---|---|---|---|---|---|
| NFR-042 | Mô phỏng tất định | Cùng kịch bản + cùng seed + cùng phiên bản mã → chuỗi event và chỉ số **trùng khớp 100%** (so hash) | PoC-07, chạy lặp ≥ 3 lần | Phase 5 | Không |
| NFR-043 | Cách ly dữ liệu mô phỏng | 0 bản ghi ghi vào schema vận hành từ run mô phỏng/benchmark (INV-012) | DB role không có quyền ghi chéo + kiểm tra sau run | Phase 5 | Không |
| NFR-044 | Báo cáo benchmark trung thực | 100% báo cáo có cấu hình máy, dataset, seed, phiên bản mã, phương pháp quy đổi (BR-GEN-013) | Review báo cáo LAB | Phase 5 | Không |

## 3. Thống kê

| Nhóm | Số NFR | Research target |
|---|---|---|
| Performance | 7 | 7 |
| Scalability | 6 (+ NFR-045, NFR-046) | 6 |
| Availability & Resilience | 4 (+ NFR-049) | 2 (NFR-012; NFR-049 phần độ trễ) |
| Consistency & Correctness | 7 (+ NFR-047) | 1 (NFR-020, phần độ trễ) |
| Security | 5 | 0 |
| Privacy | 2 | 0 |
| Auditability | 3 (+ NFR-050) | 0 |
| Observability | 2 | 0 |
| Usability & Accessibility | 4 (+ NFR-048) | 1 (NFR-048) |
| Maintainability | 3 | 0 |
| Testability | 2 | 0 |
| Portability | 2 | 0 |
| Determinism of Simulation | 3 | 0 |
| **Tổng** | **50** | **17** |

Đếm bằng script trên bảng ở §2 (cột *Research target* bắt đầu bằng "Có"). NFR-045..NFR-050 là bổ sung theo đặc tả v2; truy xuất NFR → module → tài liệu kiểm thử tại [requirements-traceability.md §8](requirements-traceability.md#8-truy-xuất-nfr-và-sec).

## 4. Liên kết

- [SRS](SRS.md) · [PRD](PRD.md) · [Performance Testing](../14-testing/performance-testing.md) · [Concurrency Testing](../14-testing/concurrency-testing.md)
- [Security Requirements](../15-security/security-requirements.md) · [Monitoring](../16-devops/monitoring.md)
