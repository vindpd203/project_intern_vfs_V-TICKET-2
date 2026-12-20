# Validations — MOD-16 Fair Access Engine (FAE)

> Tầng: **FE** = Frontend (Zod, phản hồi tức thì), **BE** = Backend API (Zod schema dùng chung), **BIZ** = Domain/business rule, **DB** = constraint/trigger. Thông báo lỗi tiếng Việt, mã lỗi kèm theo.

## 1. Cấu hình policy (API-FAE-001/003)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `salesPhaseId` | uuid | Có | — | — | Thuộc tổ chức của Organizer; phase chưa bắt đầu | "Đợt mở bán không hợp lệ hoặc đã bắt đầu" (`FAE_POLICY_LOCKED`) | BE, BIZ |
| `strategy` | enum | Có | — | — | `FIFO`,`LOTTERY`,`WEIGHTED_LOTTERY`,`TIME_WINDOW`,`PRIORITY`,`HYBRID` | "Chiến lược không được hỗ trợ" (`FAE_POLICY_INVALID`) | FE, BE, DB |
| `config.windowSeconds` | int | TIME_WINDOW | 60 | 3600 | BR-FAE-009 | "Cửa sổ phải từ 1 đến 60 phút" | FE, BE |
| `config.registrationOpensAt` / `ClosesAt` / `resultsPublishAt` | datetime | LOTTERY* | now + 1h | trước giờ mở bán của phase | `opens < closes ≤ publish`; đóng ≥ 1h sau mở | "Mốc thời gian bốc thăm không hợp lệ" | FE, BE, DB |
| `config.ticketSupply` | int | LOTTERY* | 1 | Σ sức chứa tier của phase | | "Số vé cho bốc thăm vượt sức chứa" (`FAE_QUOTA_CAPACITY_EXCEEDED`) | BE, BIZ |
| `config.weightRules[]` | array | WEIGHTED | 1 | 5 phần tử | `weight ∈ [1, fae.lottery.max_weight]`, bước 0,1; `source ∈ {MEMBER_TIER, PREVIOUS_LOSS}` | "Trọng số phải từ 1 đến {max}" (`FAE_POLICY_INVALID`) | FE, BE, BIZ |
| `config.classes[]` | array | PRIORITY | 2 | 4 | Tên lớp duy nhất; `share ∈ (0,1]`; Σ share = 1; `GENERAL` bắt buộc, share ≥ `fae.priority_min_general_share` | "Tổng tỉ lệ phải bằng 100% và lớp phổ thông ≥ 20%" | FE, BE, BIZ |
| `config.classes[].eligibility` | enum | PRIORITY | — | — | `ACCESSIBILITY_VERIFIED`, `MEMBER_TIER_AT_LEAST:<tier>`, `ALL` | "Điều kiện lớp không hợp lệ" | BE |
| `config.stages[]` | array | HYBRID | 2 | 3 | Không lồng HYBRID; stage cuối không cần `endCondition`, các stage khác bắt buộc; stage đầu ≠ FIFO | "Tối đa 3 giai đoạn" (`FAE_STAGE_LIMIT_EXCEEDED`) | FE, BE, BIZ |
| `quotaBuckets[].capacity` | int | Khi có quota | 0 | sức chứa tier | Σ theo tier ≤ sức chứa tier (INV-009) | "Tổng hạn ngạch vượt sức chứa hạng vé" (`FAE_QUOTA_CAPACITY_EXCEEDED`) | FE, BE, BIZ, DB |
| `quotaBuckets[].cohort` | string | Có | 1 | 32 | `^[A-Z][A-Z0-9_]*$`; duy nhất mỗi tier; đúng 1 `GENERAL`/tier | "Cohort trùng hoặc thiếu GENERAL" | BE, DB |
| `quotaBuckets[].releaseAt` | datetime | Không (GENERAL: cấm) | giờ mở bán | trước giờ đóng bán | | "Thời điểm trả hạn ngạch không hợp lệ" | BE |
| `If-Match` | int | PATCH | 1 | — | = `version` hiện tại | "Chính sách đã bị người khác sửa, vui lòng tải lại" (`FAE_VERSION_CONFLICT`) | BE, DB |

\* LOTTERY áp dụng cho cả `WEIGHTED_LOTTERY` và stage lottery trong HYBRID.

## 2. Đăng ký lottery (API-FAE-009)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `requestedQuantity` | int | Có | 1 | `order.max_tickets` (6) | BR-FAE-014 | "Số vé từ 1 đến 6" (`FAE_INVALID_QUANTITY`) | FE, BE, DB |
| `Idempotency-Key` | string | Có | 16 | 64 | `^[A-Za-z0-9-_]+$` | "Thiếu Idempotency-Key" (`GEN_IDEMPOTENCY_KEY_REQUIRED`) | BE |
| Người dùng | — | — | — | — | Email + điện thoại đã xác minh; không khóa | "Vui lòng xác minh số điện thoại để đăng ký" (`FAE_NOT_ELIGIBLE`) | BIZ |
| Trùng | — | — | — | — | BR-FAE-006 | "Bạn đã đăng ký đợt bốc thăm này" (`FAE_DUPLICATE_ENTRY`) | BIZ, DB |
| Thời điểm | — | — | — | — | Draw `REGISTRATION_OPEN` (thời gian DB) | "Đã hết thời gian đăng ký" (`FAE_REGISTRATION_CLOSED`) | BIZ |

## 3. Vận hành

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `reason` (pause) | string | Có | 20 | 500 ký tự | Không chỉ khoảng trắng | "Lý do tạm dừng tối thiểu 20 ký tự" (`FAE_REASON_REQUIRED`) | FE, BE |
| `incidentRef` | uuid | Không | — | — | Tồn tại trong `incidents` (MOD-12) nếu có | "Mã sự cố không tồn tại" | BE |
| `reason` (exclusion) | enum | Có | — | — | 4 giá trị | "Chọn lý do loại" (`FAE_REASON_REQUIRED`) | FE, BE |
| `evidenceRef` | string | Có trừ `ACCOUNT_LOCKED` | 1 | 500 | | "Cần bằng chứng" (`FAE_REASON_REQUIRED`) | BE |
| `population.size` | int | Có | 100 | 1.000.000 | | "Quy mô mô phỏng 100–1.000.000" (`FAE_SIMULATION_INVALID`) | FE, BE |
| `population.botRatio` | number | Có | 0 | 0,9 | | "Tỉ lệ bot 0–90%" | FE, BE |
| `policyIds` | uuid[] | Có | 1 | 4 | Cùng tổ chức | "Chọn 1–4 chính sách" | FE, BE |
| `seed` | string | Có | 1 | 64 | | "Cần seed để tái lập" | FE, BE |

## 4. Ràng buộc database (tóm tắt)

| Bảng | Ràng buộc |
|---|---|
| `access_policies` | Partial unique `sales_phase_id` khi hiệu lực; CHECK `strategy`, `status`; trigger chặn sửa `config` ngoài DRAFT |
| `lottery_draws` | CHECK mốc thời gian; trigger bất biến cột kết quả sau PUBLISHED |
| `draw_entries` | Partial unique `(draw_id, user_id)`; CHECK `requested_quantity`, `weight ≥ 1`; CHECK `EXCLUDED ⇒ excluded_reason`; unique `(user_id, idempotency_key)` |
| `quota_buckets` | `CHECK (used >= 0 AND used <= capacity)`; unique `(access_policy_id, ticket_tier_id, cohort)` |
| `purchase_limit_policies` | Unique `(event_id)`; CHECK các giới hạn > 0, `max_tickets_per_performance ≤ max_tickets_per_event`; trigger chặn UPDATE giới hạn khi `LOCKED` |
| `purchase_allowance_usages` | PK `(limit_policy_id, user_id, scope_key)`; `CHECK (tickets_used >= 0 AND active_holds >= 0 AND orders_used >= 0)`; UPDATE có điều kiện theo giới hạn |
| `purchase_entitlements` | Partial unique `(sales_phase_id, user_id, cohort) WHERE status <> 'REVOKED'`; `CHECK (tickets_used <= max_tickets)` |
| `access_positions` | Partial unique `(sales_phase_id, cluster_key) WHERE status = 'ACTIVE'`; unique `(sales_phase_id, user_id)` |
| `risk_signals` | Append-only (DB role chỉ INSERT/SELECT); CHECK `detector`, `severity` 1..5 |
| `risk_assessments` | Partial unique `(user_id, event_id) WHERE status IN ('OPEN','UNDER_REVIEW','ACTIONED')`; CHECK `score` 0..100 |
| `access_restrictions` | `CHECK (expires_at > created_at AND expires_at <= created_at + interval '30 days')`; CHECK `type`, `scope`, `status` |
| `access_appeals` | Partial unique `(subject_type, subject_id) WHERE status IN ('SUBMITTED','UNDER_REVIEW','ESCALATED')`; unique `(user_id, idempotency_key)`; CHECK `escalation_count <= 1` |
| `risk_rule_sets` | Partial unique `(status) WHERE status = 'ACTIVE'`; lưu `created_by`, `activated_by` để domain kiểm tra tách nhiệm vụ (PERM-FAE-029) |

## 5. Giới hạn mua, giữ ghế, phiên đồng thời (API-FAE-024)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `maxTicketsPerAccountPerPerformance` | int | Có | 1 | trần nền tảng | ≤ `maxTicketsPerAccountPerEvent` | "Giới hạn theo suất không được lớn hơn giới hạn theo sự kiện" (`FAE_POLICY_INVALID`) | FE, BE, DB |
| `maxTicketsPerAccountPerEvent` | int | Có | 1 | trần nền tảng | BR-FAE-023 | "Giới hạn vé mỗi sự kiện vượt mức cho phép của nền tảng" (`FAE_POLICY_INVALID`) | FE, BE |
| `maxOrdersPerAccountPerEvent` | int | Có | 1 | 20 | | "Số đơn tối đa 1–20" | FE, BE |
| `maxActiveHoldsPerAccount` | int | Có | 1 | 3 | BR-FAE-025 | "Số lượt giữ ghế đồng thời 1–3" | FE, BE |
| `maxHoldAttemptsPerWindow` | int | Có | 3 | 50 | | "Số lần giữ ghế trong cửa sổ 3–50" | FE, BE |
| `holdAttemptWindowMinutes` | int | Có | 5 | 240 | | "Cửa sổ 5–240 phút" | FE, BE |
| `maxConcurrentPurchaseSessions` | int | Có | 1 | 3 | BR-FAE-026 | "Số phiên mua đồng thời 1–3" | FE, BE |
| `cohortOverrides[].cohort` | string | Không | 1 | 32 | `^[A-Z][A-Z0-9_]*$`; cohort phải có quyền mua hoặc quota trong sự kiện | "Nhóm khách không tồn tại trong sự kiện" | BE, BIZ |
| `cohortOverrides[].maxTicketsPerAccountPerEvent` | int | Có (trong override) | 1 | `fae.max_override_tickets_per_event` | Chỉ nới, không siết dưới mức chung | "Giới hạn nhóm vượt trần nền tảng" (`FAE_POLICY_INVALID`) | BE, BIZ |
| Thời điểm sửa | — | — | — | — | Chưa đợt nào mở bán (BR-FAE-027); trước mốc công khai (BR-FAE-037) | "Giới hạn đã khóa vì sự kiện đã mở bán" (`FAE_LIMITS_LOCKED`) | BIZ, DB |

## 6. Quyền mua thành viên/nhóm khách (API-FAE-029/031)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `source` | enum | Có | — | — | `MEMBER_TIER`, `IMPORTED_LIST`, `MANUAL` | "Nguồn quyền mua không hợp lệ" | FE, BE |
| `rule` | string | `MEMBER_TIER` | — | — | `^MEMBER_TIER_AT_LEAST:[A-Z]+$`, hạng tồn tại ở MOD-01 | "Hạng hội viên không tồn tại" | BE, BIZ |
| `emails[]` | string[] | `IMPORTED_LIST` | 1 | 50.000 | Định dạng email; khớp tài khoản đã xác minh email | "Danh sách tối đa 50.000 dòng" (`FAE_POLICY_INVALID`) | FE, BE |
| `cohort` | string | Có | 1 | 32 | `^[A-Z][A-Z0-9_]*$`; khác `GENERAL` | "Tên nhóm khách không hợp lệ" | FE, BE |
| `maxTickets` | int | Có | 1 | giới hạn sự kiện (kể cả override) | | "Số vé theo quyền vượt giới hạn sự kiện" | BE, BIZ |
| `validFrom` / `validUntil` | datetime | Không | thời điểm mở đợt | thời điểm đóng đợt | `validFrom < validUntil` | "Thời hạn quyền phải nằm trong đợt bán" | BE |
| `reason` (thu hồi) | string | Có | 10 | 500 | | "Nhập lý do thu hồi" | FE, BE |

## 7. Chống lạm dụng: tín hiệu, quyết định, xác minh, bộ luật (API-FAE-032/035/038/044)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `type` (tín hiệu) | enum | Có | — | — | Danh sách cố định ở API-FAE-032 | — (lỗi lập trình, ghi log) | BE |
| `evidenceRef` (tín hiệu) | string | Có | 1 | 200 | Tham chiếu thực thể có thật (holdId, orderId, queueEntryId, listingId, alertId) | — | BE, BIZ |
| `action` | enum | Có | — | — | `DISMISS`, `REQUIRE_VERIFICATION`, `RESTRICT` | "Chọn hành động" | FE, BE |
| `restrictionType` | enum | `RESTRICT` | — | — | `HOLD_BLOCKED`, `QUEUE_BLOCKED`, `LIMIT_REDUCED` | "Chọn loại hạn chế" | FE, BE |
| `scope` | enum | `RESTRICT` | — | — | `EVENT` (cần `eventId` của hồ sơ), `PLATFORM` | "Phạm vi không hợp lệ" | FE, BE |
| `durationHours` | int | `RESTRICT`, `REQUIRE_VERIFICATION` | 1 | 720 | BR-FAE-032; tự động ≤ 24 | "Thời hạn tối đa 30 ngày" (`FAE_RESTRICTION_DURATION_EXCEEDED`) | FE, BE, DB |
| `reducedLimit` | int | `LIMIT_REDUCED` | 1 | giới hạn sự kiện − 1 | | "Hạn mức giảm phải nhỏ hơn hạn mức hiện tại" | BE, BIZ |
| `reason` (quyết định) | string | Có | 20 | 1.000 | Không chỉ khoảng trắng | "Lý do tối thiểu 20 ký tự" (`FAE_REASON_REQUIRED`) | FE, BE |
| `response` (thử thách) | string | Có | 1 | 64 | OTP: `^[0-9]{6}$`; tối đa 5 lần sai | "Mã xác minh không đúng, còn {n} lần" | FE, BE, BIZ |
| `thresholds` | object | Có | — | — | `0 < medium < high < critical ≤ 100` | "Ngưỡng phải tăng dần" (`FAE_RULE_SET_INVALID`) | FE, BE |
| `weights.<detector>` | int | Có | 0 | 100 | | "Trọng số 0–100" | FE, BE |
| `halfLifeHours` | int | Có | 1 | 168 | | "Nửa đời giảm điểm 1–168 giờ" | FE, BE |

## 8. Khiếu nại (API-FAE-039/042/048)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `subjectType` | enum | Có | — | — | `RESTRICTION`, `DRAW_EXCLUSION`, `POSITION_DEMOTION` | "Loại khiếu nại không hợp lệ" | FE, BE |
| `subjectId` | uuid | Có | — | — | Thuộc chính khách; quyết định trong 7 ngày (BR-FAE-033) | "Đã quá thời hạn khiếu nại" (`FAE_APPEAL_WINDOW_CLOSED`) | BE, BIZ |
| `statement` | string | Có | 20 | 2.000 | Không chỉ khoảng trắng | "Trình bày từ 20 đến 2.000 ký tự" (`GEN_VALIDATION_FAILED`) | FE, BE |
| `supportCaseId` | uuid | Không | — | — | Yêu cầu hỗ trợ của chính khách ở MOD-09 | "Yêu cầu hỗ trợ không tồn tại" | BE |
| `Idempotency-Key` | string | Có | 16 | 64 | `^[A-Za-z0-9-_]+$` | "Thiếu Idempotency-Key" (`GEN_IDEMPOTENCY_KEY_REQUIRED`) | BE |
| `decision` | enum | Có | — | — | `UPHELD`, `PARTIALLY_UPHELD`, `REJECTED`; người xét thỏa BR-FAE-034 | "Bạn không thể xét quyết định của chính mình" (`FAE_REVIEWER_CONFLICT`) | FE, BE, BIZ |
| `newExpiresAt` | datetime | `PARTIALLY_UPHELD` | now | `expires_at` hiện tại | Chỉ rút ngắn | "Chỉ được rút ngắn thời hạn" | BE, BIZ |

