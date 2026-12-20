# Roles & Permissions — MOD-11 AI & Machine Learning (AIM)

> Theo [role-overview.md](../../05-roles-permissions/role-overview.md). Analyst chỉ truy cập dữ liệu **bút danh/tổng hợp** (§3 Least Privilege). Admin/Super Admin **không** có quyền đọc PII qua AIM, không sửa dự báo, không promote mô hình mà bỏ qua đánh giá.
> Pipeline Python dùng **service account** `svc-ml-pipeline` (không phải role nghiệp vụ) cho PERM-AIM-017.

## 1. Ma trận Action × Role

GU Guest · CU Customer · OR Organizer · VM Venue Manager · ST Staff · AC Accountant · OP Operator · AN Analyst · AD Admin · SA Super Admin.

| Action (PERM) | GU | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|
| Tạo dataset RAW/CLEANED (PERM-AIM-001) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| Xem dataset (PERM-AIM-002) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Conditional |
| Tạo feature dataset (PERM-AIM-003) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| Yêu cầu huấn luyện (PERM-AIM-004) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| Đánh giá mô hình (PERM-AIM-005) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny |
| Đề xuất promotion (PERM-AIM-006) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| Duyệt promotion (PERM-AIM-007) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| Rollback mô hình (PERM-AIM-008) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| Xem dự báo của tổ chức (PERM-AIM-009) | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Organization | Allow | Allow |
| Xem dự báo toàn nền tảng (PERM-AIM-010) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Allow | Allow |
| Xử lý cảnh báo bất thường (PERM-AIM-011) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| Gợi ý cá nhân hóa (PERM-AIM-012) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| Gợi ý phổ biến (PERM-AIM-013) | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| Xem phân nhóm khách (PERM-AIM-014) | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Conditional | Conditional | Conditional |
| Kill switch / retention (PERM-AIM-015) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| Xem registry mô hình (PERM-AIM-016) | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Allow | Allow | Allow |
| Ingest kết quả pipeline (PERM-AIM-017) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| Gợi ý khu vực ngồi (PERM-AIM-018) | Allow | Own | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| Chạy what-if khuyến mãi (PERM-AIM-019) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| Xem cảnh báo rủi ro (PERM-AIM-020) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| Phân công / xử lý cảnh báo (PERM-AIM-021) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| Xem mẫu & kết quả báo cáo (PERM-AIM-022) | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Allow |
| Tạo/lập lịch/chạy báo cáo (PERM-AIM-023) | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Deny |
| Xuất & tải file báo cáo (PERM-AIM-024) | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Deny |
| Xem dashboard phân tích (PERM-AIM-025) | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Allow |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú: PERM-AIM-012 chỉ cấp cho `CUSTOMER`; PERM-AIM-018 cá nhân hóa chỉ với `CUSTOMER` (Own), các role khác nhận bản không cá nhân hóa. PERM-AIM-017 Deny với cả 10 role — chỉ service account. Interface API-AIM-028 (tín hiệu sở thích ghế) không cấp cho role nào — chỉ MOD-18/MOD-06 gọi trong process. Portal (spec v2 §VIII): Analyst/Operator dùng Operations Center `/ops/...`, Organizer dùng `/organizer/reports/...`, Accountant dùng Finance Portal `/finance/reports`, Customer/Guest dùng Customer Portal, Admin/Super Admin dùng Admin Portal.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-AIM-001 | `ml_dataset.create` | ml_dataset | create | ANALYST | Org / Platform | Analyst tổ chức: chỉ dữ liệu tổ chức mình; Analyst nền tảng: mọi nguồn | Chỉ qua view bút danh (BR-AIM-002, 003) | — | Có |
| PERM-AIM-002 | `ml_dataset.read` | ml_dataset | read | ANALYST, ADMIN, SUPER_ADMIN | Org / Platform | Admin/SA: chỉ metadata (không tải file) | Không xuất ra ngoài nền tảng | — | Có (tải file) |
| PERM-AIM-003 | `ml_feature_dataset.create` | ml_feature_dataset | create | ANALYST | Org / Platform | Spec có trong registry | — | — | Có |
| PERM-AIM-004 | `ml_training.run` | ml_training | run | ANALYST | Platform (họ mô hình nền tảng) / Org (họ mô hình tổ chức) | Dataset `READY`, họ mô hình đang bật | Giới hạn 3 job đồng thời/Analyst | — | Có |
| PERM-AIM-005 | `ml_model_version.evaluate` | ml_model_version | evaluate | ANALYST | Theo scope họ mô hình | — | — | — | Có |
| PERM-AIM-006 | `ml_model_version.request_promotion` | ml_model_version | request_promotion | ANALYST | Theo scope | Version `EVALUATED` vượt baseline | — | Cần PERM-AIM-007 | Có |
| PERM-AIM-007 | `ml_model_version.approve` | ml_model_version | approve | ADMIN, SUPER_ADMIN (break-glass) | Platform | Người duyệt ≠ người đề xuất ≠ người huấn luyện (BR-AIM-011). Từ đặc tả v2: quyết định thực hiện qua engine phê duyệt chung của MOD-01; chính sách phê duyệt `ML_MODEL_VERSION` yêu cầu người duyệt có permission này | Không sửa metric/artifact | Engine phê duyệt MOD-01 | Có |
| PERM-AIM-008 | `ml_model.rollback` | ml_model | rollback | ADMIN, SUPER_ADMIN, OPERATOR (Conditional) | Platform | Operator: chỉ về version PRODUCTION liền trước, khi có incident/cảnh báo | Chỉ về version từng `PRODUCTION` (BR-AIM-013) | — | Có + lý do |
| PERM-AIM-009 | `prediction.read.organization` | prediction | read | ORGANIZER, ANALYST, ACCOUNTANT (Conditional), OPERATOR (Conditional), ADMIN, SUPER_ADMIN | Organization | Accountant: chỉ `REVENUE_FORECAST`; Operator: `SELLOUT_TIME`, `QUEUE_ABANDONMENT`, `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`; Organizer/Analyst: mọi họ cấp tổ chức kể cả `PROMOTION_IMPACT`, phân tích hiệu quả giá (API-AIM-030) | Dự báo tổ chức khác → 404 (BR-AIM-028) | — | Không |
| PERM-AIM-010 | `prediction.read.platform` | prediction | read | ANALYST (Conditional), OPERATOR (Conditional), ADMIN, SUPER_ADMIN | Platform | Analyst: assignment PLATFORM; Operator: `QUEUE_ABANDONMENT`, `SELLOUT_TIME`, `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST` (cảnh báo bất thường từ đặc tả v2 đọc qua PERM-AIM-020) | `target_id` loại USER luôn là bút danh | — | Không |
| PERM-AIM-011 | `anomaly_alert.acknowledge` | anomaly_alert | acknowledge | OPERATOR, ADMIN | Platform | Ghi chú ≥ 20 ký tự | Không kích hoạt khóa tài khoản tự động (BR-AIM-019) | — | Có |
| PERM-AIM-012 | `event_recommendation.read.own` | event_recommendation | read | CUSTOMER | Own | Có consent cá nhân hóa (BR-AIM-017) | — | — | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | event_recommendation | read | Mọi role kể cả GUEST | — | — | Không cá nhân hóa | — | Không |
| PERM-AIM-014 | `customer_segment.read` | customer_segment | read | ANALYST, ORGANIZER, ADMIN, SUPER_ADMIN (đều Conditional) | Org / Platform | Chỉ tổng hợp, nhóm ≥ `ml.min_group_size` (BR-AIM-004); Organizer: khách có giao dịch với tổ chức | Không có endpoint tra nhóm theo người | — | Không |
| PERM-AIM-015 | `ml_policy.update` | ml_policy | update | SUPER_ADMIN | Platform | — | Không xóa version/dataset ngoài retention | — | Có + cảnh báo |
| PERM-AIM-016 | `ml_model.read` | ml_model | read | ANALYST, OPERATOR, ADMIN, SUPER_ADMIN; ORGANIZER (Conditional) | Platform / Org | Organizer: model card của mô hình đang phục vụ dự báo sự kiện của mình | — | — | Không |
| PERM-AIM-017 | `ml_pipeline.ingest` | ml_pipeline | ingest | Service account `svc-ml-pipeline` | System | Token job có chữ ký, gắn `jobId` | JWT người dùng bị từ chối | — | Có |
| PERM-AIM-018 | `zone_recommendation.read` | zone_recommendation | read | Mọi role kể cả GUEST | — / Own | Cá nhân hóa chỉ khi role `CUSTOMER` có consent (BR-AIM-034); role khác nhận bản không cá nhân hóa | Không tạo hold (BR-AIM-035) | — | Không |
| PERM-AIM-019 | `promotion_impact.simulate` | promotion_impact | simulate | ORGANIZER; ANALYST (Conditional) | Organization / Platform | Organizer: sự kiện của tổ chức; Analyst: theo assignment, kết quả tổng hợp | Không đổi promotion/voucher (BR-AIM-037); ≤ 15 chương trình/lần | — | Không (kết quả lưu `predictions`) |
| PERM-AIM-020 | `anomaly_alert.read` | anomaly_alert | read | OPERATOR, ADMIN, SUPER_ADMIN; ANALYST (Conditional) | Platform | Analyst: chỉ `subjectPseudoId`, không `subjectUserId`/liên kết hồ sơ (BR-AIM-043) | Không xuất danh sách chủ thể ra ngoài | — | Có (xem chi tiết có `subjectUserId`) |
| PERM-AIM-021 | `anomaly_alert.resolve` | anomaly_alert | assign, resolve | OPERATOR, ADMIN | Platform | Ghi chú ≥ 20 ký tự; người được phân công phải có PERM-AIM-021 | Không kích hoạt hạn chế tự động (BR-AIM-019) | — | Có |
| PERM-AIM-022 | `report.read` | report | read | ORGANIZER, ACCOUNTANT (Conditional), OPERATOR (Conditional), ANALYST (Conditional), ADMIN, SUPER_ADMIN | Organization / Platform | Accountant: mẫu tài chính (`REVENUE_SUMMARY`, `REFUND_SUMMARY`) theo assignment; Operator: mẫu vận hành cấp nền tảng (hàng đợi, sự cố, bất thường, check-in); Analyst: mẫu tổng hợp/ẩn danh theo assignment | Mẫu chỉ hiển thị nếu role nằm trong `allowed_roles` của mẫu (BR-AIM-046) | — | Không |
| PERM-AIM-023 | `report.run` | report | create_definition, schedule, run | ORGANIZER, ACCOUNTANT (Conditional), OPERATOR (Conditional), ANALYST (Conditional), ADMIN | Organization / Platform | Như PERM-AIM-022; người nhận phải cùng scope; ≤ 20 định nghĩa có lịch/người | Không chạy mẫu ngoài `allowed_roles` | — | Có (tạo/sửa/lưu trữ định nghĩa) |
| PERM-AIM-024 | `report.export` | report_export | create, download | ORGANIZER, ACCOUNTANT (Conditional), OPERATOR (Conditional), ANALYST (Conditional), ADMIN | Organization / Platform | Như PERM-AIM-022; kiểm lại khi tải | Giới hạn dòng, link 15 phút, watermark (BR-AIM-049) | — | Có (mỗi lần tải) |
| PERM-AIM-025 | `analytics_dashboard.read` | analytics_dashboard | read | ORGANIZER, ACCOUNTANT (Conditional), OPERATOR (Conditional), ANALYST (Conditional), ADMIN, SUPER_ADMIN | Organization / Platform | Organizer: dashboard tổ chức/sự kiện của mình; Accountant: dashboard doanh thu theo assignment; Operator: tổng quan nền tảng; Analyst: số liệu tổng hợp theo assignment | Số liệu nhóm người < `ml.min_group_size` bị gộp | — | Không |

## 3. Separation of Duties

| Quy tắc | Áp dụng | BR |
|---|---|---|
| Huấn luyện và đề xuất | Được phép cùng một Analyst | — |
| Đề xuất/huấn luyện ≠ duyệt | Admin duyệt không được là `created_by` hoặc `requested_by` của version | BR-AIM-011 |
| Hành động ≠ dự báo | Dự báo không tự kích hoạt khóa tài khoản, đổi giá, đổi ghế, đổi thứ tự hàng đợi; người dùng có quyền ở module đích quyết định | BR-AIM-001, 019, 025, 026 |
| SOD-07 | Dự báo bỏ hàng đợi không làm thay đổi chính sách phân phối đang chạy | BR-AIM-026 |
| Phê duyệt qua engine chung | Chính sách `ML_MODEL_VERSION` ở engine phê duyệt MOD-01 loại trừ `created_by`, `requested_by` của version; AIM kiểm lại khi nhận `identity.approval.approved` (CHECK DB) | BR-AIM-011 |
| Cảnh báo ≠ trừng phạt | Operator xử lý cảnh báo ở AIM; hạn chế khách hàng thực hiện ở MOD-16/MOD-01/MOD-08 với quyền và audit của module đó | BR-AIM-019, 043 |
| Dữ liệu báo cáo | Analyst chỉ thấy mẫu tổng hợp/ẩn danh; Organizer chỉ tổ chức mình; không có mẫu xuất PII | BR-AIM-046 |
