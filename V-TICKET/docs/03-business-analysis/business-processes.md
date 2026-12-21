# Business Processes — V-TICKET 2.0

> Quy trình nghiệp vụ **AS-IS** (cách làm phổ biến hiện nay, nỗi đau) và **TO-BE** (cách V-TICKET đề xuất).
> Sơ đồ dạng BPMN đơn giản: mỗi `subgraph` là một lane (role/hệ thống). Mã `BP-NN` chỉ dùng nội bộ;
> luồng kỹ thuật chi tiết (API, DB, event) nằm trong [07-workflows](../07-workflows/) và `workflows.md` của module.
> Trạng thái thực thể theo [domain-model.md](../08-system-design/domain-model.md).

## Danh mục

| ID | Quy trình | Lane chính | Portal | BRQ | Workflow liên module |
|---|---|---|---|---|---|
| BP-01 | Tạo và mở bán sự kiện | Venue Manager, Organizer, Admin, Hệ thống | Organizer Portal, Admin Portal | BRQ-001, BRQ-002, BRQ-020 | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md), [WF-GEN-003](../07-workflows/wf03-event-creation-review.md), [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md), [WF-GEN-005](../07-workflows/wf05-sales-configuration.md), [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) |
| BP-02 | Mua vé | Customer, Hệ thống, Payment provider | Customer Portal | BRQ-003..008, BRQ-012, BRQ-014 | [WF-GEN-007](../07-workflows/wf07-waiting-room.md), [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md), [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md), [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md), [WF-GEN-012](../07-workflows/wf12-order-voucher.md), [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md), [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) |
| BP-03 | Hoàn vé | Customer, Hệ thống, Accountant | Customer Portal, Finance Portal | BRQ-010, BRQ-011 | [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md), [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md), [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) |
| BP-04 | Check-in | Customer, Staff, Hệ thống | Staff Portal | BRQ-009 | [WF-GEN-019](../07-workflows/wf19-checkin.md), [WF-GEN-020](../07-workflows/wf20-used-ticket-handling.md) |
| BP-05 | Xử lý sự cố đóng khu vực ghế | Operator, Organizer, Accountant, Customer, Hệ thống | Operations Center, Organizer Portal, Finance Portal, Customer Portal | BRQ-021, BRQ-023, BRQ-024 | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md), [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md), [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) |
| BP-06 | Bán lại vé | Seller, Buyer, Hệ thống, Admin | Customer Portal, Admin Portal | BRQ-026 | [WF-GEN-017](../07-workflows/wf17-ticket-transfer.md) |

## 1. Ba mươi luồng nghiệp vụ theo portal

Đặc tả v2 §VI yêu cầu 30 luồng `WF01`…`WF30`, mã `WF-GEN-001`…`WF-GEN-030` ([07-workflows/README.md](../07-workflows/README.md)); ba luồng tổng thể của §VII nằm ở [overall-flows.md](../07-workflows/overall-flows.md). Bảng dưới cho biết luồng diễn ra ở portal nào ([spec-v2-mapping.md §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)) và được minh họa ở quy trình `BP-NN` / hành trình `J-NN` nào. Phase lấy từ 07-workflows (phase dạng lõi; trong ngoặc là phần sớm hơn/mở rộng).

| WF | Mã | Luồng | Portal | Quy trình / hành trình | Phase |
|---|---|---|---|---|---|
| WF01 | [WF-GEN-001](../07-workflows/wf01-account-registration.md) | Đăng ký và xác thực tài khoản | Customer Portal (đăng nhập dùng chung cho mọi portal) | — | 1 |
| WF02 | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md) | Đăng ký và phê duyệt tổ chức | Organizer Portal, Admin Portal | BP-01 | 1 |
| WF03 | [WF-GEN-003](../07-workflows/wf03-event-creation-review.md) | Tạo và kiểm duyệt sự kiện | Organizer Portal, Admin Portal | BP-01, J-05 | 1 |
| WF04 | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | Tạo địa điểm và thiết kế sơ đồ ghế | Organizer Portal (Seat Map Studio) | BP-01, J-05 | 1 |
| WF05 | [WF-GEN-005](../07-workflows/wf05-sales-configuration.md) | Cấu hình và mở bán vé | Organizer Portal | BP-01, J-05 | 1 (bảng giá tĩnh: 2; giá động: 4) |
| WF06 | [WF-GEN-006](../07-workflows/wf06-event-discovery.md) | Tìm kiếm và khám phá sự kiện | Customer Portal | J-01 | 1 (gợi ý AI: 5) |
| WF07 | [WF-GEN-007](../07-workflows/wf07-waiting-room.md) | Tham gia phòng chờ | Customer Portal, Operations Center | BP-02, J-01 | 2 (công bằng: 4) |
| WF08 | [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md) | Chọn ghế thủ công | Customer Portal | BP-02, J-01, J-03 | 2 (viewer sơ đồ: 1) |
| WF09 | [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md) | Đề xuất ghế tự động | Customer Portal | BP-02, J-02, J-03 | 3 |
| WF10 | [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) | Tối ưu phân bổ ghế toàn cục | Operations Center (`/ops/optimization`), Organizer Portal | — | 3 |
| WF11 | [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md) | Giữ ghế và giải phóng ghế | Customer Portal | BP-02, J-01, J-02 | 2 |
| WF12 | [WF-GEN-012](../07-workflows/wf12-order-voucher.md) | Tạo đơn hàng và áp dụng voucher | Customer Portal | BP-02, J-01, J-02 | 2 (PRC đầy đủ: 4) |
| WF13 | [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md) | Thanh toán và phát hành vé | Customer Portal | BP-02, J-01 | 2 |
| WF14 | [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) | Thanh toán thành công khi hết hạn giữ ghế | Customer Portal, Finance Portal, Operations Center | BP-02, J-08 | 2 (MOD-12: 4) |
| WF15 | [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) | Thanh toán thành công nhưng chưa có vé | Customer Portal, Finance Portal, Operations Center | J-08 | 2 (MOD-12: 4, MOD-20: 5) |
| WF16 | [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md) | Hủy đơn và hoàn vé | Customer Portal, Finance Portal | BP-03, J-08 | 2 |
| WF17 | [WF-GEN-017](../07-workflows/wf17-ticket-transfer.md) | Chuyển nhượng vé | Customer Portal | BP-06 | 4 |
| WF18 | [WF-GEN-018](../07-workflows/wf18-ticket-gift.md) | Tặng vé | Customer Portal | J-02 | 2 (MOD-10: 4) |
| WF19 | [WF-GEN-019](../07-workflows/wf19-checkin.md) | Check-in tại sự kiện | Staff Portal | BP-04, J-06 | 2 |
| WF20 | [WF-GEN-020](../07-workflows/wf20-used-ticket-handling.md) | Xử lý vé đã được sử dụng | Staff Portal, Operations Center | BP-04, J-06 | 2 (MOD-20: 5) |
| WF21 | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) | Thay đổi sơ đồ sau khi bán vé | Organizer Portal (Seat Map Studio), Admin Portal, Operations Center | BP-05, J-04, J-07 | 4 (phát hiện tác động: 1) |
| WF22 | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | Tái phân bổ ghế hàng loạt | Operations Center, Organizer Portal, Customer Portal | BP-05, J-04, J-07 | 4 (dry-run MOD-19: 5) |
| WF23 | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | Hoãn hoặc hủy sự kiện | Organizer Portal, Admin Portal, Finance Portal, Customer Portal | BP-03, J-07 | 2 (chưa có vé: 1; MOD-12: 4) |
| WF24 | [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) | Hoàn tiền hàng loạt | Finance Portal, Operations Center | BP-03, J-04, J-08 | 2 (nguồn MOD-12: 4) |
| WF25 | [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) | Đối soát và thanh quyết toán | Finance Portal | J-08 | 2 (MOD-20: 5) |
| WF26 | [WF-GEN-026](../07-workflows/wf26-anomaly-detection.md) | Phát hiện hành vi bất thường | Operations Center, Admin Portal | — | 4 (mô hình AIM: 5) |
| WF27 | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | Mô phỏng chiến lược bán vé | Organizer Portal (Digital Twin), Operations Center (`/ops/simulation`) | BP-01, J-05, J-09 | 5 |
| WF28 | [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md) | Kiểm thử tải và phục hồi sự cố | Operations Center (`/ops/lab`) | J-09 | 5 (khung kiểm thử, giám sát cơ bản: 1) |
| WF29 | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | Truy vết giao dịch và xử lý khiếu nại | Operations Center (`/ops/timeline`), Customer Portal (`/me/support`), Finance Portal | J-07 | 5 (hỗ trợ khách hàng: 2) |
| WF30 | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | Tổng kết và phân tích sau sự kiện | Organizer Portal, Finance Portal, Operations Center (`/ops/analytics`) | J-09 | 2 (khung báo cáo, dự báo: 5) |

WF01 đã có một phần backend. Chưa nghiệm thu end-to-end. Phê duyệt trong các luồng (tổ chức, sự kiện, đổi sơ đồ sau mở bán, chính sách giá, hoàn tiền hàng loạt, thanh quyết toán, phương án phục hồi, chuyển cấu hình Digital Twin) đi qua engine phê duyệt chung MOD-01 (`approval_requests`); thông báo đi qua Notification Center MOD-14.

---

|---|---|---|---|
| BP-01 | Tạo và mở bán sự kiện | Venue Manager, Organizer, Admin, Hệ thống | BRQ-001, BRQ-002, BRQ-020 | [event-lifecycle](../07-workflows/wf03-event-creation-review.md) |
| BP-02 | Mua vé | Customer, Hệ thống, Payment provider | BRQ-003..008, BRQ-012, BRQ-014 | [booking-flow](../07-workflows/wf11-seat-hold-release.md), [payment-flow](../07-workflows/wf13-payment-ticket-issuance.md) |
| BP-03 | Hoàn vé | Customer, Hệ thống, Accountant | BRQ-010, BRQ-011 | [refund-flow](../07-workflows/wf16-order-cancellation-refund.md) |
| BP-04 | Check-in | Customer, Staff, Hệ thống | BRQ-009 | [checkin-flow](../07-workflows/wf19-checkin.md) |
| BP-05 | Xử lý sự cố đóng khu vực ghế | Operator, Organizer, Accountant, Customer, Hệ thống | BRQ-021, BRQ-023, BRQ-024 | [incident-recovery-flow](../07-workflows/wf22-bulk-reallocation.md) |
| BP-06 | Bán lại vé | Seller, Buyer, Hệ thống, Admin | BRQ-026 | [resale-flow](../07-workflows/wf17-ticket-transfer.md) |

---

## BP-01 — Tạo và mở bán sự kiện

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Sơ đồ | Vẽ lại sơ đồ bằng file ảnh/Excel cho từng show | Sai lệch số ghế, sửa sau khi đã bán |
| Cấu hình | Thiết lập giá, đợt bán theo kinh nghiệm | Ghế lẻ, giá không phù hợp, không có dữ liệu dự báo |
| Mở bán | Mở toàn bộ cùng lúc | Sập hệ thống, khách gặp lỗi, bot gom vé |

### TO-BE

```mermaid
flowchart TB
    subgraph VM["Venue Manager"]
        V1["Sinh khu, hàng, ghế"] --> V2["Đánh dấu ghế tiếp cận, ghế hạn chế tầm nhìn (thuộc tính), trạng thái mặc định"]
        V2 --> V3["Publish phiên bản sơ đồ (bất biến)"]
    end
    subgraph ORG["Organizer"]
        O1["Tạo event, performance, ticket tier"] --> O2["Thiết lập sales phase và event policy"]
        O2 --> O3{"Chạy mô phỏng? (Digital Twin, Phase 5)"}
        O3 -->|"Có"| O4["Xem orphan rate, occupancy, doanh thu dự kiến"]
        O4 --> O2
        O3 -->|"Không / đã đạt"| O5["Gửi duyệt"]
        O8["Mở bán performance"]
    end
    subgraph ADM["Admin"]
        A1{"Duyệt approval request EVENT_REVIEW? (SOD-03)"}
    end
    subgraph SYS["Hệ thống"]
        S1["Event: PENDING_REVIEW"]
        S2["Event: APPROVED rồi PUBLISHED"]
        S3["Sinh performance_seats từ seat map version"]
        S4["Performance: ON_SALE, mở phòng chờ"]
        S5["Event: REJECTED kèm lý do"]
    end
    V3 --> O1
    O5 --> S1 --> A1
    A1 -->|"Duyệt"| S2 --> O8
    A1 -->|"Từ chối"| S5 --> O1
    O8 --> S3 --> S4
```

| Điểm cải tiến | Giá trị | Module |
|---|---|---|
| Phiên bản sơ đồ bất biến (INV-008) | Vé luôn trỏ đúng ghế | MAP |
| Mô phỏng trước khi mở bán (Phase 5) | Quyết định dựa trên số liệu (seed tái lập); cấu hình đã duyệt được đẩy sang sự kiện thật qua `twin.config.promotion_requested` | TWN |
| Duyệt sự kiện qua engine phê duyệt chung (`approval_requests`) có SoD | Chống xung đột lợi ích, có lịch sử phê duyệt | EVT, ACC |
| Pre-materialize `performance_seats` khi `ON_SALE` | Không tạo ghế trong lúc tải đỉnh | BKG |

---

## BP-02 — Mua vé

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Truy cập | Ai nhanh tay thì vào được | Lỗi 502, bot ưu thế |
| Chọn ghế | Chọn từng ghế, không khóa tạm | Đến lúc thanh toán ghế đã bị bán; nguy cơ bán trùng |
| Thanh toán | Bấm lại khi mạng lỗi | Bị trừ tiền hai lần, hoặc trừ tiền mà không có vé |

### TO-BE

```mermaid
flowchart TB
    subgraph CUS["Customer"]
        C1["Vào trang sự kiện"] --> C2["Vào phòng chờ"]
        C3["Chọn ghế hoặc nhờ gợi ý ghế nhóm"]
        C5["Thanh toán (Idempotency-Key)"]
        C7["Nhận vé QR"]
        C9["Chọn ghế khác"]
    end
    subgraph SYS["Hệ thống"]
        S1["Xếp hàng, cấp admission token"]
        S2{"Giữ nguyên tử: mọi ghế đều AVAILABLE?"}
        S3["Ghế: HELD, Hold: ACTIVE (TTL 300s)"]
        S5["Hold và ghế: PAYMENT_PENDING"]
        S4["Order: PENDING_PAYMENT"]
        S6["Order: PAID, ghế: SOLD"]
        S7["Phát hành vé: ISSUED"]
        S8["Hết TTL + grace: Hold EXPIRED, ghế AVAILABLE"]
        S9["Tiền về muộn: hoàn tiền tự động (WF-GEN-014)"]
    end
    subgraph PSP["Payment provider (mô phỏng)"]
        P1{"Kết quả thanh toán"}
    end
    C2 --> S1 --> C3 --> S2
    S2 -->|"Có"| S3 --> S4 --> C5 --> S5 --> P1
    S2 -->|"Không: BKG_SEAT_UNAVAILABLE"| C9 --> S2
    P1 -->|"SUCCEEDED"| S6 --> S7 --> C7
    P1 -->|"FAILED, còn TTL: ghế về HELD"| C5
    P1 -->|"Không phản hồi quá grace"| S8
    S8 -.->|"Callback SUCCEEDED đến sau"| S9
```

| Quy tắc then chốt | Tham chiếu |
|---|---|
| Không bán trùng ghế | INV-001, INV-002 |
| Tối đa 6 vé/đơn, một suất diễn/đơn, một hold active/user/suất diễn | Policy `order.max_tickets`, INV-014, `hold.max_active_per_user_per_performance` |
| Tối đa một payment `SUCCEEDED`/đơn | INV-004, BR-GEN-001 |
| Tổng tiền tính lại ở server | INV-010, BR-GEN-002 |
| Ghế `PAYMENT_PENDING` không bị thu hồi trong grace period; thanh toán thành công sau khi hold hết hạn được hoàn tự động | WF-GEN-014 |
| Đơn 0 đồng (vé miễn phí, vé mời) đi thẳng `PENDING_PAYMENT → PAID` không qua thanh toán | Quyết định D7, INV-004 |

---

## BP-03 — Hoàn vé

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Yêu cầu | Khách gửi email/hotline | Chậm, không theo dõi được |
| Duyệt | Kế toán đối chiếu thủ công | Hoàn trùng hoặc hoàn sai số tiền |
| Hủy sự kiện | Hoàn từng giao dịch | Hàng nghìn giao dịch, dễ bỏ sót |

### TO-BE

```mermaid
flowchart TB
    subgraph CUS["Customer"]
        C1["Yêu cầu hoàn vé trong /me/orders"]
        C2["Nhận tiền hoàn và thông báo"]
    end
    subgraph SYS["Hệ thống"]
        S1{"Đúng chính sách hoàn của sự kiện?"}
        S2["Refund: REQUESTED"]
        S3{"Số tiền vượt refund.approval_threshold_vnd?"}
        S4["Refund: APPROVED"]
        S5["Refund: PROCESSING, ghi sổ cái đảo"]
        S6["Vé: REVOKED; ghế AVAILABLE hoặc BLOCKED (WITHHELD_AFTER_REFUND) theo refund_returns_inventory"]
        S7["Từ chối kèm lý do"]
        S8["Hủy suất diễn: tạo refund_batch, duyệt REFUND_BATCH"]
    end
    subgraph ACC["Accountant"]
        A1{"Duyệt approval request REFUND? (SOD-01)"}
    end
    C1 --> S1
    S1 -->|"Không"| S7
    S1 -->|"Có"| S2 --> S3
    S3 -->|"Không"| S4
    S3 -->|"Có"| A1
    A1 -->|"Duyệt"| S4
    A1 -->|"Từ chối"| S7
    S8 --> S4
    S4 --> S5 --> S6 --> C2
```

| Điểm cải tiến | Tham chiếu |
|---|---|
| Không hoàn vượt số đã trả | INV-005 |
| Hoàn tiền hàng loạt idempotent, chạy lại an toàn (mục tiêu nghiên cứu 10.000 giao dịch/lô) | BRQ-011, NFR tại [non-functional-requirements.md](../04-requirements/non-functional-requirements.md) |
| Người tạo yêu cầu thủ công không tự duyệt; duyệt qua engine phê duyệt chung MOD-01 | SOD-01, BR-GEN-005 |
| Thời điểm trả ghế về bán sau hoàn tiền đã chốt phương án A (21/12/2026): sau thu hồi vé và chi `SUCCEEDED` | DM-OPEN-02, [domain-model.md §6](../08-system-design/domain-model.md#6-quyết-định-còn-mở-liên-quan-domain) |

---

## BP-04 — Check-in

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Soát vé | Xem vé giấy/ảnh chụp bằng mắt | Vé giả, vé chụp màn hình dùng nhiều lần |
| Sự cố đổi ghế | Không có thông tin | Nhân viên không biết vé đã bị thay thế |

### TO-BE

```mermaid
flowchart TB
    subgraph CUS["Customer"]
        C1["Xuất trình QR"]
        C2["Vào cửa"]
        C3["Đến quầy hỗ trợ"]
    end
    subgraph STF["Staff"]
        T1["Quét QR tại cổng được phân công"]
        T2["Thấy kết quả xanh"]
        T3["Thấy kết quả đỏ kèm lý do"]
    end
    subgraph SYS["Hệ thống"]
        S1{"Vé thuộc performance và gate được phân công?"}
        S2{"Trạng thái vé ISSUED?"}
        S3["Ghi checkin ACCEPTED, vé CHECKED_IN"]
        S4["Ghi checkin REJECTED kèm lý do"]
    end
    C1 --> T1 --> S1
    S1 -->|"Không"| S4
    S1 -->|"Có"| S2
    S2 -->|"Có"| S3 --> T2 --> C2
    S2 -->|"CHECKED_IN, VOIDED, REVOKED, LOCKED"| S4
    S4 --> T3 --> C3
```

| Quy tắc then chốt | Tham chiếu |
|---|---|
| Mỗi vé check-in thành công một lần/suất diễn (trừ re-entry được bật) | INV-006 |
| Staff chỉ thấy tên che một phần; không sửa đơn, không hoàn tiền | SOD-05, BR-GEN-007 |

---

## BP-05 — Xử lý sự cố đóng khu vực ghế

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Phát hiện | Báo miệng/điện thoại | Tiếp tục bán ghế trong khu hỏng |
| Xử lý | Excel + gọi từng khách | Chậm, tách nhóm, đổi ghế không hỏi khách |
| Báo cáo | Không có | Không rút kinh nghiệm, không truy vết chi phí |

### TO-BE

```mermaid
flowchart TB
    subgraph OPR["Operator"]
        O1["Tạo incident cho khu vực"]
        O2["Sinh phương án theo chiến lược"]
        O3["Dry-run phương án (nội bộ / MOD-15; MOD-19 từ Phase 5)"]
        O4["Trình duyệt"]
        O5["Thực thi phương án đã duyệt"]
        O6["Báo cáo sau sự cố"]
    end
    subgraph ORG["Organizer"]
        G1{"Phê duyệt RECOVERY_PLAN cấp nghiệp vụ?"}
    end
    subgraph ACT["Accountant"]
        A1{"Duyệt tài chính khi chi phí bồi hoàn vượt ngưỡng?"}
    end
    subgraph SYS["Hệ thống"]
        S1["Khóa ghế: BLOCKED (INCIDENT), vé vẫn hợp lệ"]
        S2["Phân tích tác động: đơn, nhóm, khách"]
        S3["Giữ ghế thay thế: ghế RECOVERY_HOLD (hold RECOVERY)"]
        S4["Gửi recovery offer, vé gốc LOCKED (RECOVERY)"]
        S7["Áp dụng hành động mặc định đã duyệt: hoàn tiền"]
        S8["Phát hành vé mới, vé cũ VOIDED"]
    end
    subgraph CUS["Customer"]
        C1{"Phản hồi trong thời hạn?"}
    end
    O1 --> S1 --> S2 --> O2 --> O3 --> O4 --> G1
    G1 -->|"Từ chối"| O2
    G1 -->|"Duyệt"| A1
    A1 -->|"Không cần / Duyệt"| O5
    A1 -->|"Từ chối"| O2
    O5 --> S3 --> S4 --> C1
    C1 -->|"Chấp nhận"| S8
    C1 -->|"Từ chối hoặc hết hạn"| S7
    C1 -->|"Yêu cầu phương án khác"| O2
    S8 --> O6
    S7 --> O6
```

| Nguyên tắc (mindmap Recovery) | Tham chiếu |
|---|---|
| Không tự ý đổi ghế đã xác nhận | INV-011 |
| Người lập – người duyệt – người thực thi tách biệt | SOD-02 |
| Dry-run trước khi duyệt (Phase 4: dry-run nội bộ MOD-12 / MOD-15; MOD-19 tùy chọn từ Phase 5); phương án cuối là hoàn tiền | BRQ-021, BRQ-024, quyết định D4 |
| Phê duyệt qua `approval_requests` loại `RECOVERY_PLAN`; khách có thể yêu cầu phương án khác (`recovery.offer.alternative_requested`) | Luồng tổng thể 3 ([overall-flows.md](../07-workflows/overall-flows.md)) |
| Quy mô mục tiêu nghiên cứu 500–5.000 ghế/phương án | BRQ-023 |

---

## BP-06 — Bán lại vé (Phase 4)

### AS-IS

| Bước | Cách làm hiện nay | Nỗi đau |
|---|---|---|
| Niêm yết | Đăng trên mạng xã hội | Lừa đảo, vé giả, giá gấp nhiều lần |
| Giao dịch | Chuyển khoản trước, gửi ảnh vé | Một vé bán cho nhiều người |

### TO-BE

```mermaid
flowchart TB
    subgraph SEL["Customer - người bán"]
        L1["Niêm yết vé với giá ≤ trần"]
        L5["Nhận tiền sau khi trừ phí"]
    end
    subgraph SYS["Hệ thống"]
        S1{"Giá ≤ resale.max_price_ratio x giá gốc?"}
        S2["Listing ACTIVE, vé LOCKED"]
        S3["Listing RESERVED"]
        S4{"Thanh toán thành công?"}
        S5["Vé cũ VOIDED, phát hành vé mới cho người mua"]
        S6["Listing SOLD"]
        S7["Listing quay về ACTIVE"]
    end
    subgraph BUY["Customer - người mua"]
        B1["Chọn mua listing"]
        B2["Nhận vé mới"]
    end
    subgraph ADM["Admin"]
        D1["Xử lý tranh chấp"]
    end
    L1 --> S1
    S1 -->|"Không"| L1
    S1 -->|"Có"| S2 --> B1 --> S3 --> S4
    S4 -->|"Có"| S5 --> S6 --> B2
    S6 --> L5
    S4 -->|"Không"| S7
    B2 -.->|"Khiếu nại"| D1
```

| Quy tắc then chốt | Tham chiếu |
|---|---|
| Một ghế chỉ có một vé hợp lệ sau giao dịch | INV-002, INV-007 |
| Trần giá mặc định 1,10 × giá gốc | Policy `resale.max_price_ratio` |

## Liên kết

- [User Journeys](user-journeys.md) · [Business Rules](business-rules.md) · [Business Invariants](business-invariants.md) · [07-workflows](../07-workflows/README.md)
