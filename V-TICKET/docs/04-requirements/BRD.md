# Business Requirements Document (BRD) — V-TICKET 2.0

| Thuộc tính | Giá trị |
|---|---|
| Dự án | V-TICKET 2.0 — Hệ thống đặt vé và tối ưu chỗ ngồi |
| Loại tài liệu | BRD — mô tả **vì sao** và **cần gì** ở cấp doanh nghiệp |
| Trạng thái | Draft — đã đồng bộ theo đặc tả v2, chờ phê duyệt (xem §11) |
| Định nghĩa yêu cầu | `BRQ-NNN` tại [business-requirements.md](../03-business-analysis/business-requirements.md) (file này chỉ tham chiếu) |
| Nguồn yêu cầu vòng này | [product-specification-v2.md](product-specification-v2.md) + [spec-v2-mapping.md](spec-v2-mapping.md) ([ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)) |

## 1. Bối cảnh kinh doanh

Thị trường vé sự kiện có đặc thù **cầu tập trung trong vài phút mở bán**, tồn kho là **ghế cụ thể không thay thế được**, và **sai sót tại hiện trường** (đóng khu vực ghế, hoãn suất diễn, đổi sơ đồ sau khi đã bán) phải xử lý dưới áp lực thời gian. Phân tích thị trường và đối thủ: [market-research.md](../02-product-research/market-research.md), [competitor-analysis.md](../02-product-research/competitor-analysis.md).

V-TICKET 2.0 là dự án nghiên cứu – phát triển (thực tập) nhằm chứng minh một nền tảng bán vé có thể **đúng đắn dưới tranh chấp cao**, **tối ưu chỗ ngồi**, **mô phỏng trước khi quyết định**, và **phục hồi có kiểm soát** — ba trụ cột Optimization, Simulation, Recovery. Đặc tả v2 cụ thể hóa phạm vi thành 20 module thuộc 7 nhóm (A–G), 30 luồng nghiệp vụ (WF01–WF30), 6 portal và lộ trình 5 phase.

### 1.1. Lĩnh vực áp dụng

Theo đặc tả v2 §I.2: concert và lễ hội âm nhạc; sân vận động, sự kiện thể thao; rạp chiếu phim; nhà hát; hội nghị, hội thảo; triển lãm; chương trình biểu diễn nghệ thuật; sự kiện nội bộ doanh nghiệp; khu vui chơi, giải trí có phân bổ chỗ ngồi. Hệ quả nghiệp vụ: phải hỗ trợ cả ghế có số và khu đứng không số, suất diễn lặp nhiều lần mỗi ngày, vé mời/vé nội bộ không bán công khai (ghế `RESERVED`) — [spec-v2-mapping.md §9](spec-v2-mapping.md#9-lĩnh-vực-áp-dụng).

## 2. Mục tiêu kinh doanh

Chi tiết tại [objectives.md](../01-overview/objectives.md).

| # | Mục tiêu kinh doanh | BRQ liên quan | Cách đánh giá |
|---|---|---|---|
| 1 | Bảo vệ uy tín: không bán trùng ghế, không trừ tiền trùng | BRQ-004, BRQ-007 | 0 vi phạm INV-001/002/004 trong kiểm thử (tỷ lệ bán trùng cho phép 0% — đặc tả v2) |
| 2 | Tăng doanh thu/lấp đầy nhờ giảm ghế lẻ | BRQ-014, BRQ-015, BRQ-018 | Orphan rate thấp hơn baseline trên cùng kịch bản seed |
| 3 | Bán vé ổn định giờ mở bán | BRQ-012, BRQ-013 | Đạt mục tiêu nghiên cứu tại NFR-009..NFR-011 |
| 4 | Ra quyết định dựa trên dữ liệu mô phỏng | BRQ-019, BRQ-020, BRQ-022 | Mô phỏng tất định, báo cáo so sánh chính sách |
| 5 | Giảm thiệt hại khi sự cố | BRQ-021, BRQ-023, BRQ-024, BRQ-025 | Thời gian từ incident đến phương án được duyệt; 0 đổi ghế trái INV-011 |
| 6 | Kiểm soát tài chính, phê duyệt và tuân thủ | BRQ-010, BRQ-011, BRQ-027..BRQ-030 | Sổ cái cân bằng, mọi quyết định nhạy cảm qua engine phê duyệt có audit, PII được che |

## 3. Yêu cầu nghiệp vụ (tham chiếu)

Phase của BRQ suy ra từ phase của module hiện thực ([docs/README.md §4](../README.md#4-danh-mục-module-và-mã)); BRQ → module → FR tại [requirements-traceability.md §3](requirements-traceability.md#3-brq--module--fr).

| Nhóm | BRQ | Module chính | Phase |
|---|---|---|---|
| Nền tảng bán vé | BRQ-001..BRQ-002 | ACC, EVT, MAP | Phase 1 |
| | BRQ-003..BRQ-011 | MAP, BKG, PAY, TKT, EVT | Phase 2 (BRQ-003 dùng viewer sơ đồ của Phase 1) |
| Phân phối tải đột biến | BRQ-012 | WRM | Phase 2 |
| | BRQ-013 | FAE, WRM | Phase 4 (Weighted Lottery/Hybrid: Phase 5) |
| Optimization | BRQ-014..BRQ-018 | SSA, GSO, REC, FRG, MAP | Phase 3 (mô hình dự báo MOD-11: Phase 5) |
| | BRQ-019 | PRC | Phase 4 (lát cắt bảng giá tĩnh, voucher cơ bản: Phase 2) |
| Simulation | BRQ-020, BRQ-021 | TWN, LAB, RCV | Phase 5 (dry-run nội bộ MOD-12: Phase 4) |
| | BRQ-022 | LAB, OPS | Phase 1 (khung kiểm thử) → Phase 5 |
| Recovery | BRQ-023, BRQ-024 | RCV, GSO, PAY, TKT | Phase 4 |
| | BRQ-025 | TTM, PAY | Phase 5 (`domain_events` ghi từ Phase 1) |
| Quản trị, tuân thủ, mở rộng | BRQ-026 | RSL, TKT, PAY | Phase 4 |
| | BRQ-027, BRQ-028, BRQ-030 | ACC, mọi module | Phase 1 |
| | BRQ-029 | PAY | Phase 2 |
| | BRQ-031 | OPS, WRM, BKG, RCV | Phase 1 (giám sát cơ bản) → Phase 5 |
| | BRQ-032 | AIM | Phase 5 |

Yêu cầu chi tiết của đặc tả v2 (779 gạch đầu dòng chức năng ở mục IV, đếm bằng script) được ánh xạ trực tiếp vào feature của module; độ phủ tại [requirements-traceability.md §5](requirements-traceability.md#5-đặc-tả-v2--feat).

## 4. Phạm vi

### 4.1. Trong phạm vi (In scope)

| Hạng mục | Mô tả |
|---|---|
| 20 module, 7 nhóm | A. Quản lý nền tảng và sự kiện · B. Đặt vé và điều phối truy cập · C. Giá vé và tài chính · D. Vé điện tử và chuyển nhượng · E. AI, phân tích và xử lý sự cố · F. Kiểm thử và vận hành · G. 6 module đặc trưng — [06-modules](../06-modules/README.md) |
| 10 role | GUEST → SUPER_ADMIN, scoped RBAC, SoD — [role-overview.md](../05-roles-permissions/role-overview.md) |
| 6 portal | Customer Portal, Organizer Portal, Staff Portal, Finance Portal, Operations Center, Admin Portal — một frontend, routing và phân quyền riêng ([PRD §3](PRD.md#3-người-dùng-mục-tiêu-và-6-portal)) |
| 30 luồng nghiệp vụ + 3 luồng tổng thể | WF01–WF30 (`WF-GEN-001..030`) — [07-workflows](../07-workflows/README.md), [overall-flows.md](../07-workflows/overall-flows.md) |
| Chức năng dùng chung | Notification Center (MOD-14), Customer Support (MOD-09), Dashboard & Reporting (MOD-11 + dashboard từng module), Approval Workflow (MOD-01), Audit & Activity Log (kernel + MOD-20) |
| Lộ trình | 5 phase theo đặc tả v2 §X — [PRD §8](PRD.md#8-phạm-vi-theo-5-phase), [roadmap.md](../17-planning/roadmap.md) |
| Thanh toán | Nhà cung cấp mô phỏng, ví mô phỏng, sổ cái kép, đối soát, thanh quyết toán |
| Benchmark | Mục tiêu nghiên cứu (chưa đạt được): 50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế, giữ ghế 5 phút, tối đa 6 vé/đơn, 8 hạng vé, 15 chương trình khuyến mãi/sự kiện, 0% bán trùng, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch |

### 4.2. Ngoài phạm vi (Out of scope)

| Hạng mục | Lý do |
|---|---|
| Cổng thanh toán thật, hóa đơn điện tử thật | Phạm vi nghiên cứu; yêu cầu pháp lý/hợp đồng |
| Gửi email/SMS/push thật | Notification Center dùng kênh mô phỏng |
| Ứng dụng mobile native | 6 portal web responsive đủ cho mục tiêu |
| Đa tiền tệ, đa ngôn ngữ, đa vùng | Không phục vụ ba trụ cột |
| Vận hành production với khách thật | Dự án nghiên cứu |
| Multi-tenancy nâng cao | Hoãn theo mindmap gốc |

## 5. Stakeholders

Đăng ký đầy đủ, ma trận quan tâm/ảnh hưởng và RACI: [stakeholders.md](../03-business-analysis/stakeholders.md).

| Nhóm | Đại diện | Vai trò với BRD |
|---|---|---|
| Giám sát dự án | Mentor / Reviewer (anh Đạo) | Review, phê duyệt |
| Thực hiện | Nhóm phát triển | Soạn thảo, chịu trách nhiệm |
| Người dùng nghiệp vụ | Customer, Organizer, Venue Manager, Staff, Accountant, Operator, Analyst | Nguồn yêu cầu (qua persona, theo portal) |
| Quản trị nền tảng | Admin, Super Admin | Yêu cầu quản trị, phê duyệt, bảo mật |

## 6. Ràng buộc

| ID | Ràng buộc | Loại | Nguồn |
|---|---|---|---|
| C-01 | Kiến trúc Modular Monolith | Kiến trúc | D-001 → [ADR-001](../18-decisions/ADR-001-modular-monolith.md) |
| C-02 | PostgreSQL là nguồn sự thật trạng thái ghế (8 trạng thái chuẩn) | Kiến trúc | D-002 → [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), [domain-model.md §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn) |
| C-03 | Canvas 2D cho sơ đồ ghế | Kỹ thuật | D-006 → [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md) |
| C-04 | Stack: React + TypeScript, NestJS + TypeScript, PostgreSQL + Prisma | Kỹ thuật | Mindmap gốc — [technology-stack.md](../13-engineering/technology-stack.md) |
| C-05 | Giữ ghế mặc định 5 phút, tối đa 6 vé/đơn, tối đa 15 chương trình khuyến mãi chưa kết thúc/sự kiện (cấu hình được) | Nghiệp vụ | Master prompt, đặc tả v2, [domain-model.md §5](../08-system-design/domain-model.md#5-chính-sách-cấu-hình-mặc-định-configurable-policy) |
| C-06 | Chỉ tiền VND, số nguyên | Nghiệp vụ | BR-GEN-009 |
| C-07 | Nguồn lực phát triển hạn chế (một intern); phát triển theo 5 phase của đặc tả v2, nền tảng event log/audit/kiểm thử bắt đầu từ Phase 1 | Dự án | Đặc tả v2 §X, [spec-v2-mapping.md §2](spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2) |
| C-08 | Benchmark trên hạ tầng một máy, phải ghi cấu hình | Dự án | Rủi ro R07, BR-GEN-013 |
| C-09 | Tuân thủ quy định bảo vệ dữ liệu cá nhân tại Việt Nam | Pháp lý | [data-protection.md](../15-security/data-protection.md) |
| C-10 | Mọi quyết định cần phê duyệt đi qua engine chung MOD-01, người yêu cầu ≠ người duyệt | Nghiệp vụ | Đặc tả v2 §V.4, [role-overview.md](../05-roles-permissions/role-overview.md) |

## 7. Giả định

| ID | Giả định | Nếu sai thì |
|---|---|---|
| A-01 | Nhà cung cấp thanh toán mô phỏng tái hiện được callback trễ, trùng, thất bại | Phải bổ sung kịch bản trong LAB |
| A-02 | Một suất diễn dùng một phiên bản sơ đồ đã publish; đổi sang phiên bản mới khi đang bán chỉ qua yêu cầu thay đổi đã được duyệt (WF21) | Cần mô hình dữ liệu nhiều cấu hình/suất diễn |
| A-03 | Khách hàng có email hợp lệ để nhận vé và thông báo phục hồi | Cần kênh thông báo thay thế |
| A-04 | Persona phản ánh đúng nhu cầu người dùng | Cần phỏng vấn/UAT để hiệu chỉnh |
| A-05 | Các mục tiêu benchmark là khả thi để **nghiên cứu**, không cam kết đạt | Báo cáo trung thực mức đạt được và nguyên nhân |
| A-06 | Module Phase 4 có thể vận hành trước khi có mô phỏng MOD-19 (dry-run nội bộ) | Phải kéo một phần MOD-19 lên sớm hơn |

## 8. Rủi ro nghiệp vụ

Đăng ký rủi ro chính thức (`RISK-NNN`): [risk-management.md](../17-planning/risk-management.md). Bảng dưới dùng mã rủi ro của mindmap gốc.

| Mindmap | Rủi ro | Tác động nghiệp vụ | Giảm thiểu |
|---|---|---|---|
| R01 | Phạm vi quá lớn (20 module, đặc tả v2 mở rộng 2–3 lần số chức năng) | Không hoàn thành các phase lõi | Ưu tiên theo 5 phase, lát cắt tối thiểu, Phase 3 là lõi đề tài; Phase 5 là nghiên cứu chuyên sâu |
| R02 | Bán trùng ghế | Mất uy tín, tranh chấp tại cổng | INV-001, PoC-01, test đồng thời 10.000 request/ghế (mục tiêu) |
| R03 | Thanh toán trùng, thanh toán sát hạn hold | Hoàn tiền, khiếu nại | INV-004, BR-GEN-001, grace period (PRD OQ-01), WF14 |
| R05 | Tối ưu quá thời gian | Khách chờ, mở bán chậm | Timeout + fallback greedy |
| R07 | Benchmark trên một máy | Số liệu không đại diện | Ghi cấu hình, phương pháp quy đổi |
| — | Recovery đổi ghế gây phản ứng khách | Khiếu nại, mất niềm tin | INV-011, offer có hạn, hành động mặc định đã duyệt |
| — | Lộ dữ liệu cá nhân | Pháp lý, uy tín | BR-GEN-007, scoped RBAC, audit |
| — | Phụ thuộc chéo phase (RCV Phase 4 cần dry-run; TWN Phase 5) | Không chạy được WF22 đúng hạn | Dry-run nội bộ MOD-12/MOD-15 trước Phase 5 |
| — | Phê duyệt bị dồn về một người | Chậm mở bán/hoàn tiền | Chính sách phê duyệt theo loại, hạn xử lý, ủy quyền theo role |

## 9. Tiêu chí chấp nhận cấp nghiệp vụ

| # | Tiêu chí | Phase | BRQ |
|---|---|---|---|
| 1 | Tổ chức được duyệt, sự kiện được duyệt qua engine phê duyệt, sơ đồ ghế được publish và cấu hình mở bán (WF01–WF05) | Phase 1 | BRQ-001, BRQ-002, BRQ-027 |
| 2 | Luồng mua vé hoàn tất end-to-end trên môi trường demo, 0 bán trùng dưới test đồng thời (WF07, WF08, WF11–WF13) | Phase 2 | BRQ-003..BRQ-008 |
| 3 | Nhóm 2–6 người nhận được phương án ghế liền nhau khi sơ đồ còn khối ghế phù hợp, kèm giải thích (WF09, WF10) | Phase 3 | BRQ-014..BRQ-017 |
| 4 | Kịch bản đóng khu vực ghế chạy end-to-end: incident → dry-run → duyệt → offer → vé mới/hoàn tiền (WF22) | Phase 4 | BRQ-023, BRQ-024 |
| 5 | Mô phỏng cùng seed cho kết quả giống hệt (WF27) | Phase 5 | BRQ-020 |
| 6 | Báo cáo benchmark có metadata đầy đủ (WF28) | Phase 5 | BRQ-022 |

## 10. Mục tiêu quy mô (đặc tả v2 §I.1)

Mọi giá trị là **mục tiêu thiết kế và kiểm thử, chưa phải năng lực đã chứng minh**; NFR tương ứng tại [non-functional-requirements.md §1](non-functional-requirements.md#1-mục-tiêu-benchmark-của-dự-án).

| Thông số | Mục tiêu |
|---|---|
| Ghế mỗi sự kiện / người truy cập khi mở bán / người dùng đồng thời | 50.000 / 200.000 / 50.000 |
| Thời gian giữ ghế mặc định / vé tối đa mỗi đơn | 5 phút / 6 |
| Hạng vé / chương trình khuyến mãi | 8 / 15 |
| Tỷ lệ bán trùng ghế cho phép | 0% |
| Module / role | 20 / 10 |

## 11. Phê duyệt

Chưa có chữ ký/phê duyệt nào được ghi nhận. Bảng sẽ được cập nhật khi review diễn ra thực tế.

| Vai trò | Người | Trách nhiệm | Trạng thái |
|---|---|---|---|
| Người soạn thảo | Nhóm phát triển | Soạn BRD, cập nhật theo góp ý và đặc tả v2 | Đã soạn bản Draft |
| Reviewer / Người phê duyệt | Mentor (anh Đạo) | Review phạm vi, ưu tiên, tính khả thi | ⬜ Chờ review |

## 12. Liên kết

- [PRD](PRD.md) · [SRS](SRS.md) · [Non-functional Requirements](non-functional-requirements.md) · [Requirements Traceability](requirements-traceability.md)
- [Đặc tả v2](product-specification-v2.md) · [Ánh xạ đặc tả v2](spec-v2-mapping.md)
