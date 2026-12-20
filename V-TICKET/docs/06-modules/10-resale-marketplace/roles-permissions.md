# Roles & Permissions — MOD-10 Resale Marketplace (RSL)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Thứ tự kiểm tra: Authentication → Permission → Scope → State guard → Invariant → Audit.
> **Admin/Super Admin không vượt invariant**: không có quyền ép chuyển vé, sửa giá listing của người khác, sửa bút toán escrow, xóa tranh chấp (BR-RSL-029).

## 1. Ma trận Action × Role

Viết tắt: GU Guest · CU Customer · OR Organizer · VM Venue Manager · ST Staff · AC Accountant · OP Operator · AN Analyst · AD Admin · SA Super Admin.

| Action (PERM) | GU | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|
| Tạo listing (PERM-RSL-001) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Hủy listing (PERM-RSL-002) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Sửa giá listing (PERM-RSL-003) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Tìm kiếm listing (PERM-RSL-004) | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| Xem listing của mình (PERM-RSL-005) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Xem listing theo sự kiện (PERM-RSL-006) | Deny | Deny | Organization | Deny | Deny | Organization | Conditional | Deny | Allow | Allow |
| Cấu hình resale sự kiện (PERM-RSL-007) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| Cấu hình trần nền tảng (PERM-RSL-008) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| Mua listing (PERM-RSL-009) | Deny | Conditional | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Xem giao dịch của mình (PERM-RSL-010) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Hủy giao dịch chưa thanh toán (PERM-RSL-011) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Xem giao dịch toàn phạm vi (PERM-RSL-012) | Deny | Deny | Deny | Deny | Deny | Organization | Conditional | Deny | Conditional | Conditional |
| Xem escrow (PERM-RSL-013) | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Allow |
| Mở tranh chấp (PERM-RSL-014) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Xem tranh chấp (PERM-RSL-015) | Deny | Own | Deny | Deny | Deny | Conditional | Deny | Deny | Allow | Allow |
| Xử lý tranh chấp (PERM-RSL-016) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| Duyệt hoàn tiền tranh chấp (PERM-RSL-017) | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| Xem saga (PERM-RSL-018) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| Phục hồi saga (PERM-RSL-019) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| Báo cáo resale tổng hợp (PERM-RSL-020) | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Conditional | Allow | Allow |
| Kiểm tra điều kiện chuyển nhượng (PERM-RSL-021) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Xem hồ sơ rủi ro đầu cơ (PERM-RSL-022) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| Xử lý hồ sơ rủi ro / tạm ngừng giao dịch (PERM-RSL-023) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú:
- Organizer, Staff, Accountant… khi **tự mua/bán vé** dùng quyền của role `CUSTOMER` (một người nhiều role), không dùng quyền tổ chức.
- "Organization" với Accountant/Analyst nghĩa là assignment cấp tổ chức; Accountant/Analyst cấp nền tảng được mở rộng tương ứng (scope PLATFORM).
- PERM-RSL-007/008 bao gồm cả khối chính sách chuyển nhượng (FEAT-RSL-015) mà MOD-09 áp dụng cho chuyển nhượng/tặng; PERM-RSL-020 dùng cho dashboard chuyển nhượng (FEAT-RSL-018) ở scope Organization (Organizer, Accountant) hoặc Platform (Admin, Super Admin).
- Phê duyệt hoàn tiền tranh chấp (PERM-RSL-017) được thực hiện trên engine phê duyệt MOD-01; PERM-RSL-017 là quyền mà approval policy `RESALE_DISPUTE_REFUND` yêu cầu ở người duyệt.
- Super Admin `Conditional` cho PERM-RSL-016/019/023: chỉ qua break-glass (lý do, ≤ 60 phút, cảnh báo Super Admin khác) theo [role-overview §5](../../05-roles-permissions/role-overview.md).

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-RSL-001 | `resale_listing.create.own` | resale_listing | create | CUSTOMER | Own | Vé thuộc mình, eligible (BR-RSL-001..003, 027, 032) | Không tạo hộ người khác | — | Có |
| PERM-RSL-002 | `resale_listing.cancel.own` | resale_listing | cancel | CUSTOMER | Own | Listing `ACTIVE` | Không hủy `RESERVED` | — | Có |
| PERM-RSL-003 | `resale_listing.update.own` | resale_listing | update | CUSTOMER | Own | Listing `ACTIVE`, giá ≤ trần hiện hành | Chỉ trường `priceVnd` | — | Có |
| PERM-RSL-004 | `resale_listing.list` | resale_listing | list | Mọi role (kể cả GUEST) | — | Sự kiện bật resale | Không trả PII người bán (BR-RSL-033) | — | Không |
| PERM-RSL-005 | `resale_listing.read.own` | resale_listing | read | CUSTOMER | Own | — | — | — | Không |
| PERM-RSL-006 | `resale_listing.read.organization` | resale_listing | read | ORGANIZER, ACCOUNTANT, OPERATOR, ADMIN, SUPER_ADMIN | Organization / Platform | Operator: chỉ khi có incident/support case đang mở | Người bán hiển thị dạng che (masked) | — | Có (Operator, Admin) |
| PERM-RSL-007 | `resale_policy.update.organization` | resale_policy | update | ORGANIZER | Organization | Sự kiện thuộc tổ chức, chưa kết thúc | Ratio ≤ trần nền tảng (BR-RSL-005) | — | Có |
| PERM-RSL-008 | `resale_policy.update.platform` | resale_policy | update | SUPER_ADMIN | Platform | — | 1.00 ≤ ratio ≤ 2.00 | — | Có + cảnh báo |
| PERM-RSL-009 | `resale_listing.purchase` | resale_listing | purchase | CUSTOMER | Own | Buyer ≠ seller (BR-RSL-008), dưới giới hạn (BR-RSL-026) | — | — | Có |
| PERM-RSL-010 | `resale_transaction.read.own` | resale_transaction | read | CUSTOMER | Own | Là buyer hoặc seller | Bên kia hiển thị masked | — | Không |
| PERM-RSL-011 | `resale_transaction.cancel.own` | resale_transaction | cancel | CUSTOMER | Own | Là buyer, giao dịch `PAYMENT_PENDING` | — | — | Có |
| PERM-RSL-012 | `resale_transaction.read` | resale_transaction | read | ACCOUNTANT, OPERATOR, ADMIN, SUPER_ADMIN | Organization / Platform | Operator/Admin/SA: dữ liệu masked; xem đầy đủ chỉ khi gắn support case | — | — | Có |
| PERM-RSL-013 | `resale_escrow.read` | resale_escrow | read | ACCOUNTANT, SUPER_ADMIN | Organization / Platform | — | Chỉ đọc | — | Có |
| PERM-RSL-014 | `dispute.create.own` | dispute | create | CUSTOMER | Own | Là một bên, trong cửa sổ (BR-RSL-020) | 1 tranh chấp mở/giao dịch | — | Có |
| PERM-RSL-015 | `dispute.read` | dispute | read | CUSTOMER (Own), ACCOUNTANT (Conditional), ADMIN, SUPER_ADMIN | Own / Platform | Accountant: chỉ tranh chấp `PENDING_APPROVAL` hoặc đã có quyết định tài chính | — | — | Có (role nền tảng) |
| PERM-RSL-016 | `dispute.resolve` | dispute | resolve | ADMIN, SUPER_ADMIN (break-glass) | Platform | Không phải một bên, không là thành viên tổ chức BTC (BR-RSL-021) | Không tự duyệt hoàn tiền ≥ ngưỡng | Accountant khi ≥ ngưỡng | Có |
| PERM-RSL-017 | `dispute.refund.approve` | dispute | approve | ACCOUNTANT | Organization / Platform | Người duyệt ≠ người quyết định (BR-RSL-022, SOD-01) | Chỉ approve/reject, không đổi số tiền | — | Có |
| PERM-RSL-018 | `resale_saga.read` | resale_saga | read | OPERATOR, ADMIN, SUPER_ADMIN | Platform | — | Masked PII | — | Không |
| PERM-RSL-019 | `resale_saga.recover` | resale_saga | recover | OPERATOR, SUPER_ADMIN (break-glass) | Platform | `COMPENSATE` chỉ trước SWAP (BR-RSL-016) | Không đổi số tiền, không chọn người nhận | — | Có + lý do |
| PERM-RSL-020 | `resale_report.read.organization` | resale_report | read | ORGANIZER, ACCOUNTANT, ANALYST (Conditional), ADMIN, SUPER_ADMIN | Organization / Platform | Analyst: chỉ số liệu tổng hợp, nhóm ≥ 10 giao dịch | Không có danh tính | — | Không |
| PERM-RSL-021 | `transfer_eligibility.read.own` | transfer_eligibility | read | CUSTOMER | Own | Vé thuộc người gọi | Không trả tín hiệu đầu cơ, chỉ mã lý do `ACCOUNT_RESTRICTED` | — | Không |
| PERM-RSL-022 | `resale_risk_case.read` | resale_risk_case | read | ADMIN, SUPER_ADMIN; OPERATOR (Conditional) | Platform | Operator: chỉ khi gắn incident/support case đang mở, dữ liệu masked | Tín hiệu ngoài (AIM, FAE) chỉ hiển thị mã và điểm, không hiển thị feature thô | — | Có |
| PERM-RSL-023 | `resale_risk_case.manage` | resale_risk_case | suspend / clear / confirm / create | ADMIN; SUPER_ADMIN (break-glass) | Platform | Không là một bên của giao dịch trong hồ sơ, không là thành viên tổ chức BTC liên quan (BR-RSL-043) | Không đổi số tiền, không đảo giao dịch đã SWAP | — | Có + lý do |

## 3. Separation of Duties áp dụng

| Quy tắc | Áp dụng trong RSL | BR |
|---|---|---|
| SOD-01 | Admin quyết định hoàn tiền tranh chấp ≠ Accountant duyệt | BR-RSL-022 |
| SOD-03 (tương tự) | Admin là thành viên tổ chức BTC hoặc là một bên của giao dịch không được xử lý tranh chấp | BR-RSL-021 |
| SOD-05 | Staff không có quyền nào trên listing/giao dịch (chỉ thấy kết quả quét vé `VOIDED`) | — |
| Riêng RSL | Operator phục hồi saga nhưng không quyết định tranh chấp; Admin xử lý tranh chấp nhưng không phục hồi saga | BR-RSL-016 |
| SOD-03 (tương tự) | Admin là một bên hoặc thành viên tổ chức BTC không xử lý hồ sơ rủi ro đầu cơ liên quan | BR-RSL-043 |

## 4. Những việc không role nào được làm

- Gán vé cho người mua mà không có thanh toán `SUCCEEDED` (không có endpoint "force transfer").
- Sửa `price_vnd` của listing người khác; sửa `fee_vnd`, `payout_vnd` của giao dịch đã tính.
- Sửa/xóa `journal_entries` escrow (INV-003) — điều chỉnh qua giao dịch bù trừ MOD-20.
- Xóa tranh chấp hoặc audit log (INV-013).
- Đảo một giao dịch đã hoán đổi vé để "phạt" đầu cơ, hoặc tịch thu payout ngoài luồng tranh chấp/hoàn tiền đã định nghĩa (BR-RSL-043).
- Bỏ qua chính sách chuyển nhượng khi chuyển/tặng vé thay khách (BR-RSL-036).
