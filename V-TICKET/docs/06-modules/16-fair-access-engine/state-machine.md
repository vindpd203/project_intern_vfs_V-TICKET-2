# State Machines — MOD-16 Fair Access Engine (FAE)

> Access Policy và Lottery Draw đã được ghi nhận ở [domain-model.md §7](../../08-system-design/domain-model.md#7-bổ-sung-từ-tài-liệu-module-20122026) mức đề xuất; nguồn chi tiết là file này. Các máy trạng thái §5–§11 được bổ sung khi đồng bộ đặc tả v2 (§16.1–16.4) và cần ghi thêm vào domain-model §7. Mỗi aggregate có vòng đời độc lập.
> Đợt bán (`sales_phases`) của MOD-02 phát `catalog.sales_phase.opened/closed` (đặc tả v2); FAE dùng các event này thay cho `catalog.performance.sales_opened/closed` khi policy gắn với một đợt không trùng giờ mở bán của suất diễn.

## 1. Access Policy (`access_policies`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SCHEDULED: activate
    SCHEDULED --> DRAFT: deactivate
    SCHEDULED --> ACTIVE: sales_phase_opened
    ACTIVE --> PAUSED: emergency_pause
    PAUSED --> ACTIVE: resume
    ACTIVE --> CLOSED: sales_phase_closed
    PAUSED --> CLOSED: sales_phase_closed
    DRAFT --> CANCELLED: performance_cancelled
    SCHEDULED --> CANCELLED: performance_cancelled
    ACTIVE --> CANCELLED: performance_cancelled
    PAUSED --> CANCELLED: performance_cancelled
    CLOSED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | PERM-FAE-002; phase chưa bắt đầu | audit |
| DRAFT | SCHEDULED | Organizer | Validate đủ; BR-FAE-002; BR-FAE-016 | Sinh seed + commitment; tạo `lottery_draws` nếu Lottery; `access.policy.activated` |
| SCHEDULED | DRAFT | Organizer | `now < sales_phase.starts_at` | Commitment `REVOKED`; `access.policy.deactivated` |
| SCHEDULED | ACTIVE | System | `catalog.sales_phase.opened` của phase (hoặc `catalog.performance.sales_opened` khi phase mở cùng suất diễn) | Warm cache cho WRM; khóa `purchase_limit_policies` của sự kiện (§5) |
| ACTIVE | PAUSED | Operator / System | `reason` bắt buộc (BR-FAE-019) hoặc `catalog.performance.sales_paused` | `access.policy.paused`; MOD-14 thông báo Organizer |
| PAUSED | ACTIVE | Operator / System | Không đổi `config` | `access.policy.resumed` |
| ACTIVE/PAUSED | CLOSED | System | `catalog.sales_phase.closed` hoặc `catalog.performance.sales_closed` | Đóng băng `fairness_report` (gồm chỉ số mở rộng BR-FAE-039); `access.policy.closed`; `access_positions` → `ENDED` |
| * (chưa kết thúc) | CANCELLED | System | `catalog.performance.cancelled` | Hủy draw, thông báo entry |

**Chuyển không hợp lệ (bị chặn với mọi role):** ACTIVE→DRAFT, PAUSED→DRAFT, CLOSED→bất kỳ, sửa `config` ngoài DRAFT (`FAE_POLICY_LOCKED`), SCHEDULED→DRAFT sau giờ mở bán.
**Recovery:** consumer event idempotent; nếu bỏ lỡ `sales_opened`, WRM vẫn gọi API-FAE-020 → FAE tự đối chiếu trạng thái performance (đọc MOD-02) và chuyển `ACTIVE`.

## 2. Lottery Draw (`lottery_draws`)

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED
    SCHEDULED --> REGISTRATION_OPEN: registration_opens_at
    REGISTRATION_OPEN --> REGISTRATION_CLOSED: close_registration
    REGISTRATION_CLOSED --> DRAWN: execute
    DRAWN --> PUBLISHED: publish
    PUBLISHED --> COMPLETED: claim_finished
    SCHEDULED --> CANCELLED: cancel
    REGISTRATION_OPEN --> CANCELLED: cancel
    REGISTRATION_CLOSED --> CANCELLED: cancel
    DRAWN --> CANCELLED: cancel
    COMPLETED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | SCHEDULED | System | Policy kích hoạt | `seed_encrypted`, `seed_commitment`, `drawSalt` |
| SCHEDULED | REGISTRATION_OPEN | System (scheduler) | `now ≥ registration_opens_at` | — |
| REGISTRATION_OPEN | REGISTRATION_CLOSED | Organizer / System | `now ≥ registration_closes_at` hoặc đóng sớm thủ công (chỉ khi đã công bố giờ đóng sớm ≥ 1 giờ) | Chốt entry, tính `weight`, `entries_hash` |
| REGISTRATION_CLOSED | DRAWN | Organizer / System; Operator retry | Seed giải mã được; không entry nào đang chờ loại | `rank`, `outcome` tạm, `result_hash` |
| DRAWN | PUBLISHED | Organizer / System | — | Reveal seed + drawSalt; `access.draw.completed`; khóa kết quả (BR-FAE-005) |
| PUBLISHED | COMPLETED | System | Hết vé hoặc hết hạn nhận quyền của mọi `WON` | `WAITLISTED` → `NOT_SELECTED` |
| * (trước PUBLISHED) | CANCELLED | System | Performance/policy hủy | **Vẫn reveal seed** |

**Không hợp lệ:** PUBLISHED→DRAWN, PUBLISHED→CANCELLED (đã công bố thì hủy xử lý ở cấp vé/đơn), DRAWN→REGISTRATION_OPEN, thực thi lại với seed khác.
**Recovery:** thực thi trong một transaction; lỗi → giữ `REGISTRATION_CLOSED`; retry tất định cho cùng `result_hash`.

## 3. Draw Entry (`draw_entries`)

```mermaid
stateDiagram-v2
    [*] --> REGISTERED
    REGISTERED --> WITHDRAWN: withdraw
    REGISTERED --> EXCLUDED: exclude
    REGISTERED --> WON: draw_selected
    REGISTERED --> WAITLISTED: draw_not_selected
    WON --> CLAIMED: order_paid
    WON --> FORFEITED: claim_deadline_passed
    WAITLISTED --> WON: promoted
    WAITLISTED --> NOT_SELECTED: draw_completed
    REGISTERED --> CANCELLED: draw_cancelled
    WITHDRAWN --> [*]
    EXCLUDED --> [*]
    CLAIMED --> [*]
    FORFEITED --> [*]
    NOT_SELECTED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | REGISTERED | Customer | BR-FAE-006, BR-FAE-014, draw `REGISTRATION_OPEN` | audit |
| REGISTERED | WITHDRAWN | Customer | Draw `REGISTRATION_OPEN` | Cho phép đăng ký lại (entry mới) |
| REGISTERED | EXCLUDED | Operator / System | BR-FAE-007 | Thông báo + kênh khiếu nại; `access.entry.excluded` |
| REGISTERED | WON / WAITLISTED | System | Thực thi draw | `rank`; `claim_deadline` cho WON (hiệu lực khi PUBLISHED) |
| WON | CLAIMED | System | `booking.order.paid` của user cho performance, trước `claim_deadline` | — |
| WON | FORFEITED | System | Quá `claim_deadline` | Đôn entry kế tiếp |
| WAITLISTED | WON | System | Có suất trống; `rank` nhỏ nhất | `access.entry.promoted`, `claim_deadline` mới |
| WAITLISTED | NOT_SELECTED | System | Draw `COMPLETED` | Thông báo |

**Không hợp lệ:** đổi `rank`/`weight` sau `DRAWN`; EXCLUDED sau `DRAWN`; FORFEITED→WON; CLAIMED→bất kỳ (hoàn vé không trả lại suất lottery).

## 4. Quota Bucket (`quota_buckets`)

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> RELEASED: release_at_reached
    OPEN --> CLOSED: sales_closed
    RELEASED --> CLOSED: sales_closed
    CLOSED --> [*]
```

| Từ | Đến | Guard | Side effects |
|---|---|---|---|
| OPEN | RELEASED | `now ≥ release_at`; bucket không phải GENERAL | `capacity := used`, cộng phần dư vào GENERAL cùng transaction; `access.quota.released` |
| OPEN/RELEASED | CLOSED | `sales_closed` | Ngừng nhận reserve |

**Bất biến:** `0 ≤ used ≤ capacity` (BR-FAE-011 / INV-009).

## 5. Purchase Limit Policy (`purchase_limit_policies`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PUBLISHED: publish
    PUBLISHED --> PUBLISHED: republish
    PUBLISHED --> LOCKED: first_sales_phase_opened
    DRAFT --> LOCKED: first_sales_phase_opened
    LOCKED --> ARCHIVED: event_completed
    ARCHIVED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | PERM-FAE-018 | audit |
| DRAFT | PUBLISHED | Organizer | Validate (validations §5); trước mốc công khai (BR-FAE-037) | `rulesVersion++`, `access.rules.published` |
| PUBLISHED | PUBLISHED | Organizer | Như trên, `If-Match` | `version++`, `rulesVersion++`, lịch sử công khai |
| DRAFT/PUBLISHED | LOCKED | System | `catalog.sales_phase.opened` đầu tiên của sự kiện | DRAFT chưa công bố → hệ thống dùng mặc định nền tảng và ghi cảnh báo cho Organizer |
| LOCKED | ARCHIVED | System | `catalog.event.completed` / `catalog.event.archived` | — |

**Không hợp lệ:** LOCKED → DRAFT/PUBLISHED; sửa giới hạn khi LOCKED (`FAE_LIMITS_LOCKED`, mọi role).

## 6. Purchase Entitlement (`purchase_entitlements`)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> EXHAUSTED: tickets_used_reached
    ACTIVE --> REVOKED: revoke
    ACTIVE --> EXPIRED: valid_until_passed
    EXHAUSTED --> ACTIVE: hold_released
    EXHAUSTED --> [*]
    REVOKED --> [*]
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | ACTIVE | Organizer | PERM-FAE-020; đợt chưa mở | audit |
| ACTIVE | EXHAUSTED | System | `tickets_used = max_tickets` (trong transaction hold) | — |
| EXHAUSTED | ACTIVE | System | Hold dùng quyền `RELEASED`/`EXPIRED` | — |
| ACTIVE | REVOKED | Organizer | Lý do; hold đã tạo không bị ảnh hưởng | audit |
| ACTIVE | EXPIRED | System | `now > valid_until` hoặc `catalog.sales_phase.closed` | — |

## 7. Access Position (`access_positions`)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    [*] --> DEMOTED
    ACTIVE --> ENDED: queue_left_or_phase_closed
    DEMOTED --> ACTIVE: appeal_upheld
    DEMOTED --> ENDED: phase_closed
    ENDED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | ACTIVE | System (API-FAE-020) | Cụm chưa có vị trí `ACTIVE` trong đợt | — |
| — | DEMOTED | System | Cụm đã có vị trí `ACTIVE`, `clusterPolicy=DEMOTE` | Tín hiệu `MULTI_ACCOUNT_POSITION` |
| DEMOTED | ACTIVE | Operator (khiếu nại `UPHELD`) | Đợt chưa đóng; vị trí `ACTIVE` khác của cụm đã `ENDED` hoặc được xác nhận khác người | Key mới theo chiến lược của đợt (không lấy lại thứ hạng đã mất) |
| ACTIVE/DEMOTED | ENDED | System | `queue.entry.expired`, rời hàng, đợt đóng | Xóa `device_hashes` khi đợt đóng |

## 8. Risk Assessment (`risk_assessments`)

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> UNDER_REVIEW: claim
    OPEN --> ACTIONED: auto_action
    UNDER_REVIEW --> ACTIONED: decide_restrict
    UNDER_REVIEW --> DISMISSED: decide_dismiss
    ACTIONED --> UNDER_REVIEW: claim
    ACTIONED --> CLOSED: restrictions_ended
    DISMISSED --> CLOSED: auto_close
    OPEN --> CLOSED: score_decayed
    CLOSED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | OPEN | System | Điểm ≥ `MEDIUM` lần đầu (BR-FAE-030) | `access.risk.flagged` |
| OPEN | ACTIONED | System | Hành động tự động theo mức (BR-FAE-031) | Tạo hạn chế, `access.restriction.applied` |
| OPEN/ACTIONED | UNDER_REVIEW | Operator | PERM-FAE-022; `If-Match` | `assigned_to` |
| UNDER_REVIEW | ACTIONED / DISMISSED | Operator | Lý do ≥ 20 ký tự | Hạn chế tạo/gỡ; audit mức cao |
| ACTIONED | CLOSED | System | Không còn hạn chế `ACTIVE` và điểm < `MEDIUM` | — |
| OPEN | CLOSED | System | Điểm decay < `MEDIUM`, không hạn chế; hoặc `identity.user.locked` | — |

**Không hợp lệ:** CLOSED → bất kỳ (tín hiệu mới vượt ngưỡng mở hồ sơ **mới**); sửa `score` thủ công.

## 9. Access Restriction (`access_restrictions`)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> SATISFIED: verification_passed
    ACTIVE --> LIFTED: lift_or_appeal_upheld
    ACTIVE --> EXPIRED: expires_at_reached
    SATISFIED --> [*]
    LIFTED --> [*]
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | ACTIVE | System / Operator | BR-FAE-031, BR-FAE-032 | `access.restriction.applied` (MOD-14 thông báo) |
| ACTIVE | SATISFIED | Customer | Chỉ `VERIFICATION_REQUIRED`; trả lời thử thách đúng | `access.restriction.lifted` (`SATISFIED`) |
| ACTIVE | LIFTED | Operator / Admin | PERM-FAE-023 hoặc khiếu nại `UPHELD` | `outcome=FALSE_POSITIVE` khi do khiếu nại; `access.restriction.lifted` |
| ACTIVE | EXPIRED | System (job MOD-14) | `now ≥ expires_at` | `access.restriction.lifted` (`EXPIRED`) |

**Không hợp lệ:** gia hạn `expires_at` (phải tạo hạn chế mới có lý do); SATISFIED/LIFTED/EXPIRED → ACTIVE. Ngoại lệ ghi nhận: khiếu nại `UPHELD` sau khi hạn chế đã `EXPIRED` chỉ cập nhật `outcome`.

## 10. Access Appeal (`access_appeals`)

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> WITHDRAWN: withdraw
    SUBMITTED --> UNDER_REVIEW: claim
    UNDER_REVIEW --> UPHELD: uphold
    UNDER_REVIEW --> PARTIALLY_UPHELD: partially_uphold
    UNDER_REVIEW --> REJECTED: reject
    REJECTED --> ESCALATED: request_rereview
    ESCALATED --> UPHELD: admin_uphold
    ESCALATED --> PARTIALLY_UPHELD: admin_partially_uphold
    ESCALATED --> FINAL_REJECTED: admin_reject
    UPHELD --> [*]
    PARTIALLY_UPHELD --> [*]
    FINAL_REJECTED --> [*]
    WITHDRAWN --> [*]
    REJECTED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | SUBMITTED | Customer | BR-FAE-033 | `access.appeal.submitted` |
| SUBMITTED | WITHDRAWN | Customer | — | — |
| SUBMITTED | UNDER_REVIEW | Operator | BR-FAE-034 | `reviewer_id` |
| UNDER_REVIEW | UPHELD / PARTIALLY_UPHELD / REJECTED | Operator | Lý do ≥ 20 ký tự | Gỡ/rút ngắn hạn chế, khôi phục vị trí đợt chưa đóng, `FALSE_POSITIVE`; `access.appeal.resolved` |
| REJECTED | ESCALATED | Customer | `escalation_count = 0`, trong 7 ngày | `access.appeal.submitted` |
| ESCALATED | UPHELD / PARTIALLY_UPHELD / FINAL_REJECTED | Admin | Khác người xét lần 1 | `access.appeal.resolved` |
| REJECTED | (kết thúc) | System | Hết 7 ngày không yêu cầu xem xét lại | — |

**Không hợp lệ:** xem xét lại lần 2; quyết định khi chưa nhận việc; UPHELD làm thay đổi `rank`/`outcome` bốc thăm đã chốt (BR-FAE-005).

## 11. Risk Rule Set (`risk_rule_sets`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> ACTIVE: activate
    ACTIVE --> RETIRED: newer_activated
    RETIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Admin / Super Admin | PERM-FAE-029 | audit (diff với ACTIVE) |
| DRAFT | ACTIVE | Admin (≠ người tạo) / Super Admin | Validate (validations §7) | Phiên bản ACTIVE cũ → RETIRED cùng transaction; làm mới cache bộ phát hiện |
| ACTIVE | RETIRED | System | Có phiên bản mới ACTIVE | Quyết định cũ giữ `rule_set_id` cũ (BR-FAE-029) |
