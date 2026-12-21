# UI/UX — MOD-16 Fair Access Engine (FAE)

> Nguyên tắc chung: [design-principles.md](../../12-ui-ux/design-principles.md), danh mục màn hình: [screen-inventory.md](../../12-ui-ux/screen-inventory.md). Tất cả màn hình: **Planned — ⬜ Not Started**.
> Portal và route prefix theo 6 portal của đặc tả v2 §VIII ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)); route cũ `/simulation`, `/analytics`, `/ops/fair-access`, `/admin/fair-access` đã được thay.
> Trạng thái chung mọi màn hình: Loading = skeleton; Error = problem+json `title` + mã lỗi + nút thử lại; Permission = trang 403 không lộ tồn tại tài nguyên (404 với tài nguyên ngoài scope).

## 1. Danh sách

| SCR | Route | Portal | Roles | Features | APIs |
|---|---|---|---|---|---|
| SCR-FAE-001 | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | Organizer Portal | ORG (xem: OP, AD) | FEAT-FAE-001…008 | API-FAE-001…005, 008 |
| SCR-FAE-002 | `/ops/simulation/access-policies` | Operations Center | AN (ORG: tab "Mô phỏng" trong SCR-FAE-001, cùng component) | FEAT-FAE-009, 010, 020 | API-FAE-017, 018 |
| SCR-FAE-003 | `/events/:eventSlug/lotteries/:drawId` | Customer Portal | G (xem), CU | FEAT-FAE-002, 003 | API-FAE-008, 009, 011 |
| SCR-FAE-004 | `/me/lotteries` | Customer Portal | CU | FEAT-FAE-002 | API-FAE-010, 011 |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | Customer Portal (public) | Tất cả | FEAT-FAE-011, 004 | API-FAE-015, 008 |
| SCR-FAE-006 | `/ops/fairness/policies` | Operations Center | OP (xem: AD, SA) | FEAT-FAE-008, 006 | API-FAE-002, 006, 007 |
| SCR-FAE-007 | `/ops/analytics/fairness/:policyId` | Operations Center | AN, OP, AD (ORG: tab "Báo cáo công bằng" trong SCR-FAE-001) | FEAT-FAE-010 | API-FAE-018 |
| SCR-FAE-008 | `/admin/fairness/audit` | Admin Portal | AD, SA, OP | FEAT-FAE-011 | API-FAE-019 |
| SCR-FAE-009 | `/ops/fairness/draws/:drawId/exclusions` | Operations Center | OP | FEAT-FAE-011, 002 | API-FAE-016, 012 |
| SCR-FAE-010 | `/organizer/events/:eventId/purchase-limits` | Organizer Portal | ORG (xem: OP, AD) | FEAT-FAE-012, 013 | API-FAE-024, 025 |
| SCR-FAE-011 | `/organizer/events/:eventId/sales-phases/:phaseId/entitlements` | Organizer Portal | ORG | FEAT-FAE-014, 006 | API-FAE-029, 030, 031 |
| SCR-FAE-012 | `/ops/fairness/risk` | Operations Center | OP (xem: AD, SA qua Admin Portal liên kết) | FEAT-FAE-015, 016, 019 | API-FAE-033 |
| SCR-FAE-013 | `/ops/fairness/risk/:assessmentId` | Operations Center | OP | FEAT-FAE-016, 017 | API-FAE-034, 035, 036 |
| SCR-FAE-014 | `/ops/fairness/appeals` | Operations Center | OP | FEAT-FAE-018 | API-FAE-041, 042 |
| SCR-FAE-015 | `/me/appeals` | Customer Portal | CU | FEAT-FAE-018 | API-FAE-039, 040, 048 |
| SCR-FAE-016 | `/me/access-status` | Customer Portal | CU | FEAT-FAE-017, 012 | API-FAE-037, 038, 026 |
| SCR-FAE-017 | `/admin/fairness/risk-rules` | Admin Portal | AD, SA (xem: OP) | FEAT-FAE-015, 016 | API-FAE-043, 044, 045 |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | Customer Portal (public) | Tất cả | FEAT-FAE-008, 004, 012, 014 | API-FAE-047 |
| SCR-FAE-019 | `/ops/analytics/fairness/compare` | Operations Center | AN, OP, AD (ORG: tab so sánh trong Organizer Portal, chỉ policy của tổ chức) | FEAT-FAE-020, 010 | API-FAE-046 |
| SCR-FAE-020 | `/admin/fairness/appeals/escalated` | Admin Portal | AD | FEAT-FAE-018 | API-FAE-041, 042, 036 |

## 2. Chi tiết

### SCR-FAE-001 — Trình cấu hình chính sách
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Chọn chiến lược, nhập tham số, quota, stage; kích hoạt |
| Entry points | Trang chi tiết sales phase (MOD-02) → tab "Phân phối công bằng" |
| Layout | Trái: chọn chiến lược (radio card 6 loại có mô tả 1 dòng). Giữa: form tham số động theo chiến lược. Phải: "Xem trước công khai" — đúng nội dung người mua sẽ thấy |
| Components | StrategyCard, DurationInput, ClassShareEditor (thanh tỉ lệ tổng 100%), WeightRuleTable, QuotaBucketTable (cột capacity / tổng tier), StageBuilder (≤ 3), SimulationStatusBadge, ActivateButton |
| Data | Policy, tier capacity, lần mô phỏng gần nhất |
| Inputs | Theo [validations.md](validations.md) §1 |
| Actions | Lưu DRAFT, Mô phỏng (→ SCR-FAE-002), Kích hoạt (dialog xác nhận nêu rõ "không thể sửa sau giờ mở bán"), Hủy kích hoạt |
| Validation | Zod realtime; Σ quota hiển thị đỏ khi vượt; tổng tỉ lệ lớp ≠ 100% chặn lưu |
| Empty | "Chưa có chính sách — mặc định FIFO" + nút tạo |
| Success | Toast + hiển thị commitment (copy được) |
| Disabled | Toàn bộ form read-only khi status ≠ DRAFT, banner "Đã khóa theo SOD-07" |
| Permission | OP/AD xem read-only |
| Responsive | Desktop ưu tiên; tablet xếp dọc 1 cột |

### SCR-FAE-002 — So sánh mô phỏng chính sách
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Chạy và so sánh ≤ 4 policy trên quần thể tổng hợp |
| Layout | Panel tham số quần thể (size, botRatio, phân bố đến, cohort, seed) → bảng so sánh chỉ số theo cột policy → biểu đồ cột tỉ lệ thành công theo cohort |
| Components | PolicyPicker, PopulationForm, SeedInput (nút "ngẫu nhiên" + copy), RunProgress, MetricsCompareTable, CohortBarChart |
| Actions | Chạy, chạy lại cùng seed, xuất JSON |
| States | Loading: tiến độ run từ MOD-19; Empty: "Chọn ít nhất 1 policy"; Error: run FAILED + lý do; Success: bảng so sánh |
| Responsive | Desktop |

### SCR-FAE-003 — Đăng ký lottery (khách)
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Hiểu luật, đăng ký, rút đăng ký |
| Entry points | Trang sự kiện có đợt bán dạng lottery |
| Layout | Khối "Luật bốc thăm" (giờ mở/đóng, số vé dành cho lottery, nguồn trọng số nếu có, commitment) → chọn số vé (1–6) → nút Đăng ký |
| States | Guest: nút "Đăng nhập để đăng ký"; chưa xác minh điện thoại: CTA xác minh (MOD-01); đã đăng ký: hiển thị trạng thái + nút rút; đóng đăng ký: disabled + đếm ngược giờ công bố; 429: thông báo thử lại sau `Retry-After` |
| Validation | Số vé 1..`order.max_tickets` |
| Responsive | Mobile-first |
| Accessibility | Đếm ngược có `aria-live="polite"`; không chỉ dùng màu để báo trạng thái |

### SCR-FAE-004 — Lottery của tôi
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Layout | Danh sách thẻ: sự kiện, trạng thái (REGISTERED/WON/WAITLISTED/CLAIMED/…), `rank`, `claimDeadline` đếm ngược, link kiểm chứng, pseudonym của tôi |
| Actions | Vào phòng chờ (khi WON — chuyển MOD-05), rút đăng ký, kiểm chứng |
| Empty | "Bạn chưa tham gia bốc thăm nào" |
| Realtime | WebSocket `lottery.result_published`, `lottery.entry_promoted` |

### SCR-FAE-005 — Kiểm chứng công khai
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (public, không cần đăng nhập) |
| Mục đích | Bất kỳ ai tái lập kết quả |
| Layout | Bước 1 commitment ↔ seed (hiển thị phép băm, trạng thái khớp ✓/✗ tính tại trình duyệt bằng Web Crypto). Bước 2 entries hash. Bước 3 tải gói + script tham chiếu, hướng dẫn chạy. Ô tìm pseudonym của tôi |
| States | Chưa công bố: hiển thị commitment + "Seed sẽ được công bố lúc …"; Draw CANCELLED: vẫn hiện seed đã reveal |
| Responsive | Mobile/desktop |

### SCR-FAE-006 — Giám sát phân phối (Operations)
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Layout | Bảng policy đang ACTIVE/PAUSED: event, chiến lược, admission/phút, backlog theo lớp, quota used/capacity, cờ fallback FIFO |
| Actions | Tạm dừng khẩn cấp (dialog bắt buộc lý do ≥ 20 ký tự, incidentRef), tiếp tục |
| Realtime | `access.policy_status_changed` |
| Permission | AD/SA chỉ xem; nút ẩn với role không có PERM-FAE-005 |

### SCR-FAE-007 — Báo cáo công bằng
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Layout | KPI: Jain's index, exclusion rate, wait trung bình/p50/p95, tỷ lệ từ chối, tỷ lệ cảnh báo nhầm được xác nhận (ghi rõ "cận dưới"), Gini, tỷ trọng top 1%; histogram số vé mỗi tài khoản; bảng cohort (participants, successRate, ẩn "< 20"); badge "Tạm tính" khi provisional |
| Actions | Chọn nguồn (thật/mô phỏng), xuất CSV/Excel/PDF qua khung báo cáo MOD-11 AIM, mở so sánh (SCR-FAE-019) |
| Empty | `FAE_REPORT_NOT_READY` → "Chưa đủ dữ liệu" |

### SCR-FAE-008 — Audit trail
| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Layout | Bộ lọc (policy, draw, action, actor, thời gian) + bảng sự kiện + panel diff JSON |
| Actions | Mở gói kiểm chứng; xuất nhật ký thực hiện qua tra cứu/xuất audit của MOD-20 TTM (theo quyền, PII che) |
| Empty | "Không có hành động trong khoảng thời gian" |

### SCR-FAE-009 — Xét duyệt loại entry
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Layout | Danh sách entry nghi vấn (cờ bot từ WRM/OPS, cụm trùng thiết bị/điện thoại) → chi tiết bằng chứng → form loại |
| Validation | `reason` bắt buộc; `evidenceRef` bắt buộc trừ `ACCOUNT_LOCKED` |
| Disabled | Draw ≥ DRAWN: form disabled, banner "Kết quả đã chốt — không thể loại" |
| Actions | Loại, bỏ qua cờ; sau đó Organizer mới được thực thi draw |

### SCR-FAE-010 — Giới hạn mua của sự kiện
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Cấu hình giới hạn vé theo suất/sự kiện/số đơn, hold đồng thời, số lần giữ ghế, phiên đồng thời; công bố |
| Entry points | Trang chi tiết sự kiện (MOD-02) → tab "Giới hạn mua"; SCR-FAE-001 → liên kết |
| Layout | Cột trái: form giới hạn nhóm theo "Vé", "Giữ ghế", "Phiên mua"; cột phải: "Xem trước công khai" (đúng nội dung SCR-FAE-018) + trần nền tảng |
| Components | LimitNumberInput (hiển thị trần), CohortOverrideTable, StatusBadge (DRAFT/PUBLISHED/LOCKED), PublishButton, VersionHistoryDrawer |
| Data | API-FAE-025; mốc mở bán sớm nhất (MOD-02) để đếm ngược mốc công khai |
| Inputs | [validations.md](validations.md) §5 |
| Actions | Lưu nháp, Công bố (dialog: "Sau khi đợt đầu tiên mở bán, không thể sửa"), Xem lịch sử phiên bản |
| Validation | Zod realtime; vượt trần → đỏ, chặn lưu; `perPerformance ≤ perEvent` |
| Empty | "Đang dùng giới hạn mặc định nền tảng" + nút tùy chỉnh |
| Error | `FAE_RULES_LEAD_TIME_VIOLATED` → banner nêu mốc công khai đã qua và hướng dẫn dời giờ mở bán ở MOD-02 |
| Success | Toast + số `rulesVersion` mới |
| Disabled | `LOCKED`: toàn bộ read-only, banner "Đã khóa vì đợt bán đã mở (SOD-07)" |
| Permission | OP/AD xem read-only; nút ẩn khi thiếu PERM-FAE-018 |
| Responsive | Desktop; tablet 1 cột |

### SCR-FAE-011 — Quyền mua thành viên và nhóm khách
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Cấp/thu hồi quyền mua cho đợt presale/hội viên/nhóm khách |
| Entry points | Trang sales phase (MOD-02) → tab "Quyền mua" |
| Layout | Thẻ tóm tắt theo cohort (số quyền, đã dùng, bucket quota liên kết) → bảng quyền (lọc cohort/trạng thái) → nút "Thêm quyền" mở wizard 3 bước (nguồn → cohort/số vé/thời hạn → xác nhận) |
| Components | CohortSummaryCard, EntitlementTable (email che), SourcePicker, CsvUploader (đếm dòng, không xem trước email không khớp), RevokeDialog |
| Actions | Thêm theo quy tắc hạng, nhập danh sách, cấp thủ công, thu hồi (bắt buộc lý do) |
| Validation | ≤ 50.000 dòng; cohort `^[A-Z][A-Z0-9_]*$`; `maxTickets` 1..`order.max_tickets` × số đơn cho phép |
| Loading | Thanh tiến độ khi nhập lô |
| Empty | "Đợt này mở cho mọi khách (không có quyền mua riêng)" |
| Success | Kết quả đếm: tạo / trùng / không khớp |
| Disabled | Đợt đã mở: nút "Thêm quyền" disabled, chỉ còn thu hồi |
| Responsive | Desktop |

### SCR-FAE-012 — Hàng xét duyệt rủi ro
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Theo dõi hồ sơ rủi ro theo thời gian thực trong đợt mở bán (bước giám sát của WF26) |
| Entry points | Menu Operations Center → "Công bằng & chống lạm dụng"; cảnh báo MOD-14 |
| Layout | Bộ lọc (sự kiện, mức, trạng thái, bộ phát hiện) → bảng hồ sơ (điểm, mức, top lý do, hạn chế hiện có, thời gian) → panel phải: phân bố mức và số hồ sơ mới mỗi phút |
| Components | RiskLevelChip (màu + chữ, không chỉ màu), ReasonTags, LiveCounter, ClusterBadge |
| Data | API-FAE-033; WebSocket `access.risk_flagged` |
| Actions | Nhận hồ sơ (→ SCR-FAE-013), lọc nhanh "CRITICAL chưa xử lý" |
| Empty | "Chưa có hồ sơ rủi ro cho sự kiện này" |
| Error | Mất WebSocket → banner "Đang cập nhật bằng polling 10 s" |
| Permission | Chỉ OP (AD, SA xem qua liên kết read-only); ORG/AN không thấy menu này (BR-FAE-040) |
| Responsive | Desktop (màn hình vận hành) |

### SCR-FAE-013 — Chi tiết hồ sơ rủi ro
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Xem bằng chứng, ra quyết định xác minh/hạn chế/bỏ qua, gỡ hạn chế |
| Layout | Đầu trang: điểm, mức, phiên bản bộ luật. Giữa: dòng thời gian tín hiệu (detector, mức độ, tham chiếu hold/đơn/queue entry/listing). Phải: cụm danh tính (số tài khoản liên kết, che PII), hạn chế hiện có, khiếu nại liên quan. Cuối: form quyết định |
| Components | SignalTimeline, ScoreBreakdownBar (đóng góp từng detector), DecisionForm (action, loại, phạm vi, thời hạn có trần, lý do ≥ 20 ký tự), LiftRestrictionDialog |
| Validation | Thời hạn ≤ 720 giờ; lý do bắt buộc; `PLATFORM` yêu cầu xác nhận lần hai |
| Success | Toast + trạng thái `ACTIONED`/`DISMISSED`; hồ sơ khóa sửa đồng thời bằng `If-Match` |
| Error | `FAE_VERSION_CONFLICT` → "Hồ sơ đã được người khác xử lý, tải lại" |
| Disabled | Hồ sơ `CLOSED`: form ẩn |
| Responsive | Desktop |

### SCR-FAE-014 — Hàng khiếu nại (Operator)
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Xét khiếu nại lần 1 trong SLA |
| Layout | Bảng khiếu nại sắp theo `dueAt` (badge quá hạn), lọc sự kiện/loại đối tượng → panel chi tiết: quyết định gốc + bằng chứng + trình bày khách + kết quả xác minh + yêu cầu hỗ trợ liên kết (MOD-09) |
| Actions | Nhận xét duyệt, Chấp nhận / Chấp nhận một phần (chọn hạn mới) / Từ chối, mỗi lựa chọn bắt buộc lý do |
| Disabled | Khiếu nại về quyết định do chính người xem ra: nút quyết định disabled + giải thích "Tách nhiệm vụ (BR-FAE-034)" |
| Empty | "Không có khiếu nại chờ xử lý" |
| Responsive | Desktop |

### SCR-FAE-015 — Khiếu nại của tôi
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Gửi khiếu nại, theo dõi, yêu cầu xem xét lại |
| Entry points | SCR-FAE-016 (nút "Khiếu nại" cạnh hạn chế); liên kết trong thông báo MOD-14; SCR-FAE-004 (entry bị loại) |
| Layout | Danh sách thẻ khiếu nại (đối tượng, trạng thái, hạn xử lý, kết quả) → form gửi mới (chọn quyết định, trình bày 20–2.000 ký tự, liên kết yêu cầu hỗ trợ tùy chọn) |
| Realtime | WebSocket `access.appeal_status_changed` |
| Actions | Gửi, rút (khi `SUBMITTED`), yêu cầu xem xét lại (khi `REJECTED`, một lần) |
| Validation | Đếm ký tự; chặn gửi khi đã có khiếu nại mở cho cùng đối tượng |
| Empty | "Bạn chưa có khiếu nại nào" |
| Success | "Đã gửi — sẽ được xử lý trước {dueAt}" |
| Responsive | Mobile-first |
| Accessibility | Trạng thái có nhãn chữ; thông báo cập nhật `aria-live="polite"` |

### SCR-FAE-016 — Trạng thái truy cập của tôi
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Biết mình có bị hạn chế/yêu cầu xác minh không, hạn mức mua còn lại, và tự xử lý |
| Entry points | Lỗi `FAE_VERIFICATION_REQUIRED`/`FAE_ACCESS_RESTRICTED` khi giữ ghế/vào hàng (chuyển hướng kèm `returnTo`); trang tài khoản |
| Layout | Khối "Cần xác minh" (thử thách, đếm ngược, số lần còn lại) → khối "Hạn chế đang áp dụng" (loại, sự kiện, lý do dạng phân loại, hết hạn, nút khiếu nại) → khối "Hạn mức mua" theo sự kiện đang theo dõi (API-FAE-026) |
| Actions | Gửi OTP/hoàn tất thử thách, khiếu nại, quay lại luồng mua |
| Realtime | `access.restriction_changed`, `access.verification_required` |
| Empty | "Tài khoản của bạn không có hạn chế nào" |
| Responsive | Mobile-first |
| Accessibility | Thử thách tương tác có phương án thay thế không phụ thuộc hình ảnh (OTP) |

### SCR-FAE-017 — Bộ luật rủi ro
| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Mục đích | Quản lý phiên bản bộ phát hiện, trọng số, ngưỡng mức, nửa đời decay |
| Layout | Danh sách phiên bản (ACTIVE/DRAFT/RETIRED) → trình soạn phiên bản DRAFT theo 5 detector → so sánh diff với ACTIVE → số liệu tham khảo: tỷ lệ cảnh báo nhầm được xác nhận theo phiên bản (FEAT-FAE-010) |
| Actions | Sao chép thành DRAFT, sửa, kích hoạt (chỉ người khác người tạo — nút disabled kèm giải thích), xem diff |
| Validation | Ngưỡng tăng dần; trọng số 0..100; `halfLifeHours` 1..168 |
| Permission | OP xem read-only; AD/SA sửa |
| Responsive | Desktop |

### SCR-FAE-018 — Quy tắc mua vé công bằng (công khai)
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (public, không cần đăng nhập) |
| Mục đích | Công khai quy tắc và thời gian áp dụng trước giờ mở bán (đặc tả v2 §16.3) |
| Entry points | Trang sự kiện → "Quy tắc mua vé công bằng"; SCR-FAE-003; thông báo `access.rules.published` |
| Layout | Dòng thời gian các đợt (pre-queue, mở bán, cửa sổ ngẫu nhiên, trả quota, hạn nhận quyền) → thẻ giới hạn mua → nhóm khách có quyền (tên nhóm, tỉ lệ quota) → chính sách chống lạm dụng và khiếu nại → commitment (copy được, link SCR-FAE-005) → lịch sử phiên bản |
| Data | API-FAE-047 |
| Empty | 404 → "Quy tắc sẽ được công bố trước giờ mở bán ít nhất 24 giờ" |
| Responsive | Mobile-first |
| Accessibility | Thời gian hiển thị theo múi giờ người xem + UTC; dòng thời gian có danh sách văn bản thay thế |

### SCR-FAE-019 — So sánh hiệu quả chính sách
| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | So sánh 2–6 chính sách thật/mô phỏng trên bộ chỉ số chuẩn hóa |
| Layout | Bộ chọn policy/run → bảng chỉ số (cột = chính sách) có tỷ lệ cầu/cung → biểu đồ cột tỷ lệ thành công theo cohort, biểu đồ Lorenz phân bố vé → banner cảnh báo "so sánh quan sát" |
| Components | PolicyRunPicker, MetricsCompareTable, CohortBarChart, LorenzCurveChart, CaveatBanner |
| Actions | So sánh, xuất (qua khung báo cáo MOD-11) |
| Empty | "Chọn ít nhất 2 chính sách đã đóng" |
| Error | `FAE_COMPARISON_INVALID` → nêu mục bị loại và lý do |
| Responsive | Desktop |

### SCR-FAE-020 — Xem xét lại khiếu nại (Admin)
| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Mục đích | Admin xét khiếu nại `ESCALATED` — quyết định cuối |
| Layout | Như SCR-FAE-014 + lịch sử quyết định lần 1 (người xét che một phần, lý do) |
| Actions | Chấp nhận / Chấp nhận một phần / Từ chối cuối cùng (lý do bắt buộc); gỡ hạn chế (API-FAE-036) |
| Disabled | Admin là người xét lần 1 hoặc người ra quyết định gốc → disabled (BR-FAE-034) |
| Empty | "Không có khiếu nại cần xem xét lại" |
| Responsive | Desktop |

## 3. Điều hướng

```mermaid
flowchart LR
    EVT["Trang sự kiện"] --> S3["SCR-FAE-003 Đăng ký lottery"]
    S3 --> S4["SCR-FAE-004 Lottery của tôi"]
    S4 --> S5["SCR-FAE-005 Kiểm chứng"]
    S4 --> WR["Phòng chờ MOD-05"]
    PH["Sales phase MOD-02"] --> S1["SCR-FAE-001 Cấu hình"]
    S1 --> S2["SCR-FAE-002 Mô phỏng"]
    S2 --> S7["SCR-FAE-007 Công bằng"]
    OPS["Operations Center"] --> S6["SCR-FAE-006 Giám sát"]
    S6 --> S9["SCR-FAE-009 Loại entry"]
    ADM["Admin Portal"] --> S8["SCR-FAE-008 Audit"]
    EVT --> S18["SCR-FAE-018 Quy tắc công khai"]
    S18 --> S5
    EVTO["Sự kiện (Organizer Portal)"] --> S10["SCR-FAE-010 Giới hạn mua"]
    PH --> S11["SCR-FAE-011 Quyền mua"]
    OPS --> S12["SCR-FAE-012 Hàng rủi ro"]
    S12 --> S13["SCR-FAE-013 Hồ sơ rủi ro"]
    OPS --> S14["SCR-FAE-014 Khiếu nại"]
    OPS --> S19["SCR-FAE-019 So sánh chính sách"]
    ME["Tài khoản của tôi"] --> S16["SCR-FAE-016 Trạng thái truy cập"]
    S16 --> S15["SCR-FAE-015 Khiếu nại của tôi"]
    ADM --> S17["SCR-FAE-017 Bộ luật rủi ro"]
    ADM --> S20["SCR-FAE-020 Xem xét lại"]
```
