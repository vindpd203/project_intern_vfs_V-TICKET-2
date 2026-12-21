# Use Cases — MOD-18 REC

> Danh mục chung: [use-case-catalog.md](../../04-requirements/use-case-catalog.md). FR-REC-NNN = FEAT-REC-NNN.

```mermaid
flowchart LR
    CU["Customer"] --> U1["UC-REC-001 Thiết lập hồ sơ sở thích"]
    CU --> U2["UC-REC-002 Điều chỉnh trọng số cá nhân"]
    AN["Analyst"] --> U3["UC-REC-003 Quản lý và kích hoạt preset"]
    ORG["Organizer"] --> U3
    SA["Super Admin"] --> U3
    CU --> U4["UC-REC-004 Nhận Top-K gợi ý"]
    GU["Guest"] --> U4
    CU --> U5["UC-REC-005 Xem phân rã điểm và giải thích"]
    CU --> U6["UC-REC-006 So sánh phương án"]
    CU --> U7["UC-REC-007 Chọn phương án và giữ ghế"]
    SYS["BKG seat.status_changed"] --> U8["UC-REC-008 Cập nhật thời gian thực"]
    AN --> U9["UC-REC-009 Phân tích hiệu quả, đánh giá offline"]
    OP["Operator"] --> U10["UC-REC-010 Tắt/bật REC khẩn cấp"]
    CU --> U11["UC-REC-011 Xem lý do không có phương án"]
    CU --> U12["UC-REC-012 Điều chỉnh ưu tiên và tính lại"]
    CU --> U13["UC-REC-013 Thử kịch bản What-if"]
    GU --> U13
    AN --> U14["UC-REC-014 Tra cứu nhật ký giải thích"]
    ORG --> U14
```

## UC-REC-001 — Thiết lập hồ sơ sở thích
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở "Sở thích chỗ ngồi" (SCR-REC-004) hoặc "Lưu làm mặc định" từ panel gợi ý |
| Pre | Đã đăng nhập |
| Post | Hồ sơ `USER_PREFERENCE` lưu, `version` tăng |
| Main | 1. API-REC-001. 2. Nhập số người mặc định, ngân sách, tách hàng, preset. 3. API-REC-002. 4. Thông báo "Đã lưu". |
| Alternative | A1. Khai báo nhu cầu tiếp cận → hộp đồng ý; không đồng ý → không lưu trường này. A2. Xóa hồ sơ → API-REC-003, log ẩn danh hóa. |
| Exception | E1. 422 `REC_INVALID_PROFILE`. E2. 409 `REC_VERSION_CONFLICT` → tải lại. |
| BR | BR-REC-003, 004, 014, 024 |
| Permissions | PERM-REC-001, 002, 003 |
| Requirements | FR-REC-001 |
| AC | AC-REC-001, AC-REC-002 |

## UC-REC-002 — Điều chỉnh trọng số cá nhân
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở "Tùy chỉnh ưu tiên" trên panel (SCR-REC-001) hoặc SCR-REC-004 |
| Pre | Có preset `ACTIVE` để bắt đầu |
| Post | Trọng số chuẩn hóa áp dụng cho lần gợi ý (và lưu nếu chọn) |
| Main | 1. Chọn preset. 2. Kéo 6 thanh trượt; UI hiển thị % chuẩn hóa. 3. "Áp dụng" → API-REC-004 với `weights`. |
| Alternative | A1. "Lưu làm mặc định" → API-REC-002. |
| Exception | E1. Mọi thanh = 0 → nút Áp dụng disabled; backend 422 `REC_INVALID_WEIGHTS`. |
| BR | BR-REC-004, 021 |
| Permissions | PERM-REC-002, PERM-REC-004 |
| Requirements | FR-REC-002 |
| AC | AC-REC-003, AC-REC-004 |

## UC-REC-003 — Quản lý và kích hoạt preset trọng số
| Mục | Nội dung |
|---|---|
| Actors | Analyst (tạo), Organizer / Super Admin (duyệt) |
| Trigger | Analyst tạo preset mới sau đánh giá offline |
| Pre | PERM-REC-008 (tạo), PERM-REC-009 (duyệt) |
| Post | Preset `ACTIVE`; event `recommendation.preset.activated`; phiên mới dùng preset |
| Main | 1. API-REC-011 (`DRAFT`). 2. API-REC-013 `submit` → `PENDING_ACTIVATION`; REC tạo approval request trong engine phê duyệt của MOD-01 (người duyệt nhận thông báo qua Notification Center MOD-14). 3. Organizer/Super Admin xem so sánh offline và duyệt trong engine. 4. REC nhận `identity.approval.approved` → `ACTIVE`. |
| Alternative | A1. Từ chối kèm lý do trong engine → REC nhận `identity.approval.rejected` → `DRAFT`. A2. `retire` preset đang `ACTIVE` → `RETIRED` (không phải preset mặc định duy nhất). |
| Exception | E1. 403 `REC_PRESET_SELF_ACTIVATION`. E2. 409 `REC_VERSION_CONFLICT`. E3. Gỡ preset mặc định cuối cùng → 409 `REC_LAST_DEFAULT_PRESET`. |
| BR | BR-REC-016, 017 |
| Permissions | PERM-REC-008, PERM-REC-009 |
| Requirements | FR-REC-002 |
| AC | AC-REC-005 |

## UC-REC-004 — Nhận Top-K gợi ý
| Mục | Nội dung |
|---|---|
| Actors | Customer; Guest (preset mặc định) |
| Trigger | Vào trang chọn ghế, nhập số người, bấm "Gợi ý cho tôi" |
| Pre | Performance `ON_SALE`; REC bật; admission token nếu có phòng chờ |
| Post | Phiên `ACTIVE`, đăng ký WS, log `COMPUTED` |
| Main | 1. API-REC-004 (quantity, ràng buộc, trọng số, k). 2. Hệ thống: lọc cứng → chấm điểm (SSA) → Top-K + đa dạng. 3. Panel hiển thị K thẻ + đánh dấu trên sơ đồ. 4. Xem toàn bộ xếp hạng (API-REC-006) nếu muốn. |
| Alternative | A1. < K phương án → hiển thị số có được. A2. 0 phương án → gợi ý nới ràng buộc (tách hàng, tăng ngân sách, tier khác). A3. `degraded=true` → nhãn "Kết quả rút gọn do tải cao". |
| Exception | E1. 503 `REC_DISABLED`. E2. 403 `REC_ADMISSION_REQUIRED`. E3. 409 `REC_PERFORMANCE_NOT_ON_SALE`. E4. 429 `REC_RATE_LIMITED`. |
| BR | BR-REC-002, 003, 005, 006, 010, 011, 012, 018, 019 |
| Permissions | PERM-REC-004 |
| Requirements | FR-REC-003, FR-REC-004 |
| AC | AC-REC-006, 007, 008, 009, 010, 011, 021, 022, 024 |

## UC-REC-005 — Xem phân rã điểm và giải thích
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Bấm "Vì sao gợi ý?" trên thẻ phương án |
| Pre | Phiên `ACTIVE`, option hợp lệ |
| Post | Log `EXPLAINED` |
| Main | 1. API-REC-007. 2. Drawer: tổng điểm, thanh đóng góp 6 tiêu chí, câu giải thích từng tiêu chí bằng đại lượng thực (mét, độ, VND, số ghế lẻ), mức phù hợp ngân sách, đánh đổi, phương án đối chiếu, so với hạng 1. |
| Alternative | A1. `fragmentationSource=LOCAL` → giải thích theo Δ cục bộ do SSA trả trong cùng phiên bản kết quả. |
| Exception | E1. 409 `REC_OPTION_STALE` → đề xuất thay thế. E2. 410 `REC_RECOMMENDATION_EXPIRED`. |
| BR | BR-REC-006, 007, 008, 009, 025, 026, 027 |
| Permissions | PERM-REC-005 |
| Requirements | FR-REC-005, FR-REC-006 |
| AC | AC-REC-012, 013, 014, 015, 025, 026, 027, 028 |

## UC-REC-006 — So sánh phương án
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Tick 2–4 thẻ → "So sánh" |
| Pre | Phiên `ACTIVE` |
| Post | Log `COMPARED` |
| Main | 1. API-REC-008. 2. SCR-REC-003: bảng tiêu chí × phương án, khoảng cách (m), ưu/nhược điểm từng phương án, chênh lệch, tóm tắt, mini-map. 3. Tùy chọn đổi ưu tiên → UC-REC-012. 4. "Chọn phương án này" → UC-REC-007. |
| Alternative | A1. Option stale → hiển thị mờ "Không còn trống". |
| Exception | E1. 422 `REC_COMPARE_INVALID`. |
| BR | BR-REC-008, 020 |
| Permissions | PERM-REC-006 |
| Requirements | FR-REC-007 |
| AC | AC-REC-016, 017, 031 |

## UC-REC-007 — Chọn phương án và giữ ghế
| Mục | Nội dung |
|---|---|
| Actors | Customer; BKG |
| Trigger | "Chọn phương án này" |
| Pre | Đã đăng nhập (Guest được chuyển tới đăng nhập, phiên giữ nguyên tới hạn TTL) |
| Post | Log `SELECTED`; hold BKG `ACTIVE` (nếu thành công) |
| Main | 1. API-REC-009 (log, trả `seatIds`). 2. Client gọi API tạo hold của BKG với `Idempotency-Key`. 3. Thành công → checkout. |
| Alternative | A1. BKG trả `BKG_SEAT_UNAVAILABLE` → client gọi API-REC-005, REC đã/đang loại option và đưa phương án kế tiếp; thông báo "Ghế vừa có người giữ, đây là lựa chọn tương tự". |
| Exception | E1. Option stale tại REC → 409 `REC_OPTION_STALE` trước khi gọi BKG. |
| BR | BR-REC-001, 009 |
| Permissions | PERM-REC-004 (+ quyền giữ ghế của BKG) |
| Requirements | FR-REC-004, FR-REC-008 |
| AC | AC-REC-020 |

## UC-REC-008 — Cập nhật đề xuất theo thời gian thực
| Mục | Nội dung |
|---|---|
| Actors | System (BKG → REC → Realtime) |
| Trigger | `seat.status_changed` cho performance có phiên `ACTIVE` |
| Pre | Phiên đăng ký WS |
| Post | `resultVersion` tăng; `recommendation.updated` gửi tới phiên bị ảnh hưởng |
| Main | WF-REC-004. |
| Alternative | A1. Không phiên nào bị ảnh hưởng → không đẩy. A2. Dự trữ cạn → tính lại toàn bộ cho phiên. |
| Exception | E1. WS ngắt → client đồng bộ qua API-REC-005 `sinceVersion`. |
| BR | BR-REC-013 |
| Permissions | — (hệ thống; chỉ đẩy tới chủ phiên) |
| Requirements | FR-REC-008 |
| AC | AC-REC-018, 019 |

## UC-REC-009 — Phân tích hiệu quả và đánh giá offline
| Mục | Nội dung |
|---|---|
| Actors | Analyst; Organizer (xem tổng hợp); Operator (chẩn đoán) |
| Trigger | Mở SCR-REC-006 |
| Pre | Log trong retention, nhóm ≥ 50 phiên; đánh giá offline cần MOD-13 LAB (Phase 5) |
| Post | Job đánh giá offline (LAB run) nếu tạo |
| Main | 1. API-REC-014 tổng hợp. 2. Chọn preset ứng viên → API-REC-015 replay log. 3. API-REC-016 xem: tỷ lệ phương án được chọn nằm trong Top-K mới, thay đổi orphan/adjacency trung bình. |
| Alternative | A1. Dữ liệu < 50 phiên → ẩn chi tiết. |
| Exception | E1. 422 khoảng thời gian > 90 ngày. |
| BR | BR-REC-015 |
| Permissions | PERM-REC-010, PERM-REC-011 |
| Requirements | FR-REC-005 |
| AC | AC-REC-023 |

## UC-REC-010 — Tắt/bật REC khẩn cấp
| Mục | Nội dung |
|---|---|
| Actors | Operator, Super Admin; Organizer (trước khi mở bán) |
| Trigger | Cảnh báo latency/CPU cao khi mở bán |
| Pre | PERM-REC-012 |
| Post | `recommendation_settings.enabled = false`, audit; phiên đang mở `CLOSED` |
| Main | 1. SCR-REC-007 → "Tắt gợi ý" + lý do. 2. API-REC-017. 3. Khách thấy thông báo chuyển sang chọn thủ công. |
| Alternative | A1. Chế độ `DEGRADED_ONLY` (chỉ greedy, không đa dạng/không cập nhật realtime) thay vì tắt hẳn. |
| Exception | E1. Organizer khi `ON_SALE` → 403. E2. Thiếu lý do → 422. |
| BR | BR-REC-019 |
| Permissions | PERM-REC-012 |
| Requirements | FR-REC-004 |
| AC | AC-REC-021 |

## UC-REC-011 — Xem lý do không có phương án
| Mục | Nội dung |
|---|---|
| Actors | Customer, Guest |
| Trigger | API-REC-004 trả `options: []` |
| Pre | Như UC-REC-004 |
| Post | Log `COMPUTED` với `reason_codes` |
| Main | 1. REC chạy phễu ràng buộc cứng (BR-REC-028). 2. Panel hiển thị lý do chính bằng câu tiếng Việt kèm số liệu tồn kho (ví dụ "Còn tối đa 3 ghế liền nhau ở hạng VIP"). 3. Hiển thị nút nới ràng buộc (`relaxHints`) và kịch bản What-if gợi ý. 4. Khách bấm một nút → UC-REC-004 với ràng buộc mới hoặc UC-REC-013. |
| Alternative | A1. Vướng tiếp cận → chỉ gợi ý `OTHER_TIER`, `REDUCE_QUANTITY`, liên hệ hỗ trợ (MOD-09). A2. `NO_AVAILABLE_SEATS` → "thử lại sau ít phút". |
| Exception | E1. Vượt ngân sách thời gian → lý do một phần, `degraded=true`. |
| BR | BR-REC-005, 008, 028 |
| Permissions | PERM-REC-004 |
| Requirements | FR-REC-009 |
| AC | AC-REC-029, AC-REC-030 |

## UC-REC-012 — Điều chỉnh ưu tiên và tính lại
| Mục | Nội dung |
|---|---|
| Actors | Customer; Guest (chỉ đổi preset) |
| Trigger | Bấm "Tính lại" sau khi chỉnh thanh trượt/preset trên SCR-REC-001 hoặc SCR-REC-003 |
| Pre | Phiên `ACTIVE`/`DEGRADED` của chính người gọi |
| Post | `resultVersion + 1`, log `RESCORED` |
| Main | 1. API-REC-019 với `weights`/`presetId`, `pinnedOptionIds`, `resultVersion`. 2. REC chấm lại trên cùng tồn kho (BR-REC-029). 3. UI cập nhật danh sách/bảng so sánh, đánh dấu phương án lên/xuống hạng. |
| Alternative | A1. Phương án ghim stale → hiển thị mờ, không tự xóa khỏi bảng. A2. "Lưu làm mặc định" → UC-REC-001. |
| Exception | E1. 422 `REC_INVALID_WEIGHTS` (Guest gửi trọng số hoặc mọi trọng số = 0). E2. 409 `REC_VERSION_CONFLICT`. E3. 410 `REC_RECOMMENDATION_EXPIRED`. |
| BR | BR-REC-004, 017, 018, 029 |
| Permissions | PERM-REC-004 |
| Requirements | FR-REC-010, FR-REC-002 |
| AC | AC-REC-032, AC-REC-033 |

## UC-REC-013 — Thử kịch bản What-if
| Mục | Nội dung |
|---|---|
| Actors | Customer, Guest |
| Trigger | Mở "Thử tình huống khác" (SCR-REC-008) hoặc bấm gợi ý What-if trên trạng thái Empty |
| Pre | Phiên `ACTIVE`/`DEGRADED` của chính người gọi; REC ở chế độ `ENABLED` |
| Post | Log `WHATIF`; phương án cùng suất diễn được thêm vào phiên với `origin = WHAT_IF` |
| Main | 1. Chọn kịch bản: tăng ngân sách / ngồi xa hơn / tách hai nhóm / suất diễn khác. 2. API-REC-020. 3. Hiển thị kết quả so với phương án hạng 1 (chênh điểm, chênh giá, khoảng cách). 4. "Xem phương án này" → highlight trên sơ đồ, có thể chọn (UC-REC-007) — hoặc "Đi tới suất diễn" → trang chọn ghế của suất đó (qua phòng chờ nếu bật). |
| Alternative | A1. Không có kết quả tốt hơn → câu giải thích rõ (EC-REC-018). A2. Suất khác không tính kịp → `NOT_EVALUATED` (EC-REC-019). A3. Tách nhóm chỉ khả thi khác section → chỉ hiện khi khách tắt `sameSectionOnly` (EC-REC-021). |
| Exception | E1. 422 `REC_WHATIF_INVALID`. E2. 503 `REC_DISABLED` (chế độ `DEGRADED_ONLY`/`DISABLED`). E3. 429 `REC_RATE_LIMITED`. |
| BR | BR-REC-002, 008, 009, 018, 030, 031, 032 |
| Permissions | PERM-REC-013 |
| Requirements | FR-REC-011 |
| AC | AC-REC-034, AC-REC-035, AC-REC-036, AC-REC-037 |

## UC-REC-014 — Tra cứu nhật ký giải thích
| Mục | Nội dung |
|---|---|
| Actors | Analyst; Organizer (sự kiện của tổ chức) |
| Trigger | Mở SCR-REC-009 |
| Pre | PERM-REC-014; bộ lọc bao ≥ 50 phiên; trong retention 90 ngày |
| Post | Audit truy vấn qua `AuditService` |
| Main | 1. Chọn sự kiện/suất diễn, khoảng thời gian, loại bản ghi (`EXPLAINED`, `COMPARED`, `RESCORED`, `WHATIF`, `COMPUTED` rỗng). 2. API-REC-021. 3. Xem danh sách bản ghi bút danh hóa và phân bố `reason_codes`. |
| Alternative | A1. < 50 phiên → `suppressed: true`, không trả bản ghi. |
| Exception | E1. Organizer lọc sự kiện ngoài tổ chức → 404 `REC_NOT_FOUND`. E2. Khoảng thời gian > 90 ngày → 422. |
| BR | BR-REC-015, 023, 033 |
| Permissions | PERM-REC-014 |
| Requirements | FR-REC-005 |
| AC | AC-REC-038 |
