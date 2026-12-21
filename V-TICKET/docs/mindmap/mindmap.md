> Ghi chú: Mindmap phạm vi chức năng theo bố cục "nhánh chức năng → hạng mục (bắt buộc / làm thêm) → chi tiết". **Bắt buộc** = nằm trong lát cắt dọc đã duyệt 21/12/2026 (ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT, cộng lõi SSA và nền tảng MOD-14, xem [mvp-scope §3.2](../17-planning/mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)); **làm thêm** = các phase sau. Số liệu tải là mục tiêu nghiên cứu, chưa đạt. Bản XMind: [mindmap.xmind](mindmap.xmind); ảnh PNG: [mindmap.png](mindmap.png). Cả hai sinh từ file này; sửa nội dung ở đây rồi xuất lại cả hai bằng `node scripts/docs/mindmap-export.mjs V-TICKET/docs/mindmap/mindmap.md` (chạy từ gốc repository, cần Chrome và dependencies của scripts/docs). Nhập vào XMind: File → Import → Markdown (xóa topic ghi chú này nếu XMind tạo ra).

# V-TICKET — Hệ thống đặt vé và tối ưu chỗ ngồi

## 1. Tài khoản và phân quyền (MOD-01)
### Tài khoản (bắt buộc)
- Đăng ký, xác minh email
- Đăng nhập JWT, refresh rotation
- Đặt lại mật khẩu, hồ sơ
### Phân quyền (bắt buộc)
- RBAC theo scope: Own, Organization, Venue
- Deny-by-default cho mọi route
- Ngoài scope trả 404, thiếu quyền trả 403
### Tổ chức và phê duyệt (bắt buộc)
- Xác minh tổ chức, thành viên
- Người tạo không tự duyệt (SOD)
### Bảo mật mở rộng (làm thêm)
- 2FA/OTP, đăng nhập Google
- Quản lý phiên và thiết bị

## 2. Sự kiện và sơ đồ ghế (MOD-02, MOD-03)
### Sự kiện (bắt buộc)
- Venue, sự kiện, suất diễn
- Hạng vé, đợt mở bán
- Duyệt trước khi công khai
### Sơ đồ ghế (bắt buộc)
- Vẽ bằng Canvas 2D, tới 50.000 ghế
- Version đã publish bất biến (INV-008)
- Nhập sơ đồ JSON
### Seat Map Studio đầy đủ (làm thêm)
- Hàng cong, khu đứng
- Vùng giá, ghế che khuất tầm nhìn

## 3. Giữ ghế và đặt vé (MOD-04)
### Giữ ghế chống trùng (bắt buộc)
- PostgreSQL là nguồn sự thật (ADR-002)
- 10.000 người cùng một ghế: đúng 1 thắng
- Không bán trùng (INV-001)
### Hold và đơn hàng (bắt buộc)
- Giữ ghế 5 phút, tự hết hạn
- Tối đa 6 vé mỗi đơn
- Idempotency-Key khi gửi lại
### Cập nhật realtime (bắt buộc)
- WebSocket đẩy trạng thái ghế
- Cache và UI không quyết định quyền giữ ghế
### Phòng chờ ảo (làm thêm, MOD-05)
- 200.000 truy cập khi mở bán
- Xếp hàng, cấp lượt vào

## 4. Thanh toán và vé (MOD-08, MOD-09)
### Thanh toán mô phỏng (bắt buộc)
- Ví: nạp tiền, trừ tiền theo đơn
- Sổ cái kế toán kép, không âm số dư
### Độ tin cậy giao dịch (bắt buộc)
- Transactional Outbox
- Event log append-only
- Saga: giữ ghế → đơn → thanh toán
### Vé và check-in (bắt buộc)
- Vé QR, mỗi ghế một vé hợp lệ (INV-002)
- Check-in idempotent theo scan_id
### Hoàn tiền (làm thêm)
- Thu hồi vé, chi tiền xong mới trả ghế
- Hoàn hàng loạt 10.000 giao dịch

## 5. Tối ưu ghế (MOD-06, MOD-15, MOD-17, MOD-18)
### Smart Seat Allocation (bắt buộc)
- Xếp nhóm ngồi liền nhau
- Giảm ghế lẻ, tăng lấp đầy
- Hàm thuần, không phụ thuộc framework
### Đánh giá thuật toán (bắt buộc)
- So với baseline B1′
- Gap so với lời giải tối ưu
- Đối chiếu Python + OR-Tools
### Global Seat Optimization (làm thêm)
- Tối ưu nhiều nhóm cùng lúc
### Dự báo phân mảnh và giải thích gợi ý (làm thêm)
- Cảnh báo ghế lẻ trước khi xảy ra
- Xếp hạng ghế theo sở thích, có giải thích

## 6. Giá và nghiệp vụ nâng cao (MOD-07, MOD-10, MOD-16)
### Giá cơ bản (bắt buộc)
- Bảng giá theo hạng vé và khu
- Khóa giá khi giữ ghế
### Giá động (làm thêm)
- Theo nhu cầu, giá trần và giá sàn
- Hiển thị giá trước khi đặt
### Chợ bán lại vé (làm thêm)
- Niêm yết, chuyển nhượng
### Truy cập công bằng (làm thêm)
- FIFO, xổ số, xổ số có trọng số
- Hàng ưu tiên, khung giờ mở bán

## 7. Mô phỏng, phục hồi và AI (MOD-11, MOD-12, MOD-13, MOD-19, MOD-20)
### Adaptive Recovery (làm thêm)
- Tái phân bổ 500–5.000 ghế khi có sự cố
- So sánh phương án, phê duyệt
### Mô phỏng (làm thêm)
- Hành vi người mua, chính sách, sự cố
- Tái lập bằng random seed
- Digital Twin sự kiện
### Transaction Time Machine (làm thêm)
- Replay event log
- Truy vết giao dịch dở dang
### AI/ML (làm thêm)
- Thu thập, làm sạch dữ liệu
- Mô hình dự báo nhu cầu

## 8. Hạ tầng và dữ liệu (MOD-14)
### Backend (bắt buộc)
- Node.js + Express + TypeScript
- Modular Monolith, Clean Architecture theo module
### Cơ sở dữ liệu (bắt buộc)
- PostgreSQL qua thư viện pg
- Migration có checksum
- Transaction retry 40001/40P01
### Job và sự kiện (bắt buộc)
- Job trong process API, advisory lock
- Outbox relay
### Triển khai (bắt buộc)
- Docker Compose
- GitHub Actions CI
### Redis (làm thêm)
- Chờ số đo PoC-01 (ADR-008)
### Quan sát và sao lưu (làm thêm)
- Log JSON, metric, cảnh báo
- Backup, khôi phục theo thời điểm

## 9. Giao diện (React + TypeScript)
### Khách hàng (bắt buộc)
- Khám phá sự kiện
- Chọn ghế trên sơ đồ
- Giữ ghế, thanh toán, xem vé
### Ban tổ chức và Admin (bắt buộc)
- Tạo sự kiện, thiết kế sơ đồ ghế
- Duyệt tổ chức và sự kiện
### Vận hành (làm thêm)
- Giám sát mở bán
- Xử lý sự cố, doanh thu
### Công nghệ (bắt buộc)
- Canvas 2D, TanStack Query
- Zustand, Zod

## 10. Kiểm thử và đánh giá
### Kiểm thử đúng đắn (bắt buộc)
- Jest + PostgreSQL trong CI
- Oracle INV-001, INV-002
- Idempotency khi gửi lại
### Kiểm thử đồng thời (bắt buộc)
- 10.000 request một ghế: 1 × 201, 9.999 × 409
- Không deadlock, không giữ một phần
### E2E (bắt buộc)
- Playwright: luồng mua vé đến check-in
### Kiểm thử tải (làm thêm)
- k6: 50.000 người đồng thời
- p95 độ trễ, outbox lag
