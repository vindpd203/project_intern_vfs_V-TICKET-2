# Definition of Done — V-TICKET 2.0

> Điều kiện để một TASK, feature, PoC, milestone/release được đánh dấu ✅ Completed.
> Thống nhất với quy tắc trong [AGENTS.md](../../../AGENTS.md): đúng phạm vi, đúng phân quyền, đúng business rule,
> đạt acceptance criteria, đã chạy test, tài liệu đồng bộ, **không báo cáo tiến độ sai thực tế**.
> Quy ước trạng thái: [docs/README.md §6](../README.md#6-quy-ước-trạng-thái-triển-khai).

## 1. Nguyên tắc chung (áp dụng cho mọi loại)

| # | Nguyên tắc |
|---|---|
| G1 | ✅ chỉ khi có **bằng chứng kiểm chứng được** (link file, lần chạy CI, báo cáo đo, commit). Không có bằng chứng → tối đa 🔍 In Review |
| G2 | Hoàn thành tài liệu ≠ hoàn thành chức năng. Feature chỉ đổi khỏi `⬜ Not Started (Planned)` khi có code chạy được |
| G3 | Không vi phạm INV-001..INV-015 ([business-invariants.md](../03-business-analysis/business-invariants.md)); không role nào được bỏ qua invariant |
| G4 | Không mở rộng phạm vi ngoài TASK; phát sinh → TASK mới trong [product-backlog.md](product-backlog.md) |
| G5 | Số liệu hiệu năng luôn kèm cấu hình máy, dataset/seed, và ghi rõ "mục tiêu nghiên cứu" vs "kết quả đo" |
| G6 | Ghi [Worklog.md](../../../Worklog.md) khi việc đáng ghi (task, quyết định, kết quả kiểm thử, rà soát; một dòng ngắn) và cập nhật [PROGRESS.md](../../../PROGRESS.md) khi trạng thái thay đổi; việc nhỏ không ghi ([AGENTS.md §6](../../../AGENTS.md#6-documentation-synchronization)) |

## 2. Definition of Ready (trước khi nhận task vào sprint)

| Điều kiện | Task tài liệu | Feature | PoC |
|---|---|---|---|
| Phụ thuộc trong backlog đã ✅ — kiểm **khi kéo task** vào làm, không chỉ lúc lập sprint; tiền nhiệm cùng sprint chỉ được nếu xếp trước trong sprint và task giữ trạng thái blocked đến khi tiền nhiệm đạt DoD ([sprint-planning §5](sprint-planning.md#5-quy-tắc-lập-sprint)) | Có | Có | Có |
| Có FEAT/FR, BR, AC liên quan | — | Có | — |
| Có câu hỏi kỹ thuật và tiêu chí đúng/sai đo được | — | — | Có |
| Ước lượng ≤ 8 SP | Có | Có | Có |
| PERM và role liên quan đã định nghĩa trong `roles-permissions.md` của module | — | Có | — |

## 3. DoD cho task tài liệu

| # | Tiêu chí |
|---|---|
| D1 | Nằm đúng vị trí trong cấu trúc [docs/README.md](../README.md); chỉ sửa file thuộc phạm vi task |
| D2 | Không file rỗng, không file chỉ có tiêu đề, không placeholder TODO |
| D3 | Mọi ID theo quy ước `<PREFIX>-<CODE>-NNN`; mỗi ID chỉ được **định nghĩa** ở một nơi (module sở hữu) |
| D4 | Tên thực thể và trạng thái khớp [domain-model.md](../08-system-design/domain-model.md); quyền khớp [role-overview.md](../05-roles-permissions/role-overview.md) và SOD-01..07 |
| D5 | Link nội bộ trỏ tới file tồn tại hoặc có trong cấu trúc đã lập kế hoạch; Mermaid hiển thị được |
| D6 | Nội dung cụ thể cho V-TICKET (ghế, hold, suất diễn, phục hồi…), không mô tả chung chung |
| D7 | Đồng bộ theo [docs/README.md §9](../README.md#9-quy-tắc-đồng-bộ-tài-liệu): đổi chức năng/quyền/nghiệp vụ/dữ liệu/kiến trúc thì cập nhật đủ file liên quan |
| D8 | Mọi API, màn hình, test case vẫn ghi `Planned`/dự kiến nếu chưa triển khai |

## 4. DoD cho PoC

| # | Tiêu chí |
|---|---|
| P1 | Có câu hỏi kỹ thuật cụ thể và tiêu chí chấp nhận định lượng ghi **trước** khi chạy (ví dụ PoC-01: số double-sell = 0) |
| P2 | Mã PoC tách biệt khỏi mã sản phẩm, chạy lại được bằng một lệnh; README PoC ghi cách chạy |
| P3 | Báo cáo gồm: phương án so sánh, dataset, seed, số request/quy mô thực tế, cấu hình máy, kết quả thô, kết luận |
| P4 | Không ngoại suy: nếu chưa đạt mục tiêu nghiên cứu (ví dụ 10.000 người/ghế, 50.000 ghế) thì ghi rõ quy mô đạt được |
| P5 | ADR liên quan được cập nhật (Accepted/Rejected + mục Evidence) — ví dụ PoC-01 → ADR-008, ADR-012 |
| P6 | Rủi ro liên quan trong [risk-management.md](risk-management.md) được đánh giá lại (P, I, Status) |

## 5. DoD cho feature

| # | Tiêu chí |
|---|---|
| F1 | **Đúng phạm vi**: chỉ hiện thực FEAT/FR được giao; nằm trong module sở hữu, không ghi trực tiếp vào bảng của module khác |
| F2 | **Đúng phân quyền**: mỗi endpoint kiểm tra permission code + scope theo `roles-permissions.md`; có TC permission cho Allow và Deny |
| F3 | **Đúng business rule & invariant**: BR liên quan có test; invariant được bảo vệ ở tầng ghi trong `business-invariants.md` (DB constraint/trigger hoặc domain) |
| F4 | **Đạt acceptance criteria**: mọi AC Given/When/Then của feature có test tự động tương ứng và pass |
| F5 | **Đã chạy test**: unit + integration (PostgreSQL service container, D-VS-12) pass trong CI; feature chạm hold/đơn/thanh toán có concurrency test; luồng chính có E2E khi thuộc luồng mua vé hoặc recovery **và đã có giao diện**. Task backend chưa có UI thay E2E bằng integration test đi hết luồng chính qua HTTP (supertest, DB thật); E2E trình duyệt bổ sung khi có UI (lát cắt dọc: TASK-078a) |
| F6 | API theo quy ước: `/api/v1`, camelCase, lỗi problem+json với `code` `<CODE>_<UPPER_SNAKE>`, `Idempotency-Key` cho tạo hold/đơn/thanh toán/hoàn tiền |
| F7 | Domain event phát qua outbox với tên canonical; hành động nhạy cảm ghi `audit_logs` |
| F8 | UI (nếu có) đủ trạng thái loading/empty/error/success/disabled/permission |
| F9 | **Tài liệu đồng bộ**: `features.md` (Implementation Status), `api-specification.md`, `test-cases.md` (kết quả có bằng chứng), RTM |
| F10 | Code review bởi mentor (hoặc review tự động có ghi nhận); không còn lỗi lint/typecheck |
| F11 | **Không báo cáo sai**: PROGRESS chỉ đổi trạng thái feature sau khi F1–F10 đạt |

## 6. DoD cho milestone / release

| # | Tiêu chí |
|---|---|
| R1 | Mọi exit criteria của milestone trong [milestones.md](milestones.md) đạt, có bằng chứng liên kết |
| R2 | Mọi TASK Must của milestone ✅; TASK Should bị cắt được ghi lại kèm lý do và cập nhật [mvp-scope.md](mvp-scope.md) |
| R3 | CI xanh trên nhánh chính; migration chạy từ database rỗng |
| R4 | Concurrency test 0 double-sell và 0 duplicate payment vẫn pass (hồi quy) từ MS-2 trở đi |
| R5 | Môi trường demo dựng lại được theo tài liệu (từ MS-5) |
| R6 | Risk register đánh giá lại; ADR mới cho mọi quyết định kiến trúc phát sinh |
| R7 | README, PROGRESS, Worklog, AGENTS đồng bộ; số liệu trong báo cáo đếm từ thực tế, không ước lượng |

## Sáu đường kiểm chứng trước khi ghép module

Dùng [RTM](../04-requirements/requirements-traceability.md) để lấy UC, AC và TC theo feature. Các ca sau là tiêu chí chạy trong tương lai. Phải lưu dữ liệu đầu vào, bản ghi trước/sau, response đã che thông tin và số event theo correlationId. Chưa có bằng chứng chạy thì giữ Planned.

| Lát cắt và người dùng | Đường đọc từ màn hình đến owner | Kết quả, nhánh lỗi cần chứng minh |
|---|---|---|
| Organizer tạo, Admin duyệt, mở bán | FEAT-EVT-001/005/010/011/012 · SCR-EVT-003 → API-EVT-001 (PERM-EVT-002) → events, performances, sales_phases | Đúng tổ chức, version sơ đồ đã công bố, mở theo lịch. Từ chối ghi chéo tổ chức. Mở đợt tiếp theo theo D20, thử TC-EVT-036 |
| Customer giữ ghế | FEAT-BKG-002 · SCR-BKG-001 → API-BKG-003 (PERM-BKG-002) → seat_holds, seat_hold_items, price_locks | TC-BKG-001 và hai nhóm giao nhau. Một nhóm thắng, nhóm kia không giữ dở. Thử lại cùng key và chờ khóa qua expiresAt |
| Gợi ý cho nhóm | FEAT-SSA-004 · SCR-SSA-002 → API-SSA-001 (PERM-SSA-001) → snapshot và allocation_results | TC-SSA-013. Không ghép qua lối đi, không đặt chỗ khi chỉ gợi ý. Ghế đổi trước hold phải kiểm lại ở BKG |
| Customer mua và trả tiền | FEAT-BKG-007, FEAT-PAY-002 · SCR-BKG-002 → API-BKG-009 → xác nhận → API-PAY-004 (PERM-PAY-003) → orders, payments, ledger_postings | TC-BKG-022, TC-PAY-002. So từng item với DD-01. Thu muộn, lặp và khoản thu thừa theo WF14. Đơn miễn phí không tạo payment |
| TKT phát, Staff soát | FEAT-TKT-001/005/006 · EV-021 → tickets → SCR-TKT-005 → API-TKT-011/012 (PERM-TKT-011/012) → checkins | TC-TKT-001/005. Một ghế và hai vé đứng cùng khu phải đủ ba mã. Hai scanId tranh một vé thì chỉ một ACCEPTED. Không cấp lại khi đã chốt bồi hoàn |
| Customer yêu cầu hoàn | FEAT-PAY-005/006 · SCR-PAY-004 → API-PAY-008 (PERM-PAY-008) → refunds, refund_items, tickets | TC-PAY-004 và TC-TKT-043. Đảo thứ tự consumer, gián đoạn chi, lặp hoàn một phần. Không vừa có vé dùng được vừa được hoàn cho cùng quyền. DM-OPEN-02 đã chốt phương án A ngày 21/12/2026 |

### Áp dụng cho lát cắt dọc

- Mốc MS-VS ([milestones §0](milestones.md#0-ms-vs--lát-cắt-dọc)) dùng năm đường đầu. Đường "Customer yêu cầu hoàn" nằm sau lát cắt (D-VS-07). DM-OPEN-02 đã chốt phương án A nên đường này nghiệm thu được khi làm TASK-064.
- E2E của F5 trong lát cắt: task backend (Sprint 2–16) đạt F5 bằng integration test HTTP của luồng chính; E2E Playwright cho luồng mua vé nghiệm thu một lần ở TASK-078a (MS-VS). FEAT của luồng mua vé chỉ đổi sang ✅ sau khi TASK-078a pass.
- Mỗi task `TASK-NNNx` áp F1–F11 như một feature. FEAT chỉ làm một phần giữ `🔄 In Progress` trong `features.md`, ghi rõ phần đã làm. Không đổi sang ✅ khi phần hoãn chưa làm.
- R2 áp cho MS-VS theo task trong [product-backlog §6.3](product-backlog.md#63-task), không theo toàn bộ task Must của Phase 1–2.
