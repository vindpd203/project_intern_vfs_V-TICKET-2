# 02. Sản phẩm, người dùng và giả định kinh doanh

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](03-MODULE-FEATURE-REVIEW.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

## Sản phẩm và giá trị

[Project scope](../../01-overview/project-scope.md) và [tầm nhìn](../../01-overview/product-vision.md) mô tả dự án nghiên cứu cá nhân, thanh toán mô phỏng. Khách cần mua được nhóm vé liền nhau, biết giá cuối và không mất chỗ khi trả tiền. Organizer cần quản lý đợt bán, lấp đầy ghế khó bán và có phương án khi sự kiện thay đổi. Venue Manager quản lý bố cục. Staff cần quyết định nhanh tại cổng. Kế toán và vận hành cần đối soát từng quyết định. Người hưởng lợi gồm cả người nhận vé khác người mua. [Mô hình kinh doanh L4–10](../../02-product-research/business-model.md#L4) giả định BTC trả phí và khách mua vé, chưa có doanh thu hay bằng chứng sẵn sàng trả phí.

| Mục tiêu và ví dụ | Giá trị có thể kiểm tra | Bằng chứng còn thiếu |
|---|---|---|
| BO-01, BRQ-001..009 | Một vé đến đúng khách, đúng suất, vào cửa một lần | E2E cả vé đánh số, vé 0 đồng và đứng |
| BO-02 | Giảm lợi thế do F5 và bot | Đo xác suất được vào theo thời điểm, không chỉ throughput |
| BO-03 | Gia đình ngồi cùng, hạn chế ghế lẻ | So tỷ lệ nhóm đủ chỗ, orphan và lấp đầy trên cùng nhu cầu. Báo riêng yêu cầu không thể thỏa |
| BO-04 | Thử chính sách mà không đổi giá trực tiếp | So cặp cùng seed và kiểm độ nhạy, chưa suy ra hành vi thật |
| BO-05 | Tránh tự đổi chỗ, bán lại ghế khi chưa xử lý vé | Khách từ chối hoặc không phản hồi, thử phục hồi trước giờ mở cổng |
| BO-06 | Truy vết tiền và vé | Dựng lại đơn từ event và đối chiếu ledger, gồm hoàn từng phần |

Nguồn [objectives L11–16 và KPI](../../01-overview/objectives.md#L11), [personas](../../03-business-analysis/user-personas.md), [journeys](../../03-business-analysis/user-journeys.md), [quy trình](../../03-business-analysis/business-processes.md) và [BRQ](../../03-business-analysis/business-requirements.md). Các persona là đầu vào thiết kế. Khi khách chọn tự động nhưng không có dãy liền, đưa lựa chọn đổi khu, giảm số hoặc đồng ý tách, ghi nhận lý do từ chối. Cần phỏng vấn người mua theo nhóm và người vận hành để biết họ ưu tiên giá, liền kề hay thời gian.

## Phạm vi và quyết định

[Ước lượng §7](../../17-planning/mvp-scope.md#L170) ghi 748 SP ≈ 125 tuần với một intern và riêng Must 427 SP ≈ 71 tuần. Cả hai giả định khoảng 6 SP/tuần. Nếu đo được 4 SP/tuần thì riêng Must cần khoảng 107 tuần, ở 8 SP/tuần vẫn khoảng 54 tuần, làm tròn lên. Đây là phân tích độ nhạy, chưa có velocity thực đo để cam kết ngày giao. Đo lại sau hai sprint với cùng Definition of Done trước khi chốt phần còn lại.

- Xương sống gồm tạo và duyệt sự kiện, sơ đồ versioned, chọn/giữ, thanh toán giả lập, vé, check-in và đối soát. Auth, phân quyền, thông báo và audit hỗ trợ trực tiếp. Hàng chờ chỉ cần bật khi đợt bán yêu cầu.
- [V2 §ưu tiên](../../04-requirements/spec-v2-mapping.md) là phiên bản **đặc tả**. Phase 0–5 thay nhãn MVP/P1/P2 cũ. Không có căn cứ đổi Phase thành phiên bản phát hành V1/V2. [MVP §7](../../17-planning/mvp-scope.md#L168) có thứ tự cắt và trigger nhưng chưa chỉ ra ngày kết thúc thực tập, ngân sách hoặc cam kết tối thiểu đã ký. UNKNOWN về lịch. MS-2 là ứng viên demo giao dịch. Để chứng minh điểm khác biệt cần thêm PoC chọn ghế và một kịch bản phục hồi, không tự chuyển các mục này thành cam kết.
- Có thể hoãn huấn luyện ML, thị trường thứ cấp đầy đủ, mô phỏng nhiều chính sách và dashboard nâng cao nếu thiếu thời gian. Những chức năng này có giá trị nghiên cứu riêng nhưng chưa cần để kiểm chứng đặt chỗ đúng. Giữ giới hạn tiền giả, không tự thêm thanh toán thật, KYC thật hay app native.
- [Nghiên cứu thị trường L22](../../02-product-research/market-research.md#L22) tự ghi dữ liệu chưa kiểm chứng. [Điểm khác biệt L4](../../02-product-research/product-differentiation.md#L4) là giả thuyết. Tin quá tải không chứng minh nguyên nhân kỹ thuật. Thiếu mô tả công khai ở đối thủ không chứng minh độc quyền. Chưa khảo sát thị trường bên ngoài trong audit này.
- [FR](../../04-requirements/functional-requirements.md), [NFR](../../04-requirements/non-functional-requirements.md), [AC](../../04-requirements/acceptance-criteria.md) và [RTM kiểm toán](14-REQUIREMENTS-TRACEABILITY.md) hỗ trợ lập test. Nhãn bao phủ không giải quyết hai quy tắc cùng đưa ra kết quả trái nhau.

<a id="vt-audit-021"></a>

### VT-AUDIT-021 — Cửa nghiệm thu MS-0 đòi không có chức năng triển khai

- Severity: P1
- Category: Kế hoạch
- Status: OPEN
- Affected Modules: GEN, ACC, OPS
- Source Files: [milestones.md L35](../../17-planning/milestones.md#L35) · [PROGRESS.md L9](../../../../PROGRESS.md#L9) · [sprint-planning.md L45](../../17-planning/sprint-planning.md#L45) · [milestones.md L14](../../17-planning/milestones.md#L14)
- Evidence: MS-0 đòi ghi 0 chức năng, trong khi đã có 15 route Identity. MS-0 bao gồm TASK-029 nhưng lịch chuyển sang sprint 7 sau mốc sprint 6.
- Current Behavior: Ghi 0 chức năng và hoàn tất 022..030 ở sprint 6
- Expected Behavior: Ghi phạm vi thực tế, tách điều kiện chạy FE khỏi hoàn tất TASK-029
- Root Cause: Giữ tiêu chí của lần khởi tạo.
- Business Impact: Không thể ký nghiệm thu trung thực.
- Technical Impact: CI và báo cáo mốc không chung tiêu chí.
- Failure Scenario: Có khung FE chạy nhưng chưa cài đủ thư viện, hai reviewer chấm khác nhau.
- Recommended Solution: Chốt danh sách bằng chứng MS-0, đánh dấu phần 029 dời mốc.
- Alternative Solution: Dời MS-0 đến khi đủ toàn bộ 029.
- Trade-offs: Tách tiêu chí giữ được PoC độc lập, phải quản lý phần việc chuyển tiếp.
- Estimated Effort: S
- Dependencies: PO, lead, TASK-029
- Acceptance Criteria: Đối chiếu backlog, milestone, sprint và progress cùng một SHA cho cùng kết luận. Không đánh dấu xong PoC khi chưa đo.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Ghi 0 chức năng và hoàn tất 022..030 ở sprint 6” → Sau “Ghi phạm vi thực tế, tách điều kiện chạy FE khỏi hoàn tất TASK-029” (đề xuất).

<a id="vt-audit-022"></a>

### VT-AUDIT-022 — Chưa có kết quả kiểm chứng ưu tiên chọn ghế của người mua

- Severity: P4
- Category: Nghiên cứu
- Status: OPEN
- Affected Modules: SSA, REC
- Source Files: [product-differentiation.md L4](../../02-product-research/product-differentiation.md#L4) · [objectives.md L13](../../01-overview/objectives.md#L13)
- Evidence: BO-03 gắn mục tiêu với chỉ số mô phỏng. Chưa thấy bằng chứng người mua chấp nhận đánh đổi.
- Current Behavior: So orphan và độ hài lòng mô phỏng
- Expected Behavior: Ghi lựa chọn thực tế trên hai phương án cùng giá và ghi rõ cỡ mẫu
- Root Cause: Giả thuyết nghiên cứu đang mở.
- Business Impact: Có thể giảm orphan nhưng người mua bỏ chọn.
- Technical Impact: Hiệu chỉnh trọng số theo proxy sai.
- Failure Scenario: Nhóm chọn gần lối đi thay vì trung tâm.
- Recommended Solution: Nếu muốn tuyên bố giá trị thị trường, thử hai gợi ý trên prototype với nhóm người mua.
- Alternative Solution: Chỉ công bố kết quả mô phỏng.
- Trade-offs: Thử người thật tốn tuyển mẫu, mô phỏng rẻ nhưng giới hạn ngoại suy.
- Estimated Effort: M
- Dependencies: PO và mẫu có đồng ý
- Acceptance Criteria: Ghi phương pháp, giới hạn và kết quả hoặc ghi rõ chỉ đánh giá thuật toán.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “So orphan và độ hài lòng mô phỏng” → Sau “Ghi lựa chọn thực tế trên hai phương án cùng giá và ghi rõ cỡ mẫu” (đề xuất).
