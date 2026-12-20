# Roles & Permissions — MOD-08 Wallet & Payment (PAY)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Giá trị ô: Allow / Deny / Own / Assigned / Organization / Conditional / Approval Required.
> Quyền `Own` của mọi tài khoản đến từ role `CUSTOMER` gán ngầm; cột của role khác chỉ thể hiện quyền **của chính role đó** (`Deny¹`, chú thích dưới ma trận).
> **Không role nào** (kể cả Admin/Super Admin) có quyền sửa/xóa posting, tạo payment không có đơn, hoàn vượt số đã trả, hay làm âm ví khách (INV-003/004/005/015).

## 1. Ma trận quyền (Action × 10 role)

| PERM | Code | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-PAY-001 | `wallet.read.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-002 | `wallet.topup.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-003 | `payment.create.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-004 | `payment.read.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-005 | `payment.read.organization` | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-006 | `payment.read.platform` | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-PAY-007 | `payment.recover` | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-PAY-008 | `refund.request.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-009 | `refund.create` | Deny | Deny | Approval Required | Deny | Deny | Approval Required | Approval Required | Deny | Approval Required | Deny |
| PERM-PAY-010 | `refund.approve` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-011 | `refund.read.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-012 | `refund.read` | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Deny |
| PERM-PAY-013 | `refund_batch.create` | Deny | Deny | Deny | Deny | Deny | Organization | Allow | Deny | Deny | Deny |
| PERM-PAY-014 | `refund_batch.approve` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-015 | `refund_batch.control` | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Deny |
| PERM-PAY-016 | `escrow.read` | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-017 | `escrow.freeze` | Deny | Deny | Deny | Deny | Deny | Organization | Conditional | Deny | Deny | Deny |
| PERM-PAY-018 | `fee_policy.read` | Deny | Deny | Organization | Deny | Deny | Allow | Deny | Deny | Allow | Allow |
| PERM-PAY-019 | `fee_policy.update` | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-PAY-020 | `ledger.read` | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-021 | `reconciliation.run` | Deny | Deny | Deny | Deny | Deny | Allow | Allow | Deny | Deny | Deny |
| PERM-PAY-022 | `reconciliation.read` | Deny | Deny | Deny | Deny | Deny | Allow | Allow | Deny | Deny | Deny |
| PERM-PAY-023 | `reconciliation_item.resolve` | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny | Deny |
| PERM-PAY-024 | `reconciliation_item.approve` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-025 | `wallet.read` | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Conditional | Deny |
| PERM-PAY-026 | `wallet.lock` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Deny |
| PERM-PAY-027 | `cancellation_fee_policy.update` | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PAY-028 | `ledger.manage` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-029 | `revenue.read` | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Conditional | Deny | Deny |
| PERM-PAY-030 | `settlement.create` | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-031 | `settlement.read` | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-032 | `settlement.approve` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-033 | `settlement.payout` | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-034 | `finance_export.create` | Deny | Deny | Conditional | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-035 | `payment.orphan.resolve` | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Deny |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú scope Accountant: Accountant cấp **tổ chức** chỉ thấy dữ liệu của tổ chức (`Organization`); Accountant cấp **nền tảng** (`scope_type=PLATFORM`) được áp dụng trên toàn nền tảng cho cùng permission. Đối soát (`PERM-PAY-021..024`) của Accountant tổ chức giới hạn trong phạm vi tổ chức.

API báo giá phí (API-PAY-019) và xem chính sách phí hủy của sự kiện đã công bố (API-PAY-046) là public (không cần permission), có rate limit — để Guest thấy phí trên trang sự kiện.

Phê duyệt (đặc tả v2): PERM-PAY-010 `refund.approve`, PERM-PAY-014 `refund_batch.approve` và PERM-PAY-032 `settlement.approve` được **engine phê duyệt MOD-01** dùng để xác định người duyệt đủ tư cách; quyết định duyệt diễn ra trong engine, PAY kiểm tra lại SoD khi áp dụng (BR-PAY-044). Permission tạo/duyệt approval request của engine do MOD-01 định nghĩa.

PERM-PAY-001..024 từ vòng 1; PERM-PAY-025..035 bổ sung theo đặc tả v2.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-PAY-001 | `wallet.read.own` | wallet | read | CUSTOMER | Own | Ví của chính user | — | — | Không |
| PERM-PAY-002 | `wallet.topup.own` | wallet | topup | CUSTOMER | Own | `payment.simulated_topup_enabled=true`; hạn mức BR-PAY-011 | Chỉ provider giả lập | — | Có (số tiền) |
| PERM-PAY-003 | `payment.create.own` | payment | create | CUSTOMER | Own | Đơn của chính user, `PENDING_PAYMENT`, BR-PAY-008 | Không truyền amount | — | Có |
| PERM-PAY-004 | `payment.read.own` | payment | read | CUSTOMER | Own | — | — | — | Không |
| PERM-PAY-005 | `payment.read.organization` | payment | read | ORGANIZER, ACCOUNTANT (org) | Organization | Đơn thuộc sự kiện của tổ chức | Organizer thấy tên/email khách dạng che | — | Không |
| PERM-PAY-006 | `payment.read.platform` | payment | read | ACCOUNTANT (platform), OPERATOR, ADMIN, SUPER_ADMIN | Platform | Accountant platform: đầy đủ; Operator/Admin: PII che, cần `supportCaseId` hoặc `incidentId`; Super Admin: chỉ qua break-glass | Không xuất hàng loạt | — | Có (lý do truy cập) |
| PERM-PAY-007 | `payment.recover` | payment | recover | OPERATOR | Platform | Payment `PENDING` > timeout hoặc refund `FAILED` | Không đổi số tiền, chỉ hỏi lại provider/lên lịch retry | — | Có |
| PERM-PAY-008 | `refund.request.own` | refund | request | CUSTOMER | Own | Trong refund window (BR-PAY-017), vé chưa check-in | 1 yêu cầu mở/đơn | Theo ngưỡng BR-PAY-015 | Có |
| PERM-PAY-009 | `refund.create` | refund | create | ORGANIZER, ACCOUNTANT, OPERATOR, ADMIN | Organization (Organizer, Accountant org) / Platform | `note` bắt buộc; Admin chỉ với `DISPUTE` | Không tự duyệt (SOD-01) | Luôn cần Accountant duyệt (thủ công) | Có |
| PERM-PAY-010 | `refund.approve` | refund | approve | ACCOUNTANT | Organization / Platform | Refund `PENDING_APPROVAL` trong scope; người duyệt ≠ người tạo (SOD-01) | Không vượt INV-005 | — | Có |
| PERM-PAY-011 | `refund.read.own` | refund | read | CUSTOMER | Own | — | — | — | Không |
| PERM-PAY-012 | `refund.read` | refund | read | ORGANIZER, ACCOUNTANT, OPERATOR, ADMIN | Organization / Platform | Operator/Admin: PII che | — | — | Không |
| PERM-PAY-013 | `refund_batch.create` | refund_batch | create | ACCOUNTANT, OPERATOR | Organization / Platform | Nguồn hợp lệ (suất hủy, recovery plan duyệt, danh sách ≤ 10.000) | — | Cần PERM-PAY-014 | Có |
| PERM-PAY-014 | `refund_batch.approve` | refund_batch | approve | ACCOUNTANT | Organization / Platform | Người duyệt ≠ người tạo (SOD-01); batch tự động do hệ thống tạo: Accountant bất kỳ trong scope | — | — | Có |
| PERM-PAY-015 | `refund_batch.control` | refund_batch | pause/resume/retry | OPERATOR (đủ), ACCOUNTANT (chỉ `pause`) | Platform / Organization | Batch `RUNNING/PAUSED/COMPLETED_WITH_ERRORS` | Không đổi danh sách đơn sau khi duyệt | — | Có |
| PERM-PAY-016 | `escrow.read` | escrow | read | ORGANIZER, ACCOUNTANT | Organization | — | Organizer không thấy posting chi tiết | — | Không |
| PERM-PAY-017 | `escrow.freeze` | escrow | freeze/unfreeze | ACCOUNTANT (freeze + unfreeze), OPERATOR (chỉ freeze) | Organization / Platform | Operator: chỉ khi có incident mở của suất diễn (MOD-12) | Unfreeze chỉ Accountant | — | Có |
| PERM-PAY-018 | `fee_policy.read` | fee_policy | read | ORGANIZER (policy áp cho tổ chức mình), ACCOUNTANT, ADMIN, SUPER_ADMIN | Organization / Platform | — | — | — | Không |
| PERM-PAY-019 | `fee_policy.update` | fee_policy | update | SUPER_ADMIN | Platform | `effectiveFrom` ≥ now + 1 giờ | Không hồi tố (BR-PAY-019) | — | Có (giá trị cũ/mới) |
| PERM-PAY-020 | `ledger.read` | ledger | read | ACCOUNTANT | Organization / Platform | Accountant tổ chức: tài khoản escrow/payable của tổ chức | Không có action ghi | — | Không |
| PERM-PAY-021 | `reconciliation.run` | reconciliation | run | ACCOUNTANT, OPERATOR | Organization / Platform | Không có run trùng phạm vi | — | — | Có |
| PERM-PAY-022 | `reconciliation.read` | reconciliation | read | ACCOUNTANT, OPERATOR | Organization / Platform | Operator: không thấy PII | — | — | Không |
| PERM-PAY-023 | `reconciliation_item.resolve` | reconciliation_item | propose | ACCOUNTANT | Organization / Platform | Item `OPEN` | Hành động chỉ trong tập cho phép (không "sửa trực tiếp") | Cần PERM-PAY-024 | Có |
| PERM-PAY-024 | `reconciliation_item.approve` | reconciliation_item | approve | ACCOUNTANT | Organization / Platform | Người duyệt ≠ người đề xuất (tương tự SOD-06) | — | — | Có |
| PERM-PAY-025 | `wallet.read` | wallet | read | ACCOUNTANT (platform), OPERATOR, ADMIN | Platform | Accountant platform: đầy đủ số dư/giao dịch; Operator/Admin: PII che, bắt buộc `supportCaseId` (MOD-09) | Không xuất hàng loạt | — | Có (lý do truy cập) |
| PERM-PAY-026 | `wallet.lock` | wallet | lock/unlock | ACCOUNTANT (platform), ADMIN | Platform | Lý do 10–500 ký tự; chỉ mở ví `lock_source=MANUAL` (BR-PAY-038) | Không thay đổi số dư; không chặn tiền hoàn | — | Có (lý do, trước/sau) |
| PERM-PAY-027 | `cancellation_fee_policy.update` | cancellation_fee_policy | update | ORGANIZER | Organization (sự kiện của tổ chức) | Mỗi bậc ≤ `fee.cancellation_max_bps`; `effectiveFrom` ≥ now + 1 giờ | Không hồi tố (BR-PAY-043) | — | Có (giá trị cũ/mới) |
| PERM-PAY-028 | `ledger.manage` | ledger | rebuild cache / close account | ACCOUNTANT (chỉ `scope_type=PLATFORM`) | Platform | `DRY_RUN` trước `APPLY`; đóng tài khoản khi số dư 0 | Không tạo/sửa posting (BR-PAY-046) | — | Có |
| PERM-PAY-029 | `revenue.read` | revenue | read | ORGANIZER, ACCOUNTANT, ANALYST | Organization / Platform | Analyst: chỉ số tổng hợp theo sự kiện, không PII, không danh sách giao dịch | — | — | Không |
| PERM-PAY-030 | `settlement.create` | settlement | create/submit | ACCOUNTANT | Organization / Platform | BR-PAY-050 thỏa | Người lập không duyệt (SOD-01 mở rộng) | Cần PERM-PAY-032 qua engine MOD-01 | Có |
| PERM-PAY-031 | `settlement.read` | settlement | read | ORGANIZER, ACCOUNTANT | Organization / Platform | Organizer chỉ settlement của tổ chức mình | — | — | Không |
| PERM-PAY-032 | `settlement.approve` | settlement | approve | ACCOUNTANT | Organization / Platform | Dùng làm điều kiện người duyệt đủ tư cách trong approval policy của engine MOD-01; người duyệt ≠ người lập | — | — | Có (engine MOD-01 + audit PAY) |
| PERM-PAY-033 | `settlement.payout` | settlement | payout | ACCOUNTANT | Organization / Platform | Settlement `APPROVED`, số liệu không đổi | Chi trả mô phỏng, không chuyển tiền thật | — | Có |
| PERM-PAY-034 | `finance_export.create` | finance_export | create | ACCOUNTANT, ORGANIZER | Organization / Platform | Organizer: chỉ `EVENT_REVENUE`, `SETTLEMENT` của tổ chức mình; cần quyền đọc dữ liệu nguồn | ≤ 100.000 dòng, PII che (BR-PAY-051) | — | Có |
| PERM-PAY-035 | `payment.orphan.resolve` | payment | resolve orphan | OPERATOR (đủ), ACCOUNTANT (chỉ `REFUND`) | Platform / Organization | Payment `orphan_status=DETECTED`; lý do bắt buộc | Không tạo vé trực tiếp (chỉ phát lại sự kiện cho MOD-09) | — | Có |

## 3. Separation of Duties áp dụng

| SoD | Áp dụng trong PAY | Thực thi |
|---|---|---|
| SOD-01 | Người tạo refund thủ công/batch không duyệt chính nó | So sánh `created_by` ≠ `approved_by` ở domain + CHECK constraint `refunds.approved_by <> refunds.created_by` |
| SOD-02 | Hoàn tiền từ recovery plan: chi phí vượt ngưỡng cần Accountant duyệt (phần tài chính) | Batch `RECOVERY` đi qua PERM-PAY-014 |
| SOD-05 | Staff không có quyền hoàn tiền | Cột STAFF = Deny toàn bộ |
| SOD-06 (tương tự) | Đề xuất đảo bút toán và duyệt bởi hai Accountant khác nhau | `reconciliation_items.approved_by <> proposed_by` |
| SOD-06 | Entry `COMPENSATION` chỉ ghi khi người duyệt (engine MOD-01) ≠ người đề xuất (MOD-20/MOD-12) | PAY xác minh approval request trước khi ghi (BR-PAY-047) |
| SOD-01 (mở rộng cho quyết toán) | Người lập settlement không duyệt settlement đó | Engine MOD-01 + kiểm tra lại khi nhận event + CHECK `settlements.approved_by <> created_by` |

## 4. Những điều không ai được làm (kể cả Admin/Super Admin)

| Hành động bị cấm | Lý do | Cơ chế chặn |
|---|---|---|
| UPDATE/DELETE `ledger_postings`, `journal_entries` | INV-003 | DB role ứng dụng chỉ có INSERT/SELECT; không có API |
| Tạo payment `SUCCEEDED` thủ công | INV-004, truy vết | Không có API; chỉ callback/`getStatus` của provider |
| Hoàn tiền vượt số đã trả | INV-005 | Kiểm tra trong transaction có khóa payment |
| Trừ ví khách xuống âm | INV-015 | Kiểm tra số dư có khóa + CHECK `balance_cached >= 0` |
| Ghi dữ liệu mô phỏng vào sổ cái thật | INV-012 | Schema `sim`/`lab` tách, DB role riêng |
| Super Admin đọc chi tiết giao dịch không qua break-glass | Least privilege | Break-glass ≤ 60 phút, cảnh báo, audit |
| Ghi chi trả settlement chưa được duyệt | Kiểm soát chi | State guard `status='APPROVED'` |
| Sửa/xóa biên nhận đã phát hành | Chứng từ bất biến (BR-PAY-042) | Không có API; DB role không có UPDATE/DELETE trên `payment_receipts` |
| Chặn tiền hoàn vào ví bằng cách khóa ví | Khách không bị giữ tiền | Ví `LOCKED` vẫn nhận Có (BR-PAY-038) |
