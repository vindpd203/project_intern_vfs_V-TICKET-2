# Use Cases — MOD-11 AI & Machine Learning (AIM)

## 1. Danh mục

| UC | Tên | Actor chính | FEAT |
|---|---|---|---|
| UC-AIM-001 | Xây dựng dataset (thu thập + làm sạch) | Analyst, System | FEAT-AIM-001, 002 |
| UC-AIM-002 | Tạo feature dataset | Analyst | FEAT-AIM-003 |
| UC-AIM-003 | Huấn luyện mô hình | Analyst, Pipeline | FEAT-AIM-004 |
| UC-AIM-004 | Đánh giá mô hình | Analyst | FEAT-AIM-012 |
| UC-AIM-005 | Đề xuất và phê duyệt promotion | Analyst, Admin | FEAT-AIM-013 |
| UC-AIM-006 | Rollback / kill switch | Admin, Operator, Super Admin | FEAT-AIM-013 |
| UC-AIM-007 | Xem dự báo nhu cầu, doanh thu, bán hết | Organizer, Accountant | FEAT-AIM-005, 006, 007 |
| UC-AIM-008 | Xử lý cảnh báo bất thường / rủi ro | Operator | FEAT-AIM-008, 020, 021 |
| UC-AIM-009 | Nhận gợi ý sự kiện | Customer, Guest | FEAT-AIM-009 |
| UC-AIM-010 | Phân tích phân nhóm khách | Analyst, Organizer | FEAT-AIM-010 |
| UC-AIM-011 | Theo dõi dự báo bỏ hàng đợi | Operator, Organizer | FEAT-AIM-011 |
| UC-AIM-012 | Batch inference | System, Pipeline | FEAT-AIM-005..011, 014, 016, 019 |
| UC-AIM-013 | Xem dự báo lưu lượng truy cập và tỷ lệ lấp đầy | Operator, Organizer | FEAT-AIM-014, 019 |
| UC-AIM-014 | Nhận gợi ý sự kiện tương tự và khu vực ngồi | Customer, Guest | FEAT-AIM-009, 015, 016 |
| UC-AIM-015 | Phân tích khuyến mãi và hiệu quả giá | Organizer, Analyst | FEAT-AIM-017, 018 |
| UC-AIM-016 | Giám sát sai số mô hình và chuyển chế độ fallback | Analyst, Admin, Super Admin | FEAT-AIM-022, 023 |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer, Accountant, Operator, Analyst | FEAT-AIM-024 |
| UC-AIM-018 | Xuất báo cáo | Organizer, Accountant, Operator, Analyst | FEAT-AIM-025 |
| UC-AIM-019 | Xem dashboard phân tích | Organizer, Accountant, Operator, Analyst | FEAT-AIM-026 |

```mermaid
flowchart LR
    AN["Analyst"] --> U1["UC-AIM-001 Dataset"]
    AN --> U2["UC-AIM-002 Feature"]
    AN --> U3["UC-AIM-003 Huấn luyện"]
    AN --> U4["UC-AIM-004 Đánh giá"]
    AN --> U5["UC-AIM-005 Promotion"]
    AD["Admin"] --> U5
    AD --> U6["UC-AIM-006 Rollback"]
    OP["Operator"] --> U6
    SA["Super Admin"] --> U6
    OR["Organizer"] --> U7["UC-AIM-007 Dự báo"]
    ACC["Accountant"] --> U7
    OP --> U8["UC-AIM-008 Bất thường"]
    CU["Customer"] --> U9["UC-AIM-009 Gợi ý"]
    GU["Guest"] --> U9
    AN --> U10["UC-AIM-010 Phân nhóm"]
    OR --> U10
    OP --> U11["UC-AIM-011 Bỏ hàng đợi"]
    SYS["System"] --> U12["UC-AIM-012 Batch inference"]
    OP --> U13["UC-AIM-013 Lưu lượng, lấp đầy"]
    OR --> U13
    CU --> U14["UC-AIM-014 Sự kiện tương tự, khu vực"]
    GU --> U14
    OR --> U15["UC-AIM-015 Khuyến mãi, giá"]
    AN --> U16["UC-AIM-016 Giám sát sai số"]
    SA --> U16
    OR --> U17["UC-AIM-017 Báo cáo định kỳ"]
    ACC --> U17
    OR --> U18["UC-AIM-018 Xuất báo cáo"]
    ACC --> U18
    OR --> U19["UC-AIM-019 Dashboard"]
    ACC --> U19
    OP --> U19
```

---

## UC-AIM-001 — Xây dựng dataset

| Mục | Nội dung |
|---|---|
| Actors | Analyst; System (job hằng ngày); Pipeline |
| Trigger | Analyst yêu cầu; lịch hằng ngày; `simulation.run.completed` có cờ export |
| Preconditions | PERM-AIM-001; cửa sổ hợp lệ |
| Postconditions | Dataset `RAW` rồi `CLEANED` ở `READY`, có nhãn nguồn và báo cáo chất lượng |
| Main flow | 1. Chọn nguồn, cửa sổ, loại event. 2. Hệ thống tạo `BUILDING` + job. 3. Pipeline trích xuất qua view bút danh. 4. Ghi file, checksum → `READY`. 5. Analyst yêu cầu làm sạch → dataset `CLEANED` |
| Alternative | A1 Nguồn mô phỏng: chọn `simRunIds`, nhãn `SYNTHETIC` |
| Exception | E1 Rỗng → `FAILED`. E2 Run chưa xong → 409. E3 Mất lease → claim lại |
| BR | BR-AIM-002, 003, 005, 006, 020, 028 |
| Permissions | PERM-AIM-001, 002, 017 |
| Requirements | FR-AIM-001, FR-AIM-002 |
| AC | AC-AIM-001, 002, 003, 027 |

## UC-AIM-002 — Tạo feature dataset

| Mục | Nội dung |
|---|---|
| Actors | Analyst; Pipeline |
| Trigger | Analyst chọn spec và dataset `CLEANED` |
| Preconditions | Spec trong registry |
| Postconditions | Dataset `FEATURES` `READY`, `leakageCheck=PASSED` |
| Main flow | 1. Xem spec (API-AIM-005). 2. Gửi yêu cầu. 3. Pipeline tính as-of. 4. Kiểm leakage. 5. `READY` |
| Alternative | Không |
| Exception | Spec sai → 422; leakage → `FAILED` |
| BR | BR-AIM-009, 014 |
| Permissions | PERM-AIM-003 |
| Requirements | FR-AIM-003 |
| AC | AC-AIM-004 |

## UC-AIM-003 — Huấn luyện mô hình

| Mục | Nội dung |
|---|---|
| Actors | Analyst; Pipeline |
| Trigger | Analyst gửi yêu cầu huấn luyện |
| Preconditions | Dataset `FEATURES` đủ dòng; họ mô hình bật |
| Postconditions | Version `TRAINED` có lineage đầy đủ |
| Main flow | 1. Chọn họ, thuật toán, hyperparams, seed. 2. `QUEUED`. 3. Pipeline claim → `TRAINING`. 4. Train, lưu artifact + SHA-256. 5. Báo kết quả → `TRAINED` |
| Alternative | A1 Hủy khi `QUEUED` |
| Exception | Thiếu dữ liệu → 422; timeout → `FAILED`; worker chết → claim lại |
| BR | BR-AIM-014, 021, 022, 024, 030 |
| Permissions | PERM-AIM-004 |
| Requirements | FR-AIM-004 |
| AC | AC-AIM-005, AC-AIM-006 |

## UC-AIM-004 — Đánh giá mô hình

| Mục | Nội dung |
|---|---|
| Actors | Analyst; Pipeline |
| Trigger | Analyst yêu cầu đánh giá version `TRAINED` |
| Preconditions | Dataset đánh giá sau thời kỳ huấn luyện |
| Postconditions | Version `EVALUATED` + báo cáo so baseline, tách REAL/SYNTHETIC |
| Main flow | 1. Chọn dataset đánh giá, số fold. 2. Pipeline kiểm checksum, chạy baseline + mô hình. 3. Báo cáo metric chính, guardrail. 4. Analyst xem SCR-AIM-005 |
| Alternative | A1 Không có dữ liệu thật → báo cáo ghi rõ |
| Exception | Chồng thời gian → 422; checksum sai → `FAILED` |
| BR | BR-AIM-009, 010, 021 |
| Permissions | PERM-AIM-005 |
| Requirements | FR-AIM-012 |
| AC | AC-AIM-019, 020 |

## UC-AIM-005 — Đề xuất và phê duyệt promotion

| Mục | Nội dung |
|---|---|
| Actors | Analyst (đề xuất); Admin (duyệt) |
| Trigger | Analyst đề xuất version `EVALUATED` |
| Preconditions | Vượt baseline; BR-AIM-007 thỏa |
| Postconditions | Version `PRODUCTION`, cũ `ARCHIVED`, `ml.model.promoted` |
| Main flow | 1. Analyst gửi justification. 2. `PENDING_APPROVAL`; AIM tạo approval request ở engine phê duyệt MOD-01 (`subject_type=ML_MODEL_VERSION`), lưu `approval_request_id`; engine thông báo Admin. 3. Admin mở hộp duyệt chung (Admin Portal), xem model card (link SCR-AIM-005: dữ liệu, metric, hạn chế, tỷ lệ mô phỏng). 4. Engine phát `identity.approval.approved` → AIM kiểm SoD, transaction hoán đổi PRODUCTION + outbox. 5. Consumer nạp version mới |
| Alternative | A1 Reject (`identity.approval.rejected`) → `REJECTED` với lý do lưu ở engine, Analyst có thể huấn luyện lại |
| Exception | SoD → 403; không vượt baseline → 422; duyệt đồng thời → 409 |
| BR | BR-AIM-007, 010, 011, 012, 027 |
| Permissions | PERM-AIM-006, PERM-AIM-007 |
| Requirements | FR-AIM-013 |
| AC | AC-AIM-021, AC-AIM-022, AC-AIM-052 |

```mermaid
sequenceDiagram
    actor A as Analyst
    actor D as Admin
    participant M as AIM Registry
    participant O as Outbox
    participant C as Consumers
    A->>M: request promotion (versionId, justification)
    M->>M: check EVALUATED, baseline, synthetic ratio
    participant E as MOD-01 approval engine
    M->>E: create approval request (ML_MODEL_VERSION)
    E-->>D: approval inbox notification
    D->>E: approve (policy excludes trainer, requester)
    E-->>M: identity.approval.approved
    M->>M: re-check SoD (DB CHECK)
    M->>M: old PRODUCTION to ARCHIVED, new to PRODUCTION
    M->>O: ml.model.promoted
    O-->>C: reload model version
```

## UC-AIM-006 — Rollback / kill switch

| Mục | Nội dung |
|---|---|
| Actors | Admin, Operator (rollback khẩn cấp), Super Admin (kill switch) |
| Trigger | Dự báo sai rõ rệt, cảnh báo giám sát, sự cố |
| Preconditions | Version đích từng `PRODUCTION` |
| Postconditions | Version đích `PRODUCTION`; hoặc họ mô hình tắt |
| Main flow | 1. Chọn version đích, nhập lý do. 2. Transaction đổi PRODUCTION. 3. `ml.model.promoted` (`reason=ROLLBACK`). 4. Audit |
| Alternative | A1 Kill switch: Super Admin tắt họ → serving trả `MODEL_DISABLED` |
| Exception | Đích không hợp lệ → 409 |
| BR | BR-AIM-013, 024, 027 |
| Permissions | PERM-AIM-008, PERM-AIM-015 |
| Requirements | FR-AIM-013 |
| AC | AC-AIM-023, AC-AIM-024 |

## UC-AIM-007 — Xem dự báo nhu cầu, doanh thu, bán hết

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Accountant (doanh thu); Operator (bán hết) |
| Trigger | Mở dashboard dự báo của sự kiện |
| Preconditions | Sự kiện thuộc tổ chức; có dự báo còn hạn |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. Chọn suất diễn. 2. Hệ thống trả quantile nhu cầu theo hạng/ngày, doanh thu, xác suất/thời điểm bán hết + version + cờ chất lượng. 3. Organizer tự quyết định hành động ở module khác (ví dụ mở thêm suất tại MOD-02) |
| Alternative | A1 Cold start → hiển thị baseline + nhãn "Dữ liệu chưa đủ" |
| Exception | Không có mô hình/tắt → thông điệp tương ứng |
| BR | BR-AIM-001, 007, 008, 015, 016, 028 |
| Permissions | PERM-AIM-009 |
| Requirements | FR-AIM-005, FR-AIM-006, FR-AIM-007 |
| AC | AC-AIM-007, 008, 009, 010, 026, 028 |

## UC-AIM-008 — Xử lý cảnh báo bất thường

| Mục | Nội dung |
|---|---|
| Actors | Operator; Admin |
| Trigger | WebSocket `ml.anomaly_detected`; thông báo của Notification Center MOD-14 |
| Preconditions | Cảnh báo `anomaly_alerts` `OPEN` (loại `ABNORMAL_PURCHASE`, `REPEATED_HOLD`, `ABNORMAL_TRANSACTION`, `ABNORMAL_TRANSFER`, `SYSTEM_WIDE`) |
| Postconditions | `RESOLVED` (kết quả `CONFIRMED`/`NO_ACTION`) hoặc `DISMISSED`, có ghi chú và audit |
| Main flow | 1. Operator xem loại, mức độ, điểm/quy tắc, bằng chứng (danh sách event). 2. Xác nhận (`ACKNOWLEDGED`) và tự nhận hoặc phân công (API-AIM-032). 3. Nếu cần hành động: hạn chế truy cập tại MOD-16, khóa tài khoản tại MOD-01, tạm ngừng giao dịch tại MOD-08, mở hồ sơ hỗ trợ tại MOD-09 — theo quy trình của module đó. 4. Resolve với kết quả + `actionRefs` (API-AIM-031) |
| Alternative | A1 Dismiss là báo động giả → nhãn `FALSE_POSITIVE` dùng cho đánh giá mô hình. A2 Cảnh báo `HIGH`/`CRITICAL` quá SLA → leo thang tới Admin trực |
| Exception | Analyst cố thao tác → 403; cảnh báo đã đóng → 409 |
| BR | BR-AIM-019, 027, 041, 042, 043 |
| Permissions | PERM-AIM-011, PERM-AIM-020, PERM-AIM-021 |
| Requirements | FR-AIM-008, FR-AIM-020, FR-AIM-021 |
| AC | AC-AIM-011, AC-AIM-012, AC-AIM-034, AC-AIM-041..044 |

## UC-AIM-009 — Nhận gợi ý sự kiện

| Mục | Nội dung |
|---|---|
| Actors | Customer; Guest |
| Trigger | Mở trang `/events` |
| Preconditions | — |
| Postconditions | Không đổi dữ liệu vận hành |
| Main flow | 1. Hệ thống kiểm consent. 2. Có consent → gợi ý cá nhân hóa; không → phổ biến. 3. Lọc sự kiện hợp lệ. 4. Hiển thị lý do ngắn ("Vì bạn đã xem nhạc kịch") |
| Alternative | A1 Khách rút consent tại trang cài đặt (MOD-01) → lần sau không cá nhân hóa |
| Exception | Mô hình tắt → phổ biến |
| BR | BR-AIM-007, 015, 017, 018 |
| Permissions | PERM-AIM-012, PERM-AIM-013 |
| Requirements | FR-AIM-009 |
| AC | AC-AIM-013, 014, 015 |

## UC-AIM-010 — Phân tích phân nhóm khách

| Mục | Nội dung |
|---|---|
| Actors | Analyst; Organizer |
| Trigger | Mở báo cáo segment |
| Preconditions | Có version `PRODUCTION` họ segmentation |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. Chọn phạm vi (tổ chức/nền tảng), mốc thời gian. 2. Hệ thống trả bảng nhóm tổng hợp, đã gộp nhóm nhỏ. 3. Xuất CSV tổng hợp |
| Alternative | Không |
| Exception | Ngoài scope → 404 |
| BR | BR-AIM-002, 004, 025, 028 |
| Permissions | PERM-AIM-014 |
| Requirements | FR-AIM-010 |
| AC | AC-AIM-016, 017 |

## UC-AIM-011 — Theo dõi dự báo bỏ hàng đợi

| Mục | Nội dung |
|---|---|
| Actors | Operator; Organizer |
| Trigger | Mở panel phòng chờ trong Operations Center |
| Preconditions | Phòng chờ mở |
| Postconditions | Không đổi hàng đợi |
| Main flow | 1. Hệ thống trả số đang chờ, số dự kiến bỏ trong 10 phút (khoảng), ETA hiệu chỉnh. 2. Operator tự quyết định điều chỉnh tốc độ admit tại MOD-05 |
| Alternative | A1 Phòng quá lớn → kết quả lấy mẫu, cờ `SAMPLED` |
| Exception | Không có mô hình → thông điệp |
| BR | BR-AIM-001, 026 |
| Permissions | PERM-AIM-009, PERM-AIM-010 |
| Requirements | FR-AIM-011 |
| AC | AC-AIM-018 |

## UC-AIM-012 — Batch inference

| Mục | Nội dung |
|---|---|
| Actors | System (OPS scheduler); Pipeline |
| Trigger | Lịch: nhu cầu/doanh thu/bán hết mỗi giờ; anomaly 5 phút; gợi ý & segment hằng ngày/tuần; `ml.model.promoted` |
| Preconditions | Version `PRODUCTION`, họ bật |
| Postconditions | `predictions` mới, cũ hết hạn |
| Main flow | 1. Job claim. 2. Nạp artifact (kiểm SHA-256). 3. Tính feature as-of now. 4. Dự báo. 5. Ingest theo lô ≤ 10.000 dòng, idempotent |
| Alternative | A1 Cold start → baseline + cờ |
| Exception | Checksum sai → không chạy, cảnh báo; ingest lỗi giữa chừng → retry lô |
| BR | BR-AIM-008, 014, 015, 021, 029 |
| Permissions | PERM-AIM-017 |
| Requirements | FR-AIM-005..011 |
| AC | AC-AIM-025, 029 |

## UC-AIM-013 — Xem dự báo lưu lượng truy cập và tỷ lệ lấp đầy

| Mục | Nội dung |
|---|---|
| Actors | Operator; Organizer |
| Trigger | Operator chuẩn bị các đợt mở bán sắp tới; Organizer mở dashboard dự báo sự kiện |
| Preconditions | Suất diễn có lịch mở bán; PERM-AIM-009/010 |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. Operator mở SCR-AIM-016, xem danh sách đợt mở bán 7 ngày tới với đỉnh lượt đến/phút, tổng lượt giờ đầu (P10–P90). 2. Organizer mở SCR-AIM-007, xem thẻ "Lưu lượng" và "Lấp đầy & có mặt" theo khu. 3. Người dùng tự quyết định: Operator chỉnh tốc độ admit tại MOD-05, Organizer phối hợp nhân sự cổng với MOD-09 |
| Alternative | A1 Chưa đủ dữ liệu → hiển thị ước tính theo quy tắc có nhãn (FEAT-AIM-023) |
| Exception | Suất bị hoãn/hủy → dự báo hết hạn, hiển thị "Chưa có dự báo mới" |
| BR | BR-AIM-001, 031, 039, 045, 052 |
| Permissions | PERM-AIM-009, PERM-AIM-010 |
| Requirements | FR-AIM-014, FR-AIM-019 |
| AC | AC-AIM-035, AC-AIM-040 |

## UC-AIM-014 — Nhận gợi ý sự kiện tương tự và khu vực ngồi

| Mục | Nội dung |
|---|---|
| Actors | Customer; Guest; MOD-18 REC (consumer tín hiệu) |
| Trigger | Mở trang chi tiết sự kiện; mở trang chọn ghế và nhập số vé |
| Preconditions | Sự kiện còn mua được; suất `ON_SALE` |
| Postconditions | Không tạo hold, không đổi dữ liệu vận hành |
| Main flow | 1. Trang chi tiết gọi API-AIM-026 → khối "Sự kiện tương tự". 2. Trang chọn ghế gọi API-AIM-027 với `quantity`. 3. Có consent → điểm khu dùng tín hiệu sở thích (FEAT-AIM-016). 4. Khách bấm khu → sơ đồ phóng tới khu. 5. Nếu khách yêu cầu "Gợi ý ghế cụ thể" → MOD-18 gọi API-AIM-028 lấy prior sở thích và tự đề xuất, giải thích (WF09) |
| Alternative | A1 Guest/không consent → xếp hạng không cá nhân hóa. A2 Chưa đủ lịch sử → tín hiệu `null`, MOD-18 dùng mặc định |
| Exception | Không khu nào đủ ghế → `NO_ZONE_AVAILABLE`; tồn kho không khả dụng → ẩn khối |
| BR | BR-AIM-017, 018, 033, 034, 035, 036 |
| Permissions | PERM-AIM-013, PERM-AIM-018 |
| Requirements | FR-AIM-009, FR-AIM-015, FR-AIM-016 |
| AC | AC-AIM-033, AC-AIM-036, AC-AIM-037 |

```mermaid
sequenceDiagram
    actor C as Customer
    participant UI as Customer Portal
    participant AIM as AIM API
    participant BKG as MOD-04 inventory (read)
    participant REC as MOD-18 REC
    C->>UI: mở trang chọn ghế, chọn 4 vé
    UI->>AIM: GET zone-recommendations (quantity=4)
    AIM->>BKG: snapshot ghế AVAILABLE theo khu
    AIM-->>UI: top 3 khu + reasonCode (không hold)
    C->>UI: yêu cầu gợi ý ghế cụ thể
    UI->>REC: yêu cầu đề xuất ghế
    REC->>AIM: getSeatPreferenceSignal(userId)
    AIM-->>REC: trọng số + confidence hoặc null
    REC-->>UI: ghế đề xuất + giải thích
```

## UC-AIM-015 — Phân tích khuyến mãi và hiệu quả giá

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Analyst |
| Trigger | Chuẩn bị chương trình khuyến mãi (MOD-02) hoặc đề xuất đổi chính sách giá (MOD-07) |
| Preconditions | Sự kiện thuộc scope; PERM-AIM-019 (what-if), PERM-AIM-009 (xem hiệu quả giá) |
| Postconditions | Dự báo `PROMOTION_IMPACT` được lưu; không đổi promotion, voucher, giá |
| Main flow | 1. Mở SCR-AIM-019. 2. Tab "Giá": xem sell-through, độ co giãn, tác động từng lần đổi giá. 3. Tab "Khuyến mãi": chọn chương trình đã có hoặc nhập nháp (≤ 15), chạy what-if. 4. Xem kết quả và giả định. 5. Người dùng tự sang MOD-02 để kích hoạt chương trình hoặc MOD-07 để đề xuất chính sách giá (qua phê duyệt) |
| Alternative | A1 Thiếu dữ liệu → độ co giãn `null`, what-if dùng tham số mặc định có nhãn |
| Exception | > 15 chương trình → 422; cấu hình sai → 422; ngoài scope → 404 |
| BR | BR-AIM-001, 037, 038, 045 |
| Permissions | PERM-AIM-009, PERM-AIM-019 |
| Requirements | FR-AIM-017, FR-AIM-018 |
| AC | AC-AIM-038, AC-AIM-039 |

## UC-AIM-016 — Giám sát sai số mô hình và chuyển chế độ fallback

| Mục | Nội dung |
|---|---|
| Actors | Analyst; Admin (rollback); Super Admin (chế độ phục vụ) |
| Trigger | Thông báo `DEGRADED`; rà soát định kỳ |
| Preconditions | Có dự báo đã có giá trị thực tế |
| Postconditions | Có thể: rollback version (UC-AIM-006), đặt `FALLBACK_ONLY`, hoặc giữ nguyên |
| Main flow | 1. Analyst mở SCR-AIM-018: metric sống vs baseline, PSI, số quan sát. 2. Xem chi tiết dự báo vs thực tế (API-AIM-024). 3. Đề xuất hành động. 4. Admin rollback hoặc Super Admin đặt `FALLBACK_ONLY` (API-AIM-023) có lý do + audit. 5. Serving trả kết quả theo BR-AIM-045 trong ≤ 60 s |
| Alternative | A1 `UNKNOWN` (ít quan sát) → chờ thêm dữ liệu |
| Exception | Đổi policy đồng thời → `If-Match` sai → 412 |
| BR | BR-AIM-013, 024, 044, 045 |
| Permissions | PERM-AIM-016, PERM-AIM-008, PERM-AIM-015 |
| Requirements | FR-AIM-022, FR-AIM-023 |
| AC | AC-AIM-045, AC-AIM-046 |

## UC-AIM-017 — Tạo và lập lịch báo cáo định kỳ

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Accountant; Operator; Analyst; Admin; System (scheduler) |
| Trigger | Người dùng cần báo cáo ngày/tuần/tháng |
| Preconditions | PERM-AIM-023; mẫu cho phép role |
| Postconditions | `report_definitions` `ACTIVE`; các run theo lịch |
| Main flow | 1. Mở SCR-AIM-017, chọn mẫu. 2. Đặt tham số (tổ chức/sự kiện/suất), lịch, người nhận, định dạng. 3. Xem trước (chạy ngay kỳ gần nhất). 4. Lưu (API-AIM-036). 5. Scheduler chạy theo lịch, phát `report.run.completed`, MOD-14 gửi thông báo. 6. Người nhận mở kết quả/tải file |
| Alternative | A1 Tạm dừng/tiếp tục/lưu trữ. A2 Chạy lại kỳ cũ → run mới, run cũ `is_superseded` |
| Exception | Tham số sai → 422 `AIM_REPORT_PARAMS_INVALID`; vượt 20 lịch → 422 `AIM_SCHEDULE_LIMIT_EXCEEDED`; mất scope → định nghĩa `PAUSED` |
| BR | BR-AIM-046, 047, 048, 050 |
| Permissions | PERM-AIM-022, PERM-AIM-023 |
| Requirements | FR-AIM-024 |
| AC | AC-AIM-047, AC-AIM-048 |

## UC-AIM-018 — Xuất báo cáo

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Accountant; Operator; Analyst; Admin |
| Trigger | Bấm "Xuất" trên run hoặc dashboard |
| Preconditions | Run `SUCCEEDED`; PERM-AIM-024 |
| Postconditions | `report_exports` `READY`; audit khi tải |
| Main flow | 1. Chọn định dạng. 2. API-AIM-040 → `QUEUED` → `READY`. 3. Nhận thông báo/WebSocket. 4. Tải (API-AIM-041) — kiểm quyền lại, ghi audit, URL ký 15 phút |
| Alternative | A1 Lịch có `formats` → xuất tự động |
| Exception | Vượt giới hạn → 422; hết hạn → 410; mất quyền → 404 |
| BR | BR-AIM-046, 049 |
| Permissions | PERM-AIM-024 |
| Requirements | FR-AIM-025 |
| AC | AC-AIM-049 |

## UC-AIM-019 — Xem dashboard phân tích

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Accountant; Operator; Analyst; Admin |
| Trigger | Mở `/organizer/reports`, `/organizer/reports/events/{eventId}`, `/finance/reports`, `/ops/analytics` |
| Preconditions | PERM-AIM-025; scope |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. Chọn khoảng thời gian, nhóm theo. 2. Hệ thống trả KPI, chuỗi thời gian, phân rã từ read model kèm `dataAsOf`. 3. Người dùng xuất (UC-AIM-018) hoặc lưu thành báo cáo định kỳ (UC-AIM-017). 4. Sau sự kiện, Organizer nhận tổng kết `POST_EVENT_SUMMARY` (WF30) |
| Alternative | A1 Analyst: chỉ tổng hợp, nhóm nhỏ gộp |
| Exception | Projection trễ → banner; ngoài scope → 404 |
| BR | BR-AIM-004, 028, 046, 050, 051 |
| Permissions | PERM-AIM-025 |
| Requirements | FR-AIM-026 |
| AC | AC-AIM-050, AC-AIM-051 |
