# Validations — MOD-12 Adaptive Recovery Engine (RCV)

> Tầng: **FE** = Frontend (Zod, phản hồi sớm), **BE** = Backend DTO (class-validator/Zod), **BIZ** = Domain/business rule, **DB** = constraint. Backend luôn kiểm tra lại, không tin client.

## 1. Báo cáo sự cố (API-RCV-001)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| performanceId | uuid | Có (trừ `scopeType=EVENT`) | — | — | Performance tồn tại, trong scope người gọi | "Suất diễn không tồn tại hoặc bạn không có quyền" | BE, BIZ |
| eventId | uuid | Khi `scopeType=EVENT` | — | — | Event tồn tại, trong scope | "Sự kiện không tồn tại hoặc bạn không có quyền" | BE, BIZ |
| scopeType | enum | Có | — | — | `SECTIONS`/`SEATS`/`PERFORMANCE`/`EVENT`; tổ hợp hợp lệ với `type` theo [business-rules.md §1.1](business-rules.md) | "Phạm vi không phù hợp loại sự cố" | FE, BE, BIZ |
| type | enum | Có | — | — | Thuộc danh mục 11 loại (BR-RCV-026); phải khớp `scopeType` | "Loại sự cố chưa được hỗ trợ" | FE, BE |
| sectionIds | uuid[] | Khi `scopeType=SECTIONS` | 1 | 50 | Thuộc `seat_map_version` của performance; không trùng | "Khu vực không thuộc sơ đồ của suất diễn" | FE, BIZ |
| seatIds | uuid[] | Khi `scopeType=SEATS` | 1 | 500 | Thuộc `seat_map_version` của performance; không trùng | "Ghế không thuộc sơ đồ của suất diễn" | FE, BIZ |
| severity | enum | Không (mặc định gợi ý BR-RCV-027) | — | — | LOW/MEDIUM/HIGH/CRITICAL | "Chọn mức độ" | FE, BE |
| description | string | Có | 10 | 2000 | Trim | "Mô tả từ 10 đến 2000 ký tự" | FE, BE, DB |
| detectedAt | datetime | Có | — | now + 5 phút (lệch đồng hồ) | ISO 8601 | "Thời điểm phát hiện không hợp lệ" | BE |
| evidenceUrls | url[] | Không | 0 | 10 | https, thuộc storage nội bộ | "Tối đa 10 tệp bằng chứng" | FE, BE |
| (trạng thái) | — | — | — | — | Performance không `COMPLETED`/`CANCELLED` (BR-RCV-004); `IN_PROGRESS` → `onsite=true` (BR-RCV-044) | "Suất diễn đã kết thúc, không thể dùng quy trình phục hồi" | BIZ |
| (theo loại) | — | — | — | — | Trường bổ sung theo loại: xem §7.2 | — | BE, BIZ |

## 2. Tạo phương án (API-RCV-008)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| strategies | enum[] | Có | 1 | 5 | Không trùng; `REFUND_ONLY` không đi cùng chiến lược khác | "Chọn 1–5 chiến lược khác nhau" | FE, BE |
| seed | int64 | Không | 0 | 2^63−1 | Mặc định sinh ngẫu nhiên và lưu | "Seed không hợp lệ" | BE |
| maxUpgradeTiers | int | Không | 0 | 1 | ≤ policy sự kiện | "Nâng hạng tối đa 1 bậc" | FE, BIZ |
| allowDowngrade | bool | Không | — | — | Mặc định true | — | BE |
| defaultActionOnExpiry | enum | Không | — | — | `ACCEPT_REPLACEMENT` chỉ khi mọi gán cùng/hơn hạng và không tách | "Hành động mặc định này không hợp lệ cho phương án có hạ hạng hoặc tách nhóm" | BIZ |
| (lead time) | — | — | — | — | Chiến lược ≠ REFUND_ONLY cần `startAt − now ≥ min_lead_time_minutes` | "Quá sát giờ diễn, chỉ có thể hoàn tiền" | BIZ |

## 3. Dry-run / Submit / Approve

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| optionId | uuid | Có | — | — | Thuộc plan; `FEASIBLE` | "Phương án không khả thi" | BE, BIZ |
| acceptanceRateAssumption | decimal | Không | 0 | 1 | 2 chữ số thập phân | "Tỷ lệ chấp nhận giả định 0–1" | FE, BE |
| approvalType | enum | Có | — | — | **Deprecated (ADR-014)** → engine MOD-01 (số cấp theo policy `RECOVERY_PLAN`) | — | — |
| decision | enum | Có | — | — | **Deprecated (ADR-014)** → API-ACC-077 (`APPROVE`/`REJECT`) | — | — |
| comment | string | Khi REJECT | 10 | 1000 | **Deprecated (ADR-014)** → `reason` của API-ACC-077 | — | — |
| (SoD) | — | — | — | — | Người duyệt ≠ người tạo/trình plan: RCV truyền `excludedApproverIds` khi tạo request MOD-01; khi thực thi kiểm tra lại người gọi ≠ người đã duyệt (BR-RCV-012) | "Bạn không thể duyệt phương án do mình tạo" | BIZ |
| (submit) | — | — | — | — | Plan `SIMULATED`, dry-run không stale; tạo đúng một approval request `PENDING` cho `(RECOVERY_PLAN, planId, revision)` | "Phương án đã được trình duyệt" | BIZ, DB (MOD-01 partial UNIQUE) |

## 4. Phản hồi khách (API-RCV-019)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| Idempotency-Key | uuid (header) | Có | — | — | Unique theo (user, endpoint) 24h | "Thiếu Idempotency-Key" | BE |
| decision | enum | Có | — | — | ACCEPT / DECLINE / REQUEST_ALTERNATIVE (≤ `recovery.max_alternative_requests_per_booking`, BR-RCV-038); offer REFUND chỉ nhận DECLINE (xác nhận hoàn) | "Lựa chọn không hợp lệ cho đề xuất này" | FE, BIZ |
| splitConsent | bool | Khi ACCEPT và `split=true` | — | — | Phải `true` | "Vui lòng xác nhận đồng ý ngồi tách nhóm" | FE, BIZ |
| reason | string | Không | 0 | 500 | | — | BE |
| (thời hạn) | — | — | — | — | `now < deadline_at` theo giờ server | "Đề xuất đã hết hạn" | BIZ, DB (conditional update) |
| (chủ sở hữu) | — | — | — | — | `owner_user_id = currentUser` | 404 "Không tìm thấy đề xuất" | BIZ |

## 5. Báo cáo / đóng / chính sách

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| rootCause | string | Có | 10 | 4000 | | "Nhập nguyên nhân (10–4000 ký tự)" | FE, BE |
| lessonsLearned | string | Không | 0 | 4000 | | — | BE |
| reason (dismiss/supersede) | string | Có | 10 | 1000 | | "Nhập lý do" | FE, BE |
| offerResponseHours | int | Không | 2 | 72 | Hạn vẫn ≤ startAt − 2h | "Hạn phản hồi 2–72 giờ" | FE, BIZ |
| minLeadTimeMinutes | int | Không | 60 | 1440 | | "Lead time 60–1440 phút" | FE, BIZ |
| compensationPolicy.type | enum | Không | — | — | NONE / PERCENT_OF_PAID / FIXED_PER_TICKET | — | BE |
| compensationPolicy.value | int | Theo type | 0 | 100 (%) hoặc 10.000.000 VND | Số nguyên | "Giá trị bồi hoàn ngoài biên" | FE, BIZ |

## 6. Ràng buộc database (tóm tắt)

| Bảng | Ràng buộc |
|---|---|
| `incidents` | CHECK status/type (11 giá trị)/severity/`scope_type`/`sales_pause_state`; CHECK `dismissed_reason IS NOT NULL` khi `DISMISSED`; CHECK `performance_id IS NOT NULL` trừ `scope_type='EVENT'`; CHECK `target_performance_id IS NOT NULL` khi `type='VENUE_CHANGE'`; UNIQUE `reference_code`; partial UNIQUE (`source`,`source_ref`) WHERE `source='SYSTEM'` (idempotent theo event nguồn) |
| `incident_activities` | Append-only (REVOKE UPDATE/DELETE); CHECK `activity_type`; `content` ≤ 4000 |
| `affected_bookings` | UNIQUE (`incident_id`,`order_id`,`owner_user_id`); partial UNIQUE (`payment_id`) WHERE `case_kind='PAID_NO_TICKET'`; CHECK `group_size BETWEEN 1 AND 50`; CHECK `alternative_request_count BETWEEN 0 AND 2` |
| `recovery_plans` | Partial UNIQUE một plan gốc non-terminal / incident; CHECK `round <= 2` |
| `recovery_options` | UNIQUE (`plan_id`,`strategy`); CHECK `total_cost_vnd = refund_total_vnd + price_diff_refund_vnd + compensation_credit_vnd + upgrade_opportunity_cost_vnd`; mọi số tiền ≥ 0 |
| `recovery_offers` | Partial UNIQUE (`affected_booking_id`) WHERE `status='OFFERED'`; CHECK `resend_count BETWEEN 0 AND 3` |
| `plan_approvals` | **Deprecated (ADR-014)** → `approval_requests`/`approval_steps` của MOD-01; `recovery_plans.approval_request_id` tham chiếu request |

## 7. Chức năng mở rộng (đặc tả v2)

### 7.1. Phân loại, phân công, activity (API-RCV-026 … 029)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| If-Match | ETag (header) | Có (PATCH/PUT) | — | — | Khớp phiên bản incident | "Dữ liệu đã bị người khác thay đổi, tải lại" | BE |
| type / scopeType | enum | Không | — | — | Như §1; chỉ khi chưa có plan từ `PENDING_APPROVAL` (BR-RCV-026) | "Không thể đổi phân loại sau khi phương án đã trình duyệt" | BIZ |
| reason (phân loại) | string | Có | 10 | 1000 | | "Nhập lý do thay đổi" | FE, BE |
| assigneeUserId | uuid | Có | — | — | Có PERM-RCV-003 trong scope tổ chức/venue của incident (BR-RCV-028) | "Người được gán không có quyền xử lý sự cố này" | BIZ |
| collaboratorUserIds | uuid[] | Không | 0 | 5 | Không trùng, không chứa assignee | "Tối đa 5 người phối hợp" | FE, BE |
| activityType | enum | Có | — | — | Người dùng chỉ tạo `NOTE`/`MILESTONE`/`LINK`; loại khác do hệ thống ghi | "Loại ghi chú không hợp lệ" | BE |
| content | string | Có | 1 | 4000 | Trim | "Nội dung tối đa 4000 ký tự" | FE, BE, DB |
| linkRef | string | Khi `LINK` | 1 | 200 | Mã tham chiếu nội bộ (ticket hỗ trợ, điều tra MOD-20, lô hoàn tiền) | "Liên kết không hợp lệ" | BE |

### 7.2. Trường theo loại sự cố (API-RCV-001)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| targetPerformanceId | uuid | Khi `VENUE_CHANGE` | — | — | Cùng event, chưa bắt đầu, đã gắn sơ đồ | "Suất diễn đích không hợp lệ" (`RCV_TARGET_PERFORMANCE_INVALID`) | BIZ |
| tierMapping | object[] | Khi `VENUE_CHANGE` | 1 | 50 | Mỗi hạng gốc có đúng một hạng đích; hạng đích thuộc suất đích | "Thiếu ánh xạ hạng vé" | BE, BIZ |
| newCapacity | int | Khi `CAPACITY_REDUCTION` | 1 | sức chứa hiện tại − 1 | Nhỏ hơn số ghế bán được hiện tại | "Sức chứa mới phải nhỏ hơn sức chứa hiện tại" | FE, BIZ |
| viewImpactSeatIds | uuid[] | Không (`STAGE_CHANGE`) | 0 | 5000 | Thuộc sơ đồ; không giao với ghế bị đóng | "Ghế giảm tầm nhìn không hợp lệ" | BE, BIZ |
| closureSeatIds (API-RCV-008) | uuid[] | Khi `CAPACITY_REDUCTION`/`STAGE_CHANGE` | 1 | 5000 | Đủ để đạt `newCapacity`; không chứa ghế accessibility trừ khi không còn lựa chọn (BR-RCV-031) | "Tập ghế đóng chưa đạt sức chứa mới" | BIZ |

### 7.3. Tạm dừng bán, bàn giao bảo trì, lô hoàn tiền (API-RCV-031, 032, 034)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| action | enum | Có | — | — | `PAUSE` khi performance `ON_SALE`; `RESUME` khi `SALES_PAUSED` do incident này và không còn incident mở khác giữ yêu cầu dừng (BR-RCV-029) | "Không thể tạm dừng/mở lại bán ở trạng thái hiện tại" | BIZ |
| reason | string | Có | 10 | 500 | | "Nhập lý do" | FE, BE |
| seatIds (bàn giao) | uuid[] | Có | 1 | 500 | Thuộc phạm vi incident `SEAT_DAMAGE`; booking của ghế đã kết thúc xử lý (BR-RCV-030) | "Ghế còn khách chưa được xử lý" | BIZ |
| planId (lô hoàn tiền) | uuid | Có | — | — | Plan `EXECUTING` của incident; số refund ≥ `recovery.bulk_refund_batch_min_count`; chưa có lô (BR-RCV-043) | "Phương án đã có lô hoàn tiền" | BIZ |

### 7.4. Hành động khắc phục (API-RCV-036)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| action | enum | Có | — | — | `REISSUE_TICKET`, `OFFER_REPLACEMENT_SEAT`, `REQUEST_REFUND`, `VOID_DUPLICATE_TICKET`, `MARK_NO_ACTION`; phải hợp lệ với `case_kind` và loại sai lệch (BR-RCV-037) | "Hành động không áp dụng cho trường hợp này" | BIZ |
| ticketId | uuid | Khi `VOID_DUPLICATE_TICKET`/`REISSUE_TICKET` | — | — | Thuộc booking; không hủy vé đã `CHECKED_IN` | "Không thể hủy vé đã check-in" | BIZ |
| reason | string | Có | 10 | 1000 | | "Nhập lý do khắc phục" | FE, BE |
| (tiền) | — | — | — | — | `REQUEST_REFUND` → tạo approval request MOD-01 (Accountant), không hoàn trực tiếp | — | BIZ |

### 7.5. Yêu cầu phương án khác và offer hoãn (API-RCV-019)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| decision (REQUEST_ALTERNATIVE) | enum | — | — | — | `alternative_request_count < recovery.max_alternative_requests_per_booking`; plan còn `EXECUTING` | "Bạn đã dùng hết lượt yêu cầu phương án khác" (`RCV_ALTERNATIVE_LIMIT`) | BIZ |
| decision (POSTPONEMENT_CHOICE) | enum | — | — | — | Chỉ `KEEP_TICKET`/`REFUND`; trước `refundDeadline` (BR-RCV-034) | "Lựa chọn không hợp lệ cho đề xuất này" (`RCV_INVALID_DECISION`) | BIZ |
