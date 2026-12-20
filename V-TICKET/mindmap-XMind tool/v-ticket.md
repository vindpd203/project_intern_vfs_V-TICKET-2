# V-TICKET — Intelligent Ticketing & Adaptive Resource Optimization

## 1. Why — Vấn đề
- Tải đột biến khi mở bán
- Tranh chấp ghế, nguy cơ bán trùng
- Nhóm không có ghế liền nhau
- Ghế lẻ làm giảm doanh thu
- Chính sách bán dựa trên cảm tính
- Sự cố sát giờ diễn xử lý thủ công
- Giao dịch dở dang khó truy vết

## 2. What — Ba trụ cột
- Optimization
  - Smart Seat Allocation (từng nhóm)
  - Global Seat Optimization (nhiều nhóm)
  - Giảm ghế lẻ, tăng lấp đầy
- Simulation
  - Hành vi người mua
  - Chính sách kinh doanh
  - Sự cố vận hành
  - Tái lập bằng random seed
- Recovery
  - Phát hiện và phân tích tác động
  - Tìm ghế thay thế, giữ nhóm
  - So sánh chiến lược, phê duyệt
  - Phát hành lại vé, hoàn tiền

## 3. Who — Người dùng
- Customer
  - Khách đi nhóm
  - Khách cần hỗ trợ tiếp cận
- Organizer
- Operator
- Admin
- Mở rộng (P1+)
  - Venue Manager
  - Staff
  - Accountant
  - Analyst
  - Super Admin

## 4. Modules — 6 nhóm, 20 module
### A. Core Management
- M01 Account & Identity [MVP cơ bản]
- M02 Event Management [MVP]
- M03 Seat Map Engine [MVP rút gọn]
### B. Booking & Distribution
- M04 Real-time Booking [MVP]
- M05 Virtual Waiting Room [MVP nhẹ]
- M06 Smart Seat Allocation [MVP]
- M07 Global Seat Optimization [MVP]
- M08 Fair Access Engine [P1]
### C. Commerce & Finance
- M09 Dynamic Pricing & Promotion [P1]
- M10 Wallet & Payment [MVP mô phỏng]
- M11 Ticket & Check-in [MVP cơ bản]
- M12 Resale Marketplace [P2]
### D. Intelligence
- M13 AI & Machine Learning [P2]
- M14 Predictive Fragmentation [P2]
- M15 Explainable Recommendation [P1]
### E. Simulation & Recovery
- M16 Event Digital Twin [MVP lõi]
- M17 Adaptive Recovery [MVP 1 kịch bản]
- M18 Transaction Time Machine [P1]
### F. Engineering
- M19 Performance Lab [xuyên suốt]
- M20 Infrastructure & DevOps [xuyên suốt]

## 5. How — Kiến trúc
- Modular Monolith (D-001)
- Bounded Contexts
  - Identity
  - Catalog
  - Venue & Layout
  - Inventory & Booking
  - Allocation (thư viện thuần)
  - Payment
  - Ticketing
  - Recovery
  - Simulation (dữ liệu tách riêng)
- Source of truth trạng thái ghế: PostgreSQL (D-002)
- Domain event log append-only
- Transactional Outbox

## 6. Tech Stack
- Frontend
  - React + TypeScript
  - Canvas 2D cho sơ đồ ghế (D-006)
  - TanStack Query, Zustand, Zod
- Backend
  - NestJS + TypeScript
  - REST + WebSocket
- Data
  - PostgreSQL + Prisma
  - Redis (chờ PoC)
- Thuật toán
  - packages/allocation (TypeScript)
  - Python + OR-Tools để đối chiếu
- Testing
  - Jest, Playwright, k6, Testcontainers
- DevOps
  - Docker Compose, GitHub Actions

## 7. Phương pháp
- Autonomy at Work
- Top-down Approach
- Bottom-up Validation (PoC, benchmark)
- Evidence-based Decision (ADR)
- Risk-driven Development

## 8. Kiểm chứng
- Không bán trùng ghế
- Không ghi trùng thanh toán
- Phục hồi giao dịch dở dang
- So sánh thuật toán tái lập được
- Đo orphan rate và occupancy
- Mô phỏng tất định
- Benchmark quy đổi quy mô, ghi rõ cấu hình máy

# V-TICKET — Ba trụ cột cốt lõi

## Optimization
### Bài toán
- Tìm k ghế liền nhau tốt nhất cho một nhóm
- Chấm điểm đa tiêu chí
  - Distance
  - Viewing Angle
  - Adjacency
  - Price
  - Fragmentation
  - Accessibility
- Phân bổ nhiều nhóm cùng lúc
- Giảm ghế lẻ (orphan seat)
### Ràng buộc
- Hard: số vé, hạng vé, ngân sách, accessibility, liền nhau
- Soft: vị trí trung tâm, góc nhìn, sở thích
### Thuật toán
- Baseline: brute force, greedy tuần tự
- Cải tiến: sliding window + prefix sum, local search
- Đối chiếu: ILP với OR-Tools
- Timeout + fallback greedy
### Chỉ số
- Allocation latency
- Occupancy rate
- Orphan seat rate
- Group satisfaction rate
- Revenue
### PoC
- PoC-04 ghế liền nhau
- PoC-05 global allocation

## Simulation
### Mô phỏng hành vi
- Người mua lẻ, đi nhóm, VIP
- Nhạy cảm giá, nhạy cảm vị trí
- Bỏ hàng đợi, bỏ giỏ hàng
- Thanh toán lỗi
### Mô phỏng kinh doanh
- Giá, sơ đồ, lịch mở bán
- Chính sách phân phối
- Dự báo doanh thu, lấp đầy
### Mô phỏng sự cố
- Redis down, DB quá tải
- Worker dừng, WebSocket mất kết nối
- Đóng khu vực ghế
### Kỹ thuật
- Discrete-event simulation
- PRNG có seed, kết quả tái lập
- Dùng chung thư viện allocation
- Dữ liệu tách khỏi vận hành thật
### PoC
- PoC-07 simulator tất định

## Recovery
### Quy trình
- Incident Detection
- Impact Analysis
- Xác định khách bị ảnh hưởng
- Thu thập ràng buộc
- Sinh ứng viên ghế thay thế
- Tối ưu phục hồi, giữ nhóm
- So sánh phương án
- BTC phê duyệt
- Thông báo, khách xác nhận
- Phát hành lại vé hoặc hoàn tiền
- Báo cáo sau sự cố
### Chiến lược
- Minimize Cost
- Maximize Satisfaction
- Maximize Reallocated
- Minimize Group Separation
- Balanced
### Thuật toán
- Greedy theo nhóm
- Hungarian / Bipartite Matching
- Min-Cost Max-Flow
### Nguyên tắc
- Không tự ý đổi ghế đã xác nhận
- Giới hạn vòng lặp, thời hạn phản hồi
- Phương án cuối: hoàn tiền
- Dry-run qua Simulation trước khi duyệt
### PoC
- PoC-06 recovery matching

# V-TICKET — MVP & Roadmap

## Giai đoạn Discovery
- Discovery + Market Research
- Business Analysis + Requirements

## Giai đoạn Kiểm chứng (M1)
- PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50k ghế
- PoC-04/05 allocation, PoC-07 simulator, System Design
- Database, API, wireframe, khởi tạo repo + CI

## Giai đoạn Bán vé (M2)
- Core Management
- Seat Map Engine
- Booking - giữ ghế, chống bán trùng
- Booking realtime + Waiting Room

## Giai đoạn Ba trụ cột (M3, M4)
- Smart Seat Allocation
- Global Seat Optimization + benchmark
- Payment & Ticket mô phỏng
- Adaptive Recovery
- Event Simulation

## Giai đoạn Hoàn thiện (M5)
- Testing, Performance, Security
- Deploy, Monitoring, báo cáo cuối

## Rủi ro chính
- R01 phạm vi quá lớn
- R02 bán trùng ghế
- R03 thanh toán trùng, sát hạn
- R05 tối ưu quá thời gian
- R07 benchmark trên một máy

## Hoãn sang P1/P2
- Dynamic Pricing, Promotion
- Resale Marketplace
- AI/ML, Predictive Fragmentation
- Transaction Time Machine đầy đủ
- Seat Map Studio đầy đủ
- Multi-tenancy nâng cao
