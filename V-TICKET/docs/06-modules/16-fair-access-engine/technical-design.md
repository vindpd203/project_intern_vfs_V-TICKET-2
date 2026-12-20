# Technical Design — MOD-16 Fair Access Engine (FAE)

> Trạng thái mỗi quyết định: **Đã chốt** (kế thừa ADR Accepted từ mindmap gốc (đánh số cũ)) hoặc **Đề xuất** (chưa có ADR/PoC). Chưa có code.

## 1. Problem

Khi mở bán, thứ tự "ai đến trước" bị chi phối bởi tốc độ mạng/bot; người mua không kiểm chứng được tính công bằng; Organizer chọn chính sách theo cảm tính. Cần: (1) chiến lược thứ tự có thể cấu hình, (2) ngẫu nhiên kiểm chứng được, (3) đo được công bằng, (4) không làm WRM/BKG — đường găng chịu tải — chậm thêm. Đặc tả v2 bổ sung: (5) giới hạn mua tích lũy, giữ ghế, phiên đồng thời; (6) quyền mua theo nhóm khách; (7) phát hiện lạm dụng, chấm điểm rủi ro, xác minh/hạn chế tạm thời có khiếu nại — mà không trừng phạt người dùng hợp lệ.

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| `fae-strategies` (hàm thuần) | `orderingKey(policy, entry)`, `drawLottery(seed, entries, supply)`, `planBatch(policy, backlog, n)` — không I/O, tất định; dùng chung với MOD-19 | Đề xuất (vị trí thư viện: quyết định mở, cùng ADR-009) |
| `AccessPolicyService` | CRUD, state machine, validate, sinh seed/commitment | Đề xuất |
| `LotteryService` | Đăng ký, đóng, thực thi, công bố, đôn hạng | Đề xuất |
| `QuotaService` | reserve/release trong transaction của BKG, job trả dư, đối soát | Đề xuất |
| `FairnessService` | Tính chỉ số từ dữ liệu tổng hợp/run mô phỏng | Đề xuất |
| `FairAccessService` (facade) | Interface cho WRM/BKG (API-FAE-020…023, 027, 028, 032) | Đề xuất |
| `PurchaseLimitService` | Cấu hình giới hạn, `reserve/releasePurchaseAllowance` trong transaction hold, `checkSessionAdmission`, job đối soát | Đề xuất |
| `EntitlementService` | Quyền mua theo cohort, đánh giá quy tắc hạng hội viên | Đề xuất |
| `PositionGuard` | `access_positions`, khóa cụm HMAC, kiểm tra tái sử dụng quyền | Đề xuất |
| `RiskEngine` | Consumer event, bộ phát hiện D1–D5 (hàm thuần trên cửa sổ dữ liệu), chấm điểm A9, hành động tự động | Đề xuất |
| `RestrictionService` / `AppealService` | Hạn chế, thử thách xác minh (gọi OTP MOD-01), khiếu nại, tách nhiệm vụ | Đề xuất |
| `RulesPublicationService` | Trang quy tắc công khai, phiên bản, mốc công khai | Đề xuất |
| Modular Monolith, PostgreSQL nguồn sự thật | | **Đã chốt** (ADR-001, ADR-002) |
| Outbox cho event | | Đề xuất ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)) |

```mermaid
flowchart TB
    subgraph FAE["MOD-16 FAE (NestJS module)"]
        API["Controllers REST"] --> APS["AccessPolicyService"]
        API --> LS["LotteryService"]
        API --> FS["FairnessService"]
        FACADE["FairAccessService (facade nội bộ)"] --> STR["fae-strategies (thuần)"]
        LS --> STR
        FACADE --> QS["QuotaService"]
        APS --> REPO["Prisma repositories"]
        LS --> REPO
        QS --> REPO
        FACADE --> PLS["PurchaseLimitService"]
        FACADE --> PG2["PositionGuard"]
        FACADE --> RS["RestrictionService"]
        EVC["Event consumer (processed_events)"] --> RE["RiskEngine"]
        RE --> RS
        API --> AS["AppealService"]
        AS --> RS
        PLS --> REPO
        RE --> REPO
    end
    WRM["MOD-05 WRM"] --> FACADE
    BKG["MOD-04 BKG"] --> FACADE
    REPO --> PG[("PostgreSQL")]
    APS --> OB[("outbox_messages")]
    LS --> OB
    RE --> OB
    TWN["MOD-19 TWN"] --> STR
```

## 3. Alternatives và trade-offs

| Vấn đề | Phương án chọn (đề xuất) | Phương án khác | Lý do |
|---|---|---|---|
| FAE ghi trực tiếp `queue_entries`? | Không — trả key/kế hoạch, WRM ghi | FAE sở hữu hàng đợi | Một chủ sở hữu dữ liệu; WRM tối ưu đường găng riêng |
| Ngẫu nhiên kiểm chứng | Commit-reveal + HMAC-DRBG, tùy chọn trộn beacon công khai (D-FAE-01) | VRF (ECVRF); chỉ dùng beacon công khai | VRF mạnh hơn nhưng phức tạp, ít thư viện TS kiểm chứng; beacon phụ thuộc dịch vụ ngoài |
| Thuật toán chọn có trọng số | Efraimidis–Spirakis (key `−ln u / w`, sort) | Roulette lặp không hoàn lại O(nK) | O(n log n), song song hóa được, tất định theo entry |
| Time Window key | `HMAC(windowSeed, userId)` | Random lúc join | Không reroll khi vào lại; kiểm chứng được |
| Quota | UPDATE có điều kiện trên một dòng counter | Redis counter; khóa bi quan | Cùng transaction với hold, không mất đồng bộ; Redis còn chờ PoC-01 (ADR-008) |
| Hot row quota khi tải cao | Chấp nhận ở Phase 4, đo trong benchmark; nếu nghẽn → chia counter thành N shard dòng | Shard ngay | YAGNI cho tới khi có số đo |
| Thực thi draw | Một transaction, batch UPDATE bằng `UPDATE … FROM (VALUES …)` theo khối 5.000 | Từng dòng | Giảm round-trip; vẫn nguyên tử |
| Hạn mức mua tích lũy | Bộ đếm `purchase_allowance_usages` cập nhật có điều kiện trong transaction hold | Đếm lại `SUM` trên hold/đơn của MOD-04 mỗi lần giữ ghế | Bộ đếm O(1), không đọc bảng module khác; đếm lại tốn kém và dễ race khi hai hold song song |
| Phát hiện lạm dụng | Luật tất định có phiên bản + tín hiệu ML tùy chọn | Chỉ dùng mô hình ML | Giải thích được cho khiếu nại; chạy được ở Phase 4 khi MOD-11 (Phase 5) chưa có |
| Bộ đếm cửa sổ của detector | Đếm từ `domain_events` theo (user, loại event, thời gian) | Bảng bộ đếm riêng; Redis | Không thêm bảng khi chưa có số đo; nếu truy vấn chậm → bảng bộ đếm (D-FAE-05) |
| Hành động khi điểm cao | Tự động tối đa xác minh + chặn giữ ghế 24 giờ; còn lại do người | Tự động khóa | Giảm thiệt hại khi nhận diện nhầm (cảnh báo nhầm được đo ở FEAT-FAE-010) |
| Chống nhiều tài khoản | Khóa cụm HMAC từ số điện thoại đã xác minh + thiết bị | Thu thập dấu vân tay trình duyệt chi tiết | Ít dữ liệu cá nhân hơn; đủ cho phần lớn trường hợp, phần còn lại qua tín hiệu hành vi |

## 4. Data flow

1. Kích hoạt → seed 256-bit (`crypto.randomBytes`) → mã hóa AES-256-GCM với khóa từ secret store (D-FAE-04) → lưu `seed_encrypted`, `seed_commitment`.
2. Đăng ký → INSERT `draw_entries` (unique index).
3. Đóng → SELECT entries `REGISTERED` ORDER BY `id` → chuẩn hóa `entryId|pseudonym|qty|weight\n` → SHA-256 → `entries_hash`.
4. Thực thi → giải mã seed → `finalSeed = SHA-256(seed ‖ entries_hash ‖ beaconValue?)` → key mỗi entry → sort → chọn → batch UPDATE → `result_hash`.
5. Công bố → reveal → outbox `access.draw.completed` → WRM.

## 5. Concurrency & transaction

| Điểm tranh chấp | Cơ chế |
|---|---|
| Đăng ký trùng | Partial unique index + `Idempotency-Key` |
| Sửa policy đồng thời | Optimistic lock `version` + `If-Match` |
| Quota | `UPDATE quota_buckets SET used = used + $q, version = version + 1 WHERE id = $id AND used + $q <= capacity` — 0 dòng = hết |
| Thực thi draw song song (2 request) | `SELECT … FOR UPDATE` trên dòng `lottery_draws`, kiểm tra status trong transaction |
| Job hết hạn claim chạy chồng | Advisory lock theo `draw_id` |

Chiến lược toàn hệ thống: [concurrency-strategy.md](../../08-system-design/concurrency-strategy.md).

## 6. Caching

Policy `ACTIVE` cache trong tiến trình (Map theo `salesPhaseId`, TTL 5 s + invalidate khi nhận `access.policy.*`). Policy đã khóa nên cache an toàn; trạng thái `PAUSED` được kiểm tra lại từ DB trong `planAdmissionBatch` (chu kỳ admission thưa hơn join). Redis: không dùng cho tới khi ADR-008 chốt.

## 7. Error handling

RFC 9457 + mã `FAE_*`. Lỗi miền (409/422) không retry; lỗi hạ tầng (503 `FAE_SEED_UNAVAILABLE`) retry có backoff bởi Operator. Consumer event idempotent theo `eventId`. Chi tiết mã lỗi: [api-specification.md](api-specification.md).

## 8. Security

| Mối đe dọa | Biện pháp |
|---|---|
| Insider biết seed trước | Seed mã hóa, khóa ngoài DB; không API nào trả seed trước reveal; log truy cập khóa; tùy chọn beacon (D-FAE-01) |
| Grinding entry (tạo nhiều tài khoản) | Bắt buộc xác minh điện thoại; 1 entry/người; loại trùng trước bốc; `entryId` do server sinh |
| Sửa kết quả | DB trigger + không có API + audit (BR-FAE-005) |
| Lộ PII qua gói kiểm chứng | Pseudonym HMAC (BR-FAE-022) |
| Spam đăng ký | Rate limit (BR-FAE-020) |
| Né giới hạn bằng nhiều tài khoản | Khóa cụm (BR-FAE-035), D5 cụm tài khoản, giới hạn tích lũy |
| Dò ngưỡng phát hiện | Khách chỉ thấy lý do dạng phân loại; ngưỡng/trọng số không công khai (BR-FAE-040); bộ luật có phiên bản để thay đổi |
| Lạm dụng quyền hạn chế của Operator | Thời hạn tối đa 30 ngày, lý do bắt buộc, audit mức cao, khiếu nại do người khác xét (BR-FAE-034) |
| Lộ dữ liệu rủi ro | Chỉ OP/AD/SA đọc hồ sơ; PII che; lưu giữ có thời hạn (BR-FAE-040) |

Tổng quan: [security-overview.md](../../15-security/security-overview.md).

## 9. Performance & scalability (mục tiêu nghiên cứu, chưa đo)

| Hạng mục | Mục tiêu (target) |
|---|---|
| `getOrderingKey` | p95 ≤ 2 ms (thuần CPU + cache) |
| Thực thi draw 200.000 entry | ≤ 10 s, bộ nhớ ≤ 256 MB |
| `reserveQuota` thêm vào transaction hold | ≤ 5 ms p95 ở 1.000 TPS trên một bucket |
| `reservePurchaseAllowance` thêm vào transaction hold | ≤ 5 ms p95 (dòng bộ đếm theo tài khoản nên ít tranh chấp hơn quota) |
| Chấm điểm sau tín hiệu | Hồ sơ cập nhật ≤ 5 s sau event ở mức target 50.000 người dùng đồng thời |

Phương pháp đo: [benchmark-plan.md](benchmark-plan.md). Rủi ro R07 (benchmark trên một máy) — báo cáo phải ghi cấu hình máy.

## 10. Observability

Metrics: `fae_ordering_key_latency_ms`, `fae_admission_allowed{policy}`, `fae_quota_used_ratio{bucket}`, `fae_quota_reserve_rejected_total`, `fae_draw_execute_duration_ms`, `fae_wrm_fallback_total`, `fae_allowance_rejected_total{limitType}`, `fae_risk_signals_total{detector}`, `fae_risk_backlog`, `fae_restrictions_active{type}`, `fae_appeals_overdue`, `fae_false_positive_ratio` (cận dưới). Log có `policyId`, `drawId`, `correlationId`. Cảnh báo: fallback FIFO > 0, lệch quota từ đối soát, seed không giải mã được.

## 11. Patterns & SOLID

| Pattern / nguyên tắc | Áp dụng |
|---|---|
| Strategy | Mỗi chiến lược implement `AccessStrategy { orderingKey(); planBatch(); }` |
| Composite | `HybridStrategy` chứa danh sách `AccessStrategy` (≤ 3) |
| State | State machine policy/draw/entry với bảng chuyển hợp lệ |
| Facade | `FairAccessService` cho module khác |
| Transactional Outbox | Event cùng transaction |
| SRP | Tách thuật toán thuần khỏi I/O → test và tái dùng cho mô phỏng |
| OCP | Thêm chiến lược mới không sửa WRM |
| DIP | WRM phụ thuộc interface `FairAccessPort`, không phụ thuộc class cụ thể |

## 12. Bổ sung theo đặc tả v2 — điểm kiểm tra và chế độ lỗi

| Điểm kiểm tra | Gọi bởi | Kiểm tra | Khi FAE lỗi |
|---|---|---|---|
| API-FAE-020 `getOrderingKey` | MOD-05 khi join | Hạn chế `QUEUE_BLOCKED`, vị trí cụm, khóa thứ tự | MOD-05 fallback FIFO (BR-FAE-001) — vị trí cụm không kiểm tra, ghi cờ để đối soát sau |
| API-FAE-028 `checkSessionAdmission` | MOD-05 trước khi cấp quyền | Phiên đồng thời, hạn chế, quyền mua | MOD-05 áp mặc định 1 phiên/tài khoản |
| API-FAE-021 + API-FAE-027 | MOD-04 trong transaction hold | Cohort, quyền, hạn chế, hạn mức, tái sử dụng quyền | Hold bị từ chối (fail-closed, bảo vệ INV-009) |
| API-FAE-009 | Customer đăng ký bốc thăm | Hạn chế `QUEUE_BLOCKED`, `VERIFICATION_REQUIRED` | Lỗi 503, khách thử lại |

Tra cứu hạn chế tại mọi điểm kiểm tra dùng index `access_restrictions(user_id, status, expires_at)` và so `expires_at > now()` trực tiếp, nên hạn chế hết hạn có hiệu lực ngay cả khi job hết hạn trễ. Cache tư cách trong MOD-05 (nếu có) phải làm mới khi nhận `access.restriction.applied/lifted`.

**Phase:** toàn bộ phần bổ sung thuộc Phase 4. Tín hiệu ML (MOD-11) và mô phỏng (MOD-19) chỉ có từ Phase 5 — thiết kế không phụ thuộc cứng vào chúng.
