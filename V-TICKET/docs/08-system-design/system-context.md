# System Context (C4 Level 1) — V-TICKET 2.0

> Ai dùng V-TICKET và V-TICKET giao tiếp với hệ thống bên ngoài nào. Trạng thái: sơ đồ §1 là **thiết kế đích (Planned)**. Hiện trạng code và ranh giới tin cậy: §1a.
>
> **Mục đích:** chốt ranh giới hệ thống và chỗ dữ liệu đi qua ranh giới tin cậy. **Phạm vi:** mức C4 L1, không đi vào container. Container ở [component-diagram.md](component-diagram.md).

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

## 1a. Ranh giới tin cậy và hiện trạng (Phase 3, 21/12/2026)

```mermaid
flowchart LR
    subgraph INTERNET["Vùng không tin cậy: Internet"]
        BR["Trình duyệt: Guest, Customer, Staff, nhân sự nội bộ"]
    end
    subgraph SYS["Ranh giới V-TICKET: tin cậy, do hệ thống kiểm soát"]
        VT["V-TICKET: SPA + API + PostgreSQL"]
    end
    subgraph EXT["Hệ thống ngoài: tin cậy có điều kiện"]
        PAYP["Payment provider mô phỏng: callback ký HMAC"]
        MAIL["Kênh email/SMS: hiện FileMailSink, đích Mailpit"]
        IDP["Google IdP: quyết định mở D17"]
    end
    BR -->|"TB-1: HTTPS JSON, JWT Bearer, cookie refresh httpOnly"| VT
    PAYP -->|"TB-2: webhook, kiểm chữ ký + khử trùng eventId"| VT
    VT -->|"TB-3: chỉ gửi nội dung đã render, không gửi token thô ngoài link"| MAIL
    VT -.->|"TB-4: OIDC, chưa làm"| IDP
```

| Ranh giới | Dữ liệu qua ranh giới | Kiểm soát bắt buộc | Hiện trạng code |
|---|---|---|---|
| TB-1 Trình duyệt → API | Mọi request người dùng | Validate Zod tại route, JWT ES256, refresh xoay vòng trong cookie httpOnly, header `x-requested-with` cho refresh, giới hạn body 100 kB, quyền theo permission + scope ở backend | Đã có cho MOD-01 ([app.ts](../../Backend/src/app.ts), [auth.routes.ts](../../Backend/src/modules/identity/presentation/http/auth.routes.ts)). Chưa có rate limit, chưa có permission/scope guard |
| TB-2 Provider mô phỏng → API | Kết quả thanh toán, hoàn tiền | Chữ ký HMAC, khử trùng theo `eventId`, không tin số tiền trong callback (đối chiếu `payments`) | Chưa làm (MOD-08 Planned) |
| TB-3 API → kênh thông báo | Email xác minh, đặt lại mật khẩu, vé | Gửi sau commit. Token một lần chỉ nằm trong link, DB chỉ lưu hash | Thư đi qua outbox rồi [FileMailSink](../../Backend/src/shared/infrastructure/mail/file-mail-sink.ts) ghi ra file `MAIL_SINK_DIR` (quyền 0600); log chỉ ghi người nhận đã che và tiêu đề. Còn lại: `outbox_messages.payload` giữ nguyên văn thư có link token tới khi job xong. Chưa có SMTP sink |
| TB-4 API ↔ IdP | Danh tính ngoài | OIDC + PKCE, không lộ việc email đã tồn tại | Chưa làm, chờ D17 |

| Phần tử C4 L1 | Hiện trạng | Đã duyệt | Đề xuất (Proposed) |
|---|---|---|---|
| V-TICKET (hệ thống) | Một backend Express chỉ có MOD-01, SPA khung Vite | Modular Monolith (ADR-001) | — |
| Payment provider | Không có | Mô phỏng nội bộ, không có provider thật (ADR-013 Proposed, PO xác nhận thanh toán là mô phỏng) | Adapter in-process + endpoint callback ký HMAC để kiểm thử TB-2 |
| Email | `FileMailSink` qua outbox | — | Mailpit làm SMTP sink trong Compose khi có MOD-14 cơ bản |
| Object storage, CDN, Observability, Python | Không có | — | Thêm khi có nhu cầu đo được ([architecture-overview §2b](architecture-overview.md)) |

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
