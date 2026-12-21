# 09. Kiến trúc và phụ thuộc

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](10-DATABASE-API-REVIEW.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

## Biên và lựa chọn

[Domain model L12–25](../../08-system-design/domain-model.md#L12) mô tả 12 context cho 20 MOD. [README dự án L112](../../../README.md#L112) tóm lược 9. Đọc 9 như sơ đồ rút gọn, không dùng để quyết định ownership. [System context](../../08-system-design/system-context.md), [component diagram](../../08-system-design/component-diagram.md) và [cấu hình chạy](../../../docker-compose.yml) lần lượt mô tả tác nhân, thiết kế đích và stack hiện tại. Chỉ Identity có use case thực. [main.ts](../../../Backend/src/main.ts) nối adapter. Thư mục module khác chủ yếu ghi ý định. Chưa phải bằng chứng worker, queue, cache hay SLA.

| Trục | Nhận định và cách kiểm chứng |
|---|---|
| Modular monolith và DDD | Giữ BKG, PAY và TKT cùng process, quyền ghi tách theo aggregate. Cùng DB cho phép port trong transaction, cần quyết định thời điểm commit theo 05. Tách microservices sẽ thêm lỗi mạng và bù trừ trước khi có chứng cứ tải cần tách. |
| Clean Architecture, SOLID | Use case phụ thuộc port, router gọi use case, pg nằm ở infrastructure theo ADR-016. Test domain không cần HTTP. Kiểm import qua index.ts. Không thêm generic repository hay interface cho từng phép biến đổi thuần. |
| DRY, KISS, YAGNI | Một nguồn định nghĩa scope, mã lỗi và giá. Không sao chép validation nghiệp vụ vào từng portal. Dùng điều kiện SQL và unique trước khi thử lock phân tán. Hoãn abstraction nhiều provider do chỉ có mô phỏng. |
| Tích hợp | Tác động bắt buộc trước commit dùng port có transaction rõ. Thông báo và projection qua outbox/inbox, thử worker crash sau commit. Không dùng event để cho phép bán lại khi còn vé. |
| Cấu hình và lỗi | Phân biệt .env.example và secret runtime, sai cấu hình thì dừng sớm, problem+json và correlationId nối log với request. Cần ràng buộc log và publish theo 12. |
| Khả năng mở rộng | Đo riêng nóng trên một ghế, nhóm giao nhau và fan-out. Đừng ngoại suy từ smoke. Mọi thay đổi đề xuất bên dưới giữ O(n) khi duyệt n item, không thêm dependency runtime. |
| Bảo trì | ACC gom xác thực, tổ chức, quyền và engine duyệt. OPS gom việc nền và thông báo. Chia theo use case bên trong cùng context. Chỉ tách tiến trình khi có số đo hoặc yêu cầu cách ly lỗi. |

<a id="vt-audit-091"></a>

### VT-AUDIT-091 — Hai đường gọi ngược bị bỏ khỏi đồ thị đồng bộ

- Severity: P1
- Category: Kiến trúc
- Status: OPEN
- Affected Modules: EVT, MAP, PAY, BKG
- Source Files: [module-dependencies.md L118](../../06-modules/module-dependencies.md#L118) · [module-dependencies.md L130](../../06-modules/module-dependencies.md#L130) · [module-dependencies.md L163](../../06-modules/module-dependencies.md#L163) · [module-dependencies.md L170](../../06-modules/module-dependencies.md#L170) · [dependencies.md L29](../../06-modules/03-seat-map-engine/dependencies.md#L29) · [wf14-late-payment-after-hold-expiry.md L25](../../07-workflows/wf14-late-payment-after-hold-expiry.md#L25)
- Evidence: L-01 cấm chu trình và L-08 cấm MAP gọi EVT. Bảng chỉ có EVT→MAP và PAY→BKG. MAP cần port đọc EVT, WF14 gọi refundLatePayment đồng bộ.
- Current Behavior: Không có cạnh ngược
- Expected Behavior: Tách đồ thị import, lời gọi runtime và ranh giới transaction cho cả hai chiều
- Root Cause: Một sơ đồ dùng cho nhiều loại phụ thuộc.
- Business Impact: Không rõ ai xử lý khi kiểm tra mở bán hoặc hoàn lỗi.
- Technical Impact: Dễ import chéo hoặc giữ khóa khi gọi ngược. Chưa chứng minh deadlock thực.
- Failure Scenario: EVT kiểm tra version, MAP gọi lại EVT để đọc trạng thái.
- Recommended Solution: Cho application điều phối snapshot venue. Với refund chọn một command sau commit, có idempotency và chủ retry.
- Alternative Solution: Port đồng bộ sau commit do composition root cấp, mô tả cạnh runtime.
- Trade-offs: Snapshot cần kiểm version. Command cần inbox, giảm ghép chặt nhưng tăng độ trễ.
- Estimated Effort: M
- Dependencies: 051, 054, owner context
- Acceptance Criteria: Đồ thị import không có chu trình. Hai trace runtime ghi điểm commit, timeout, retry. Lỗi ở một cạnh không mất lệnh hoàn hoặc mở bán sai.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Không có cạnh ngược” → Sau “Tách đồ thị import, lời gọi runtime và ranh giới transaction cho cả hai chiều” (đề xuất).

<a id="vt-audit-092"></a>

### VT-AUDIT-092 — Giá khóa bắt buộc lại được coi là tùy chọn

- Severity: P1
- Category: Phạm vi
- Status: OPEN
- Affected Modules: BKG, PRC
- Source Files: [module-dependencies.md L123](../../06-modules/module-dependencies.md#L123) · [mvp-scope.md L56](../../17-planning/mvp-scope.md#L56) · [wf12-order-voucher.md L16](../../07-workflows/wf12-order-voucher.md#L16) · [product-backlog.md L125](../../17-planning/product-backlog.md#L125)
- Evidence: BKG→PRC có fallback niêm yết nhưng WF12 đòi price lock ACTIVE cho mọi item.
- Current Behavior: Thiếu PRC dùng giá niêm yết
- Expected Behavior: Phase 2 phải có khóa giá tĩnh. Thiếu khóa thì dừng xác nhận và báo giá lại
- Root Cause: Lẫn dynamic pricing với lát cắt tối thiểu.
- Business Impact: Có thể thu giá khác giá đã giữ.
- Technical Impact: Không có snapshot để truy ngược voucher và phí.
- Failure Scenario: Giá đổi giữa hold và checkout khi PRC không sẵn sàng.
- Recommended Solution: Giữ TASK-104 ở Phase 2, chỉ tắt phần tính giá động.
- Alternative Solution: Adapter tĩnh vẫn phải tạo lock theo cùng hợp đồng.
- Trade-offs: Ít logic hơn dynamic nhưng vẫn cần lưu snapshot và test hết hạn.
- Estimated Effort: M
- Dependencies: TASK-104, TASK-105
- Acceptance Criteria: Đổi bảng giá khi đang hold và mô phỏng mất PRC. Không tự thay giá, có đường xác nhận lại.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Thiếu PRC dùng giá niêm yết” → Sau “Phase 2 phải có khóa giá tĩnh. Thiếu khóa thì dừng xác nhận và báo giá lại” (đề xuất).

<a id="vt-audit-093"></a>

### VT-AUDIT-093 — Quyền ghi lịch sử allocation chưa có một đầu mối

- Severity: P2
- Category: Dữ liệu
- Status: OPEN
- Affected Modules: SSA, GSO, REC, RCV
- Source Files: [data-dictionary.md L365](../../09-database/data-dictionary.md#L365) · [data-model.md L11](../../06-modules/06-smart-seat-allocation/data-model.md#L11) · [module-dependencies.md L166](../../06-modules/module-dependencies.md#L166)
- Evidence: DD-06 còn mở. SSA mô tả repository chung cho nhiều MOD ghi, L-04 yêu cầu chủ bảng duy nhất.
- Current Behavior: Nhiều module gọi repository ghi
- Expected Behavior: Một port ghi kết quả, phân biệt source và phiên bản thuật toán
- Root Cause: Phân biệt context Allocation và MOD sở hữu chưa rõ.
- Business Impact: Khó tái dựng khuyến nghị khi khiếu nại.
- Technical Impact: Writer khác nhau có thể bỏ qua validation.
- Failure Scenario: Retry batch và gợi ý đơn ghi kết quả khác chuẩn.
- Recommended Solution: Adapter ứng dụng SSA giữ port ghi, lõi thuật toán thuần.
- Alternative Solution: Nếu sở hữu cấp context, ghi ngoại lệ cụ thể cho RCV qua public API.
- Trade-offs: Thêm một lời gọi nội bộ nhưng chỉ duy trì một mapper.
- Estimated Effort: M
- Dependencies: ADR-009, DD-06
- Acceptance Criteria: Một đường ghi cho từng nguồn và test replay trùng, không import repository ngoài context.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Nhiều module gọi repository ghi” → Sau “Một port ghi kết quả, phân biệt source và phiên bản thuật toán” (đề xuất).
