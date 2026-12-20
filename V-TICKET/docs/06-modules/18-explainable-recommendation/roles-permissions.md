# Roles & Permissions — MOD-18 REC

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md); ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> Hồ sơ sở thích và nhu cầu tiếp cận là **dữ liệu cá nhân** — chỉ chủ sở hữu đọc/sửa; Analyst/Organizer/Operator chỉ thấy dữ liệu tổng hợp, ẩn danh hóa.

## 1. Ma trận Action × Role

Cột: R01 GUEST · R02 CUSTOMER · R03 ORGANIZER · R04 VENUE_MANAGER · R05 STAFF · R06 ACCOUNTANT · R07 OPERATOR · R08 ANALYST · R09 ADMIN · R10 SUPER_ADMIN.

| PERM | Hành động | R01 | R02 | R03 | R04 | R05 | R06 | R07 | R08 | R09 | R10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-REC-001 | Xem hồ sơ sở thích của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-002 | Cập nhật hồ sơ/trọng số của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-003 | Xóa hồ sơ của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-004 | Yêu cầu gợi ý (xếp hạng, Top-K, chọn) | Conditional² | Allow | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-005 | Xem phân rã điểm, giải thích | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-006 | So sánh phương án | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-007 | Xem lịch sử gợi ý của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-008 | Tạo/sửa preset trọng số (DRAFT) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |
| PERM-REC-009 | Kích hoạt / gỡ preset | Deny | Deny | Organization⁴ | Deny | Deny | Deny | Deny | Approval Required⁵ | Deny | Allow⁴ |
| PERM-REC-010 | Xem tổng hợp log gợi ý (ẩn danh) | Deny | Deny | Organization | Deny | Deny | Deny | Allow⁶ | Organization / Allow³ | Deny | Deny |
| PERM-REC-011 | Đánh giá offline trọng số | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |
| PERM-REC-012 | Bật/tắt REC cho performance | Deny | Deny | Conditional⁷ | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-REC-013 | Thử kịch bản What-if trong phiên | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-014 | Xem nhật ký giải thích bút danh hóa | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |

Chú thích:
1. Role nghiệp vụ không có thêm quyền; người giữ role này vẫn dùng chức năng với tư cách CUSTOMER (gán ngầm cho mọi tài khoản đã xác thực email) và chỉ trên dữ liệu của chính mình.
2. Guest: chỉ preset `ACTIVE` mặc định (không trọng số tùy chỉnh, không lưu hồ sơ), phiên gắn cookie ẩn danh, rate limit 10 req/phút/IP, cần admission token nếu phòng chờ bật; giữ ghế vẫn yêu cầu đăng nhập (BKG).
3. Analyst: `Organization` với assignment scope tổ chức (preset/log của sự kiện thuộc tổ chức), `Allow` với scope nền tảng.
4. Organizer kích hoạt preset cấp tổ chức; Super Admin kích hoạt preset cấp nền tảng.
5. Analyst gửi yêu cầu kích hoạt (`PENDING_ACTIVATION`, tạo approval request trong engine phê duyệt của MOD-01); chỉ có hiệu lực sau khi Organizer/Super Admin duyệt trong engine; người tạo không tự duyệt (BR-REC-016, SoD của [role-overview.md](../../05-roles-permissions/role-overview.md)). PERM-REC-009 là quyền người duyệt mà chính sách phê duyệt `RECOMMENDATION_PRESET` yêu cầu.
6. Operator: tổng hợp chẩn đoán (latency, `degradedRate`, lỗi) toàn nền tảng, không có dữ liệu sở thích chi tiết.
7. Organizer: chỉ cho performance của tổ chức và chỉ khi performance chưa `ON_SALE`; trong lúc bán chỉ Operator/Super Admin tắt khẩn cấp (có audit, lý do).

**Admin/Super Admin không** đọc hồ sơ sở thích thô của khách, không sửa/xóa `recommendation_logs`, không có "boost" ẩn cho phương án nào (BR-REC-021, BR-REC-023).

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Roles | Scope | Điều kiện | Hạn chế | Phê duyệt | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-REC-001 | `recommendation_profile.read.own` | recommendation_profile | read | R02 | Own | Đã đăng nhập | — | Không | Không |
| PERM-REC-002 | `recommendation_profile.update.own` | recommendation_profile | update | R02 | Own | `version` khớp | Nhu cầu tiếp cận cần đồng ý (BR-REC-024) | Không | Có (không ghi giá trị nhạy cảm) |
| PERM-REC-003 | `recommendation_profile.delete.own` | recommendation_profile | delete | R02 | Own | — | Ẩn danh hóa log | Không | Có |
| PERM-REC-004 | `recommendation.request` | recommendation | request | R01², R02 | Own (phiên) | Performance `ON_SALE`; admission token khi cần; REC bật | Rate limit (BR-REC-018) | Không | Không (log nghiệp vụ trong `recommendation_logs`) |
| PERM-REC-005 | `recommendation.explain.own` | recommendation | explain | R01², R02 | Own (phiên) | Phiên còn hạn | Không lộ dữ liệu khách khác (BR-REC-008) | Không | Không |
| PERM-REC-006 | `recommendation.compare.own` | recommendation | compare | R01², R02 | Own (phiên) | 2–4 option cùng phiên | — | Không | Không |
| PERM-REC-007 | `recommendation_log.read.own` | recommendation_log | read | R02 | Own | Trong retention | — | Không | Không |
| PERM-REC-008 | `recommendation_preset.manage` | recommendation_preset | create/update | R08 | Organization / Platform | Preset `DRAFT` | Không sửa preset `ACTIVE` (tạo version mới) | Không | Có |
| PERM-REC-009 | `recommendation_preset.activate` | recommendation_preset | activate/retire | R03⁴, R10⁴ (R08 gửi yêu cầu) | Organization / Platform | Preset `PENDING_ACTIVATION`; người duyệt ≠ người tạo | Không áp dụng hồi tố cho phiên đang mở (BR-REC-017) | Có (two-person) | Có |
| PERM-REC-010 | `recommendation_log.read.aggregate` | recommendation_log | read | R03, R07⁶, R08 | Organization / Platform | Nhóm ≥ 50 phiên | Chỉ `subject_ref` băm, không `user_id` (BR-REC-015) | Không | Có (truy vấn export) |
| PERM-REC-011 | `recommendation.evaluate_offline` | recommendation | evaluate_offline | R08 | Organization / Platform | Log trong retention | Chạy trong LAB, dữ liệu tách schema (INV-012) | Không | Có |
| PERM-REC-012 | `recommendation_setting.update` | recommendation_setting | update | R03⁷, R07, R10 | Organization / Platform | Lý do bắt buộc khi tắt lúc đang bán | Không ảnh hưởng chọn ghế thủ công | Không | Có |
| PERM-REC-013 | `recommendation.what_if.own` | recommendation | what_if | R01², R02 | Own (phiên) | Phiên còn hạn; REC ở chế độ `ENABLED` | Chỉ đọc; `OTHER_PERFORMANCE` chỉ trả tóm tắt, không vượt phòng chờ (BR-REC-032); tính vào rate limit | Không | Không (log `WHATIF`) |
| PERM-REC-014 | `recommendation_log.read.pseudonymized` | recommendation_log | read | R03, R08 | Organization / Platform | Bộ lọc bao ≥ 50 phiên, trong retention | Chỉ `subject_ref`, không `user_id`, không chi tiết tiếp cận (BR-REC-033) | Không | Có (mọi truy vấn qua `AuditService`) |

## 3. Liên kết

- Quy tắc: BR-REC-008, 014, 015, 016, 019, 021, 023, 024, 032, 033 ([business-rules.md](business-rules.md)).
- Test quyền: TC-REC-036..040, TC-REC-062, TC-REC-070 ([test-cases.md](test-cases.md)).
- Portal: Customer/Guest dùng Customer Portal; Analyst dùng Operations Center (`/ops/analytics/...`); Organizer dùng Organizer Portal (`/organizer/...`); Operator dùng Operations Center; Super Admin dùng Admin Portal ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)).
