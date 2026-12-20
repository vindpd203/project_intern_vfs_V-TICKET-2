# Roles & Permissions — MOD-13 Simulation & Performance Laboratory (LAB)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). LAB chỉ tồn tại ở môi trường test (module tắt khi `APP_ENV=production`,
> BR-LAB-001), vì vậy mọi quyền dưới đây chỉ có hiệu lực trong môi trường test. **Không role nào**, kể cả Super Admin, chạy được test nhắm vào production
> hay ghi dữ liệu lab ra ngoài schema `lab`/dữ liệu tổng hợp của môi trường test (INV-012).

## 1. Ma trận Action × Role

| PERM | Hành động | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-LAB-001 | Tạo kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-002 | Xem kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow (chỉ đọc) | Allow |
| PERM-LAB-003 | Sửa kịch bản `DRAFT` | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-004 | Lưu trữ kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-005 | Sinh dataset | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C3 | Deny | Allow |
| PERM-LAB-006 | Purge dataset | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-LAB-007 | Thực thi run | Deny | Deny | Deny | Deny | Deny | Deny | Allow (destructive: Approval Required) | LAB-C1 | Deny | Allow (destructive: Approval Required) |
| PERM-LAB-008 | Phê duyệt/từ chối run phá hủy | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | LAB-C4 |
| PERM-LAB-009 | Hủy (abort) run | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C5 | Deny | Allow |
| PERM-LAB-010 | Xem run, metric | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow (chỉ đọc) | Allow |
| PERM-LAB-011 | So sánh kết quả | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Deny | Allow |
| PERM-LAB-012 | Xuất báo cáo | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow | Allow |
| PERM-LAB-013 | Đặt baseline | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-014 | Cấu hình LAB (`lab.*` policy) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-LAB-015 | Gửi kết quả runner (ingest) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |

| Điều kiện | Nội dung |
|---|---|
| LAB-C1 | Analyst **cấp nền tảng**: chỉ kịch bản/run loại `BENCHMARK` (thuật toán thuần, không tạo tải lên hệ thống). Analyst cấp tổ chức: Deny |
| LAB-C2 | Analyst cấp nền tảng: Allow (mọi loại, chỉ đọc). Analyst cấp tổ chức: Deny |
| LAB-C3 | Analyst cấp nền tảng: chỉ dataset benchmark (file JSON, không ghi DB) |
| LAB-C4 | Super Admin, **không phải** người tạo run (SoD — mở rộng nguyên tắc SOD-02 "tách người đề xuất – người duyệt") |
| LAB-C5 | Analyst: chỉ run do chính mình tạo |

Ghi chú:
- PERM-LAB-015 **không gán cho role người dùng**: chỉ cấp cho service account `lab-runner` (client credentials, token ngắn hạn, gắn `environmentId`). Token runner không gọi được API khác.
- Đội kỹ thuật/hạ tầng (ngoài RBAC, role-overview §1) chạy k6/Testcontainers trực tiếp từ CLI; để kết quả vào LAB phải qua runner (PERM-LAB-015) và gắn với một run do Operator/Analyst tạo.
- Admin chỉ đọc để hỗ trợ/kiểm toán. Customer, Guest, Organizer, Venue Manager, Staff, Accountant không có quyền gì trong LAB.
- Role theo đặc tả v2 (M13): Operator, Analyst, Admin, Super Admin — khớp ma trận trên.
- Tài khoản tổng hợp `syntheticActors` của dataset (organizer, người duyệt dùng cho FEAT-LAB-015) chỉ tồn tại trong DB môi trường test, mang role nghiệp vụ bình thường trong phạm vi tổ chức tổng hợp; chúng **không** có quyền LAB và không vượt được SoD (BR-LAB-024).

### Quyền cho chức năng bổ sung theo đặc tả v2

Không thêm permission mới: các chức năng mới dùng lại permission sẵn có với cùng điều kiện LAB-C1..C5.

| FEAT | Hành động | PERM |
|---|---|---|
| FEAT-LAB-013 | Khai báo `userMix` trong scenario; đọc catalog persona (API-LAB-022) | PERM-LAB-001, PERM-LAB-003; PERM-LAB-002 |
| FEAT-LAB-014 | Tạo/chạy run `SCALABILITY`; duyệt khi `SUT_REPLICAS` trên môi trường dùng chung; xem đường cong (API-LAB-025) | PERM-LAB-007; PERM-LAB-008; PERM-LAB-010 |
| FEAT-LAB-015 | Tạo/chạy run có fault `EVENT_CANCEL_BULK_REFUND` (luôn destructive trên môi trường dùng chung); đọc catalog fault (API-LAB-027) | PERM-LAB-007, PERM-LAB-008; PERM-LAB-002 |
| FEAT-LAB-016 | Xem bộ đếm tính đúng của run và bảng tổng hợp (API-LAB-023, API-LAB-024); runner gửi mẫu | PERM-LAB-010; PERM-LAB-015 |
| FEAT-LAB-011 (mở rộng) | Xuất báo cáo so sánh trước/sau (API-LAB-026) | PERM-LAB-011 + PERM-LAB-012 |

Analyst cấp nền tảng (LAB-C1) **không** tạo được run `SCALABILITY` hay fault nghiệp vụ vì chỉ được loại `BENCHMARK`; được xem kết quả theo LAB-C2.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Điều kiện | Hạn chế | Phê duyệt | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-LAB-001 | `lab_scenario.create` | lab_scenario | create | OPERATOR, ANALYST (LAB-C1), SUPER_ADMIN | platform | Module bật | Analyst chỉ `BENCHMARK` | Không | Có |
| PERM-LAB-002 | `lab_scenario.read` | lab_scenario | read | OPERATOR, ANALYST (LAB-C2), ADMIN, SUPER_ADMIN | platform | — | — | Không | Không |
| PERM-LAB-003 | `lab_scenario.update` | lab_scenario | update | OPERATOR, ANALYST (LAB-C1), SUPER_ADMIN | platform | `DRAFT` | `LOCKED` → version mới | Không | Có |
| PERM-LAB-004 | `lab_scenario.archive` | lab_scenario | archive | OPERATOR, ANALYST (LAB-C1), SUPER_ADMIN | platform | Không có run hoạt động | — | Không | Có |
| PERM-LAB-005 | `lab_dataset.generate` | lab_dataset | generate | OPERATOR, ANALYST (LAB-C3), SUPER_ADMIN | platform | Môi trường trong allowlist | Giới hạn kích thước | Không | Có |
| PERM-LAB-006 | `lab_dataset.purge` | lab_dataset | purge | OPERATOR, SUPER_ADMIN | platform | Không có run hoạt động dùng dataset | Giữ metadata | Không | Có |
| PERM-LAB-007 | `lab_run.execute` | lab_run | execute | OPERATOR, ANALYST (LAB-C1), SUPER_ADMIN | platform | Môi trường rảnh; dataset `READY` | Destructive trên môi trường dùng chung cần PERM-LAB-008 của người khác | Có (destructive) | Có |
| PERM-LAB-008 | `lab_run.approve` | lab_run | approve/reject | SUPER_ADMIN (LAB-C4) | platform | Run `CREATED` + `approval_status=PENDING`; quyết định thực hiện trong hàng chờ của **engine phê duyệt MOD-01** — chính sách `LAB_RUN` yêu cầu người duyệt có permission này | Không tự duyệt (engine kiểm tra người duyệt ≠ người đề xuất) | — | Có (audit của engine + `audit_logs` khi LAB nhận kết quả) |
| PERM-LAB-009 | `lab_run.abort` | lab_run | abort | OPERATOR, ANALYST (LAB-C5), SUPER_ADMIN | platform | Run `CREATED`/`RUNNING` | — | Không | Có |
| PERM-LAB-010 | `lab_run.read` | lab_run | read | OPERATOR, ANALYST (LAB-C2), ADMIN, SUPER_ADMIN | platform | — | — | Không | Không |
| PERM-LAB-011 | `lab_result.compare` | lab_result | compare | OPERATOR, ANALYST (LAB-C2), SUPER_ADMIN | platform | Run `COMPLETED` | 2–6 run | Không | Không |
| PERM-LAB-012 | `lab_report.export` | lab_report | export | OPERATOR, ANALYST (LAB-C2), ADMIN, SUPER_ADMIN | platform | Metadata đầy đủ | — | Không | Có |
| PERM-LAB-013 | `lab_baseline.promote` | lab_baseline | promote | OPERATOR, ANALYST (LAB-C1), SUPER_ADMIN | platform | Run đủ điều kiện (BR-LAB-016) | Một baseline mỗi (scenario, environment) | Không | Có |
| PERM-LAB-014 | `lab_settings.manage` | lab_settings | manage | SUPER_ADMIN | platform | — | Không sửa được allowlist môi trường (nằm trong file cấu hình triển khai) | Không | Có |
| PERM-LAB-015 | `lab_result.ingest` | lab_result | ingest | Service account `lab-runner` | environment | Run đã giao cho runner, token gắn `environmentId` của run | Chỉ API-LAB-015 | Không | Có (theo run) |

## 3. Những điều không ai được làm

| Hành vi bị chặn | Cơ chế |
|---|---|
| Chạy test vào production, kể cả Super Admin | Module tắt ở production; allowlist môi trường từ file cấu hình; kiểm tra marker môi trường của đích (BR-LAB-001) |
| Sửa ngưỡng sau khi run để đổi verdict | Scenario `LOCKED` (BR-LAB-010) |
| Sửa/xóa `lab.benchmark_results` của run đã kết thúc | DB role chỉ INSERT/SELECT; xóa chỉ qua job retention |
| Tự phê duyệt run phá hủy | LAB-C4 |
| Đưa PII/dữ liệu thật vào dataset | Generator chỉ sinh dữ liệu tổng hợp (BR-LAB-002) |

## 4. Liên kết

[permission-matrix.md](../../05-roles-permissions/permission-matrix.md) · [module-role-matrix.md](../module-role-matrix.md) · [operator.md](../../05-roles-permissions/operator.md) · [analyst.md](../../05-roles-permissions/analyst.md) · [super-admin.md](../../05-roles-permissions/super-admin.md) · [access-control.md](../../05-roles-permissions/access-control.md)
