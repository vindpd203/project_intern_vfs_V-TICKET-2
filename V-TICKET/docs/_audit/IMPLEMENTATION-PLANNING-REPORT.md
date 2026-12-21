# Báo cáo Phase 4 — Implementation Planning, Backlog & Milestones

> Ngày 21/12/2026. "Phase 4" ở đây là bước quy trình lập kế hoạch triển khai sau [Phase 3](TECHNICAL-READINESS-REPORT.md). Không nhầm với Phase 4 "Nghiệp vụ nâng cao" của [roadmap](../17-planning/roadmap.md).
> Mốc đối chiếu: HEAD `a73d047` + working tree 21/12/2026. Không sửa code, CI, cấu hình. Không chuyển ADR nào sang Accepted.
> **Cập nhật 21/12/2026 (sau báo cáo):** PO duyệt nhóm quyết định Sprint 1: ADR-015, ADR-016, ADR-022 chuyển Accepted; phần transaction của ADR-020 Accepted; D-VS-07, D-VS-12 đồng ý. Gate "Quyết định cho Sprint 1" ở §10 thành PASS.

**Cách làm:**

- Ba agent chỉ đọc phân tích theo nhóm module: ACC/OPS/EVT, MAP/BKG/realtime, PAY/TKT/SSA. Mỗi agent đối chiếu `features.md`, business rules, API, AC, TC với code và ADR Phase 3.
- Tôi tổng hợp kết quả thành backlog, lịch sprint, mốc và rủi ro.
- Hai lượt agent sửa mâu thuẫn trong tài liệu module, trên nhóm file không trùng với phần planning.
- Một reviewer độc lập chỉ đọc soát bản kế hoạch đầu. Reviewer tìm ra 2 lỗi chặn, 8 lỗi lớn, 13 lỗi nhỏ; tất cả đã xử lý (§7).
- Mọi bảng số được kiểm bằng script (§11).
- Không gọi thêm skill Superpowers trong phase này; vẫn áp `verification-before-completion` như Phase 3.

## 1. Kết luận

**CONDITIONAL GO TO PHASE 5** (triển khai).

- Lát cắt dọc đã thành 70 task, 258 SP ước lượng lại, 7 bước VS-0..VS-6 và 21 sprint. Mốc cuối là MS-VS.
- Sprint 1 không còn quyết định chặn: PO đã duyệt ADR-015, 016, 022, phần transaction của ADR-020, D-VS-07, D-VS-12 (21/12/2026). Việc của Sprint 1 ít rủi ro làm lại: migration runner, readiness, request id, retry transaction.
- Điều kiện:
  - Mỗi sprint sau cần các quyết định ở §9 trước khi bắt đầu.
  - Lịch 21 sprint (≈ 43 tuần ở 12 SP/sprint) dựa trên năng lực giả định, chưa đo. Phải lập lại lịch ở cuối Sprint 3.
- Rủi ro lớn nhất: ước lượng. Ước lượng lại cao hơn nhiều task gốc (RISK-027), và lát cắt vẫn có thể dài hơn kỳ thực tập.

## 2. Hiện trạng làm mốc

Chi tiết: [product-backlog §6.1](../17-planning/product-backlog.md#61-hiện-trạng-code-làm-mốc). Điểm lệch so với kế hoạch cũ:

- Kế hoạch cũ ghi "PoC trước khung dự án". Thực tế Express, Compose, CI và Identity đã có, PoC chưa chạy. Lịch mới đặt PoC-01 ở Sprint 4–5 và viết PoC bằng repository thật của `booking` (D-VS-09).
- TASK-035 liệt kê FEAT-ACC-015, nhưng chưa có route nào.
- TASK-032 và TASK-050 ghi Testcontainers. CI thực tế dùng PostgreSQL service container (D-VS-12, đã duyệt; câu chữ hai task đã sửa).
- Chưa có scope trong quyền: `User.roles` gộp mọi scope. Chỉ role `CUSTOMER` được ghi.

## 3. Tài liệu đã cập nhật

| File | Thay đổi |
|---|---|
| [product-backlog.md](../17-planning/product-backlog.md) | §1 quy ước `TASK-NNNx`; §6 hiện trạng, bước VS, 70 task, phần ngoài lát cắt, 15 phụ thuộc được thay; sửa mô tả TASK-013, 054 theo ADR-009 |
| [sprint-planning.md](../17-planning/sprint-planning.md) | Thay §3, §4 bằng lịch 21 sprint và điểm đo velocity; thêm quy tắc không nhận task bị chặn bởi quyết định |
| [milestones.md](../17-planning/milestones.md) | Thêm MS-VS và exit criteria |
| [dependencies.md](../17-planning/dependencies.md) | Critical path của lát cắt tính bằng script (101 SP); sửa "ADR-012 đã chốt"; thêm ADR-015..022 |
| [risk-management.md](../17-planning/risk-management.md) | RISK-027..029; RISK-001, 023 → Mitigating; ánh xạ TR-01..12 |
| [mvp-scope.md](../17-planning/mvp-scope.md) | Liên kết §6; cắt giảm mục 5 không được cắt TASK-107a, 112a, 113a; quyết định mục 10 |
| [roadmap.md](../17-planning/roadmap.md), [definition-of-done.md](../17-planning/definition-of-done.md) | Ghi chú lát cắt; DoD cho task tách và MS-VS; đường hoàn tiền ghi DM-OPEN-02 đã chốt |
| Tài liệu module (agent sửa) | PAY theo ADR-017: biên 15 s chỉ kiểm ở checkout BKG (`BKG_HOLD_TOO_CLOSE_TO_EXPIRY`), hold hết hạn lúc `beginPayment` → `PAY_ORDER_NOT_PAYABLE`, `PAY_HOLD_TOO_CLOSE_TO_EXPIRY` không phát nữa (AC, BR, features, use cases, workflows, API, TC-PAY-025, ui-ux, error-codes, WF13); TC-PAY-117 sửa, thêm TC-PAY-120; MOD-14, devops, database-overview theo ADR-018; `ws` và ADR-019 trong websocket-events, technology-stack; B1′ trong technology-stack, benchmark-plan; ghi chú `RECOVERY_HOLD` vào WS-11; seat-selection §11; TC-ACC-039 dùng API-ACC-077 và PERM-ACC-052 |

## 4. Phạm vi lát cắt

Đường chạy: Organizer tạo tổ chức, thêm Staff, nhập sơ đồ, tạo sự kiện qua API. Admin duyệt. Khách xem sơ đồ, giữ ghế (tự chọn hoặc nhận gợi ý SSA), checkout, thanh toán mô phỏng, nhận vé QR. Staff quét vé. **Không gồm** hoàn tiền, phòng chờ, khu đứng, đơn 0 đồng, voucher, Seat Map Studio, Notification Center, giao diện Organizer/Admin.

Số FEAT lấy từ cột FEAT của [product-backlog §6.3](../17-planning/product-backlog.md#63-task), đối chiếu bằng script với `features.md`. "Chạm" gồm cả FEAT chỉ làm một phần.

| Module | Tổng FEAT | Chạm | Hoãn | FEAT hoãn |
|---|---:|---:|---:|---|
| ACC | 29 | 11 | 18 | 005, 006, 008..011, 015, 017..027 (005, 006, 009, 011 đã có code, nghiệm thu sau) |
| OPS | 29 | 10 | 19 | 005, 009, 010, 012..019, 022..029 |
| EVT | 35 | 9 | 26 | 003, 007, 009, 013..035 |
| MAP | 39 | 16 | 23 | 006..012, 014..017, 019, 022, 025, 027..031, 033..035, 039 (giữ dữ liệu `breaks` của FEAT-MAP-009) |
| BKG | 29 | 17 | 12 | 016, 017, 019..025, 027..029 |
| PRC | 26 | 4 | 22 | 002..005, 007..019, 022..026 |
| PAY | 25 | 6 | 19 | 001, 004..007, 009, 011, 012, 014..016, 018..025 |
| TKT | 27 | 7 | 20 | 003, 008..011, 013..027 |
| SSA | 18 | 9 | 9 | 010..018 |
| FRG | 12 | 2 | 10 | 001, 003..005, 007..012 |
| **Tổng** | | **91** | | |

**Invariant trong lát cắt:**

| Invariant | Task | Cơ chế |
|---|---|---|
| INV-001 | TASK-046a, 050a | Thứ tự khóa, partial unique |
| INV-002 | TASK-062a | Partial unique vé theo ghế |
| INV-003 | TASK-061a | Trigger cân bằng, chỉ INSERT |
| INV-004 | TASK-060a, 060b | Một payment `SUCCEEDED` mỗi đơn |
| INV-006 | TASK-063a | Hai lớp chống dùng lại |
| INV-007 | TASK-062a | Chủ sở hữu bắt buộc và lịch sử sở hữu |
| INV-008 | TASK-041a | Trigger chặn sửa version đã publish |
| INV-009 | TASK-050a | Truy vấn kiểm sau test |
| INV-010, INV-014 | TASK-048a | Giá server, một suất mỗi đơn |
| INV-013 | TASK-033a | GRANT chỉ INSERT/SELECT |

Ngoài lát cắt: INV-005 (hoàn tiền), INV-011 (phục hồi), INV-015 (ví). INV-012 (tách dữ liệu mô phỏng) liên quan TASK-017a: dữ liệu 50.000 ghế sinh trên DB thử riêng và xóa sau khi đo.

**Chỗ lát cắt phải lớn hơn "tối thiểu":**

- **Engine phê duyệt rút gọn (TASK-090a).** BR-EVT-035 và ADR-014 (Accepted) buộc duyệt sự kiện qua MOD-01.
- **Checklist nộp duyệt (TASK-040a).** BR-EVT-002 buộc sự kiện có suất, hạng vé, mọi ghế có hạng và đợt bán trước khi nộp.
- **Staff thuộc tổ chức (TASK-037b).** API-TKT-017 trả `TKT_STAFF_NOT_MEMBER` khi Staff không thuộc tổ chức.
- **Checkout (TASK-107a).** BR-BKG-040 cấm thanh toán đơn chưa xác nhận.
- **Sổ cái lõi (TASK-061a).** INV-003 và BR-PAY-012 yêu cầu mọi payment `SUCCEEDED` có bút toán.
- **Reconciler (TASK-060d).** Giữ gate Phase 3 "đã thu tiền nhưng chưa có vé": R5 phát lại, đơn vẫn thiếu vé thì có cờ.
- **Phân công Staff và một cổng mặc định (TASK-113a).** BR-TKT-011.
- **Dữ liệu `breaks` của hàng ghế (TASK-041a).** Thiếu nó thì SSA ghép ghế qua lối đi (TC-SSA-099).

## 5. Backlog

[product-backlog §6](../17-planning/product-backlog.md#6-lát-cắt-dọc-phase-1): 70 task (67 phần tách `TASK-NNNx` và TASK-012, 029, 034 giữ nguyên), không task nào > 8 SP.

| Bước | SP | Nội dung |
|---|---:|---|
| VS-0 | 42 | Migration, readiness, request id, retry transaction, CI che token, kernel outbox/audit, job, relay, deny-by-default, scope tổ chức, idempotency |
| VS-1 | 20 | PoC-01 (PostgreSQL, DB thử riêng), PoC-03 (engine sơ đồ), microbenchmark SSA |
| VS-2 | 54 | Phê duyệt, tổ chức, Staff, venue, sơ đồ nhập JSON và publish, sự kiện, suất, hạng vé, đợt bán, nộp duyệt, mở bán, phí |
| VS-3 | 42 | Giá tĩnh, tồn kho ghế, giữ ghế, hết hạn, đơn, checkout, WebSocket, concurrency test |
| VS-4 | 39 | Sổ cái, provider mô phỏng, thanh toán theo ADR-017, reconciler, phát vé, phân công Staff, check-in |
| VS-5 | 36 | Khung frontend, viewer, checkout UI, vé của tôi, trang quét, dữ liệu demo, E2E |
| VS-6 | 25 | ADR-009, hàm ghế lẻ, chấm điểm, B1′, oracle và property test, API-SSA-001 qua port snapshot của BKG |

**Ước lượng lại và ước lượng gốc.** Ví dụ:

| Task gốc | Trước | Sau |
|---|---:|---|
| TASK-039 | 5 SP | 14 SP (039a..e) |
| Phần thanh toán của TASK-060 | 3 SP | 18 SP (060a..d) |
| TASK-049 | 5 SP | 8 SP |
| TASK-062 | 3 SP | 5 SP |
| TASK-063 | 3 SP | 5 SP |
| TASK-012 | 5 SP | 8 SP |

Ngược lại, TASK-010 giảm từ 8 xuống 5 SP vì bỏ nhánh Redis.

## 6. Thứ tự và phụ thuộc

- Critical path dài 101 SP, tính bằng script: [dependencies §2.1](../17-planning/dependencies.md#21-critical-path-của-lát-cắt-dọc). Với một người làm, tổng 258 SP mới quyết định thời lượng.
- 15 phụ thuộc ở §3 backlog được thay trong lát cắt: [product-backlog §6.5](../17-planning/product-backlog.md#65-phụ-thuộc-ở-3-được-thay-trong-lát-cắt). Đáng kể nhất:
  - vòng EVT ↔ MAP (TASK-039 ↔ TASK-041);
  - nộp duyệt sự kiện phải sau suất, hạng vé, đợt bán; mở bán phải sau duyệt;
  - Staff phải thuộc tổ chức trước khi được phân công;
  - lõi SSA bị chặn bởi PoC-05 của GSO;
  - TASK-104 kéo theo 16 SP không có FEAT nào trong lát cắt;
  - task Must cần endpoint quyết định nằm trong task Should;
  - PAY ghi trạng thái ghế, trái BR-PAY-053;
  - allocation đọc bảng BKG và MAP, trái module-dependencies.

## 7. Mâu thuẫn phát hiện

**Đã sửa ở lượt đầu:**

- Toàn bộ §6.5 backlog.
- "ADR-012 đã chốt" ở dependencies.
- "Sliding window + prefix sum" ở TASK-013, 054 và technology-stack.
- Mục cắt giảm 5 của mvp-scope cho phép cắt checkout.
- PAY còn ngưỡng 10 s ở AC, features, use cases, validations, TC-PAY-025 và ui-ux.
- TC-PAY-117 trái ADR-017; thêm TC-PAY-120.
- MOD-14 còn worker riêng và pg-boss.
- Thư viện WebSocket còn ghi là "quyết định mở".
- seat-selection ghi "Phase 1–2 chỉ chọn thủ công".
- benchmark-plan SSA lấy I1 làm ứng viên chính.
- TC-ACC-039 dùng API đã Deprecated.
- README PAY sai số TC; README OPS còn pg-boss.

**Đã sửa theo reviewer độc lập:**

| Mức | Phát hiện | Cách sửa |
|---|---|---|
| Chặn | Nộp duyệt sự kiện xếp trước suất, hạng vé, đợt bán mà BR-EVT-002 bắt buộc; mở bán cần sự kiện đã duyệt | Tách TASK-039d (tạo đợt) và TASK-039e (job mở bán); TASK-040a phụ thuộc 039c, 039d |
| Chặn | Không task nào đưa Staff vào tổ chức, nên check-in không đóng được | Thêm TASK-037b (API-ACC-032), D-VS-13 |
| Lớn | Không task nào ghi delta ghế và `booking.order.paid` vào outbox | Ghi rõ ở TASK-046a, 047a, 048a, 060c; TASK-049a phụ thuộc 047a |
| Lớn | C02, C19, C21 không có task | C19 ở TASK-060c; C02, C21 ở TASK-060b |
| Lớn | Trạng thái "đã thu, chưa hoàn" không có task; gate Phase 3 bị mất | Thêm TASK-060d (R1, R3, R5, R9, BR-BKG-015) |
| Lớn | PAY vẫn trả lỗi biên 15 s trong khi ADR-017 chuyển biên sang BKG | Agent sửa tài liệu PAY (§3) |
| Lớn | Số FEAT ghi 92 nhưng task chỉ chạm 86 | Thêm FEAT-ACC-004 vào TASK-035a, FEAT-OPS-002 vào 089a, FEAT-OPS-020 vào 036a, FEAT-ACC-013/014 vào 037b, FEAT-MAP-021 vào 041b; đếm lại bằng script: 91 |
| Lớn | PoC-01 dùng repository thật khi bảng cha chưa có; "chặn bởi ADR-012" vòng tròn | TASK-017a dùng DB thử riêng với bảng cha giả lập; 010a, 021a tạo Evidence thay vì bị chặn |
| Lớn | Adapter SSA đọc bảng BKG và MAP | TASK-055a dùng port snapshot của BKG |
| Lớn | Hold thiếu khóa giá và các BR policy | TASK-046b phụ thuộc 104a; TASK-046a liệt kê BR-BKG-002, 003, 004, 009, 033 |
| Nhỏ | Import sơ đồ trước khi tạo sơ đồ; API-MAP-016 trước khi có suất | API-MAP-001 vào TASK-041a; API-MAP-016 tách thành TASK-041c sau suất |
| Nhỏ | Cột quyết định của sprint thiếu; mốc đo velocity lệch | Sửa sprint-planning §2, §3 |
| Nhỏ | Mốc MS-1, ADR-017 ghi sprint cũ; critical path sai | Sửa milestones, dependencies; critical path tính bằng script |
| Nhỏ | Số tuần và sprint tính sai | Sửa §1, §8 |
| Nhỏ | Còn sót worker, pg-boss, prefix sum, ADR realtime | Agent sửa (§3) |
| Nhỏ | TC-ACC-039 dùng sai permission | Sửa thành PERM-ACC-052 |
| Nhỏ | DoD còn ghi DM-OPEN-02 chưa duyệt | Sửa |
| Nhỏ | RISK-029 đếm thiếu ADR; VT-AUDIT-043, 044 không có task | Sửa RISK-029; thêm vào TASK-032a |
| Nhỏ | §6.4 backlog ghi TASK-091, 112 làm sau trong khi 091a, 112a ở trong lát cắt | Sửa |
| Nhỏ | INV-007 không dùng partial unique; INV-012 với dữ liệu sinh | Sửa TASK-062a, TASK-017a, §4 |
| Nhỏ | API-EVT-031 gọi BKG | Ghi chú ở TASK-039c; mâu thuẫn với module-dependencies ghi nhận bên dưới |
| Nhỏ | E2E thiếu dữ liệu dựng sẵn; PoC-03 ước lượng thấp | Thêm TASK-078b; TASK-078a 3 → 5, TASK-012 5 → 8 SP |

**Ghi nhận, chưa sửa:**

| Vấn đề | Vị trí | Lý do chưa sửa |
|---|---|---|
| Số subject type phê duyệt: 19 hay 21 | 19: logical-model L81, development-mindmap L130. 21: roles README L12, authorization L209, authorization-security L59 | Cần đối chiếu registry D9 với BR-ACC-052; ngoài phạm vi lập kế hoạch |
| API-EVT-031 gọi BKG trong khi module-dependencies cấm EVT phụ thuộc BKG | 02-event-management/api-specification.md, module-dependencies §6 | Không ảnh hưởng lát cắt; cần đổi sang port do BKG cung cấp khi làm đổi hạng sau mở bán |
| WF13 còn "FAILED, còn attempt → hold về ACTIVE" (hành vi ADR-017 loại) | 07-workflows/wf13-payment-ticket-issuance.md | ADR-017 ghi sửa WF-PAY-002 khi được duyệt |
| BR-PAY-008 giữ nhãn "Configurable Policy" | 08-wallet-payment/business-rules.md | Nhãn cũ, nội dung đã đúng |
| Chưa có TC-BKG cho biên 15/14 s của API-BKG-029; TC-PAY-025 dẫn tới TC-BKG-025 | 04-booking-engine/test-cases.md | Thêm khi làm TASK-107a |
| MOD-14 còn chữ "worker" ở workflows, user-stories, ui-ux, ví dụ JSON | 06-modules/14-infrastructure-devops | Đợi ADR-018 được duyệt rồi sửa một lượt |
| Bảng thống kê loại test của PAY lệch từ trước | 08-wallet-payment/test-cases.md | Tổng vẫn đúng |
| MOD-09 dùng Ed25519 và lưu `ticket_ref` rõ | 09-ticket-checkin/data-model.md L32, L138 | Phương án offline (QR-OD-1); cách xem lại QR là D-VS-11 |
| HMAC chỉ phủ `rawBody` | 08-wallet-payment/api-specification.md L140 | Đề xuất chỉnh trong ADR-013 (Proposed) |
| MFA cho Admin: BR-ACC-013 ghi Phase 1, FEAT-OPS-020 ghi Phase 5 | ACC business-rules, OPS features | Là D-VS-03 |

## 8. Lịch và phương án cắt

[sprint-planning §3](../17-planning/sprint-planning.md#3-sprint-theo-lát-cắt-dọc): 21 sprint, mỗi sprint ≤ 13 SP. Script xác nhận không task nào xếp trước task nó phụ thuộc.

- 258 SP ÷ 12 SP/sprint ≈ 21,5 sprint ≈ 43 tuần. Đây là ước lượng, không phải cam kết.
- Đo velocity ở cuối Sprint 3. Tính từ Sprint 1, velocity 18 SP/sprint cho tổng ~29 tuần; 8 SP/sprint cho ~65 tuần.

**Phương án cắt nếu velocity thấp.** PO chọn; chưa áp dụng phương án nào.

| # | Cắt | SP tiết kiệm | Hệ quả |
|---|---|---:|---|
| 1 | Viewer cập nhật bằng polling catch-up API-BKG-002 thay vì WebSocket (giữ hợp đồng ADR-019) | ~6 | Không chứng minh realtime; RISK-021 chưa kiểm |
| 2 | Tổ chức ACTIVE tạo bằng seed, bỏ luồng xác minh | ~3 | Engine phê duyệt chỉ còn `EVENT_REVIEW` |
| 3 | Staff tạo bằng seed có audit thay cho TASK-037b | ~2 | Organizer chưa tự thêm Staff được |
| 4 | Staff quét bằng API client, bỏ trang quét | ~3 | E2E dừng ở vé QR, check-in kiểm bằng integration test |
| 5 | Gộp SCR-BKG-003 và 005 vào màn checkout | ~3 | UX kém hơn |
| 6 | Lõi SSA giữ thư viện và test, bỏ API-SSA-001 và nút gợi ý | ~7 | Thay đổi phạm vi PO đã duyệt |

Cắt hết cả sáu mục còn ~234 SP, tức ~19,5 sprint. Cắt không giải quyết được rủi ro ước lượng; số đo velocity thật mới giải quyết được.

## 9. Quyết định cần PO

| ID | Quyết định | Khuyến nghị | Trước |
|---|---|---|---|
| D-VS-01 | Duyệt ADR theo lô | ~~ADR-015, 016, 022 và phần transaction của ADR-020 trước Sprint 1~~ (đã duyệt 21/12/2026). ADR-007, 018, 020 trước Sprint 2. ADR-011 trước Sprint 3. ADR-012 theo Evidence PoC-01 trước Sprint 11. ADR-017 trước Sprint 12. ADR-019 trước Sprint 13. ADR-013 trước Sprint 14. ADR-021 trước Sprint 16. ADR-009 trước Sprint 20 | Sprint 1 |
| D-VS-02 | Duyệt sự kiện: engine phê duyệt rút gọn 2 loại, hay EVT tự duyệt (lệch ADR-014) | Engine rút gọn | Sprint 6 |
| D-VS-03 | 2FA cho Admin: hoãn trong lát cắt (chỉ local/test, `ADMIN_MFA_REQUIRED=false`) hay làm FEAT-ACC-008 (+~5 SP) | Hoãn, cấm cờ ở môi trường demo dùng chung | Sprint 6 |
| D-VS-04 | Checklist nộp duyệt BR-EVT-002 (8 mục, kéo theo FEAT-EVT-009, 021, 022, 024): rút gọn cho lát cắt hay làm bản tối thiểu (+~5 SP) | PO chọn; rút gọn thì phải sửa BR-EVT-002 | Sprint 9 |
| D-VS-05 | Giá trị mặc định policy REFUND, TERMS và `refund_returns_inventory` | PO chọn | Sprint 9 |
| D-VS-06 | Seed một Admin cho lát cắt; tổ chức xác minh qua luồng thật hay seed | Một Admin seed có audit, mật khẩu từ env; xác minh qua luồng thật. DM-OPEN-03 (hai Super Admin) vẫn mở | Sprint 6 |
| D-VS-07 | Hoàn tiền ngoài lát cắt; demo ghi "đã thu, chưa hoàn" cho thanh toán muộn và đơn thiếu vé | Đồng ý; TASK-064a là việc đầu tiên sau lát cắt. **Đã duyệt 21/12/2026** | Sprint 1 |
| D-VS-08 | Organizer và Admin thao tác bằng API trong lát cắt, chưa có portal | Đồng ý | Sprint 17 |
| D-VS-09 | PoC-01 dùng DDL `booking` dự kiến trên DB thử riêng, có bảng cha giả lập (đổi TASK-017); nhánh Redis hoãn | Đồng ý | Sprint 4 |
| D-VS-10 | WS-10: A thêm `mapSeatId`; B snapshot dạng cột theo thứ tự layout (ADR-019 nghiêng về B); C làm A trước, B sau khi có số đo | C (ý kiến agent phân tích) | Sprint 9 |
| D-VS-11 | Khách xem lại QR khi DB chỉ lưu băm (ADR-021): mã hóa token bằng khóa server, hay cấp token mới mỗi lần xem (token cũ mất hiệu lực) | PO và người duyệt ADR-021 chọn | Sprint 16 |
| D-VS-12 | CI dùng PostgreSQL service container thay Testcontainers | Đồng ý; sửa câu chữ TASK-032, 050 khi duyệt. **Đã duyệt 21/12/2026**, đã sửa TASK-032, 050 | Sprint 1 |
| D-VS-13 | Staff vào tổ chức: Organizer thêm user đã có tài khoản với role STAFF (API-ACC-032, không có lời mời), hay seed có audit | Thêm trực tiếp qua API | Sprint 7 |

Còn mở từ trước:

- WS-11, kèm nhóm của `RECOVERY_HOLD` (trước Sprint 11).
- OD-REM-09 (scoring v3) và SC-08b (trước Sprint 20).
- QR-OD-1 (trước Sprint 16).
- OD-REM-01, 04–08.
- DM-OPEN-01, 03.

## 10. Gate sẵn sàng triển khai

| Gate | Kết quả |
|---|---|
| Mọi FEAT trong lát cắt có task | PASS (script: 91 FEAT lấy từ cột FEAT của task; chạm + hoãn = số FEAT của từng module) |
| Task ≤ 8 SP | PASS (lớn nhất: TASK-049a, 107b = 8) |
| Phụ thuộc không chu trình, sprint đúng thứ tự | PASS (script) |
| Sprint ≤ 13 SP | PASS |
| Mã trích dẫn tồn tại | PASS (mọi mã FEAT, API, TC, AC, SCR, PERM, BR, INV, ADR, SOD trong §6.3 backlog) |
| Invariant của đường chạy có task bảo vệ | PASS (§4) |
| Đường chạy đóng từ tổ chức đến check-in | PASS sau lượt sửa theo reviewer (§7); lượt đầu FAIL |
| Quyết định cho Sprint 1 | PASS (PO duyệt 21/12/2026: ADR-015, 016, 022, phần transaction của ADR-020, D-VS-07, D-VS-12) |
| Velocity thực tế | NOT AVAILABLE |
| Lát cắt vừa thời gian thực tập | UNKNOWN: ≈ 43 tuần ở giả định 12 SP/sprint |

## 11. Kiểm chứng

| Hạng mục | Mức |
|---|---|
| Tổng SP theo bước, phụ thuộc, chu trình, mã tồn tại trong §6.3 backlog | TOOL VERIFIED (script tạm, không lưu trong repository) |
| Tổng SP theo sprint, thứ tự sprint theo phụ thuộc | TOOL VERIFIED (script tạm) |
| FEAT chạm và hoãn so với `features.md` | TOOL VERIFIED (script tạm) |
| Hiện trạng code | DOCUMENT REVIEWED: agent đọc code, không chạy Jest hay `tsc` trong phase này |
| Review độc lập bản đầu | DOCUMENT REVIEWED: 2 chặn, 8 lớn, 13 nhỏ, đã xử lý; chưa có lượt review lại sau khi sửa |
| SP, thứ tự ưu tiên, phương án cắt | Phán đoán, chưa có dữ liệu velocity |
| `check.mjs`, `diagrams.mjs`, `git diff --check` | Xem [PROGRESS](../../../PROGRESS.md) và Worklog ngày 21/12/2026 |

## 12. Không làm trong phase này

- Không code, không đổi CI, không cài thư viện, không tạo migration.
- Không chuyển ADR nào sang Accepted.
- Không quyết thay PO các mục ở §9.
- Không bắt đầu Phase 5.
