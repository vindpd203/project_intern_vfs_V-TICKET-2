# Use Cases — MOD-07 Dynamic Pricing Engine (PRC)

## 1. Danh sách

| UC | Tên | Actor chính | Features | Phase |
|---|---|---|---|---|
| UC-PRC-001 | Tạo và công bố bảng giá | Organizer | FEAT-PRC-001, 005 | Phase 4 (lát cắt Phase 2) |
| UC-PRC-002 | Cấu hình quy tắc giá động (thay bởi UC-PRC-014 cho strategy động; giữ cho rule tĩnh) | Organizer | FEAT-PRC-002, 003, 004 | Phase 4 |
| UC-PRC-003 | Duyệt bảng giá (qua engine phê duyệt MOD-01) | Accountant | FEAT-PRC-005 | Phase 4 |
| UC-PRC-004 | Báo giá và khóa giá khi giữ ghế | Customer, System (BKG) | FEAT-PRC-006 | Phase 4 (lát cắt Phase 2) |
| UC-PRC-005 | Xem lịch sử giá | Customer, Organizer, Analyst | FEAT-PRC-007 | Phase 4 |
| UC-PRC-006 | Tạo khuyến mãi — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management | Organizer | FEAT-PRC-008…013 | — |
| UC-PRC-007 | Duyệt khuyến mãi — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management | Accountant | FEAT-PRC-008…012 | — |
| UC-PRC-008 | Áp ưu đãi khi tạo đơn | Customer, System (BKG) | FEAT-PRC-008…014 | Phase 4 |
| UC-PRC-009 | Commit/release redemption theo vòng đời đơn | System | FEAT-PRC-008 | Phase 4 |
| UC-PRC-010 | Đóng băng giá động khẩn cấp | Operator, Organizer | FEAT-PRC-002, 003, 004 | Phase 4 |
| UC-PRC-011 | Đình chỉ khuyến mãi — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management | Admin, Operator, Organizer | FEAT-PRC-008…012 | — |
| UC-PRC-012 | Tính lại giá động định kỳ | System | FEAT-PRC-002…005, 007, 017…019 | Phase 4 |
| UC-PRC-013 | Cấu hình giá chi tiết (khu/hàng/ghế, đợt mở bán, biến thể, sao chép giữa suất) | Organizer | FEAT-PRC-001, 009, 011, 012, 015, 016 | Phase 4 (lát cắt Phase 2: giá theo khu) |
| UC-PRC-014 | Soạn và gửi duyệt chính sách định giá động | Organizer | FEAT-PRC-002…004, 017…019, 026 | Phase 4 |
| UC-PRC-015 | Xử lý kết quả phê duyệt bảng giá/chính sách | System (MOD-01 → PRC), Accountant | FEAT-PRC-005, 026 | Phase 4 |
| UC-PRC-016 | Xem chi tiết giá và phí trước thanh toán | Customer | FEAT-PRC-021 | Phase 4 (lát cắt Phase 2) |
| UC-PRC-017 | Chụp ảnh giá khi tạo đơn và bảo vệ giá đơn | System (BKG), Customer, Accountant | FEAT-PRC-020 | Phase 4 (lát cắt Phase 2) |
| UC-PRC-018 | Phân tích chính sách giá và chuyển đổi theo giá | Analyst, Organizer | FEAT-PRC-022, 025 | Phase 4 |
| UC-PRC-019 | Dự báo doanh thu và mô phỏng thay đổi giá | Organizer, Analyst, Accountant | FEAT-PRC-023, 024 | Phase 4 |

```mermaid
flowchart LR
    ORG["Organizer"] --> U1["UC-PRC-001 Bảng giá"]
    ORG --> U13["UC-PRC-013 Giá chi tiết"]
    ORG --> U14["UC-PRC-014 Chính sách động"]
    AC["Accountant"] --> U3["UC-PRC-003 Duyệt bảng giá"]
    AC --> U15["UC-PRC-015 Kết quả phê duyệt"]
    CU["Customer"] --> U4["UC-PRC-004 Báo giá, khóa giá"]
    CU --> U5["UC-PRC-005 Lịch sử giá"]
    CU --> U8["UC-PRC-008 Áp ưu đãi"]
    CU --> U16["UC-PRC-016 Chi tiết phí"]
    AN["Analyst"] --> U18["UC-PRC-018 Phân tích chính sách"]
    AN --> U19["UC-PRC-019 Dự báo, mô phỏng"]
    OP["Operator"] --> U10["UC-PRC-010 Đóng băng"]
    SYS["System"] --> U9["UC-PRC-009 Commit/release"]
    SYS --> U12["UC-PRC-012 Tính lại giá"]
    SYS --> U17["UC-PRC-017 Ảnh chụp giá"]
```

## 2. Chi tiết

### UC-PRC-001 — Tạo và công bố bảng giá
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Thiết lập bán vé cho performance |
| Preconditions | Performance + tiers tồn tại; PERM-PRC-002 |
| Main flow | 1. Nhập base/floor/ceiling/mode cho từng tier (API-PRC-001). 2. Sửa (API-PRC-003). 3. Publish (API-PRC-004). 4. STATIC và trần/sàn không đổi → PUBLISHED, ghi `price_history` |
| Alternative | A1. DYNAMIC lần đầu hoặc đổi trần/sàn → PENDING_APPROVAL → UC-PRC-003 |
| Exception | E1. `PRC_PRICE_OUT_OF_BOUNDS`. E2. `PRC_RATE_LIMITED` khi publish lại quá sớm lúc đang bán. E3. `PRC_VERSION_CONFLICT` |
| Postconditions | Phiên bản cũ SUPERSEDED; `pricing.price.changed` nếu giá đổi |
| BR | BR-PRC-002, BR-PRC-003, BR-PRC-012, BR-PRC-013, BR-PRC-027, BR-PRC-030 |
| Permissions | PERM-PRC-002, PERM-PRC-003, PERM-PRC-004 |
| Requirements | FR-PRC-001, FR-PRC-005 |
| AC | AC-PRC-001, AC-PRC-002, AC-PRC-008 |

### UC-PRC-002 — Cấu hình quy tắc giá động
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Bật định giá động cho tier |
| Preconditions | Phiên bản DRAFT có `pricing_mode = DYNAMIC` |
| Main flow | 1. Thêm rule tĩnh (ZONE/ROW/SEAT/SALES_PHASE/MEMBER/GROUP/EARLY_BIRD) cho phiên bản DRAFT (API-PRC-006) — chi tiết ở UC-PRC-013. 2. Nhân tố động (tốc độ bán, thời gian tới sự kiện, lấp đầy, ghế còn lại) cấu hình trong chính sách định giá (UC-PRC-014); rule `TIME`/`INVENTORY`/`DEMAND` trong `price_rules`: Deprecated (ADR-014) → `pricing_policies`. 3. Publish → duyệt |
| Alternative | A1. Mô phỏng nhanh (UC-PRC-019) hoặc mô phỏng đầy đủ qua MOD-19 (WF27) |
| Exception | E1. `PRC_RULE_OVERLAP`. E2. `PRC_RULE_INVALID` (bậc không đơn điệu, alpha vượt trần) |
| Postconditions | Rule gắn phiên bản |
| BR | BR-PRC-003, BR-PRC-009, BR-PRC-010, BR-PRC-011, BR-PRC-012 |
| Permissions | PERM-PRC-006 |
| Requirements | FR-PRC-002, FR-PRC-003, FR-PRC-004 |
| AC | AC-PRC-003, AC-PRC-005, AC-PRC-006, AC-PRC-007 |

### UC-PRC-003 — Duyệt bảng giá
| Mục | Nội dung |
|---|---|
| Actors | Accountant |
| Trigger | Phiên bản vào PENDING_APPROVAL; engine phê duyệt MOD-01 tạo request và gửi thông báo qua Notification Center MOD-14 |
| Preconditions | Accountant thuộc tổ chức; không phải người gửi |
| Main flow | 1. Accountant mở hộp duyệt của MOD-01; panel chi tiết SCR-PRC-006 hiển thị diff so với bản trước và dải giá có thể (min/max theo rule). 2. Duyệt trên MOD-01 → `identity.approval.approved` → PRC chuyển PUBLISHED (UC-PRC-015) |
| Alternative | A1. Từ chối + lý do trên MOD-01 → `identity.approval.rejected` → DRAFT |
| Exception | E1. Tự duyệt → engine MOD-01 chặn. E2. Phiên bản đã bị thay → PRC bỏ qua kết quả, ghi log |
| Postconditions | Audit qua `AuditService`; Organizer nhận thông báo (MOD-14) |
| BR | BR-PRC-013, BR-PRC-030, BR-PRC-034 |
| Permissions | PERM-PRC-005 |
| Requirements | FR-PRC-005 |
| AC | AC-PRC-009, AC-PRC-032 |

### UC-PRC-004 — Báo giá và khóa giá khi giữ ghế
| Mục | Nội dung |
|---|---|
| Actors | Customer; System (BKG) |
| Trigger | Khách chọn ghế và bấm "Giữ ghế" |
| Preconditions | Bảng giá PUBLISHED; khách đã thấy giá kèm `priceVersion` |
| Main flow | 1. (Tùy chọn) báo giá API-PRC-010. 2. BKG tạo hold, gọi `lockPrices` (API-PRC-023) cùng transaction. 3. PRC so `expectedPriceVersion`; khớp → INSERT locks. 4. Hold thành công |
| Alternative | A1. Giá đổi → `PRC_PRICE_CHANGED` + giá mới → khách xác nhận lại → lặp bước 2 |
| Exception | E1. Không có bảng giá → hold bị từ chối. E2. Lỗi DB → BKG rollback toàn bộ |
| Postconditions | Lock ACTIVE cho mọi item; khi hold kết thúc lock CONSUMED/RELEASED |
| BR | BR-PRC-001, BR-PRC-005, BR-PRC-006, BR-PRC-007 |
| Permissions | PERM-PRC-010 |
| Requirements | FR-PRC-006 |
| AC | AC-PRC-010, AC-PRC-011, AC-PRC-012, AC-PRC-030 |

### UC-PRC-005 — Xem lịch sử giá
| Mục | Nội dung |
|---|---|
| Actors | Customer, Guest, Organizer, Accountant, Analyst |
| Trigger | Mở SCR-PRC-008 hoặc SCR-PRC-003 |
| Preconditions | — |
| Main flow | 1. API-PRC-009. 2. Trả bản công khai hoặc nội bộ theo permission. 3. Hiển thị biểu đồ bậc thang |
| Alternative | A1. Xuất CSV (nội bộ) |
| Exception | E1. Khoảng thời gian quá dài → 422 |
| Postconditions | — |
| BR | BR-PRC-004, BR-PRC-007 |
| Permissions | PERM-PRC-008, PERM-PRC-009 |
| Requirements | FR-PRC-007 |
| AC | AC-PRC-013, AC-PRC-014 |

### UC-PRC-006 — Tạo khuyến mãi
| Mục | Nội dung |
|---|---|

> **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Giữ để truy vết; không triển khai ở PRC.

| Actors | Organizer |
| Trigger | Lên kế hoạch marketing |
| Preconditions | Event thuộc tổ chức |
| Main flow | 1. Chọn loại (VOUCHER/GROUP/FLASH_SALE/EARLY_BIRD/MEMBER). 2. Nhập lợi ích, phạm vi tier, thời gian, giới hạn, ngân sách, `stackable`, `exclusivityGroup` (API-PRC-013). 3. Submit (API-PRC-016): vượt ngưỡng → PENDING_APPROVAL; không → SCHEDULED. 4. VOUCHER: phát mã (API-PRC-020) |
| Alternative | A1. Sao chép khuyến mãi cũ |
| Exception | E1. `PRC_PROMOTION_INVALID` (minQuantity > 6, thời lượng flash sale sai…) |
| Postconditions | Promotion SCHEDULED/PENDING_APPROVAL |
| BR | BR-PRC-017, BR-PRC-018, BR-PRC-019, BR-PRC-021, BR-PRC-025, BR-PRC-026, BR-PRC-030 |
| Permissions | PERM-PRC-011, PERM-PRC-012, PERM-PRC-015 |
| Requirements | FR-PRC-008, FR-PRC-009, FR-PRC-010, FR-PRC-011, FR-PRC-012, FR-PRC-013 |
| AC | AC-PRC-018, AC-PRC-019, AC-PRC-020, AC-PRC-021, AC-PRC-029 |

### UC-PRC-007 — Duyệt khuyến mãi
| Mục | Nội dung |
|---|---|

> **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Giữ để truy vết; không triển khai ở PRC.

| Actors | Accountant |
| Trigger | Promotion PENDING_APPROVAL |
| Preconditions | Không phải người tạo/gửi |
| Main flow | 1. Xem lợi ích tối đa, ngân sách, chồng lấn với khuyến mãi khác. 2. Duyệt (API-PRC-017) → SCHEDULED |
| Alternative | A1. Từ chối + comment → DRAFT |
| Exception | E1. `PRC_SELF_APPROVAL_FORBIDDEN` |
| Postconditions | Audit |
| BR | BR-PRC-026, BR-PRC-030 |
| Permissions | PERM-PRC-013 |
| Requirements | FR-PRC-008 |
| AC | AC-PRC-029 |

### UC-PRC-008 — Áp ưu đãi khi tạo đơn
| Mục | Nội dung |
|---|---|
| Actors | Customer; System (BKG gọi PRC) |
| Trigger | Khách bấm "Tạo đơn/Thanh toán" (BKG, `Idempotency-Key`) |
| Preconditions | Hold ACTIVE với price locks; mã nhập (tùy chọn) |
| Main flow | 1. BKG gọi `applyOffers` (API-PRC-024) trong transaction tạo đơn. 2. PRC đọc khuyến mãi `ACTIVE` của sự kiện qua port đọc MOD-02, lọc ứng viên (thời gian, tư cách, còn lượt/ngân sách theo `pricing_usage_counters`). 3. Tìm tổ hợp tốt nhất (FEAT-PRC-014). 4. Reserve bộ đếm (UPDATE có điều kiện trên `pricing_usage_counters`), INSERT `voucher_redemptions` RESERVED. 5. Trả breakdown item-level; BKG ghi tổng đơn; `attachOrderSnapshot` ghi ảnh chụp (UC-PRC-017) |
| Alternative | A1. Mã không hợp lệ → đơn vẫn tạo không có mã đó, trả `rejected[]` lý do (khách đã xem trước qua API-PRC-010). A2. Gọi lại cùng đơn → trả kết quả cũ (BR-PRC-014) |
| Exception | E1. Tranh chấp lượt cuối → ứng viên bị loại, tính lại tổ hợp còn lại (EC-PRC-006). E2. Vượt 50 ms → greedy fallback |
| Postconditions | Tổng đơn = Σ list − Σ discount + fee ≥ 0 |
| BR | BR-PRC-014, BR-PRC-015, BR-PRC-020, BR-PRC-021, BR-PRC-022, BR-PRC-023, BR-PRC-024, BR-PRC-025, BR-PRC-029 |
| Permissions | PERM-PRC-016 |
| Requirements | FR-PRC-008, FR-PRC-013, FR-PRC-014 |
| AC | AC-PRC-015, AC-PRC-016, AC-PRC-022, AC-PRC-023, AC-PRC-024, AC-PRC-025, AC-PRC-026, AC-PRC-027 |

### UC-PRC-009 — Commit/release redemption
| Mục | Nội dung |
|---|---|
| Actors | System |
| Trigger | `booking.order.paid`, `booking.order.cancelled`, `booking.order.expired` |
| Preconditions | Redemption RESERVED |
| Main flow | 1. Consumer nhận event (idempotent theo eventId). 2. paid → COMMITTED, phát `pricing.voucher.redeemed`. 3. cancelled/expired → RELEASED, trả bộ đếm/ngân sách |
| Alternative | A1. Event trùng → không đổi gì (chuyển trạng thái có điều kiện `WHERE status='RESERVED'`) |
| Exception | E1. Event đến sai thứ tự (expired sau paid) → bỏ qua vì đã COMMITTED |
| Postconditions | Bộ đếm khớp số redemption RESERVED + COMMITTED |
| BR | BR-PRC-015, BR-PRC-016 |
| Permissions | Internal |
| Requirements | FR-PRC-008 |
| AC | AC-PRC-017 |

### UC-PRC-010 — Đóng băng giá động
| Mục | Nội dung |
|---|---|
| Actors | Operator, Organizer |
| Trigger | Sự cố (dữ liệu tín hiệu sai, tấn công bot, khiếu nại) |
| Preconditions | Performance có tier DYNAMIC |
| Main flow | 1. Nhập lý do (API-PRC-011). 2. `pricing_frozen = true` cho mọi tier của performance; ghi `price_history` lý do FREEZE (giá không đổi). 3. Job bỏ qua. 4. Gỡ (API-PRC-012) |
| Alternative | A1. Performance SALES_PAUSED → job tự bỏ qua, không cần đóng băng |
| Exception | E1. Thiếu lý do → `PRC_REASON_REQUIRED` |
| Postconditions | Audit mức cao |
| BR | BR-PRC-008, BR-PRC-030 |
| Permissions | PERM-PRC-007 |
| Requirements | FR-PRC-002 |
| AC | AC-PRC-028 |

### UC-PRC-011 — Đình chỉ khuyến mãi
| Mục | Nội dung |
|---|---|

> **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Giữ để truy vết; không triển khai ở PRC.

| Actors | Admin (vi phạm chính sách), Operator (gian lận/sự cố), Organizer |
| Trigger | Phát hiện lạm dụng hoặc lỗi cấu hình |
| Preconditions | Promotion ACTIVE |
| Main flow | 1. API-PRC-018 với lý do → SUSPENDED. 2. Ưu đãi bị loại khỏi ứng viên đơn mới. 3. Redemption RESERVED hiện có giữ đến khi đơn kết thúc. 4. Tiếp tục (API-PRC-019) |
| Alternative | A1. Organizer kết thúc sớm (ENDED) thay vì đình chỉ |
| Exception | E1. `PRC_REASON_REQUIRED`; E2. Ngoài scope → 404 |
| Postconditions | Thông báo Organizer, Accountant |
| BR | BR-PRC-016, BR-PRC-030 |
| Permissions | PERM-PRC-014 |
| Requirements | FR-PRC-008 |
| AC | AC-PRC-031 |

### UC-PRC-012 — Tính lại giá động định kỳ
| Mục | Nội dung |
|---|---|
| Actors | System (job theo `evaluation_interval_seconds` của chính sách, scheduler MOD-14) |
| Trigger | Lịch |
| Preconditions | Performance ON_SALE, bảng giá DYNAMIC, chính sách định giá ACTIVE, không đóng băng |
| Main flow | 1. Lấy tín hiệu tổng hợp theo hạng và khu. 2. Chạy pipeline A6 ([algorithms.md](algorithms.md)) cho từng điểm giá. 3. Ghi `price_adjustments` cho mọi đề xuất khác giá hiện hành (kèm `outcome`). 4. Nếu áp dụng → INSERT `price_history` + outbox `pricing.price.changed` (cùng transaction, khóa advisory theo performance) |
| Alternative | A1. Không đổi → không ghi |
| Exception | E1. Job chết giữa chừng → chạy lại idempotent (khóa advisory + kiểm tra `last_changed_at`) |
| Postconditions | WebSocket cập nhật giá trên sơ đồ ghế |
| BR | BR-PRC-002, BR-PRC-003, BR-PRC-004, BR-PRC-008, BR-PRC-009, BR-PRC-012, BR-PRC-035, BR-PRC-036, BR-PRC-037, BR-PRC-038, BR-PRC-044 |
| Permissions | Internal |
| Requirements | FR-PRC-002, FR-PRC-003, FR-PRC-004, FR-PRC-007, FR-PRC-017, FR-PRC-018, FR-PRC-019 |
| AC | AC-PRC-004, AC-PRC-013, AC-PRC-042, AC-PRC-043, AC-PRC-046, AC-PRC-047 |

### UC-PRC-013 — Cấu hình giá chi tiết
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Thiết lập giá cho suất diễn trước khi mở bán, hoặc chuẩn bị phiên bản giá mới |
| Preconditions | Phiên bản bảng giá DRAFT; suất diễn gắn phiên bản sơ đồ PUBLISHED; đợt mở bán (nếu dùng) đã tạo ở MOD-02 |
| Main flow | 1. Mở trình tô giá SCR-PRC-014, chọn khu/hàng/ghế, nhập giá hoặc chênh lệch (API-PRC-006 `ZONE`/`ROW`/`SEAT`). 2. Khai báo giá theo đợt (`SALES_PHASE`) và biến thể (`MEMBER`, `GROUP`, `EARLY_BIRD`). 3. Xem trước giá phân giải từng ghế và ghế bị kẹp trần/sàn. 4. Publish (UC-PRC-001) |
| Alternative | A1. Sao chép từ suất diễn khác (API-PRC-001 `copyFromPerformanceId`) rồi chỉnh. A2. Áp hàng loạt bằng chọn vùng trên sơ đồ |
| Exception | E1. `PRC_PRICE_POINT_INVALID` (khu/hàng/ghế không thuộc sơ đồ). E2. `PRC_SEAT_OVERRIDE_LIMIT`. E3. `PRC_SALES_PHASE_INVALID`. E4. `PRC_VARIANT_INVALID` |
| Postconditions | Rule tĩnh gắn phiên bản DRAFT |
| BR | BR-PRC-002, BR-PRC-017, BR-PRC-019, BR-PRC-031, BR-PRC-032, BR-PRC-033 |
| Permissions | PERM-PRC-002, PERM-PRC-003, PERM-PRC-006 |
| Requirements | FR-PRC-001, FR-PRC-009, FR-PRC-011, FR-PRC-012, FR-PRC-015, FR-PRC-016 |
| AC | AC-PRC-033, AC-PRC-034, AC-PRC-035, AC-PRC-036, AC-PRC-037, AC-PRC-038, AC-PRC-056 |

### UC-PRC-014 — Soạn và gửi duyệt chính sách định giá động
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Muốn bật hoặc đổi giá động cho suất diễn |
| Preconditions | Bảng giá `DYNAMIC` PUBLISHED; PERM-PRC-021 |
| Main flow | 1. Tạo chính sách DRAFT (API-PRC-026), chọn strategy và tham số, giới hạn tăng, giới hạn bước, khoảng cách tối thiểu, thời điểm hiệu lực, lý do. 2. Mô phỏng nhanh (API-PRC-034) xem đường giá. 3. Gửi duyệt (API-PRC-029) → `PENDING_APPROVAL`, PRC tạo approval request ở MOD-01 |
| Alternative | A1. Sao chép chính sách đã dùng ở suất khác. A2. Rút yêu cầu trước khi duyệt → DRAFT |
| Exception | E1. `PRC_POLICY_INVALID`. E2. `PRC_INCREASE_CAP_EXCEEDED`. E3. `PRC_INTERVAL_TOO_SHORT`. E4. Sửa khi không ở DRAFT → `PRC_POLICY_NOT_EDITABLE` |
| Postconditions | Chính sách `PENDING_APPROVAL` với `approval_request_id` |
| BR | BR-PRC-034, BR-PRC-035, BR-PRC-036, BR-PRC-037, BR-PRC-038, BR-PRC-044 |
| Permissions | PERM-PRC-021, PERM-PRC-022, PERM-PRC-029 |
| Requirements | FR-PRC-017, FR-PRC-018, FR-PRC-019, FR-PRC-026 |
| AC | AC-PRC-039, AC-PRC-042, AC-PRC-043 |

### UC-PRC-015 — Xử lý kết quả phê duyệt bảng giá/chính sách
| Mục | Nội dung |
|---|---|
| Actors | System (consumer PRC), Accountant/Admin (duyệt trên MOD-01) |
| Trigger | `identity.approval.approved` hoặc `identity.approval.rejected` với `subjectType` ∈ {`PRICE_TABLE`, `PRICING_POLICY`} |
| Preconditions | Đối tượng đang `PENDING_APPROVAL` và `approval_request_id` khớp |
| Main flow | 1. Consumer nhận event (idempotent theo `eventId`, inbox `processed_events`). 2. Kiểm tra lại người duyệt ≠ người gửi. 3. Approved: bảng giá → PUBLISHED (+ `price_history`, `pricing.price.changed` nếu giá đổi); chính sách → APPROVED, phát `pricing.policy.approved`; nếu `effectiveFrom` ≤ now và suất ON_SALE → ACTIVE (chính sách cũ SUPERSEDED). 4. Audit |
| Alternative | A1. Rejected → DRAFT kèm lý do; Organizer nhận thông báo (MOD-14) |
| Exception | E1. Đối tượng không còn PENDING_APPROVAL (đã rút/đã thay) → bỏ qua, ghi log (EC-PRC-020). E2. Suất đã kết thúc → chính sách RETIRED (EC-PRC-019) |
| Postconditions | Trạng thái đối tượng khớp quyết định của MOD-01 |
| BR | BR-PRC-013, BR-PRC-034, BR-PRC-030 |
| Permissions | Internal (quyền duyệt: PERM-PRC-005, PERM-PRC-023 do engine MOD-01 kiểm tra) |
| Requirements | FR-PRC-005, FR-PRC-026 |
| AC | AC-PRC-009, AC-PRC-040, AC-PRC-041 |

### UC-PRC-016 — Xem chi tiết giá và phí trước thanh toán
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở checkout với hold đang hiệu lực |
| Preconditions | Hold `ACTIVE` của chính khách |
| Main flow | 1. Checkout gọi API-PRC-010 với `holdId`, `codes`. 2. PRC trả list price đã khóa, ưu đãi, từng dòng phí (port MOD-08), tổng, `quoteHash`. 3. Khách xác nhận, BKG tạo đơn kèm `quoteHash` |
| Alternative | A1. Đổi mã → báo giá lại |
| Exception | E1. Phí/ưu đãi đổi trước khi tạo đơn → `PRC_QUOTE_STALE` kèm breakdown mới. E2. MOD-08 không phản hồi → 503, không cho thanh toán |
| Postconditions | Không thay đổi dữ liệu |
| BR | BR-PRC-001, BR-PRC-007, BR-PRC-041 |
| Permissions | PERM-PRC-010 |
| Requirements | FR-PRC-021 |
| AC | AC-PRC-050 |

### UC-PRC-017 — Chụp ảnh giá khi tạo đơn và bảo vệ giá đơn
| Mục | Nội dung |
|---|---|
| Actors | System (BKG gọi PRC); Customer, Accountant (xem) |
| Trigger | BKG tạo đơn từ hold |
| Preconditions | Lock `ACTIVE` cho mọi item; breakdown từ `applyOffers` |
| Main flow | 1. `attachOrderSnapshot(tx, holdId, orderId, breakdown)` (API-PRC-023) ghi `order_id`, `order_item_id` và `snapshot` vào lock; lock chuyển CONSUMED khi hold CONVERTED (thanh toán thành công). 2. BKG ghi `order_items` từ cùng breakdown. 3. Sau đó mọi thay đổi giá/chính sách/khuyến mãi không đụng tới đơn. 4. Khách xem ở SCR-PRC-018, Accountant ở SCR-PRC-017 (API-PRC-036) |
| Alternative | A1. Hoàn tiền một phần: MOD-08 đọc final_amount sau khi loại phí không được hoàn theo BR-PAY-020 từ `order_items`/ảnh chụp (BR-PRC-029) |
| Exception | E1. Cố sửa giá đơn đã xác nhận → `PRC_ORDER_PRICE_IMMUTABLE`; trigger chặn UPDATE `snapshot` |
| Postconditions | Mỗi `order_item` có đúng một ảnh chụp bất biến |
| BR | BR-PRC-029, BR-PRC-039, BR-PRC-040 |
| Permissions | Internal; xem: PERM-PRC-030 |
| Requirements | FR-PRC-020 |
| AC | AC-PRC-048, AC-PRC-049, AC-PRC-057 |

### UC-PRC-018 — Phân tích chính sách giá và chuyển đổi theo giá
| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer, Accountant |
| Trigger | Đánh giá sau một đợt bán hoặc trước khi chọn chính sách mới |
| Preconditions | Có dữ liệu bán trong scope |
| Main flow | 1. Mở SCR-PRC-015 (Organizer) hoặc SCR-PRC-016 (Operations Center). 2. So sánh chính sách (API-PRC-032). 3. Xem chuyển đổi theo dải giá (API-PRC-035). 4. Xuất báo cáo qua MOD-11 |
| Alternative | A1. Dữ liệu ít → hiển thị cờ `insufficientData`, ẩn độ co giãn |
| Exception | E1. `PRC_RANGE_TOO_LARGE`. E2. Ngoài scope → 404 |
| Postconditions | Không thay đổi dữ liệu |
| BR | BR-PRC-043 |
| Permissions | PERM-PRC-027 |
| Requirements | FR-PRC-022, FR-PRC-025 |
| AC | AC-PRC-052, AC-PRC-055, AC-PRC-057 |

### UC-PRC-019 — Dự báo doanh thu và mô phỏng thay đổi giá
| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Accountant (chỉ dự báo) |
| Trigger | Trước khi gửi duyệt chính sách hoặc khi lập kế hoạch doanh thu |
| Preconditions | Suất có bảng giá PUBLISHED |
| Main flow | 1. Mô phỏng (API-PRC-034): chọn chính sách DRAFT, nguồn tín hiệu, seed → đường giá, số lần đổi, doanh thu ước tính. 2. Dự báo (API-PRC-033): gọi MOD-11, nhận P10/P50/P90 + phiên bản mô hình |
| Alternative | A1. Kịch bản lớn → tạo mô phỏng ở MOD-19 (WF27). A2. MOD-11 chưa có mô hình → baseline EWMA |
| Exception | E1. `PRC_SIMULATION_TOO_LARGE`. E2. `PRC_FORECAST_UNAVAILABLE` |
| Postconditions | Không ghi dữ liệu giá vận hành (INV-012, BR-PRC-043) |
| BR | BR-PRC-043, BR-PRC-044, BR-PRC-045 |
| Permissions | PERM-PRC-028, PERM-PRC-029 |
| Requirements | FR-PRC-023, FR-PRC-024 |
| AC | AC-PRC-053, AC-PRC-054 |
