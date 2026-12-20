# State Machine — MOD-06 SSA

> SSA là thư viện thuần (ADR-009), **không sở hữu aggregate giao dịch** (ghế, hold, đơn thuộc MOD-04 — xem [domain-model §3](../../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn)).
> Tài liệu này mô tả vòng đời của hai thực thể SSA sở hữu: **Allocation Request** (`allocation_requests`, nguồn SSA) và **Allocation Suspension** (`allocation_suspensions`).
> Request nguồn `GSO_BATCH` có `status = BATCHED` cố định; vòng đời thành viên batch do MOD-15 quản lý ([state-machine MOD-15](../15-global-seat-optimization/state-machine.md)).

## 1. Allocation Request

### 1.1. Trạng thái

| Trạng thái | Ý nghĩa | Khởi tạo/Kết thúc |
|---|---|---|
| `COMPUTING` | Đang tính (chỉ tồn tại trong bộ nhớ, không ghi DB) | Khởi tạo |
| `SUGGESTED` | Có ≥ 1 phương án đầy đủ | Trung gian |
| `PARTIAL` | Hết thời gian, trả kết quả chưa quét hết (BR-SSA-014) | Trung gian |
| `NO_RESULT` | Không có phương án thỏa ràng buộc cứng | Kết thúc |
| `FAILED` | Lỗi không mong đợi trong tính toán | Kết thúc |
| `EVALUATED` | Kết quả chấm điểm lựa chọn thủ công (source `SSA_EVALUATE`) | Trung gian |
| `PREVIEWED` | Kết quả xem trước policy (source `SSA_PREVIEW`) | Kết thúc |
| `HELD` | MOD-04 đã tạo hold từ một phương án của request | Kết thúc |
| `STALE` | Ghế của phương án đã mất: khách giữ thất bại và gợi ý lại (`retryOfRequestId`), hoặc kiểm tra lại trước khi giữ (API-SSA-013) phát hiện ghế không còn `AVAILABLE` | Kết thúc |
| `ABANDONED` | Quá `allocation.outcome_window_minutes` (15) không có hold | Kết thúc |
| `BATCHED` | Request thuộc batch MOD-15 (không đi theo máy trạng thái này) | Ngoài phạm vi |

### 1.2. Sơ đồ

```mermaid
stateDiagram-v2
    [*] --> COMPUTING
    COMPUTING --> SUGGESTED
    COMPUTING --> PARTIAL
    COMPUTING --> NO_RESULT
    COMPUTING --> FAILED
    COMPUTING --> EVALUATED
    COMPUTING --> PREVIEWED
    SUGGESTED --> HELD
    SUGGESTED --> STALE
    SUGGESTED --> ABANDONED
    PARTIAL --> HELD
    PARTIAL --> STALE
    PARTIAL --> ABANDONED
    EVALUATED --> HELD
    EVALUATED --> ABANDONED
    NO_RESULT --> [*]
    FAILED --> [*]
    PREVIEWED --> [*]
    HELD --> [*]
    STALE --> [*]
    ABANDONED --> [*]
```

### 1.3. Bảng chuyển trạng thái hợp lệ

| Từ | Sang | Actor | Trigger | Guard | Side effects |
|---|---|---|---|---|---|
| COMPUTING | SUGGESTED | Hệ thống | Tính xong, có kết quả | source = `SSA_SUGGEST` | INSERT request + results |
| COMPUTING | PARTIAL | Hệ thống | Hết `ssa_timeout_ms` | ≥ 1 kết quả | INSERT, `partial=true` |
| COMPUTING | NO_RESULT | Hệ thống | Không có cửa sổ khả thi (kể cả split) | — | INSERT, lưu `relaxation_hints` |
| COMPUTING | FAILED | Hệ thống | Exception | — | INSERT `error_code`; metric lỗi |
| COMPUTING | EVALUATED | Hệ thống | API-SSA-002 xong | source = `SSA_EVALUATE` | INSERT request + 1 result |
| COMPUTING | PREVIEWED | Hệ thống | API-SSA-011 xong | source = `SSA_PREVIEW` | INSERT (không tính vào chỉ số khách) |
| SUGGESTED / PARTIAL / EVALUATED | HELD | Hệ thống (consumer) | `booking.hold.created` có `allocationRequestId` | Request ở trạng thái nguồn; `hold.user_id = request.user_id` | UPDATE `hold_id`, `selected_result_id`, `resolved_at` |
| SUGGESTED / PARTIAL | STALE | Hệ thống | Request mới có `retryOfRequestId` = id này | Cùng `user_id` | UPDATE `resolved_at` |
| SUGGESTED / PARTIAL | STALE | Hệ thống (API-SSA-013) | Kiểm tra lại phương án trả `SOME_UNAVAILABLE` (FEAT-SSA-018) | Người gọi là chủ request; ít nhất một ghế ≠ `AVAILABLE` khi đọc trực tiếp DB | UPDATE `resolved_at`, `rechecked_at`; INSERT request thay thế (`alternative_of_request_id`, kết quả `REPLACEMENT`) |
| SUGGESTED / PARTIAL | (không đổi) | Hệ thống (API-SSA-013) | Kiểm tra lại trả `ALL_AVAILABLE` | — | UPDATE `rechecked_at`, `recheck_count` |
| SUGGESTED / PARTIAL / EVALUATED | ABANDONED | Job | Quá 15 phút không có hold | — | UPDATE theo lô (mỗi 5 phút) |

### 1.4. Chuyển không hợp lệ

| Chuyển | Lý do từ chối | Xử lý |
|---|---|---|
| HELD → bất kỳ | Kết thúc; hold sau đó (release/expire) thuộc vòng đời MOD-04 | Bỏ qua event trùng (idempotent theo `hold_id`) |
| ABANDONED → HELD | Event hold đến trễ sau job | **Cho phép ngoại lệ có ghi nhận**: cập nhật `HELD` + `late_outcome=true` để chỉ số acceptance không sai (event là sự thật) |
| NO_RESULT/FAILED → HELD | Không có phương án để giữ | Bỏ qua, log cảnh báo (hold với `allocationRequestId` sai) |
| PREVIEWED → HELD | Preview không dành cho khách | Bỏ qua, log cảnh báo |
| BATCHED → mọi trạng thái SSA | Thuộc MOD-15 | Consumer SSA bỏ qua request `source = GSO_BATCH` |
| STALE → HELD qua kiểm tra lại | Kiểm tra lại trên request đã `STALE` | API-SSA-013 vẫn đọc ghế và trả kết quả, nhưng không đổi trạng thái; event hold đến sau cho request `STALE` được ghi `HELD` + `late_outcome=true` như trường hợp ABANDONED |

### 1.5. Recovery

| Sự cố | Hành vi |
|---|---|
| Consumer `booking.hold.created` lỗi | Outbox/consumer retry; cập nhật idempotent (`WHERE status IN (...) AND hold_id IS NULL`) |
| Job ABANDONED dừng | Chạy lại an toàn (điều kiện theo thời gian); chỉ ảnh hưởng chỉ số |
| Mất log (INSERT lỗi) | Không có trạng thái để phục hồi; response mang `requestId=null` (WF-SSA-001) |
| Kiểm tra lại lỗi DB (503) | Request giữ nguyên trạng thái; FE vẫn có thể gọi hold MOD-04 (MOD-04 là nơi quyết định) |

### 1.6. Phương án thay thế

API-SSA-012 không tạo trạng thái mới: request thay thế là một `allocation_requests` mới đi theo cùng máy trạng thái (`COMPUTING → SUGGESTED/PARTIAL/NO_RESULT/FAILED`), có `alternative_of_request_id` trỏ về request gốc; request gốc **không** đổi trạng thái (khách vẫn có thể giữ phương án cũ nếu còn ghế). Chỉ trường hợp thay thế sinh từ kiểm tra lại thất bại mới đưa request gốc sang `STALE`.

Máy trạng thái này không phụ thuộc trạng thái ghế; 8 trạng thái ghế của `performance_seats` thuộc MOD-04 ([domain-model §3.4](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)), SSA chỉ phân biệt `AVAILABLE` và không `AVAILABLE`.

## 2. Allocation Suspension

| Trạng thái | Ý nghĩa |
|---|---|
| `ACTIVE` | Gợi ý cho performance đang tạm dừng |
| `LIFTED` | Đã mở lại (thủ công hoặc `autoResumeAt`) |

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> LIFTED
    LIFTED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| (mới) | ACTIVE | Operator, Organizer, Super Admin | Không có dòng ACTIVE khác cho performance (unique partial index) | Audit, `allocation.suggestion.suspended`, vô hiệu cache cờ |
| ACTIVE | LIFTED | Operator, Organizer, Super Admin, Job (`SYSTEM`) | — | Audit, `allocation.suggestion.resumed` |

Không hợp lệ: tạo ACTIVE thứ hai (409 `SSA_ALREADY_SUSPENDED`), LIFTED → ACTIVE (tạo dòng mới thay vì mở lại dòng cũ — giữ lịch sử).
