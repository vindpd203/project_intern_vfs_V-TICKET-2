# Validations — MOD-10 Resale Marketplace (RSL)

## 1. Bảng field

| Field | Type | Required | Min | Max | Rule | Error Message (code) |
|---|---|---|---|---|---|---|
| `ticketId` | UUID | Có | — | — | UUID hợp lệ, thuộc người gọi | "Không tìm thấy vé" (`RSL_TICKET_NOT_FOUND`) |
| `priceVnd` | integer (BIGINT) | Có (trừ dry-run) | `resale.min_price_vnd` (10.000) | `price_cap_vnd` | Số nguyên, không âm, không phần thập phân | "Giá tối đa cho vé này là {cap} VND" (`RSL_PRICE_ABOVE_CAP`) / "Giá tối thiểu là 10.000 VND" (`RSL_PRICE_BELOW_MIN`) |
| `Idempotency-Key` | header UUID | Có cho API-RSL-001, 010, 011, 016, 019, 020, 022 | — | 64 ký tự | Cùng key + khác payload → lỗi | "Thiếu Idempotency-Key" (`GEN_IDEMPOTENCY_KEY_REQUIRED`) / `GEN_IDEMPOTENCY_KEY_REUSED` |
| `If-Match` | header int | Có cho API-RSL-004, 008, 009, 022 | 0 | — | Bằng `version` hiện tại | "Dữ liệu đã thay đổi, vui lòng tải lại" (`RSL_VERSION_CONFLICT`) |
| `performanceId` (search) | UUID | Có | — | — | Suất diễn công khai, resale bật | `RSL_PERFORMANCE_NOT_ELIGIBLE` |
| `minPrice`, `maxPrice` | integer | Không | 0 | 10^12 | `minPrice ≤ maxPrice` | "Khoảng giá không hợp lệ" (`RSL_INVALID_QUERY`) |
| `limit` | integer | Không | 1 | 50 | — | `RSL_INVALID_QUERY` |
| `sort` | enum | Không | — | — | `price_asc`, `price_desc`, `listed_at_desc` | `RSL_INVALID_QUERY` |
| `method` | enum | Có | — | — | `WALLET`, `SIMULATED_CARD` | "Phương thức không hỗ trợ" |
| `simulatedOutcome` | enum | Không | — | — | Chỉ chấp nhận khi `NODE_ENV≠production` | Bị bỏ qua ở production |
| `maxPriceRatio` | decimal(3,2) | Có | 0.50 | `platformMaxPriceRatio` | Lưu bps = ratio × 10000 | `RSL_RATIO_ABOVE_PLATFORM_MAX` / `RSL_RATIO_INVALID` |
| `platformMaxPriceRatio` | decimal(3,2) | Có | 1.00 | 2.00 | — | `RSL_RATIO_INVALID` |
| `listingCutoffMinutes` | integer | Có | 30 | 1440 | — | "Cutoff phải từ 30 đến 1440 phút" |
| `maxPurchasesPerBuyer` | integer | Có | 1 | 20 | — | "Giá trị không hợp lệ" |
| `transferFeeBps` | integer | Có | 0 | 2000 | ≤ 20% | "Phí vượt giới hạn" |
| `reasonCode` (dispute) | enum | Có | — | — | Danh sách tại data-model §4 | "Chọn lý do" |
| `description` (dispute) | string | Có | 20 | 2000 | Trim; không HTML | "Mô tả 20–2000 ký tự" |
| `evidenceRefs` | array | Không | 0 | 5 phần tử | Tham chiếu tệp đã tải qua dịch vụ upload, ≤ 5 MB/tệp, PNG/JPG/PDF | "Tối đa 5 tệp" |
| `outcome` | enum | Có | — | — | `RELEASE_TO_SELLER`, `PARTIAL_REFUND`, `FULL_REFUND` | — |
| `refundAmountVnd` | integer | Có khi `PARTIAL_REFUND` | 1 | `amount_vnd − refunded_vnd` | `FULL_REFUND` → tự đặt = còn lại; `RELEASE_TO_SELLER` → null | `RSL_REFUND_EXCEEDS_CAPTURED` |
| `resolutionNote`, `reason` (recover) | string | Có | 20 | 2000 | — | "Ghi chú tối thiểu 20 ký tự" |
| `action` (recover) | enum | Có | — | — | `RETRY_STEP`, `COMPENSATE`, `MARK_REVIEWED` | `RSL_RECOVERY_ACTION_NOT_ALLOWED` |
| `decision` (approval) | enum | Có | — | — | `APPROVE`, `REJECT` — chỉ cho API-RSL-020 (Deprecated, ADR-014) | — |
| `action` (eligibility) | enum | Có | — | — | `RESALE`, `TRANSFER`, `GIFT` | `RSL_INVALID_QUERY` |
| `transfer.maxCount` | integer | Có | 0 | `platformMaxTransferCount` | 0 = cấm đổi chủ | "Số lần chuyển nhượng vượt giới hạn nền tảng" (`RSL_TRANSFER_POLICY_INVALID`) |
| `transfer.cutoffHours` | integer | Có | 0 | 168 | — | `RSL_TRANSFER_POLICY_INVALID` |
| `transfer.blockedTierIds` | array UUID | Không | 0 | số hạng của sự kiện | Mỗi phần tử là hạng vé của chính sự kiện | "Hạng vé không thuộc sự kiện" (`RSL_TRANSFER_POLICY_INVALID`) |
| `transfer.blockComplimentary` | boolean | Có | — | — | — | — |
| `platformMaxTransferCount` | integer | Có | 0 | 10 | — | `RSL_TRANSFER_POLICY_INVALID` |
| `speculationScoreThreshold`, `autoSuspendScore` | integer | Có | 1 | 100 | `autoSuspendScore ≥ speculationScoreThreshold` | "Ngưỡng không hợp lệ" |
| `q` (search) | string | Không | 2 | 100 | Trim, không ký tự điều khiển | `RSL_INVALID_QUERY` |
| `dateFrom`, `dateTo`, `from`, `to` | date | Không | — | — | `from ≤ to`, khoảng ≤ 366 ngày | `RSL_INVALID_QUERY` |
| `side` | enum | Không | — | — | `SELLER`, `BUYER` | `RSL_INVALID_QUERY` |
| `granularity` | enum | Không | — | — | `DAY`, `WEEK`, `MONTH` | `RSL_INVALID_QUERY` |
| `action` (risk case) | enum | Có | — | — | `SUSPEND`, `CLEAR`, `CONFIRM` | `RSL_RISK_CASE_INVALID_STATE` khi sai trạng thái |
| `restriction` | enum | Có khi SUSPEND/CONFIRM | — | — | `BLOCK_LISTING`, `BLOCK_PURCHASE`, `BLOCK_ALL` | `RSL_INVALID_RESTRICTION` |
| `restrictedUntil` | timestamptz | Không (mặc định +`resale.restriction_default_days`) | now | now + 365 ngày | — | `RSL_INVALID_RESTRICTION` |
| `note` (risk case) | string | Có | 20 | 2000 | — | "Ghi chú tối thiểu 20 ký tự" |
| `supportCaseId` | UUID | Không | — | — | Yêu cầu hỗ trợ tồn tại và thuộc người gọi (khách) | `RSL_NOT_A_PARTY` |

## 2. Phân tầng kiểm tra

| Tầng | Kiểm tra | Ví dụ |
|---|---|---|
| Frontend (Zod) | Kiểu, định dạng, min/max hiển thị từ dry-run, required | Giá > trần báo inline trước khi gửi; nút disabled khi chưa đủ điều kiện |
| Backend (DTO, class-validator/Zod) | Kiểu, enum, header bắt buộc, giới hạn độ dài | Thiếu `Idempotency-Key` → 400 |
| Business (domain service) | Trạng thái vé/listing/giao dịch, quyền sở hữu, trần giá hiện hành, cutoff, giới hạn số lượng, SoD, cửa sổ tranh chấp | Buyer = seller → 422; Admin là thành viên tổ chức → 403; chính sách chuyển nhượng đánh giá lại tại thời điểm thực hiện (BR-RSL-036); tài khoản bị hạn chế → 403 |
| Database | CHECK, partial unique, FK, optimistic lock `version` | `UNIQUE(ticket_id) WHERE status IN ('ACTIVE','RESERVED')`; `CHECK (price_vnd <= price_cap_vnd)`; `CHECK (buyer_user_id <> seller_user_id)`; `CHECK (refunded_vnd <= amount_vnd)`; `CHECK (approved_by <> resolved_by)`; `UNIQUE(subject_user_id) WHERE status IN ('OPEN','SUSPENDED')` trên `resale_risk_cases`; `CHECK (score BETWEEN 0 AND 100)` |

Nguyên tắc: frontend chỉ để trải nghiệm; **mọi** quy tắc được kiểm lại ở backend; quy tắc tranh chấp đồng thời (một listing một người mua) được bảo đảm ở database, không dựa vào kiểm tra trước rồi ghi (check-then-act).
