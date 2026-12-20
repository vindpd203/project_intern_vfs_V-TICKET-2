# 06 — Modules

> Đặc tả chi tiết 20 module của V-TICKET 2.0. Mỗi module có một thư mục riêng với bộ tài liệu chuẩn.
> Danh mục module, mã và ưu tiên: [docs/README.md §4](../README.md#4-danh-mục-module-và-mã).

- [module-overview.md](module-overview.md) — tổng quan 20 module, nhóm, phạm vi
- [module-dependencies.md](module-dependencies.md) — đồ thị phụ thuộc giữa module
- [module-role-matrix.md](module-role-matrix.md) — role nào dùng module nào

## 1. Danh sách module

Đánh số theo đặc tả v2 ([spec-v2-mapping.md §1](../04-requirements/spec-v2-mapping.md#1-đánh-số-module)).

| Nhóm | Module |
|---|---|
| A. Quản lý nền tảng & sự kiện | [MOD-01 Account & Identity](01-account-identity/README.md) · [MOD-02 Event Management](02-event-management/README.md) · [MOD-03 Seat Map Engine](03-seat-map-engine/README.md) |
| B. Đặt vé & điều phối truy cập | [MOD-04 Real-time Booking](04-booking-engine/README.md) · [MOD-05 Virtual Waiting Room](05-virtual-waiting-room/README.md) · [MOD-06 Smart Seat Allocation](06-smart-seat-allocation/README.md) |
| C. Giá vé & tài chính | [MOD-07 Dynamic Pricing](07-dynamic-pricing/README.md) · [MOD-08 Wallet & Payment](08-wallet-payment/README.md) |
| D. Vé điện tử & chuyển nhượng | [MOD-09 Ticket Issuance & Check-in](09-ticket-checkin/README.md) · [MOD-10 Resale Marketplace](10-resale-marketplace/README.md) |
| E. AI, phân tích & xử lý sự cố | [MOD-11 AI & ML](11-ai-machine-learning/README.md) · [MOD-12 Adaptive Recovery](12-adaptive-recovery/README.md) |
| F. Kiểm thử & vận hành | [MOD-13 Simulation & Performance Lab](13-performance-laboratory/README.md) · [MOD-14 Infrastructure & DevOps](14-infrastructure-devops/README.md) |
| G. Module đặc trưng | [MOD-15 Global Seat Optimization](15-global-seat-optimization/README.md) · [MOD-16 Fair Access Engine](16-fair-access-engine/README.md) · [MOD-17 Predictive Fragmentation](17-predictive-seat-fragmentation/README.md) · [MOD-18 Explainable Recommendation](18-explainable-recommendation/README.md) · [MOD-19 Event Digital Twin](19-event-digital-twin/README.md) · [MOD-20 Transaction Time Machine](20-transaction-time-machine/README.md) |

## 2. Bộ tài liệu chuẩn của một module

| File | Nội dung bắt buộc |
|---|---|
| `README.md` | Module ID, tên EN/VN, mô tả, mục tiêu nghiệp vụ, vấn đề, giá trị, đối tượng, chức năng chính, phạm vi/ngoài phạm vi, input/output, dependencies, ưu tiên, trạng thái thực tế, liên kết file con, lý do bỏ qua file (nếu có) |
| `features.md` | Mỗi feature `FEAT-<CODE>-NNN`: mô tả, mục đích, actor, tiền/hậu điều kiện, input/output, business rules, main/alternative/exception flow, validation, permissions, màn hình, API, dependencies, priority, acceptance criteria, implementation status |
| `roles-permissions.md` | Ma trận Action × 10 role (Allow/Deny/Own/Assigned/Organization/Conditional/Approval Required); mỗi `PERM-<CODE>-NNN`: code, resource, action, role, scope, conditions, restrictions, approval, audit |
| `business-rules.md` | Mỗi `BR-<CODE>-NNN`: description, reason, trigger, conditions, expected result, exception, enforcement layer, related features, related test cases; phân loại Business Rule / Invariant / Technical Constraint / Configurable Policy |
| `use-cases.md` | Mỗi `UC-<CODE>-NNN`: actors, trigger, pre/postconditions, main/alternative/exception flows, BR, permissions, requirements, AC; Mermaid khi cần |
| `user-stories.md` | `US-<CODE>-NNN` dạng As a / I want / So that + diễn giải tiếng Việt, epic, feature, priority, dependencies, AC Given/When/Then, DoD |
| `workflows.md` | `WF-<CODE>-NNN`: thành công, thay thế, thất bại, hủy, hết hạn, phục hồi, liên module; Mermaid flowchart/sequence; actor, trigger, input, bước, rẽ nhánh, DB changes, events, output, failure handling |
| `state-machine.md` | Entity, trạng thái, khởi tạo/kết thúc, chuyển hợp lệ/không hợp lệ, actor, guard, side effects, recovery; Mermaid stateDiagram + bảng chuyển trạng thái |
| `data-model.md` | Entities, attributes, kiểu dữ liệu, quan hệ, PK/FK/unique/check, index, ownership, lifecycle, audit fields, transaction boundaries; Mermaid ER |
| `api-specification.md` | Mỗi `API-<CODE>-NNN`: endpoint, method, auth, permissions, params, body, response, validation, BR, error codes, HTTP status, idempotency, transaction, ví dụ; WebSocket & domain events; trạng thái Planned/Implemented |
| `ui-ux.md` | Mỗi `SCR-<CODE>-NNN`: route, mục đích, roles, entry points, layout, components, data, inputs, actions, validation, loading/empty/error/success/disabled/permission states, responsive, navigation, APIs |
| `validations.md` | Bảng Field/Type/Required/Min/Max/Rule/Error Message; phân tầng Frontend/Backend/Business/Database |
| `edge-cases.md` | Mỗi `EC-<CODE>-NNN`: scenario, cause, preconditions, trigger, expected behavior, data impact, recovery, user message, related tests |
| `dependencies.md` | Upstream/downstream, dữ liệu cần/cung cấp, sync/async, published/consumed events, failure propagation, fallback; Mermaid |
| `test-cases.md` | Bảng `TC-<CODE>-NNN` (positive, negative, boundary, permission, business rule, integration, concurrency, recovery, performance) — **dự kiến, chưa thực thi** |
| `acceptance-criteria.md` | `AC-<CODE>-NNN` Given/When/Then, liên kết Feature/US/BR/UC/TC |
| `technical-design.md` | Problem, proposed solution, alternatives, trade-offs, architecture, components, data flow, concurrency, transaction, caching, error handling, security, performance, scalability, observability, patterns, SOLID; phân biệt **đề xuất** và **đã chốt** |

Module có thuật toán chuyên biệt bổ sung: `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md`.
Module áp dụng: MOD-03, MOD-05, MOD-06, MOD-07, MOD-11, MOD-12, MOD-15, MOD-16, MOD-17, MOD-18, MOD-19.

Nếu một file không phù hợp với module, README của module ghi rõ lý do và **không tạo** file hình thức.

## 3. Nguồn tham chiếu bắt buộc khi viết/sửa tài liệu module

1. [docs/README.md](../README.md) — quy ước mã, API, dữ liệu.
2. [domain-model.md](../08-system-design/domain-model.md) — tên thực thể, module sở hữu, trạng thái chuẩn.
3. [business-invariants.md](../03-business-analysis/business-invariants.md) — invariant INV-NNN.
4. [role-overview.md](../05-roles-permissions/role-overview.md) — role, scope, permission code, SoD.
