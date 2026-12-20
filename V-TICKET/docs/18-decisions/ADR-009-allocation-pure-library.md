# ADR-009 — Allocation là thư viện TypeScript thuần

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 20/12/2026 |
| Nguồn | Mindmap: "Allocation (thư viện thuần)", "packages/allocation (TypeScript)", "Dùng chung thư viện allocation" (Simulation) |
| Modules ảnh hưởng | MOD-06, MOD-15, MOD-17, MOD-18 (thuật toán); MOD-04, MOD-19, MOD-12 (gọi thư viện) |
| Invariants liên quan | Không ghi DB nên không trực tiếp; kết quả phải được BKG kiểm tra lại qua INV-001 |

## Context

Cùng một thuật toán chọn ghế phải chạy ở ba nơi: API (gợi ý ghế cho một nhóm), worker (phân bổ nhiều nhóm, tái phân bổ
500–5.000 ghế — mục tiêu nghiên cứu), simulator tất định (PoC-07). Kết quả phải tái lập được để so với lời giải ILP của Python OR-Tools.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Thuật toán nằm trong NestJS service, đọc DB trực tiếp | Viết nhanh | Không tái lập, khó benchmark, simulator phải dựng DB |
| O2. **Thư viện thuần** `(snapshot, request, config, seed, now) → result`, không phụ thuộc NestJS/Prisma | Tái lập, test dễ, dùng chung API/worker/simulator | Phải định nghĩa kiểu snapshot; gọi từ module cần lớp chuyển đổi (ACL) |
| O3. Service Python riêng | Dùng thẳng OR-Tools | Thêm runtime trên đường đi đồng bộ; trễ mạng; lệch stack |

## Decision (proposed)

O2. Python OR-Tools chỉ dùng **offline** để đối chiếu. Mọi thuật toán có timeout + fallback greedy (rủi ro R05).

**Vị trí package còn mở:** mindmap ghi `packages/allocation`, nhưng repo hiện chỉ có `V-TICKET/Backend` và `V-TICKET/Frontend` (rỗng).
Hai phương án: (a) monorepo workspace `V-TICKET/packages/allocation`; (b) thư mục `V-TICKET/Backend/src/libs/allocation`.
(a) cho phép Frontend dùng lại (ví dụ preview gợi ý) nhưng cần cấu hình workspace. Quyết định khi khởi tạo repo code.

## Consequences

- Kết quả allocation là **đề xuất**; BKG vẫn thực hiện hold có điều kiện và có thể trả 409 nếu ghế vừa bị giữ.
- Snapshot đầu vào phải có version để log trong `allocation_requests`/`allocation_results`.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Ghế liền nhau đúng | PoC-04, so với brute force trên bộ dữ liệu nhỏ | Khớp kết quả tối ưu |
| Global allocation | PoC-05, so với ILP OR-Tools | Ghi khoảng cách tối ưu (gap), occupancy, orphan rate, thời gian — số thật |
| Tái lập | Chạy 2 lần cùng seed | Kết quả giống hệt |
