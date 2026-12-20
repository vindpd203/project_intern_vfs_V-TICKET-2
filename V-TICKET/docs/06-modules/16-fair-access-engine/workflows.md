# Workflows — MOD-16 Fair Access Engine (FAE)

> Luồng liên module end-to-end (đặc tả v2 §VI): **WF07 (WF-GEN-007)** Tham gia phòng chờ — [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md); **WF26 (WF-GEN-026)** Phát hiện hành vi bất thường — [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md). Luồng nội bộ module dùng mã `WF-FAE-NNN` (không đổi).

## 1. Danh sách

| WF | Tên | Bao phủ kịch bản | Luồng end-to-end (đặc tả v2) |
|---|---|---|---|
| WF-FAE-001 | Vòng đời policy: cấu hình → mô phỏng → kích hoạt → đóng | thành công, hủy kích hoạt, hủy performance | WF05 (WF-GEN-005) Cấu hình và mở bán vé |
| WF-FAE-002 | Lottery commit-reveal end-to-end | thành công, entry ≤ cung, lỗi thực thi, hết hạn nhận quyền, hủy | WF07 (WF-GEN-007) |
| WF-FAE-003 | Xếp thứ tự admission FAE ↔ WRM | FIFO, Time Window, Priority, Hybrid, FAE lỗi (fallback) | WF07 (WF-GEN-007) |
| WF-FAE-004 | Quota reserve/release với BKG | thành công, hết quota, hold hết hạn, đối soát | WF11 (WF-GEN-011) Giữ ghế và giải phóng ghế |
| WF-FAE-005 | Tạm dừng khẩn cấp và tiếp tục | thành công, tự động theo `sales_paused` | WF07 (WF-GEN-007) |
| WF-FAE-006 | Đánh giá công bằng và kiểm toán sau đợt bán | báo cáo tạm, đóng băng, khiếu nại | WF30 (WF-GEN-030) Tổng kết sau sự kiện |
| WF-FAE-007 | Kiểm tra giới hạn, quyền mua và hạn chế khi vào hàng/giữ ghế | thành công, vượt hạn mức, hạn chế, cần xác minh, tái sử dụng quyền, hold hết hạn, FAE không phản hồi | WF07 (WF-GEN-007), WF11 (WF-GEN-011) |
| WF-FAE-008 | Phát hiện lạm dụng → chấm điểm → xác minh/hạn chế | tín hiệu luật, tín hiệu ML, tự động, Operator quyết định, hết hạn, consumer tồn đọng | WF26 (WF-GEN-026) |
| WF-FAE-009 | Khiếu nại và xem xét lại | chấp nhận, chấp nhận một phần, từ chối, xem xét lại, quá SLA, rút | WF26 (WF-GEN-026), WF29 (WF-GEN-029) |
| WF-FAE-010 | Công bố quy tắc và pre-queue trước giờ mở bán | công bố, sửa trước mốc, vi phạm mốc, pre-queue | WF05 (WF-GEN-005), WF07 (WF-GEN-007) |

---

## WF-FAE-001 — Vòng đời policy

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Analyst, System |
| Trigger | Organizer tạo policy cho `sales_phase` |
| Input | `salesPhaseId`, `strategy`, `config`, `quotaBuckets[]` |
| Output | Policy `CLOSED` + báo cáo công bằng đóng băng |
| DB changes | `access_policies` (INSERT, UPDATE status/version), `quota_buckets` (INSERT), `lottery_draws` (INSERT khi kích hoạt Lottery) |
| Events | `access.policy.activated`, `access.policy.deactivated`, `access.policy.closed` |

```mermaid
flowchart TD
    A["Organizer tạo DRAFT"] --> B["Sửa config (If-Match version)"]
    B --> C{"Weighted hoặc Hybrid?"}
    C -->|Có| D["Mô phỏng MOD-19 (WF qua UC-FAE-009)"]
    C -->|Không| E["Kích hoạt"]
    D --> E
    E --> F{"Validate + không trùng phase + mô phỏng ≤ 7 ngày"}
    F -->|Lỗi| B
    F -->|OK| G["Sinh seed, công bố commitment, SCHEDULED"]
    G --> H{"Trước giờ mở bán, Organizer hủy kích hoạt?"}
    H -->|Có| I["DRAFT, commitment REVOKED công khai"]
    I --> B
    H -->|Không| J["catalog.performance.sales_opened: ACTIVE"]
    J --> K["catalog.performance.sales_closed: CLOSED, đóng băng fairness_report"]
    G --> X["catalog.performance.cancelled: CANCELLED"]
    J --> X
```

| Nhánh | Xử lý |
|---|---|
| Thất bại validate | Trả lỗi cụ thể (`FAE_POLICY_INVALID`, `FAE_QUOTA_CAPACITY_EXCEEDED`, `FAE_STAGE_LIMIT_EXCEEDED`, `FAE_SIMULATION_REQUIRED`, `FAE_POLICY_CONFLICT`), policy giữ DRAFT |
| Hủy | Performance bị hủy → policy `CANCELLED`, draw `CANCELLED`, entry nhận thông báo |
| Phục hồi | Consumer event idempotent theo `eventId`; nhận lại `sales_opened` khi đã `ACTIVE` → bỏ qua |

## WF-FAE-002 — Lottery commit-reveal end-to-end

| Mục | Nội dung |
|---|---|
| Actor | Customer, Organizer, Operator, System, MOD-05 WRM, MOD-04 BKG |
| Trigger | Policy Lottery được kích hoạt |
| Input | Seed (sinh nội bộ), entries |
| Output | Entry `CLAIMED`/`FORFEITED`/`NOT_SELECTED`; draw `COMPLETED` |
| DB changes | `lottery_draws` (status, `entries_hash`, `revealed_seed`, `result_hash`), `draw_entries` (status, `rank`, `claim_deadline`) |
| Events | `access.draw.registration_closed`, `access.draw.completed` (canonical), `access.entry.excluded`, `access.entry.promoted` |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant FAE as FAE
    participant CU as Customer
    participant OP as Operator
    participant OB as Outbox
    participant WRM as WRM
    participant BKG as BKG
    ORG->>FAE: Kích hoạt policy LOTTERY
    FAE->>FAE: seed = CSPRNG(256), lưu mã hóa
    FAE-->>CU: Công bố seedCommitment
    CU->>FAE: Đăng ký entry (Idempotency-Key)
    OP->>FAE: Loại entry bot (trước khi bốc)
    FAE->>FAE: Đóng đăng ký, chốt entriesHash
    FAE-->>CU: Công bố entriesHash
    ORG->>FAE: Thực thi bốc thăm
    FAE->>FAE: key = f(seed, entryId, weight), chọn đến hết cung
    ORG->>FAE: Công bố
    FAE->>FAE: Reveal seed, khóa kết quả
    FAE->>OB: access.draw.completed
    OB->>WRM: Danh sách WON theo rank
    WRM->>CU: Admission token trong claimDeadline
    CU->>BKG: Giữ ghế, thanh toán
    BKG->>OB: booking.order.paid
    OB->>FAE: Entry CLAIMED
```

| Nhánh | Xử lý |
|---|---|
| Thay thế | Entry hợp lệ ≤ cung → tất cả `WON` (EC-FAE-001); 0 entry → draw `COMPLETED`, vé chuyển stage kế hoặc bán thường (EC-FAE-002) |
| Thất bại | Thực thi lỗi → transaction rollback, draw vẫn `REGISTRATION_CLOSED`, Operator retry cùng seed (PERM-FAE-009) |
| Hết hạn | Job mỗi phút: `WON` quá `claim_deadline` → `FORFEITED`, đôn `WAITLISTED` có `rank` nhỏ nhất (BR-FAE-013), phát `access.entry.promoted` |
| Hủy | Performance hủy trước `PUBLISHED` → draw `CANCELLED`, seed **vẫn reveal** để chứng minh không bị lạm dụng |
| Phục hồi | Không giải mã được seed → không sinh seed mới; giữ trạng thái, escalation (EC-FAE-003) |
| Kết thúc | Hết claim window của `WAITLISTED` cuối hoặc hết vé → `WAITLISTED` còn lại → `NOT_SELECTED`, draw `COMPLETED` |

## WF-FAE-003 — Xếp thứ tự admission FAE ↔ WRM

| Mục | Nội dung |
|---|---|
| Actor | MOD-05 WRM, FAE |
| Trigger | `queue.entry.joined`; chu kỳ admission của WRM |
| Input | `{salesPhaseId, userId, queueEntryId, joinedAt}`; `{batchSize, backlogByClass}` |
| Output | `{class, orderingKey}`; `{allocations: {class: n}, admissionAllowed}` |
| DB changes | FAE không ghi; đọc `access_policies` (cache trong tiến trình, invalidate qua event) |
| Events | Không phát event mới; WRM phát `queue.entry.admitted` |

```mermaid
sequenceDiagram
    participant WRM as WRM
    participant FAE as FAE
    WRM->>FAE: getOrderingKey(entry)
    alt Policy FIFO
        FAE-->>WRM: GENERAL, joinedAtMicros:entryId
    else Time Window, trong cửa sổ
        FAE-->>WRM: GENERAL, 0:HMAC(windowSeed, userId)
    else Priority
        FAE-->>WRM: class theo cờ ACC đã xác minh, key FIFO
    else Hybrid
        FAE-->>WRM: stageOrder:keyCủaStage
    end
    loop Mỗi chu kỳ admission
        WRM->>FAE: planAdmissionBatch(batchSize, backlog)
        FAE-->>WRM: allocations theo lớp, admissionAllowed
        WRM->>WRM: Admit top-key mỗi lớp
    end
```

| Nhánh | Xử lý |
|---|---|
| FAE lỗi/timeout 50 ms | WRM fallback FIFO, gắn `fallback=true`, cảnh báo Operator (BR-FAE-001) |
| Policy `PAUSED` | `admissionAllowed=false`, WRM giữ nguyên hàng đợi |
| Hybrid chuyển stage | `endCondition` thỏa → `access.policy.stage_advanced`; key stage sau luôn lớn hơn stage trước |

## WF-FAE-004 — Quota reserve/release với BKG

| Mục | Nội dung |
|---|---|
| Actor | MOD-04 BKG, FAE, job đối soát (MOD-14) |
| Trigger | BKG tạo/giải phóng/hết hạn hold |
| Input | `bucketId`, `quantity` |
| Output | `RESERVED` / `FAE_QUOTA_EXCEEDED` |
| DB changes | `quota_buckets.used` (UPDATE có điều kiện), cùng transaction với `seat_holds` |
| Events | `access.quota.released` (khi trả phần dư về GENERAL tại `releaseAt`) |

```mermaid
flowchart TD
    A["BKG bắt đầu transaction tạo hold"] --> B["UPDATE quota_buckets SET used = used + q WHERE id = b AND used + q <= capacity"]
    B --> C{"1 dòng bị ảnh hưởng?"}
    C -->|Có| D["Giữ ghế, COMMIT"]
    C -->|Không| E{"fallbackToGeneral?"}
    E -->|Có| F["Thử bucket GENERAL"]
    F --> C
    E -->|Không| G["ROLLBACK, FAE_QUOTA_EXCEEDED"]
    D --> H{"Hold RELEASED hoặc EXPIRED?"}
    H -->|Có| I["Cùng transaction: used = used - q"]
    H -->|CONVERTED| J["Giữ nguyên used (đã bán)"]
```

| Nhánh | Xử lý |
|---|---|
| Hết hạn quota | Tại `releaseAt`: `capacity_cohort := used`, phần dư cộng vào bucket GENERAL trong một transaction |
| Phục hồi | Job đối soát 5 phút: `used` so với Σ `quota_quantity` của hold `ACTIVE`/`PAYMENT_PENDING`/`CONVERTED` (đọc qua BKG); lệch → ghi cảnh báo + sửa bằng bản ghi audit (EC-FAE-011) |

## WF-FAE-005 — Tạm dừng khẩn cấp và tiếp tục

| Mục | Nội dung |
|---|---|
| Actor | Operator; System (khi `catalog.performance.sales_paused`) |
| Trigger | Sự cố hoặc event tạm dừng bán |
| Input | `reason`, `incidentRef?` |
| Output | Policy `PAUSED` → `ACTIVE` |
| DB changes | `access_policies.status`, `paused_reason`, `paused_at`, `paused_by` |
| Events | `access.policy.paused`, `access.policy.resumed` |

```mermaid
sequenceDiagram
    participant OP as Operator
    participant FAE as FAE
    participant WRM as WRM
    participant ORG as Organizer
    OP->>FAE: emergency-pause(reason)
    FAE->>FAE: Chuyển ACTIVE sang PAUSED, ghi audit
    FAE->>WRM: access.policy.paused (outbox)
    WRM->>WRM: Ngừng admit, giữ hàng đợi
    FAE-->>ORG: Thông báo ngay
    OP->>FAE: resume
    FAE->>WRM: access.policy.resumed
    WRM->>WRM: Tiếp tục admit theo thứ tự cũ
```

| Nhánh | Xử lý |
|---|---|
| Tạm dừng trong lúc thực thi bốc thăm | Thực thi là transaction ngắn; pause chỉ chặn admission, không hủy draw (EC-FAE-010) |
| Admission token đã phát | Do WRM quản lý; FAE không thu hồi |
| Lỗi outbox | Retry; WRM đồng thời kiểm tra `admissionAllowed` mỗi chu kỳ nên vẫn dừng kể cả khi event trễ |

## WF-FAE-006 — Đánh giá công bằng và kiểm toán sau đợt bán

| Mục | Nội dung |
|---|---|
| Actor | Analyst, Organizer, Admin, Customer |
| Trigger | `catalog.performance.sales_closed`; khiếu nại |
| Input | `policyId` |
| Output | `fairness_report` đóng băng; kết luận khiếu nại |
| DB changes | `access_policies.fairness_report` (ghi một lần khi `CLOSED`) |
| Events | `access.policy.closed` |

```mermaid
flowchart TD
    A["sales_closed"] --> B["Tổng hợp: WRM thời gian chờ, BKG đơn PAID theo cohort, draw_entries"]
    B --> C["Tính success rate, Jain index, exclusion rate, Spearman, chi-square"]
    C --> D["Ẩn cohort nhỏ hơn 20"]
    D --> E["Ghi fairness_report một lần"]
    F["Khiếu nại khách"] --> G["Admin xem audit trail"]
    G --> H["Tải gói kiểm chứng, tái lập kết quả"]
    H --> I{"Khớp resultHash?"}
    I -->|Khớp| J["Trả lời khách kèm hướng dẫn tự kiểm chứng"]
    I -->|Không khớp| K["Sự cố nghiêm trọng: báo MOD-12, không sửa kết quả"]
```

## WF-FAE-007 — Kiểm tra giới hạn, quyền mua và hạn chế khi vào hàng/giữ ghế

| Mục | Nội dung |
|---|---|
| Actor | Customer, MOD-05 WRM, MOD-04 BKG, FAE |
| Trigger | Khách vào phòng chờ; MOD-05 chuẩn bị cấp quyền truy cập; khách giữ ghế |
| Input | `userId`, `eventId`, `salesPhaseId`, `performanceId`, `quantity`, `queueEntryId`, `clusterHints`, `activeAdmissionsForUserInEvent` |
| Output | Vị trí/quyền truy cập/hold được chấp nhận, hoặc mã lỗi FAE cụ thể |
| DB changes | `access_positions` (INSERT), `purchase_allowance_usages` (UPDATE có điều kiện, cùng transaction hold), `purchase_entitlements.tickets_used`, `risk_signals` (khi bị chặn) |
| Events | Không event riêng cho lần chấp nhận; bị chặn → tín hiệu nội bộ (API-FAE-032) |
| Luồng end-to-end | WF07 (WF-GEN-007) [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md); WF11 (WF-GEN-011) [wf11-seat-hold-release.md](../../07-workflows/wf11-seat-hold-release.md) |

```mermaid
sequenceDiagram
    participant CU as Customer
    participant WRM as MOD-05 WRM
    participant FAE as FAE
    participant BKG as MOD-04 BKG
    CU->>WRM: Vào phòng chờ
    WRM->>FAE: getOrderingKey(entry, clusterHints)
    FAE-->>WRM: orderingKey, positionStatus hoặc FAE_ACCESS_RESTRICTED
    WRM->>FAE: checkSessionAdmission(activeAdmissions)
    FAE-->>WRM: allowed hoặc FAE_SESSION_LIMIT_EXCEEDED
    WRM-->>CU: Quyền truy cập trang đặt vé
    CU->>BKG: Giữ ghế (Idempotency-Key)
    BKG->>FAE: checkEligibility (cohort, quyền)
    BKG->>FAE: reservePurchaseAllowance(tx)
    alt Trong hạn mức, không hạn chế
        FAE-->>BKG: RESERVED, remaining
        BKG->>BKG: Ghế HELD, COMMIT
    else Vượt hạn mức hoặc bị hạn chế
        FAE-->>BKG: REJECTED + mã lỗi
        BKG->>BKG: ROLLBACK, ghế giữ AVAILABLE
        BKG-->>CU: Lỗi + liên kết SCR-FAE-016
    end
```

| Nhánh | Xử lý |
|---|---|
| Cần xác minh | `FAE_VERIFICATION_REQUIRED` + `challengeId` → khách hoàn tất trên SCR-FAE-016 rồi quay lại (WF-FAE-008) |
| Tái sử dụng quyền | `FAE_ACCESS_REUSE_DETECTED`, tín hiệu cho chủ quyền và người dùng quyền (BR-FAE-036) |
| Hết hạn | Hold `EXPIRED` → MOD-04 gọi `releasePurchaseAllowance` trong transaction hết hạn; `booking.hold.expired` cũng đi vào D2 |
| Thất bại | FAE timeout khi MOD-05 cấp quyền → MOD-05 áp mặc định 1 phiên/tài khoản (EC-FAE-026); kiểm tra hạn mức trong transaction hold không có fallback — lỗi thì hold bị từ chối (an toàn cho INV-009) |
| Phục hồi | Job đối soát 5 phút so `purchase_allowance_usages` với hold của MOD-04; lệch → sửa có audit |

## WF-FAE-008 — Phát hiện lạm dụng → chấm điểm → xác minh/hạn chế

| Mục | Nội dung |
|---|---|
| Actor | System (consumer), Operator, Customer, MOD-11 AIM, MOD-14 OPS |
| Trigger | Domain event (`booking.hold.*`, `booking.order.*`, `resale.listing.created`, `ml.anomaly.detected`, `identity.session.suspicious_login_detected`) hoặc tín hiệu đồng bộ |
| Input | Event/tín hiệu, `risk_rule_sets` ACTIVE |
| Output | Hồ sơ rủi ro, hạn chế (nếu có), thông báo cho khách |
| DB changes | `risk_signals` (INSERT), `risk_assessments` (INSERT/UPDATE), `access_restrictions` (INSERT/UPDATE) |
| Events | `access.risk.flagged`, `access.restriction.applied`, `access.restriction.lifted` |
| Luồng end-to-end | WF26 (WF-GEN-026) [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) — MOD-11 phát hiện bằng mô hình, FAE quyết định hạn chế trong phạm vi mua vé |

```mermaid
flowchart TD
    A["Event hoặc tín hiệu đồng bộ"] --> B{"Đã xử lý eventId?"}
    B -->|Có| Z["Bỏ qua (idempotent)"]
    B -->|Chưa| C["Bộ phát hiện D1 đến D5 theo bộ luật ACTIVE"]
    C --> D{"Vượt ngưỡng detector?"}
    D -->|Không| Z
    D -->|Có| E["INSERT risk_signals có bằng chứng"]
    E --> F["Tính điểm A9 (decay, trọng số)"]
    F --> G{"Mức điểm"}
    G -->|"LOW"| Z
    G -->|"MEDIUM"| H["Mở hồ sơ, access.risk.flagged, VERIFICATION_REQUIRED"]
    G -->|"HIGH hoặc CRITICAL"| I["Mở hồ sơ, HOLD_BLOCKED tối đa 24 giờ, hàng xét duyệt"]
    H --> J["MOD-14 thông báo khách (access.restriction.applied)"]
    I --> J
    I --> K["Operator xét SCR-FAE-013"]
    K --> L{"Quyết định"}
    L -->|"Bỏ qua"| M["Gỡ hạn chế tự động, DISMISSED"]
    L -->|"Hạn chế"| N["Hạn chế có thời hạn tối đa 30 ngày"]
    L -->|"Cần khóa tài khoản"| O["Đề nghị quy trình MOD-01 (ngoài FAE)"]
```

| Nhánh | Xử lý |
|---|---|
| Thành công | Khách vượt xác minh → `SATISFIED`, tiếp tục mua |
| Thay thế | MOD-11 chưa có (trước Phase 5) → chỉ bộ phát hiện luật |
| Thất bại | Consumer lỗi → hạn chế đã có vẫn thực thi từ DB; xử lý tồn đọng sau (EC-FAE-026) |
| Hết hạn | Job MOD-14 chuyển hạn chế `EXPIRED`, phát `access.restriction.lifted`; điểm decay → hồ sơ `CLOSED` |
| Hủy | `identity.user.locked` → hồ sơ đóng, xử lý tiếp ở MOD-01 |
| Phục hồi | Tín hiệu đến trễ sau khi vé phát hành → chỉ ảnh hưởng hành động mới (EC-FAE-020) |

## WF-FAE-009 — Khiếu nại và xem xét lại

| Mục | Nội dung |
|---|---|
| Actor | Customer, Operator, Admin, MOD-09 TKT (Customer Support), MOD-14 OPS |
| Trigger | Khách gửi khiếu nại về hạn chế/loại entry/hạ vị trí |
| Input | `subjectType`, `subjectId`, `statement`, `supportCaseId?` |
| Output | Khiếu nại kết thúc; hạn chế gỡ/rút ngắn/giữ; số liệu cảnh báo nhầm |
| DB changes | `access_appeals`, `access_restrictions` (`LIFTED`, `outcome`), `access_positions` (`DEMOTED → ACTIVE`) |
| Events | `access.appeal.submitted`, `access.appeal.resolved`, `access.restriction.lifted` |
| Luồng end-to-end | WF26 (WF-GEN-026); khi khiếu nại đi qua bộ phận hỗ trợ: WF29 (WF-GEN-029) [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md) để truy vết bằng MOD-20 |

```mermaid
sequenceDiagram
    participant CU as Customer
    participant FAE as FAE
    participant OP as Operator
    participant AD as Admin
    participant NC as MOD-14 Notification
    CU->>FAE: Gửi khiếu nại (Idempotency-Key)
    FAE->>NC: access.appeal.submitted
    OP->>FAE: Nhận xét duyệt (khác người ra quyết định gốc)
    alt Chấp nhận
        OP->>FAE: UPHELD
        FAE->>FAE: Gỡ hạn chế, FALSE_POSITIVE (cùng transaction)
    else Từ chối
        OP->>FAE: REJECTED
        CU->>FAE: Yêu cầu xem xét lại (một lần)
        AD->>FAE: Quyết định cuối
    end
    FAE->>NC: access.appeal.resolved
    NC-->>CU: Thông báo kết quả
```

| Nhánh | Xử lý |
|---|---|
| Hết hạn | Quá SLA 48 giờ → cảnh báo Operator trực, không tự chấp nhận (BR-FAE-033) |
| Hủy | Khách rút khi `SUBMITTED` |
| Thất bại | Người xét vi phạm tách nhiệm vụ → `FAE_REVIEWER_CONFLICT` |
| Phục hồi | Kết quả bốc thăm đã chốt không đổi; chỉ gỡ hạn chế cho đợt sau (EC-FAE-021) |

## WF-FAE-010 — Công bố quy tắc và pre-queue trước giờ mở bán

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Guest/Customer, MOD-02 EVT, MOD-05 WRM, MOD-14 OPS |
| Trigger | Organizer công bố access policy/giới hạn mua; đến `preQueueOpensAt` |
| Input | Access policy (`preQueueOpensAt`, `windowSeconds`), `purchase_limit_policies`, quyền mua theo cohort |
| Output | Trang quy tắc phiên bản N; thứ tự ngẫu nhiên công bố tại `T0` |
| DB changes | `access_policies` (`rules_version`, `pre_queue_opens_at`), `purchase_limit_policies` (`PUBLISHED`) |
| Events | `access.rules.published`, `access.policy.activated` |
| Luồng end-to-end | WF05 (WF-GEN-005) [wf05-sales-configuration.md](../../07-workflows/wf05-sales-configuration.md); WF07 (WF-GEN-007) [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md) |

```mermaid
flowchart TD
    A["Organizer công bố quy tắc (T0 trừ 24 giờ trở về trước)"] --> B["rulesVersion tăng, access.rules.published"]
    B --> C["SCR-FAE-018 hiển thị quy tắc, commitment"]
    C --> D{"Sửa trước mốc công khai?"}
    D -->|Có| B
    D -->|"Sau mốc"| E["FAE_RULES_LEAD_TIME_VIOLATED, giữ phiên bản cũ"]
    C --> F["preQueueOpensAt: MOD-05 mở phòng chờ"]
    F --> G["Khách vào: trạng thái đang chờ bốc thăm thứ tự"]
    G --> H["T0 cộng W: chốt tập vào, key HMAC(windowSeed, userId)"]
    H --> I["Reveal windowSeed, MOD-05 hiển thị vị trí, admit theo key"]
```

| Nhánh | Xử lý |
|---|---|
| Thay thế | Không cấu hình pre-queue → Time Window bắt đầu từ `T0` như cũ |
| Thất bại | Vi phạm mốc công khai → giữ phiên bản cũ; Organizer dời giờ mở bán ở MOD-02 nếu cần thay đổi |
| Hủy | Suất diễn hủy → policy `CANCELLED`, seed vẫn reveal (BR-FAE-004) |
