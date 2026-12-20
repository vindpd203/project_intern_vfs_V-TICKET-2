# Roles & Permissions — MOD-16 Fair Access Engine (FAE)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> **Admin / Super Admin không vượt invariant, không sửa kết quả lottery/hàng đợi đã công bố** (role-overview §5) và không sửa policy đang bán (SOD-07).

## 1. Ma trận Action × Role

Viết tắt: G=ROLE-01 Guest, CU=ROLE-02 Customer, ORG=ROLE-03 Organizer, VM=ROLE-04 Venue Manager, ST=ROLE-05 Staff, AC=ROLE-06 Accountant, OP=ROLE-07 Operator, AN=ROLE-08 Analyst, AD=ROLE-09 Admin, SA=ROLE-10 Super Admin.

| PERM | Action | G | CU | ORG | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-FAE-001 | Xem tóm tắt chính sách công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-FAE-002 | Tạo policy | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-003 | Sửa policy | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-004 | Kích hoạt / hủy kích hoạt policy | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-005 | Tạm dừng khẩn cấp / tiếp tục | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-FAE-006 | Xem chi tiết policy (nội bộ) | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-FAE-007 | Đăng ký / rút đăng ký lottery | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-008 | Xem entry và kết quả của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-009 | Đóng đăng ký / thực thi bốc thăm | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-010 | Công bố kết quả | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-011 | Kiểm chứng kết quả công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-FAE-012 | Chạy mô phỏng policy | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization | Deny | Deny |
| PERM-FAE-013 | Xem báo cáo công bằng | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-FAE-014 | Xem audit trail FAE | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-FAE-015 | Loại entry bot/trùng | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-016 | Quản lý quota bucket | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-017 | Quản lý giới hạn nền tảng (template) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-FAE-018 | Cấu hình giới hạn mua, giữ ghế, phiên đồng thời của sự kiện | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-019 | Xem hạn mức mua còn lại của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-020 | Quản lý quyền mua thành viên/nhóm khách | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-021 | Xem tín hiệu và hồ sơ rủi ro | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-FAE-022 | Ra quyết định trên hồ sơ rủi ro (xác minh, hạn chế, bỏ qua) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-023 | Gỡ hạn chế sớm | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-FAE-024 | Xem trạng thái truy cập (hạn chế, xác minh) của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-025 | Hoàn tất thử thách xác minh bổ sung | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-026 | Gửi khiếu nại, yêu cầu xem xét lại | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-027 | Xem khiếu nại của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-028 | Xét khiếu nại | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-FAE-029 | Quản lý bộ luật rủi ro (ngưỡng, trọng số, bộ phát hiện) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Allow |
| PERM-FAE-030 | So sánh hiệu quả chính sách công bằng | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú: PERM-FAE-007/008/019/024/025/026/027 chỉ cấp cho `CUSTOMER`. Analyst cấp nền tảng (`scope_type=PLATFORM`) được Allow thay cho Organization ở PERM-FAE-006/012/013/030. Đặc tả v2 ghi role của M16 là Customer, Operator, Admin; Organizer (cấu hình chính sách cho sự kiện của mình) và Analyst (phân tích) được giữ từ bản trước vì đặc tả 16.1/16.4 cần người cấu hình theo sự kiện và người đọc số liệu.

## 2. Chi tiết permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | access_policy | read | Tất cả | — | Policy `SCHEDULED`/`ACTIVE`/`PAUSED`/`CLOSED` | Chỉ trường công khai (chiến lược, tỉ lệ lớp, nguồn trọng số, commitment); áp dụng cả trang quy tắc công khai của sự kiện (API-FAE-047: mốc thời gian, giới hạn mua, tên nhóm khách có quyền, chính sách hạn chế và khiếu nại) | Không | Không |
| PERM-FAE-002 | `access_policy.create` | access_policy | create | ORG | organization | Event thuộc tổ chức; `sales_phase` chưa bắt đầu | — | Không | Có |
| PERM-FAE-003 | `access_policy.update` | access_policy | update | ORG | organization | Chỉ khi `status = DRAFT` (BR-FAE-003) | Không role nào sửa khi `SCHEDULED`/`ACTIVE`/`PAUSED`/`CLOSED` | Không | Có (diff before/after) |
| PERM-FAE-004 | `access_policy.activate` | access_policy | activate | ORG | organization | Kích hoạt: DRAFT hợp lệ, có mô phỏng nếu Weighted/Hybrid (BR-FAE-016). Hủy kích hoạt: chỉ trước giờ mở bán | — | Không | Có |
| PERM-FAE-005 | `access_policy.pause_emergency` | access_policy | pause_emergency | OP, SA | platform | Policy `ACTIVE` (pause) / `PAUSED` (resume); bắt buộc `reason`; SA chỉ qua break-glass | Không thay đổi nội dung policy (BR-FAE-019) | Không (thông báo Organizer ngay) | Có, mức cao |
| PERM-FAE-006 | `access_policy.read` | access_policy | read | ORG, OP, AN, AD, SA | theo assignment | — | Không lộ seed chưa reveal cho bất kỳ ai | Không | Không |
| PERM-FAE-007 | `draw_entry.register.own` | draw_entry | register | CU | own | Draw `REGISTRATION_OPEN`; email + điện thoại đã xác minh; tài khoản không khóa | 1 entry/draw/người (BR-FAE-006); rate limit (BR-FAE-020) | Không | Có |
| PERM-FAE-008 | `draw_entry.read.own` | draw_entry | read | CU | own | — | Không xem entry người khác | Không | Không |
| PERM-FAE-009 | `lottery_draw.execute` | lottery_draw | execute | ORG, OP | organization / platform | ORG: draw đúng trạng thái. OP: chỉ **retry** lần thực thi lỗi, cùng seed, cùng tập entry | Không ai chọn/đổi seed | Không | Có |
| PERM-FAE-010 | `lottery_draw.publish` | lottery_draw | publish | ORG | organization | Draw `DRAWN` | Sau publish: bất biến (BR-FAE-005) | Không | Có |
| PERM-FAE-011 | `lottery_draw.verify` | lottery_draw | verify | Tất cả | — | Draw `PUBLISHED`/`COMPLETED` | Chỉ pseudonym, không PII | Không | Không |
| PERM-FAE-012 | `policy_simulation.run` | policy_simulation | run | ORG, AN | organization / platform | ≤ 4 policy/run; hạn mức 20 run/ngày/tổ chức | Chỉ ghi schema `sim` (BR-FAE-015) | Không | Có |
| PERM-FAE-013 | `fairness_report.read` | fairness_report | read | ORG, OP, AN, AD, SA | theo assignment | — | Dữ liệu tổng hợp, ẩn cohort nhỏ (BR-FAE-017) | Không | Không |
| PERM-FAE-014 | `fair_access_audit.read` | fair_access_audit | read | ORG, OP, AD, SA | theo assignment | — | PII che (masked) | Không | Có (đọc audit cũng được ghi) |
| PERM-FAE-015 | `draw_entry.exclude` | draw_entry | exclude | OP | platform | Draw `REGISTRATION_OPEN`/`REGISTRATION_CLOSED` (trước `DRAWN`); có `reason` + `evidenceRef` | Không loại/khôi phục sau khi thực thi (BR-FAE-007) | Không | Có |
| PERM-FAE-016 | `quota_bucket.manage` | quota_bucket | manage | ORG | organization | Policy `DRAFT` | Σ capacity ≤ sức chứa tier (BR-FAE-011) | Không | Có |
| PERM-FAE-017 | `access_policy_template.manage` | access_policy_template | manage | SA | platform | Thay đổi chỉ áp dụng cho policy kích hoạt **sau** thời điểm đổi; gồm cả giới hạn mua mặc định nền tảng và trần `fae.max_override_tickets_per_event` | Không ảnh hưởng policy đã `SCHEDULED`/`ACTIVE` hay giới hạn đã `LOCKED` | Không | Có |
| PERM-FAE-018 | `purchase_limit.manage` | purchase_limit_policy | manage | ORG | organization | Event thuộc tổ chức; policy giới hạn `DRAFT`/`PUBLISHED`; chưa đợt nào mở bán (BR-FAE-027); trước mốc công khai (BR-FAE-037) | Không nới vượt trần nền tảng | Không | Có (diff) |
| PERM-FAE-019 | `purchase_allowance.read.own` | purchase_allowance | read | CU | own | — | Chỉ hạn mức của chính mình | Không | Không |
| PERM-FAE-020 | `purchase_entitlement.manage` | purchase_entitlement | manage | ORG | organization | `sales_phase` thuộc tổ chức, chưa kết thúc; thêm quyền chỉ trước khi đợt mở; thu hồi quyền chưa dùng bất kỳ lúc nào | Không xem được tài khoản ngoài danh sách đã nhập; kết quả ánh xạ chỉ dạng đếm | Không | Có |
| PERM-FAE-021 | `risk_assessment.read` | risk_assessment | read | OP, AD, SA | platform | — | Bằng chứng PII che một phần (email, số điện thoại); Organizer/Analyst không có quyền này (BR-FAE-040) | Không | Có (đọc hồ sơ được ghi) |
| PERM-FAE-022 | `risk_assessment.decide` | risk_assessment | decide | OP | platform | Assessment `OPEN`/`UNDER_REVIEW`; `reason` ≥ 20 ký tự; thời hạn ≤ 30 ngày (BR-FAE-032) | Không khóa tài khoản, không hủy đơn/vé (thuộc MOD-01/MOD-09) | Không | Có, mức cao |
| PERM-FAE-023 | `access_restriction.lift` | access_restriction | lift | OP, AD | platform | OP: hạn chế `ACTIVE`, có lý do; AD: chỉ khi xét lại khiếu nại (`ESCALATED`) | — | Không | Có |
| PERM-FAE-024 | `access_status.read.own` | access_restriction | read | CU | own | — | Chỉ lý do dạng phân loại, không thấy ngưỡng/trọng số | Không | Không |
| PERM-FAE-025 | `verification_challenge.respond.own` | verification_challenge | respond | CU | own | Hạn chế `VERIFICATION_REQUIRED` `ACTIVE`, thử thách chưa hết hạn | Tối đa 5 lần sai mỗi thử thách | Không | Có |
| PERM-FAE-026 | `access_appeal.create.own` | access_appeal | create | CU | own | Quyết định thuộc chính mình; trong thời hạn; chưa có khiếu nại mở (BR-FAE-033); xem xét lại chỉ một lần | — | Không | Có |
| PERM-FAE-027 | `access_appeal.read.own` | access_appeal | read | CU | own | — | Không thấy danh tính người xét | Không | Không |
| PERM-FAE-028 | `access_appeal.review` | access_appeal | review | OP, AD | platform | OP: khiếu nại `SUBMITTED`/`UNDER_REVIEW`, không phải người ra quyết định gốc; AD: chỉ `ESCALATED`, không phải người xét lần 1 (BR-FAE-034) | Không đổi kết quả bốc thăm đã công bố (BR-FAE-005) | Không | Có |
| PERM-FAE-029 | `risk_rule_set.manage` | risk_rule_set | manage | AD, SA | platform | AD: tạo phiên bản `DRAFT`, kích hoạt phiên bản đã được người khác rà soát (người kích hoạt ≠ người tạo); SA: Allow | Không áp dụng hồi tố cho quyết định đã có (BR-FAE-029) | Không (rà soát chéo trong module) | Có (diff) |
| PERM-FAE-030 | `fairness_analytics.compare` | fairness_report | compare | ORG, OP, AN, AD, SA | theo assignment | Chỉ policy `CLOSED`/run `COMPLETED` trong phạm vi | Dữ liệu tổng hợp, ẩn cohort nhỏ (BR-FAE-017) | Không | Không |

## 3. Separation of Duties áp dụng

| Quy tắc | Áp dụng tại FAE |
|---|---|
| SOD-07 | PERM-FAE-003 chỉ khi DRAFT; PERM-FAE-005 là ngoại lệ duy nhất khi đang bán (tạm dừng, không sửa nội dung) |
| Tách người cấu hình – người loại entry | Organizer cấu hình và công bố nhưng **không** loại entry (tránh xung đột lợi ích); Operator loại entry nhưng không cấu hình/công bố |
| role-overview §5 | Không role nào có permission sửa `draw_entries.outcome/rank` sau `PUBLISHED`; không tồn tại API cho việc này |
| Tách người ra quyết định – người xét khiếu nại | BR-FAE-034: Operator xét khiếu nại ≠ người áp hạn chế; Admin xét lại ≠ người xét lần 1 |
| Tách người tạo – người kích hoạt bộ luật rủi ro | PERM-FAE-029: Admin kích hoạt phiên bản `risk_rule_sets` do người khác tạo |
| Ranh giới FAE – MOD-01 | FAE chỉ hạn chế tạm thời trong phạm vi mua vé (≤ 30 ngày); khóa tài khoản là quyền của MOD-01 |

## 4. Kiểm tra truy cập

Thứ tự theo role-overview §2.4: Authentication → Permission → Scope (organization của event) → State guard (trạng thái policy/draw) → Invariant/BR (DB trigger chặn sửa kết quả) → Audit.
