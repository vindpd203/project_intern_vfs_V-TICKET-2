# Test Strategy — V-TICKET 2.0

> Chiến lược kiểm thử tổng thể. **Toàn bộ test là dự kiến (Planned)** — chưa có code, chưa thực thi, không có kết quả Passed.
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
| MOD-06 SSA | 97 | MOD-16 FAE | 86 |
| MOD-07 PRC | 87 | MOD-17 FRG | 73 |
| MOD-08 PAY | 119 | MOD-18 REC | 72 |
| MOD-09 TKT | 104 | MOD-19 TWN | 93 |
| MOD-10 RSL | 75 | MOD-20 TTM | 94 |
| **Tổng** | | | **1.833** |

## 2. Test pyramid

```mermaid
flowchart TB
    UAT["UAT / Acceptance (AC-CODE-NNN, thủ công + E2E)"]
    E2E["E2E Playwright (hành trình chính)"]
    PERF["Performance k6 / Failure simulation (nightly, trước release)"]
    CONC["Concurrency (Testcontainers, nhiều kết nối thật)"]
    INT["Integration (NestJS + PostgreSQL Testcontainers)"]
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
| INV-002 ghế SOLD ↔ đúng 1 vé | — | Partial unique index `tickets` | Phát vé trùng event | Relay giao lại event | — |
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

## 5. Môi trường kiểm thử

| Môi trường | Dùng cho | Dữ liệu | Ghi chú |
|---|---|---|---|
| `local` (Docker Compose) | Unit, integration, E2E khi dev | Seed nhỏ (1 sự kiện, ~500 ghế) | [docker](../16-devops/docker.md) |
| `test` (CI — GitHub Actions) | G1–G12 mỗi PR; nightly E2E, k6 smoke, concurrency quy mô CI | Testcontainers tạo DB mới mỗi lần | [ci-cd](../16-devops/ci-cd.md) |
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
