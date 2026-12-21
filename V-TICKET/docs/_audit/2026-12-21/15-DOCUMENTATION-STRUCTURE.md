# 15. Cấu trúc và khả năng bảo trì

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](16-IMPLEMENTATION-READINESS.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

## Đường đọc cho người mới

Bắt đầu ở [README.md](../../README.md), tìm mã thay vì tên file lặp lại như features.md. Đối chiếu [thuật ngữ](../../01-overview/glossary.md), [owner](../../08-system-design/domain-model.md), [invariant](../../03-business-analysis/business-invariants.md) và [scope](../../05-roles-permissions/role-overview.md). Từ một hàng [RTM](../../04-requirements/requirements-traceability.md) sang feature → quy tắc → workflow liên module → API và data model → AC, TC → [DoD](../../17-planning/definition-of-done.md). Ví dụ xem [16-IMPLEMENTATION-READINESS](16-IMPLEMENTATION-READINESS.md). Tên mã dễ tìm theo module nhưng một ô tổng kiểu “17 TC” buộc tra tiếp test-cases.md. Bảy file không có link đến trực tiếp trong docs chưa đủ kết luận là rác. Xem [01-DOCUMENTATION-INVENTORY](01-DOCUMENTATION-INVENTORY.md).

## Quyết định bảo trì

| Thao tác | Đối tượng và lý do |
|---|---|
| Giữ | 18 nhóm đánh số, mindmap gốc, glossary, ADR-001/002/015/016. Mã ổn định giúp truy ngược quyết định. Giữ lịch sử ADR và thêm liên kết superseded khi thay quyết định. |
| Sửa | Ưu tiên danh sách [17-IMPROVEMENT-ROADMAP](17-IMPROVEMENT-ROADMAP.md). Ghi version contract và mốc kiểm chứng theo commit/test tại chỗ khi chuyển Planned sang Implemented. Phân biệt phiên bản định hướng sản phẩm với phiên bản API. |
| Bổ sung | Trong WF15 thêm bảng đồng hồ, owner và điều kiện dừng. Trong RTM thêm liên kết ngược. Chưa cần file đặc tả mới, chỉ lưu kết quả benchmark khi chạy thật. |
| Gộp | Duy trì số quyền tại permission-matrix.md, từ authorization.md dẫn link tới đó. Tương tự, thay bản sao số context ở README dự án bằng link domain-model. |
| Tách | Tách phần tra cứu theo module và phần diễn giải trong requirements-traceability.md bằng mục lục neo ngay trong file. Chỉ chia file vật lý khi đo được xung đột chỉnh sửa. |
| Đổi tên, bỏ | Không có file trùng nguyên văn cần xóa hay tên bắt buộc đổi. Bỏ các con số lặp, giữ alias mã cũ để đọc mindmap. |
| Hoãn | Chưa cần mở rộng benchmark-plan.md của nhóm tối ưu nâng cao và prototype toàn bộ portal trước khi chạy được một lượt mua vé. |

Mỗi thay đổi nên có một owner, diff bảng nguồn, đối chiếu hai chiều ID và test âm. Bổ sung kiểm neo Unicode vào [kiểm tra docs](../../../../scripts/docs/check.mjs), tách thống kê _audit, ưu tiên link tương đối. Dùng [quy trình đồng bộ](../../../../AGENTS.md) để xác định tài liệu bị ảnh hưởng. Tránh sinh thêm bản sao ma trận thủ công.
<a id="vt-audit-151"></a>

### VT-AUDIT-151 — Liên kết xử lý mâu thuẫn quyền trỏ tới neo cũ

- Severity: P3
- Category: Điều hướng
- Status: OPEN
- Affected Modules: ACC
- Source Files: [access-control.md L99](../../05-roles-permissions/access-control.md#L99) · [permission-matrix.md L703](../../05-roles-permissions/permission-matrix.md#L703)
- Evidence: Tiêu đề đích chỉ còn “4. Xử lý mâu thuẫn”.
- Current Behavior: #4-xử-lý-mâu-thuẫn-mt-01mt-11
- Expected Behavior: #4-xử-lý-mâu-thuẫn
- Root Cause: Tiêu đề đổi nhưng fragment giữ nguyên.
- Business Impact: Người duyệt khó tra quyết định.
- Technical Impact: Kiểm đường dẫn file vẫn qua.
- Failure Scenario: Mở link đến đầu ma trận dài.
- Recommended Solution: Đổi fragment và kiểm neo.
- Alternative Solution: Dùng id HTML ổn định.
- Trade-offs: Id cần bảo trì riêng.
- Estimated Effort: S
- Dependencies: Tiêu đề đích
- Acceptance Criteria: Nhấp link đến đúng mục 4.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “#4-xử-lý-mâu-thuẫn-mt-01mt-11” → Sau “#4-xử-lý-mâu-thuẫn” (đề xuất).

<a id="vt-audit-152"></a>

### VT-AUDIT-152 — Tài liệu nhập môn chưa theo kịp cấu trúc dự án

- Severity: P2
- Category: Onboarding
- Status: OPEN
- Affected Modules: ACC, OPS, toàn dự án
- Source Files: [README.md L112](../../../README.md#L112) · [domain-model.md L14](../../08-system-design/domain-model.md#L14) · [AGENTS.md L30](../../../../AGENTS.md#L30) · [README.md L204](../../../README.md#L204) · [App.tsx L1](../../../Frontend/src/App.tsx#L1)
- Evidence: Danh sách L14–25 có 12 dòng. Frontend có scaffold.
- Current Behavior: 9 context, Frontend chưa tạo.
- Expected Behavior: Dẫn bảng 12 context và ghi Frontend mới có khung Vite.
- Root Cause: Mô tả tĩnh ở nhiều nơi.
- Business Impact: Ước lượng sai phạm vi.
- Technical Impact: Có thể dựng lại scaffold.
- Failure Scenario: Người mới bỏ sót các owner khi lập bản đồ.
- Recommended Solution: Liên kết bảng chuẩn và mô tả đúng mức triển khai.
- Alternative Solution: Sinh mục lục tự động.
- Trade-offs: Sinh tự động tốn bảo trì.
- Estimated Effort: S
- Dependencies: Bảng domain và cây dự án
- Acceptance Criteria: Từ cả hai điểm vào tìm đúng context và nhận ra khung giao diện.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “9 context, Frontend chưa tạo.” → Sau “Dẫn bảng 12 context và ghi Frontend mới có khung Vite.” (đề xuất).
