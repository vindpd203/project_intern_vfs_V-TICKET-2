# Roles & Permissions — MOD-02 EVT

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). EVT **sở hữu** resource `event`, `venue`, `performance`, `sales`, `ticket_tier`, `inventory_quota`, `event_policy`, `sales_phase`, `event_report`; bổ sung theo đặc tả v2: `event_content` (media, nghệ sĩ, nhà tài trợ, điều khoản), `event_category`, `event_favorite`, `organizer_follow`, `sale_subscription`, `venue_schedule`, `invitation`, `promotion`, `voucher`, `promotion_stats`.
> Thứ tự kiểm tra: Authentication → Permission → Scope (`ScopeResolver` của EVT: event/performance/venue → organization) → State guard (state machine) → Invariant (INV-008, INV-009 qua MAP/BKG) → Audit.

## 1. Ma trận Action × Role

Cột: G=GUEST, CU=CUSTOMER, OR=ORGANIZER, VM=VENUE_MANAGER, ST=STAFF, AC=ACCOUNTANT, OP=OPERATOR, AN=ANALYST, AD=ADMIN, SA=SUPER_ADMIN.

| PERM | Action | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-EVT-001 | Xem sự kiện công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-EVT-002 | Tạo sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-003 | Sửa sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-004 | Sao chép sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-005 | Nộp duyệt | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-006 | Duyệt/từ chối sự kiện | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-EVT-007 | Công khai sự kiện | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-008 | Hoãn / dời lịch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-009 | Khởi tạo hủy sự kiện/suất | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Approval Required | Approval Required |
| PERM-EVT-010 | Phê duyệt yêu cầu hủy | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-EVT-011 | Kết thúc sự kiện thủ công | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-012 | Xem sự kiện nội bộ (mọi trạng thái) | Deny | Deny | Organization | Organization | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-EVT-013 | Xem sự kiện toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-EVT-014 | Quản lý địa điểm | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-015 | Xem địa điểm | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-016 | Quản lý suất diễn | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-017 | Xem suất được phân công | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-018 | Mở/tạm dừng/tiếp tục/đóng bán | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-EVT-019 | Tạm dừng bán khẩn cấp | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-EVT-020 | Quản lý hạng vé & phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-021 | Quản lý số lượng & holdback | Deny | Deny | Organization | Conditional | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-022 | Sửa chính sách bán/hoàn tiền | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-023 | Xem chính sách (nội bộ, mọi phiên bản) | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-024 | Quản lý đợt mở bán | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-025 | Xem báo cáo sự kiện của tổ chức | Deny | Deny | Organization | Conditional | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-EVT-026 | Xem báo cáo sự kiện toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |
| PERM-EVT-027 | Đặt/gỡ sự kiện nổi bật trang chủ | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-EVT-028 | Yêu thích sự kiện | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-029 | Theo dõi Ban tổ chức | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-030 | Đăng ký thông báo mở bán | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-031 | Quản lý nội dung, media, nghệ sĩ, nhà tài trợ, điều khoản | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-032 | Quản lý danh mục sự kiện | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-EVT-033 | Quản lý lịch địa điểm (thiết lập, bảo trì, giữ chỗ) | Deny | Deny | Organization | Venue | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-034 | Quản lý kho vé mời và phát hành vé mời | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-035 | Cấu hình chương trình khuyến mãi và voucher | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-036 | Phê duyệt khuyến mãi ngân sách lớn | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-EVT-037 | Xem thống kê khuyến mãi | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |

> Ghi chú: Admin/Super Admin **không** có quyền sửa nội dung, giá, sức chứa hay công khai sự kiện của tổ chức (Deny ở PERM-EVT-002..005, 007, 016, 020..024) — vai trò của họ là kiểm soát (duyệt, phê duyệt hủy), không vận hành thay BTC. Tương tự Deny ở PERM-EVT-031, 033..035. `Own` ở PERM-EVT-028..030: mọi người dùng đã đăng nhập chỉ thao tác trên bản ghi của chính mình.
> Từ đặc tả v2, quyết định duyệt (PERM-EVT-006, 010, 036) được thực hiện qua engine phê duyệt chung của MOD-01; permission của EVT là điều kiện để engine giao request cho người duyệt (BR-EVT-035).

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | event | read | Mọi role | — | Trạng thái công khai theo BR-EVT-036 (ARCHIVED → 404) | Không trả `version`, số liệu nội bộ, chính sách bán chi tiết ngoài phần công khai | — | Không |
| PERM-EVT-002 | `event.create.organization` | event | create | ORGANIZER | Organization | Tổ chức ACTIVE (BR-EVT-001) | ≤ 200 DRAFT/tổ chức | — | Có |
| PERM-EVT-003 | `event.update.organization` | event | update | ORGANIZER | Organization | Theo ma trận BR-EVT-004 | Không sửa khi PENDING_REVIEW/COMPLETED/CANCELLED | — | Có |
| PERM-EVT-004 | `event.copy.organization` | event | copy | ORGANIZER | Organization | Nguồn thuộc tổ chức | — | — | Có |
| PERM-EVT-005 | `event.submit.organization` | event | submit | ORGANIZER | Organization | Checklist BR-EVT-002 | — | Kích hoạt duyệt PERM-EVT-006 | Có |
| PERM-EVT-006 | `event.review.platform` | event | approve/reject | ADMIN, SUPER_ADMIN | Platform | Conditional: không là thành viên tổ chức (SOD-03); `subjectVersion` = version hiện tại | Lý do bắt buộc khi từ chối | Quyết định qua engine MOD-01 (approval request `EVENT_REVIEW`) | Có |
| PERM-EVT-007 | `event.publish.organization` | event | publish | ORGANIZER | Organization | Conditional: event APPROVED, tổ chức ACTIVE, BR-EVT-014 | — | Đã duyệt trước (PERM-EVT-006) | Có |
| PERM-EVT-008 | `event.postpone.organization` | event, performance | postpone/reschedule | ORGANIZER | Organization | BR-EVT-016 | Không đổi venue/seat map | — | Có |
| PERM-EVT-009 | `event.cancel.request` | event, performance | cancel | ORGANIZER (Organization); ADMIN, SUPER_ADMIN (Platform, lý do vi phạm chính sách) | Organization / Platform | Không có đơn PAID → hiệu lực ngay (chỉ với ORGANIZER); có đơn PAID hoặc người khởi tạo là ADMIN/SA → cần phê duyệt | `confirmationText`, `Idempotency-Key` | **Approval Required** (PERM-EVT-010) theo BR-EVT-018 | Có |
| PERM-EVT-010 | `event.cancel.approve` | event_cancellation_request | approve/reject | ADMIN, SUPER_ADMIN | Platform | Conditional: ≠ người khởi tạo; không là thành viên tổ chức (SOD-03) | — | — | Có |
| PERM-EVT-011 | `event.complete.organization` | event, performance | complete | ORGANIZER | Organization | `now ≥ endAt` | — | — | Có |
| PERM-EVT-012 | `event.read.organization` | event | read | OR, VM, AC, AN | Organization (VM scope VENUE: chỉ sự kiện tại venue đó) | — | AN: không thấy dữ liệu cá nhân | — | Không |
| PERM-EVT-013 | `event.read.platform` | event | read | OP, AD, SA | Platform | — | — | — | Không |
| PERM-EVT-014 | `venue.manage.organization` | venue | create/update/archive | ORGANIZER, VENUE_MANAGER | Organization / Venue | Tổ chức ACTIVE; VM scope VENUE chỉ sửa venue đó, không tạo mới | Không lưu trữ khi đang dùng (BR-EVT-024) | — | Có |
| PERM-EVT-015 | `venue.read.organization` | venue | read | OR, VM, AC, AN (Organization); ST (Assigned: venue của suất được phân công); OP, AD, SA (Allow) | Organization / Assigned / Platform | — | — | — | Không |
| PERM-EVT-016 | `performance.manage.organization` | performance | create/update/delete | ORGANIZER | Organization | BR-EVT-006..008 | Xóa chỉ khi chưa từng mở bán | — | Có |
| PERM-EVT-017 | `performance.read.assigned` | performance | read | ST (Assigned); OR, VM, AC, AN (Organization); OP, AD, SA (Allow) | Assigned / Organization / Platform | ST: assignment chưa hết hạn | ST chỉ thấy giờ, cổng, trạng thái | — | Không |
| PERM-EVT-018 | `sales.control.organization` | performance | pause/resume/close | ORGANIZER (Organization); OPERATOR Conditional | Organization / Platform | OP: chỉ **resume** suất do chính Operator tạm dừng khẩn cấp, có lý do | Không mở bán trước `startsAt` của đợt; không mở lại suất SALES_CLOSED | — | Có |
| PERM-EVT-019 | `sales.pause.platform` | performance | emergency_pause | OPERATOR | Platform | Conditional: lý do 10..500 ký tự, gắn `incidentId?` | Chỉ tạm dừng, không đóng/hủy | — | Có + thông báo Organizer |
| PERM-EVT-020 | `ticket_tier.manage.organization` | ticket_tier | create/update/delete/allocate | ORGANIZER | Organization | BR-EVT-009, BR-EVT-027 | Không xóa hạng có ghế HELD/SOLD | — | Có |
| PERM-EVT-021 | `inventory_quota.manage.organization` | inventory_quota | update/holdback | ORGANIZER (Organization); VENUE_MANAGER Conditional | Organization / Venue | VM: chỉ holdback lý do `PRODUCTION` tại venue của mình | BR-EVT-010 | — | Có |
| PERM-EVT-022 | `event_policy.manage.organization` | event_policy | update | ORGANIZER | Organization | BR-EVT-011, BR-EVT-012, BR-EVT-015 | Không sửa phiên bản cũ | — | Có |
| PERM-EVT-023 | `event_policy.read.organization` | event_policy | read | OR, VM, AC, AN (Organization); OP, AD, SA (Allow) | Organization / Platform | — | — | — | Không |
| PERM-EVT-024 | `sales_phase.manage.organization` | sales_phase | create/update/delete | ORGANIZER | Organization | BR-EVT-013 | Đợt ACTIVE chỉ được kéo dài | — | Có |
| PERM-EVT-025 | `event_report.read.organization` | event_report | read/export | OR, AC, AN (Organization); VM Conditional | Organization | VM: chỉ tỷ lệ lấp đầy & check-in, không doanh thu | Không PII; export được audit | — | Có (export) |
| PERM-EVT-026 | `event_report.read.platform` | event_report | read | OP, AD, SA (Allow); AC, AN Conditional | Platform | AC/AN: chỉ khi assignment scope PLATFORM | Không PII | — | Có (export) |
| PERM-EVT-027 | `event.feature.platform` | event | feature/unfeature | ADMIN, SUPER_ADMIN | Platform | Sự kiện ở trạng thái công khai, tổ chức ACTIVE (BR-EVT-036) | ≤ 12 sự kiện nổi bật cùng lúc | — | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | event_favorite | create/delete/read | Mọi role đã đăng nhập (CU chính) | Own | Sự kiện công khai (BR-EVT-038) | ≤ 1.000 bản ghi | — | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | organizer_follow | create/delete/read | Mọi role đã đăng nhập (CU chính) | Own | Tổ chức ACTIVE (BR-EVT-038) | ≤ 500 bản ghi | — | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | sale_subscription | create/delete/read | Mọi role đã đăng nhập (CU chính) | Own | Còn đợt mở bán tương lai (BR-EVT-039) | 1 đăng ký ACTIVE/(event, performance) | — | Không |
| PERM-EVT-031 | `event_content.manage.organization` | event_content | create/update/delete | ORGANIZER | Organization | BR-EVT-040, 042, 043; ma trận chỉnh sửa BR-EVT-004 | Không tăng `minAge` sau khi bán | — | Có |
| PERM-EVT-032 | `event_category.manage.platform` | event_category | create/update/deactivate | ADMIN, SUPER_ADMIN | Platform | BR-EVT-041 | Không xóa cứng | — | Có |
| PERM-EVT-033 | `venue_schedule.manage.venue` | venue_schedule | create/cancel/read | ORGANIZER (Organization); VENUE_MANAGER (Venue) | Organization / Venue | BR-EVT-045 | Bảo trì theo khu trùng suất đang bán cần xác nhận ảnh hưởng | — | Có |
| PERM-EVT-034 | `invitation.manage.organization` | invitation | reserve/issue/revoke/read | ORGANIZER | Organization | BR-EVT-049; kho mời ≤ tỷ lệ cấu hình | `Idempotency-Key` khi phát hành | — | Có |
| PERM-EVT-035 | `promotion.manage.organization` | promotion, voucher | create/update/submit/suspend/end/cancel | ORGANIZER | Organization | BR-EVT-055..057 | Khóa ưu đãi sau lượt dùng đầu tiên | Ngân sách lớn → PERM-EVT-036 (BR-EVT-059) | Có |
| PERM-EVT-036 | `promotion.approve.organization` | promotion | approve/reject | ACCOUNTANT | Organization | Conditional: ≠ người tạo/gửi chương trình; quyết định qua engine MOD-01 (`PROMOTION_BUDGET`) | Lý do bắt buộc khi từ chối | — | Có |
| PERM-EVT-037 | `promotion_stats.read.organization` | promotion_stats | read/export | OR, AC, AN (Organization); OP, AD, SA (Platform) | Organization / Platform | BR-EVT-058 | Không PII | — | Có (export) |

## 3. Nguyên tắc áp dụng trong EVT

| Nguyên tắc | Hiện thực |
|---|---|
| Admin/Super Admin không bypass invariant | Không API giảm sức chứa dưới HELD+SOLD (INV-009), không đổi seat map của suất đã mở bán (INV-008), không "khôi phục" sự kiện CANCELLED |
| SOD-03 | PERM-EVT-006, PERM-EVT-010 kiểm tra membership qua MOD-01 ACC; engine phê duyệt MOD-01 thực thi điều kiện người duyệt ≠ người khởi tạo (kể cả PERM-EVT-036) |
| Tách khởi tạo – phê duyệt hủy | BR-EVT-018: người phê duyệt ≠ người khởi tạo |
| Least privilege | VM chỉ holdback `PRODUCTION`; Staff chỉ thấy suất được phân công; Analyst không thấy PII |
| Operator | Chỉ tạm dừng khẩn cấp/tiếp tục suất do mình tạm dừng; không sửa cấu hình bán (SOD-07 tinh thần: không đổi luật khi đang bán) |
