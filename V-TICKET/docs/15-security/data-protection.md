# Data Protection — V-TICKET 2.0

> Phân loại dữ liệu cá nhân, che dữ liệu theo role, mã hóa, lưu trữ và nghĩa vụ pháp lý. **Đề xuất** — chưa triển khai; các mốc lưu trữ là đề xuất cần xác nhận với pháp chế/kế toán.
> Toàn bộ các phase dùng **thanh toán mô phỏng** (ADR-013): hệ thống **không** thu thập, lưu hay xử lý số thẻ/tài khoản ngân hàng thật.

## 1. Phân loại dữ liệu

| Mức | Định nghĩa | Dữ liệu V-TICKET | Bảng (theo domain-model) |
|---|---|---|---|
| **Secret** | Không ai được đọc, kể cả Super Admin | Hash mật khẩu, TOTP secret, hash refresh token, khóa ký QR/JWT | `user_credentials`, `mfa_factors`, `refresh_tokens`, secret store |
| **PII nhạy cảm** | Có thể thuộc dữ liệu cá nhân nhạy cảm | Nhu cầu hỗ trợ tiếp cận (khách cần ghế accessibility — liên quan tình trạng sức khỏe) | Trường accessibility trong hồ sơ/yêu cầu allocation |
| **PII cơ bản** | Định danh một người | Họ tên, email, số điện thoại, ngày sinh (nếu thu thập), IP, thiết bị, lịch sử đăng nhập, liên kết Google (`sub`), thông tin người tham dự trên vé | `users`, `user_profiles`, `sessions`, `devices`, `login_history`, `external_identities`, cột `attendee_*` của `tickets` |
| **Hồ sơ hỗ trợ và tổ chức** | Nội dung khách/đối tác tự cung cấp, có thể chứa PII bất kỳ | Tin nhắn và tệp đính kèm yêu cầu hỗ trợ (ảnh chụp, chứng từ thanh toán); giấy phép kinh doanh, ủy quyền khi xác minh tổ chức | `support_messages`, `support_attachments` (MOD-09), tài liệu `documentRefs` của MOD-01 — tệp ở bucket `private` (MOD-14) |
| **Giao dịch cá nhân** | Gắn với người mua | Đơn, vé, chủ sở hữu vé, lịch sử chuyển nhượng, check-in (thời điểm, cổng), số dư ví mô phỏng, sở thích ghế | `orders`, `tickets`, `ticket_ownerships`, `checkins`, `wallets`, `recommendation_profiles` |
| **Nội bộ** | Dữ liệu kinh doanh của tổ chức | Sự kiện chưa publish, giá, sơ đồ nháp, báo cáo doanh thu | `events`, `price_tables`, `seat_map_versions` |
| **Công khai** | Ai cũng xem được | Sự kiện đã publish, sơ đồ đã publish, trạng thái ghế (không gắn người) | — |

Quy tắc: tối thiểu hóa — chỉ thu thập trường có mục đích nghiệp vụ được ghi trong `data-model.md` của module; ngày sinh/giới tính không thu thập trừ khi một FR yêu cầu.

## 2. Mã hóa

| Phạm vi | Biện pháp |
|---|---|
| Đường truyền | HTTPS/WSS bắt buộc ngoài môi trường local; HSTS |
| Secret | Hash một chiều (Argon2id cho mật khẩu, SHA-256 cho token ngẫu nhiên) hoặc mã hóa đối xứng có quản lý khóa (TOTP secret) |
| PII nhạy cảm | Mã hóa mức cột (đề xuất) hoặc tách bảng có quyền truy cập hẹp |
| Lưu trữ DB và backup | Mã hóa ổ đĩa/volume ở môi trường triển khai; backup mã hóa ([backup-recovery](../16-devops/backup-recovery.md)) |
| QR vé | Chứa token ký số (ticket id + version), **không** chứa họ tên/email |
| Tệp (object storage) | Bucket `private` và `backup` không bao giờ public; đọc/tải chỉ qua presigned URL TTL ≤ 900 giây do module sở hữu cấp **sau** khi kiểm quyền (BR-OPS-025) |
| Log | Không ghi mật khẩu, token, mã TOTP, header `Authorization`, cookie; email/điện thoại ghi dạng che |

## 3. Che dữ liệu (masking) theo role

| Dữ liệu | GUEST | CUSTOMER (của mình) | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|
| Họ tên | Không | Đầy đủ | Đầy đủ cho người mua sự kiện của tổ chức | Không | Che một phần (`Nguyễn V. A.`) | Đầy đủ trong phạm vi đối soát | Che; mở khi có support case/incident + audit | Không (ID ẩn danh) | Che; mở khi có lý do + audit | Như Admin; không che khi break-glass |
| Email | Không | Đầy đủ | Che (`n***@gmail.com`); xuất danh sách cần quyền riêng + audit | Không | Không | Che | Che; mở như trên | Không | Che; mở như trên | Như Admin |
| Số điện thoại | Không | Đầy đủ | Che (`*******789`) | Không | Không | Che | Che; mở như trên | Không | Che | Như Admin |
| Nhu cầu accessibility | Không | Đầy đủ | Chỉ cờ tổng hợp phục vụ sắp xếp | Chỉ số lượng ghế accessibility cần bố trí | Chỉ cờ "cần hỗ trợ" tại cổng | Không | Chỉ khi xử lý Recovery liên quan | Tổng hợp | Không | Break-glass |
| Lịch sử check-in | Không | Của mình | Tổng hợp theo cổng | Tổng hợp theo cổng của venue | Vé đang quét | Không | Theo sự cố | Tổng hợp | Theo lý do | Theo lý do |

Masking thực hiện ở **response DTO phía server**, không ẩn ở FE. Mọi hành động "mở dữ liệu không che" ghi audit ([audit-logging §3](audit-logging.md)).

### 3.1. Tệp đính kèm hỗ trợ khách hàng (MOD-09)

| Biện pháp | Quy định |
|---|---|
| Ràng buộc tải lên | Chỉ `image/jpeg`, `image/png`, `application/pdf`; ≤ 5 MiB/tệp; ≤ 10 tệp/case; kiểm loại nội dung thực tế, lưu `sha256` ([data-model MOD-09 §2.13](../06-modules/09-ticket-checkin/data-model.md)) |
| Quét mã độc | `support_attachments.scan_status`: `PENDING` → `CLEAN` / `INFECTED`; chỉ tệp `CLEAN` mới được cấp presigned URL tải xuống; `INFECTED` bị cách ly và báo người tải (EC-TKT-029). Công cụ quét cụ thể là quyết định của MOD-14 |
| Truy cập | Chủ case, Staff/Operator được phân công, Accountant với khiếu nại thanh toán; mỗi lần tải ghi audit (`support_attachment.download`) |
| Liên kết timeline | Link từ case sang timeline giao dịch MOD-20 ẩn đến khi MOD-20 sẵn sàng (Phase 5) |

### 3.2. Analyst và dữ liệu phân tích

- ANALYST (ROLE-08) không bao giờ thấy PII: dashboard/báo cáo của MOD-11 chỉ chứa số liệu tổng hợp hoặc định danh đã che; không có mẫu báo cáo xuất danh sách khách có PII (BR-AIM-046).
- Nhóm người nhỏ hơn `ml.min_group_size` bị gộp vào "Khác" để chống tái định danh (BR-AIM-004).
- Lịch sử phục hồi với Analyst chỉ ở dạng tổng hợp ẩn danh (PERM-TTM-016).
- Dữ liệu huấn luyện ML dùng ID ẩn danh; khi nhận `identity.user.deleted`, MOD-11/MOD-18 xóa hoặc ẩn danh dữ liệu cá nhân phía downstream.

## 4. Lưu trữ và xóa (đề xuất)

| Dữ liệu | Thời hạn đề xuất | Khi hết hạn / khi khách yêu cầu xóa |
|---|---|---|
| Tài khoản và hồ sơ | Khi tài khoản còn hoạt động | Yêu cầu xóa → user `PENDING_DELETION` trong `account.deletion_cooling_days` (14 ngày, đề xuất) → `DELETED`: ẩn danh hóa PII (email, họ tên, SĐT, ảnh, sở thích, tùy chọn, thiết bị, `external_identities`) trong một transaction, giữ `users.id` và dữ liệu tài chính/vé/audit ở dạng ẩn danh, phát `identity.user.deleted` cho module downstream (BR-ACC-042). Bị chặn khi còn vé chưa diễn ra, listing đang mở, hoàn tiền chưa xong, số dư ví > 0 (409 `ACC_ACCOUNT_DELETION_BLOCKED`) |
| `login_history` | Người dùng xem 180 ngày; lưu tối đa 365 ngày | Xóa (BR-ACC-043) |
| Hồ sơ hỗ trợ và tệp đính kèm | Theo vòng đời case (thời hạn chưa chốt) | Tệp `INFECTED` không bao giờ được cấp URL tải; thời hạn theo [data-lifecycle](../09-database/data-lifecycle.md) |
| Notification (`notifications`, `notification_deliveries`) | Theo MOD-14 | Nội dung là snapshot lúc tạo, người dùng chỉ thấy thông báo của mình (BR-OPS-037) |
| Đơn, thanh toán, sổ cái | Theo nghĩa vụ kế toán (cần xác nhận thời hạn với kế toán/pháp chế) | Không xóa (INV-003); thay thông tin định danh bằng ID ẩn danh |
| Vé, check-in | 12 tháng sau suất diễn | Ẩn danh hóa |
| Session, refresh token | 30 ngày sau hết hạn/thu hồi | Xóa |
| `idempotency_records` | 24 giờ | Xóa |
| Log ứng dụng | 30 ngày | Xóa |
| `audit_logs` | Xem [audit-logging §5](audit-logging.md) | Không xóa trước hạn; PII trong `before/after` đã che từ khi ghi |
| Dữ liệu `sim`/`lab` | Theo vòng đời run | **Không chứa PII thật** — dataset sinh tổng hợp (INV-012) |
| Dữ liệu huấn luyện ML (Phase 5) | Theo phiên bản mô hình | Chỉ dữ liệu đã ẩn danh/tổng hợp |

## 5. Nghĩa vụ theo pháp luật Việt Nam

> Chỉ nêu các điểm chắc chắn; **cần chuyên gia pháp lý xác nhận** trước khi vận hành thật. Lưu ý: Luật Bảo vệ dữ liệu cá nhân được Quốc hội thông qua năm 2025, có hiệu lực từ 01/01/2026 — phải đối chiếu với văn bản hiện hành, không chỉ Nghị định 13.

**Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân** (hiệu lực từ 01/07/2023):

| Điểm chính | Tác động lên V-TICKET | SEC |
|---|---|---|
| Phân loại dữ liệu cá nhân **cơ bản** và **nhạy cảm** (gồm tình trạng sức khỏe) | Nhu cầu accessibility xử lý như dữ liệu nhạy cảm; cần thông báo cho khách khi thu thập | SEC-023 |
| Xử lý dữ liệu cần **sự đồng ý** của chủ thể, tự nguyện, rõ ràng, theo từng mục đích; im lặng không phải là đồng ý | Màn hình đăng ký/checkout có đồng ý tách mục đích (giao dịch bắt buộc; marketing, gợi ý ML tùy chọn, không tích sẵn); lưu bằng chứng đồng ý | SEC-026 |
| Chủ thể dữ liệu có các quyền như được biết, truy cập, rút lại sự đồng ý, yêu cầu xóa, hạn chế xử lý, phản đối xử lý | Trang `/me/...`: xem/tải dữ liệu, rút đồng ý, yêu cầu xóa tài khoản (theo §4) | SEC-026 |
| Thông báo vi phạm bảo vệ dữ liệu cá nhân cho cơ quan chuyên trách (Bộ Công an) chậm nhất **72 giờ** | Quy trình ứng phó sự cố bảo mật phải có bước thông báo; audit + monitoring phải đủ để xác định phạm vi | SEC-027, SEC-028 |
| Lập và lưu **hồ sơ đánh giá tác động** xử lý dữ liệu cá nhân | Tài liệu này + data-model các module là đầu vào cho hồ sơ | — |

## 6. Liên kết

[data-ownership](../05-roles-permissions/data-ownership.md) · [data-lifecycle](../09-database/data-lifecycle.md) · [security-requirements](security-requirements.md) · [authorization-security](authorization-security.md)
