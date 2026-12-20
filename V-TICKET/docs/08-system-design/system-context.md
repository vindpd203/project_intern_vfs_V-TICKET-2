# System Context (C4 Level 1) — V-TICKET 2.0

> Ai dùng V-TICKET và V-TICKET giao tiếp với hệ thống bên ngoài nào. Trạng thái: **Planned**, chưa triển khai.

## 1. Sơ đồ ngữ cảnh

```mermaid
flowchart LR
    GU["ROLE-01 Guest"]
    CU["ROLE-02 Customer"]
    ORG["ROLE-03 Organizer / ROLE-04 Venue Manager"]
    ST["ROLE-05 Staff - cổng soát vé"]
    AC["ROLE-06 Accountant"]
    OP["ROLE-07 Operator"]
    AN["ROLE-08 Analyst"]
    AD["ROLE-09 Admin / ROLE-10 Super Admin"]

    VT(["V-TICKET 2.0 - Hệ thống đặt vé và tối ưu chỗ ngồi"])

    PAYP["Payment Provider (mô phỏng - ADR-013)"]
    NOTI["Email SMTP sink / SMS + push mô phỏng (Notification Center MOD-14)"]
    IDP["Google IdP (thật hay mô phỏng - quyết định mở)"]
    OSTO["Object storage S3-compatible"]
    CDN["CDN / static hosting"]
    OBS["Observability stack"]
    PY["Python OR-Tools / ML jobs (offline)"]

    GU -->|"xem sự kiện, sơ đồ ghế"| VT
    CU -->|"xếp hàng, giữ ghế, thanh toán, nhận vé, phản hồi phục hồi"| VT
    ORG -->|"tạo sự kiện, sơ đồ, chính sách, khuyến mãi, gửi yêu cầu phê duyệt"| VT
    ST -->|"quét QR check-in, hỗ trợ khách"| VT
    AC -->|"đối soát, quyết toán, duyệt hoàn tiền"| VT
    OP -->|"giám sát mở bán, sự cố, phục hồi, thông báo, cấu hình vận hành"| VT
    AN -->|"mô phỏng, benchmark, phân tích"| VT
    AD -->|"quản trị người dùng, tổ chức, phê duyệt, audit"| VT

    VT -->|"tạo giao dịch, nhận callback"| PAYP
    VT -->|"vé, OTP, thông báo mở bán, sự cố, phê duyệt"| NOTI
    VT -->|"OAuth/OIDC đăng nhập Google"| IDP
    VT -->|"ảnh sự kiện, tệp hỗ trợ, file xuất, backup"| OSTO
    CDN -->|"phục vụ SPA và hình học sơ đồ ghế"| GU
    VT -->|"logs, metrics, traces"| OBS
    PY -->|"đọc snapshot, ghi kết quả đối chiếu"| VT
```

## 2. Actor

| Actor | Tương tác chính | Kênh | Ghi chú |
|---|---|---|---|
| ROLE-01 Guest | Duyệt/tìm kiếm sự kiện công khai, xem sơ đồ ghế read-only (trạng thái ghế gộp 4 nhóm, D15), đăng ký (email, SĐT/OTP, Google) | Customer Portal `/events` | Không xác thực, chịu rate limit theo IP |
| ROLE-02 Customer | Vào phòng chờ (MOD-05), giữ ghế ≤ 6 vé (MOD-04), thanh toán (MOD-08), nhận/chuyển/tặng vé (MOD-09), bán lại (MOD-10), chấp nhận/từ chối offer phục hồi (MOD-12), gửi yêu cầu hỗ trợ (MOD-09) | Customer Portal `/`, `/checkout`, `/me/...`, `/resale/...` + WebSocket | Tác nhân tạo tải đột biến khi mở bán |
| ROLE-03 Organizer, ROLE-04 Venue Manager | Sự kiện, suất diễn, hạng vé, đợt mở bán, khuyến mãi, sơ đồ ghế, Digital Twin, phê duyệt phương án phục hồi theo chính sách | Organizer Portal `/organizer/...`, `/organizer/studio/...`, `/organizer/twin/...` | Scope Organization/Venue |
| ROLE-05 Staff | Check-in tại cổng được phân công, xử lý ngoại lệ check-in, hỗ trợ khách theo sự kiện được giao | Staff Portal `/staff/...` | Mạng tại cổng có thể chập chờn — xem [failure-handling.md](failure-handling.md) |
| ROLE-06 Accountant | Đối soát, quyết toán, hoàn tiền hàng loạt, khiếu nại thanh toán | Finance Portal `/finance/...` | SOD-01 |
| ROLE-07 Operator | Giám sát mở bán, mở/tạm dừng bán, tạo và thực thi phương án phục hồi, gửi lại thông báo lỗi, feature flag/bảo trì | Operations Center `/ops/...` | SOD-02 |
| ROLE-08 Analyst | Phân tích, Simulation Studio, Performance Lab, báo cáo | Operations Center `/ops/analytics/...`, `/ops/simulation/...`, `/ops/lab/...` | Chỉ dữ liệu ẩn danh, ghi vào `sim`/`lab` |
| ROLE-09/10 Admin, Super Admin | Quản trị người dùng, tổ chức, role, chính sách phê duyệt, tra cứu audit, cấu hình nền tảng | Admin Portal `/admin/...` | SOD-03, SOD-04 |

## 3. Hệ thống bên ngoài

| Hệ thống | Vai trò | Giao thức dự kiến | Trạng thái | Rủi ro / ghi chú |
|---|---|---|---|---|
| Payment Provider | Xử lý thanh toán, hoàn tiền | REST + webhook callback có chữ ký | Mọi phase dùng provider **mô phỏng** nội bộ ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)) | Timeout, callback trễ/trùng (R03) — xem [failure-handling.md](failure-handling.md) |
| Kênh thông báo (email/SMS/push) | Notification Center MOD-14 gửi vé, OTP, thông báo mở bán, offer phục hồi, kết quả phê duyệt | SMTP / adapter mô phỏng | Email qua SMTP sink (Mailpit) ở mọi môi trường; SMS và push **mô phỏng**; Web Push thật là quyết định mở | Tiêu thụ event qua outbox; retry, `notification.delivery.failed` |
| Google IdP | Đăng nhập/liên kết tài khoản Google (MOD-01 `external_identities`) | OAuth 2.0 / OIDC | **Quyết định mở** (D17): Google thật hay IdP mô phỏng | Không làm lộ việc tài khoản có tồn tại |
| Object storage | Ảnh sự kiện (`media`), tệp đính kèm hỗ trợ, file xuất báo cáo, vé PDF (`private`, presigned URL), backup (`backup`) | S3 API | Proposed — MinIO trong Compose (đề xuất, MOD-14) | Tệp đính kèm hỗ trợ phải quét mã độc trước khi tải ([data-protection.md](../15-security/data-protection.md)) |
| CDN / static hosting | SPA bundle, hình học sơ đồ ghế bất biến theo `seat_map_version` | HTTPS | Planned | Xem [caching-strategy.md](caching-strategy.md) |
| Observability stack | Thu log/metric/trace | OpenTelemetry (đề xuất) | Planned — chi tiết tại [monitoring.md](../16-devops/monitoring.md) | |
| Python OR-Tools / ML jobs | Đối chiếu kết quả allocation (ILP), huấn luyện mô hình MOD-11 | Chạy offline, đọc snapshot/export | Planned, không nằm trên đường đi đồng bộ của khách | Không được gọi đồng bộ trong request đặt vé |

## 4. Ranh giới hệ thống

- **Trong phạm vi:** toàn bộ 20 module (MOD-01..MOD-20) và 6 portal trong một Modular Monolith ([ADR-001](../18-decisions/ADR-001-modular-monolith.md)).
- **Ngoài phạm vi:** cổng thanh toán thật, hệ thống kế toán doanh nghiệp, thiết bị phần cứng soát vé chuyên dụng (Staff dùng trình duyệt/camera).
- Python OR-Tools nằm **ngoài** runtime chính: chỉ là công cụ đối chiếu và nghiên cứu (mindmap: "Python + OR-Tools để đối chiếu").
