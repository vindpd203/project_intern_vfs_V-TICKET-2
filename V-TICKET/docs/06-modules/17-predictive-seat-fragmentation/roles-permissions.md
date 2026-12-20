# Roles & Permissions — MOD-17 FRG

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> FRG chỉ xử lý dữ liệu **tổng hợp về ghế** — không chứa PII. Không permission nào của FRG cho phép ghi `performance_seats`, giá hay chính sách phân bổ.

## 1. Ma trận Action × Role

Cột: R01 GUEST · R02 CUSTOMER · R03 ORGANIZER · R04 VENUE_MANAGER · R05 STAFF · R06 ACCOUNTANT · R07 OPERATOR · R08 ANALYST · R09 ADMIN · R10 SUPER_ADMIN.

| PERM | Hành động | R01 | R02 | R03 | R04 | R05 | R06 | R07 | R08 | R09 | R10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-FRG-001 | Xem snapshot, segment, orphan, policy | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-002 | Yêu cầu chạy snapshot | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-FRG-003 | Xem heatmap rủi ro | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-004 | What-if đánh giá tác động lượt đặt | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow² | Deny | Deny |
| PERM-FRG-005 | Xem phân bố nhóm, dự báo bán, doanh thu mất | Deny | Deny | Organization | Deny | Deny | Conditional³ | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-006 | Xem đề xuất | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-007 | Chấp nhận / bỏ qua đề xuất | Deny | Deny | Organization | Deny | Deny | Deny | Conditional⁴ | Deny | Deny | Deny |
| PERM-FRG-008 | Cập nhật chính sách phân mảnh | Deny | Deny | Organization⁵ | Deny | Deny | Deny | Deny | Deny | Deny | Allow⁵ |
| PERM-FRG-009 | Xuất báo cáo CSV | Deny | Deny | Organization | Deny | Deny | Conditional³ | Allow | Organization / Allow² | Deny | Deny |
| PERM-FRG-010 | Xem cảnh báo khu vực phân mảnh cao | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-011 | Xác nhận cảnh báo khu vực | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |

Chú thích:
1. Venue Manager: chỉ performance diễn ra tại venue thuộc scope `VENUE`/`ORGANIZATION` của assignment; dùng để cải thiện bố trí lối đi khi tạo seat map version mới.
2. Analyst: `Organization` nếu assignment scope `ORGANIZATION`, `Allow` nếu scope `PLATFORM`.
3. Accountant: chỉ trường tổng hợp tiền (`expectedLostRevenueVnd`, `orphanRevenueAtRiskVnd` theo section/tier) của tổ chức; không xem danh sách ghế, không xem phân bố nhóm.
4. Operator: chỉ đề xuất loại `ALLOCATION_WEIGHT`, `GLOBAL_OPTIMIZATION_MODE` (không ảnh hưởng giá); quyết định về giá/quota thuộc Organizer.
5. Organizer: override cấp event cho event của tổ chức; Super Admin: giá trị mặc định cấp platform. Không áp dụng hồi tố (BR-FRG-022).
6. Đặc tả v2 giao M17 cho Organizer, Analyst, Operator; các role phụ (Venue Manager, Accountant, Admin, Super Admin) giữ quyền đọc/cấu hình như trên. PERM-FRG-001 bao phủ thêm API-FRG-015, 016, 022 (trường tiền của API-FRG-022 cần thêm PERM-FRG-005); PERM-FRG-004 bao phủ thêm API-FRG-018, 019 (so sánh phương án, phương án thay thế — chỉ đọc, không tạo hold); PERM-FRG-005 bao phủ thêm API-FRG-017.

**Admin / Super Admin không bao giờ** sửa/xóa nội dung snapshot hay lịch sử quyết định đề xuất (BR-FRG-021); không có permission "force apply" đề xuất.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role được cấp | Scope | Điều kiện | Hạn chế | Phê duyệt | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | fragmentation_snapshot | read | R03, R04¹, R07, R08, R09, R10 | Organization / Venue / Platform | Performance thuộc scope | Chỉ đọc; không trả PII (không có) | Không | Không (đọc thường) |
| PERM-FRG-002 | `fragmentation_snapshot.create` | fragmentation_snapshot | create | R03, R07, R10 (R08 Deny — snapshot nằm ở schema vận hành và sinh đề xuất cho Organizer; Analyst chỉ đọc, MT-08) | Organization / Platform | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` | 1 RUNNING/performance; ≥ 60 s giữa 2 lần (BR-FRG-013) | Không | Có (`FRG_SNAPSHOT_REQUESTED`) |
| PERM-FRG-003 | `fragmentation_heatmap.read` | fragmentation_heatmap | read | R03, R04¹, R07, R08, R09, R10 | Organization / Venue / Platform | Như PERM-FRG-001 | Chỉ ghế có số | Không | Không |
| PERM-FRG-004 | `fragmentation_impact.evaluate` | fragmentation_impact | evaluate | R03, R07, R08 | Organization / Platform | Ghế ứng viên cùng performance trong scope | Rate limit 60 req/phút/user; không tạo hold | Không | Không |
| PERM-FRG-005 | `fragmentation_forecast.read` | fragmentation_forecast | read | R03, R06³, R07, R08, R09, R10 | Organization / Platform | Snapshot có forecast | Accountant chỉ trường tổng tiền | Không | Không |
| PERM-FRG-006 | `fragmentation_recommendation.read` | fragmentation_recommendation | read | R03, R07, R08, R09, R10 | Organization / Platform | — | — | Không | Không |
| PERM-FRG-007 | `fragmentation_recommendation.decide` | fragmentation_recommendation | decide | R03, R07⁴ | Organization / Platform | Đề xuất `PROPOSED`, chưa hết hạn | Chấp nhận **không** áp dụng thay đổi; áp dụng cần quyền của module đích (ví dụ quyền cập nhật giá của PRC) | Không ở FRG (phê duyệt nằm ở module đích nếu có) | Có (`FRG_RECOMMENDATION_DECIDED`, lý do) |
| PERM-FRG-008 | `fragmentation_policy.update` | fragmentation_policy | update | R03⁵, R10⁵ | Organization (event) / Platform | Giá trị hợp lệ ([validations.md](validations.md)) | Không hồi tố; ghi `policy_version` | Không | Có (giá trị cũ/mới) |
| PERM-FRG-009 | `fragmentation_report.export` | fragmentation_report | export | R03, R06³, R07, R08 | Organization / Platform | Snapshot `COMPLETED` | Accountant: bản xuất chỉ cột tiền tổng hợp | Không | Có (`FRG_REPORT_EXPORTED`) |
| PERM-FRG-010 | `fragmentation_alert.read` | fragmentation_alert | read | R03, R04¹, R07, R08, R09, R10 | Organization / Venue / Platform | Performance trong scope | Chỉ số tổng hợp theo khu vực, không PII | Không | Không |
| PERM-FRG-011 | `fragmentation_alert.acknowledge` | fragmentation_alert | acknowledge | R03, R07 | Organization / Platform | Cảnh báo `OPEN`, performance trong scope | Xác nhận không đổi tồn kho, giá hay chính sách; không đóng được cảnh báo khi điều kiện còn (chỉ hệ thống chuyển `RESOLVED`/`EXPIRED`) | Không | Có (`FRG_ALERT_ACKNOWLEDGED`, ghi chú) |

## 3. Truy cập hệ thống (không qua role)

| Caller | Cách gọi | Kiểm soát |
|---|---|---|
| SSA, GSO, TWN, REC | Gọi hàm thư viện / `FragmentationImpactPort`, `FragmentationAlternativesPort` trong process | Không qua HTTP; không có quyền ghi DB của FRG |
| GSO, RCV | `FragmentationSnapshotPort.requestContextSnapshot()` (snapshot `PRE_CHANGE`/`POST_CHANGE`) | Chỉ tạo yêu cầu snapshot cho performance của lô/phương án; audit theo `context_ref` |
| Notification Center (MOD-14) | Tiêu thụ `fragmentation.alert.raised`, `fragmentation.recommendation.proposed` | Gửi tới người có PERM-FRG-010/PERM-FRG-006 trong scope; FRG không gọi trực tiếp |
| Scheduler (OPS jobs) | Job `frg.snapshot.scheduled` | Service account nội bộ; audit theo job id |
| Event consumer | Nhận `booking.*`, `catalog.performance.*`, `pricing.price.changed`, `allocation.batch.completed`, `recovery.plan.executed` | Chỉ đánh dấu "dirty"/tạo yêu cầu snapshot, không ghi tồn kho |

## 4. Liên kết

- Quy tắc liên quan: BR-FRG-001, BR-FRG-014, BR-FRG-016, BR-FRG-021, BR-FRG-022 ([business-rules.md](business-rules.md)).
- Test quyền: TC-FRG-031..034, TC-FRG-064 ([test-cases.md](test-cases.md)).
