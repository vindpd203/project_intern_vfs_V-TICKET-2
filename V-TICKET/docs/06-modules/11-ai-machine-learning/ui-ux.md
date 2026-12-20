# UI/UX — MOD-11 AI & Machine Learning (AIM)

> Portal theo 6 portal của đặc tả v2 ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)): Customer Portal `/`, Organizer Portal `/organizer/...` (báo cáo: `/organizer/reports/...`), Finance Portal `/finance/...` (`/finance/reports`), Operations Center `/ops/...` (phân tích: `/ops/analytics/...`), Admin Portal `/admin/...`. Tiền tố cũ `/analytics/...` — Deprecated (ADR-014) → `/ops/analytics/...`. Staff Portal không có màn hình AIM. 21 màn hình (SCR-AIM-001..021), trạng thái **⬜ Not Started (Planned)**, Phase 5. Dashboard vận hành của từng module nghiệp vụ do module đó sở hữu; dashboard kỹ thuật/hệ thống thuộc MOD-14; AIM cung cấp khung báo cáo + read model phân tích.
> Nguyên tắc hiển thị dự báo: luôn hiển thị **khoảng** (P10–P90) + phiên bản mô hình + nhãn chất lượng dữ liệu (`INSUFFICIENT_DATA`, `SYNTHETIC_ONLY`); không dùng ngôn ngữ khẳng định ("sẽ bán hết") mà dùng xác suất.

## 1. Danh mục màn hình

| SCR | Tên | Route | Portal | Roles | API |
|---|---|---|---|---|---|
| SCR-AIM-001 | Danh mục dataset | `/ops/analytics/ml/datasets` (route cũ `/analytics/ml/datasets` — Deprecated (ADR-014)) | Operations Center | Analyst; Admin/SA (metadata, qua Admin Portal `/admin/ml/policy`) | API-AIM-001, 002 |
| SCR-AIM-002 | Chi tiết dataset | `/ops/analytics/ml/datasets/{datasetId}` | Operations Center | Analyst | API-AIM-001, 003 |
| SCR-AIM-003 | Feature specs | `/ops/analytics/ml/feature-specs` | Operations Center | Analyst | API-AIM-004, 005 |
| SCR-AIM-004 | Mô hình & phiên bản | `/ops/analytics/ml/models/{modelId}` | Operations Center | Analyst, Operator; Admin (chỉ đọc + rollback) | API-AIM-006, 007, 008, 012, 014, 033 |
| SCR-AIM-005 | Báo cáo đánh giá (model card) | `/ops/analytics/ml/models/{modelId}/versions/{versionId}` | Operations Center | Analyst, Admin | API-AIM-008, 011, 024 |
| SCR-AIM-006 | Duyệt promotion | `/admin/ml/approvals` — **Deprecated (ADR-014) → hộp phê duyệt MOD-01 SCR-ACC-027 `/admin/approvals`** (lọc `subjectType=ML_MODEL_VERSION`, link "Mở đối tượng" → SCR-AIM-005) | Admin Portal | Admin | API-AIM-008 (API-AIM-013 Deprecated) |
| SCR-AIM-007 | Dashboard dự báo sự kiện | `/organizer/reports/events/{eventId}/forecasts` (route cũ `/organizer/events/{eventId}/forecasts` chuyển hướng) | Organizer Portal; Finance Portal (thẻ doanh thu qua SCR-AIM-015) | Organizer, Analyst (scope tổ chức), Accountant (doanh thu) | API-AIM-016, 025, 043 |
| SCR-AIM-008 | Cảnh báo bất thường & rủi ro | `/ops/anomalies` | Operations Center | Operator; Admin (xem); Analyst (bút danh, chỉ đọc) | API-AIM-017, 018, 031, 032 |
| SCR-AIM-009 | Phân nhóm khách | `/ops/analytics/segments`; Organizer xem trong `/organizer/reports/segments` | Operations Center; Organizer Portal | Analyst, Organizer | API-AIM-021 |
| SCR-AIM-010 | Panel bỏ hàng đợi | `/ops/queue-rooms/{roomId}` (tab "Dự báo bỏ hàng đợi") | Operations Center | Operator, Organizer (xem qua Organizer Portal màn hình hàng đợi của MOD-07) | API-AIM-022 |
| SCR-AIM-011 | Khối "Gợi ý cho bạn" | `/events` (component) | Customer Portal | Customer, Guest | API-AIM-019, 020 |
| SCR-AIM-012 | Chính sách ML & kill switch | `/admin/ml/policy` | Admin Portal | Super Admin | API-AIM-023, 034 |
| SCR-AIM-013 | Trung tâm báo cáo nhà tổ chức | `/organizer/reports` | Organizer Portal | Organizer, Analyst (scope tổ chức) | API-AIM-042, 035, 038, 039, 040, 041 |
| SCR-AIM-014 | Báo cáo sự kiện & sau sự kiện | `/organizer/reports/events/{eventId}` | Organizer Portal | Organizer, Analyst, Venue Manager (chỉ khối lấp đầy) | API-AIM-043, 038, 040 |
| SCR-AIM-015 | Báo cáo tài chính | `/finance/reports` | Finance Portal | Accountant | API-AIM-044, 035..041 (mẫu `FIN_*`) |
| SCR-AIM-016 | Dashboard phân tích tổng quan | `/ops/analytics` | Operations Center | Analyst, Operator | API-AIM-045, 025 |
| SCR-AIM-017 | Thư viện báo cáo & lịch gửi | `/ops/analytics/reports`, `/organizer/reports/library`, `/finance/reports/library` | Operations Center; Organizer Portal; Finance Portal | Analyst, Operator, Organizer, Accountant (theo scope) | API-AIM-035..041 |
| SCR-AIM-018 | Giám sát mô hình & chế độ dự phòng | `/ops/analytics/ml/monitoring` | Operations Center | Analyst, Operator; Super Admin (đổi chế độ qua SCR-AIM-012) | API-AIM-033, 034 |
| SCR-AIM-019 | Phân tích giá & khuyến mãi | `/organizer/reports/events/{eventId}/pricing` | Organizer Portal | Organizer, Analyst; Accountant (xem) | API-AIM-029, 030 |
| SCR-AIM-020 | Khối "Sự kiện tương tự" | `/events/{eventSlug}` (component trong SCR-EVT-002) | Customer Portal | Guest, Customer | API-AIM-026 |
| SCR-AIM-021 | Gợi ý khu vực khi chọn ghế | `/events/{eventSlug}/performances/{performanceId}/seats` (component trong SCR-BKG-001) | Customer Portal | Guest, Customer | API-AIM-027 |

## 2. Đặc tả

### SCR-AIM-001 / 002 — Dataset
Bảng: kind, nguồn (badge REAL/SYNTHETIC/MIXED + % mô phỏng), cửa sổ, số dòng, trạng thái, người tạo. Nút "Tạo dataset" → form (nguồn, cửa sổ ≤ 365 ngày, loại event multi-select, run mô phỏng nếu nguồn SIMULATION). Chi tiết: lineage dạng cây (RAW → CLEANED → FEATURES), báo cáo chất lượng (biểu đồ null rate), checksum. States: BUILDING có progress (polling 5 s); FAILED hiển thị `failureReason` dịch tiếng Việt; Empty "Chưa có dataset — bắt đầu từ dữ liệu mô phỏng nếu chưa có dữ liệu thật".

### SCR-AIM-003 — Feature specs
Danh sách spec + version + mô tả từng feature (tên, cửa sổ, nguồn). Nút "Tạo feature dataset" chọn dataset CLEANED. Kết quả leakage check hiển thị rõ (xanh/đỏ).

### SCR-AIM-004 — Mô hình & phiên bản
Header: họ mô hình, trạng thái bật/tắt, version PRODUCTION hiện tại. Bảng version: số, thuật toán, dataset, % mô phỏng, metric chính vs baseline, trạng thái. Actions theo quyền: "Huấn luyện" (Analyst), "Đánh giá", "Đề xuất promote" (disabled + tooltip lý do khi chưa vượt baseline), "Rollback về version này" (Admin/Operator, chỉ hiện với version `was_production`). Rollback cần nhập lý do ≥ 20 ký tự, hộp xác nhận.

### SCR-AIM-005 — Model card
Phần: Mục đích · Dữ liệu (nguồn, cửa sổ, % mô phỏng, seed) · Thuật toán & hyperparams · Kết quả (metric chính, baseline, % cải thiện, guardrail, theo fold, tách REAL/SYNTHETIC) · Hạn chế đã biết (bắt buộc nhập khi đề xuất) · Lineage (git sha, artifact sha256). Banner vàng khi `syntheticRatio ≥ 0.5`: "Mô hình học chủ yếu từ dữ liệu mô phỏng — độ chính xác trên thị trường thật chưa được kiểm chứng".

### SCR-AIM-006 — Duyệt promotion
> **Deprecated (ADR-014) → hộp phê duyệt MOD-01** (SCR-ACC-027, `subjectType=ML_MODEL_VERSION`). Nội dung dưới đây giữ làm tham chiếu cho quy tắc SoD vẫn áp dụng trong engine phê duyệt; AIM chỉ cung cấp model card (SCR-AIM-005) làm trang "Mở đối tượng".

Hàng đợi `PENDING_APPROVAL`; mở model card; nút Duyệt/Từ chối (ghi chú bắt buộc). Nếu Admin là trainer/requester: nút ẩn, thông điệp "Bạn không thể duyệt phiên bản do mình huấn luyện/đề xuất".

### SCR-AIM-007 — Dashboard dự báo (Organizer)
| Mục | Nội dung |
|---|---|
| Layout | Chọn suất diễn → các thẻ: Nhu cầu (fan chart P10–P90 theo ngày, theo hạng, theo khu vực), Doanh thu (khoảng + đã thực thu, theo khu vực), Bán hết (xác suất theo hạng + khoảng thời điểm), Lấp đầy (tỷ lệ lấp đầy & tỷ lệ có mặt dự kiến — FEAT-AIM-019), Lưu lượng mở bán (khi suất `SCHEDULED` có đợt bán sắp mở — FEAT-AIM-014) |
| Labels | Badge chất lượng dữ liệu; "Cập nhật lúc …"; "Phiên bản mô hình v…" |
| Advisory | Dòng cố định: "Dự báo chỉ để tham khảo. Mọi thay đổi giá, suất diễn, đợt bán thực hiện tại màn hình tương ứng và cần xác nhận của bạn." Link tới màn hình EVT/PRC (không có nút "áp dụng tự động") |
| States | Không có mô hình → "Tính năng dự báo chưa sẵn sàng"; tắt → "Tạm ngưng bởi quản trị"; hết hạn → "Chưa có dự báo mới"; chế độ dự phòng (`RULE_BASED_FALLBACK`) → nhãn "Ước tính theo quy tắc, độ chính xác thấp hơn"; suất `POSTPONED`/`CANCELLED` → "Dự báo đã vô hiệu do suất thay đổi"; Accountant chỉ thấy thẻ Doanh thu |
| Responsive | Mobile: thẻ xếp dọc, biểu đồ cuộn ngang |
| A11y | Biểu đồ có bảng số liệu thay thế |

### SCR-AIM-008 — Cảnh báo bất thường
Danh sách realtime (WebSocket `ml.anomaly_detected`), sắp theo điểm. Chi tiết: top feature với giá trị và mức đóng góp, dòng thời gian event bút danh. Actions: "Xác nhận" / "Báo động giả" (ghi chú bắt buộc), link "Mở hồ sơ tài khoản tại quản trị người dùng" (yêu cầu quyền MOD-01 riêng). Không có nút khóa tài khoản trong màn hình này (BR-AIM-019).

Mở rộng theo đặc tả v2 (FEAT-AIM-020, 021): bộ lọc loại (`ABNORMAL_PURCHASE`, `REPEATED_HOLD`, `ABNORMAL_TRANSACTION`, `ABNORMAL_TRANSFER`), mức độ, trạng thái (`OPEN`/`ACKNOWLEDGED`/`RESOLVED`/`DISMISSED`), sự kiện/suất, người phụ trách; cột số lần lặp (`occurrenceCount`) và hạn SLA (quá `ml.alert_ack_sla_minutes` → badge "Quá hạn"). Actions: "Nhận xử lý" (acknowledge), "Phân công", "Đóng" (kết quả `CONFIRMED`/`NO_ACTION`, ghi chú ≥ 20 ký tự, liên kết hành động đã làm ở module khác), "Báo động giả" (→ `DISMISSED`, nhãn `FALSE_POSITIVE`). Operator thấy `subjectUserId`; Analyst chỉ thấy bút danh, không có nút xử lý. Cập nhật realtime qua `ml.anomaly_detected` + `ml.alert_updated`. Link "Điểm rủi ro gian lận" mở màn hình MOD-16 khi có quyền.

### SCR-AIM-009 — Phân nhóm
Bảng/thẻ nhóm với kích thước và mô tả trung vị; ghi chú "N người thuộc các nhóm nhỏ đã được gộp vào 'Khác'". Xuất CSV tổng hợp. Không có tìm kiếm theo người.

### SCR-AIM-010 — Panel bỏ hàng đợi
Số đang chờ, dự kiến bỏ 10 phút (khoảng), ETA hiệu chỉnh, biểu đồ 60 phút gần nhất (dự báo vs thực tế). Nhãn: "Không ảnh hưởng thứ tự hàng đợi".

### SCR-AIM-011 — Gợi ý cho bạn
Carousel 6–10 thẻ sự kiện, mỗi thẻ có lý do ngắn ("Cùng thể loại bạn đã mua"). Link "Vì sao tôi thấy gợi ý này?" → giải thích + link cài đặt quyền riêng tư (MOD-01). Guest/không consent: tiêu đề "Sự kiện nổi bật". Loading skeleton; lỗi → ẩn khối (không chặn trang).

### SCR-AIM-012 — Chính sách ML
Toggle từng họ mô hình (xác nhận hai bước, hiển thị consumer bị ảnh hưởng), tham số retention, ngưỡng mô phỏng, `minGroupSize`. Lịch sử thay đổi (audit).

### SCR-AIM-013 — Trung tâm báo cáo nhà tổ chức (Organizer Portal)
| Mục | Nội dung |
|---|---|
| Layout | Bộ lọc kỳ (ngày/tuần/tháng/tùy chọn ≤ 366 ngày) + bộ lọc sự kiện; hàng KPI: vé bán, doanh thu gộp/thuần, tỷ lệ lấp đầy, tỷ lệ hoàn, tỷ lệ chuyển đổi (khi MOD-14 cung cấp lượt xem — nếu chưa có hiển thị "Chưa có dữ liệu lượt xem"); biểu đồ bán theo ngày; bảng top sự kiện; danh sách báo cáo gần đây (link SCR-AIM-017) |
| Labels | "Dữ liệu tính đến …" (`dataAsOf`); badge "Dữ liệu trễ" khi projection trễ > `analytics.projection_stale_minutes` (BR-AIM-051) |
| Actions | "Xuất" (CSV/XLSX/PDF — chỉ hiện khi có PERM-AIM-024), "Lên lịch gửi" (→ SCR-AIM-017), mở chi tiết sự kiện (→ SCR-AIM-014) |
| States | Loading skeleton; rỗng "Chưa có dữ liệu bán trong kỳ"; lỗi → thông báo + nút thử lại (không chặn các khối khác) |
| Responsive / A11y | Mobile: KPI 2 cột, bảng cuộn ngang; mỗi biểu đồ có bảng số liệu thay thế |

### SCR-AIM-014 — Báo cáo sự kiện & tổng kết sau sự kiện
Tabs: "Bán vé" (theo ngày, theo hạng, theo khu vực), "Lấp đầy" (bản đồ nhiệt theo khu vực từ `analytics_daily_facts` — không phải trạng thái ghế realtime; Venue Manager chỉ thấy tab này), "Doanh thu" (gộp, giảm giá, hoàn, thuần theo khu vực), "Tổng kết" (chỉ hiện khi suất `COMPLETED`: dự báo vs thực tế cho nhu cầu/doanh thu/lấp đầy, tỷ lệ check-in, tỷ lệ chuyển nhượng/bán lại, sai số mô hình). Nút "Tạo báo cáo tổng kết" tạo run mẫu `EVENT_POST_MORTEM` (WF30 (WF-GEN-030)). Suất `CANCELLED`/`POSTPONED` hiển thị nhãn và loại khỏi so sánh dự báo (EC-AIM-018).

### SCR-AIM-015 — Báo cáo tài chính (Finance Portal)
Mẫu `FIN_*` (doanh thu ngày/tháng, hoàn tiền, phí, theo tổ chức trong scope). Chỉ số tiền lấy từ read model đối soát (nguồn sự thật vẫn là MOD-05/MOD-08). Không có dự báo nhu cầu chi tiết; chỉ thẻ "Dự báo doanh thu" (khoảng P10–P90) của SCR-AIM-007. Xuất XLSX mặc định. Mọi lần xuất ghi `audit_logs`.

### SCR-AIM-016 — Dashboard phân tích tổng quan (Operations Center)
KPI toàn nền tảng (đơn, vé, doanh thu, lấp đầy, tỷ lệ hoàn), lịch đợt mở bán sắp tới kèm dự báo lưu lượng (FEAT-AIM-014: khoảng P10–P90 người vào hàng đợi, giờ cao điểm), số cảnh báo `OPEN` theo mức độ (link SCR-AIM-008), trạng thái sức khỏe mô hình (link SCR-AIM-018). Analyst thấy dữ liệu bút danh; không có chỉ số kỹ thuật (CPU, độ trễ API) — thuộc dashboard hệ thống MOD-14.

### SCR-AIM-017 — Thư viện báo cáo & lịch gửi
Tabs "Mẫu hệ thống" / "Báo cáo đã lưu" / "Lần chạy" / "Tệp đã xuất". Form định nghĩa: mẫu, tham số (form sinh từ JSON Schema của mẫu), lịch (`DAILY`/`WEEKLY`/`MONTHLY`, giờ chạy, múi giờ `Asia/Ho_Chi_Minh`), người nhận (chỉ người cùng scope — lỗi `AIM_REPORT_RECIPIENT_OUT_OF_SCOPE`), định dạng gửi kèm. Lần chạy: trạng thái `QUEUED`/`RUNNING`/`SUCCEEDED`/`FAILED`/`CANCELLED`, nhãn "Đã có bản mới hơn" khi `is_superseded`. Tệp đã xuất: định dạng, kích thước, hạn tải (`expiresAt`); hết hạn → nút "Xuất lại". Realtime qua `report.run_completed`, `report.export_ready` (kênh `user:{userId}:reports`), mất kết nối → polling 15 s.

### SCR-AIM-018 — Giám sát mô hình & chế độ dự phòng
Bảng 12 họ mô hình: version PRODUCTION, `servingMode` (MODEL/FALLBACK_ONLY), `healthStatus` (OK/DEGRADED/UNKNOWN), metric live vs baseline, PSI cao nhất. Chi tiết: biểu đồ sai số theo ngày, danh sách quy tắc dự phòng (`fallback_rule_code`, mô tả, điều kiện kích hoạt). Badge đỏ khi `DEGRADED`; gợi ý "Huấn luyện lại" (link SCR-AIM-004). Đổi chế độ phục vụ chỉ ở SCR-AIM-012 (Super Admin).

### SCR-AIM-019 — Phân tích giá & khuyến mãi
Tab "Giá": hệ số co giãn theo hạng/khu vực (khoảng tin cậy), nhãn "Không đủ biến động giá để kết luận" khi < `ml.price_eval_min_days`. Tab "Khuyến mãi": form what-if (tối đa 15 chương trình, loại, mức giảm, thời gian) → kết quả uplift vé/doanh thu dạng khoảng, cảnh báo cộng dồn và ăn mòn doanh thu. Dòng cố định: "Kết quả mô phỏng không tự áp dụng; tạo khuyến mãi tại màn hình MOD-02/MOD-06".

### SCR-AIM-020 — Khối "Sự kiện tương tự"
4–8 thẻ sự kiện `PUBLISHED` có suất `ON_SALE`/`SCHEDULED`, lý do ngắn ("Cùng thể loại", "Cùng địa điểm"). Không cá nhân hóa, không cần consent. Lỗi/rỗng → ẩn khối.

### SCR-AIM-021 — Gợi ý khu vực khi chọn ghế
Thanh chip trên sơ đồ ghế (SCR-BKG-001): tối đa 3 khu vực gợi ý cho `quantity` đã chọn, mỗi chip: tên khu, giá từ, "còn khoảng N ghế liền kề" (từ `AVAILABLE`, không tính `HELD`/`PAYMENT_PENDING`/`BLOCKED`/`MAINTENANCE`/`RESERVED`/`RECOVERY_HOLD`), lý do. Bấm chip → zoom tới khu vực (không tự giữ ghế). Nhãn "Gợi ý theo quy tắc" khi đang ở chế độ dự phòng. Không consent → gợi ý không cá nhân hóa. Lỗi → ẩn thanh chip, không chặn chọn ghế.
