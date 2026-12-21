# REMEDIATION-TRACKER · V-TICKET · 21/12/2026

[Trạng thái](FINAL-READINESS-REPORT.md) · [Kế hoạch](REMEDIATION-PLAN.md) · [Theo dõi](REMEDIATION-TRACKER.md) · [Quyết định mở](OPEN-DECISIONS.md) · [Audit gốc](2026-12-21/00-AUDIT-SUMMARY.md)

Đợt sửa có hai lượt:

- **Lượt 1** (10:29–10:36): sửa 209 file Markdown nhưng không ghi lại đã xử lý FIX nào.
- **Lượt 2**: bốn reviewer chỉ đọc đối chiếu lại từng FIX với audit gốc và tài liệu hiện tại, sau đó sửa nốt các khoảng trống họ chỉ ra.

Ý nghĩa trạng thái trong bảng:

- VERIFIED: reviewer đã đọc lại, đủ bằng chứng và không cần sửa thêm.
- RESOLVED: đã sửa ở lượt 2, chưa có lượt review độc lập thứ hai.
- NEEDS_DECISION: tài liệu đã ghi quy tắc an toàn tạm thời, còn chờ Product Owner chọn phương án.
- BLOCKED: muốn đóng phải sửa code hoặc CI, nằm ngoài phạm vi chỉ sửa tài liệu.

| Issue | Mức | File chính | Hành động | Trạng thái | Kiểm chứng |
|---|---|---|---|---|---|
| [VT-AUDIT-101](2026-12-21/10-DATABASE-API-REVIEW.md#vt-audit-101) | P0 | BKG data-model, TKT data-model/features, domain-events, project-scope, TC-BKG-064 | Lượt 1 thêm XOR `performance_seat_id`/`zone_inventory_id` cho item và vé. Lượt 2 ghi phạm vi vé đứng (mỗi item một vé) và thêm biến thể hỗn hợp, replay, đơn 0 đồng vào TC-BKG-064 | RESOLVED · PO chọn phạm vi demo ở [OD-REM-01](OPEN-DECISIONS.md) | Fixture "1 ghế + 2 vé đứng" có ở AC/TC-TKT-001 và TC-BKG-064 |
| [VT-AUDIT-051](2026-12-21/05-BUSINESS-FLOW-REVIEW.md#vt-audit-051) | P0 | WF16, domain-model, BR-PAY-014, BR-TKT-019, BR-BKG-029 | Quy tắc an toàn của WF16 được đồng bộ vào bảng DM-OPEN-02, cổng chi tiền BR-PAY-014 và bằng chứng BR-TKT-019 | RESOLVED · PO chốt phương án A (21/12/2026) | Ghi quyết định vào domain-model D8, consistency/transaction-strategy, WF16/23/24, mvp-scope, PRD, mindmap. Bỏ đề xuất cũ `SOLD → BLOCKED` khi APPROVED |
| [VT-AUDIT-054](2026-12-21/08-CONCURRENCY-FAILURE-REVIEW.md#vt-audit-054) | P0 | WF14, WF25, FR-RCV-027, BR-PAY-010, BR-RCV-036 | Tách thu muộn (`LATE_PAYMENT`, không phát `orphaned`) khỏi đơn `PAID` thiếu vé. Sửa WF25, FR-RCV-027, BR-PAY-010 | RESOLVED | Grep `payment.payment.orphaned` không còn chỗ gán cho đơn hết hạn |
| [VT-AUDIT-043](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-043) | P1 | ci-cd.md, `ci.yml`, ConsoleMailer | Tài liệu đã có tiêu chí canary và ghi rõ khoảng trống | BLOCKED (code/CI) | `ci.yml` và `console-mailer.ts` chưa đổi |
| [VT-AUDIT-021](2026-12-21/02-PRODUCT-BUSINESS-REVIEW.md#vt-audit-021) | P1 | milestones, sprint-planning, backlog, PROGRESS | Lượt 1 chuyển TASK-029 sang MS-1. Lượt 2 ghi một mốc đối chiếu chung vào PROGRESS | RESOLVED · lịch chờ [OD-REM-08](OPEN-DECISIONS.md) | Có dòng mốc trong PROGRESS |
| [VT-AUDIT-041](2026-12-21/04-ROLE-PERMISSION-MATRIX.md#vt-audit-041) | P1 | BR-ACC-054, role-overview, MT-19 | Đánh dấu mẫu duyệt là phương án. Chưa có policy `ACTIVE` thì áp dụng BR-ACC-052 | NEEDS_DECISION · [OD-REM-04](OPEN-DECISIONS.md) | MT-19 còn "Mở"; chưa viết deny test |
| [VT-AUDIT-052](2026-12-21/06-STATE-MACHINE-REVIEW.md#vt-audit-052) | P1 | domain-model, EVT state-machine, BR-EVT-031 | Lượt 1 thêm cạnh Event `SALES_CLOSED → ON_SALE` và TC-EVT-115 | VERIFIED | Performance không có cạnh mở lại |
| [VT-AUDIT-161](2026-12-21/16-IMPLEMENTATION-READINESS.md#vt-audit-161) | P1 | WF15, BR-PAY-036, BR-RCV, domain-model | Còn một hạn bồi hoàn duy nhất do PAY quyết định. Sửa dòng domain-model còn ghi "RCV tự hoàn" | NEEDS_DECISION (giá trị 60 phút) · [OD-REM-05](OPEN-DECISIONS.md) | RCV 30 phút chỉ là cảnh báo |
| [VT-AUDIT-162](2026-12-21/16-IMPLEMENTATION-READINESS.md#vt-audit-162) | P2 | WF15 nhánh A | Có quy tắc tạm: replay, quá 3 lần thì chuyển Operator, không tạo payment hay refund | NEEDS_DECISION · [OD-REM-06](OPEN-DECISIONS.md) | Chưa có kết cục cuối |
| [VT-AUDIT-103](2026-12-21/10-DATABASE-API-REVIEW.md#vt-audit-103) | P1 | EC-ACC-002, TC-ACC-017, BR-ACC-005 | Token đã dùng hoặc lạ trả 400, token hết hạn trả 410. Hai request đồng thời chỉ kích hoạt một lần | VERIFIED | Khớp `registration.ts` |
| [VT-AUDIT-104](2026-12-21/10-DATABASE-API-REVIEW.md#vt-audit-104) | P2 | API-ACC-003, authentication.md, BR-ACC-029 | Resend luôn trả 202. Lượt 2 ghi rõ trong BR-ACC-029 | VERIFIED | Khớp code |
| [VT-AUDIT-042](2026-12-21/04-ROLE-PERMISSION-MATRIX.md#vt-audit-042) | P3 | authorization.md, MT-12 | Tổng 473 quyền (8 Deprecated) | VERIFIED | Chưa kiểm phần seed (code) |
| [VT-AUDIT-047](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-047) | P2 | NFR-014, backup-recovery, BR-OPS-018, technical-mindmap | Đưa về cùng RTO ≤ 1 giờ. Lượt 2 sửa mindmap còn ghi 2 giờ | RESOLVED · giá trị chờ [OD-REM-07](OPEN-DECISIONS.md) | Chưa chạy drill |
| [VT-AUDIT-046](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-046) | P1 | SEC-003, authentication.md | Tài liệu ghi adapter chưa phát và chưa kiểm `iss`/`aud` | BLOCKED (code) | `jwt-access-token.service.ts` chưa đổi |
| [VT-AUDIT-091](2026-12-21/09-ARCHITECTURE-REVIEW.md#vt-audit-091) | P1 | module-dependencies, MAP dependencies, WF14 | Lượt 2 thêm mục "Hai trace runtime chuẩn" (EVT→MAP, BKG→PAY) và ghi rõ hướng nhãn MAP | RESOLVED | Không còn cạnh MAP gọi EVT |
| [VT-AUDIT-055](2026-12-21/08-CONCURRENCY-FAILURE-REVIEW.md#vt-audit-055) | P1 | C4, BKG technical-design, BR-BKG-014 | Lấy `decision_at = clock_timestamp()` sau khi giữ khóa | VERIFIED | Có kịch bản 100/300 ms |
| [VT-AUDIT-092](2026-12-21/09-ARCHITECTURE-REVIEW.md#vt-audit-092) | P1 | module-dependencies, mvp-scope, WF12, backlog | Khóa giá là bắt buộc ở Phase 2 (TASK-104), lỗi khóa thì rollback | VERIFIED | Chưa có TC riêng cho ca mất PRC |
| [VT-AUDIT-102](2026-12-21/10-DATABASE-API-REVIEW.md#vt-audit-102) | P1 | DD-01, BR-AIM-051, FR-PRC-022/PAY-020/TTM-015, API refund-quote, AC/TC PAY | Lượt 2 thay `paid_amount` bằng `final_amount`, định nghĩa `paidAmount` và thêm nhánh 90.000 | RESOLVED | Fixture 95/90/81, có giới hạn lũy kế INV-005 |
| [VT-AUDIT-053](2026-12-21/06-STATE-MACHINE-REVIEW.md#vt-audit-053) | P2 | concurrency-strategy, constraints, TKT data-model | Dùng cùng một enum `REJECTED_ALREADY_CHECKED_IN` / `REJECTED_DUPLICATE_OFFLINE` | VERIFIED | Grep sạch |
| [VT-AUDIT-071](2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md#vt-audit-071) | P1 | SSA algorithms §3.1, seat-selection, AC-SSA-053 | Dùng `s_price = 1−P/B`; khi m=0 thì `s_acc = 1` | RESOLVED · scoringVersion 3 chờ [OD-REM-09](OPEN-DECISIONS.md) | Ví dụ B=500, P=400 cho 0,2 |
| [VT-AUDIT-073](2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md#vt-audit-073) | P1 | SSA §7, FRG §2.4, TC-SSA-094 | SSA và FRG dùng chung hàm h(t). Lượt 2 ghi ma trận k_min vào TC-SSA-094 | VERIFIED | Ví dụ Δ=+2 và Δ=−1 đúng |
| [VT-AUDIT-072](2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md#vt-audit-072) | P1 | SSA §5.2/5.5, BR-SSA-011, TC-SSA-028 | Dùng DualHeap và quét toàn lượt. Lượt 2 thêm biến thể khối thứ 21 vào TC-SSA-028 | VERIFIED | maxSafe 0,87 ≥ 0,85 |
| [VT-AUDIT-093](2026-12-21/09-ARCHITECTURE-REVIEW.md#vt-audit-093) | P2 | DD-06, SSA data-model | `AllocationHistoryPort` là đường ghi duy nhất | VERIFIED | TC-SSA-055 mở rộng |
| [VT-AUDIT-045](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-045) | P2 | monitoring, BR-OPS-017 | Thêm `OutboxLagWarning` > 10 s. Lượt 2 ghi vào BR-OPS-017 | PARTIALLY_RESOLVED | Chưa viết test promtool |
| [VT-AUDIT-111](2026-12-21/11-UI-UX-REVIEW.md#vt-audit-111) | P1 | navigation UI-OD-01, screen-inventory, TC-EVT-119 | Dùng `/events/:eventSlug/performances/:performanceId`. Lượt 2 sửa TC-EVT-119 | RESOLVED | Chưa có TC-ID riêng cho sai cặp event/performance |
| [VT-AUDIT-141](2026-12-21/14-REQUIREMENTS-TRACEABILITY.md#vt-audit-141) | P2 | RTM | Liên kết ACC-066↔049 và MAP-020 | VERIFIED | Tra được hai chiều qua RTM |
| [VT-AUDIT-044](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-044) | P2 | ci-cd.md | Ghi điều kiện chặn release ở dạng thiết kế đích | BLOCKED (CI) | `ci.yml` chưa có job scan |
| [VT-AUDIT-031](2026-12-21/03-MODULE-FEATURE-REVIEW.md#vt-audit-031) | P2 | module-dependencies | Đổi nhãn nút sang `MOD-NN` | VERIFIED | Nhãn cũ chỉ còn trong phần trích mindmap gốc |
| [VT-AUDIT-152](2026-12-21/15-DOCUMENTATION-STRUCTURE.md#vt-audit-152) | P2 | AGENTS.md, V-TICKET/README.md | Lượt 2 thêm link tới bảng 12 context và ghi Frontend chỉ là khung Vite | RESOLVED | Neo `#1-bounded-context-và-module` |
| [VT-AUDIT-151](2026-12-21/15-DOCUMENTATION-STRUCTURE.md#vt-audit-151) | P3 | access-control | Sửa fragment `#4-xử-lý-mâu-thuẫn` | VERIFIED | `check.mjs` |
| [VT-AUDIT-074](2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md#vt-audit-074) | P2 | GSO algorithms, global-optimization | Gap chỉ tính khi UB và L cùng miền | VERIFIED | Ví dụ cho gap 0 thay vì −53,85% |
| [VT-AUDIT-022](2026-12-21/02-PRODUCT-BUSINESS-REVIEW.md#vt-audit-022) | P4 | product-vision, objectives BO-03, differentiation D4 | Lượt 2 ghi rõ hiện chỉ đánh giá thuật toán, chưa có dữ liệu người dùng | NEEDS_DECISION · [OD-REM-08](OPEN-DECISIONS.md) | Đã ghi giới hạn |

## Tổng hợp

| Mức | Tổng | VERIFIED | RESOLVED | PARTIAL | NEEDS_DECISION | BLOCKED |
|---|---:|---:|---:|---:|---:|---:|
| P0 | 3 | 0 | 3 | 0 | 0 | 0 |
| P1 | 15 | 6 | 5 | 0 | 2 | 2 |
| P2 | 11 | 6 | 2 | 1 | 1 | 1 |
| P3 | 2 | 2 | 0 | 0 | 0 | 0 |
| P4 | 1 | 0 | 0 | 0 | 1 | 0 |
| **Tổng** | **32** | **14** | **10** | **1** | **4** | **3** |

Không có issue nào bị đánh giá là FALSE_POSITIVE. Không phát hiện issue mới chặn tiến độ. Các khoảng trống nhỏ mà reviewer tìm thấy đã được sửa ngay trong lượt 2.
