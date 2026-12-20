# State Machine — MOD-18 REC

> REC không sở hữu aggregate giao dịch. Hai vòng đời có ý nghĩa: **Recommendation Session** (phiên gợi ý — trạng thái trong cache, mọi chuyển trạng thái được ghi vào `recommendation_logs.event_type`) và **Weight Preset** (`recommendation_profiles.status` với `profile_type = WEIGHT_PRESET`). Hồ sơ `USER_PREFERENCE` chỉ có tồn tại/không tồn tại + `version`.

## 1. Recommendation Session

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> ACTIVE : UPDATED
    ACTIVE --> ACTIVE : RESCORED
    ACTIVE --> ACTIVE : WHATIF
    DEGRADED --> ACTIVE : RESCORED
    ACTIVE --> DEGRADED
    DEGRADED --> ACTIVE
    ACTIVE --> SELECTED
    DEGRADED --> SELECTED
    ACTIVE --> EXPIRED
    DEGRADED --> EXPIRED
    ACTIVE --> CLOSED
    DEGRADED --> CLOSED
    SELECTED --> [*]
    EXPIRED --> [*]
    CLOSED --> [*]
```

| Trạng thái | Ý nghĩa | Log `event_type` |
|---|---|---|
| `ACTIVE` | Có Top-K hợp lệ (có thể rỗng kèm `noResult`), nhận cập nhật realtime | `COMPUTED`, `UPDATED`, `EXPLAINED`, `COMPARED`, `RESCORED`, `WHATIF` |
| `DEGRADED` | Kết quả greedy (vượt ngân sách hoặc chế độ `DEGRADED_ONLY`); không cập nhật đa dạng | `DEGRADED` |
| `SELECTED` | Khách đã chọn phương án và hold BKG thành công | `SELECTED` |
| `EXPIRED` | Không hoạt động quá `rec.session_ttl_seconds` (900) | `EXPIRED` |
| `CLOSED` | Performance rời `ON_SALE` (`SALES_PAUSED`, `SALES_CLOSED`, `POSTPONED`, `IN_PROGRESS`, `CANCELLED`) hoặc REC bị tắt | `CLOSED` |

| Từ → Đến | Actor | Guard | Side effects |
|---|---|---|---|
| (mới) → `ACTIVE` | Customer/Guest | BR-REC-002, 003, 018, 019 | Ghim `presetVersion`, `scoringVersion`; đăng ký room WS `recommendation:{id}` |
| `ACTIVE` → `ACTIVE` (UPDATED) | System | Sự kiện ghế ảnh hưởng option của phiên | `resultVersion + 1`, WS `recommendation.updated` |
| `ACTIVE`/`DEGRADED` → `ACTIVE` (RESCORED) | Customer/Guest | API-REC-019; BR-REC-029 (Guest chỉ đổi preset); trong ngân sách thời gian | `weightsApplied` mới, `resultVersion + 1`; vượt ngân sách → ở lại/chuyển `DEGRADED` |
| `ACTIVE` → `ACTIVE` (WHATIF) | Customer/Guest | API-REC-020; setting `ENABLED` | Thêm phương án `origin = WHAT_IF` (cùng suất); ràng buộc phiên không đổi (BR-REC-030) |
| `ACTIVE` → `DEGRADED` | System | Vượt `rec.compute_budget_ms` hoặc setting `DEGRADED_ONLY` | Cờ `degraded=true` trong response |
| `DEGRADED` → `ACTIVE` | System | Lần tính lại kế tiếp trong ngân sách và setting `ENABLED` | — |
| `ACTIVE`/`DEGRADED` → `SELECTED` | Customer + BKG | API-REC-009 rồi nhận `seat.status_changed` (HELD) khớp `seatIds` của phiên | Hủy đăng ký WS |
| `ACTIVE`/`DEGRADED` → `EXPIRED` | System | TTL không hoạt động | Xóa cache |
| `ACTIVE`/`DEGRADED` → `CLOSED` | System / Operator | `catalog.performance.sales_paused`/`sales_closed`/`cancelled`/`postponed`/`started`; kill switch | WS `recommendation.closed` với lý do |

Không hợp lệ: `SELECTED`/`EXPIRED`/`CLOSED` → bất kỳ (tạo phiên mới); `SELECTED` không đảm bảo ghế — nếu hold sau đó hết hạn, khách bắt đầu phiên mới. Recovery: phiên `ACTIVE` mất cache được dựng lại từ log (WF-REC-006).

## 2. Weight Preset

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_ACTIVATION
    PENDING_ACTIVATION --> ACTIVE
    PENDING_ACTIVATION --> DRAFT
    ACTIVE --> RETIRED
    DRAFT --> RETIRED
    RETIRED --> [*]
```

| Từ → Đến | Actor | Guard | Side effects |
|---|---|---|---|
| (mới) → `DRAFT` | Analyst | PERM-REC-008; trọng số hợp lệ | Audit |
| `DRAFT` → `PENDING_ACTIVATION` | Analyst | Có ít nhất 1 lần đánh giá offline được gắn (khuyến nghị, không bắt buộc trước Phase 5 vì cần MOD-13 LAB) | Tạo approval request (`subject_type = RECOMMENDATION_PRESET`) trong engine phê duyệt MOD-01; engine thông báo người duyệt qua Notification Center MOD-14 |
| `PENDING_ACTIVATION` → `ACTIVE` | Organizer (tổ chức) / Super Admin (nền tảng) duyệt trong engine; REC chuyển khi nhận `identity.approval.approved` | Người duyệt ≠ `created_by` (BR-REC-016); `approval_request_id` khớp | `activated_by/at`; event `recommendation.preset.activated`; version cũ cùng `lineage_id` → `RETIRED` |
| `PENDING_ACTIVATION` → `DRAFT` | Người duyệt (engine) → REC khi nhận `identity.approval.rejected` | Lý do bắt buộc (lưu `rejection_reason`) | Audit |
| `ACTIVE` → `RETIRED` | Organizer / Super Admin | Không phải preset mặc định cuối cùng của scope | Phiên đang mở giữ version (BR-REC-017) |
| `DRAFT` → `RETIRED` | Analyst | — | — |

Không hợp lệ: sửa nội dung preset `ACTIVE`/`RETIRED` (tạo version mới); `RETIRED` → `ACTIVE`; `DRAFT` → `ACTIVE` trực tiếp.
