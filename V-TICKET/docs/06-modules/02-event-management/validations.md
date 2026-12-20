# Validations — MOD-02 EVT

> Tầng: **FE** = Zod (trải nghiệm); **BE** = DTO validation (bắt buộc); **Business** = domain service/state guard; **DB** = constraint. Lỗi định dạng: `422 EVT_VALIDATION_FAILED` + `errors[{field, code, message}]`.

## 1. Sự kiện & địa điểm

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `title` | string | Có | 5 | 200 | Không HTML; NFC normalize | "Tiêu đề 5–200 ký tự" | FE, BE |
| `slug` | string | Không | 3 | 120 | `^[a-z0-9]+(-[a-z0-9]+)*$`; duy nhất (tự thêm hậu tố khi trùng lúc tạo) | "Slug chỉ gồm chữ thường không dấu, số, gạch ngang" | FE, BE, DB |
| `category` | enum | — | — | — | Deprecated (ADR-014) → `primaryCategoryId` (§6) | — | — |
| `description` | string (Markdown giới hạn) | Có khi nộp duyệt | 50 | 20.000 | Sanitize (không script, không iframe) | "Mô tả tối thiểu 50 ký tự" | FE, BE, Business (BR-EVT-002) |
| `coverImageUrl` | url | — | — | — | Deprecated (ADR-014) → media BANNER chính (§6) | — | — |
| `ageRestriction` | int | — | — | — | Deprecated (ADR-014) → `minAge` (§6) | — | — |
| `venueId` | uuid | Có | — | — | Venue ACTIVE thuộc cùng tổ chức (BR-EVT-024) | 404 | Business |
| Venue `name` | string | Có | 3 | 150 | — | "Tên địa điểm 3–150 ký tự" | FE, BE |
| Venue `address.line1` | string | Có | 5 | 200 | — | "Địa chỉ không hợp lệ" | FE, BE |
| Venue `address.province` | enum | Có | — | — | Thuộc danh mục 34 tỉnh/thành | "Tỉnh/thành không hợp lệ" | BE |
| Venue `geo.lat` / `geo.lng` | decimal | Không | 8.0 / 102.0 | 23.5 / 110.0 | Trong lãnh thổ Việt Nam (Phase 1) | "Tọa độ ngoài phạm vi" | BE |
| Venue `referenceCapacity` | int | Có | 1 | 50.000 | Mục tiêu nghiên cứu tối đa 50.000 ghế (chưa kiểm chứng) | "Sức chứa 1–50.000" | FE, BE |
| Venue `gates[].code` | string | Không | 1 | 10 | `^[A-Z0-9-]+$`, duy nhất trong venue | "Mã cổng không hợp lệ" | BE |
| `If-Match` | header | Có với PATCH/PUT | — | — | = `version` hiện tại | 428 / 409 `EVT_VERSION_CONFLICT` | BE, Business |

## 2. Suất diễn, hạng vé & số lượng

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `startAt` | datetime (offset) | Có | now + 1h | now + 730 ngày | BR-EVT-006 | "Giờ bắt đầu phải sau hiện tại ít nhất 1 giờ" | FE, BE |
| `endAt` | datetime | Có | > `startAt` | `startAt` + 24h | BR-EVT-006 | "Giờ kết thúc không hợp lệ" | FE, BE |
| `doorsOpenAt` | datetime | Không | `startAt` − 4h | `startAt` | — | "Giờ mở cửa phải trước giờ diễn tối đa 4 giờ" | FE, BE |
| Trùng lịch venue | — | — | — | — | BR-EVT-007 (buffer 60 phút) | 409 `EVT_VENUE_SCHEDULE_CONFLICT` | Business, DB (exclusion) |
| `seatMapVersionId` | uuid | Có | — | — | PUBLISHED, cùng venue (BR-EVT-008) | 422 `EVT_SEAT_MAP_NOT_PUBLISHED` | Business |
| `label` | string | Không | 1 | 50 | — | "Nhãn tối đa 50 ký tự" | BE |
| Số suất/sự kiện | — | — | — | 100 | BR-EVT-026 | 422 `EVT_LIMIT_EXCEEDED` | Business |
| Tier `code` | string | Có | 1 | 10 | `^[A-Z0-9_]+$`, duy nhất trong sự kiện | "Mã hạng không hợp lệ hoặc đã tồn tại" | FE, BE, DB |
| Tier `name` | string | Có | 2 | 50 | — | "Tên hạng 2–50 ký tự" | FE, BE |
| Tier `priceVnd` | int64 | Có | 0 | 100.000.000 | Số nguyên, bội số của 1.000 | "Giá phải là bội số 1.000 ₫, tối đa 100 triệu" | FE, BE |
| Tier `color` | string | Có | 7 | 7 | `^#[0-9A-Fa-f]{6}$`; tương phản đủ với nền sơ đồ | "Màu không hợp lệ" | FE, BE |
| Số hạng/sự kiện | — | — | — | 20 | BR-EVT-026 | 422 `EVT_LIMIT_EXCEEDED` | Business |
| `allocations[].targetType` | enum | Có | — | — | SECTION \| ROW \| SEAT \| GA_AREA | "Loại mục tiêu không hợp lệ" | BE |
| `allocations[].targetId` | uuid | Có | — | — | Thuộc seat map version của suất (MAP) | 422 | Business |
| `allocations` | array | — | — | 50.000 phần tử | Không trùng (targetType, targetId) (BR-EVT-009) | 422 `EVT_TIER_CONFLICT` | BE, DB |
| `gaCapacity` | int | Có khi GA_AREA | 1 | 50.000 | ≥ HELD+SOLD của khu (BR-EVT-010) | 409 `EVT_CAPACITY_BELOW_COMMITTED` | BE, Business |
| `quotas[].saleCap` | int | Không | 0 | capacity của hạng | ≥ HELD+SOLD | 409 `EVT_CAPACITY_BELOW_COMMITTED` | Business |
| `holdback.add/remove` | uuid[] | Không | 0 | 5.000/lần | Ghế thuộc suất; add: AVAILABLE (BKG kiểm tra) | 409 + `conflictingSeatIds` | BE, Business (BKG) |
| `holdback.reason` | enum | Có khi có add | — | — | QUOTA \| PRODUCTION (VM chỉ PRODUCTION) | 403/422 | BE, Business |

## 3. Chính sách & đợt mở bán

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `holdTtlSeconds` | int | Có | 120 | 600 | Mặc định 300 (BR-EVT-011) | 422 `EVT_POLICY_OUT_OF_BOUNDS` | FE, BE |
| `orderMaxTickets` | int | Có | 1 | 6 | Mặc định 6 | 422 | FE, BE |
| `holdMaxActivePerUserPerPerformance` | int | Có | 1 | 2 | Mặc định 1 | 422 | FE, BE |
| `allocationMode` | enum | Có | — | — | USER_PICK \| BEST_AVAILABLE \| BOTH | 422 | BE |
| Sửa chính sách bán | — | — | — | — | Không suất nào ON_SALE (BR-EVT-015) | 409 `EVT_POLICY_FROZEN` | Business |
| Refund `type` | enum | Có | — | — | NON_REFUNDABLE \| REFUNDABLE_UNTIL | 422 | BE |
| `refundableUntilHours` | int | Có khi REFUNDABLE_UNTIL | 24 | 720 | — | "Hạn hoàn 24–720 giờ trước giờ diễn" | FE, BE |
| `feePercent` | int | Có | 0 | 30 | — | "Phí hoàn 0–30%" | FE, BE |
| `appliesToExistingOrders` | bool | Không | — | — | Chỉ `true` khi chính sách mới có lợi hơn (BR-EVT-005) | 422 `EVT_POLICY_OUT_OF_BOUNDS` | Business |
| Phase `name` | string | Có | 2 | 50 | — | "Tên đợt 2–50 ký tự" | FE, BE |
| Phase `startsAt` / `endsAt` | datetime | Có | `startsAt` ≥ now + 5 phút | `endsAt` ≤ `performance.startAt` | `startsAt < endsAt` (BR-EVT-013) | 422 `EVT_PHASE_OUT_OF_RANGE` | FE, BE |
| Chồng lấn đợt | — | — | — | — | BR-EVT-013 | 422 `EVT_PHASE_OVERLAP` | Business, DB (exclusion) |
| `tierIds` | uuid[] | Có | 1 | 20 | Thuộc sự kiện | 422 | BE |
| `eligibility` | enum | — | — | — | Deprecated (ADR-014) → `phaseType` (§8) | — | — |
| `presaleCode` | string | — | — | — | Deprecated (ADR-014) → `inviteCode` (§8) | — | — |
| `perUserLimit` | int | Có | 1 | `orderMaxTickets` | — | 422 | BE, Business |
| Số đợt/suất | — | — | — | 10 | BR-EVT-026 | 422 `EVT_LIMIT_EXCEEDED` | Business |

## 4. Vòng đời: hoãn, hủy, kết thúc

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `reason` (từ chối, hoãn, hủy) | string | Có | 20 | 1000 | — | 422 `EVT_REASON_REQUIRED` | FE, BE |
| `reason` (tạm dừng khẩn cấp, đóng bán) | string | Có | 10 | 500 | — | 422 `EVT_REASON_REQUIRED` | FE, BE |
| `incidentId` | uuid | Không | — | — | Tồn tại trong MOD-12 (nếu có) | 422 | Business |
| `confirmationText` | string | Có (hủy) | — | — | So khớp chính xác `events.title` (trim) | 422 `EVT_CONFIRMATION_MISMATCH` | FE, Business |
| `Idempotency-Key` | header | Có (hủy) | 16 | 64 | UUID khuyến nghị; cùng key + body khác → 422 | 400 / 422 | BE |
| `reviewedVersion` | int | — | — | — | Deprecated (ADR-014) → `subjectVersion` của approval request MOD-01 (BR-EVT-035) | — | — |
| `publishAt` | datetime | Không | now | < `startAt` suất đầu | — | 422 | BE |
| Dời lịch `startAt`/`endAt` | datetime | Có | Như §2 | Như §2 | Cùng venue + seat map (BR-EVT-016) | 422 `EVT_RESCHEDULE_VENUE_CHANGE` | Business |
| Kết thúc thủ công | — | — | — | — | `now ≥ endAt` | 409 `EVT_INVALID_STATE_TRANSITION` | Business |

## 5. Khám phá, tìm kiếm và tương tác

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `q` | string | Không | 2 | 100 | Trim, bỏ dấu khi so khớp (BR-EVT-037) | "Từ khóa 2–100 ký tự" | FE, BE |
| `priceMin` / `priceMax` | int (VND) | Không | 0 | 100.000.000 | `priceMin ≤ priceMax` | "Khoảng giá không hợp lệ" | FE, BE |
| `from` / `to` | datetime | Không | — | — | `from ≤ to`, có offset | 422 | BE |
| `categoryIds[]` | uuid[] | Không | 0 | 10 | Danh mục ACTIVE | 422 | BE |
| `sort` | enum | Không | — | — | relevance \| startAt \| priceAsc \| priceDesc \| newest | 422 | BE |
| `limit` | int | Không | 1 | 50 | Mặc định 20 | 422 | BE |
| Nổi bật `rank` | int | Có khi `featured=true` | 1 | 12 | ≤ 12 sự kiện nổi bật đồng thời (BR-EVT-036) | 422 `EVT_FEATURED_LIMIT_EXCEEDED` | BE, Business |
| Nổi bật `featuredUntil` | datetime | Không | now | now + 90 ngày | — | 422 | BE |
| Yêu thích / theo dõi | — | — | — | 1.000 / 500 mỗi user | Khóa duy nhất `(user_id, event_id)` / `(user_id, organization_id)` | 422 `EVT_FAVORITE_LIMIT_EXCEEDED` | Business, DB |
| Đăng ký mở bán `performanceId` | uuid | Không | — | — | Thuộc sự kiện; còn đợt tương lai (BR-EVT-039) | 409 `EVT_SUBSCRIPTION_NOT_ALLOWED` | Business |

## 6. Nội dung sự kiện

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `primaryCategoryId` | uuid | Có khi nộp duyệt | — | — | Danh mục ACTIVE (BR-EVT-041); thay `category` (Deprecated (ADR-014)) | 422 `EVT_CATEGORY_INACTIVE` | BE, Business |
| `secondaryCategoryIds[]` | uuid[] | Không | 0 | 3 | Không trùng danh mục chính | 422 | BE |
| Media `type` | enum | Có | — | — | BANNER \| POSTER \| VIDEO \| GALLERY | 422 | BE |
| Media `url` | url | Có | — | 2048 | HTTPS; storage hệ thống hoặc nhà cung cấp video được phép (BR-EVT-040) | 422 `EVT_MEDIA_INVALID_SOURCE` | BE |
| Media `altText` | string | Có với ảnh | 3 | 200 | — | "Mô tả ảnh 3–200 ký tự" | FE, BE |
| Số lượng media | — | — | — | Banner 1+4, poster 3, video 3, gallery 20 | BR-EVT-040 | 422 `EVT_MEDIA_LIMIT_EXCEEDED` | Business |
| `contentSections[]` | object[] | Không | 0 | 10 | `title` 2–100, `body` Markdown giới hạn ≤ 10.000 ký tự, sanitize | 422 | FE, BE |
| Nghệ sĩ `name` | string | Có | 1 | 150 | `role` ∈ ARTIST \| SPEAKER \| GUEST; ≤ 50 mục | 422 `EVT_LIMIT_EXCEEDED` | BE |
| Nghệ sĩ `performanceIds[]` | uuid[] | Không | 0 | 100 | Thuộc sự kiện | 422 | Business |
| Nhà tài trợ `tier` | enum | Có | — | — | TITLE \| GOLD \| SILVER \| PARTNER; ≤ 30 mục; `logoUrl` theo quy tắc media | 422 | BE |
| Điều khoản `termsMarkdown` | string | Có | 50 | 20.000 | Sanitize | 422 | FE, BE |
| `minAge` | int | Không | 0 | 21 | Không tăng khi đã có vé SOLD (BR-EVT-043); thay `ageRestriction` (Deprecated (ADR-014)) | 409 `EVT_EDIT_RESTRICTED` | BE, Business |
| `ageVerification` | enum | Không | — | — | NONE \| SELF_DECLARE \| ID_AT_GATE | 422 | BE |
| Danh mục `code` | string | Có | 2 | 20 | `^[A-Z0-9_]+$`, duy nhất | 409 `EVT_CATEGORY_CODE_TAKEN` | BE, DB |
| Danh mục `parentId` | uuid | Không | — | — | Tối đa 2 cấp | 422 | Business |

## 7. Cơ sở vật chất và lịch địa điểm

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| Khu / cổng `code` | string | Có | 1 | 10 | `^[A-Z0-9-]{1,10}$`, duy nhất trong venue | 422 | BE, DB |
| Khu `capacity` / `accessibleCapacity` | int | Có / Không | 0 | 50.000 | `accessibleCapacity ≤ capacity` | 422 | BE |
| Cổng `type` | enum | Có | — | — | ENTRY \| EXIT \| BOTH; `zoneCodes[]` ≥ 1 | 422 | BE |
| Xóa khu | — | — | — | — | Không được tham chiếu bởi seat map version PUBLISHED (BR-EVT-044) | 409 `EVT_ZONE_IN_USE` | Business |
| Mục lịch `type` | enum | Có | — | — | SETUP \| MAINTENANCE \| EXTERNAL_BOOKING \| HOLD | 422 | BE |
| Mục lịch `startAt` / `endAt` | datetime | Có | — | `endAt − startAt ≤ 30 ngày` | Có offset; `startAt < endAt`; không trùng (BR-EVT-045) | 409 `EVT_VENUE_MAINTENANCE_CONFLICT` | BE, Business |
| Mục lịch `note` | string | Có | 5 | 500 | — | 422 | FE, BE |
| Truy vấn lịch `from`/`to` | datetime | Có | — | ≤ 366 ngày | — | 422 | BE |

## 8. Loại vé, quyền vé và đợt mở bán (mở rộng)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `kind` | enum | Có | — | — | STANDARD \| FREE \| GROUP \| MEMBER \| EARLY_BIRD \| INVITATION (BR-EVT-048) | 422 `EVT_TIER_KIND_INVALID` | BE |
| `groupSize` | int | Có khi GROUP | 2 | 6 | ≤ `order.max_tickets` | 422 `EVT_TIER_KIND_INVALID` | BE, Business |
| `eligibleMembershipTiers[]` | string[] | Có khi MEMBER | 1 | 10 | Hạng thành viên do MOD-01 định nghĩa | 422 | Business |
| `availableUntil` / `quantityLimit` | datetime / int | Ít nhất một khi EARLY_BIRD | — / 1 | — / sức chứa hạng | — | 422 | BE |
| `fallbackTierId` | uuid | Có khi EARLY_BIRD | — | — | Hạng STANDARD cùng sự kiện | 422 `EVT_TIER_KIND_INVALID` | Business |
| `maxPerUser` (hạng) | int | Không | 1 | `order.max_tickets` | FREE mặc định 2 | 422 | BE |
| `transferCutoffHours` | int | Không | 0 | 72 | Mặc định 2 | 422 | BE |
| `refundOverride` | enum | Không | — | — | INHERIT \| NON_REFUNDABLE (BR-EVT-050) | 422 | BE |
| `validityType` | enum | Không | — | — | SINGLE_PERFORMANCE \| DATE_RANGE; DATE_RANGE trong khoảng các suất | 422 | BE, Business |
| `maxEntries` | int | Không | 1 | 10 | Mặc định 1 | 422 | BE |
| `listPriceVnd` (theo suất) | int | Không | 0 | 100.000.000 | Bội số 1.000; FREE = 0 (BR-EVT-061) | 422 | BE |
| `invitationQuota` | int | Không | 0 | `invitation.max_ratio` × sức chứa bán | BR-EVT-049 | 422 `EVT_INVITATION_QUOTA_EXCEEDED` | Business |
| Lời mời `items[]` | object[] | Có | 1 | 200 | `recipientEmail` hợp lệ, không trùng trong lô | 422 | FE, BE |
| `maxTicketsPerUserPerPerformance` | int | Không | 1 | 20 | Mặc định 6 (BR-EVT-051) | 422 `EVT_POLICY_OUT_OF_BOUNDS` | BE |
| `maxTicketsPerUserPerEvent` | int | Không | 1 | 100 | Mặc định null | 422 `EVT_POLICY_OUT_OF_BOUNDS` | BE |
| `phaseType` | enum | Có | — | — | PRESALE \| PUBLIC \| MEMBER \| INVITE_CODE; ≤ 1 PUBLIC/suất (BR-EVT-052) | 422 | BE, Business |
| `inviteCode` | string | Có khi INVITE_CODE | 6 | 32 | `^[A-Z0-9]+$`; lưu hash | "Mã mời 6–32 ký tự" | BE |
| `tierQuotas[]` | object[] | Không | 0 | 20 | `quantity ≥ 1`; Σ theo hạng ≤ sức chứa bán (BR-EVT-053) | 422 `EVT_PHASE_QUOTA_INVALID` | Business |
| `rolloverPolicy` | enum | Không | — | — | ROLL_TO_NEXT \| NONE (mặc định ROLL_TO_NEXT) | 422 | BE |
| Tạo nhiều suất | object | — | — | ≤ 90 ngày; tổng ≤ 100 suất | `weekdays[]` 1..7, `startTimes[]` 1..10, `durationMinutes` 15..720 (BR-EVT-046) | 422 / 409 `EVT_BULK_SCHEDULE_CONFLICT` | BE, Business |
| `changeOptions.responseDeadline` | datetime | Có | now + 24h | `refundDeadline` | BR-EVT-047 | 422 `EVT_CHANGE_OPTION_INVALID` | Business |

## 9. Khuyến mãi

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `name` | string | Có | 3 | 150 | — | 422 | FE, BE |
| `benefit.type` | enum | Có | — | — | PERCENT \| FIXED_PER_ORDER \| FIXED_PER_TICKET \| QUANTITY_TIERED (BR-EVT-056) | 422 `EVT_PROMOTION_INVALID` | BE |
| `benefit.value` (PERCENT) | int | Có | 1 | 100 | Lưu basis point | 422 `EVT_PROMOTION_INVALID` | BE |
| `benefit.value` (FIXED) | int (VND) | Có | 1.000 | 100.000.000 | Bội số 1.000 | 422 `EVT_PROMOTION_INVALID` | BE |
| `benefit.tiers[]` | object[] | Có khi QUANTITY_TIERED | 1 | 5 | `minQuantity` tăng dần trong 2..6, giá trị tăng dần | 422 `EVT_PROMOTION_INVALID` | BE |
| `audience.type` | enum | Có | — | — | ALL \| GROUP \| MEMBER | 422 | BE |
| `validFrom` / `validUntil` | datetime | Có | now | `max(endAt)` các suất | `validFrom < validUntil` | 422 | BE, Business |
| `usageLimitTotal` | int | Không | 1 | 1.000.000 | ≥ đã chốt + đang giữ (BR-EVT-057) | 409 `EVT_PROMOTION_BUDGET_BELOW_USED` | BE, Business |
| `usageLimitPerUser` | int | Có | 1 | 6 | Mặc định 1 | 422 | BE |
| `budgetVnd` | int | Không | 100.000 | 100.000.000.000 | ≥ đã dùng | 409 `EVT_PROMOTION_BUDGET_BELOW_USED` | BE, Business |
| `exclusivityGroup` | string | Không | 1 | 32 | `^[A-Z0-9_]+$` | 422 | BE |
| Mã voucher `code` | string | Có khi SHARED | 6 | 32 | `^[A-Z0-9-]+$`, lưu chữ hoa, duy nhất toàn nền tảng | 409 `EVT_VOUCHER_CODE_TAKEN` | BE, DB |
| Số mã UNIQUE / lần | int | Có khi UNIQUE | 1 | 10.000 | `Idempotency-Key` bắt buộc | 422 / 400 | BE |
| Số chương trình chưa kết thúc | — | — | — | 15 / sự kiện | BR-EVT-055 | 422 `EVT_PROMOTION_LIMIT_EXCEEDED` | Business |
