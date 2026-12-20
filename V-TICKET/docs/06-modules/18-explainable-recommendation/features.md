# Features — MOD-18 REC

> FEAT-REC-NNN ↔ FR-REC-NNN (cùng số) trong [functional-requirements.md](../../04-requirements/functional-requirements.md). Implementation Status mọi feature: **⬜ Not Started (Planned)**.
> Ưu tiên: toàn module thuộc **Phase 3 — Tối ưu chỗ ngồi** ([docs/README.md §4](../../README.md#4-danh-mục-module-và-mã)); nhãn P1/P2 của bản trước được thay bằng phase. Phần cần MOD-13 LAB (đánh giá offline) chỉ chạy được từ Phase 5.
> Thuật ngữ: *phương án (option)* = tập k ghế cho một nhóm; *tiêu chí* c_i ∈ [0,1] (1 = tốt nhất) do hàm chấm điểm của MOD-06 SSA tính; *điểm* S = Σ w_i·c_i với Σ w_i = 1.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M18. Explainable Seat Recommendation** (Role: Customer, Analyst, Organizer). Quyết định đồng bộ: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả v2 | FEAT | Độ phủ |
|---|---|---|---|
| 18.1 | Giải thích lý do chọn ghế | FEAT-REC-006 | Đã có |
| 18.1 | Hiển thị điểm đánh giá tổng thể | FEAT-REC-005 | Đã có |
| 18.1 | Hiển thị điểm theo từng tiêu chí | FEAT-REC-005 | Đã có |
| 18.1 | Giải thích mức độ phù hợp ngân sách | FEAT-REC-006 (+ `budgetTotalVnd` ở FEAT-REC-001, FEAT-REC-003) | Mở rộng |
| 18.1 | Giải thích chất lượng góc nhìn | FEAT-REC-006 | Mở rộng |
| 18.1 | Giải thích khoảng cách tới sân khấu | FEAT-REC-006 | Mở rộng |
| 18.1 | Giải thích mức độ liền kề | FEAT-REC-006 | Mở rộng |
| 18.1 | Giải thích ảnh hưởng tới phân mảnh | FEAT-REC-006 (số ghế lẻ phát sinh từ hàm đếm ghế lẻ của MOD-17 qua MOD-06) | Mở rộng |
| 18.1 | Giải thích vì sao không tìm được ghế phù hợp | FEAT-REC-009 | Mới |
| 18.2 | So sánh nhiều phương án | FEAT-REC-007 | Đã có |
| 18.2 | So sánh giá | FEAT-REC-007 | Đã có |
| 18.2 | So sánh vị trí | FEAT-REC-007 | Đã có |
| 18.2 | So sánh khoảng cách | FEAT-REC-007 (khoảng cách thực tính bằng mét) | Mở rộng |
| 18.2 | So sánh mức độ phù hợp | FEAT-REC-007 | Đã có |
| 18.2 | Hiển thị ưu và nhược điểm | FEAT-REC-007 | Mở rộng |
| 18.2 | Cho phép điều chỉnh mức độ ưu tiên | FEAT-REC-002, FEAT-REC-010 | Mở rộng |
| 18.2 | Tính toán lại kết quả | FEAT-REC-010 | Mới |
| 18.3 | Nếu tăng ngân sách thêm 500.000đ thì có ghế tốt hơn không? | FEAT-REC-011 (kịch bản `INCREASE_BUDGET`) | Mới |
| 18.3 | Nếu chấp nhận ngồi xa hơn thì tiết kiệm bao nhiêu? | FEAT-REC-011 (kịch bản `ACCEPT_FARTHER`) | Mới |
| 18.3 | Nếu chấp nhận tách thành hai nhóm thì còn phương án nào? | FEAT-REC-011 (kịch bản `SPLIT_TWO_GROUPS`) | Mới |
| 18.3 | Nếu chuyển sang suất diễn khác thì có vị trí tốt hơn không? | FEAT-REC-011 (kịch bản `OTHER_PERFORMANCE`) | Mới |
| 18.3 | Giao diện kết quả minh họa (B12–B15, 94/100, …) | FEAT-REC-006, SCR-REC-002 (ví dụ minh họa, số liệu không phải đo đạc) | Mở rộng |

Tổng: 22 dòng — Đã có 7 · Mở rộng 9 · Mới 6 · Thuộc module khác 0.
Role của đặc tả: Customer dùng FEAT-REC-001…011; Analyst và Organizer dùng phần phân tích/nhật ký giải thích của FEAT-REC-005 (mở rộng v2: API-REC-021, SCR-REC-009) và preset của FEAT-REC-002.

## Tổng quan

| FEAT | Tên | Actor | Priority | API | Màn hình |
|---|---|---|---|---|---|
| FEAT-REC-001 | Thiết lập sở thích | Customer | Phase 3 | API-REC-001, 002, 003 | SCR-REC-004 |
| FEAT-REC-002 | Thiết lập trọng số | Customer, Analyst, Organizer, Super Admin | Phase 3 | API-REC-002, 004, 010–013, 019 | SCR-REC-004, SCR-REC-005 |
| FEAT-REC-003 | Xếp hạng ghế | Customer, Guest | Phase 3 | API-REC-004, 006 | SCR-REC-001 |
| FEAT-REC-004 | Top-K Recommendation | Customer, Guest, Operator (kill switch) | Phase 3 | API-REC-004, 005, 009, 017 | SCR-REC-001, SCR-REC-007 |
| FEAT-REC-005 | Phân tích điểm số | Customer, Analyst, Organizer | Phase 3 (đánh giá offline: Phase 5) | API-REC-004, 007, 014, 015, 016, 021 | SCR-REC-002, SCR-REC-006, SCR-REC-009 |
| FEAT-REC-006 | Giải thích kết quả | Customer | Phase 3 | API-REC-004, 007, 018 | SCR-REC-001, SCR-REC-002, SCR-REC-004 |
| FEAT-REC-007 | So sánh phương án | Customer | Phase 3 | API-REC-008 | SCR-REC-003 |
| FEAT-REC-008 | Tính toán lại theo thời gian thực | System, Customer | Phase 3 | API-REC-005 + WS | SCR-REC-001 |
| FEAT-REC-009 | Giải thích khi không tìm được ghế phù hợp | Customer, Guest | Phase 3 | API-REC-004 | SCR-REC-001 |
| FEAT-REC-010 | Điều chỉnh ưu tiên và tính lại kết quả | Customer, Guest (chỉ đổi preset) | Phase 3 | API-REC-019 | SCR-REC-001, SCR-REC-003 |
| FEAT-REC-011 | Phân tích What-if | Customer, Guest | Phase 3 | API-REC-020 | SCR-REC-008 |

---

## FEAT-REC-001 — Thiết lập sở thích

| Mục | Nội dung |
|---|---|
| Mô tả | Khách lưu hồ sơ sở thích dùng lại cho mọi sự kiện: số người mặc định, ngân sách tối đa/vé, ưu tiên gần sân khấu hay góc nhìn chính diện, cho phép tách 2 hàng, nhu cầu tiếp cận (chỉ lưu khi đồng ý), preset trọng số yêu thích |
| Mục đích | Không phải nhập lại ràng buộc mỗi lần mua; ràng buộc cứng (tiếp cận, ngân sách) được tôn trọng |
| Actor | Customer |
| Điều kiện trước | Đã đăng nhập (Guest không lưu được hồ sơ) |
| Điều kiện sau | `recommendation_profiles` loại `USER_PREFERENCE` của user được tạo/cập nhật (`version + 1`) hoặc xóa |
| Input | `defaultQuantity` (1–6), `budgetMaxPerSeatVnd?`, `budgetTotalVnd?` (tổng ngân sách cho cả nhóm — bổ sung v2, dùng cho giải thích "thấp hơn ngân sách"), `allowSplitRows`, `accessibilityNeeds?` + `accessibilityConsent`, `preferredPresetId?`, `weights?` |
| Output | Hồ sơ hiện hành + `version` |
| Business Rules | BR-REC-003, 004, 005, 014, 024 |
| Main Flow | 1. Mở SCR-REC-004. 2. API-REC-001 tải hồ sơ (404 → form mặc định). 3. Sửa, lưu API-REC-002. |
| Alternative Flow | A1. Khai báo nhu cầu tiếp cận → bắt buộc tick đồng ý lưu dữ liệu nhạy cảm; không đồng ý → chỉ dùng cho phiên hiện tại, không lưu. A2. Xóa hồ sơ (API-REC-003) → log cũ được ẩn danh hóa (BR-REC-014). |
| Exception Flow | E1. 422 `REC_INVALID_PROFILE`. E2. 409 `REC_VERSION_CONFLICT` khi lưu song song trên 2 thiết bị. |
| Validation | [validations.md](validations.md) §1 |
| Permissions | PERM-REC-001, 002, 003 |
| Màn hình | SCR-REC-004 |
| API | API-REC-001, 002, 003 |
| Dependencies | ACC (danh tính, sự kiện xóa tài khoản) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-001, AC-REC-002, AC-REC-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-002 — Thiết lập trọng số

| Mục | Nội dung |
|---|---|
| Mô tả | 6 trọng số w = (distance, viewingAngle, adjacency, price, fragmentation, accessibility). Customer chọn preset (ví dụ "Gia đình", "Tiết kiệm", "Góc nhìn đẹp") rồi tinh chỉnh bằng thanh trượt; Analyst tạo preset `DRAFT`; Organizer (cấp tổ chức) hoặc Super Admin (cấp nền tảng) kích hoạt |
| Mục đích | Cá nhân hóa xếp hạng mà vẫn dùng một hàm điểm chung; Analyst tinh chỉnh mặc định có kiểm soát |
| Actor | Customer; Analyst; Organizer; Super Admin |
| Điều kiện trước | Preset nguồn `ACTIVE` (với Customer); Analyst có PERM-REC-008 |
| Điều kiện sau | Trọng số lưu trong hồ sơ hoặc gửi kèm request; preset có `version`, `status` |
| Input | `weights` (6 số ≥ 0) hoặc `presetId`; với preset: `name`, `description`, `scope` |
| Output | Trọng số đã chuẩn hóa Σ = 1, làm tròn 3 chữ số thập phân (phần dư cộng vào trọng số lớn nhất) |
| Business Rules | BR-REC-004, 016, 017, 021 |
| Main Flow | Customer: chọn preset → kéo thanh trượt → UI hiển thị tỷ lệ % đã chuẩn hóa → lưu hoặc áp dụng cho lần gợi ý. Analyst: tạo preset (API-REC-011) → gửi kích hoạt (API-REC-013 `submit`, preset chuyển `PENDING_ACTIVATION`, REC tạo approval request `subject_type = RECOMMENDATION_PRESET` trong **engine phê duyệt của MOD-01**) → Organizer/Super Admin duyệt trong engine → REC nhận `identity.approval.approved` và chuyển preset `ACTIVE`. Customer cũng có thể đổi trọng số ngay trong phiên đang xem/so sánh (FEAT-REC-010). |
| Alternative Flow | A1. Organizer từ chối trong engine → REC nhận `identity.approval.rejected`, preset về `DRAFT` kèm lý do. A2. Đặt một preset làm mặc định của tổ chức (`isDefault`). |
| Exception Flow | E1. Tất cả trọng số = 0 → 422 `REC_INVALID_WEIGHTS`. E2. Người tạo tự duyệt → 403 `REC_PRESET_SELF_ACTIVATION`. E3. Preset `RETIRED` được chọn → 422 `REC_PRESET_NOT_ACTIVE`. |
| Validation | 6 khóa cố định; mỗi w_i ∈ [0, 1] trước chuẩn hóa; ≥ 1 giá trị > 0 |
| Permissions | PERM-REC-002 (cá nhân), PERM-REC-004 (override per request), PERM-REC-008, PERM-REC-009 |
| Màn hình | SCR-REC-004, SCR-REC-005 |
| API | API-REC-002, 004, 010, 011, 012, 013 |
| Dependencies | SSA (danh mục tiêu chí) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-003, AC-REC-004, AC-REC-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-003 — Xếp hạng ghế

| Mục | Nội dung |
|---|---|
| Mô tả | Sinh mọi phương án hợp lệ (qua bộ sinh ứng viên của SSA: cửa sổ trượt k ghế liền nhau trên từng hàng; thêm cặp 2 hàng kề nếu cho phép tách), lọc ràng buộc cứng, chấm điểm S và sắp xếp toàn bộ (phân trang) |
| Mục đích | Cho khách duyệt toàn bộ danh sách đã xếp hạng ngoài Top-K |
| Actor | Customer, Guest (preset mặc định) |
| Điều kiện trước | Performance `ON_SALE`; admission token hợp lệ nếu phòng chờ bật |
| Điều kiện sau | Phiên gợi ý (`recommendationId`) tồn tại trong cache; log `COMPUTED` |
| Input | `quantity`, `tierIds?`, `budgetMaxPerSeatVnd?`, `budgetTotalVnd?`, `accessibilityNeeds?`, `allowSplitRows`, `weights`/`presetId` |
| Output | Danh sách `{optionId, seatIds, score, rank, breakdown}` theo thứ tự tất định |
| Business Rules | BR-REC-002, 003, 005, 006, 010 |
| Main Flow | 1. Kiểm tra quyền/admission. 2. Lấy ứng viên + vector c_i từ SSA (cache theo performance). 3. Lọc cứng. 4. S = w·c. 5. Sắp xếp (score giảm, rồi thứ tự hàng, rồi seatId). |
| Alternative Flow | A1. Không có phương án liền nhau và `allowSplitRows=false` → trả rỗng + gợi ý "Cho phép tách 2 hàng" và giải thích nguyên nhân (FEAT-REC-009). |
| Exception Flow | E1. 409 `REC_PERFORMANCE_NOT_ON_SALE`. E2. 403 `REC_ADMISSION_REQUIRED`. E3. 422 `REC_INVALID_QUANTITY`. |
| Validation | `quantity` 1..`order.max_tickets`; `tierIds` thuộc performance và mở bán trong sales phase hiện tại; chỉ ghế `AVAILABLE` — 7 trạng thái còn lại (`HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) bị loại; ghế bị che khuất tầm nhìn là thuộc tính, vẫn được gợi ý kèm cảnh báo |
| Permissions | PERM-REC-004 |
| Màn hình | SCR-REC-001 (tab "Tất cả phương án") |
| API | API-REC-004, API-REC-006 |
| Dependencies | SSA, BKG, MAP, PRC, EVT, WRM |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-006, AC-REC-007, AC-REC-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-004 — Top-K Recommendation

| Mục | Nội dung |
|---|---|
| Mô tả | Trả K phương án tốt nhất (mặc định 5, tối đa 10) bằng min-heap kích thước giới hạn + cắt tỉa theo cận trên của section, áp ràng buộc đa dạng (≤ 2 phương án/hàng) |
| Mục đích | Trả lời nhanh trong lúc khách đang giữ chỗ trong phòng chờ/thời gian bán |
| Actor | Customer, Guest; Operator (tắt/bật) |
| Điều kiện trước | Như FEAT-REC-003; REC bật cho performance |
| Điều kiện sau | Phiên `ACTIVE`, client đăng ký WS; khi khách chọn → log `SELECTED`, client gọi API giữ ghế của BKG |
| Input | Như FEAT-REC-003 + `k` |
| Output | `{recommendationId, scoringVersion, presetVersion, options[≤K], degraded, expiresAt}` |
| Business Rules | BR-REC-001, 010, 011, 012, 018, 019, 022 |
| Main Flow | 1. API-REC-004. 2. Top-K + đa dạng. 3. Hiển thị panel. 4. Khách chọn → API-REC-009 (log) → BKG tạo hold (Idempotency-Key). |
| Alternative Flow | A1. Ít hơn K phương án → trả tất cả. A2. Vượt ngân sách thời gian → trả kết quả greedy của SSA, `degraded=true`, phân rã vẫn chính xác cho các phương án trả về. |
| Exception Flow | E1. REC tắt → 503 `REC_DISABLED` (UI chuyển chọn ghế thủ công). E2. 429 `REC_RATE_LIMITED`. E3. BKG trả ghế không còn trống khi giữ → REC tính lại và đưa phương án kế tiếp (FEAT-REC-008). |
| Validation | `k` 1..10 |
| Permissions | PERM-REC-004; PERM-REC-012 (kill switch) |
| Màn hình | SCR-REC-001, SCR-REC-007 |
| API | API-REC-004, 005, 009, 017 |
| Dependencies | SSA, BKG, WRM, OPS (rate limit) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-009, AC-REC-010, AC-REC-011, AC-REC-021, AC-REC-022, AC-REC-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-005 — Phân tích điểm số

| Mục | Nội dung |
|---|---|
| Mô tả | Khách: mỗi phương án có phân rã `contribution_i = w_i·c_i`, Σ = S; hiển thị thang 0–100. Analyst/Organizer: tổng hợp ẩn danh từ log — phân bố điểm, đóng góp trung bình theo tiêu chí, tỷ lệ chọn theo hạng, so sánh preset; đánh giá offline (replay log với bộ trọng số khác, Phase 5 qua MOD-13 LAB). **Mở rộng v2:** Analyst/Organizer tra cứu **nhật ký giải thích** đã bút danh hóa (API-REC-021, SCR-REC-009): loại sự kiện (giải thích, so sánh, tính lại, what-if, không có kết quả), mã lý do (`reason_codes`), điểm, có được chọn hay không — để kiểm tra chất lượng giải thích và nguyên nhân "không tìm được ghế" |
| Mục đích | Minh bạch cho khách; cơ sở dữ liệu để tinh chỉnh preset |
| Actor | Customer; Analyst; Organizer (tổng hợp tổ chức); Operator (chẩn đoán) |
| Điều kiện trước | Có phiên gợi ý (khách) / có log trong kỳ (Analyst) |
| Điều kiện sau | Analyst: job đánh giá offline tạo bản ghi run trong LAB |
| Input | `optionId` / khoảng thời gian, eventId, presetId |
| Output | `breakdown[{criterion, weight, value, contribution, points}]`; tổng hợp: `selectionRateByRank`, `avgContributionByCriterion`, `degradedRate`, `noResultReasonDistribution`, `whatIfUsageByScenario`, `rescoreRate`; nhật ký: bản ghi theo `subject_ref` |
| Business Rules | BR-REC-006, 007, 015, 033 |
| Main Flow | Khách: mở chi tiết phương án → bảng/biểu đồ thanh đóng góp. Analyst: API-REC-014 → dashboard; API-REC-015 tạo đánh giá offline → API-REC-016 xem kết quả. |
| Alternative Flow | A1. Kỳ có < 50 phiên → ẩn số liệu chi tiết (chống suy ngược cá nhân). |
| Exception Flow | E1. Phiên hết hạn → 410 `REC_RECOMMENDATION_EXPIRED`. |
| Validation | Khoảng thời gian ≤ 90 ngày (retention) |
| Permissions | PERM-REC-005, PERM-REC-010, PERM-REC-011, PERM-REC-014 |
| Màn hình | SCR-REC-002, SCR-REC-006, SCR-REC-009 |
| API | API-REC-004 (breakdown kèm option), 007, 014, 015, 016, 021 |
| Dependencies | LAB (chạy đánh giá offline, Phase 5), AIM (Phase 5, khung báo cáo MOD-11 khi xuất báo cáo định kỳ) |
| Priority | Phase 3 (phân rã cho khách, tổng hợp và nhật ký giải thích) / Phase 5 (đánh giá offline cần MOD-13 LAB) |
| Acceptance Criteria | AC-REC-012, AC-REC-013, AC-REC-023, AC-REC-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-006 — Giải thích kết quả

| Mục | Nội dung |
|---|---|
| Mô tả | Sinh câu giải thích tiếng Việt từ template dựa **chỉ** trên phân rã điểm thật: 2 tiêu chí đóng góp cao nhất (điểm mạnh), 1 đánh đổi (tiêu chí thấp nhất có trọng số ≥ 0.1), so sánh với phương án hạng 1 nếu không phải hạng 1. Lưu được trong lịch sử gợi ý của khách. **Mở rộng v2 (§18.1):** thêm giải thích theo **từng tiêu chí bằng đại lượng thực**: mức phù hợp ngân sách (tổng giá so với `budgetTotalVnd` hoặc `budgetMaxPerSeatVnd × q`), chất lượng góc nhìn (độ lệch góc trung bình, số ghế bị che khuất tầm nhìn), khoảng cách tới sân khấu (mét), mức liền kề (đủ q người liền nhau hay chia 2 hàng), ảnh hưởng phân mảnh (số ghế đơn lẻ phát sinh `orphanDelta`), tiếp cận; và **một phương án đối chiếu** (`alternativeNote`) nêu đánh đổi, ví dụ "A12–A15 gần sân khấu hơn 5m nhưng giá cao hơn 600.000đ". Ví dụ minh họa của đặc tả ở SCR-REC-002 |
| Mục đích | Trả lời "vì sao ghế này được đề xuất", tăng niềm tin |
| Actor | Customer (Guest trong phiên) |
| Điều kiện trước | Phiên `ACTIVE`, option tồn tại |
| Điều kiện sau | Log `EXPLAINED` |
| Input | `recommendationId`, `optionId` |
| Output | `{summary, points, strengths[], tradeOffs[], criteriaExplanations[{criterion, points, metric, text}], budgetFit{budgetVnd, totalPriceVnd, differenceVnd, basis}, alternativeNote?, comparedToTop?, breakdown, disclaimers[]}` |
| Business Rules | BR-REC-007, 008, 009, 021, 025, 026, 027 |
| Main Flow | 1. API-REC-007. 2. Chọn template theo tiêu chí. 3. Điền số liệu đã làm tròn. 4. Thêm disclaimer "Giá có thể thay đổi đến khi giữ ghế". |
| Alternative Flow | A1. Tiêu chí Fragmentation ở chế độ trung tính (FRG không sẵn sàng) → câu "Chưa đánh giá được ảnh hưởng tới ghế lẻ" thay vì bỏ qua im lặng. A2. Khách không khai báo ngân sách → `budgetFit` null, câu ngân sách nêu tổng giá và so với phương án rẻ nhất. A3. Đại lượng không tính được (ví dụ sân khấu 360° không có góc nhìn) → câu "Không áp dụng" (EC-REC-023). A4. Phương án có ghế bị che khuất tầm nhìn → cảnh báo bắt buộc trong `criteriaExplanations` (EC-REC-024). |
| Exception Flow | E1. Option đã bị loại do ghế mất → 409 `REC_OPTION_STALE` + gợi ý phương án thay thế. |
| Validation | Kiểm tra đầu ra: mọi số trong câu khớp `breakdown` hoặc `metrics` của phương án (BR-REC-025); không chứa trường bị cấm (BR-REC-008) |
| Permissions | PERM-REC-005; PERM-REC-007 (lịch sử) |
| Màn hình | SCR-REC-002 (+ tóm tắt trên thẻ SCR-REC-001); tab lịch sử SCR-REC-004 |
| API | API-REC-007, API-REC-018 (tóm tắt 3 dòng kèm option trong API-REC-004) |
| Dependencies | FEAT-REC-005; MOD-06 SSA (đại lượng thực `distanceMeters`, `orphanDelta`, `isSplit`, độ lệch góc, ghế che khuất); MOD-17 FRG (đếm ghế lẻ, qua SSA) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-014, AC-REC-015, AC-REC-025, AC-REC-026, AC-REC-027, AC-REC-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-007 — So sánh phương án

| Mục | Nội dung |
|---|---|
| Mô tả | So sánh 2–4 phương án cùng phiên: bảng tiêu chí × phương án, tổng giá, vị trí trên mini-map (khu, hàng, nhãn ghế), chênh lệch điểm từng tiêu chí, câu tóm tắt "A hơn B ở …, kém ở …". **Mở rộng v2 (§18.2):** hàng **khoảng cách thực (mét)** và độ lệch góc; mục **Ưu điểm / Nhược điểm** cho từng phương án (sinh từ cùng template trung thực của FEAT-REC-006); điều chỉnh ưu tiên ngay trên màn so sánh và tính lại (FEAT-REC-010) |
| Mục đích | Hỗ trợ quyết định khi các phương án điểm gần nhau |
| Actor | Customer, Guest (trong phiên) |
| Điều kiện trước | Phiên `ACTIVE`; option còn hợp lệ |
| Điều kiện sau | Log `COMPARED` |
| Input | `optionIds[2..4]` |
| Output | `{options[], matrix[criterion][option], metrics[option]{distanceMeters, viewAngleDeg, orphanDelta, isSplit}, prosCons[option]{pros[], cons[]}, diffs[], summary}` |
| Business Rules | BR-REC-008, BR-REC-020, BR-REC-025 |
| Main Flow | 1. Tick chọn phương án trên panel. 2. "So sánh" → API-REC-008 → SCR-REC-003. |
| Alternative Flow | A1. Một option trở nên stale khi đang xem → đánh dấu "Không còn trống", vẫn hiển thị để tham khảo. |
| Exception Flow | E1. < 2 hoặc > 4, hoặc khác phiên → 422 `REC_COMPARE_INVALID`. |
| Validation | Không trùng optionId |
| Permissions | PERM-REC-006 |
| Màn hình | SCR-REC-003 |
| API | API-REC-008 |
| Dependencies | FEAT-REC-005 |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-016, AC-REC-017, AC-REC-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-008 — Tính toán lại theo thời gian thực

| Mục | Nội dung |
|---|---|
| Mô tả | Khi nhận `seat.status_changed` (từ BKG), chỉ vô hiệu hóa phương án chứa ghế thay đổi và tính lại tiêu chí Fragmentation cho phương án trong cùng segment; thay thế bằng phương án dự trữ; debounce 500 ms; đẩy `recommendation.updated` tới đúng phiên |
| Mục đích | Khách không chọn phải phương án đã mất; giảm lỗi giữ ghế thất bại |
| Actor | System; Customer (nhận cập nhật) |
| Điều kiện trước | Phiên `ACTIVE`, client kết nối `/ws` |
| Điều kiện sau | Phiên có `resultVersion` tăng; log `UPDATED` (gộp theo debounce) |
| Input | Delta `seat.status_changed` theo schema của BKG ([MOD-04 api-specification §3](../04-booking-engine/api-specification.md#3-websocket-namespace-ws)): `{performanceId, fromSeq, toSeq, changes[{seq, seatId, status, version}]}` |
| Output | `{recommendationId, resultVersion, removedOptionIds, addedOptions, reorderedOptionIds}` |
| Business Rules | BR-REC-012, BR-REC-013 |
| Main Flow | WF-REC-004. |
| Alternative Flow | A1. Dự trữ < K → tính lại đầy đủ cho phiên. A2. Ghế trở lại `AVAILABLE` → đánh giá phương án mới chỉ cho phiên có K-th score thấp hơn cận trên của phương án mới. |
| Exception Flow | E1. WS mất kết nối → client gọi API-REC-005 với `sinceVersion`. E2. Sự kiện cũ (`changes[].version` nhỏ hơn đã biết) → bỏ qua. |
| Validation | Bỏ qua sự kiện của performance khác; idempotent theo `changes[].version` của từng ghế |
| Permissions | Phiên của chính khách (PERM-REC-004) |
| Màn hình | SCR-REC-001 |
| API | API-REC-005; WS `recommendation.updated` |
| Dependencies | BKG (sự kiện), Realtime gateway, FRG (tiêu chí) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-018, AC-REC-019, AC-REC-020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-009 — Giải thích khi không tìm được ghế phù hợp

| Mục | Nội dung |
|---|---|
| Mô tả | Khi Top-K rỗng, REC không chỉ trả danh sách trống mà giải thích **vì sao**: chạy lại phễu ràng buộc cứng theo thứ tự cố định (ghế `AVAILABLE` trong tier đang mở → khối q ghế liền nhau/2 hàng kề → tiếp cận → ngân sách), xác định bước làm số ứng viên về 0 và nêu số liệu tồn kho liên quan (cụm ghế trống lớn nhất còn lại, tổng giá rẻ nhất của phương án hợp lệ nếu chỉ vướng ngân sách). Kèm `relaxHints` và gợi ý kịch bản What-if (FEAT-REC-011) phù hợp |
| Mục đích | Spec v2 §18.1 "Giải thích vì sao không tìm được ghế phù hợp"; khách biết cần nới ràng buộc nào thay vì bỏ cuộc |
| Actor | Customer, Guest |
| Điều kiện trước | Như FEAT-REC-003; kết quả lọc cứng rỗng |
| Điều kiện sau | Phiên `ACTIVE` với `options: []`; log `COMPUTED` có `reason_codes` |
| Input | Request của API-REC-004 (không có input riêng) |
| Output | `noResult: { reasons[{code, message, facts{…}}], relaxHints[], whatIfSuggestions[] }` — `code` ∈ `NO_AVAILABLE_SEATS`, `TIER_UNAVAILABLE`, `NO_CONTIGUOUS_BLOCK`, `ACCESSIBILITY_UNAVAILABLE`, `OVER_BUDGET`; `facts` ví dụ `largestBlockSize`, `cheapestValidTotalVnd`, `overBudgetVnd` |
| Business Rules | BR-REC-005, BR-REC-008, BR-REC-028 |
| Main Flow | 1. API-REC-004 lọc cứng ra 0 phương án. 2. Chạy phễu theo thứ tự BR-REC-028, ghi số ứng viên sau từng bước. 3. Lý do chính = bước đầu tiên về 0; nếu chỉ vướng ngân sách thì tính phương án hợp lệ rẻ nhất (bỏ qua ngân sách). 4. Sinh câu từ template, gắn `relaxHints` và `whatIfSuggestions`. 5. SCR-REC-001 hiển thị trạng thái "Không tìm thấy" có giải thích. |
| Alternative Flow | A1. Vướng nhu cầu tiếp cận → chỉ nêu lý do tiếp cận, không gợi ý tăng ngân sách hay ghế thường (EC-REC-009). A2. Mọi ghế phù hợp tạm thời chưa trống → `NO_AVAILABLE_SEATS` với câu trung tính "thử lại sau ít phút" (EC-REC-025). |
| Exception Flow | E1. Phễu vượt ngân sách thời gian → chỉ trả lý do của các bước đã tính, `degraded=true`. |
| Validation | Mọi số trong câu lấy từ `facts`; không có thông tin về khách khác (BR-REC-008) |
| Permissions | PERM-REC-004 |
| Màn hình | SCR-REC-001 (trạng thái Empty) |
| API | API-REC-004 (trường `noResult`) |
| Dependencies | MOD-06 SSA (bộ lọc, ứng viên), MOD-07 PRC (giá), MOD-02 EVT (tier mở bán) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-029, AC-REC-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-010 — Điều chỉnh ưu tiên và tính lại kết quả

| Mục | Nội dung |
|---|---|
| Mô tả | Trong phiên đang mở (panel SCR-REC-001 hoặc màn so sánh SCR-REC-003), khách đổi trọng số (thanh trượt) hoặc đổi preset rồi bấm "Tính lại": REC chấm lại toàn bộ ứng viên đã cache với trọng số mới trên **cùng ảnh chụp tồn kho** của phiên, giữ các phương án đang được so sánh (ghim) kèm thứ hạng mới, trả thay đổi thứ hạng |
| Mục đích | Spec v2 §18.2 "Cho phép điều chỉnh mức độ ưu tiên" và "Tính toán lại kết quả" mà không phải nhập lại yêu cầu hay mất phương án đang cân nhắc |
| Actor | Customer; Guest (chỉ đổi giữa các preset `ACTIVE`) |
| Điều kiện trước | Phiên `ACTIVE`/`DEGRADED` của chính người gọi |
| Điều kiện sau | `weightsApplied` mới, `resultVersion + 1`, log `RESCORED`; ràng buộc cứng của phiên không đổi |
| Input | `weights` hoặc `presetId`, `pinnedOptionIds[0..4]`, `resultVersion` client đang có |
| Output | Như API-REC-005 + `rankChanges[{optionId, fromRank, toRank}]`, `pinnedOptions[]` |
| Business Rules | BR-REC-004, BR-REC-017, BR-REC-018, BR-REC-029 |
| Main Flow | 1. Khách chỉnh thanh trượt, UI hiển thị % chuẩn hóa. 2. "Tính lại" → API-REC-019. 3. REC áp các delta ghế đang chờ, chấm lại S = w·c, Top-K + đa dạng. 4. Trả kết quả, UI làm nổi bật phương án đổi hạng. |
| Alternative Flow | A1. Phương án ghim đã mất ghế → vẫn trả, đánh dấu `stale` (EC-REC-020). A2. Chọn "Lưu làm mặc định" → API-REC-002 (FEAT-REC-001). |
| Exception Flow | E1. Guest gửi `weights` → 422 `REC_INVALID_WEIGHTS`. E2. `resultVersion` cũ hơn phiên → 409 `REC_VERSION_CONFLICT` kèm phiên hiện tại. E3. Phiên hết hạn → 410. |
| Validation | Như [validations.md](validations.md) §1 (trọng số), §2 (`pinnedOptionIds`) |
| Permissions | PERM-REC-004 |
| Màn hình | SCR-REC-001, SCR-REC-003 |
| API | API-REC-019 |
| Dependencies | MOD-06 SSA (vector tiêu chí đã cache) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-032, AC-REC-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-REC-011 — Phân tích What-if

| Mục | Nội dung |
|---|---|
| Mô tả | Khách thử 4 kịch bản của spec v2 §18.3 mà không thay đổi phiên: **`INCREASE_BUDGET`** — tăng ngân sách thêm Δ (mặc định 500.000đ cho cả nhóm) thì có phương án điểm cao hơn không; **`ACCEPT_FARTHER`** — chấp nhận ngồi xa hơn (+5/+10/+20 m so với phương án hạng 1) thì tiết kiệm bao nhiêu; **`SPLIT_TWO_GROUPS`** — tách nhóm thành hai khối (mặc định ⌈q/2⌉ + ⌊q/2⌋) thì còn phương án nào; **`OTHER_PERFORMANCE`** — các suất diễn khác của cùng sự kiện đang mở bán có vị trí tốt hơn không. Mỗi kết quả có câu giải thích theo template trung thực và chênh lệch điểm/giá so với phương án hạng 1 hiện tại |
| Mục đích | Giúp khách hiểu đánh đổi giá – vị trí – nhóm – thời gian trước khi giữ ghế |
| Actor | Customer, Guest |
| Điều kiện trước | Phiên `ACTIVE`/`DEGRADED` của chính người gọi; với `OTHER_PERFORMANCE`: sự kiện có suất diễn khác `ON_SALE` |
| Điều kiện sau | Phiên không đổi ràng buộc; phương án What-if **cùng suất diễn** được thêm vào phiên với `origin = WHAT_IF` (chọn được qua API-REC-009); log `WHATIF` |
| Input | `scenario`, `params` (`budgetSteps` 1..3; `distanceBandsM`; `groupSizes`, `sameSectionOnly`; `performanceIds?`) |
| Output | `{scenario, baseline{optionId, points, totalPriceVnd, distanceMeters}, results[{label, available, points, deltaPoints, totalPriceVnd, deltaPriceVnd, distanceMeters?, optionId?, sectionLabel?, rowLabels?, performanceId?, startsAt?, explanation}], note}` |
| Business Rules | BR-REC-002, BR-REC-008, BR-REC-009, BR-REC-018, BR-REC-030, BR-REC-031, BR-REC-032 |
| Main Flow | 1. Khách mở SCR-REC-008, chọn kịch bản. 2. API-REC-020. 3. REC chạy lại Top-K trên cache ứng viên với ràng buộc đã nới theo kịch bản (hoặc trên cache của suất diễn khác). 4. So với baseline, sinh câu, trả kết quả. 5. Khách có thể "Xem phương án này" (cùng suất) hoặc "Đi tới suất diễn" (khác suất). |
| Alternative Flow | A1. Không có phương án tốt hơn → `available=false` + câu "Tăng thêm 500.000đ không có phương án điểm cao hơn" (EC-REC-018). A2. `OTHER_PERFORMANCE`: suất diễn không tính kịp → `NOT_EVALUATED` cho suất đó (EC-REC-019). A3. Phiên rỗng (không có baseline) → What-if vẫn chạy, so sánh với "không có phương án" (gắn với FEAT-REC-009). |
| Exception Flow | E1. Tham số sai → 422 `REC_WHATIF_INVALID`. E2. REC ở chế độ `DEGRADED_ONLY` → 503 `REC_DISABLED` cho What-if (chỉ giữ Top-K rút gọn). E3. 429 `REC_RATE_LIMITED`. |
| Validation | [validations.md](validations.md) §2a (What-if) |
| Permissions | PERM-REC-013 |
| Màn hình | SCR-REC-008 |
| API | API-REC-020 |
| Dependencies | MOD-06 SSA, MOD-07 PRC (giá), MOD-02 EVT (danh sách suất diễn `ON_SALE`), MOD-05 WRM (chuyển sang suất khác vẫn qua phòng chờ) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-REC-034, AC-REC-035, AC-REC-036, AC-REC-037 |
| Implementation Status | ⬜ Not Started (Planned) |
