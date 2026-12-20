# WF-GEN-009 — Đề xuất ghế tự động (spec WF09)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M06 6.1–6.4, M17, M18 18.1–18.3](../04-requirements/product-specification-v2.md) (WF09) · ánh xạ: [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md) · bảng: [domain-model.md §2](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-06](../06-modules/06-smart-seat-allocation/workflows.md), [MOD-17](../06-modules/17-predictive-seat-fragmentation/workflows.md), [MOD-18](../06-modules/18-explainable-recommendation/workflows.md). Thuật toán: [seat-selection.md](../11-algorithms/seat-selection.md), [seat-fragmentation.md](../11-algorithms/seat-fragmentation.md). Thư viện thuần: [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. Ngân sách thời gian (ví dụ Top-K p95 ≤ 300 ms với sơ đồ 50.000 ghế — BR-REC-012) là **mục tiêu nghiên cứu**, chưa đo.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-009 = spec **WF09** |
| Module | MOD-06 SSA (sinh ứng viên, ràng buộc cứng, hàm chấm điểm) · MOD-17 FRG (đánh giá tác động phân mảnh của từng ứng viên) · MOD-18 REC (Top-K, giải thích, so sánh, what-if, tính lại tăng dần) · hỗ trợ: MOD-04 BKG (snapshot ghế, giữ ghế), MOD-03 MAP (hình học, tiếp cận), MOD-07 PRC (giá), MOD-05 WRM (admission token) |
| Phase | Phase 3 — Tối ưu chỗ ngồi. Hàm đếm ghế lẻ (MOD-17) dùng trong chấm điểm là lát cắt cùng phase ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md)) |
| Actor | ROLE-02 Customer (khai báo nhu cầu, so sánh, chọn, giữ ghế); ROLE-01 Guest (xem gợi ý trong giới hạn rate limit, giữ ghế phải đăng nhập); ROLE-08 Analyst (tạo preset trọng số `DRAFT`, đánh giá offline); ROLE-03 Organizer (chính sách phân bổ của sự kiện, kích hoạt preset); ROLE-07 Operator (tắt/mở gợi ý khi quá tải) |
| Trigger | Customer mở panel "Ghế gợi ý cho bạn" trên trang chọn ghế (SCR-REC-001 / SCR-SSA-001) và gửi nhu cầu |
| Input | Số người (1 … 6), tổng ngân sách hoặc ngân sách mỗi vé, hạng vé, khu vực mong muốn, khoảng cách tới sân khấu, ưu tiên trung tâm, gần lối đi, ngồi cạnh nhau, số chỗ hỗ trợ tiếp cận, cho phép tách nhóm; chế độ (Best Available, Cheapest, Best View, Closest to Stage, Family, Group, Accessibility, Balanced); hồ sơ sở thích đã lưu (`recommendation_profiles`); admission token nếu có phòng chờ |
| Preconditions | Suất `ON_SALE`; gợi ý đang bật cho suất (không bị tắt khẩn cấp); có admission token khi phòng chờ bật (BR-SSA-016); preset trọng số đang dùng đã được Organizer/Super Admin kích hoạt (BR-REC-016) |
| Output / Postconditions | Tối đa K phương án (mặc định 5) có điểm tổng, điểm từng tiêu chí, giải thích; hoặc kết quả rỗng kèm gợi ý nới ràng buộc. Khi khách chọn: hold `ACTIVE` loại `CUSTOMER` (ghế `AVAILABLE → HELD`) mang `allocationRequestId`/`optionId` |
| Portal | Customer Portal: SCR-REC-001, SCR-REC-002, SCR-REC-003, SCR-REC-004, SCR-SSA-001, SCR-SSA-002, SCR-SSA-003 |

## 2. Các bước chính

1. **Khai báo nhu cầu.** Customer nhập nhu cầu hoặc dùng hồ sơ đã lưu (API-REC-001). Nhu cầu hỗ trợ tiếp cận chỉ lưu khi có consent (BR-REC-024).
2. **Gọi gợi ý.** Customer Portal gọi API-REC-004. MOD-18 kiểm tra: REC bật cho suất, suất `ON_SALE`, admission token (nếu cần), rate limit (BR-REC-018). Chuẩn hóa trọng số theo chế độ/preset, ghim `presetVersion`, `scoringVersion` vào phiên (BR-REC-017).
3. **Sinh ứng viên (MOD-06, in-process).** Đọc snapshot ghế `AVAILABLE` (không khóa, tuổi ≤ 1 giây) + điểm tĩnh theo version sơ đồ (BR-SSA-022). Lọc ràng buộc cứng không cấu hình được: số lượng, hạng, ngân sách, chỗ tiếp cận, liền nhau hoặc dạng tách cho phép (BR-SSA-009). Quét cửa sổ trượt + prefix sum trên từng hàng để tìm dãy ghế liên tiếp/cùng hàng/gần nhau giữa nhiều hàng; tính vector tiêu chí: khoảng cách, góc nhìn, mức liền kề, giá, phân mảnh, tiếp cận.
4. **Đánh giá phân mảnh (MOD-17, hàm thuần).** Với mỗi ứng viên, `evaluateImpact(rowState, candidate, policy)` trả số mảnh ghế lẻ tạo thêm, độ biến thiên chỉ số phân mảnh, số nhóm 2–6 người còn phục vụ được trên hàng. Ví dụ đặc tả: hàng 8 ghế trống, nhóm 4 người — phương án để lại một dãy 4 ghế được ưu tiên hơn phương án để lại hai dãy 2 ghế khi chất lượng tương đương.
5. **Top-K và giải thích (MOD-18).** Điểm `S = Σ w_i·c_i` tính bằng chính hàm của MOD-06 (BR-REC-006); chọn Top-K có đa dạng (≤ 2 phương án/hàng — BR-REC-011), thứ tự tất định. Mỗi phương án có giải thích trung thực (đóng góp `w_i·c_i` từng tiêu chí, mức phù hợp ngân sách, góc nhìn, khoảng cách, liền kề, ảnh hưởng phân mảnh — BR-REC-007) và nhãn "giá có thể thay đổi" (BR-REC-009). Ghi `recommendation_logs` (`COMPUTED`), `allocation_requests` (`SUGGESTED`) + `allocation_results`.
6. **So sánh, điều chỉnh, what-if.** Customer mở "Vì sao gợi ý?" (API-REC-007), so sánh 2–4 phương án (API-REC-008), kéo thanh ưu tiên để tính lại. What-if: tăng ngân sách (ví dụ thêm 500.000đ), chấp nhận ngồi xa hơn, chấp nhận tách hai nhóm, chuyển suất khác — mỗi tình huống là một lần tính lại với ràng buộc đã đổi, trả chênh lệch so với phương án hiện tại.
7. **Cập nhật thời gian thực.** MOD-18 tiêu thụ delta `seat.status_changed`; gom 500 ms, loại phương án chứa ghế vừa bị giữ, bù từ dự trữ hoặc tính lại (WF-REC-004) → WS `recommendation.updated`.
8. **Chọn và giữ ghế.** Customer chọn (API-REC-009, log `SELECTED`) → client gọi API-BKG-003 với `seatIds`, `allocationRequestId`, `optionId`, `Idempotency-Key` do client sinh. MOD-04 giữ ghế như [WF-GEN-008](wf08-manual-seat-selection.md) bước 6 (UPDATE có điều kiện, all-or-nothing). REC/SSA **không** giữ ghế thay khách (BR-SSA-010, BR-REC-001).
9. **Sau khi giữ.** `booking.hold.created` mang `allocationRequestId`/`optionId` → MOD-06 cập nhật `allocation_requests` → `HELD`; khách sang xác nhận đặt vé ([WF-GEN-012](wf12-order-voucher.md)).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Customer Portal
    participant REC as MOD-18 REC
    participant SSA as MOD-06 SSA
    participant FRG as MOD-17 FRG
    participant BKG as MOD-04 BKG
    C->>FE: Nhập 4 người, ngân sách 5 triệu, chế độ Balanced
    FE->>REC: API-REC-004 kèm admission token
    REC->>REC: Kiểm tra bật, ON_SALE, token, rate limit, ghim preset
    REC->>SSA: Sinh ứng viên và vector tiêu chí
    SSA->>BKG: Snapshot ghế AVAILABLE, chỉ đọc
    BKG-->>SSA: Trạng thái ghế theo hàng
    loop Mỗi ứng viên
        SSA->>FRG: evaluateImpact
        FRG-->>SSA: Mảnh lẻ tạo thêm, nhóm còn phục vụ được
    end
    SSA-->>REC: Ứng viên, c_i, scoringVersion
    REC->>REC: Top-K đa dạng, giải thích, ghi log COMPUTED
    REC-->>FE: Phương án A, B, C kèm điểm và lý do
    C->>FE: So sánh A và B, thử tăng ngân sách
    FE->>REC: API-REC-008 và tính lại what-if
    REC-->>FE: Bảng so sánh, chênh lệch
    C->>FE: Chọn phương án B
    FE->>REC: API-REC-009 selection
    REC-->>FE: seatIds, log SELECTED
    FE->>BKG: API-BKG-003 seatIds, allocationRequestId, optionId, Idempotency-Key
    alt Ghế còn AVAILABLE
        BKG-->>FE: 201 hold ACTIVE 300 giây
        BKG--)SSA: booking.hold.created
        SSA->>SSA: allocation_requests HELD
    else Ghế đã bị giữ
        BKG-->>FE: 409 BKG_SEAT_UNAVAILABLE
        FE->>REC: Lấy phương án thay thế theo sinceVersion
        REC-->>FE: Phương án mới
    end
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Customer gửi nhu cầu"] --> B{"REC bật cho suất?"}
    B -- "Không" --> B1{"SSA bật?"}
    B1 -- "Có" --> B2["API-SSA-001: xếp hạng không giải thích"]
    B1 -- "Không" --> B3["Chỉ chọn ghế thủ công, WF-GEN-008"]
    B -- "Có" --> C{"Cần admission token và có token?"}
    C -- "Thiếu" --> C1["403 REC_ADMISSION_REQUIRED"]
    C -- "Đủ" --> D["Snapshot và lọc ràng buộc cứng"]
    D --> E{"Có cửa sổ liền nhau khả thi?"}
    E -- "Không" --> F{"Cho phép tách nhóm?"}
    F -- "Có" --> F1["Ghép hai cửa sổ hàng kề, cùng section"]
    F1 --> G
    F -- "Không" --> H["Kết quả rỗng, gợi ý nới ràng buộc, giải thích lý do"]
    E -- "Có" --> G["Chấm điểm, phạt phân mảnh, Top-K"]
    G --> I{"Vượt ngân sách thời gian?"}
    I -- "Có" --> I1["Trả kết quả greedy, degraded"]
    I1 --> J
    I -- "Không" --> J["Hiển thị phương án và giải thích"]
    J --> K{"Khách chọn phương án?"}
    K -- "Thử what-if" --> D
    K -- "Chọn" --> L{"Giữ ghế thành công?"}
    L -- "Có" --> M["Hold ACTIVE, sang đặt vé"]
    L -- "409" --> N{"Đã gợi ý lại một lần?"}
    N -- "Chưa" --> D
    N -- "Rồi" --> B3
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Có phương án, khách chọn, giữ ghế thành công | Bước 1–9 | Hold `ACTIVE`, `allocation_requests HELD` |
| Alternative — tách nhóm | Không còn khối liền đủ k ghế, `allowSplit = true` | Ghép cửa sổ ở hai hàng kề cùng section, lệch cột nhỏ; `isSplit = true` (WF-SSA-002) | Phương án tách, khách được biết rõ |
| Alternative — what-if | Khách thử thay đổi ngân sách/khoảng cách/tách nhóm/suất khác | Tính lại với ràng buộc mới, hiển thị chênh lệch | Không thay đổi dữ liệu giao dịch |
| Alternative — REC tắt | Kill switch REC (BR-REC-019) | Dùng API-SSA-001 (xếp hạng không có giải thích) | Gợi ý vẫn có |
| Alternative — Guest | Chưa đăng nhập | Được xem gợi ý theo rate limit Guest; bấm giữ → đăng nhập | — |
| Failure — không có kết quả | Ràng buộc cứng loại hết ứng viên | `options` rỗng + `relaxHints` (ngân sách tối thiểu, hạng thay thế, tách nhóm có giúp không, dãy trống dài nhất) + giải thích vì sao không tìm được | Khách nới ràng buộc |
| Failure — gợi ý lỗi thời | Ghế trong phương án bị người khác giữ | `409 BKG_SEAT_UNAVAILABLE`; tự động gợi ý lại **một lần**, lần hai thất bại → chọn tay (WF-SSA-003) | Tránh vòng lặp |
| Failure — thiếu token | Phòng chờ bật, chưa được tiếp nhận | `403 REC_ADMISSION_REQUIRED` | Quay lại [WF-GEN-007](wf07-waiting-room.md) |
| Cancellation | Khách đóng panel, chọn tay | Phiên gợi ý hết hạn sau `rec.session_ttl_seconds` (900) | Không giữ ghế |
| Expiry | Phương án quá thời hạn hiệu lực (BR-SSA-018) hoặc phiên hết hạn | `410`, tính lại | — |
| Recovery — quá thời gian tính | Vượt `ssa_timeout_ms` hoặc ngân sách Top-K | Trả nghiệm tốt nhất hiện có hoặc greedy, `partial`/`degraded = true` (WF-SSA-004) | Khách vẫn có phương án |
| Recovery — FRG chậm/lỗi | `evaluateImpact` vượt ngân sách thời gian | Dùng giá trị trung tính cho tiêu chí phân mảnh, gắn cờ | Gợi ý vẫn trả về |
| Recovery — snapshot lỗi | PostgreSQL không phản hồi 500 ms | `503 SSA_SNAPSHOT_UNAVAILABLE`, viewer chuyển chọn tay | Không gợi ý sai |
| Recovery — quá tải | Tỉ lệ lỗi/partial cao | Operator tắt gợi ý theo suất (WF-SSA-006, BR-REC-019) | Giảm tải cho mở bán |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `recommendation_profiles` (REC) | Đọc; UPSERT khi khách lưu sở thích |
| 3 | `performance_seats` (BKG), `map_*` (MAP), `price_tables` (PRC) | Chỉ đọc |
| 5 | `allocation_requests`, `allocation_results` (SSA) | INSERT `SUGGESTED`/`NO_RESULT`/`PARTIAL` |
| 5–8 | `recommendation_logs` (REC) | INSERT append-only `COMPUTED`, `EXPLAINED`, `COMPARED`, `UPDATED`, `SELECTED` |
| 8 | `seat_holds`, `seat_hold_items`, `performance_seats` (BKG); `price_locks` (PRC) | Như [WF-GEN-008](wf08-manual-seat-selection.md) bước 6; ghế `AVAILABLE → HELD` |
| 9 | `allocation_requests` (SSA) | UPDATE `SUGGESTED → HELD`, `hold_id`, `selected_result_id` |
| Lỗi thời | `allocation_requests` (SSA) | UPDATE request cũ `STALE`, INSERT request mới |

MOD-06, MOD-17, MOD-18 **không** ghi `performance_seats` (BR-SSA-010, BR-FRG-001, BR-REC-001).

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `booking.hold.created` (mang `allocationRequestId`, `optionId`) | MOD-04 BKG | MOD-06 SSA (request `HELD`), MOD-18 REC (đóng phiên), MOD-17 FRG (heatmap) | Bước 8 |
| `pricing.price.changed` | MOD-07 PRC | MOD-18 REC, MOD-06 SSA (vô hiệu cache tiêu chí giá) | Giá động đổi |
| `catalog.performance.sales_paused` | MOD-02 EVT | MOD-06 SSA, MOD-18 REC (ngừng gợi ý) | Bán bị tạm dừng |

Gợi ý **không** phát domain event (khối lượng lớn); chỉ ghi log và metric. WebSocket: `seat.status_changed` (tiêu thụ), `recommendation.updated` (MOD-18 → client).

## 8. Xử lý lỗi và bù trừ

- Thuật toán chạy **trước** và **ngoài** transaction giữ ghế: lỗi thư viện không làm hỏng transaction của MOD-04; mọi quyết định cuối cùng về ghế do UPDATE có điều kiện của MOD-04.
- Ghi log lỗi không chặn phản hồi cho khách (log là dữ liệu phụ, không phải dữ liệu giao dịch).
- Không có trạng thái giao dịch nào cần bù trừ: gợi ý không giữ chỗ; ghế chỉ đổi trạng thái khi khách giữ.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-001, INV-010, INV-014 | Giữ ghế qua MOD-04; giá tính phía server; một suất |
| Business rule | BR-SSA-001 … BR-SSA-018, BR-SSA-021, BR-SSA-025 | Số vé, ngân sách, giá tham khảo, lọc hạng, tiếp cận, liền nhau/tách, chỉ ghế `AVAILABLE`, hàm điểm chuẩn, ràng buộc cứng, không giữ ghế, chế độ ghế lẻ, số phương án, tie-break, thời gian tính, điều kiện bán, admission, rate limit, hạn hiệu lực, tạm dừng, đa dạng hóa |
| Business rule | BR-FRG-001, BR-FRG-002, BR-FRG-004, BR-FRG-010 | Chỉ đọc tồn kho; định nghĩa segment; ngưỡng ghế lẻ; `evaluateImpact` thuần, tất định |
| Business rule | BR-REC-001 … BR-REC-013, BR-REC-016 … BR-REC-022, BR-REC-024 | Không giữ ghế; 6 tiêu chí cố định; giải thích trung thực; không lộ thông tin khách khác; Top-K, đa dạng; preset cần kích hoạt; ghim version; rate limit; kill switch; so sánh 2–4; không tiêu chí ẩn; hạn phiên; dữ liệu tiếp cận nhạy cảm |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-SSA-001, WF-SSA-002, WF-SSA-003, WF-SSA-004, WF-SSA-006; WF-FRG-002; WF-REC-001, WF-REC-002, WF-REC-003, WF-REC-004, WF-REC-005 (vòng đời preset), WF-REC-006 |
| Feature | FEAT-SSA-001 … FEAT-SSA-010, FEAT-SSA-012; FEAT-FRG-002 Phát hiện ghế lẻ, FEAT-FRG-006 Đánh giá ảnh hưởng của từng lượt đặt; FEAT-REC-001 … FEAT-REC-008 |
| API | API-SSA-001, API-SSA-002, API-SSA-003, API-SSA-004; API-REC-001, API-REC-002, API-REC-004 … API-REC-009; API-BKG-003 |
| Screen | SCR-SSA-001, SCR-SSA-002, SCR-SSA-003; SCR-REC-001, SCR-REC-002, SCR-REC-003, SCR-REC-004 |
| Chưa có ID (mô tả theo module) | MOD-06: 8 chế độ lựa chọn (Best Available, Cheapest, Best View, Closest to Stage, Family, Group, Accessibility, Balanced). MOD-18: What-if Recommendation (tăng ngân sách, ngồi xa hơn, tách nhóm, đổi suất), giải thích vì sao không tìm được ghế |

## 11. Ghi chú và quyết định mở

- Hai điểm vào cùng tồn tại (API-SSA-001 và API-REC-004) cho cùng nhu cầu; luồng này coi API-REC-004 là điểm vào chính khi REC bật, API-SSA-001 là đường dự phòng. MOD-06/MOD-18 cần xác nhận để Customer Portal chỉ có một panel gợi ý.
- What-if "chuyển sang suất diễn khác" phải chạy trên snapshot của suất khác và kiểm tra admission của suất đó; khách được dẫn sang trang suất mới, không giữ chéo suất (INV-014).
- Ngân sách thời gian của từng bước là mục tiêu chờ PoC-04, chưa có số đo.
