# MOD-20 — Transaction Time Machine (TTM)

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-20 |
| Mã | `TTM` |
| Tên (EN) | Transaction Time Machine |
| Tên (VN) | Hệ thống truy vết và tái hiện lịch sử giao dịch (đặc tả v2: "Cỗ máy thời gian giao dịch") |
| Nhóm | G. Module đặc trưng — ⭐ điểm nhấn thứ 6 (đặc tả v2 mục XI) |
| Bounded Context | Recovery (cùng MOD-12 RCV) — [domain-model.md §1](../../08-system-design/domain-model.md) |
| Ưu tiên | **Phase 5** — Nghiên cứu chuyên sâu ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)); mindmap gốc (đánh số cũ) M18 ghi "Transaction Time Machine đầy đủ" hoãn sang P1/P2 |
| Nguồn yêu cầu | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M20 (20.1–20.4, ví dụ thực tế) và V.5 Audit & Activity Log; ánh xạ: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role theo đặc tả | Operator, Accountant, Admin, Super Admin |
| Luồng end-to-end | WF15, WF20, WF25, WF29 ([workflows.md](workflows.md)) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chưa có code, database, API |

## 1. Mô tả

TTM cho phép Operator, Accountant, Admin, Super Admin **nhìn lại và sửa sai có kiểm soát** các giao dịch đặt vé/thanh toán/vé: xem timeline sự kiện của một đơn/ghế/thanh toán, tái dựng trạng thái tại thời điểm bất kỳ, so sánh trạng thái, replay sự kiện trong **sandbox cô lập**, truy vết phân tán (OpenTelemetry), phân tích nguyên nhân gốc, mô phỏng phương án thay thế và đề xuất **giao dịch bù trừ** (compensating transaction) có phê duyệt SOD-06 — thực thi qua API của module sở hữu.

Đặc tả v2 bổ sung: **danh mục 10 nhóm lịch sử** (ghế 8 trạng thái, hold, đơn, thanh toán, phát hành vé, chuyển nhượng, check-in, hoàn tiền, chính sách, thao tác quản trị), tra cứu theo 10 khóa (User/Event/Session/Seat/Booking/Order/Payment/Ticket/Refund/Correlation ID), **ngữ cảnh tại thời điểm** (ai giữ ghế, giá lúc đặt, phiên bản sơ đồ, chính sách), **đối chiếu xuyên module**, **mô phỏng lại giao dịch cô lập** (không bao giờ thanh toán/hoàn tiền/phát hành vé thật), **phát hiện bước lỗi**, **phạm vi ảnh hưởng**, **hồ sơ & báo cáo điều tra**, và **tra cứu/xuất audit log** của toàn hệ thống (shared function V.5). Phê duyệt compensation đi qua engine phê duyệt chung của MOD-01.

TTM **chỉ đọc** `domain_events` và `audit_logs` (shared kernel, append-only — INV-013; mọi module ghi audit qua `AuditService`) và **chỉ ghi** 5 bảng của mình: `state_snapshots`, `replay_sessions`, `compensations`, `investigations` (v2), `consistency_checks` (v2).

## 2. Mục tiêu nghiệp vụ & vấn đề

| Vấn đề (mindmap gốc) | Giá trị TTM |
|---|---|
| "Giao dịch dở dang khó truy vết" | Tra cứu theo orderId/paymentId/correlationId, timeline hợp nhất nhiều module |
| "Phục hồi giao dịch dở dang" (tiêu chí kiểm chứng) | Tái dựng trạng thái + giao dịch bù trừ có duyệt thay vì sửa tay DB |
| Không ai được sửa sổ cái/audit log (INV-003, INV-013) | Sửa sai bằng bút toán đảo / lệnh nghiệp vụ, không UPDATE dữ liệu |
| Điều tra sự cố mất thời gian | Replay + trace + RCA ghi lại bằng chứng |
| (Đặc tả v2) Khách đã thanh toán nhưng không nhận được vé | Hồ sơ điều tra chỉ ra bước lỗi (phát hành vé, số lần thử), kiểm tra quyền sở hữu ghế, phạm vi ảnh hưởng, đề xuất `TICKET_ISSUE` có duyệt — không phát sinh thanh toán/vé trùng |
| (Đặc tả v2) Audit nằm rải rác, khó tra theo quyền | Một điểm tra cứu/xuất `audit_logs` có trước/sau, lý do, kết quả, lịch sử phê duyệt, lọc theo permission |

## 3. Đối tượng

| Role | Vai trò |
|---|---|
| ROLE-07 Operator | Điều tra, replay, RCA, đề xuất và thực thi giao dịch bù trừ |
| ROLE-06 Accountant | Tra cứu tài chính, đề xuất/duyệt bù trừ tài chính |
| ROLE-09 Admin | Duyệt bù trừ phi tài chính, xem audit trail (che PII) |
| ROLE-10 Super Admin | Duyệt thứ hai khi vượt ngưỡng, xuất audit trail, break-glass |
| ROLE-03 Organizer, ROLE-08 Analyst | Chỉ đọc lịch sử phục hồi (scope tổ chức / ẩn danh); Analyst chạy what-if phiên ẩn danh — ngoài danh sách role của đặc tả, giữ từ bản trước |
| ROLE-05 Staff | Không truy cập TTM; nhận kết quả điều tra qua support case MOD-09 |
| ROLE-01, 02, 04 | Không truy cập (người dùng xem nhật ký hoạt động của chính mình tại MOD-01, dữ liệu đọc qua `AuditQueryPort` của TTM) |

## 4. Chức năng

| FEAT | Chức năng | Ưu tiên |
|---|---|---|
| FEAT-TTM-001 | Event Timeline | Phase 5 |
| FEAT-TTM-002 | Transaction Search | Phase 5 |
| FEAT-TTM-003 | State Snapshot | Phase 5 |
| FEAT-TTM-004 | State Reconstruction | Phase 5 |
| FEAT-TTM-005 | State Comparison | Phase 5 |
| FEAT-TTM-006 | Event Replay | Phase 5 |
| FEAT-TTM-007 | Root Cause Analysis | Phase 5 |
| FEAT-TTM-008 | Distributed Tracing | Phase 5 |
| FEAT-TTM-009 | Mô phỏng phương án thay thế | Phase 5 |
| FEAT-TTM-010 | Compensating Transaction | Phase 5 |
| FEAT-TTM-011 | Recovery History | Phase 5 |
| FEAT-TTM-012 | Audit Trail (tra cứu/xuất audit log toàn hệ thống — V.5) | Phase 5 |
| FEAT-TTM-013 | Danh mục lịch sử giao dịch | Phase 5 |
| FEAT-TTM-014 | Ngữ cảnh tại thời điểm | Phase 5 |
| FEAT-TTM-015 | Đối chiếu dữ liệu xuyên module | Phase 5 |
| FEAT-TTM-016 | Mô phỏng lại giao dịch cô lập | Phase 5 |
| FEAT-TTM-017 | Phát hiện bước lỗi | Phase 5 |
| FEAT-TTM-018 | Xác định phạm vi ảnh hưởng | Phase 5 |
| FEAT-TTM-019 | Hồ sơ điều tra & báo cáo điều tra | Phase 5 |

**Tiền đề Phase 1 (không thuộc TTM nhưng bắt buộc từ Phase 1 để TTM khả thi ở Phase 5 — [spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)):** bảng `domain_events` + outbox, `audit_logs` (ghi qua `AuditService`, có `before_state`/`after_state`), `idempotency_records`; mọi module ghi event với `correlation_id`, `causation_id`, `trace_id`, `aggregate_version`; bật OpenTelemetry. Thiếu các trường này từ đầu thì dữ liệu Phase 1–4 sẽ không tái dựng được.

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Aggregate: Order, Seat Hold, Performance Seat, Payment, Refund, Ticket, Recovery Offer; đọc ngữ cảnh EventPolicy, PriceTable, SeatMapVersion, ResaleListing | Aggregate của Simulation (`sim`), Lab (`lab`) |
| Tra cứu/xuất `audit_logs`, hồ sơ điều tra, đối chiếu chỉ đọc | Ghi audit (shared kernel `AuditService`); đối soát payment ↔ ledger ↔ provider (MOD-08); engine phê duyệt (MOD-01); Support case (MOD-09) |
| Replay trong sandbox cô lập | Ghi ngược kết quả replay vào production |
| Bù trừ qua API module sở hữu (PAY, TKT, BKG) | Sửa trực tiếp bảng module khác, sửa/xóa event hay audit log |
| Che PII mặc định, mở có lý do + thời hạn | Quản lý telemetry backend (thuộc MOD-14 OPS) |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| `domain_events` (append-only, sequence toàn cục) | Shared kernel ([event-driven-design.md](../../08-system-design/event-driven-design.md)) |
| `audit_logs` | Shared kernel ([audit-logging.md](../../15-security/audit-logging.md)) |
| Trace spans theo `trace_id` | Telemetry backend (MOD-14) |
| State projector của từng aggregate | Module sở hữu (BKG, PAY, TKT, RCV) |

| Output | Đích |
|---|---|
| Timeline, trạng thái tái dựng, diff, hồ sơ & báo cáo điều tra (PDF/CSV), kết quả đối chiếu | Operations Center `/ops/timeline/...`, Finance Portal `/finance/...` (reconciliation trace, `/finance/timeline/...`), Admin Portal `/admin/audit` |
| Lệnh bù trừ đã duyệt | API của PAY, TKT, BKG |
| Event `ttm.compensation.proposed`, `ttm.investigation.completed` (v2), `ttm.compensation.*` (thay `recovery.compensation.*` — Deprecated (ADR-014)), `recovery.replay_session.completed` | Outbox |
| `AuditQueryPort` (nhật ký hoạt động của tôi) | MOD-01 |

## 7. Dependencies

Upstream: shared kernel (event store, audit), BKG, PAY, TKT, RCV (projector + API lệnh), ACC (xác thực, engine phê duyệt), EVT, MAP, PRC (ngữ cảnh tại thời điểm), OPS (telemetry, jobs). Downstream: RCV (liên kết điều tra từ SCR-RCV-007), TKT (support case nhận `ttm.investigation.completed`), ACC (nhật ký hoạt động), PAY (reconciliation trace), báo cáo kiểm toán. Chi tiết: [dependencies.md](dependencies.md).

## 8. Danh mục file

| File | Nội dung |
|---|---|
| [features.md](features.md) | 19 feature (FEAT-TTM-001..019) + ánh xạ 44 gạch đầu dòng đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | PERM-TTM-001..025, SOD-06 (phê duyệt qua MOD-01) |
| [business-rules.md](business-rules.md) | BR-TTM-001..030 + policy |
| [use-cases.md](use-cases.md) | UC-TTM-001..014 |
| [user-stories.md](user-stories.md) | US-TTM-001..025 |
| [workflows.md](workflows.md) | WF-TTM-001..008; liên kết WF15, WF20, WF25, WF29 |
| [state-machine.md](state-machine.md) | Replay Session, State Snapshot, Compensation, Investigation, Consistency Check |
| [data-model.md](data-model.md) | 5 bảng sở hữu + yêu cầu với shared kernel |
| [api-specification.md](api-specification.md) | API-TTM-001..037 (API-TTM-010, 015 `Deprecated (ADR-014)`) |
| [ui-ux.md](ui-ux.md) | SCR-TTM-001..014 |
| [validations.md](validations.md) | Kiểm tra dữ liệu |
| [edge-cases.md](edge-cases.md) | EC-TTM-001..022 |
| [dependencies.md](dependencies.md) | Phụ thuộc |
| [test-cases.md](test-cases.md) | TC-TTM-001..094 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-TTM-001..043 |
| [technical-design.md](technical-design.md) | Thiết kế đề xuất |

**File không tạo:** `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` — TTM không có thuật toán tối ưu chuyên biệt (MOD-20 không nằm trong danh sách module thuật toán tại [06-modules/README.md](../README.md)). Độ phức tạp của replay/reconstruction, bước lỗi, phạm vi ảnh hưởng và đối chiếu (đều tuyến tính hoặc theo index) được nêu trong [technical-design.md §10](technical-design.md); đặc tả v2 không thêm thuật toán tối ưu nên vẫn không tạo các file này; đo hiệu năng replay thuộc kế hoạch chung của MOD-13 LAB.

### Nghiệm thu lát cắt đầu tiên

Từ TC-TTM-001/002, đảo occurred_at nhưng giữ sequence. Đối chiếu timeline và log theo correlationId sau khi che PII. Khi thiếu đoạn lịch sử, hiển thị khoảng trống. Replay đọc không được tự ghi lại bút toán hoặc phát hành vé.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).
