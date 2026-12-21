# Workflows — MOD-18 REC

> Luồng đầu-cuối theo đặc tả v2 (§VI): REC tham gia **WF09 (WF-GEN-009) Đề xuất ghế tự động** cùng MOD-06 SSA và MOD-17 FRG — [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md). Liên quan: WF07 (WF-GEN-007) [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md) (admission token trước khi gợi ý), WF08 (WF-GEN-008) [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md) (đường lui khi REC tắt), WF11 (WF-GEN-011) [wf11-seat-hold-release.md](../../07-workflows/wf11-seat-hold-release.md) (giữ ghế sau khi chọn phương án).

| WF module | Bước trong luồng đầu-cuối |
|---|---|
| WF-REC-001, WF-REC-002, WF-REC-007, WF-REC-008 | WF09: tính, giải thích, so sánh, tính lại, What-if |
| WF-REC-003 | WF09 → WF11 (tạo hold qua BKG) |
| WF-REC-004 | WF09 + WF11 (cập nhật khi ghế đổi trạng thái) |
| WF-REC-005 | Engine phê duyệt chung MOD-01 (không thuộc WF01–WF30) |
| WF-REC-006 | WF09 nhánh lỗi; rơi về WF08 khi REC tắt |

| WF | Tên | Trigger | Loại |
|---|---|---|---|
| WF-REC-001 | Tính Top-K | Customer/Guest yêu cầu | Sync |
| WF-REC-002 | Giải thích và so sánh | Customer mở chi tiết/so sánh | Sync |
| WF-REC-003 | Chọn phương án → giữ ghế | Customer chọn | Sync, liên module |
| WF-REC-004 | Tính lại tăng dần | `seat.status_changed` | Event-driven |
| WF-REC-005 | Vòng đời preset | Analyst tạo | Approval |
| WF-REC-006 | Phục hồi và suy giảm | Lỗi cache/WS/FRG, quá tải | Recovery |
| WF-REC-007 | Điều chỉnh ưu tiên và tính lại | Customer/Guest bấm "Tính lại" | Sync |
| WF-REC-008 | Phân tích What-if | Customer/Guest chọn kịch bản | Sync |

## WF-REC-001 — Tính Top-K

```mermaid
flowchart TD
    R["POST recommendations"] --> E{"REC bật cho performance?"}
    E -- Không --> X0["503 REC_DISABLED"]
    E -- Có --> S{"Performance ON_SALE?"}
    S -- Không --> X1["409 REC_PERFORMANCE_NOT_ON_SALE"]
    S -- Có --> Q{"Phòng chờ bật và thiếu admission token?"}
    Q -- Có --> X2["403 REC_ADMISSION_REQUIRED"]
    Q -- Không --> W["Chuẩn hóa trọng số, ghim presetVersion, scoringVersion"]
    W --> C["Lấy ứng viên và vector tiêu chí từ SSA (cache theo performance, quantity)"]
    C --> F["Lọc ràng buộc cứng"]
    F --> N{"Còn ứng viên?"}
    N -- Không --> X3["Phễu ràng buộc cứng: lý do không tìm được ghế (BR-REC-028)"]
    X3 --> X4["200 options rỗng + noResult + relaxHints + whatIfSuggestions"]
    N -- Có --> T["Top-K: heap + cắt tỉa cận trên section, trong ngân sách thời gian"]
    T --> D{"Vượt ngân sách?"}
    D -- Có --> G["Kết quả greedy SSA, degraded = true"]
    D -- Không --> V["Chọn đa dạng từ heap K'"]
    G --> L["Tạo phiên ACTIVE trong cache, log COMPUTED"]
    V --> L
    L --> O["Trả recommendationId, options, breakdown, expiresAt"]
```

| Mục | Nội dung |
|---|---|
| DB changes | INSERT `recommendation_logs` (`COMPUTED`, kèm `reason_codes` khi rỗng) — append-only; không ghi bảng BKG |
| Events | Không publish domain event (khối lượng lớn); metric `rec_topk_duration_seconds` |
| Failure | Cổng FRG lỗi → giữ Δ cục bộ SSA, ghi `fragmentationSource=LOCAL`; cache lỗi → tính trực tiếp; log ghi lỗi → vẫn trả kết quả, ghi metric `rec_log_write_failures_total` (log là phụ, không chặn khách) |

## WF-REC-002 — Giải thích và so sánh

```mermaid
sequenceDiagram
    participant C as Customer
    participant REC as REC
    C->>REC: GET explanation (recommendationId, optionId)
    REC->>REC: Kiểm tra chủ phiên, option còn hợp lệ
    REC->>REC: breakdown = w_i * c_i, làm tròn largest remainder
    REC->>REC: Chọn template, điền số, kiểm tra whitelist trường
    REC-->>C: summary, strengths, tradeOffs, comparedToTop, disclaimers
    C->>REC: POST comparisons (2-4 optionIds)
    REC-->>C: matrix tiêu chí x phương án, diffs, summary
```

Nhánh: option stale → 409 `REC_OPTION_STALE` + `replacementOptionId`; phiên hết hạn → 410. DB: log `EXPLAINED`/`COMPARED`.

## WF-REC-003 — Chọn phương án và giữ ghế

```mermaid
sequenceDiagram
    participant C as Customer
    participant REC as REC
    participant BKG as BKG
    C->>REC: POST selection (optionId)
    REC-->>C: seatIds (log SELECTED)
    C->>BKG: Tạo hold (seatIds, Idempotency-Key)
    alt Hold thành công
        BKG-->>C: 201 hold ACTIVE (TTL 300 s)
        BKG--)REC: seat.status_changed (HELD)
        REC->>REC: Đóng phiên SELECTED
    else Ghế đã bị giữ
        BKG-->>C: 409 BKG_SEAT_UNAVAILABLE
        C->>REC: GET recommendation (sinceVersion)
        REC-->>C: Phương án thay thế
    end
```

REC không gọi BKG thay khách; `Idempotency-Key` do client sinh (BR-REC-001).

## WF-REC-004 — Tính lại tăng dần

```mermaid
flowchart TD
    E["seat.status_changed (schema BKG: performanceId, fromSeq, toSeq, changes[seq, seatId, status, version])"] --> V{"changes[].version mới hơn đã biết?"}
    V -- Không --> I["Bỏ qua (trùng/cũ)"]
    V -- Có --> B["Gom vào buffer debounce 500 ms theo performance"]
    B --> X["Tra chỉ mục seat -> option -> phiên"]
    X --> U{"Ghế chuyển khỏi AVAILABLE?"}
    U -- Có --> R1["Loại option chứa ghế; tính lại Fragmentation cho option cùng segment"]
    U -- Không --> R2["Sinh option mới quanh ghế trống lại; so với điểm hạng K của từng phiên"]
    R1 --> H{"Dự trữ của phiên >= K?"}
    R2 --> H
    H -- Có --> P["Cập nhật Top-K từ dự trữ"]
    H -- Không --> F["Tính lại toàn bộ cho phiên"]
    P --> W["resultVersion + 1, WS recommendation.updated tới phiên"]
    F --> W
```

| Mục | Nội dung |
|---|---|
| DB changes | Log `UPDATED` gộp (tối đa 1 bản ghi/phiên/giây) |
| Failure | Consumer lỗi → phiên đánh dấu `stale`, lần đọc kế tiếp tính lại toàn bộ; mất sự kiện được bù bằng kiểm tra trạng thái ghế lúc chọn (BKG là nguồn sự thật) |

## WF-REC-005 — Vòng đời preset

```mermaid
flowchart LR
    A["Analyst tạo DRAFT"] --> B["Gửi duyệt: PENDING_ACTIVATION, tạo approval request ở engine MOD-01"]
    B --> C{"Organizer hoặc Super Admin duyệt trong engine (khác người tạo)"}
    C -- "identity.approval.approved" --> D["ACTIVE, event recommendation.preset.activated"]
    C -- "identity.approval.rejected" --> A
    D --> E["RETIRED khi thay bằng version mới hoặc gỡ"]
```

Sửa preset `ACTIVE` = tạo bản mới `DRAFT` (version + 1); phiên đang mở giữ version cũ (BR-REC-017).

## WF-REC-006 — Phục hồi và suy giảm

| Tình huống | Phát hiện | Hành động | Kết quả với khách |
|---|---|---|---|
| Mất cache phiên (restart) | Cache miss với `recommendationId` hợp lệ trong log | Dựng lại từ log `COMPUTED` (request + presetVersion) và tính lại | Kết quả mới, `resultVersion` reset kèm cờ `rebuilt` |
| WS mất kết nối | Client heartbeat | Client gọi API-REC-005 `sinceVersion` | Đồng bộ đầy đủ |
| Cổng FRG không sẵn sàng | Lỗi/timeout đối chiếu trong SSA | Giữ Δ và điểm SSA, ghi `fragmentationSource=LOCAL` | Giải thích đúng mức tăng hoặc giảm ghế lẻ theo Δ |
| Quá tải lúc mở bán | p95 > ngân sách, CPU cao | Tự động `degraded`; Operator chuyển `DEGRADED_ONLY` hoặc `DISABLED` (WF qua API-REC-017) | Kết quả rút gọn hoặc chọn thủ công |
| Performance tạm dừng/đóng bán | `catalog.performance.sales_paused`/`sales_closed`/`cancelled` | Đóng mọi phiên (`CLOSED`) | Thông báo "Suất diễn tạm dừng bán" |

## WF-REC-007 — Điều chỉnh ưu tiên và tính lại

```mermaid
sequenceDiagram
    participant C as Customer
    participant REC as REC
    participant SSA as SSA (thư viện)
    C->>REC: POST rescoring (weights hoặc presetId, pinnedOptionIds, resultVersion)
    REC->>REC: Kiểm tra chủ phiên, resultVersion, Guest chỉ presetId
    REC->>REC: Áp các delta ghế đang chờ vào cache ứng viên
    REC->>SSA: Đọc vector tiêu chí đã cache (cùng scoringVersion)
    REC->>REC: S = w.c, Top-K + đa dạng, giữ phương án ghim
    REC-->>C: options mới, rankChanges, pinnedOptions (stale nếu mất ghế)
```

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Customer, Guest — bấm "Tính lại" trên SCR-REC-001/003 |
| Rẽ nhánh | `resultVersion` cũ → 409 kèm phiên hiện tại; vượt ngân sách thời gian → kết quả greedy `degraded=true`; phương án ghim mất ghế → `stale` |
| DB changes | INSERT log `RESCORED` |
| Events | Không publish domain event |
| Failure | Lỗi tính → giữ nguyên kết quả cũ, trả lỗi; phiên không đổi |

## WF-REC-008 — Phân tích What-if

```mermaid
flowchart TD
    W["POST what-if (scenario, params)"] --> V{"Tham số hợp lệ, REC ENABLED?"}
    V -- Không --> E1["422 REC_WHATIF_INVALID hoặc 503 REC_DISABLED"]
    V -- Có --> S{"Kịch bản"}
    S -- INCREASE_BUDGET --> B["Top-K với ngân sách + n x 500.000đ"]
    S -- ACCEPT_FARTHER --> F["Theo từng dải khoảng cách: phương án hợp lệ rẻ nhất"]
    S -- SPLIT_TWO_GROUPS --> G["Sinh cặp hai khối liền nhau theo groupSizes"]
    S -- OTHER_PERFORMANCE --> P["Suất ON_SALE cùng sự kiện, tối đa 5, Top-1 mỗi suất trong ngân sách thời gian"]
    B --> C["So với hạng 1 hiện tại: chênh điểm, chênh giá, khoảng cách"]
    F --> C
    G --> C
    P --> T["Chỉ tóm tắt: không seatIds, không optionId"]
    C --> A["Thêm phương án cùng suất vào phiên (origin WHAT_IF), sinh câu giải thích"]
    A --> L["Log WHATIF, trả kết quả"]
    T --> L
```

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Customer, Guest — SCR-REC-008 |
| Input | `scenario`, `params` ([validations.md §2a](validations.md#2a-what-if-api-rec-020)) |
| Rẽ nhánh | Không có phương án tốt hơn → `available=false` (EC-REC-018); suất khác không tính kịp → `NOT_EVALUATED` (EC-REC-019); tách nhóm chỉ khả thi khác khu → `note` (EC-REC-021) |
| Liên module | Chọn phương án `WHAT_IF` → WF-REC-003 → BKG (WF11); "Đi tới suất diễn" → trang chọn ghế suất khác, qua WRM (WF07) nếu bật |
| DB changes | INSERT log `WHATIF` (`request.whatIf`, `reason_codes`) |
| Events | Không publish domain event |
| Failure | Mỗi kịch bản độc lập; lỗi một suất trong `OTHER_PERFORMANCE` không làm hỏng các suất khác |
