# Business Requirements — V-TICKET 2.0

> Yêu cầu ở **cấp nghiệp vụ** (business level): điều mà doanh nghiệp/người dùng cần đạt được,
> chưa mô tả cách hệ thống hiện thực. Yêu cầu chức năng chi tiết (`FR-<CODE>-NNN`) nằm trong
> [functional-requirements.md](../04-requirements/functional-requirements.md) và `features.md` của từng module.
> Trạng thái: **Đề xuất (Proposed)** — chưa có chức năng nào được triển khai.

## 1. Quy ước mã

| Mã | Ý nghĩa | Lý do |
|---|---|---|
| `BRQ-NNN` | **B**usiness **R**e**Q**uirement — yêu cầu nghiệp vụ cấp cao | Tránh trùng với `BR-<CODE>-NNN` là **Business Rule** (quy tắc nghiệp vụ) theo [docs/README.md §3](../README.md#3-quy-ước-mã-định-danh) |

- `BRQ-NNN` được **định nghĩa duy nhất tại file này**. PRD, BRD, SRS và tài liệu module chỉ tham chiếu.
- Mỗi BRQ được hiện thực bởi một hoặc nhiều feature/FR của module liên quan; truy vết đầy đủ tại [requirements-traceability.md](../04-requirements/requirements-traceability.md).
- Cột **Phase** theo 5 phase của đặc tả v2 §X ([roadmap.md](../17-planning/roadmap.md), [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)), thay cho nhãn MVP/P1/P2 của mindmap gốc [v-ticket.md](../mindmap/v-ticket.md). Phase ghi là phase mà yêu cầu đạt được ở dạng lõi; phần trong ngoặc là lát cắt sớm hoặc mở rộng.

## 2. Danh sách yêu cầu nghiệp vụ

### 2.1. Nền tảng bán vé (Core Ticketing)

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-001 | Ban tổ chức tạo sự kiện, suất diễn, hạng vé, đợt mở bán và gửi duyệt; Admin duyệt trước khi công bố | Organizer, Admin | Phase 1 | EVT, ACC | Sự kiện chỉ hiển thị công khai sau khi ở trạng thái `PUBLISHED` |
| BRQ-002 | Quản lý địa điểm dựng sơ đồ ghế (khu, hàng, ghế, lối đi, sân khấu) và công bố phiên bản bất biến cho suất diễn | Venue Manager, Organizer | Phase 1 | MAP | Vé đã bán luôn trỏ tới đúng ghế trên phiên bản đã publish (INV-008) |
| BRQ-003 | Khách xem sơ đồ ghế trực quan, thấy trạng thái ghế gần thời gian thực và tự chọn ghế | Customer, Guest | Phase 1 (xem sơ đồ), Phase 2 (realtime, chọn ghế) | MAP, BKG | Khách không phải tải lại trang để biết ghế vừa bị người khác giữ |
| BRQ-004 | Hệ thống **không bao giờ bán trùng ghế**, kể cả khi hàng nghìn người cùng chọn một ghế | Customer, Organizer | Phase 2 | BKG | 0 vi phạm INV-001/INV-002 trong mọi kiểm thử đồng thời |
| BRQ-005 | Ghế được giữ tạm thời có thời hạn (mặc định 5 phút) để khách thanh toán; hết hạn tự trả ghế về bán | Customer, Organizer | Phase 2 | BKG | Không có ghế bị "treo" quá TTL + thời gian ân hạn |
| BRQ-006 | Mỗi đơn tối đa 6 vé (mặc định, cấu hình theo sự kiện), chỉ một suất diễn/đơn | Organizer | Phase 2 | BKG | Giới hạn được áp dụng phía server 100% (INV-014) |
| BRQ-007 | Thanh toán (mô phỏng) an toàn, không trừ tiền hai lần khi khách bấm lại hoặc mạng chập chờn | Customer, Accountant | Phase 2 | PAY | 0 đơn có hơn một payment `SUCCEEDED` (INV-004) |
| BRQ-008 | Yêu cầu phát hành vé QR ngay khi đơn chuyển PAID, kể cả đơn 0 đồng; khách xem vé trong tài khoản | Customer | Phase 2 | TKT | Luôn chặn vé trùng. Mỗi ghế `SOLD` có đúng một vé khi hoàn tất phát hành, thiếu vé chuyển WF15 (INV-002) |
| BRQ-009 | Nhân viên soát vé xác minh vé tại cổng được phân công, mỗi vé chỉ vào cửa một lần | Staff, Organizer | Phase 2 | TKT | Không có vé check-in thành công hai lần (INV-006) |
| BRQ-010 | Khách yêu cầu hoàn vé theo chính sách sự kiện; hoàn tiền vượt ngưỡng cần Kế toán duyệt | Customer, Accountant | Phase 2 (hoàn vé đơn lẻ) | PAY, BKG, TKT | Tổng hoàn ≤ tổng đã trả (INV-005); vé bị thu hồi khi hoàn |
| BRQ-011 | Khi hủy sự kiện/suất diễn, hoàn tiền hàng loạt cho toàn bộ đơn liên quan (mục tiêu nghiên cứu 10.000 giao dịch/lô) | Organizer, Accountant, Customer | Phase 2 (hủy suất chưa có sự cố); Phase 4 (qua MOD-12) | PAY, EVT | Không hoàn trùng, không bỏ sót đơn; lô có thể chạy lại an toàn |

### 2.2. Phân phối khi tải đột biến (Distribution)

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-012 | Giờ mở bán, khách vào phòng chờ ảo, được biết vị trí và thời gian chờ ước tính thay vì gặp lỗi | Customer, Operator | Phase 2 | WRM | Luồng đặt vé không bị quá tải khi lượng truy cập vượt sức chứa (mục tiêu nghiên cứu 200.000 người truy cập) |
| BRQ-013 | Phân phối vé công bằng cho sự kiện "hot": rút thăm, hạn mức theo nhóm khách, hạn chế bot/đầu cơ | Organizer, Customer | Phase 4 | FAE, WRM | Kết quả rút thăm tái lập và kiểm toán được; chính sách không đổi giữa đợt bán (SOD-07) |

### 2.3. Optimization

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-014 | Nhóm khách (2–6 người) được gợi ý các ghế **liền nhau** tốt nhất theo ngân sách, hạng vé, tầm nhìn | Customer (đi nhóm) | Phase 3 | SSA, MAP | Tỷ lệ nhóm nhận được ghế liền nhau cao hơn baseline chọn tay/greedy trong mô phỏng |
| BRQ-015 | Ban tổ chức phân bổ ghế cho nhiều nhóm cùng lúc (đặt đoàn, đợt phân bổ) nhằm giảm ghế lẻ, tăng lấp đầy | Organizer | Phase 3 | GSO | Orphan seat rate thấp hơn baseline greedy tuần tự trên cùng kịch bản seed |
| BRQ-016 | Khách cần hỗ trợ tiếp cận (xe lăn, người đi kèm) tìm được ghế phù hợp và giữ được người đi kèm cạnh bên | Customer (tiếp cận) | Phase 3 (lọc ghế tiếp cận: Phase 1–2) | SSA, MAP | Ràng buộc accessibility là ràng buộc cứng trong thuật toán gợi ý |
| BRQ-017 | Gợi ý ghế có **giải thích** vì sao ghế được đề xuất (khoảng cách, góc nhìn, giá) | Customer | Phase 3 | REC | Mỗi gợi ý có lý do hiển thị được cho khách |
| BRQ-018 | Dự báo khả năng phân mảnh ghế để BTC điều chỉnh sơ đồ giá/mở bán trước | Organizer, Analyst | Phase 3 (FRG); Phase 5 (AIM) | FRG, AIM | Dự báo được so sánh với kết quả thực tế/mô phỏng |
| BRQ-019 | Giá động và khuyến mãi (voucher, đợt giá) với lịch sử giá minh bạch, khóa giá trong thời gian giữ ghế | Organizer, Customer | Phase 4 (lát cắt bảng giá tĩnh, voucher cơ bản: Phase 2) | PRC | Giá thanh toán = giá tại thời điểm giữ ghế; tổng tiền tính lại ở server (INV-010) |

### 2.4. Simulation

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-020 | BTC/Analyst mô phỏng hành vi mua vé (khách lẻ, nhóm, VIP, bỏ hàng đợi, bỏ giỏ, thanh toán lỗi) và chính sách kinh doanh **trước khi** mở bán thật | Organizer, Analyst | Phase 5 | TWN | Cùng kịch bản + cùng seed cho cùng kết quả (tất định) |
| BRQ-021 | Mô phỏng sự cố vận hành (DB quá tải, worker dừng, mất WebSocket, đóng khu vực ghế) và chạy thử (dry-run) phương án phục hồi | Operator, Analyst | Phase 5 (dry-run nội bộ MOD-12 / MOD-15 từ Phase 4) | TWN, LAB, RCV | Phương án phục hồi được dry-run trước khi trình duyệt |
| BRQ-022 | Có phòng thí nghiệm hiệu năng để benchmark tái lập được và báo cáo trung thực (ghi rõ cấu hình máy) | Nhóm phát triển, Mentor | Xuyên suốt (nền tảng từ Phase 1, LAB đầy đủ Phase 5) | LAB, OPS | Mọi số liệu benchmark kèm cấu hình máy, dữ liệu, seed |

### 2.5. Recovery

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-023 | Khi phải đóng một khu vực ghế sát giờ diễn, hệ thống xác định khách bị ảnh hưởng, đề xuất ghế thay thế **giữ nguyên nhóm**, so sánh phương án và trình BTC duyệt | Operator, Organizer, Customer | Phase 4 | RCV, GSO, TWN | Mục tiêu nghiên cứu: xử lý 500–5.000 ghế bị ảnh hưởng trong một phương án |
| BRQ-024 | Khách bị ảnh hưởng nhận đề nghị, chấp nhận/từ chối trong thời hạn; hết hạn áp dụng hành động mặc định đã duyệt (hoàn tiền) | Customer | Phase 4 | RCV, TKT, PAY | Không đổi ghế khi chưa có chấp nhận hoặc hành động mặc định đã duyệt (INV-011) |
| BRQ-025 | Truy vết, tái hiện và bù trừ giao dịch dở dang (ví dụ đã trừ tiền nhưng chưa có vé) | Operator, Accountant | Phase 5 (event log từ Phase 1) | TTM, PAY | Mọi đơn tái dựng được vòng đời từ `domain_events`; sai lệch xử lý bằng giao dịch bù trừ |

### 2.6. Thương mại mở rộng, quản trị và tuân thủ

| ID | Yêu cầu nghiệp vụ | Stakeholder chính | Phase | Module | Tiêu chí thành công cấp nghiệp vụ |
|---|---|---|---|---|---|
| BRQ-026 | Bán lại vé chính thức giữa khách với trần giá, vé cũ bị vô hiệu và phát hành vé mới cho người mua | Customer, Organizer | Phase 4 | RSL, TKT, PAY | Không tồn tại hai vé hợp lệ cho một ghế sau giao dịch bán lại |
| BRQ-027 | Phân quyền theo role và phạm vi (tổ chức, địa điểm, suất diễn), tách nhiệm vụ người tạo – người duyệt – người thực thi | Super Admin, Admin | Phase 1 | ACC | Ma trận quyền kiểm thử tự động cho 10 role; SOD-01..07 được thực thi |
| BRQ-028 | Mọi hành động nhạy cảm (duyệt, hoàn tiền, khóa ghế, thực thi phục hồi, đổi quyền) được ghi nhật ký kiểm toán không sửa được | Accountant, Admin, Mentor | Phase 1 | ACC, OPS, mọi module | Audit log append-only (INV-013) |
| BRQ-029 | Kế toán đối soát thanh toán – hoàn tiền – sổ cái theo sự kiện/kỳ | Accountant | Phase 2 | PAY | Sổ cái luôn cân bằng (INV-003); chênh lệch đối soát được báo cáo |
| BRQ-030 | Bảo vệ dữ liệu cá nhân: tối thiểu hóa, che PII với role không cần thiết, dữ liệu phân tích ẩn danh | Customer, Super Admin | Phase 1 | ACC, AIM, mọi module | Staff/Operator/Analyst không thấy PII đầy đủ theo mặc định |
| BRQ-031 | Trung tâm vận hành giám sát mở bán theo thời gian thực (hàng đợi, tốc độ giữ ghế, lỗi, sự cố) | Operator | Phase 2 | OPS, WRM, BKG, RCV | Vận hành viên phát hiện bất thường mà không cần truy vấn DB thủ công |
| BRQ-032 | Học máy hỗ trợ dự báo nhu cầu/hành vi, mô hình được kiểm duyệt trước khi dùng | Analyst | Phase 5 | AIM | Mô hình chỉ được dùng sau khi `promoted` có đánh giá |

## 3. Ánh xạ BRQ → ba trụ cột

```mermaid
flowchart LR
    CORE["Nền tảng bán vé<br/>BRQ-001..011"]
    DIST["Phân phối tải đột biến<br/>BRQ-012..013"]
    OPT["Optimization<br/>BRQ-014..019"]
    SIM["Simulation<br/>BRQ-020..022"]
    RCV["Recovery<br/>BRQ-023..025"]
    GOV["Quản trị và tuân thủ<br/>BRQ-026..032"]
    CORE --> OPT
    CORE --> RCV
    DIST --> CORE
    OPT --> SIM
    RCV --> SIM
    GOV --> CORE
```

## 4. Thống kê

| Phase (dạng lõi) | Số BRQ |
|---|---|
| Phase 1 | 5 (BRQ-001, 002, 027, 028, 030) |
| Phase 2 | 12 (BRQ-003..012, 029, 031) |
| Phase 3 | 5 (BRQ-014..018) |
| Phase 4 | 5 (BRQ-013, 019, 023, 024, 026) |
| Phase 5 | 4 (BRQ-020, 021, 025, 032) |
| Xuyên suốt | 1 (BRQ-022) |
| **Tổng** | **32** |

## 5. Liên kết

- [Stakeholders](stakeholders.md) · [User Personas](user-personas.md) · [Business Processes](business-processes.md)
- [Business Rules](business-rules.md) · [Business Invariants](business-invariants.md)
- [PRD](../04-requirements/PRD.md) · [BRD](../04-requirements/BRD.md) · [Non-functional Requirements](../04-requirements/non-functional-requirements.md)
