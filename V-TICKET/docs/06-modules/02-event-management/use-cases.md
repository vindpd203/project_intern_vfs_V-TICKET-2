# Use Cases — MOD-02 EVT

> 24 use case (Phase 1). Requirement: FR-EVT-001..016 cùng số với FEAT-EVT-NNN ([functional-requirements.md](../../04-requirements/functional-requirements.md)); UC-EVT-013..024 truy vết tới [đặc tả v2](../../04-requirements/product-specification-v2.md) §2.1–§2.7. Luồng liên module: [WF03 (WF-GEN-003)](../../07-workflows/wf03-event-creation-review.md), [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md), [WF06 (WF-GEN-006)](../../07-workflows/wf06-event-discovery.md), [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md).

## Tổng quan

| UC | Tên | Actor chính | FEAT | Phase |
|---|---|---|---|---|
| UC-EVT-001 | Tạo và cấu hình sự kiện | Organizer | FEAT-EVT-001, FEAT-EVT-005..010 | Phase 1 |
| UC-EVT-002 | Nộp duyệt và duyệt sự kiện | Organizer, Admin | FEAT-EVT-011 | Phase 1 |
| UC-EVT-003 | Công khai và mở bán | Organizer, Scheduler | FEAT-EVT-012, FEAT-EVT-010 | Phase 1 |
| UC-EVT-004 | Chỉnh sửa sự kiện đã công khai | Organizer | FEAT-EVT-002 | Phase 1 |
| UC-EVT-005 | Sao chép sự kiện | Organizer | FEAT-EVT-003 | Phase 1 |
| UC-EVT-006 | Quản lý địa điểm | Venue Manager, Organizer | FEAT-EVT-004 | Phase 1 |
| UC-EVT-007 | Tạm dừng bán khẩn cấp | Operator | FEAT-EVT-010 | Phase 1 |
| UC-EVT-008 | Hoãn và dời lịch | Organizer, Customer | FEAT-EVT-013 | Phase 1 |
| UC-EVT-009 | Hủy sự kiện hoặc suất diễn | Organizer, Admin | FEAT-EVT-014 | Phase 1 |
| UC-EVT-010 | Kết thúc sự kiện | Scheduler, Organizer | FEAT-EVT-015 | Phase 1 |
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Operator | FEAT-EVT-016 | Phase 1 |
| UC-EVT-012 | Khám phá sự kiện công khai | Guest, Customer | FEAT-EVT-012 | Phase 1 |
| UC-EVT-013 | Khám phá, tìm kiếm, lưu và theo dõi sự kiện | Guest, Customer | FEAT-EVT-017..020, FEAT-EVT-012 | Phase 1 |
| UC-EVT-014 | Quản lý nội dung sự kiện | Organizer | FEAT-EVT-021, FEAT-EVT-023, FEAT-EVT-024 | Phase 1 |
| UC-EVT-015 | Quản lý danh mục và sự kiện nổi bật | Admin | FEAT-EVT-017, FEAT-EVT-022 | Phase 1 |
| UC-EVT-016 | Quản lý cơ sở vật chất và lịch địa điểm | Venue Manager, Organizer | FEAT-EVT-025, FEAT-EVT-026 | Phase 1 |
| UC-EVT-017 | Tạo nhiều suất diễn | Organizer | FEAT-EVT-005 | Phase 1 |
| UC-EVT-018 | Xử lý khách hàng bị ảnh hưởng khi đổi/hủy suất | Organizer, Customer | FEAT-EVT-027 | Phase 1 |
| UC-EVT-019 | Cấu hình loại vé, quyền vé, giới hạn mua và giá theo suất | Organizer | FEAT-EVT-006, FEAT-EVT-008, FEAT-EVT-028, FEAT-EVT-030 | Phase 1 |
| UC-EVT-020 | Phát hành vé mời | Organizer | FEAT-EVT-029 | Phase 1 |
| UC-EVT-021 | Cấu hình đợt mở bán theo loại và quota | Organizer, Scheduler | FEAT-EVT-010, FEAT-EVT-031 | Phase 1 |
| UC-EVT-022 | Tạm dừng bán toàn sự kiện | Organizer, Operator | FEAT-EVT-010 | Phase 1 |
| UC-EVT-023 | Tạo và kích hoạt chương trình khuyến mãi | Organizer, Accountant | FEAT-EVT-032..034 | Phase 1 |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst | FEAT-EVT-035 | Phase 1 |

```mermaid
flowchart LR
    ORG(["Organizer"]) --> U1["UC-EVT-001 Tạo & cấu hình"]
    ORG --> U2["UC-EVT-002 Nộp duyệt"]
    ORG --> U3["UC-EVT-003 Công khai & mở bán"]
    ORG --> U4["UC-EVT-004 Chỉnh sửa"]
    ORG --> U5["UC-EVT-005 Sao chép"]
    ORG --> U8["UC-EVT-008 Hoãn"]
    ORG --> U9["UC-EVT-009 Hủy"]
    ORG --> U11["UC-EVT-011 Báo cáo"]
    VM(["Venue Manager"]) --> U6["UC-EVT-006 Địa điểm"]
    AD(["Admin"]) --> U2
    AD --> U9
    OP(["Operator"]) --> U7["UC-EVT-007 Tạm dừng khẩn cấp"]
    SC(["Scheduler"]) --> U3
    SC --> U10["UC-EVT-010 Kết thúc"]
    G(["Guest / Customer"]) --> U12["UC-EVT-012 Khám phá sự kiện"]
    CU(["Customer"]) --> U8
    G --> U13["UC-EVT-013 Khám phá, lưu, theo dõi"]
    ORG --> U14["UC-EVT-014 Nội dung"]
    AD --> U15["UC-EVT-015 Danh mục & nổi bật"]
    VM --> U16["UC-EVT-016 Cơ sở vật chất & lịch"]
    ORG --> U16
    ORG --> U17["UC-EVT-017 Tạo nhiều suất"]
    ORG --> U18["UC-EVT-018 Khách bị ảnh hưởng"]
    CU --> U18
    ORG --> U19["UC-EVT-019 Loại vé & quyền vé"]
    ORG --> U20["UC-EVT-020 Vé mời"]
    ORG --> U21["UC-EVT-021 Đợt bán & quota"]
    ORG --> U22["UC-EVT-022 Tạm dừng toàn sự kiện"]
    OP --> U22
    ORG --> U23["UC-EVT-023 Khuyến mãi"]
    AC(["Accountant"]) --> U23
    ORG --> U24["UC-EVT-024 Hiệu quả khuyến mãi"]
    AC --> U24
```

---

### UC-EVT-001 — Tạo và cấu hình sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer; MOD-03 MAP (cung cấp seat map), MOD-04 BKG (holdback) |
| Trigger | BTC chuẩn bị bán vé concert 2 đêm tại nhà thi đấu 12.000 chỗ |
| Preconditions | Tổ chức ACTIVE; venue có seat map version PUBLISHED |
| Postconditions | Sự kiện DRAFT đủ checklist BR-EVT-002 |
| Main Flow | 1. Tạo sự kiện (thông tin, venue) → 2. Thêm 2 suất, chọn seat map version → 3. Tạo hạng VIP/Cat1/Cat2, đặt giá → 4. Tô hạng lên section (Canvas) → 5. Đặt holdback 120 ghế kỹ thuật → 6. Xem/sửa chính sách bán (TTL 300s, tối đa 6 vé) và hoàn tiền → 7. Tạo đợt Presale và General → 8. Checklist hiển thị "Sẵn sàng nộp duyệt" |
| Alternative | A1. Tạo từ bản sao (UC-EVT-005). A2. Khu đứng: nhập `gaCapacity` thay vì tô ghế |
| Exception | E1. Trùng lịch venue. E2. Seat map chưa PUBLISHED. E3. Xung đột phân bổ hạng. E4. Tổ chức không ACTIVE |
| Business Rules | BR-EVT-001, BR-EVT-006, BR-EVT-007, BR-EVT-008, BR-EVT-009, BR-EVT-010, BR-EVT-011, BR-EVT-012, BR-EVT-013, BR-EVT-026 |
| Permissions | PERM-EVT-002, PERM-EVT-016, PERM-EVT-020, PERM-EVT-021, PERM-EVT-022, PERM-EVT-024 |
| Requirements | FR-EVT-001, FR-EVT-005, FR-EVT-006, FR-EVT-007, FR-EVT-008, FR-EVT-009, FR-EVT-010 |
| Acceptance Criteria | AC-EVT-001, AC-EVT-008, AC-EVT-009, AC-EVT-010, AC-EVT-011, AC-EVT-013, AC-EVT-015, AC-EVT-016 |

### UC-EVT-002 — Nộp duyệt và duyệt sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Admin |
| Trigger | Organizer bấm "Nộp duyệt" |
| Preconditions | DRAFT/REJECTED, checklist đạt |
| Postconditions | APPROVED hoặc REJECTED; `event_reviews` ghi quyết định |
| Main Flow | 1. Nộp → PENDING_REVIEW, `catalog.event.submitted`, tạo approval request `EVENT_REVIEW` ở engine MOD-01 (BR-EVT-035) → 2. Admin mở hộp duyệt MOD-01 → 3. Xem chi tiết ở SCR-EVT-011 (checklist, lịch sử tổ chức) → 4. Duyệt trên engine với `subjectVersion` → `identity.approval.approved` → EVT chuyển APPROVED, `catalog.event.approved` |
| Alternative | A1. Từ chối kèm lý do → `identity.approval.rejected` → REJECTED, `catalog.event.rejected` → Organizer sửa → DRAFT → nộp lại |
| Exception | E1. Checklist thiếu. E2. Admin là thành viên (SOD-03). E3. Hai Admin quyết định cùng lúc |
| Business Rules | BR-EVT-002, BR-EVT-003, BR-EVT-020, BR-EVT-025 |
| Permissions | PERM-EVT-005, PERM-EVT-006 |
| Requirements | FR-EVT-011 |
| Acceptance Criteria | AC-EVT-018, AC-EVT-019, AC-EVT-061 |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant EVT as EVT service
    participant ACC as MOD-01 ACC
    participant AD as Admin
    ORG->>EVT: POST /events/{id}/submit
    EVT->>EVT: SubmissionChecklist
    EVT-->>ORG: 200 PENDING_REVIEW (outbox catalog.event.submitted)
    EVT->>ACC: createApprovalRequest(EVENT_REVIEW, eventId, version)
    AD->>ACC: Quyết định APPROVE trong hộp duyệt
    ACC->>ACC: Kiểm tra SOD-03 (Admin không là thành viên tổ chức)
    alt là thành viên
        ACC-->>AD: 403 từ chối quyết định
    else hợp lệ
        ACC-)EVT: identity.approval.approved (subjectVersion)
        EVT->>EVT: UPDATE ... WHERE status='PENDING_REVIEW' AND version=:v
        EVT->>EVT: outbox catalog.event.approved
    end
```

### UC-EVT-003 — Công khai và mở bán
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Scheduler (MOD-14), MOD-04 BKG, MOD-05 WRM |
| Trigger | Organizer bấm "Công khai"; tới `startsAt` của đợt |
| Preconditions | APPROVED; tổ chức ACTIVE |
| Postconditions | PUBLISHED; suất ON_SALE trong đợt; `performance_seats` được BKG tạo |
| Main Flow | 1. Công khai → PUBLISHED, xuất hiện tại `/events` → 2. 20:00 ngày mở bán, job đặt đợt ACTIVE, suất ON_SALE, outbox `catalog.performance.sales_opened` → 3. WRM mở phòng chờ (nếu `queueEnabled`) → 4. BKG cho phép giữ ghế |
| Alternative | A1. Hẹn giờ công khai. A2. Giữa hai đợt: SALES_PAUSED. A3. Hết đợt: SALES_CLOSED |
| Exception | E1. Chưa APPROVED. E2. Job trễ → bù khi chạy lại |
| Business Rules | BR-EVT-013, BR-EVT-014, BR-EVT-028 |
| Permissions | PERM-EVT-007, PERM-EVT-018 |
| Requirements | FR-EVT-010, FR-EVT-012 |
| Acceptance Criteria | AC-EVT-016, AC-EVT-020 |

### UC-EVT-004 — Chỉnh sửa sự kiện đã công khai
| Mục | Nội dung |
|---|---|
| Actors | Organizer, MOD-04 BKG (số ghế đã giữ/bán) |
| Trigger | BTC cần cập nhật mô tả, thêm suất, đổi giá hạng |
| Preconditions | PUBLISHED/POSTPONED |
| Postconditions | Thay đổi hợp lệ được lưu, version tăng |
| Main Flow | 1. Mở SCR-EVT-004 → 2. FE hiển thị trường bị khóa (theo BR-EVT-004) → 3. Sửa → 4. Lưu với `If-Match` |
| Alternative | A1. Đổi ngày suất đã bán → chuyển UC-EVT-008 |
| Exception | E1. Version conflict. E2. Trường bị khóa |
| Business Rules | BR-EVT-004, BR-EVT-005, BR-EVT-027 |
| Permissions | PERM-EVT-003 |
| Requirements | FR-EVT-002 |
| Acceptance Criteria | AC-EVT-003, AC-EVT-004 |

### UC-EVT-005 — Sao chép sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Tour diễn sang thành phố khác |
| Preconditions | Sự kiện nguồn thuộc tổ chức |
| Postconditions | Bản sao DRAFT |
| Main Flow | 1. Chọn "Sao chép" → 2. Chọn tùy chọn → 3. Nhận bản sao + cảnh báo |
| Alternative | A1. Đổi venue → bỏ phân bổ hạng |
| Exception | E1. Seat map nguồn ARCHIVED |
| Business Rules | BR-EVT-021 |
| Permissions | PERM-EVT-004 |
| Requirements | FR-EVT-003 |
| Acceptance Criteria | AC-EVT-005 |

### UC-EVT-006 — Quản lý địa điểm
| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Thêm nhà hát mới vào hệ thống |
| Preconditions | Tổ chức ACTIVE |
| Postconditions | Venue ACTIVE, sẵn sàng vẽ sơ đồ (MOD-03) |
| Main Flow | 1. Thêm venue → 2. Nhập địa chỉ, cổng, tiện ích tiếp cận → 3. Lưu → 4. Chuyển Seat Map Studio |
| Alternative | A1. Lưu trữ venue không dùng |
| Exception | E1. Venue đang có suất chưa kết thúc |
| Business Rules | BR-EVT-024 |
| Permissions | PERM-EVT-014, PERM-EVT-015 |
| Requirements | FR-EVT-004 |
| Acceptance Criteria | AC-EVT-006, AC-EVT-007 |

### UC-EVT-007 — Tạm dừng bán khẩn cấp
| Mục | Nội dung |
|---|---|
| Actors | Operator; Organizer (nhận thông báo) |
| Trigger | Cảnh báo nghi ngờ bán trùng / DB quá tải trong giờ mở bán |
| Preconditions | Suất ON_SALE |
| Postconditions | SALES_PAUSED (`EMERGENCY`), `catalog.performance.sales_paused` |
| Main Flow | 1. Operator mở SCR-EVT-014 → 2. Chọn suất → "Tạm dừng khẩn cấp" + lý do + mã sự cố → 3. Hệ thống tạm dừng, WRM giữ hàng đợi, BKG từ chối hold mới → 4. Organizer nhận thông báo |
| Alternative | A1. Operator tiếp tục sau khi xử lý. A2. Organizer tiếp tục |
| Exception | E1. Thiếu lý do. E2. Suất không ON_SALE |
| Business Rules | BR-EVT-023 |
| Permissions | PERM-EVT-019, PERM-EVT-018 |
| Requirements | FR-EVT-010 |
| Acceptance Criteria | AC-EVT-017 |

### UC-EVT-008 — Hoãn và dời lịch
| Mục | Nội dung |
|---|---|
| Actors | Organizer; Customer; MOD-04/05/10/11 |
| Trigger | Nghệ sĩ ốm, thời tiết xấu |
| Preconditions | PUBLISHED |
| Postconditions | POSTPONED → (lịch mới) PUBLISHED; vé giữ nguyên; khách có hạn chọn hoàn tiền |
| Main Flow | 1. Organizer hoãn + lý do → 2. Bán tạm dừng, hold ACTIVE giải phóng, khách nhận thông báo → 3. Organizer nhập lịch mới → 4. `refundDeadline` được tính, công bố → 5. Khách chọn giữ vé (không cần làm gì) hoặc yêu cầu hoàn 100% qua MOD-08 → 6. Organizer mở lại bán |
| Alternative | A1. Hoãn một suất. A2. Không có lịch mới → UC-EVT-009 |
| Exception | E1. Dời lịch đổi venue. E2. Trùng lịch venue |
| Business Rules | BR-EVT-016, BR-EVT-030 |
| Permissions | PERM-EVT-008 |
| Requirements | FR-EVT-013 |
| Acceptance Criteria | AC-EVT-022, AC-EVT-023 |

### UC-EVT-009 — Hủy sự kiện hoặc suất diễn
| Mục | Nội dung |
|---|---|
| Actors | Organizer (khởi tạo), Admin (phê duyệt), MOD-04 BKG, MOD-08 PAY, MOD-09 TKT, MOD-05 WRM |
| Trigger | BTC không thể tổ chức; Admin phát hiện vi phạm |
| Preconditions | Event ∈ {DRAFT, PENDING_REVIEW, APPROVED, REJECTED, PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED, POSTPONED} (domain-model §3.1) |
| Postconditions | CANCELLED rồi REFUND_PROCESSING khi có đơn PAID (BR-EVT-034); mọi đơn PAID vào lô hoàn tiền ([WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md)); vé REVOKED; hoàn tất hoàn tiền → ARCHIVED |
| Main Flow | 1. Organizer chọn hủy, thấy "1.840 đơn đã thanh toán, 2,9 tỷ VND dự kiến hoàn" → 2. Gõ tên sự kiện + lý do → 3. Yêu cầu PENDING_APPROVAL, bán tạm dừng → 4. Approval request `EVENT_CANCELLATION` ở engine MOD-01; Admin xem tác động (SCR-EVT-015), phê duyệt → `identity.approval.approved` → 5. CANCELLED → REFUND_PROCESSING, outbox → 6. PAY tạo lô hoàn tiền, TKT thu hồi vé → 7. Báo cáo hiển thị tiến độ hoàn → 8. Hoàn tất → ARCHIVED |
| Alternative | A1. 0 đơn PAID → hủy ngay. A2. Admin từ chối. A3. Hủy một suất |
| Exception | E1. Sai `confirmationText`. E2. Đã có yêu cầu PENDING. E3. Người duyệt = người khởi tạo |
| Business Rules | BR-EVT-003, BR-EVT-012, BR-EVT-017, BR-EVT-018, BR-EVT-030, BR-EVT-034, BR-EVT-035 |
| Permissions | PERM-EVT-009, PERM-EVT-010 |
| Requirements | FR-EVT-014 |
| Acceptance Criteria | AC-EVT-024, AC-EVT-025, AC-EVT-026, AC-EVT-060 |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant EVT as EVT service
    participant BKG as MOD-04 BKG
    participant AD as Admin
    participant PAY as MOD-08 PAY
    participant TKT as MOD-09 TKT
    ORG->>EVT: POST /events/{id}/cancellation-requests (Idempotency-Key)
    EVT->>BKG: countPaidOrders(eventId)
    BKG-->>EVT: 1840
    EVT->>EVT: request PENDING_APPROVAL, pause sales
    EVT-->>ORG: 202 requestId
    AD->>EVT: Quyết định APPROVE trên engine MOD-01 (identity.approval.approved)
    EVT->>EVT: TX: event + performances CANCELLED, REFUND_PROCESSING + outbox
    EVT-)BKG: catalog.event.cancelled
    EVT-)PAY: catalog.event.cancelled
    EVT-)TKT: catalog.event.cancelled
    PAY-)EVT: payment.refund.succeeded (cập nhật tiến độ báo cáo)
    EVT->>EVT: pending = 0 thì ARCHIVED (catalog.event.archived)
```

### UC-EVT-010 — Kết thúc sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Scheduler, Organizer |
| Trigger | `endAt + 6h` đã qua |
| Preconditions | Suất IN_PROGRESS (BR-EVT-032) |
| Postconditions | COMPLETED; `catalog.event.completed` khi mọi suất kết thúc |
| Main Flow | 1. Tới `startAt`: suất → IN_PROGRESS, sự kiện → IN_PROGRESS (`catalog.performance.started`) → 2. Job quét `endAt + 6h` → suất COMPLETED (`catalog.performance.completed`) → 3. Sự kiện COMPLETED khi mọi suất COMPLETED/CANCELLED → 4. Sau 30 ngày (hoặc Organizer lưu trữ sớm) → ARCHIVED |
| Alternative | A1. Organizer kết thúc thủ công sau `endAt` |
| Exception | E1. Suất POSTPONED không tự kết thúc |
| Business Rules | BR-EVT-019, BR-EVT-030, BR-EVT-031, BR-EVT-032, BR-EVT-033 |
| Permissions | PERM-EVT-011 |
| Requirements | FR-EVT-015 |
| Acceptance Criteria | AC-EVT-027, AC-EVT-028, AC-EVT-058, AC-EVT-059 |

### UC-EVT-011 — Xem báo cáo sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Accountant, Analyst, Venue Manager, Operator, Admin |
| Trigger | Theo dõi bán vé trong giờ mở bán; đối soát sau sự kiện |
| Preconditions | Có quyền theo scope |
| Postconditions | Không đổi dữ liệu |
| Main Flow | 1. Mở SCR-EVT-013 → 2. Chọn suất → 3. Xem bán/giữ/còn/khóa theo hạng, doanh thu gộp, `asOf` |
| Alternative | A1. Xuất CSV |
| Exception | E1. Projection trễ → cảnh báo |
| Business Rules | BR-EVT-022 |
| Permissions | PERM-EVT-025, PERM-EVT-026 |
| Requirements | FR-EVT-016 |
| Acceptance Criteria | AC-EVT-029, AC-EVT-030 |

### UC-EVT-012 — Khám phá sự kiện công khai
| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Truy cập `/events` hoặc link chia sẻ |
| Preconditions | — |
| Postconditions | — |
| Main Flow | 1. Xem danh sách (lọc thành phố, danh mục, ngày, giá; sắp xếp — UC-EVT-013) → 2. Mở chi tiết: suất, giá theo hạng, chính sách hoàn tiền, trạng thái bán ("Sắp mở bán 20:00 15/01", "Đang bán", "Hết vé") → 3. Bấm "Chọn ghế" → chuyển MOD-05/MOD-04 |
| Alternative | A1. Sự kiện POSTPONED hiển thị nhãn "Tạm hoãn" và lịch mới nếu có |
| Exception | E1. Slug không tồn tại hoặc DRAFT → 404 |
| Business Rules | BR-EVT-014, BR-EVT-022 |
| Permissions | PERM-EVT-001 |
| Requirements | FR-EVT-012 |
| Acceptance Criteria | AC-EVT-021 |

### UC-EVT-013 — Khám phá, tìm kiếm, lưu và theo dõi sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer, Admin (đặt nổi bật), MOD-14 (gửi thông báo) |
| Trigger | Mở trang chủ `/`, tìm kiếm, bấm "Yêu thích"/"Theo dõi"/"Nhắc tôi khi mở bán" |
| Preconditions | Sự kiện ở trạng thái công khai (BR-EVT-036); thao tác lưu cần đăng nhập |
| Postconditions | Bản ghi `event_favorites` / `event_follows` / `sale_subscriptions`; không đổi trạng thái sự kiện |
| Main Flow | 1. Mở SCR-EVT-016 xem các dải → 2. Tìm "hà anh tuấn", lọc Hà Nội, giá ≤ 2.000.000 ₫, sắp xếp theo ngày → 3. Mở SCR-EVT-002 → 4. Bấm "Yêu thích" và "Theo dõi BTC" → 5. Bấm "Nhắc tôi khi mở bán" → 6. 30 phút trước đợt mở, MOD-14 gửi nhắc; khi đợt mở gửi thông báo thứ hai → 7. Bấm thông báo → SCR-EVT-002 |
| Alternative | A1. Guest bấm "Yêu thích" → đăng nhập rồi quay lại. A2. Chia sẻ liên kết (BR-EVT-060). A3. Admin đặt sự kiện nổi bật ở SCR-EVT-019 |
| Exception | E1. Đã đạt 1.000 yêu thích → 422. E2. Sự kiện không còn đợt tương lai → không cho đăng ký (409). E3. Hoãn/hủy sự kiện → đăng ký chuyển CANCELLED, khách nhận thông báo hoãn/hủy thay vì nhắc mở bán |
| Business Rules | BR-EVT-036, BR-EVT-037, BR-EVT-038, BR-EVT-039, BR-EVT-060 |
| Permissions | PERM-EVT-001, PERM-EVT-027, PERM-EVT-028, PERM-EVT-029, PERM-EVT-030 |
| Requirements | Đặc tả v2 §2.1 (FEAT-EVT-017..020) |
| Acceptance Criteria | AC-EVT-031, AC-EVT-032, AC-EVT-033, AC-EVT-034, AC-EVT-035, AC-EVT-062 |

```mermaid
sequenceDiagram
    participant CU as Customer
    participant EVT as EVT service
    participant NTF as MOD-14 Notification
    CU->>EVT: POST /me/sale-subscriptions {eventId}
    EVT-->>CU: 201 ACTIVE
    Note over EVT: Scheduler mở đợt (catalog.sales_phase.opened)
    EVT->>EVT: Chọn đăng ký ACTIVE của sự kiện, khóa chống trùng subscriptionId + phaseId
    EVT-)NTF: Yêu cầu gửi SALE_OPENING (template, recipient userId)
    NTF-->>CU: Push/email "Đã mở bán"
    EVT->>EVT: Đăng ký NOTIFIED
```

### UC-EVT-014 — Quản lý nội dung sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Organizer mở tab "Nội dung" (SCR-EVT-018) hoặc tab Điều khoản (SCR-EVT-007) |
| Preconditions | Sự kiện thuộc tổ chức, cho phép sửa theo BR-EVT-004 |
| Postconditions | `event_media`, `event_artists`, `event_sponsors`, `content_sections`, phiên bản `event_policies` kind `TERMS` cập nhật; `catalog.event.updated` |
| Main Flow | 1. Tải banner chính + 3 ảnh thư viện (altText) → 2. Viết 4 phần nội dung (Giới thiệu, Chương trình, Lưu ý, Hỏi đáp) → 3. Thêm 5 nghệ sĩ gắn suất, 4 nhà tài trợ → 4. Chọn danh mục chính "Âm nhạc / Live concert" và 1 danh mục phụ → 5. Công bố điều khoản, `minAge=16`, `ID_AT_GATE` → 6. Xem trước trang công khai |
| Alternative | A1. Sự kiện đã bán: bỏ nghệ sĩ → cảnh báo "thay đổi quan trọng", khách được thông báo (MOD-14) |
| Exception | E1. Vượt giới hạn media → 422. E2. URL ngoài nguồn cho phép → 422. E3. Tăng `minAge` sau khi bán → 409 |
| Business Rules | BR-EVT-004, BR-EVT-040, BR-EVT-041, BR-EVT-042, BR-EVT-043 |
| Permissions | PERM-EVT-031, PERM-EVT-022 |
| Requirements | Đặc tả v2 §2.2 (FEAT-EVT-021, 023, 024) |
| Acceptance Criteria | AC-EVT-036, AC-EVT-038, AC-EVT-039 |

### UC-EVT-015 — Quản lý danh mục và sự kiện nổi bật
| Mục | Nội dung |
|---|---|
| Actors | Admin, Super Admin |
| Trigger | Mở SCR-EVT-019 |
| Preconditions | Vai trò AD/SA |
| Postconditions | `event_categories` cập nhật; `events.featured_rank/featured_until` cập nhật; audit |
| Main Flow | 1. Tạo danh mục "Hội thảo" (code `CONF`) và danh mục con "Công nghệ" → 2. Sắp xếp thứ tự → 3. Chọn 8 sự kiện nổi bật, đặt thứ hạng và hạn hiển thị → 4. Trang chủ cập nhật sau ≤ 30 giây (cache) |
| Alternative | A1. Ngừng dùng danh mục: sự kiện đang dùng giữ nguyên, không chọn mới được |
| Exception | E1. Mã trùng → 409. E2. Thêm sự kiện nổi bật thứ 13 → 422. E3. Sự kiện không công khai → 409 |
| Business Rules | BR-EVT-036, BR-EVT-041 |
| Permissions | PERM-EVT-027, PERM-EVT-032 |
| Requirements | Đặc tả v2 §2.1, §2.2 (FEAT-EVT-017, 022) |
| Acceptance Criteria | AC-EVT-032, AC-EVT-037 |

### UC-EVT-016 — Quản lý cơ sở vật chất và lịch địa điểm
| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Mở SCR-EVT-020 / SCR-EVT-021 |
| Preconditions | Venue ACTIVE trong scope |
| Postconditions | `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules` cập nhật |
| Main Flow | 1. Khai báo 6 khu (A, B, C, VIP, GA, ACC) với sức chứa, 4 cổng phục vụ khu → 2. Thêm tiện ích (bãi xe, thang máy, nhà vệ sinh tiếp cận) → 3. Mở lịch, thêm mục `SETUP` 2 ngày trước suất → 4. Thêm `MAINTENANCE` toàn địa điểm tháng sau → 5. Lịch hiển thị suất + mục lịch |
| Alternative | A1. Bảo trì theo khu trong thời gian suất đang bán → hệ thống hiển thị số ghế ảnh hưởng, yêu cầu xác nhận; ghế AVAILABLE của khu → MAINTENANCE (qua MOD-04), ghế đã bán → MOD-12 |
| Exception | E1. Mục lịch trùng suất → 409 `EVT_VENUE_MAINTENANCE_CONFLICT`. E2. Xóa khu đang được sơ đồ tham chiếu → 409 `EVT_ZONE_IN_USE` |
| Business Rules | BR-EVT-007, BR-EVT-024, BR-EVT-044, BR-EVT-045 |
| Permissions | PERM-EVT-014, PERM-EVT-015, PERM-EVT-033 |
| Requirements | Đặc tả v2 §2.3 (FEAT-EVT-025, 026) |
| Acceptance Criteria | AC-EVT-040, AC-EVT-041, AC-EVT-042 |

### UC-EVT-017 — Tạo nhiều suất diễn
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Bấm "Tạo nhiều suất" ở SCR-EVT-005 |
| Preconditions | Sự kiện DRAFT/APPROVED/PUBLISHED/ON_SALE; seat map version PUBLISHED |
| Postconditions | N suất SCHEDULED hoặc không suất nào |
| Main Flow | 1. Nhập 01/03–31/03, thứ 6 + thứ 7, giờ 19:30, thời lượng 150 phút → 2. Xem trước (`dryRun`): 9 suất, 0 xung đột → 3. Xác nhận → 9 suất được tạo trong một transaction |
| Alternative | A1. Xem trước có 1 xung đột → Organizer bỏ ngày đó rồi tạo |
| Exception | E1. Xung đột khi tạo thật (lịch đổi giữa xem trước và tạo) → 409 `EVT_BULK_SCHEDULE_CONFLICT`, không suất nào được tạo. E2. Tổng > 100 suất → 422 |
| Business Rules | BR-EVT-006, BR-EVT-007, BR-EVT-026, BR-EVT-045, BR-EVT-046 |
| Permissions | PERM-EVT-016 |
| Requirements | FR-EVT-005; đặc tả v2 §2.4 |
| Acceptance Criteria | AC-EVT-043 |

### UC-EVT-018 — Xử lý khách hàng bị ảnh hưởng khi đổi/hủy suất
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Customer (chủ vé hiện tại), MOD-12 RCV, MOD-08 PAY, MOD-14 |
| Trigger | Suất POSTPONED, dời lịch hoặc CANCELLED (luồng [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md)) |
| Preconditions | Suất có đơn PAID |
| Postconditions | `performances.change_options` lưu lựa chọn; thông báo gửi; phản hồi của khách xử lý ở MOD-12/MOD-08 |
| Main Flow | 1. Organizer mở SCR-EVT-022: 1.240 đơn, 2.310 vé, 85 vé đã chuyển nhượng, dự kiến hoàn 3,1 tỷ ₫ → 2. Chọn lựa chọn KEEP + REFUND + EXCHANGE sang suất 22/03, hạn phản hồi 7 ngày → 3. Lưu → `catalog.performance.postponed` cập nhật lựa chọn → 4. MOD-14 gửi thông báo cho chủ vé hiện tại → 5. Khách chọn; tiến độ phản hồi hiển thị trên SCR-EVT-022 |
| Alternative | A1. Suất bị hủy: chỉ REFUND (100%) |
| Exception | E1. Suất đổi sang đã SALES_CLOSED → 422 `EVT_CHANGE_OPTION_INVALID`. E2. Hạn phản hồi > hạn hoàn tiền → 422 |
| Business Rules | BR-EVT-012, BR-EVT-016, BR-EVT-047 |
| Permissions | PERM-EVT-008, PERM-EVT-025 |
| Requirements | Đặc tả v2 §2.4 (FEAT-EVT-027) |
| Acceptance Criteria | AC-EVT-044 |

### UC-EVT-019 — Cấu hình loại vé, quyền vé, giới hạn mua và giá theo suất
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Mở SCR-EVT-006 / SCR-EVT-007 |
| Preconditions | Sự kiện cho phép sửa theo BR-EVT-004 |
| Postconditions | `ticket_tiers` (kind, quyền), `tier_quotas.list_price_vnd`, chính sách bán (giới hạn/người) phiên bản mới |
| Main Flow | 1. Tạo hạng `EARLY_BIRD` 1.200.000 ₫, `quantityLimit=500`, hạn 31/01, dự phòng `STANDARD` 1.500.000 ₫ → 2. Tạo hạng `GROUP` (nhóm 4) và `MEMBER` (Gold, Platinum) → 3. Đặt quyền: chuyển nhượng đến 2 giờ trước suất, không bán lại, hoàn theo chính sách → 4. Giá suất thứ 7 của hạng VIP 2.500.000 ₫ (mặc định 2.200.000 ₫) → 5. Giới hạn 4 vé/người/suất |
| Alternative | A1. Hạng `FREE` cho hội thảo: giá 0, tối đa 2 vé/người |
| Exception | E1. Early Bird thiếu hạng dự phòng → 422 `EVT_TIER_KIND_INVALID`. E2. Giới hạn ngoài 1..20 → 422 `EVT_POLICY_OUT_OF_BOUNDS` |
| Business Rules | BR-EVT-009, BR-EVT-027, BR-EVT-048, BR-EVT-050, BR-EVT-051, BR-EVT-061 |
| Permissions | PERM-EVT-020, PERM-EVT-022 |
| Requirements | FR-EVT-006, FR-EVT-008; đặc tả v2 §2.4, §2.5 (FEAT-EVT-028, 030) |
| Acceptance Criteria | AC-EVT-045, AC-EVT-046, AC-EVT-048, AC-EVT-049, AC-EVT-063 |

### UC-EVT-020 — Phát hành vé mời
| Mục | Nội dung |
|---|---|
| Actors | Organizer, MOD-04 BKG, MOD-09 TKT, MOD-14 |
| Trigger | Mở SCR-EVT-023 |
| Preconditions | Hạng `INVITATION` tồn tại; suất SCHEDULED/ON_SALE/SALES_PAUSED |
| Postconditions | Ghế kho mời `RESERVED`; lời mời `ISSUED` sau khi TKT phát hành vé |
| Main Flow | 1. Chọn 40 ghế khu VIP làm kho mời → BKG `reserveSeats` (AVAILABLE → RESERVED) → 2. Nhập 25 khách mời (CSV) → 3. Phát hành với `Idempotency-Key` → 25 lời mời PENDING_ISSUE, outbox `catalog.invitation.requested` → 4. BKG tạo đơn 0 đồng, ghế RESERVED → SOLD; TKT phát hành vé (`ticket.ticket.issued`) → lời mời ISSUED → 5. MOD-14 gửi email kèm link nhận vé |
| Alternative | A1. Khách mời chưa có tài khoản → link nhận vé hạn 7 ngày. A2. Thu hồi lời mời trước giờ diễn → vé bị thu hồi, ghế trả về kho mời |
| Exception | E1. Ghế vừa bị khách khác giữ → 409 `EVT_INVITATION_SEAT_UNAVAILABLE` (+ danh sách ghế). E2. Vượt kho → 422. E3. Gửi lại cùng key → trả kết quả cũ |
| Business Rules | BR-EVT-048, BR-EVT-049, INV-001 |
| Permissions | PERM-EVT-034 |
| Requirements | Đặc tả v2 §2.5 (FEAT-EVT-029) |
| Acceptance Criteria | AC-EVT-047 |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant EVT as EVT service
    participant BKG as MOD-04 BKG
    participant TKT as MOD-09 TKT
    ORG->>EVT: PUT /performances/{id}/invitation-pool {seatIds}
    EVT->>BKG: reserveSeats(seatIds, reason INVITATION)
    BKG-->>EVT: 40 RESERVED
    ORG->>EVT: POST /performances/{id}/invitations (Idempotency-Key)
    EVT->>EVT: TX: 25 lời mời PENDING_ISSUE + outbox catalog.invitation.requested
    EVT-->>ORG: 202 batchId
    EVT-)BKG: catalog.invitation.requested
    BKG->>BKG: Đơn 0 đồng, ghế RESERVED sang SOLD
    BKG-)TKT: booking.order.paid
    TKT-)EVT: ticket.ticket.issued (invitationId)
    EVT->>EVT: Lời mời ISSUED
```

### UC-EVT-021 — Cấu hình đợt mở bán theo loại và quota
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Scheduler, MOD-04 BKG |
| Trigger | Mở SCR-EVT-008 |
| Preconditions | Suất SCHEDULED/ON_SALE; hạng vé đã phân bổ |
| Postconditions | `sales_phases` với `phase_type`, `tier_quotas`, `rollover_policy`; khi đợt kết thúc: phần còn lại chuyển sang đợt kế tiếp |
| Main Flow | 1. Tạo đợt `PRESALE` 10:00–22:00 15/01 (người theo dõi BTC), quota VIP 300, CAT1 1.000 → 2. Tạo đợt `PUBLIC` từ 10:00 16/01, `ROLL_TO_NEXT` → 3. Scheduler mở đợt PRESALE (`catalog.sales_phase.opened`) → 4. 22:00 đợt kết thúc: bán 260 VIP, 1.000 CAT1 → 40 VIP chuyển sang đợt PUBLIC trong cùng transaction (`catalog.sales_phase.closed`) |
| Alternative | A1. Đóng đợt sớm (API-EVT-078) → chuyển phần còn lại ngay. A2. Đợt `INVITE_CODE` với mã đối tác |
| Exception | E1. Σ quota > sức chứa bán của hạng → 422 `EVT_PHASE_QUOTA_INVALID`. E2. Đóng đợt không ACTIVE → 409 |
| Business Rules | BR-EVT-013, BR-EVT-052, BR-EVT-053 |
| Permissions | PERM-EVT-024 |
| Requirements | FR-EVT-010; đặc tả v2 §2.6 (FEAT-EVT-031) |
| Acceptance Criteria | AC-EVT-050, AC-EVT-051 |

### UC-EVT-022 — Tạm dừng bán toàn sự kiện
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator |
| Trigger | Sự cố ảnh hưởng toàn sự kiện (sai giá, thông tin nghệ sĩ thay đổi) |
| Preconditions | Sự kiện ON_SALE |
| Postconditions | Sự kiện SALES_PAUSED; các suất ON_SALE → SALES_PAUSED (`pause_reason=EVENT_PAUSE`) |
| Main Flow | 1. Organizer bấm "Tạm dừng toàn bộ" ở SCR-EVT-008, nhập lý do → 2. 3 suất ON_SALE → SALES_PAUSED trong một transaction → 3. Waiting room ngừng cho vào (MOD-05) → 4. Sửa xong, bấm "Tiếp tục" → 3 suất ON_SALE, sự kiện ON_SALE |
| Alternative | A1. Operator tạm dừng toàn sự kiện với `emergency=true` |
| Exception | E1. Khi tiếp tục, 1 suất đang bị Operator tạm dừng khẩn cấp riêng → suất đó giữ nguyên, trả trong `skippedPerformanceIds` |
| Business Rules | BR-EVT-023, BR-EVT-031, BR-EVT-054 |
| Permissions | PERM-EVT-018, PERM-EVT-019 |
| Requirements | FR-EVT-010 |
| Acceptance Criteria | AC-EVT-052 |

### UC-EVT-023 — Tạo và kích hoạt chương trình khuyến mãi
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Accountant (phê duyệt), MOD-01 (engine phê duyệt), MOD-07 PRC |
| Trigger | Mở SCR-EVT-024 → "Tạo chương trình" (luồng [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md)) |
| Preconditions | Sự kiện thuộc tổ chức, chưa CANCELLED/ARCHIVED; < 15 chương trình chưa kết thúc |
| Postconditions | `promotions` SCHEDULED/ACTIVE (hoặc PENDING_APPROVAL); `vouchers` phát hành; `catalog.promotion.activated` khi ACTIVE |
| Main Flow | 1. Tạo "Sinh viên giảm 15%" `PERCENT 15`, tối đa 300.000 ₫/đơn, hạng CAT2, 01/02–28/02 → 2. Giới hạn 1 lượt/người, 2.000 lượt, ngân sách 200.000.000 ₫, không cộng dồn → 3. Phát 2.000 mã `UNIQUE` (Idempotency-Key) → 4. Gửi kích hoạt: ngân sách ≥ ngưỡng → PENDING_APPROVAL, approval request `PROMOTION_BUDGET` → 5. Accountant duyệt trong hộp duyệt MOD-01 (SCR-EVT-026 để xem chi tiết) → `identity.approval.approved` → SCHEDULED → 6. 01/02 00:00 → ACTIVE, `catalog.promotion.activated` → PRC nạp cấu hình |
| Alternative | A1. Ngân sách dưới ngưỡng → SCHEDULED ngay. A2. Accountant từ chối → DRAFT kèm lý do. A3. Tạm ngưng/tiếp tục/kết thúc sớm |
| Exception | E1. Chương trình thứ 16 → 422 `EVT_PROMOTION_LIMIT_EXCEEDED`. E2. Mã trùng → 409. E3. Sửa ưu đãi sau lượt dùng đầu → 409 `EVT_PROMOTION_LOCKED`. E4. Người tạo tự duyệt → engine từ chối |
| Business Rules | BR-EVT-035, BR-EVT-055, BR-EVT-056, BR-EVT-057, BR-EVT-059 |
| Permissions | PERM-EVT-035, PERM-EVT-036 |
| Requirements | Đặc tả v2 §2.7 (FEAT-EVT-032..034) |
| Acceptance Criteria | AC-EVT-053, AC-EVT-054, AC-EVT-055, AC-EVT-057 |

### UC-EVT-024 — Theo dõi hiệu quả khuyến mãi
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Accountant, Analyst, Operator, Admin |
| Trigger | Mở tab Thống kê của SCR-EVT-025 hoặc SCR-EVT-024 |
| Preconditions | Quyền PERM-EVT-037 theo scope |
| Postconditions | Không đổi dữ liệu |
| Main Flow | 1. Xem lượt dùng, số đơn, tổng giảm, doanh thu sau giảm, % ngân sách đã dùng, `asOf` → 2. Nhóm theo ngày/hạng/mã → 3. So sánh các chương trình của sự kiện |
| Alternative | A1. Xuất CSV qua khung báo cáo MOD-11 |
| Exception | E1. Projection trễ > 60 giây → `stale=true`, cảnh báo |
| Business Rules | BR-EVT-058 |
| Permissions | PERM-EVT-037 |
| Requirements | Đặc tả v2 §2.7 (FEAT-EVT-035) |
| Acceptance Criteria | AC-EVT-056 |
