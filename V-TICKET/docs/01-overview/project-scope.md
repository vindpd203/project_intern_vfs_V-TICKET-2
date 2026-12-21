# Project Scope — V-TICKET 2.0

> Phạm vi trong/ngoài, phân kỳ theo **Phase 0 + 5 phase** của đặc tả v2 §X (thay cho MVP / P1 / P2 của [mindmap gốc](../mindmap/v-ticket.md)), giả định và ràng buộc.
> Phạm vi chi tiết theo phase và lát cắt tối thiểu: [mvp-scope.md](../17-planning/mvp-scope.md). Ánh xạ đặc tả: [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2).

## 1. Trong phạm vi (In scope)

| Lĩnh vực | Nội dung | Module | Phase |
|---|---|---|---|
| Danh tính & phân quyền | Đăng ký, đăng nhập (JWT + refresh token xoay vòng, xác thực hai lớp, OTP mô phỏng, Google OIDC sandbox), tổ chức, scoped RBAC 10 role, engine phê duyệt chung | ACC | 1 |
| Sự kiện | Khám phá sự kiện, sự kiện 14 trạng thái, địa điểm, suất diễn, hạng vé, đợt mở bán, cấu hình khuyến mãi/voucher, vé mời | EVT | 1 |
| Sơ đồ ghế | Seat Map Studio (editor kéo thả, vòng cung, layer, undo/redo), vùng giá, trạng thái mặc định của ghế, phiên bản bất biến khi publish, đổi sơ đồ sau mở bán có phê duyệt, render Canvas 2D | MAP | 1 (một phần ở 2, 3) |
| Bán vé | 8 trạng thái ghế, giữ ghế có TTL, khu đứng không số (mỗi item một vé riêng, soát theo vé), đơn hàng, chống bán trùng, realtime qua WebSocket, vé mời từ ghế `RESERVED` | BKG | 2 |
| Phân phối | Phòng chờ ảo, admission token (Phase 2); pre-queue ngẫu nhiên, lottery, quota, chống gian lận (Phase 4) | WRM, FAE | 2, 4 |
| Tối ưu | Chọn k ghế liền nhau, 8 chế độ chọn ghế, phân bổ toàn cục, dự báo phân mảnh, gợi ý có giải thích | SSA, GSO, FRG, REC | 3 |
| Giá | Bảng giá tĩnh + voucher cơ bản (lát cắt Phase 2); định giá động, chính sách giá có phê duyệt, phân tích giá (Phase 4) | PRC | 2 (lát cắt), 4 |
| Tài chính mô phỏng | Ví mô phỏng, wallet hold, sổ cái kép, thanh toán qua **provider mô phỏng**, hoàn tiền, đối soát, thanh quyết toán | PAY | 2 |
| Vé | Phát hành vé QR, check-in, cổng, ngoại lệ check-in, tặng/chuyển quyền sở hữu, Customer Support | TKT | 2 |
| Bán lại | Sàn bán lại có trần giá, chính sách chuyển nhượng, tranh chấp | RSL | 4 |
| Phục hồi | Các loại sự cố của đặc tả v2 §12.2, phương án tái xếp, phê duyệt, recovery offer, phát hành lại/hoàn tiền | RCV | 4 |
| AI & báo cáo | Dự báo nhu cầu/doanh thu, phát hiện bất thường, quản lý mô hình, khung báo cáo dùng chung | AIM | 5 |
| Mô phỏng | Digital twin đợt mở bán, hành vi, chính sách, sự cố; tất định theo seed; đẩy cấu hình đã duyệt sang sự kiện thật | TWN, LAB | 5 |
| Truy vết | Event history, timeline giao dịch, tái dựng trạng thái, replay, giao dịch bù trừ, tra cứu audit | TTM | 5 |
| Kỹ thuật | Notification Center, Docker Compose, CI GitHub Actions, monitoring cơ bản (Phase 1); load test, failure simulation, hoàn thiện observability (Phase 5) | OPS, LAB | 1, 5 |

## 2. Ngoài phạm vi (Out of scope)

| Hạng mục | Lý do | Thay thế trong dự án |
|---|---|---|
| Tiền thật, cổng thanh toán thật (VNPay, MoMo, thẻ quốc tế…) | Dự án thực tập; rủi ro pháp lý và tài chính; không có hợp đồng merchant | Provider mô phỏng (ADR-013) có kịch bản thành công/thất bại/timeout/webhook trùng |
| Ứng dụng di động native (iOS/Android) | Một lập trình viên; không phải trọng tâm nghiên cứu | Web responsive; trang staff check-in tối ưu cho trình duyệt di động |
| Phát hành hóa đơn điện tử, kê khai thuế | Cần tích hợp nhà cung cấp và nghiệp vụ kế toán thật | Báo cáo đối soát nội bộ |
| Tích hợp hệ thống cổng soát vé phần cứng (turnstile, RFID) | Cần thiết bị | Quét QR bằng camera trình duyệt |
| Vé theo khung giờ (bảo tàng, xe khách) | Trọng tâm là ghế/khu theo suất diễn | Khu đứng không số trong sơ đồ (FEAT-MAP-008, FEAT-BKG-019) bằng bộ đếm có điều kiện (INV-009) |
| KYC/định danh điện tử thật, chống bot thương mại (CAPTCHA trả phí, device fingerprint thương mại) | Phụ thuộc dịch vụ bên ngoài | Rate limit, chấm điểm rủi ro của MOD-16 FAE, mô phỏng bot trong TWN/LAB |
| Triển khai production nhiều vùng, autoscaling cloud | Ràng buộc chi phí | Docker Compose trên một máy; benchmark quy đổi |
| Multi-tenancy nâng cao (tách DB theo tenant, white-label) | Không có trong đặc tả v2 | Organization scope trong RBAC |
| Gửi SMS/push thật qua nhà cung cấp | Cần hợp đồng nhà cung cấp | Notification Center của MOD-14 gửi SMS mô phỏng, email, in-app |
| Đa tiền tệ, đa ngôn ngữ đầy đủ | Không cần cho nghiên cứu | VND, giao diện tiếng Việt |

## 3. Phân kỳ theo phase

Theo đặc tả v2 §X. Số FEAT đếm từ cột Phase trong `features.md` của 20 module: Phase 1: 114 · Phase 2: 112 · Phase 3: 61 · Phase 4: 91 · Phase 5: 87 (tổng 465 + FEAT-PRC-010 Deprecated = 466 dòng).

| Phase | Tên | Module | Kết quả mong đợi (đặc tả) |
|---|---|---|---|
| Phase 0 | Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao | GEN | Bộ tài liệu; PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50.000 ghế |
| Phase 1 | Nền tảng quản lý | MOD-01 ACC, MOD-02 EVT, MOD-03 MAP, MOD-14 OPS (cơ bản) | Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT | Khách hàng mua vé và tham dự trọn vẹn |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | Hoàn thiện lõi "đặt vé và tối ưu chỗ ngồi" |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07 PRC, MOD-10 RSL, MOD-12 RCV, MOD-16 FAE | Vận hành nghiệp vụ phức tạp, xử lý tình huống thực tế |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11 AIM, MOD-13 LAB, MOD-19 TWN, MOD-20 TTM, hoàn thiện MOD-14 OPS | Mô phỏng, dự báo, đo lường, truy vết |

**Nền tảng bắt đầu từ Phase 1**: `domain_events` + outbox, `audit_logs`, `idempotency_records`, khung kiểm thử (Jest, Testcontainers), giám sát cơ bản — hạ tầng dùng chung, không phải toàn bộ MOD-20 hay MOD-13.

**Lát cắt tối thiểu** (dùng trước phase chính thức của module):

| Cần ở phase | Lát cắt | Module (phase chính thức) |
|---|---|---|
| Phase 2 | Bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold | MOD-07 PRC (Phase 4) |
| Phase 2 | Voucher cơ bản (giảm %/số tiền, giới hạn lượt): cấu hình ở MOD-02 (Phase 1), áp dụng ở MOD-07 | MOD-02 EVT, MOD-07 PRC |
| Phase 2 | Hoàn vé đơn lẻ theo chính sách, chưa có phương án đổi ghế | MOD-08 PAY (Phase 2) |
| Phase 2 | Giao diện `TransferPolicyService` tối thiểu cho tặng/chuyển vé (chính sách đầy đủ do MOD-10 sở hữu) | MOD-09 TKT ← MOD-10 RSL (Phase 4) |
| Phase 3 | Hàm đếm ghế lẻ dùng trong chấm điểm | MOD-17 FRG (Phase 3) |
| Phase 4 | Dry-run phương án phục hồi bằng dry-run nội bộ MOD-12 / dry-run MOD-15 (mô phỏng MOD-19 bật ở Phase 5) | MOD-19 TWN (Phase 5) |

Mọi 10 role đều được bật dần theo module của phase: Phase 1 cần Organizer, Venue Manager, Admin, Super Admin; Phase 2 thêm Guest, Customer, Staff, Accountant, Operator; Analyst dùng Operations Center từ Phase 3 (so sánh thuật toán) và Phase 5 (mô phỏng, dự báo).

## 4. Giả định (Assumptions)

| # | Giả định |
|---|---|
| A-01 | Một sự kiện có thể có nhiều suất diễn; mỗi suất diễn gắn đúng một `seat_map_version` đã publish |
| A-02 | Một đơn chỉ chứa ghế của một suất diễn (INV-014) |
| A-03 | Giá tính bằng VND, số nguyên (`BIGINT`) |
| A-04 | Người dùng có trình duyệt hiện đại hỗ trợ Canvas 2D và WebSocket |
| A-05 | Hành vi người mua trong mô phỏng là mô hình tham số hóa, không phải dữ liệu thật của nền tảng nào |
| A-06 | Số liệu đối thủ trong [02-product-research](../02-product-research/market-research.md) chỉ lấy từ nguồn công khai, có thể thay đổi |

## 5. Ràng buộc (Constraints)

| # | Ràng buộc | Hệ quả |
|---|---|---|
| C-01 | Dự án thực tập, **một lập trình viên** | Triển khai tuần tự theo phase; phase sau chỉ bắt đầu khi phase trước đạt Definition of Done |
| C-02 | Benchmark trên **một máy** | Kết quả là quy đổi, ghi rõ cấu hình (R07) |
| C-03 | Không có tiền thật | Mọi luồng thanh toán dùng provider mô phỏng |
| C-04 | React, Express, PostgreSQL và pg theo ADR-015 (Accepted 21/12/2026) | Thay đổi cần ADR mới |
| C-05 | Thời gian theo Phase 0–5 (mốc MS-0..MS-5) | Xem [milestones.md](../17-planning/milestones.md) |
| C-06 | Phạm vi lớn (20 module, 466 dòng FEAT sau đặc tả v2 so với 275 ở vòng 1) | Rủi ro R01 / RISK-001, RISK-023 — kiểm soát bằng thứ tự phase, lát cắt tối thiểu và Definition of Done |

## 6. Quyết định phạm vi còn mở

| # | Câu hỏi | Trạng thái / đề xuất hiện tại |
|---|---|---|
| OD-01 | Giai đoạn đầu có cần role STAFF riêng hay Organizer tự check-in? | **Đã giải quyết theo đặc tả v2**: Staff Portal và ROLE-05 có ở Phase 2 cùng MOD-09 |
| OD-02 | Ai duyệt hoàn tiền khi ACCOUNTANT chưa bật? | **Đã giải quyết theo đặc tả v2**: Finance Portal và ROLE-06 có ở Phase 2 cùng MOD-08; duyệt qua engine phê duyệt MOD-01 |
| OD-03 | Vị trí thư viện allocation (`packages/allocation` theo mindmap vs trong `V-TICKET/Backend`) | Chốt tại ADR-009 sau PoC-04/05 (đầu Phase 3) |
| OD-04 | Redis dùng cho gì | Chốt sau PoC-01 (Phase 0, ADR-008) |
| OD-05 | Đăng nhập Google thật hay IdP mô phỏng; nguồn GeoIP cho cảnh báo đăng nhập | Mở — chờ người dùng/PO (D17) |
| OD-06 | Thời điểm trả ghế về bán sau hoàn tiền (DM-OPEN-02) | Thời điểm đã chốt 21/12/2026 (phương án A): chỉ sau thu hồi vé và chi `SUCCEEDED`. Trả về bán hay giữ lại theo `event_policies.refund_returns_inventory`; giá trị mặc định của cờ này vẫn chưa chốt |

## 7. Liên kết

[objectives.md](objectives.md) · [roadmap.md](../17-planning/roadmap.md) · [mvp-scope.md](../17-planning/mvp-scope.md) · [risk-management.md](../17-planning/risk-management.md) · [business-model.md](../02-product-research/business-model.md)
