# Roles & Permissions — MOD-19 Event Digital Twin (TWN)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Dữ liệu mô phỏng là dữ liệu tổng hợp,
> không có PII (BR-TWN-015). Không role nào — kể cả Admin/Super Admin — được ghi dữ liệu mô phỏng vào schema vận hành
> (INV-012) hay dùng mô phỏng để tạo hold/đơn/vé thật (BR-TWN-006).

## 1. Ma trận Action × Role

Ký hiệu: Allow · Deny · Own · Organization · Conditional (C*) · Approval Required. Cột theo ROLE-01 … ROLE-10.

| PERM | Hành động | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TWN-001 | Tạo scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-002 | Xem scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-003 | Sửa scenario `DRAFT` | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-004 | Lưu trữ (archive) scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-005 | Khởi chạy run | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-006 | Điều khiển run (tốc độ, pause, resume, cancel) | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-007 | Xem run, KPI, event log | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-008 | So sánh run, what-if | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-009 | Xuất báo cáo | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-010 | Cấu hình sự cố mô phỏng | Deny | Deny | TWN-C3 | Deny | Deny | Deny | Allow | TWN-C4 | Deny | Deny |
| PERM-TWN-011 | Yêu cầu dry-run phương án phục hồi | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TWN-012 | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-013 | Xem phân tích quyết định và lịch sử mô phỏng | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-014 | Yêu cầu / rút yêu cầu chuyển cấu hình sang sự kiện thật | Deny | Deny | Organization + Approval Required | Deny | Deny | Deny | TWN-C6 + Approval Required | Deny | Deny | Deny |
| PERM-TWN-015 | Xem yêu cầu chuyển cấu hình | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |

| Điều kiện | Nội dung |
|---|---|
| TWN-C1 | Venue Manager: chỉ scenario đánh giá sơ đồ (`mapChanges`/`seatMapVersionId`) của venue thuộc scope `VENUE`/`ORGANIZATION`, và chỉ scenario/run do chính mình tạo |
| TWN-C2 | Accountant cấp tổ chức: chỉ run/phân tích của tổ chức, chỉ phần `revenue` và chi phí – lợi ích (FEAT-TWN-018); Accountant nền tảng: Deny |
| TWN-C3 | Organizer: chỉ loại sự cố nghiệp vụ `SECTION_CLOSURE`, `PERFORMANCE_CANCELLATION`, `PERFORMANCE_POSTPONEMENT` (kèm `refundConfig`) trên scenario của tổ chức; không được cấu hình sự cố hạ tầng |
| TWN-C4 | Analyst cấp tổ chức: chỉ loại sự cố nghiệp vụ (như TWN-C3); Analyst nền tảng: mọi loại |
| TWN-C5 | Analyst cấp tổ chức: Organization; Analyst nền tảng (`scope_type=PLATFORM`): Allow trên mọi tổ chức, chỉ dữ liệu tổng hợp |
| TWN-C6 | Operator: chỉ danh mục `QUEUE_POLICY`, cho sự kiện được phân công hoặc phạm vi nền tảng; vẫn phải qua phê duyệt của MOD-01 và không được tự duyệt yêu cầu của mình |

Ghi chú:
- Admin/Super Admin chỉ đọc để hỗ trợ (support); không chạy mô phỏng thay tổ chức. Các giới hạn tài nguyên (`simulation.*`) là Configurable Policy cấu hình tại Administration portal bởi Super Admin — permission cấu hình nền tảng thuộc module quản lý cấu hình, không định nghĩa tại đây.
- Dry-run cũng có thể do **MOD-12 gọi nội bộ** (API-TWN-022) với danh tính người tạo plan; kiểm tra PERM-TWN-011 trên người đó. Organizer xem kết quả dry-run qua màn hình phê duyệt của MOD-12 (SOD-02: người đề xuất ≠ người duyệt; TWN không tham gia phê duyệt).
- Chuyển cấu hình (PERM-TWN-014) luôn **Approval Required**: approval policy cho `subject_type = TWIN_CONFIG_PROMOTION` cấu hình ở engine phê duyệt MOD-01; người duyệt phải khác người tạo (cùng nguyên tắc tách người đề xuất – người duyệt của SOD-01/SOD-02/SOD-06). Quyền **duyệt** định nghĩa ở MOD-01, không ở đây. Analyst được phân tích và đề xuất nhưng không được yêu cầu áp dụng; Venue Manager không có danh mục nào để chuyển (sơ đồ/sức chứa đi qua MOD-03/MOD-04).
- Thứ tự kiểm tra theo [role-overview §2.4](../../05-roles-permissions/role-overview.md): authentication → permission → scope → state guard → invariant → audit.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Điều kiện | Hạn chế | Phê duyệt | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | simulation_scenario | create | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Nguồn (performance/seat map) thuộc scope | Số ghế ≤ `simulation.max_seats` | Không | Có |
| PERM-TWN-002 | `simulation_scenario.read` | simulation_scenario | read | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | organization / platform | — | Không trả snapshot thô cho Admin | Không | Không |
| PERM-TWN-003 | `simulation_scenario.update` | simulation_scenario | update | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Scenario `DRAFT` | `LOCKED` → phải tạo version mới | Không | Có |
| PERM-TWN-004 | `simulation_scenario.archive` | simulation_scenario | archive | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Không có run `RUNNING`/`PAUSED` | — | Không | Có |
| PERM-TWN-005 | `simulation_run.start` | simulation_run | start | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Scenario không `ARCHIVED` | Quota `simulation.max_concurrent_runs_per_org` | Không | Có |
| PERM-TWN-006 | `simulation_run.control` | simulation_run | pause/resume/cancel/set_speed | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Trạng thái hợp lệ | Operator được hủy run của mọi tổ chức khi quá tải worker (audit lý do) | Không | Có (cancel) |
| PERM-TWN-007 | `simulation_run.read` | simulation_run | read | ORGANIZER, VENUE_MANAGER (TWN-C1), ACCOUNTANT (TWN-C2), OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | organization / platform | — | Accountant chỉ phần doanh thu | Không | Không |
| PERM-TWN-008 | `simulation_run.compare` | simulation_run | compare | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Mọi run trong scope | 2–4 run | Không | Không |
| PERM-TWN-009 | `simulation_report.export` | simulation_report | export | ORGANIZER, VENUE_MANAGER (TWN-C1), ACCOUNTANT (TWN-C2), OPERATOR, ANALYST | organization / platform | Run đã kết thúc | Accountant chỉ phần doanh thu | Không | Có |
| PERM-TWN-010 | `simulation_incident.configure` | simulation_incident | configure | ORGANIZER (TWN-C3), OPERATOR, ANALYST (TWN-C4) | organization / platform | Scenario `DRAFT` | Loại sự cố theo role | Không | Có |
| PERM-TWN-011 | `simulation_recovery.dry_run` | simulation_recovery | dry_run | OPERATOR | platform | Recovery plan `DRAFT`, người yêu cầu là người tạo plan hoặc Operator được phân công incident | Không tự thay đổi trạng thái plan (MOD-12 làm) | Không | Có |
| PERM-TWN-012 | `simulation_decision.create` | simulation_decision | create | ORGANIZER, VENUE_MANAGER (TWN-C1), OPERATOR, ANALYST | organization / platform | Mọi ứng viên trong scope | 1–4 ứng viên | Không | Có |
| PERM-TWN-013 | `simulation_decision.read` | simulation_decision | read | ORGANIZER, VENUE_MANAGER (TWN-C1), ACCOUNTANT (TWN-C2), OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | organization / platform | — | Accountant chỉ doanh thu – chi phí; dùng cho cả lịch sử mô phỏng (FEAT-TWN-021) | Không | Không |
| PERM-TWN-014 | `simulation_config.promote` | simulation_config | promote / withdraw | ORGANIZER, OPERATOR (TWN-C6) | organization / event | Run `COMPLETED`, không drift, trạng thái đích hợp lệ (BR-TWN-031..034) | Không tự duyệt; không ghi bảng vận hành | **Có** — engine phê duyệt MOD-01 | Có |
| PERM-TWN-015 | `simulation_config_promotion.read` | simulation_config_promotion | read | ORGANIZER, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | organization / platform | — | — | Không | Không |

## 3. Những điều không role nào được làm

| Hành vi bị chặn | Cơ chế |
|---|---|
| Ghi dữ liệu mô phỏng vào bảng vận hành (`performance_seats`, `seat_holds`, `orders`, `price_history`…) | DB role `sim_writer` chỉ có quyền ghi schema `sim` (INV-012, BR-TWN-001) |
| Sửa event log / KPI của run đã kết thúc | `sim.run_events` chỉ INSERT; run terminal bất biến (BR-TWN-010) |
| Sửa scenario `LOCKED` để "làm đẹp" kết quả | BR-TWN-004 |
| Gửi thông báo/email cho khách thật từ mô phỏng | BR-TWN-006 |
| Áp cấu hình mô phỏng vào sự kiện thật mà không qua phê duyệt, hoặc TWN tự ghi `event_policies`, `price_tables`, `access_policies`… | BR-TWN-031 (approval MOD-01 + module đích tự áp dụng; DB role `sim_writer`) |
| Tạo hoàn tiền/giao dịch thật từ mô phỏng sự cố | BR-TWN-027 |

## 4. Liên kết

- [permission-matrix.md](../../05-roles-permissions/permission-matrix.md) · [module-role-matrix.md](../module-role-matrix.md) · [analyst.md](../../05-roles-permissions/analyst.md) · [operator.md](../../05-roles-permissions/operator.md) · [organizer.md](../../05-roles-permissions/organizer.md)
