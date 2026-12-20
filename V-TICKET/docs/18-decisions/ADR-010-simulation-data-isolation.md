# ADR-010 — Cô lập dữ liệu mô phỏng và benchmark

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 20/12/2026 |
| Nguồn | Mindmap: "Simulation (dữ liệu tách riêng)", "Dữ liệu tách khỏi vận hành thật" |
| Modules ảnh hưởng | MOD-19, MOD-13, MOD-12 (dry-run), MOD-16 (thử chính sách) |
| Invariants liên quan | INV-012 |

## Context

Simulation sinh hàng trăm nghìn người mua ảo, đơn, thanh toán lỗi; Recovery dry-run phương án trước khi Organizer duyệt.
Nếu dữ liệu này lọt vào bảng vận hành, báo cáo doanh thu, tồn kho ghế, sổ cái sẽ sai.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Cột `is_simulation` trên bảng vận hành | Dùng chung code | Mọi query phải nhớ lọc; một lần quên là sai dữ liệu thật |
| O2. **Schema riêng `sim`, `lab` + DB role riêng** | Cô lập bằng quyền DB; cùng instance, dễ snapshot | Cần ánh xạ mô hình; tranh tài nguyên với vận hành (FM-10) |
| O3. Database/instance riêng | Cô lập tuyệt đối, kể cả tài nguyên | Thêm hạ tầng; snapshot từ vận hành sang phức tạp hơn |

## Decision (proposed)

O2 cho MVP: role `vticket_sim` chỉ ghi `sim.*`, `vticket_lab` chỉ ghi `lab.*`, không có quyền ghi `public`. Simulator dùng
Allocation library ([ADR-009](ADR-009-allocation-pure-library.md)) in-memory, chỉ lưu kết quả vào `sim`. Event mô phỏng mang `environment = SIMULATION`
và không vào `outbox_messages` vận hành. Chuyển O3 nếu FM-10 xảy ra thường xuyên.

## Consequences

- Snapshot từ `public` sang `sim` phải ẩn danh (Analyst không xem PII).
- Benchmark kết quả lưu `lab.benchmark_results` kèm cấu hình máy (R07).

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Role không ghi chéo | Test quyền DB với Testcontainers | `INSERT` vào `public.*` bằng role sim/lab bị từ chối |
| Simulator tất định | PoC-07: chạy lại cùng seed | Chuỗi `sim.run_events` giống hệt |
