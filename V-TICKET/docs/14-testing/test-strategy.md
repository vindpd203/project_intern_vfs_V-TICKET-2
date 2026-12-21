# Test Strategy — V-TICKET 2.0

> Đã có khung Express, PostgreSQL và 15 route Identity. Phạm vi còn lại theo [tiến độ](../../../PROGRESS.md).
> Mục tiêu benchmark (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế, 0% bán trùng…) là **mục tiêu nghiên cứu**, không phải kết quả đã đạt.
> Cập nhật 20/12/2026 (lần 2) theo đặc tả v2: 8 trạng thái ghế, vùng kiểm thử mới (§1.1), tên môi trường theo MOD-14 (§5), lộ trình 5 phase.

## 1. Mục tiêu kiểm thử (theo mục "Kiểm chứng" của mindmap)

| # | Điều phải chứng minh | Tầng chính | File |
|---|---|---|---|
| 1 | Không bán trùng ghế | Concurrency + Integration | [concurrency-testing](concurrency-testing.md) |
| 2 | Không ghi trùng thanh toán | Concurrency + Integration | [concurrency-testing](concurrency-testing.md) |
| 3 | Phục hồi giao dịch dở dang | Failure simulation | [failure-simulation](failure-simulation.md) |
| 4 | So sánh thuật toán tái lập được | Unit (seed) + Benchmark | [unit-testing](unit-testing.md), [benchmark-strategy](../11-algorithms/benchmark-strategy.md) |
| 5 | Đo orphan rate và occupancy | Benchmark MOD-13 | [performance-testing](performance-testing.md) |
| 6 | Mô phỏng tất định | Unit + Integration | [unit-testing](unit-testing.md) |
| 7 | Benchmark ghi rõ cấu hình máy, quy đổi quy mô | Performance | [performance-testing §5](performance-testing.md) |
| 8 | Bộ đếm tính đúng = 0 trong mọi lượt chạy có tải (ghế bán trùng, vé/payment/refund/bút toán/check-in trùng) | Concurrency + Performance + Failure (MOD-13) | [performance-testing §2.1](performance-testing.md) |

### 1.1. Vùng kiểm thử bổ sung theo đặc tả v2

File trong `14-testing/` chỉ tham chiếu; test case được định nghĩa trong `test-cases.md` của module sở hữu.

| Vùng | Module / Feature | Rủi ro phải chứng minh không xảy ra | Tầng chính | TC tham chiếu (module) |
|---|---|---|---|---|
| Engine phê duyệt chung | MOD-01 FEAT-ACC-028, FEAT-ACC-029 | Người yêu cầu tự duyệt (SoD); hai request `PENDING` cho cùng đối tượng; lịch sử quyết định bị sửa; event `identity.approval.*` mất hoặc giao trùng | Integration + Recovery | TC-ACC-070, TC-ACC-097, TC-ACC-099, TC-ACC-100, TC-ACC-101, TC-ACC-104 |
| Notification Center: gửi lại khi lỗi | MOD-14 FEAT-OPS-026…029 | Delivery `FAILED` không được gửi lại; gửi trùng khi retry; người không có quyền gửi lại | Integration + Permission + E2E | TC-OPS-066, TC-OPS-075 |
| Customer Support | MOD-09 FEAT-TKT-022…027 | Tệp đính kèm độc hại/vượt dung lượng được nhận; case mất người xử lý khi phân công Staff hết hạn | Integration + Recovery | TC-TKT-095, TC-TKT-100 |
| Ghế `PAYMENT_PENDING` + grace period, thanh toán trễ (WF-GEN-014) | MOD-04, MOD-08 | Sweeper thu hồi nhầm ghế đang thanh toán; ghế kẹt `PAYMENT_PENDING` quá TTL + grace | Integration + Concurrency | TC-BKG-095, TC-BKG-096, TC-LAB-061 |
| Đã trả tiền chưa có vé (WF-GEN-015) | MOD-08 `payment.payment.orphaned` | Đơn `PAID` không vé không được phát hiện hoặc không được bồi hoàn | Integration + Recovery | TC-PAY-079, TC-PAY-080 |
| Khu đứng (bộ đếm theo khu) | MOD-04 FEAT-BKG-019 | Bán vượt sức chứa khu (INV-009) | Concurrency | TC-BKG-062, TC-BKG-063 |
| Danh mục lỗi của LAB | MOD-13 FEAT-LAB-008 (catalog BR-LAB-017) | Hệ thống không tự phục hồi sau lỗi hạ tầng/phụ thuộc | Failure simulation | TC-LAB-009, TC-LAB-045, TC-LAB-060…063 — [failure-simulation §2.1](failure-simulation.md) |
| Bộ đếm tính đúng | MOD-13 FEAT-LAB-016 (BR-LAB-025) | Bộ đếm báo 0 khi thực ra không đo được | Unit + Business rule | TC-LAB-064, TC-LAB-065 |
| Undo/redo Seat Map Studio | MOD-03 FEAT-MAP-017 | Undo làm mất `seat_key`; xung đột revision giữa hai editor | Unit + E2E | TC-MAP-019, TC-MAP-054 |

### 1.2. Số test case dự kiến theo module

Đếm bằng script trên `06-modules/*/test-cases.md` ngày 20/12/2026 (số mã `TC-<CODE>-NNN` được định nghĩa, gồm cả mục đánh dấu Deprecated). Tất cả **Planned**, chưa chạy.

| Module | Số TC | Module | Số TC |
|---|---|---|---|
| MOD-01 ACC | 105 | MOD-11 AIM | 91 |
| MOD-02 EVT | 123 | MOD-12 RCV | 99 |
| MOD-03 MAP | 96 | MOD-13 LAB | 70 |
| MOD-04 BKG | 107 | MOD-14 OPS | 80 |
| MOD-05 WRM | 77 | MOD-15 GSO | 85 |
| MOD-06 SSA | 100 | MOD-16 FAE | 86 |
| MOD-07 PRC | 88 | MOD-17 FRG | 73 |
| MOD-08 PAY | 120 | MOD-18 REC | 72 |
| MOD-09 TKT | 104 | MOD-19 TWN | 93 |
| MOD-10 RSL | 75 | MOD-20 TTM | 94 |
| **Tổng** | | | **1.838** (gồm 5 Deprecated; thêm 42 TC-GEN → 1.880; khớp `node scripts/docs/check.mjs`, dòng `TC`) |

## 2. Test pyramid

```mermaid
flowchart TB
    UAT["UAT / Acceptance (AC-CODE-NNN, thủ công + E2E)"]
    E2E["E2E Playwright (hành trình chính)"]
    PERF["Performance k6 / Failure simulation (nightly, trước release)"]
    CONC["Concurrency (PostgreSQL thật, nhiều kết nối)"]
    INT["Integration (Express + PostgreSQL service container)"]
    UNIT["Unit (domain, allocation, simulator, FE logic)"]
    UAT --> E2E --> PERF --> CONC --> INT --> UNIT
```

| Tầng | Chứng minh điều gì | Không chứng minh | Tỷ trọng số test (định hướng) | Thời gian chạy mục tiêu |
|---|---|---|---|---|
| Unit | Bảng chuyển trạng thái, tính tiền, chính sách, thuật toán đúng và tất định | Constraint DB, race thật | Nhiều nhất (~70%) | < 1 phút |
| Integration | Constraint/index/trigger DB thực thi invariant; transaction + outbox nguyên tử; API + guard phân quyền | Hành vi dưới tải | ~20% | < 10 phút |
| Concurrency | Dưới N request song song thật, invariant vẫn giữ | Throughput/latency ở quy mô mục tiêu | Ít, giá trị cao | < 15 phút |
| E2E | Người dùng hoàn thành hành trình qua UI thật | Mọi nhánh lỗi | ~10 hành trình | < 20 phút |
| Performance | Latency/throughput/điểm gãy so với mục tiêu nghiên cứu | Tính đúng nghiệp vụ (chỉ kiểm hậu điều kiện) | Theo profile | Theo profile |
| Failure simulation | Hệ thống suy giảm có kiểm soát và tự phục hồi | — | Theo danh mục lỗi | Theo kịch bản |
| Acceptance | Đáp ứng AC đã thống nhất với stakeholder | — | Theo AC | Theo đợt UAT |

## 3. Bao phủ invariant

| Invariant | Unit | Integration | Concurrency | Failure sim | E2E |
|---|---|---|---|---|---|
| INV-001 không bán trùng | Bảng chuyển 8 trạng thái ghế/hold | `UPDATE … WHERE status='AVAILABLE'` trả 0 dòng khi ghế ở bất kỳ trạng thái khác `AVAILABLE` | **10.000 request / 1 ghế** | Worker expire chết | Hai trình duyệt chọn cùng ghế |
| INV-002 không trùng vé, đủ vé sau phát hành | — | Partial unique index `tickets` | Phát vé trùng event | Relay giao lại event | — |
| INV-003 sổ cái cân bằng, không sửa | Tạo journal | Trigger cân bằng; role chỉ INSERT | Hoàn tiền song song | — | — |
| INV-004 ≤ 1 payment SUCCEEDED/đơn | Đơn 0 đồng `PAID` không có payment | Partial unique `payments` | **Replay idempotent payment** | Provider timeout | — |
| INV-005 hoàn ≤ đã trả | Tính toán | Khóa dòng đơn | Hai refund song song | Refund retry | — |
| INV-006 check-in một lần | Guard | Unique `checkins` | **Double check-in** hai cổng | Staff app offline rồi đồng bộ | Quét lại QR |
| INV-007 vé có đúng 1 chủ | Chuyển nhượng | `owner_user_id NOT NULL` + lịch sử | Chuyển nhượng và bán lại cùng lúc | — | — |
| INV-008 version PUBLISHED bất biến | Command undo bị khóa | Trigger chặn UPDATE | — | — | Studio publish |
| INV-009 HELD+PAYMENT_PENDING+RECOVERY_HOLD+SOLD ≤ sức chứa | Bộ đếm khu đứng | Cập nhật có điều kiện trên bộ đếm khu | Khu đứng bị tranh (TC-BKG-063) | — | — |
| INV-010 tổng tiền đúng | Pricing + voucher | Tính lại phía server | **Voucher race** | — | Checkout |
| INV-011 không tự đổi ghế đã xác nhận | Workflow Recovery | Vé cũ giữ nguyên khi plan FAILED | — | Worker chết khi thực thi plan | Khách chấp nhận offer |
| INV-012 sim không ghi vào vận hành | — | DB role `sim` không có quyền `public` | — | — | — |
| INV-013 append-only | — | UPDATE/DELETE `audit_logs`, `domain_events` bị từ chối | — | — | — |
| INV-014 một đơn một suất diễn | Guard | FK + check | — | — | — |
| INV-015 ví không âm | Tính số dư | Khóa dòng ví | Hai thanh toán ví song song | — | — |

## 4. Quy ước ID và nơi lưu test case

| Loại | Định dạng | Nơi định nghĩa |
|---|---|---|
| Test case | `TC-<CODE>-NNN` | `06-modules/<module>/test-cases.md` của module sở hữu hành vi (ví dụ [Booking](../06-modules/04-booking-engine/test-cases.md)) |
| Acceptance criteria | `AC-<CODE>-NNN` | `06-modules/<module>/acceptance-criteria.md` |
| Test xuyên module | `TC-GEN-NNN` | Module điều phối luồng đó định nghĩa nếu có; file trong `14-testing/` **không** định nghĩa TC, chỉ mô tả kỹ thuật và tham chiếu |

- Mỗi `TC` ghi: loại (positive, negative, boundary, permission, business rule, integration, concurrency, recovery, performance), tầng, liên kết FEAT/BR/AC/INV, kết quả mong đợi. Cột kết quả để trống cho đến khi chạy có bằng chứng.
- Tên test trong code chứa ID: `it('TC-BKG-0xx: …')` để truy vết từ báo cáo CI về tài liệu; ma trận truy vết: [requirements-traceability](../04-requirements/requirements-traceability.md).
- **Hiện trạng (kiểm 21/12/2026, `grep "TC-" V-TICKET/Backend/test`):** chỉ **5 mã TC** xuất hiện trực tiếp trong tên test, thuộc 3 trong 11 file `*.spec.ts` (TC-OPS-001, 004, 007, 010, 021). Phần lớn test hiện có chưa gắn mã TC, nên quy ước trên là **đích cần đạt**, chưa phải thực tế; bản ghi "Đạt" trong `test-cases.md` hiện chỉ ghi tên file test và ngày chạy cục bộ, chưa có SHA, nên không tái lập được.

### 4.1. Manifest theo từng lượt chạy (VT-P567-013, **Planned**)

Mỗi lượt chạy CI/nightly xuất một manifest (artifact, không commit vào repository) với một dòng cho mỗi TC được thực thi:

| Trường | Nội dung |
|---|---|
| `tc` | `TC-<CODE>-NNN` (nguồn: `test-cases.md`) |
| `testName` | Tên đầy đủ của `it`/`test` chứa mã TC, kèm đường dẫn file |
| `sha` | Commit SHA của lượt chạy; môi trường và phiên bản schema |
| `result` | `pass` / `fail` / `skipped` / `not-run` — lấy từ báo cáo Jest/k6 (`--json`), không nhập tay |
| `defect` | Mã lỗi (issue) khi `fail`, bỏ trống khi `pass` |
| `rerun` | SHA và kết quả của lần chạy lại sau sửa lỗi; lần chạy lại bắt buộc khi đổi vùng code mà TC bảo vệ |
| `log` | Đường dẫn log đã lọc theo `tc` (che PII/secret) |

Quy tắc: TC có trong `test-cases.md` nhưng không có dòng manifest = `not-run`, **không** được tính là đạt. Test có mã TC không tồn tại trong tài liệu = lỗi kiểm tra. Cột "Kết quả" trong `test-cases.md` chỉ được điền bằng dòng manifest có SHA.

**Ví dụ truy vết AC-OPS-001 → assertion → log đã lọc** (định dạng minh họa, chưa có lượt chạy thật):

| Bước | Giá trị |
|---|---|
| Acceptance criteria | AC-OPS-001 "Môi trường khởi động đúng và an toàn" → TC-OPS-001, TC-OPS-031, TC-OPS-032 (theo [acceptance-criteria](../06-modules/14-infrastructure-devops/acceptance-criteria.md)) |
| TC → tên test | TC-OPS-001 → `Backend/test/shared/config-and-logger.spec.ts` › `thiếu DATABASE_URL → ConfigError chỉ nêu tên biến, không chứa giá trị (TC-OPS-001)` (TC-OPS-031/032 chưa có test tự động → `not-run`, nên AC-OPS-001 chưa thể ghi đạt) |
| Assertion | `expect(run).toThrow(ConfigError)`; `variables` bằng `['DATABASE_URL','JWT_PRIVATE_KEY']`; `message` không chứa giá trị bí mật |
| Lệnh lọc | `npx jest -t "TC-OPS-001" --json --outputFile=run-<sha>.json` |
| Dòng manifest | `TC-OPS-001 | config-and-logger.spec.ts › … | <sha> | pass hoặc fail theo run-<sha>.json | defect: — | rerun: — | log: run-<sha>.log` |

Khi đổi xác thực hoặc cấu hình, tra manifest theo `tc` liên kết với AC/BR bị ảnh hưởng để biết ca nào phải chạy lại.

## 5. Môi trường kiểm thử

| Môi trường | Dùng cho | Dữ liệu | Ghi chú |
|---|---|---|---|
| `local` (Docker Compose) | Unit, integration, E2E khi dev | Seed nhỏ (1 sự kiện, ~500 ghế) | [docker](../16-devops/docker.md) |
| `test` (CI — GitHub Actions) | G1–G12 mỗi PR; nightly E2E, k6 smoke, concurrency quy mô CI | PostgreSQL service container mới mỗi run (D-VS-12) | [ci-cd](../16-devops/ci-cd.md) |
| `staging` | E2E trước release, UAT | Seed tất định, tài khoản test 10 role | [environments](../16-devops/environments.md) |
| `perf-lab` | Performance, concurrency quy mô lớn, failure simulation (MOD-13) | Dataset sinh tất định: 50.000 ghế, seed ghi lại | Tách biệt, cấu hình máy ghi trong báo cáo (rủi ro R07) |
| `demo` | Trình diễn, không chạy tải/tiêm lỗi | Seed trình diễn | Không phải production thương mại |

Dữ liệu test và mô phỏng chỉ ghi vào DB test hoặc schema `sim`/`lab` (INV-012). Không dùng PII thật.

## 6. Entry / exit criteria

| Tầng | Entry | Exit |
|---|---|---|
| Unit/Integration (mỗi PR) | Code biên dịch, migration áp dụng được | G1–G12 đạt ([code-quality](../13-engineering/code-quality.md)) |
| Concurrency | Constraint DB của INV-001/002/004/006 đã có migration | 0 vi phạm invariant trong mọi lần chạy; số thành công đúng kỳ vọng |
| E2E | Build FE/BE chạy trên Compose, seed thành công | 100% hành trình critical pass 3 lần liên tiếp (không flaky) |
| Performance | Chức năng ổn định, concurrency đạt, môi trường được mô tả | Báo cáo đủ trường bắt buộc; so sánh với mục tiêu (đạt/chưa đạt đều ghi thật) |
| UAT | E2E + concurrency đạt; AC được stakeholder chốt | Mọi AC trong phạm vi phase của đợt được ký xác nhận hoặc có quyết định chấp nhận lỗi ([acceptance-testing](acceptance-testing.md)) |
| Release | Tất cả trên + không có lỗi Critical/High mở | Ghi Worklog + PROGRESS với bằng chứng |

## 7. Phân loại mức nghiêm trọng lỗi

| Mức | Định nghĩa V-TICKET | Ví dụ |
|---|---|---|
| Critical | Vi phạm invariant, mất tiền, lộ dữ liệu | Bán trùng ghế; hai payment SUCCEEDED; IDOR xem vé người khác |
| High | Chức năng chính không dùng được, không có cách vòng | Không giữ được ghế; QR không quét được |
| Medium | Có cách vòng hoặc ảnh hưởng hẹp | Countdown hold lệch vài giây |
| Low | Hiển thị, chính tả | Sai màu chú thích ghế |

## 8. Liên kết

[unit-testing](unit-testing.md) · [integration-testing](integration-testing.md) · [e2e-testing](e2e-testing.md) · [concurrency-testing](concurrency-testing.md) · [performance-testing](performance-testing.md) · [failure-simulation](failure-simulation.md) · [acceptance-testing](acceptance-testing.md) · [business-invariants](../03-business-analysis/business-invariants.md)

## Kiểm tra xuyên module

42 kịch bản TC-GEN-001..042 bổ sung cho 1.838 mã riêng của module (tổng 1.880 cùng 42 TC-GEN). Xem [ma trận trực tiếp](../04-requirements/requirements-traceability.md#83-liên-kết-trực-tiếp-trong-test-case). Các hàng GEN nằm trong test-cases.md của module điều phối. Kiểm tra liên kết trong CI độc lập với chạy test nghiệp vụ. Mỗi kết quả phải ghi môi trường, SHA, dữ liệu, số đo và log. Chỉ ghi Verified sau khi toàn bộ tiêu chí đạt.

## Chọn bộ hồi quy theo thay đổi

| Thay đổi | Thiết lập và mức kiểm thử | Bằng chứng để nghiệm thu |
|---|---|---|
| Xác thực | Unit với đồng hồ cố định, API và PostgreSQL riêng, mailer thử. [TC-ACC-016..018, TC-GEN-015](../06-modules/01-account-identity/test-cases.md) | Mã lỗi, số token và số thư, trạng thái phiên. Không lưu JWT hoặc liên kết thật |
| Scope và phê duyệt | Hai tổ chức, một user nhiều role, một user mỗi role, assignment hết hạn và đúng hạn, API trực tiếp và UI. TC-GEN-016/030 | Ma trận theo scope, so số bước và audit trước/sau. Ghi rõ bước bị chặn khi policy chưa được duyệt |
| Hold, thanh toán và vé | [Tranh chấp C01](concurrency-testing.md), callback lặp, dừng worker sau commit, [E2E](e2e-testing.md) mua và quét lại | Kiểm trạng thái DB, outbox, vé, ledger theo INV-001..005, kể cả sau phục hồi. Tách [kết quả tải](performance-testing.md) khỏi kết quả đúng nghiệp vụ |
| Hạ tầng | [TC-GEN-011/017/018/021](../06-modules/14-infrastructure-devops/test-cases.md), chạy cả nhánh lỗi và khôi phục | Báo cáo gắn SHA, mốc phát hiện, nhận cảnh báo và xác minh, số vi phạm invariant, log đã che |

Sau sửa lỗi, chạy lại ca tái hiện cùng các luồng dùng chung dữ liệu hoặc permission đã thay đổi. Dùng fixture tổng hợp, ghi seed và phiên bản schema. Thất bại do môi trường giữ riêng với lỗi nghiệp vụ. Chuyển [UAT](acceptance-testing.md) kèm vai trò thực hiện, AC và bằng chứng tương ứng. Trạng thái Planned hoặc thiếu bằng chứng không được tính là đạt.

## 9. Bộ test invariant bắt buộc (Phase 3 — 21/12/2026)

> Tất cả **Planned**, chưa chạy. Dùng lại mã TC/TC-GEN đã có; file này không định nghĩa TC mới. Cột "Khi fail" giúp phân biệt lỗi thiết kế với lỗi môi trường.

| Test ID | Yêu cầu | ADR | Tiền điều kiện | Dữ liệu | Thực thi | Kỳ vọng | Kiểm chứng | Khi fail nghĩa là |
|---|---|---|---|---|---|---|---|---|
| C01, TC-GEN-009 | INV-001, NFR-011, NFR-015 | ADR-002, ADR-012 | Migration constraint hold/ghế; PostgreSQL thật (service container) | 1 ghế `AVAILABLE`, N user (100 ở CI, 10.000 ở perf-lab), mỗi user một key | N `POST /holds` song song qua nhiều kết nối | Đúng 1 × 201 và (N − 1) × 409 `BKG_SEAT_UNAVAILABLE`, **0 response 5xx** (503 = FAIL C01; ngưỡng 5xx ≤ 0,1% chỉ của stress L6 và chạy tải NFR-011, không áp C01); có start barrier và log overlap | `double_sold_seats = 0`; đếm hold hiệu lực trên ghế = 1 | Điều kiện UPDATE hoặc unique thiếu — lỗi thiết kế, chặn release |
| C06, C07, C08, TC-GEN-012 | INV-004, NFR-016 | ADR-007, ADR-013 | Đơn `PENDING_PAYMENT` | Một callback hợp lệ; cùng key 100 lần; 20 key khác nhau | Gửi song song; callback lặp 10 lần | ≤ 1 payment `SUCCEEDED`; một bộ journal; một bộ vé | `duplicate_payments = 0`, `duplicate_ledger_entries = 0`, `duplicate_tickets = 0` | Consumer không idempotent hoặc thiếu partial unique `payments` |
| TC-BKG-034, TC-BKG-035, TC-GEN-013 | NFR-019, BR-BKG-011 | ADR-012 | Hold `ACTIVE` | Cùng `Idempotency-Key` + cùng body; cùng key khác body | Gửi lại `POST /orders` song song | Một đơn; response giống nhau; khác body → 422 `GEN_IDEMPOTENCY_KEY_REUSED` | Đếm `orders` theo hold = 1 | Idempotency record ghi ngoài tx nghiệp vụ |
| TC-BKG-018, TC-BKG-019, TC-GEN-010 | NFR-013, NFR-017 | ADR-012 | Đồng hồ DB điều khiển được hoặc TTL rút ngắn | Hold TTL ngắn | Để hết hạn; tắt sweeper; user khác giữ ghế | Ghế giữ lại được sau `expires_at` kể cả khi sweeper dừng (lazy check) | Hold cũ `EXPIRED`; hold mới 201 | Hạn tính theo giờ app thay vì `now()` DB, hoặc thiếu lazy check |
| C11, TC-TKT-012, TC-GEN-033 | INV-006 | — (đề xuất ADR QR, xem [security-overview §6.5](../15-security/security-overview.md#65-thiết-kế-qr--thẩm-định)) | Vé `ISSUED`, 2 assignment Staff hợp lệ | 2 thiết bị × 25 lần quét | Song song | Đúng 1 `ACCEPTED`, còn lại `REJECTED_ALREADY_CHECKED_IN` | `duplicate_checkins = 0` | Check-in đọc rồi ghi hai bước |
| C12, TC-PAY-048, TC-GEN-034 | INV-005, INV-003 | ADR-013 | Đơn đã trả 2.000.000 | 2 refund 1.500.000 song song | Song song | 1 thành công, 1 422 `PAY_REFUND_EXCEEDS_PAID`; sổ cái cân | `duplicate_refunds = 0`; Σ hoàn ≤ đã trả | Thiếu khóa dòng đơn/payment |
| TC-SSA-063, TC-SSA-088, contract test [unit-testing §4](unit-testing.md#4-thư-viện-allocation--contract-test-và-property-based-test) | BR-SSA-009, INV-001 | ADR-009 | Thư viện allocation thuần | Property-based có seed: sơ đồ, tỷ lệ đã bán, nhóm 1–6 | Mọi strategy | Không bao giờ trả ghế ngoài `AVAILABLE`, sai số lượng, vi phạm ràng buộc cứng; timeout → fallback có cờ | Thuộc tính đúng trên mọi seed; ghi seed khi fail | Lỗi thuật toán; seed fail phải thành test hồi quy |
| TC-GEN-016, TC-EVT-034, TC-EVT-068, TC-BKG-028, TC-TKT-030 | SEC-008, SEC-009, NFR-022 | ADR-016 | Hai tổ chức, 10 role, Staff có/không assignment | Fixture tổng hợp | Gọi mọi route bằng mọi role | Ngoài scope → 404 (đối tượng) hoặc 403 (chức năng); route thiếu khai báo quyền → test fail | Ma trận route × role khớp [permission-matrix](../05-roles-permissions/permission-matrix.md) | Thiếu lọc scope trong truy vấn — Critical |
| TC-BKG-023, TC-BKG-084 | INV-010, SEC-019 | — | Đơn có hạng vé | Body chứa `totalAmount: 1` | `POST /orders`, checkout | Giá server; field giá client bị bỏ qua/từ chối | Tổng = báo giá PRC | Schema nhận field giá |
| TC-PAY-079, TC-PAY-080, F10 | WF-GEN-015, INV-002 | ADR-007 | Relay hoặc consumer TKT bị dừng | Đơn `PAID` | Dừng relay → bật lại; consumer lỗi vĩnh viễn | Vé phát đúng một lần; hoặc refund `TICKET_NOT_ISSUED` | Truy vấn [monitoring §9.5](../16-devops/monitoring.md#95-truy-vấn-phát-hiện-chỉ-đọc-chạy-trong-job-đề-xuất) trả 0 dòng sau phục hồi | Outbox không cùng tx hoặc orphan detector sai |

Điều kiện hợp lệ của mọi test concurrency: dùng PostgreSQL thật (không mock), nhiều kết nối pool, `maxWorkers` không che race; kết quả ghi SHA + seed. Dùng mock DB cho các ca này **không** được tính là bằng chứng.

## 10. Test kiến trúc

| Quy tắc | Nguồn | Cách kiểm (không thêm dependency) | Test |
|---|---|---|---|
| `domain/`, `application/` không import `express`, `pg`, `zod`, `jsonwebtoken`, `argon2` | ADR-016 | Jest đọc file `src/modules/*/{domain,application}/**/*.ts`, regex `from '…'` so với danh sách cấm | TC-GEN-023 |
| Module khác chỉ import qua `modules/<x>/index.ts` | AGENTS.md §5 | Jest: import có đường dẫn `modules/<x>/` khác module hiện tại mà không kết thúc ở `index` → fail | TC-GEN-023 |
| Module chỉ ghi bảng mình sở hữu | [domain-model §2](../08-system-design/domain-model.md) | Jest quét chuỗi SQL `INSERT INTO|UPDATE|DELETE FROM <bảng>` trong `infrastructure/persistence` so với bảng sở hữu | TC-GEN-023 |
| Thư viện allocation thuần | ADR-009 | Như dòng 1 cho thư mục thư viện; thêm cấm `Date.now`/`Math.random` không qua tham số seed | TC-GEN-023 |
| Route nào cũng khai báo quyền | SEC-008 | Mỗi module khai báo route kèm quyền ở một chỗ; test đối chiếu danh mục đó với route thực sự trả khác 404 khi gọi không token (không dựa vào thuộc tính nội bộ của Express 5) | TC-GEN-016 |

Chuyển sang ESLint `no-restricted-imports` hoặc dependency-cruiser chỉ khi regex sinh báo sai nhiều lần.
