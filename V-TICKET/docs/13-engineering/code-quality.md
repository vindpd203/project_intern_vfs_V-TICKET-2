# Code Quality — V-TICKET 2.0

> Quality gate, ngưỡng đo, checklist review và CI checks. **Đề xuất** — áp dụng từ commit code đầu tiên. Xem [các job đã chạy và phần còn thiếu](../16-devops/ci-cd.md).
> 11 yếu tố chất lượng, chỉ số đo và quy trình 8 bước: báo cáo [Day 1 §4.3–4.6](../../../report/Day1_18_12_2026.md).
> Với V-TICKET, **Correctness** (invariant INV-001..015) đứng trên mọi chỉ số khác.

## 1. Quality gate (PR không merge được nếu trượt)

| # | Gate | Ngưỡng | Công cụ đề xuất | Áp dụng |
|---|---|---|---|---|
| G1 | Type check | 0 lỗi, `strict: true` | `tsc --noEmit` | BE, FE, allocation |
| G2 | Lint | 0 error; warning không tăng so với `main` | ESLint + `@typescript-eslint` — **Current: chưa cài ở Backend**; CI mới có typecheck + test. Cài trước MOD-04 vì `no-floating-promises` là lưới chính chống nuốt lỗi | BE, FE |
| G3 | Format | Không khác biệt | Prettier `--check` | Toàn bộ |
| G4 | Unit test | 100% pass | Jest (FE có thể Vitest) | BE, FE |
| G5 | Integration test | 100% pass | Jest + Testcontainers PostgreSQL | BE |
| G6 | Coverage code mới | ≥ 80% dòng; `domain/` của BKG, PAY, TKT, RCV và thư viện allocation ≥ 90% nhánh | Jest coverage | BE |
| G7 | Ranh giới module | 0 vi phạm import chéo vào nội bộ context khác; allocation không import `express`, `pg`, `zod` | dependency-cruiser hoặc ESLint `no-restricted-imports` | BE |
| G8 | Migration | kiểm tra drift khớp schema; migration không sửa file đã merge | Công cụ migration chờ chọn | BE |
| G9 | Dependency vulnerability | 0 high/critical chưa có ngoại lệ được ghi nhận | `npm audit` (hoặc tương đương) | BE, FE |
| G10 | Secret scan | 0 phát hiện | gitleaks hoặc GitHub secret scanning | Toàn repo |
| G11 | Build | Thành công | `npm run build` (`tsc -p tsconfig.build.json`, BE — Current), `vite build` (FE) | BE, FE |
| G12 | Concurrency suite | Pass (đánh dấu bắt buộc khi PR chạm `modules/booking`, `modules/payment`, `modules/ticketing`) | Jest + Testcontainers | BE |

E2E (Playwright), k6 smoke và failure simulation chạy **nightly / trước release**, không chặn từng PR — [test-strategy §5](../14-testing/test-strategy.md).

## 2. Ngưỡng chỉ số (tham khảo từ báo cáo Day 1)

| Chỉ số | Ngưỡng | Ngoại lệ chấp nhận |
|---|---|---|
| Cyclomatic complexity | ≤ 10 / hàm | Hàm thuật toán allocation/Recovery có thể ≤ 15 nếu có test bao mọi nhánh và comment độ phức tạp |
| Cognitive complexity | ≤ 15 / hàm | Như trên |
| Độ dài hàm | ≤ 50 dòng (khuyến nghị) | Bảng chuyển trạng thái, mapping lỗi (dữ liệu, không phải logic) |
| Duplication code mới | ≤ 3% | — |
| `any` / `@ts-ignore` | 0 không có comment lý do | — |
| Lỗi/lỗ hổng nghiêm trọng | 0 | — |

Lưu ý (báo cáo Day 1): coverage cao không có nghĩa test tốt. Test của invariant phải **assert trạng thái DB sau cùng** (ví dụ đếm vé hợp lệ của một ghế = 1), không chỉ assert HTTP 200.

## 3. Lint rules bắt buộc

| Rule | Lý do V-TICKET |
|---|---|
| `@typescript-eslint/no-floating-promises`, `no-misused-promises` | Event/outbox bị thả nổi = mất sự kiện |
| `no-empty` (gồm catch) | Không nuốt lỗi ([error-handling §3](error-handling.md)) |
| `@typescript-eslint/no-explicit-any` | Trạng thái và tiền phải có kiểu |
| `no-restricted-syntax` cấm `Date.now()`/`new Date()` trong `domain/` | Dùng port `Clock` để test hết hạn hold, PRNG có seed cho simulator |
| `no-restricted-syntax` cấm `Math.random()` trong allocation/simulation | Kết quả phải tái lập được (PoC-07) |
| `no-console` | Dùng logger có `traceId`, không log PII |

## 4. Checklist code review

| Nhóm | Câu hỏi reviewer |
|---|---|
| Nghiệp vụ | Thay đổi có chạm invariant nào (INV-xxx)? Có test chứng minh invariant vẫn giữ? Trạng thái dùng đúng [domain-model](../08-system-design/domain-model.md)? |
| Đồng thời | Có đọc-rồi-ghi trên `performance_seats`, `payments`, `tickets` không qua cập nhật có điều kiện/khóa? Transaction có ôm lời gọi mạng (provider) không? |
| Idempotency | Endpoint tạo hold/đơn/thanh toán/hoàn tiền có `Idempotency-Key`? Handler event có idempotent? |
| Phân quyền | Có kiểm permission **và** scope (own/organization/assigned)? Query có lọc theo scope ngay trong `WHERE`? Hành động nhạy cảm có ghi `audit_logs`? |
| Dữ liệu | PII có bị log/trả về cho role không được xem? Tiền có dùng `bigint` VND? Thời gian UTC? |
| Sự kiện | Event ghi qua outbox trong cùng transaction? Tên event thuộc danh mục chuẩn? |
| Lỗi | Lỗi nghiệp vụ có mã `<CODE>_<UPPER_SNAKE>`, thông điệp tiếng Việt? Không lộ stack/SQL? |
| Thiết kế | Có abstraction/pattern thừa ([design-patterns §10](design-patterns.md))? Có import chéo context? |
| Tài liệu | Đã đồng bộ tài liệu module theo mục *Documentation Synchronization* của [AGENTS.md](../../../AGENTS.md)? Trạng thái `Implementation Status` cập nhật **có bằng chứng**? |

## 5. CI checks (GitHub Actions — đề xuất)

| Workflow | Trigger | Job | Gate |
|---|---|---|---|
| `ci.yml` | PR, push `main` | install → typecheck → lint → format → unit → integration (Testcontainers) → coverage → build → audit → secret scan | G1–G11 |
| `concurrency.yml` | PR chạm booking/payment/ticketing; nightly | Bộ test tranh chấp ([concurrency-testing](../14-testing/concurrency-testing.md)) | G12 |
| `nightly.yml` | Lịch hằng đêm | E2E Playwright, k6 smoke, failure simulation rút gọn | Báo cáo, không chặn PR |
| `docs.yml` | PR chạm `V-TICKET/docs/**` | Kiểm link nội bộ, kiểm ID trùng | Chặn merge nếu link hỏng/ID trùng |

Chi tiết pipeline và runner: [ci-cd.md](../16-devops/ci-cd.md). Definition of Done: [definition-of-done.md](../17-planning/definition-of-done.md).

## 6. Liên kết

[coding-conventions](coding-conventions.md) · [clean-code](clean-code.md) · [test-strategy](../14-testing/test-strategy.md) · [security-requirements](../15-security/security-requirements.md)
