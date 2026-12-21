# 00 PHASE 5 6 7 AUDIT SUMMARY

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Quyết định

**72/100 tài liệu · NEEDS IMPROVEMENT.** Tiếp tục phát triển và kiểm thử có điều kiện. Chỉ chuẩn bị triển khai. **NO GO phát hành**. Ưu tiên chặn log thư, sửa hậu kiểm hold và thứ tự đối soát trước khi dùng kết quả restore. 14 issue gồm 3 P0, 8 P1, 3 P2, 0 P3, 0 P4. 9 mâu thuẫn ở 11 thuộc 14 issue. Đề nghị 14 bổ sung, không cần thêm tài liệu nguồn độc lập.

## Đọc theo quyết định

- [01-PHASE-5-DEVELOPMENT-READINESS](01-PHASE-5-DEVELOPMENT-READINESS.md)
- [02-PHASE-5-TDD-READINESS](02-PHASE-5-TDD-READINESS.md)
- [03-PHASE-5-IMPLEMENTATION-MATRIX](03-PHASE-5-IMPLEMENTATION-MATRIX.md)
- [04-PHASE-6-TEST-STRATEGY-REVIEW](04-PHASE-6-TEST-STRATEGY-REVIEW.md)
- [05-PHASE-6-TEST-COVERAGE-MATRIX](05-PHASE-6-TEST-COVERAGE-MATRIX.md)
- [06-PHASE-6-PERFORMANCE-REVIEW](06-PHASE-6-PERFORMANCE-REVIEW.md)
- [07-PHASE-6-ALGORITHM-CONCURRENCY-REVIEW](07-PHASE-6-ALGORITHM-CONCURRENCY-REVIEW.md)
- [08-PHASE-7-DEPLOYMENT-READINESS](08-PHASE-7-DEPLOYMENT-READINESS.md)
- [09-PHASE-7-CICD-REVIEW](09-PHASE-7-CICD-REVIEW.md)
- [10-PHASE-7-OBSERVABILITY-RECOVERY](10-PHASE-7-OBSERVABILITY-RECOVERY.md)
- [11-CROSS-PHASE-CONSISTENCY](11-CROSS-PHASE-CONSISTENCY.md)
- [12-MISSING-DOCUMENTATION](12-MISSING-DOCUMENTATION.md)
- [13-TECHNICAL-RISK-REGISTER](13-TECHNICAL-RISK-REGISTER.md)
- [14-REMEDIATION-ROADMAP](14-REMEDIATION-ROADMAP.md)
- [15-FINAL-READINESS-VERDICT](15-FINAL-READINESS-VERDICT.md)
## Đầu vào kế thừa

| Required input | Source file | Phase | Status | Impact | Blocker |
|---|---|---|---|---|---|
| Audit cũ | _audit/2026-12-21, FINAL-READINESS-REPORT | 1 → 5–7 | DOCUMENTED | mốc rủi ro lịch sử | không thay trạng thái hiện tại |
| Sửa tài liệu | REMEDIATION-TRACKER, OPEN-DECISIONS, RTM §4 | 2 → 5–6 | PARTIAL | truy nguyên 466 FR | kiểm lại phần còn Proposed |
| Architecture và boundary | 08-system-design/domain-model §§1–2, ADR-015/016 | 3 → 5 | DOCUMENTED | 12 context, 20 module | phần quyền ADR-020 |
| DB và transaction | 09-database/transaction-strategy, ADR-012/017 | 3 → 5–6 | PARTIAL | lock, clock, attempt | PoC-01, C19 |
| API, UI, security | 10-api/openapi.json, 12-ui-ux, 15-security | 3 → 5–7 | PARTIAL | 15 route Identity, chưa toàn VS | scope, WS, QR |
| Thuật toán và tải | 11-algorithms/benchmark-strategy, NFR | 3 → 6 | CONFLICTING | gap và tranh chấp | 006–008 |
| Vận hành | TECHNICAL-READINESS-REPORT, ADR-022, 16-devops | 3 → 7 | PARTIAL | một host | 001–002 |
| Backlog, priority và thứ tự | IMPLEMENTATION-PLANNING-REPORT, 17-planning/product-backlog §6, milestones MS-VS | 4 → 5 | DOCUMENTED | lát cắt thay thứ tự cũ | gate S2 |
| Sprint, AC, DoR và DoD | sprint-planning §3, definition-of-done §§2–6, 06-modules | 4 → 5–7 | PARTIAL | 27 cạnh cùng sprint | 003–005 |

## Điểm tài liệu tạm thời

Chấm chuyên gia theo mức dùng được của từng nhóm. Đủ bằng chứng, nhất quán và có thể thực hiện được hưởng toàn điểm. Trừ theo mức phải tự quyết, chủ yếu khi thiếu oracle hoặc có hai chỉ dẫn khác nhau. Không trừ vì chưa code. Mỗi phase tổng trọng số 100, không loại hạng mục. Phase 5 đạt 71, Phase 6 đạt 76, Phase 7 đạt 68. Cả ba NEEDS IMPROVEMENT. 71 × 40% + 76 × 35% + 68 × 25% = 72.

| Phase | Category | Max | Current | Evidence | Reason và missing | Improvement |
|---|---|---|---|---|---|---|
| 5 | Workflow | 10 | 7 | AGENTS §§2–7 | có luồng chuẩn, thiếu hotfix | thêm regression và bằng chứng |
| 5 | Environment | 8 | 6 | V-TICKET/README §8 | có Compose, shell khác nhau | ghi PowerShell, npm ci và drift |
| 5 | Module implementation | 18 | 14 | 06-modules, báo cáo 03 | đủ cấu trúc, ADR còn mở | khóa scope theo VS |
| 5 | Task breakdown | 12 | 8 | product-backlog §6 | 70 task, thiếu bước tái hiện | ghi file và lệnh theo task |
| 5 | TDD | 15 | 8 | 088a và báo cáo 02 | có ca trước, thiếu chuẩn RED | lưu lỗi đúng lý do |
| 5 | Acceptance criteria | 10 | 8 | AC-BKG-003,018 | GWT và TC, 503 chưa rõ | chốt oracle |
| 5 | Coding standards | 8 | 7 | 13-engineering/code-quality | có checklist, chưa rõ rule nào tự động | tách lint và review |
| 5 | Git & review | 6 | 3 | DoD F10, ci.yml | có review, thiếu nhánh khẩn | ghi PR, SHA, xử lý feedback |
| 5 | Database | 6 | 5 | deployment §4 | migration rõ, drift prototype | thêm preflight |
| 5 | Ready & Done | 7 | 5 | DoD §2–6 | đủ loại, vướng 27 cạnh | chốt lúc kéo việc |
| 6 | Strategy | 8 | 7 | test-strategy §§1–7 | đủ lớp, owner theo run chưa rõ | giao QA ký kết quả |
| 6 | Coverage design | 8 | 7 | 14-testing, báo cáo 05 | nhiều TC, tầng không đều | chuẩn hóa cột tầng |
| 6 | Traceability | 8 | 7 | RTM §4 | đủ FR, dừng trước defect | manifest từng SHA |
| 6 | Business flow | 10 | 8 | J01–14 | có hành trình, thiếu xác nhận đầy đủ 23 luồng | nối retest theo rủi ro |
| 6 | Concurrency | 14 | 9 | C01–21 và SQL §3 | phủ race, oracle sai | sửa 006/007 |
| 6 | Algorithm | 12 | 9 | benchmark-strategy §8 | có baseline, gap sai chiều | sửa 008 |
| 6 | Performance | 12 | 9 | L0–6 | có bậc tải, chưa đủ đồng bộ giờ | sửa 014 |
| 6 | Frontend | 5 | 3 | P7 J03 | có FPS, clock DB và thiết bị chưa khóa | fixture và profile |
| 6 | Security | 7 | 6 | TC-GEN-015/016 | có deny, log failure còn rủi ro | test log đã lọc |
| 6 | Failure & recovery | 7 | 5 | failure-simulation F01–03 | có fault, thiếu bằng chứng hội tụ theo ca | ghi hậu kiểm sau replay |
| 6 | Test data | 4 | 3 | test-strategy §5 | cô lập, thiếu manifest từng run | gắn seed và cleanup |
| 6 | Quality gates | 5 | 3 | test-strategy §6–7 | có exit, thiếu đường retest | gắn defect và approver |
| 7 | Architecture | 8 | 7 | ADR-022 | một host, đích chưa chọn | chốt host và ingress |
| 7 | Environment | 7 | 5 | environments §3 | profile rõ, biến lệch | sửa 009 |
| 7 | Containerization | 7 | 6 | docker §§1–4 | có stage, thiếu cấu hình host đích | xác nhận volume và limit |
| 7 | CI/CD | 12 | 7 | ci-cd §§1–5 | job rõ, hiện trạng cũ | sửa 010, chỉ rõ gate |
| 7 | Release | 7 | 5 | deployment §§2–3 | có duyệt, thiếu bằng chứng cặp digest | manifest và rollback |
| 7 | Database deployment | 10 | 8 | deployment §4 | expand rõ, drift chưa xử lý | test nâng cấp và lỗi giữa file |
| 7 | Security | 8 | 5 | deployment §6.5 | có chính sách, log và khóa lệch | sửa 002/009 |
| 7 | Observability | 10 | 7 | monitoring §§3–9 | có alerts, sai probe | sửa 011 |
| 7 | SLI & SLO | 5 | 3 | NFR-001, monitoring §6 | có đích, thiếu cửa sổ dịch vụ | định nghĩa mẫu số |
| 7 | Backup | 12 | 7 | backup-recovery §§2–7 | có drill, PITR và thứ tự sai | sửa 001/012 |
| 7 | Incident | 8 | 4 | monitoring §8 | có mã RB, thiếu thao tác | drill theo owner |
| 7 | Checklist | 6 | 4 | DoD §6 | có gate, thiếu hồ sơ duy nhất | bảng ký theo SHA |


## Execution Evidence độc lập

Thang thứ bậc cho mốc đã có bằng chứng cao nhất trong phạm vi ghi rõ. 0 không rõ, 1 planned, 2 source/config, 3 có lần chạy ghi nhận, 4 verified đúng phiên bản và đủ gate. Không cộng vào điểm tài liệu.

| Phase | Planned | Implemented | Tested | Verified | Unknown | Mức |
|---|---|---|---|---|---|---|
| 5 | MS-VS | Identity, migration, health, transaction | Worklog 21/12 local | đối chiếu 15 route Identity | CI Sprint 1 | 3/4 nền tảng |
| 6 | 1.879 TC | 11 file Jest, 5 mã trực tiếp | Worklog 52/52 local, bảng OPS 5 đạt và 1 một phần | chỉ liên kết tĩnh | run toàn bộ, k6, E2E | 3/4 cục bộ |
| 7 | staging và demo | Compose và ci.yml | smoke cũ, publish lỗi | chưa có release xác nhận | deploy, rollback, restore | 2/4 cấu hình bản hiện tại |

## Phạm vi và phương pháp

604/604 file trong docs trước audit được đọc bằng quét nội dung, gồm 601 Markdown, JSON, HTML và content.json trong XMind. 578 file nguồn và 26 lịch sử. Không có file không đọc được. Đọc sâu theo rủi ro và kiểm tra cấu trúc tự động, không xác nhận thủ công từng dòng. Ngoài mẫu số có AGENTS, README gốc và V-TICKET, PROGRESS, Worklog, source và test liên quan, Docker, workflow và scripts/docs/check.mjs. Không truy cập secret. Các ảnh chụp lịch sử có thể lỗi thời, ví dụ trạng thái ADR-022 trước duyệt. Không phát hiện trùng nội dung nguyên văn sau giải mã, không loại trừ trùng ý. 5 file có TODO/TBD/FIXME.

Phân nhóm rộng theo dấu hiệu trong nội dung gồm thiết kế, API, role, FEAT cho 5 (mặc định nền), test, AC, NFR, benchmark cho 6, deploy, vận hành, sự cố, release cho 7. Trong 578 file nguồn có 573 liên quan 5, 444 liên quan 6, 486 liên quan 7, 548 dùng chung ít nhất hai nhóm. Mã module ở bảng là thư mục hoặc danh sách rút gọn. DOCUMENTED chỉ xác nhận có tài liệu. Issues ở đây là cờ quét, xem 13 cho kết luận.

Baseline node scripts/docs/check.mjs trả 601 Markdown, 0 lỗi, 466 FEAT/FR/RTM, 1.879 TC, 846 BR module, 15 INV, 17 BR-GEN, 50 NFR, 37 SEC, 15 Express/OpenAPI. Kiểm tra đường dẫn bỏ qua snapshot ngày theo script. Quét neo Markdown cục bộ độc lập trên 3.149 tham chiếu có đích Markdown, không còn sai khác khi loại neo dòng #L và nhận id HTML. URL ngoài, neo dòng, hành vi renderer NOT VERIFIED.

| File | Purpose | Phase | Related module | Status | Issues |
|---|---|---|---|---|---|
| 01-overview/glossary.md | Glossary — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-06, MOD-07, MOD-09, MOD-10 | DOCUMENTED | — |
| 01-overview/objectives.md | Objectives — V-TICKET 2.0 | 567 | MOD-02, MOD-07 | DOCUMENTED | — |
| 01-overview/problem-statement.md | Problem Statement — V-TICKET 2.0 | 567 | MOD-01, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08, MOD-12, MOD-13 | DOCUMENTED | — |
| 01-overview/product-vision.md | Product Vision — V-TICKET 2.0 | 567 | MOD-01, MOD-03, MOD-05, MOD-06, MOD-07, MOD-10, MOD-11, MOD-12 | DOCUMENTED | — |
| 01-overview/project-overview.md | Project Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 01-overview/project-scope.md | Project Scope — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 02-product-research/business-model.md | Business Model — V-TICKET 2.0 | 567 | MOD-08, MOD-10 | DOCUMENTED | — |
| 02-product-research/competitor-analysis.md | Competitor Analysis — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 02-product-research/feature-comparison.md | Feature Comparison — V-TICKET 2.0 | 57 | chung | DOCUMENTED | — |
| 02-product-research/market-research.md | Market Research — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 02-product-research/product-differentiation.md | Product Differentiation — V-TICKET 2.0 | 567 | MOD-01, MOD-13, MOD-15, MOD-19 | DOCUMENTED | — |
| 02-product-research/swot-analysis.md | SWOT Analysis — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 03-business-analysis/business-invariants.md | Business Invariants — V-TICKET 2.0 | 567 | MOD-12, MOD-20 | DOCUMENTED | — |
| 03-business-analysis/business-processes.md | Business Processes — V-TICKET 2.0 | 567 | MOD-01, MOD-10, MOD-12, MOD-14, MOD-15, MOD-19, MOD-20 | DOCUMENTED | — |
| 03-business-analysis/business-requirements.md | Business Requirements — V-TICKET 2.0 | 567 | MOD-12, MOD-15 | DOCUMENTED | — |
| 03-business-analysis/business-rules.md | Business Rules — V-TICKET 2.0 (tổng hợp) | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 03-business-analysis/stakeholders.md | Stakeholders — V-TICKET 2.0 | 567 | MOD-14 | DOCUMENTED | — |
| 03-business-analysis/user-journeys.md | User Journeys — V-TICKET 2.0 | 567 | MOD-11, MOD-12, MOD-14, MOD-15, MOD-18, MOD-19 | DOCUMENTED | — |
| 03-business-analysis/user-personas.md | User Personas — V-TICKET 2.0 | 57 | MOD-01 | DOCUMENTED | — |
| 04-requirements/acceptance-criteria.md | Acceptance Criteria — Chỉ mục — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/BRD.md | Business Requirements Document (BRD) — V-TICKET 2.0 | 567 | MOD-01, MOD-09, MOD-11, MOD-12, MOD-14, MOD-15, MOD-19, MOD-20 | DOCUMENTED | — |
| 04-requirements/functional-requirements.md | Functional Requirements — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/non-functional-requirements.md | Non-functional Requirements — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-07, MOD-13, MOD-14, MOD-19, MOD-20 | DOCUMENTED | — |
| 04-requirements/PRD.md | Product Requirements Document (PRD) — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/product-specification-v2.md | Đặc tả sản phẩm V-TICKET 2.0 — phiên bản 2 (nguồn yêu cầu gốc) | 567 | chung | DOCUMENTED | — |
| 04-requirements/requirements-traceability.md | Requirements Traceability Matrix (RTM) — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/spec-v2-mapping.md | Ánh xạ đặc tả v2 vào bộ tài liệu | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/SRS.md | Software Requirements Specification (SRS) — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/use-case-catalog.md | Use Case Catalog — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 04-requirements/user-story-catalog.md | User Story Catalog — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/access-control.md | Access Control — Cơ chế thực thi phân quyền | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/accountant.md | ROLE-06 ACCOUNTANT — Kế toán | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10 | DOCUMENTED | — |
| 05-roles-permissions/admin.md | ROLE-09 ADMIN — Quản trị viên | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/analyst.md | ROLE-08 ANALYST — Chuyên viên phân tích | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/customer.md | ROLE-02 CUSTOMER — Khách hàng | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/data-ownership.md | Data Ownership — Sở hữu dữ liệu theo bảng | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/guest.md | ROLE-01 GUEST — Khách vãng lai | 5 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-10 | DOCUMENTED | — |
| 05-roles-permissions/operator.md | ROLE-07 OPERATOR — Vận hành viên | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/organization-access.md | Organization Access — Mô hình truy cập đa tổ chức | 56 | MOD-01, MOD-03, MOD-05, MOD-08, MOD-09 | DOCUMENTED | — |
| 05-roles-permissions/organizer.md | ROLE-03 ORGANIZER — Ban tổ chức | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/permission-matrix.md | Permission Matrix — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/README.md | 05 — Roles & Permissions | 567 | MOD-01, MOD-02, MOD-03, MOD-07, MOD-08, MOD-09, MOD-11, MOD-15 | DOCUMENTED | — |
| 05-roles-permissions/role-overview.md | Role Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10 | DOCUMENTED | — |
| 05-roles-permissions/staff.md | ROLE-05 STAFF — Nhân viên soát vé | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-07, MOD-09, MOD-10, MOD-11 | DOCUMENTED | — |
| 05-roles-permissions/super-admin.md | ROLE-10 SUPER_ADMIN — Quản trị cấp cao | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 05-roles-permissions/venue-manager.md | ROLE-04 VENUE_MANAGER — Quản lý địa điểm | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-06, MOD-07, MOD-09, MOD-10 | DOCUMENTED | — |
| 06-modules/01-account-identity/acceptance-criteria.md | Acceptance Criteria — MOD-01 ACC | 56 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/api-specification.md | API Specification — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/business-rules.md | Business Rules — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/data-model.md | Data Model — MOD-01 ACC | 57 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/dependencies.md | Dependencies — MOD-01 ACC | 57 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/edge-cases.md | Edge Cases — MOD-01 ACC | 56 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/features.md | Features — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/README.md | MOD-01 — Account & Identity Management (ACC) | 56 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/roles-permissions.md | Roles & Permissions — MOD-01 ACC | 57 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/state-machine.md | State Machines — MOD-01 ACC | 5 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/technical-design.md | Technical Design — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/test-cases.md | Test Cases — MOD-01 ACC | 56 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/ui-ux.md | UI/UX Specification — MOD-01 ACC | 57 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/use-cases.md | Use Cases — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/user-stories.md | User Stories — MOD-01 ACC | 567 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/validations.md | Validations — MOD-01 ACC | 57 | 01-account-identity | DOCUMENTED | — |
| 06-modules/01-account-identity/workflows.md | Workflows — MOD-01 ACC | 56 | 01-account-identity | DOCUMENTED | — |
| 06-modules/02-event-management/acceptance-criteria.md | Acceptance Criteria — MOD-02 EVT | 56 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/api-specification.md | API Specification — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/business-rules.md | Business Rules — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/data-model.md | Data Model — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/dependencies.md | Dependencies — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/edge-cases.md | Edge Cases — MOD-02 EVT | 67 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/features.md | Features — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/README.md | MOD-02 — Event Management (EVT) | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/roles-permissions.md | Roles & Permissions — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/state-machine.md | State Machines — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/technical-design.md | Technical Design — MOD-02 EVT | 56 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/test-cases.md | Test Cases — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/ui-ux.md | UI/UX Specification — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/use-cases.md | Use Cases — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/user-stories.md | User Stories — MOD-02 EVT | 567 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/validations.md | Validations — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/02-event-management/workflows.md | Workflows — MOD-02 EVT | 57 | 02-event-management | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/acceptance-criteria.md | Acceptance Criteria — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/algorithms.md | Algorithms — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/api-specification.md | API Specification — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/benchmark-plan.md | Benchmark Plan — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/business-rules.md | Business Rules — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/complexity-analysis.md | Complexity Analysis — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/data-model.md | Data Model — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/dependencies.md | Dependencies — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/edge-cases.md | Edge Cases — MOD-03 Seat Map Engine (MAP) | 56 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/features.md | Danh sách chức năng — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/README.md | README — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/roles-permissions.md | Vai trò & quyền hạn — MOD-03 Seat Map Engine (MAP) | 57 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/state-machine.md | State Machine — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/technical-design.md | Technical Design — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/test-cases.md | Test Cases — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/ui-ux.md | UI/UX Specification — MOD-03 Seat Map Engine (MAP) | 57 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/use-cases.md | Use Cases — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/user-stories.md | User Stories — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/validations.md | Validations — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/03-seat-map-engine/workflows.md | Workflows — MOD-03 Seat Map Engine (MAP) | 567 | 03-seat-map-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/acceptance-criteria.md | Acceptance Criteria — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/api-specification.md | API Specification — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/business-rules.md | Business Rules — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/data-model.md | Data Model — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/dependencies.md | Dependencies — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/edge-cases.md | Edge Cases — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/features.md | Features — MOD-04 Real-time Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/README.md | MOD-04 — Real-time Booking Engine (BKG) | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/roles-permissions.md | Roles & Permissions — MOD-04 Booking Engine | 57 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/state-machine.md | State Machines — MOD-04 Booking Engine | 57 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/technical-design.md | Technical Design — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/test-cases.md | Test Cases — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/ui-ux.md | UI/UX Specification — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/use-cases.md | Use Cases — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/user-stories.md | User Stories — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/validations.md | Validations — MOD-04 Booking Engine | 57 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/04-booking-engine/workflows.md | Workflows — MOD-04 Booking Engine | 567 | 04-booking-engine | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/acceptance-criteria.md | Acceptance Criteria — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/algorithms.md | Thuật toán — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/api-specification.md | Đặc tả API — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/benchmark-plan.md | Kế hoạch benchmark — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/business-rules.md | Quy tắc nghiệp vụ — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/complexity-analysis.md | Phân tích độ phức tạp — MOD-05 Virtual Waiting Room (WRM) | 56 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/data-model.md | Mô hình dữ liệu — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/dependencies.md | Dependencies — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/edge-cases.md | Edge Cases — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/features.md | Danh sách chức năng — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/README.md | README — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/roles-permissions.md | Vai trò và quyền hạn — MOD-05 Virtual Waiting Room (WRM) | 57 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/state-machine.md | State Machine — MOD-05 Virtual Waiting Room (WRM) | 5 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/technical-design.md | Thiết kế kỹ thuật — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/test-cases.md | Test Cases — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/ui-ux.md | Đặc tả UI/UX — MOD-05 Virtual Waiting Room (WRM) | 57 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/use-cases.md | Use Cases — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/user-stories.md | User Stories — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/validations.md | Validations — MOD-05 Virtual Waiting Room (WRM) | 57 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/05-virtual-waiting-room/workflows.md | Workflows — MOD-05 Virtual Waiting Room (WRM) | 567 | 05-virtual-waiting-room | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/acceptance-criteria.md | Acceptance Criteria — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/algorithms.md | Algorithms — MOD-06 SSA | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/api-specification.md | API Specification — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/benchmark-plan.md | Benchmark Plan — MOD-06 SSA (PoC-04 ghế liền nhau) | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/business-rules.md | Business Rules — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/complexity-analysis.md | Complexity Analysis — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/data-model.md | Data Model — MOD-06 SSA | 57 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/dependencies.md | Dependencies — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/edge-cases.md | Edge Cases — MOD-06 SSA | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/features.md | Features — MOD-06 Smart Seat Allocation (SSA) | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/README.md | MOD-06 — Smart Seat Allocation (SSA) | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/roles-permissions.md | Roles & Permissions — MOD-06 SSA | 57 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/state-machine.md | State Machine — MOD-06 SSA | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/technical-design.md | Technical Design — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/test-cases.md | Test Cases — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/ui-ux.md | UI/UX — MOD-06 SSA | 567 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/use-cases.md | Use Cases — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/user-stories.md | User Stories — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/validations.md | Validations — MOD-06 SSA | 56 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/06-smart-seat-allocation/workflows.md | Workflows — MOD-06 SSA | 57 | 06-smart-seat-allocation | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/acceptance-criteria.md | Acceptance Criteria — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/algorithms.md | Algorithms — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/api-specification.md | API Specification — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/benchmark-plan.md | Benchmark Plan — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/business-rules.md | Business Rules — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/complexity-analysis.md | Complexity Analysis — MOD-07 Dynamic Pricing Engine (PRC) | 6 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/data-model.md | Data Model — MOD-07 Dynamic Pricing Engine (PRC) | 57 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/dependencies.md | Dependencies — MOD-07 Dynamic Pricing Engine (PRC) | 57 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/edge-cases.md | Edge Cases — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/features.md | Features — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/README.md | MOD-07 — Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/roles-permissions.md | Roles & Permissions — MOD-07 Dynamic Pricing Engine (PRC) | 57 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/state-machine.md | State Machines — MOD-07 Dynamic Pricing Engine (PRC) | 57 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/technical-design.md | Technical Design — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/test-cases.md | Test Cases — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/ui-ux.md | UI/UX — MOD-07 Dynamic Pricing Engine (PRC) | 5 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/use-cases.md | Use Cases — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/user-stories.md | User Stories — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/validations.md | Validations — MOD-07 Dynamic Pricing Engine (PRC) | 57 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/07-dynamic-pricing/workflows.md | Workflows — MOD-07 Dynamic Pricing Engine (PRC) | 567 | 07-dynamic-pricing | DOCUMENTED | — |
| 06-modules/08-wallet-payment/acceptance-criteria.md | Acceptance Criteria — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/api-specification.md | API Specification — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/business-rules.md | Business Rules — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/data-model.md | Data Model — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/dependencies.md | Dependencies — MOD-08 Wallet & Payment (PAY) | 57 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/edge-cases.md | Edge Cases — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/features.md | Features — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/README.md | MOD-08 — Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/roles-permissions.md | Roles & Permissions — MOD-08 Wallet & Payment (PAY) | 5 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/state-machine.md | State Machines — MOD-08 Wallet & Payment (PAY) | 57 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/technical-design.md | Technical Design — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/test-cases.md | Test Cases — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/ui-ux.md | UI/UX — MOD-08 Wallet & Payment (PAY) | 5 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/use-cases.md | Use Cases — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/user-stories.md | User Stories — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/validations.md | Validations — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/08-wallet-payment/workflows.md | Workflows — MOD-08 Wallet & Payment (PAY) | 567 | 08-wallet-payment | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/acceptance-criteria.md | Acceptance Criteria — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/api-specification.md | API Specification — MOD-09 Ticket Issuance & Check-in (TKT) | 5 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/business-rules.md | Business Rules — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/data-model.md | Data Model — MOD-09 Ticket Issuance & Check-in (TKT) | 57 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/dependencies.md | Dependencies — MOD-09 Ticket Issuance & Check-in (TKT) | 57 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/edge-cases.md | Edge Cases — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/features.md | Features — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/README.md | MOD-09 — Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/roles-permissions.md | Roles & Permissions — MOD-09 Ticket Issuance & Check-in (TKT) | 5 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/state-machine.md | State Machines — MOD-09 Ticket Issuance & Check-in (TKT) | 5 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/technical-design.md | Technical Design — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/test-cases.md | Test Cases — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/ui-ux.md | UI/UX — MOD-09 Ticket Issuance & Check-in (TKT) | 57 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/use-cases.md | Use Cases — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/user-stories.md | User Stories — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/validations.md | Validations — MOD-09 Ticket Issuance & Check-in (TKT) | 5 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/09-ticket-checkin/workflows.md | Workflows — MOD-09 Ticket Issuance & Check-in (TKT) | 567 | 09-ticket-checkin | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/acceptance-criteria.md | Acceptance Criteria — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/api-specification.md | API Specification — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/business-rules.md | Business Rules — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/data-model.md | Data Model — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/dependencies.md | Dependencies — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/edge-cases.md | Edge Cases — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/features.md | Features — MOD-10 Ticket Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/README.md | MOD-10 — Ticket Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/roles-permissions.md | Roles & Permissions — MOD-10 Resale Marketplace (RSL) | 5 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/state-machine.md | State Machines — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/technical-design.md | Technical Design — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/test-cases.md | Test Cases — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/ui-ux.md | UI/UX — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/use-cases.md | Use Cases — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/user-stories.md | User Stories — MOD-10 Resale Marketplace (RSL) | 567 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/validations.md | Validations — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/10-resale-marketplace/workflows.md | Workflows — MOD-10 Resale Marketplace (RSL) | 57 | 10-resale-marketplace | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/acceptance-criteria.md | Acceptance Criteria — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/algorithms.md | Algorithms — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/api-specification.md | API Specification — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/benchmark-plan.md | Benchmark Plan — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/business-rules.md | Business Rules — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/complexity-analysis.md | Complexity Analysis — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/data-model.md | Data Model — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/dependencies.md | Dependencies — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/edge-cases.md | Edge Cases — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/features.md | Features — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/README.md | MOD-11 — AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/roles-permissions.md | Roles & Permissions — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/state-machine.md | State Machines — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/technical-design.md | Technical Design — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/test-cases.md | Test Cases — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/ui-ux.md | UI/UX — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/use-cases.md | Use Cases — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/user-stories.md | User Stories — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/validations.md | Validations — MOD-11 AI & Machine Learning (AIM) | 57 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/11-ai-machine-learning/workflows.md | Workflows — MOD-11 AI & Machine Learning (AIM) | 567 | 11-ai-machine-learning | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/acceptance-criteria.md | Acceptance Criteria — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/algorithms.md | Algorithms — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/api-specification.md | API Specification — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/benchmark-plan.md | Benchmark Plan — MOD-12 Adaptive Recovery Engine (RCV) / PoC-06 | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/business-rules.md | Business Rules — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/complexity-analysis.md | Complexity Analysis — MOD-12 Adaptive Recovery Engine (RCV) | 56 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/data-model.md | Data Model — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/dependencies.md | Dependencies — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/edge-cases.md | Edge Cases — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/features.md | Features — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/README.md | MOD-12 — Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/roles-permissions.md | Roles & Permissions — MOD-12 Adaptive Recovery Engine (RCV) | 57 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/state-machine.md | State Machines — MOD-12 Adaptive Recovery Engine (RCV) | 57 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/technical-design.md | Technical Design — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/test-cases.md | Test Cases — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/ui-ux.md | UI/UX — MOD-12 Adaptive Recovery Engine (RCV) | 57 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/use-cases.md | Use Cases — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/user-stories.md | User Stories — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/validations.md | Validations — MOD-12 Adaptive Recovery Engine (RCV) | 567 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/12-adaptive-recovery/workflows.md | Workflows — MOD-12 Adaptive Recovery Engine (RCV) | 57 | 12-adaptive-recovery | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/acceptance-criteria.md | Acceptance Criteria — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/api-specification.md | API Specification — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/business-rules.md | Business Rules — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/data-model.md | Data Model — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/dependencies.md | Dependencies — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/edge-cases.md | Edge Cases — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/features.md | Features — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/README.md | MOD-13 — Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/roles-permissions.md | Roles & Permissions — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/state-machine.md | State Machine — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/technical-design.md | Technical Design — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/test-cases.md | Test Cases — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/ui-ux.md | UI/UX — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/use-cases.md | Use Cases — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/user-stories.md | User Stories — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/validations.md | Validations — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/13-performance-laboratory/workflows.md | Workflows — MOD-13 Simulation & Performance Laboratory (LAB) | 567 | 13-performance-laboratory | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/acceptance-criteria.md | MOD-14 OPS — Acceptance Criteria | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/api-specification.md | MOD-14 OPS — API Specification | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/business-rules.md | MOD-14 OPS — Business Rules | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/data-model.md | MOD-14 OPS — Data Model | 57 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/dependencies.md | MOD-14 OPS — Dependencies | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/edge-cases.md | MOD-14 OPS — Edge Cases | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/features.md | MOD-14 OPS — Features | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/README.md | MOD-14 — Infrastructure & DevOps (Hạ tầng & Vận hành kỹ thuật) | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/roles-permissions.md | MOD-14 OPS — Roles & Permissions | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/state-machine.md | MOD-14 OPS — State Machines | 57 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/technical-design.md | MOD-14 OPS — Technical Design | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/test-cases.md | MOD-14 OPS — Test Cases | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/ui-ux.md | MOD-14 OPS — UI/UX | 57 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/use-cases.md | MOD-14 OPS — Use Cases | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/user-stories.md | MOD-14 OPS — User Stories | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/validations.md | MOD-14 OPS — Validations | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/14-infrastructure-devops/workflows.md | MOD-14 OPS — Workflows | 567 | 14-infrastructure-devops | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/acceptance-criteria.md | Acceptance Criteria — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/algorithms.md | Algorithms — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/api-specification.md | API Specification — MOD-15 GSO | 57 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/benchmark-plan.md | Benchmark Plan — MOD-15 GSO (PoC-05 Global Allocation) | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/business-rules.md | Business Rules — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/complexity-analysis.md | Complexity Analysis — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/data-model.md | Data Model — MOD-15 GSO | 57 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/dependencies.md | Dependencies — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/edge-cases.md | Edge Cases — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/features.md | Features — MOD-15 Global Seat Optimization (GSO) | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/README.md | MOD-15 — Global Seat Optimization (GSO) | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/roles-permissions.md | Roles & Permissions — MOD-15 GSO | 57 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/state-machine.md | State Machine — MOD-15 GSO | 57 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/technical-design.md | Technical Design — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/test-cases.md | Test Cases — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/ui-ux.md | UI/UX — MOD-15 GSO | 5 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/use-cases.md | Use Cases — MOD-15 GSO | 567 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/user-stories.md | User Stories — MOD-15 GSO | 56 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/validations.md | Validations — MOD-15 GSO | 5 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/15-global-seat-optimization/workflows.md | Workflows — MOD-15 GSO | 57 | 15-global-seat-optimization | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/acceptance-criteria.md | Acceptance Criteria — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/algorithms.md | Algorithms — MOD-16 Fair Access Engine (FAE) | 67 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/api-specification.md | API Specification — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/benchmark-plan.md | Benchmark Plan — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/business-rules.md | Business Rules — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/complexity-analysis.md | Complexity Analysis — MOD-16 Fair Access Engine (FAE) | 6 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/data-model.md | Data Model — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/dependencies.md | Dependencies — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/edge-cases.md | Edge Cases — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/features.md | Features — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/README.md | MOD-16 — Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/roles-permissions.md | Roles & Permissions — MOD-16 Fair Access Engine (FAE) | 5 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/state-machine.md | State Machines — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/technical-design.md | Technical Design — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/test-cases.md | Test Cases — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/ui-ux.md | UI/UX — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/use-cases.md | Use Cases — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/user-stories.md | User Stories — MOD-16 Fair Access Engine (FAE) | 567 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/validations.md | Validations — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/16-fair-access-engine/workflows.md | Workflows — MOD-16 Fair Access Engine (FAE) | 57 | 16-fair-access-engine | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/acceptance-criteria.md | Acceptance Criteria — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/algorithms.md | Algorithms — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/api-specification.md | API Specification — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/benchmark-plan.md | Benchmark Plan — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/business-rules.md | Business Rules — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/complexity-analysis.md | Complexity Analysis — MOD-17 FRG | 56 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/data-model.md | Data Model — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/dependencies.md | Dependencies — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/edge-cases.md | Edge Cases — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/features.md | Features — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/README.md | MOD-17 — Predictive Seat Fragmentation (FRG) | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/roles-permissions.md | Roles & Permissions — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/state-machine.md | State Machine — MOD-17 FRG | 5 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/technical-design.md | Technical Design — MOD-17 FRG | 56 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/test-cases.md | Test Cases — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/ui-ux.md | UI/UX — MOD-17 FRG | 57 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/use-cases.md | Use Cases — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/user-stories.md | User Stories — MOD-17 FRG | 567 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/validations.md | Validations — MOD-17 FRG | 5 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/17-predictive-seat-fragmentation/workflows.md | Workflows — MOD-17 FRG | 57 | 17-predictive-seat-fragmentation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/acceptance-criteria.md | Acceptance Criteria — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/algorithms.md | Algorithms — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/api-specification.md | API Specification — MOD-18 REC | 57 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/benchmark-plan.md | Benchmark Plan — MOD-18 REC | 567 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/business-rules.md | Business Rules — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/complexity-analysis.md | Complexity Analysis — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/data-model.md | Data Model — MOD-18 REC | 5 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/dependencies.md | Dependencies — MOD-18 REC | 567 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/edge-cases.md | Edge Cases — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/features.md | Features — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/README.md | MOD-18 — Explainable Seat Recommendation (REC) | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/roles-permissions.md | Roles & Permissions — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/state-machine.md | State Machine — MOD-18 REC | 5 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/technical-design.md | Technical Design — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/test-cases.md | Test Cases — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/ui-ux.md | UI/UX — MOD-18 REC | 5 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/use-cases.md | Use Cases — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/user-stories.md | User Stories — MOD-18 REC | 56 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/validations.md | Validations — MOD-18 REC | 5 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/18-explainable-recommendation/workflows.md | Workflows — MOD-18 REC | 57 | 18-explainable-recommendation | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/acceptance-criteria.md | Acceptance Criteria — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/algorithms.md | Algorithms — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/api-specification.md | API Specification — MOD-19 Event Digital Twin (TWN) | 57 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/benchmark-plan.md | Benchmark Plan — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/business-rules.md | Business Rules — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/complexity-analysis.md | Complexity Analysis — MOD-19 Event Digital Twin (TWN) | 67 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/data-model.md | Data Model — MOD-19 Event Digital Twin (TWN) | 57 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/dependencies.md | Dependencies — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/edge-cases.md | Edge Cases — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/features.md | Features — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/README.md | MOD-19 — Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/roles-permissions.md | Roles & Permissions — MOD-19 Event Digital Twin (TWN) | 57 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/state-machine.md | State Machine — MOD-19 Event Digital Twin (TWN) | 57 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/technical-design.md | Technical Design — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/test-cases.md | Test Cases — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/ui-ux.md | UI/UX — MOD-19 Event Digital Twin (TWN) | 57 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/use-cases.md | Use Cases — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/user-stories.md | User Stories — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/validations.md | Validations — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/19-event-digital-twin/workflows.md | Workflows — MOD-19 Event Digital Twin (TWN) | 567 | 19-event-digital-twin | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/acceptance-criteria.md | Acceptance Criteria — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/api-specification.md | API Specification — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/business-rules.md | Business Rules — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/data-model.md | Data Model — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/dependencies.md | Dependencies — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/edge-cases.md | Edge Cases — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/features.md | Features — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/README.md | MOD-20 — Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/roles-permissions.md | Roles & Permissions — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/state-machine.md | State Machines — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/technical-design.md | Technical Design — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/test-cases.md | Test Cases — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/ui-ux.md | UI/UX — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/use-cases.md | Use Cases — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/user-stories.md | User Stories — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/validations.md | Validations — MOD-20 Transaction Time Machine (TTM) | 57 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/20-transaction-time-machine/workflows.md | Workflows — MOD-20 Transaction Time Machine (TTM) | 567 | 20-transaction-time-machine | DOCUMENTED | — |
| 06-modules/module-dependencies.md | Module Dependencies — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 06-modules/module-overview.md | Module Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 06-modules/module-role-matrix.md | Module-Role Matrix — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 06-modules/README.md | 06 — Modules | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 07-workflows/overall-flows.md | Luồng hoạt động tổng thể | 567 | MOD-01, MOD-05, MOD-06, MOD-11, MOD-15, MOD-16, MOD-17, MOD-18 | DOCUMENTED | — |
| 07-workflows/README.md | 07 — Workflows (luồng nghiệp vụ liên module) | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 07-workflows/wf01-account-registration.md | WF-GEN-001 — Đăng ký và xác thực tài khoản (spec WF01) | 57 | MOD-01, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf02-organization-onboarding.md | WF-GEN-002 — Đăng ký và phê duyệt tổ chức (spec WF02) | 5 | MOD-01, MOD-02, MOD-09, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf03-event-creation-review.md | WF-GEN-003 — Tạo và kiểm duyệt sự kiện (spec WF03) | 5 | MOD-01, MOD-02, MOD-03, MOD-05, MOD-07, MOD-11, MOD-14, MOD-19 | DOCUMENTED | — |
| 07-workflows/wf04-venue-seat-map-design.md | WF-GEN-004 — Tạo địa điểm và thiết kế sơ đồ ghế (spec WF04) | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-06, MOD-07, MOD-09, MOD-12 | DOCUMENTED | — |
| 07-workflows/wf05-sales-configuration.md | WF-GEN-005 — Cấu hình và mở bán vé (spec WF05) | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-07, MOD-14, MOD-15 | DOCUMENTED | — |
| 07-workflows/wf06-event-discovery.md | WF-GEN-006 — Tìm kiếm và khám phá sự kiện (spec WF06) | 57 | MOD-01, MOD-02, MOD-07, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf07-waiting-room.md | WF-GEN-007 — Tham gia phòng chờ (spec WF07) | 57 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-11, MOD-14, MOD-15, MOD-16 | DOCUMENTED | — |
| 07-workflows/wf08-manual-seat-selection.md | WF-GEN-008 — Chọn ghế thủ công (spec WF08) | 57 | MOD-02, MOD-03, MOD-04, MOD-05, MOD-07, MOD-16, MOD-17, MOD-18 | DOCUMENTED | — |
| 07-workflows/wf09-seat-recommendation.md | WF-GEN-009 — Đề xuất ghế tự động (spec WF09) | 5 | MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-17, MOD-18 | DOCUMENTED | — |
| 07-workflows/wf10-global-seat-optimization.md | WF-GEN-010 — Tối ưu phân bổ ghế toàn cục (spec WF10) | 567 | MOD-02, MOD-04, MOD-05, MOD-06, MOD-08, MOD-13, MOD-14, MOD-15 | DOCUMENTED | — |
| 07-workflows/wf11-seat-hold-release.md | WF-GEN-011 — Giữ ghế và giải phóng ghế (đặc tả WF11) | 567 | MOD-04, MOD-05, MOD-07, MOD-11, MOD-12, MOD-14, MOD-15, MOD-19 | DOCUMENTED | — |
| 07-workflows/wf12-order-voucher.md | WF-GEN-012 — Tạo đơn hàng và áp dụng voucher (đặc tả WF12) | 57 | MOD-02, MOD-04, MOD-07, MOD-08, MOD-11, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf13-payment-ticket-issuance.md | WF-GEN-013 — Thanh toán và phát hành vé (đặc tả WF13) | 567 | MOD-02, MOD-04, MOD-05, MOD-07, MOD-08, MOD-09, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf14-late-payment-after-hold-expiry.md | WF-GEN-014 — Thanh toán thành công khi hết hạn giữ ghế (đặc tả WF14) | 57 | MOD-04, MOD-08, MOD-09, MOD-11, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf15-paid-without-ticket.md | WF-GEN-015 — Thanh toán thành công nhưng chưa có vé (đặc tả WF15) | 567 | MOD-01, MOD-04, MOD-08, MOD-09, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf16-order-cancellation-refund.md | WF-GEN-016 — Hủy đơn và hoàn vé (đặc tả WF16) | 567 | MOD-01, MOD-02, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf17-ticket-transfer.md | WF-GEN-017 — Chuyển nhượng vé (đặc tả WF17) | 57 | MOD-01, MOD-02, MOD-08, MOD-09, MOD-10, MOD-11, MOD-12, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf18-ticket-gift.md | WF-GEN-018 — Tặng vé (đặc tả WF18) | 57 | MOD-01, MOD-02, MOD-08, MOD-09, MOD-10, MOD-11, MOD-12, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf19-checkin.md | WF-GEN-019 — Check-in tại sự kiện (đặc tả WF19) | 57 | MOD-01, MOD-02, MOD-09, MOD-11, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf20-used-ticket-handling.md | WF-GEN-020 — Xử lý vé đã được sử dụng (đặc tả WF20) | 567 | MOD-01, MOD-08, MOD-09, MOD-10, MOD-11, MOD-14, MOD-16, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf21-seat-map-change-after-sale.md | WF-GEN-021 — Thay đổi sơ đồ sau khi bán vé | 5 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-09, MOD-12, MOD-14, MOD-15 | DOCUMENTED | — |
| 07-workflows/wf22-bulk-reallocation.md | WF-GEN-022 — Tái phân bổ ghế hàng loạt | 567 | MOD-01, MOD-02, MOD-04, MOD-08, MOD-09, MOD-12, MOD-14, MOD-15 | DOCUMENTED | — |
| 07-workflows/wf23-event-postpone-cancel.md | WF-GEN-023 — Hoãn hoặc hủy sự kiện | 57 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-07, MOD-08, MOD-09, MOD-10 | DOCUMENTED | — |
| 07-workflows/wf24-bulk-refund.md | WF-GEN-024 — Hoàn tiền hàng loạt | 567 | MOD-01, MOD-02, MOD-04, MOD-08, MOD-09, MOD-12, MOD-13, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf25-reconciliation-settlement.md | WF-GEN-025 — Đối soát và thanh quyết toán | 57 | MOD-01, MOD-02, MOD-04, MOD-08, MOD-09, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 07-workflows/wf26-anomaly-detection.md | WF-GEN-026 — Phát hiện hành vi bất thường | 57 | MOD-01, MOD-04, MOD-05, MOD-08, MOD-09, MOD-10, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf27-sales-strategy-simulation.md | WF-GEN-027 — Mô phỏng chiến lược bán vé | 57 | MOD-01, MOD-02, MOD-03, MOD-05, MOD-06, MOD-07, MOD-11, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf28-load-test-failure-recovery.md | WF-GEN-028 — Kiểm thử tải và phục hồi sự cố | 567 | MOD-01, MOD-04, MOD-05, MOD-08, MOD-09, MOD-13, MOD-14 | DOCUMENTED | — |
| 07-workflows/wf29-transaction-trace-complaint.md | WF-GEN-029 — Truy vết giao dịch và xử lý khiếu nại | 567 | MOD-01, MOD-04, MOD-08, MOD-09, MOD-10, MOD-12, MOD-14, MOD-16 | DOCUMENTED | — |
| 07-workflows/wf30-post-event-analysis.md | WF-GEN-030 — Tổng kết và phân tích sau sự kiện | 57 | MOD-01, MOD-02, MOD-05, MOD-07, MOD-08, MOD-09, MOD-11, MOD-12 | DOCUMENTED | — |
| 08-system-design/architecture-overview.md | Architecture Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09 | DOCUMENTED | — |
| 08-system-design/bounded-context.md | Bounded Context & Context Map — V-TICKET 2.0 | 5 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 08-system-design/caching-strategy.md | Caching Strategy — V-TICKET 2.0 | 567 | MOD-05 | DOCUMENTED | — |
| 08-system-design/component-diagram.md | Component Diagram (C4 Level 2/3) — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 08-system-design/concurrency-strategy.md | Concurrency Strategy — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09 | DOCUMENTED | — |
| 08-system-design/consistency-strategy.md | Consistency Strategy — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10, MOD-13 | DOCUMENTED | — |
| 08-system-design/data-flow.md | Data Flow — V-TICKET 2.0 | 567 | MOD-01, MOD-04, MOD-09, MOD-13, MOD-14, MOD-19, MOD-20 | DOCUMENTED | — |
| 08-system-design/domain-model.md | Domain Model — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 08-system-design/event-driven-design.md | Event-Driven Design — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-14, MOD-20 | DOCUMENTED | — |
| 08-system-design/failure-handling.md | Failure Handling — V-TICKET 2.0 | 567 | MOD-08, MOD-09, MOD-12, MOD-13, MOD-14, MOD-19, MOD-20 | DOCUMENTED | — |
| 08-system-design/scalability.md | Scalability — V-TICKET 2.0 | 567 | MOD-05, MOD-06, MOD-12, MOD-13, MOD-14, MOD-15, MOD-18 | DOCUMENTED | — |
| 08-system-design/system-context.md | System Context (C4 Level 1) — V-TICKET 2.0 | 567 | MOD-01, MOD-04, MOD-05, MOD-08, MOD-09, MOD-10, MOD-11, MOD-12 | DOCUMENTED | — |
| 09-database/conceptual-model.md | Conceptual Model — V-TICKET 2.0 | 56 | MOD-01, MOD-04, MOD-07, MOD-09, MOD-14, MOD-16, MOD-20 | DOCUMENTED | — |
| 09-database/constraints.md | Constraints — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-07, MOD-08, MOD-09 | DOCUMENTED | — |
| 09-database/data-dictionary.md | Data Dictionary — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/data-lifecycle.md | Data Lifecycle — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/database-overview.md | Database Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/ERD.md | ERD — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/indexing-strategy.md | Indexing Strategy — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/logical-model.md | Logical Model — V-TICKET 2.0 | 567 | MOD-02, MOD-04, MOD-08, MOD-12, MOD-14 | DOCUMENTED | — |
| 09-database/relationships.md | Relationships — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 09-database/transaction-strategy.md | Transaction Strategy — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10, MOD-12 | DOCUMENTED | — |
| 10-api/api-conventions.md | API Conventions — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 10-api/api-overview.md | API Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 10-api/authentication.md | Authentication — V-TICKET 2.0 API | 567 | MOD-01, MOD-04, MOD-06, MOD-12, MOD-14, MOD-15, MOD-18 | DOCUMENTED | — |
| 10-api/authorization.md | Authorization — V-TICKET 2.0 API | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10 | DOCUMENTED | — |
| 10-api/domain-events.md | Domain Events — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 10-api/error-codes.md | Error Codes — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 10-api/integration-events.md | Integration Events — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-08, MOD-09 | DOCUMENTED | — |
| 10-api/openapi.json | openapi | 5 | chung | DOCUMENTED | — |
| 10-api/websocket-events.md | WebSocket Events — V-TICKET 2.0 | 56 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 11-algorithms/algorithm-overview.md | Algorithm Overview — V-TICKET 2.0 | 567 | MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09, MOD-11 | DOCUMENTED | — |
| 11-algorithms/benchmark-strategy.md | Benchmark Strategy — Phương pháp đo tái lập được | 567 | MOD-05, MOD-08, MOD-12, MOD-13, MOD-14, MOD-15, MOD-20 | DOCUMENTED | — |
| 11-algorithms/dynamic-pricing.md | Dynamic Pricing — Định giá động và tìm tổ hợp ưu đãi | 567 | MOD-01, MOD-02, MOD-07, MOD-08, MOD-11, MOD-19 | DOCUMENTED | — |
| 11-algorithms/fairness.md | Fairness — Chính sách phân phối công bằng và ngẫu nhiên kiểm chứng được | 567 | MOD-05, MOD-11, MOD-16, MOD-19 | DOCUMENTED | — |
| 11-algorithms/global-optimization.md | Global Optimization — Phân bổ nhiều nhóm cùng lúc | 567 | MOD-01, MOD-12, MOD-15, MOD-16, MOD-17, MOD-19 | DOCUMENTED | — |
| 11-algorithms/queue-management.md | Queue Management — Điều tiết cho vào bán và ước lượng thời gian chờ | 567 | MOD-04, MOD-05, MOD-16, MOD-19 | DOCUMENTED | — |
| 11-algorithms/seat-fragmentation.md | Seat Fragmentation — Đo và dự báo phân mảnh ghế | 56 | MOD-06, MOD-11, MOD-12, MOD-15, MOD-17 | DOCUMENTED | — |
| 11-algorithms/seat-generation.md | Seat Generation — Sinh ghế và đánh số | 56 | MOD-03, MOD-04 | DOCUMENTED | — |
| 11-algorithms/seat-reallocation.md | Seat Reallocation — Tái phân bổ ghế khi xảy ra sự cố | 567 | MOD-09, MOD-10, MOD-12, MOD-15, MOD-19 | DOCUMENTED | — |
| 11-algorithms/seat-selection.md | Seat Selection — Tìm k ghế liền nhau tốt nhất cho một nhóm | 567 | MOD-03, MOD-04, MOD-06, MOD-07, MOD-12, MOD-15, MOD-17, MOD-18 | DOCUMENTED | — |
| 11-algorithms/simulation.md | Simulation — Discrete-event simulation tất định | 567 | MOD-01, MOD-06, MOD-12, MOD-13, MOD-15, MOD-16, MOD-19 | DOCUMENTED | — |
| 11-algorithms/spatial-indexing.md | Spatial Indexing — Hit-testing và viewport culling cho 50.000 ghế | 56 | MOD-03, MOD-19 | DOCUMENTED | — |
| 12-ui-ux/administration-portal.md | Admin Portal — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09 | DOCUMENTED | — |
| 12-ui-ux/customer-portal.md | Customer Portal — V-TICKET 2.0 | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 12-ui-ux/design-principles.md | Design Principles — V-TICKET 2.0 | 567 | MOD-01, MOD-03, MOD-04, MOD-06, MOD-11, MOD-12, MOD-13, MOD-14 | DOCUMENTED | — |
| 12-ui-ux/design-system.md | Design System — V-TICKET 2.0 (đề xuất) | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-06, MOD-08, MOD-09, MOD-11 | DOCUMENTED | — |
| 12-ui-ux/finance-portal.md | Finance Portal — V-TICKET 2.0 | 57 | MOD-01, MOD-02, MOD-07, MOD-08, MOD-09, MOD-10, MOD-11, MOD-12 | DOCUMENTED | — |
| 12-ui-ux/frontend-architecture.md | Frontend Architecture — V-TICKET 2.0 | 56 | MOD-01, MOD-03, MOD-04 | DOCUMENTED | — |
| 12-ui-ux/navigation.md | Navigation — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-05, MOD-08, MOD-09, MOD-11, MOD-14 | DOCUMENTED | — |
| 12-ui-ux/operations-center.md | Operations Center — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 12-ui-ux/organizer-portal.md | Organizer Portal — V-TICKET 2.0 | 57 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 12-ui-ux/prototype.html | prototype | 5 | chung | DOCUMENTED | — |
| 12-ui-ux/screen-inventory.md | Screen Inventory — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 12-ui-ux/seat-map-studio.md | Seat Map Studio — V-TICKET 2.0 (khu vực của Organizer Portal) | 57 | MOD-02, MOD-03, MOD-12 | DOCUMENTED | — |
| 12-ui-ux/simulation-studio.md | Simulation Studio — V-TICKET 2.0 | 567 | MOD-01, MOD-05, MOD-12, MOD-13, MOD-15, MOD-16, MOD-19 | DOCUMENTED | — |
| 12-ui-ux/sitemap.md | Sitemap — V-TICKET 2.0 | 567 | MOD-01 | DOCUMENTED | — |
| 12-ui-ux/staff-portal.md | Staff Portal — V-TICKET 2.0 | 57 | MOD-03, MOD-09, MOD-12, MOD-20 | DOCUMENTED | — |
| 13-engineering/clean-code.md | Clean Code — áp dụng cho V-TICKET 2.0 | 56 | chung | DOCUMENTED | — |
| 13-engineering/code-quality.md | Code Quality — V-TICKET 2.0 | 567 | MOD-04 | DOCUMENTED | — |
| 13-engineering/coding-conventions.md | Coding Conventions — V-TICKET 2.0 | 567 | MOD-01, MOD-04 | DOCUMENTED | TODO |
| 13-engineering/design-patterns.md | Design Patterns — áp dụng cho V-TICKET 2.0 | 567 | MOD-01, MOD-03, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09, MOD-12 | DOCUMENTED | — |
| 13-engineering/error-handling.md | Error Handling — V-TICKET 2.0 | 56 | MOD-06 | DOCUMENTED | — |
| 13-engineering/solid-principles.md | SOLID Principles — áp dụng cho V-TICKET 2.0 | 567 | MOD-01 | DOCUMENTED | — |
| 13-engineering/technology-stack.md | Technology Stack — V-TICKET 2.0 | 567 | MOD-01, MOD-06, MOD-09, MOD-11, MOD-12, MOD-13, MOD-14, MOD-15 | DOCUMENTED | — |
| 14-testing/acceptance-testing.md | Acceptance Testing (UAT) — V-TICKET 2.0 | 56 | chung | DOCUMENTED | — |
| 14-testing/concurrency-testing.md | Concurrency Testing — V-TICKET 2.0 | 56 | chung | DOCUMENTED | — |
| 14-testing/e2e-testing.md | E2E Testing — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 14-testing/failure-simulation.md | Failure Simulation — V-TICKET 2.0 | 567 | MOD-13, MOD-19, MOD-20 | DOCUMENTED | — |
| 14-testing/integration-testing.md | Integration Testing — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 14-testing/performance-testing.md | Performance Testing — V-TICKET 2.0 | 567 | MOD-04, MOD-05, MOD-13 | DOCUMENTED | — |
| 14-testing/test-strategy.md | Test Strategy — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 14-testing/unit-testing.md | Unit Testing — V-TICKET 2.0 | 567 | MOD-01, MOD-04, MOD-06, MOD-07, MOD-08, MOD-09, MOD-12, MOD-14 | DOCUMENTED | — |
| 15-security/audit-logging.md | Audit Logging — đặc tả chuẩn bảng `audit_logs` | 567 | MOD-01, MOD-02, MOD-20 | DOCUMENTED | — |
| 15-security/authentication-security.md | Authentication Security — V-TICKET 2.0 | 56 | MOD-01, MOD-14, MOD-16 | DOCUMENTED | — |
| 15-security/authorization-security.md | Authorization Security — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-08, MOD-12, MOD-15, MOD-16, MOD-20 | DOCUMENTED | — |
| 15-security/data-protection.md | Data Protection — V-TICKET 2.0 | 57 | MOD-01, MOD-09, MOD-11, MOD-14, MOD-18, MOD-20 | DOCUMENTED | — |
| 15-security/security-overview.md | Security Overview — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-09, MOD-10, MOD-16 | DOCUMENTED | — |
| 15-security/security-requirements.md | Security Requirements — V-TICKET 2.0 | 567 | MOD-01, MOD-09, MOD-10, MOD-14, MOD-16 | DOCUMENTED | — |
| 16-devops/backup-recovery.md | Backup & Recovery — V-TICKET 2.0 | 567 | MOD-02, MOD-08, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 16-devops/ci-cd.md | CI/CD — V-TICKET 2.0 | 567 | MOD-13, MOD-14 | DOCUMENTED | — |
| 16-devops/deployment.md | Deployment — V-TICKET 2.0 | 567 | MOD-20 | DOCUMENTED | — |
| 16-devops/docker.md | Docker — V-TICKET 2.0 | 567 | chung | DOCUMENTED | — |
| 16-devops/environments.md | Environments — V-TICKET 2.0 | 567 | MOD-13, MOD-14 | DOCUMENTED | — |
| 16-devops/infrastructure.md | Infrastructure — V-TICKET 2.0 | 567 | MOD-01, MOD-05, MOD-13, MOD-14, MOD-20 | DOCUMENTED | — |
| 16-devops/monitoring.md | Monitoring & Observability — V-TICKET 2.0 | 567 | MOD-04, MOD-09, MOD-13, MOD-14 | DOCUMENTED | — |
| 17-planning/definition-of-done.md | Definition of Done — V-TICKET 2.0 | 567 | chung | DOCUMENTED | TODO |
| 17-planning/dependencies.md | Dependencies & Critical Path — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 17-planning/milestones.md | Milestones — V-TICKET 2.0 | 567 | MOD-15, MOD-17 | DOCUMENTED | TODO |
| 17-planning/mvp-scope.md | Phạm vi theo phase — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 17-planning/product-backlog.md | Product Backlog — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-07, MOD-09, MOD-10, MOD-11, MOD-13, MOD-14 | DOCUMENTED | — |
| 17-planning/risk-management.md | Risk Management — V-TICKET 2.0 | 567 | MOD-01, MOD-09, MOD-10, MOD-19, MOD-20 | DOCUMENTED | — |
| 17-planning/roadmap.md | Roadmap — V-TICKET 2.0 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| 17-planning/sprint-planning.md | Sprint Planning — V-TICKET 2.0 | 56 | chung | DOCUMENTED | — |
| 18-decisions/ADR-001-modular-monolith.md | ADR-001 — Modular Monolith | 567 | MOD-01, MOD-14 | DOCUMENTED | — |
| 18-decisions/ADR-002-postgresql-seat-source-of-truth.md | ADR-002 — PostgreSQL là nguồn sự thật trạng thái ghế | 56 | MOD-04, MOD-05, MOD-12, MOD-15 | DOCUMENTED | — |
| 18-decisions/ADR-006-canvas-2d-seat-map.md | ADR-006 — Canvas 2D cho sơ đồ ghế | 56 | MOD-03, MOD-04, MOD-12, MOD-19 | DOCUMENTED | — |
| 18-decisions/ADR-007-transactional-outbox-event-log.md | ADR-007 — Transactional Outbox và domain event log append-only | 56 | MOD-14, MOD-20 | DOCUMENTED | — |
| 18-decisions/ADR-008-redis-usage.md | ADR-008 — Phạm vi sử dụng Redis | 567 | MOD-04, MOD-05, MOD-14 | DOCUMENTED | — |
| 18-decisions/ADR-009-allocation-pure-library.md | ADR-009 — Allocation là thư viện TypeScript thuần | 56 | MOD-04, MOD-06, MOD-12, MOD-15, MOD-17, MOD-18, MOD-19 | DOCUMENTED | — |
| 18-decisions/ADR-010-simulation-data-isolation.md | ADR-010 — Cô lập dữ liệu mô phỏng và benchmark | 567 | MOD-12, MOD-13, MOD-16, MOD-19 | DOCUMENTED | — |
| 18-decisions/ADR-011-jwt-refresh-rotation.md | ADR-011 — JWT access token + refresh token xoay vòng | 56 | MOD-01 | DOCUMENTED | — |
| 18-decisions/ADR-012-seat-hold-concurrency-control.md | ADR-012 — Cơ chế chống tranh chấp khi giữ ghế | 56 | MOD-04, MOD-05, MOD-12, MOD-15 | DOCUMENTED | — |
| 18-decisions/ADR-013-simulated-payment-provider.md | ADR-013 — Payment provider mô phỏng | 56 | MOD-04, MOD-08, MOD-19 | DOCUMENTED | — |
| 18-decisions/ADR-014-spec-v2-alignment.md | ADR-014 — Đồng bộ bộ tài liệu theo đặc tả sản phẩm v2 | 5 | MOD-01, MOD-02, MOD-07, MOD-09, MOD-11, MOD-12, MOD-14, MOD-20 | DOCUMENTED | — |
| 18-decisions/ADR-015-backend-express-pg.md | ADR-015 — Backend Node.js + Express, driver `pg`, Zod | 56 | MOD-01 | DOCUMENTED | — |
| 18-decisions/ADR-016-clean-architecture-per-module.md | ADR-016 — Clean Architecture bên trong từng module backend | 56 | MOD-01 | DOCUMENTED | — |
| 18-decisions/ADR-017-payment-attempt-hold-lifecycle.md | ADR-017 — Vòng đời lần thử thanh toán và hold | 56 | MOD-04, MOD-08 | DOCUMENTED | — |
| 18-decisions/ADR-018-in-process-jobs-outbox-relay.md | ADR-018 — Job nền và outbox relay chạy trong process API, dùng PostgreSQL | 567 | chung | DOCUMENTED | — |
| 18-decisions/ADR-019-realtime-websocket-snapshot-delta.md | ADR-019 — Realtime trạng thái ghế: WebSocket thuần, snapshot + delta có phiên bản | 56 | MOD-04 | DOCUMENTED | — |
| 18-decisions/ADR-020-express-authorization-cross-cutting.md | ADR-020 — Middleware xuyên suốt cho Express: deny-by-default, quyền theo scope, request id, retry tr | 56 | MOD-02 | DOCUMENTED | — |
| 18-decisions/ADR-021-ticket-qr-verification.md | ADR-021 — Mã QR vé: định danh ngẫu nhiên mờ, xác thực online | 56 | MOD-09 | DOCUMENTED | — |
| 18-decisions/ADR-022-single-host-deployment-migrations.md | ADR-022 — Triển khai một host bằng Docker Compose, migration chạy một lần, readiness và tắt êm | 567 | MOD-14 | DOCUMENTED | — |
| 18-decisions/adr-template.md | ADR-NNN — &lt;Tiêu đề quyết định&gt; | 56 | chung | DOCUMENTED | — |
| 18-decisions/README.md | 18 — Architecture Decision Records (ADR) | 567 | chung | DOCUMENTED | — |
| _audit/2026-12-21/00-AUDIT-SUMMARY.md | 00. V-TICKET · Kết quả audit và quyết định triển khai | 567 | chung | lịch sử | — |
| _audit/2026-12-21/01-DOCUMENTATION-INVENTORY.md | 01. Kiểm kê và bản đồ tham chiếu | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | lịch sử | FIXME, TBD, TODO |
| _audit/2026-12-21/02-PRODUCT-BUSINESS-REVIEW.md | 02. Sản phẩm, người dùng và giả định kinh doanh | 567 | chung | lịch sử | — |
| _audit/2026-12-21/03-MODULE-FEATURE-REVIEW.md | 03. Phạm vi và điều kiện bàn giao 20 module | 567 | MOD-09, MOD-10, MOD-15 | lịch sử | — |
| _audit/2026-12-21/04-ROLE-PERMISSION-MATRIX.md | 04 · Quyền, phạm vi và chủ sở hữu dữ liệu | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-07, MOD-08, MOD-09, MOD-10 | lịch sử | — |
| _audit/2026-12-21/05-BUSINESS-FLOW-REVIEW.md | 05 · Từ cấu hình bán vé đến đối soát | 567 | MOD-04 | lịch sử | — |
| _audit/2026-12-21/06-STATE-MACHINE-REVIEW.md | 06 · Vòng đời dữ liệu và invariant | 567 | MOD-02, MOD-09 | lịch sử | — |
| _audit/2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md | 07 · Tối ưu chỗ ngồi | 567 | MOD-04, MOD-06, MOD-13, MOD-15, MOD-17, MOD-18, MOD-19 | lịch sử | — |
| _audit/2026-12-21/08-CONCURRENCY-FAILURE-REVIEW.md | 08 · Tranh chấp và phục hồi sau lỗi | 567 | MOD-04 | lịch sử | — |
| _audit/2026-12-21/09-ARCHITECTURE-REVIEW.md | 09. Kiến trúc và phụ thuộc | 567 | chung | lịch sử | — |
| _audit/2026-12-21/10-DATABASE-API-REVIEW.md | 10. Database và API | 567 | MOD-01 | lịch sử | — |
| _audit/2026-12-21/11-UI-UX-REVIEW.md | 11. Giao diện và hành trình sử dụng | 567 | MOD-01 | lịch sử | — |
| _audit/2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md | 12 · Bảo mật, chất lượng và vận hành | 567 | MOD-01, MOD-14 | lịch sử | — |
| _audit/2026-12-21/13-CONFLICT-MATRIX.md | 13. Ma trận mâu thuẫn | 567 | MOD-10, MOD-15 | lịch sử | — |
| _audit/2026-12-21/14-REQUIREMENTS-TRACEABILITY.md | 14. Truy vết yêu cầu và giới hạn bằng chứng | 567 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08, MOD-09 | lịch sử | — |
| _audit/2026-12-21/15-DOCUMENTATION-STRUCTURE.md | 15. Cấu trúc và khả năng bảo trì | 56 | chung | lịch sử | — |
| _audit/2026-12-21/16-IMPLEMENTATION-READINESS.md | 16. Khả năng triển khai từ tài liệu | 567 | chung | lịch sử | — |
| _audit/2026-12-21/17-IMPROVEMENT-ROADMAP.md | 17. Lộ trình và tiêu chí nghiệm thu | 567 | chung | lịch sử | — |
| _audit/2026-12-21/18-OPEN-QUESTIONS.md | 18. Câu hỏi cần quyết định | 5 | chung | lịch sử | — |
| _audit/2026-12-21/19-FINAL-VERDICT.md | 19. Kết luận và bảng điểm | 567 | chung | lịch sử | — |
| _audit/FINAL-READINESS-REPORT.md | FINAL-READINESS-REPORT · V-TICKET · 21/12/2026 | 567 | chung | lịch sử | — |
| _audit/IMPLEMENTATION-PLANNING-REPORT.md | Báo cáo Phase 4 — Implementation Planning, Backlog & Milestones | 567 | MOD-01, MOD-09, MOD-14 | lịch sử | — |
| _audit/OPEN-DECISIONS.md | OPEN-DECISIONS · V-TICKET · 21/12/2026 | 56 | chung | lịch sử | — |
| _audit/REMEDIATION-PLAN.md | REMEDIATION-PLAN · V-TICKET · 21/12/2026 | 567 | chung | lịch sử | — |
| _audit/REMEDIATION-TRACKER.md | REMEDIATION-TRACKER · V-TICKET · 21/12/2026 | 567 | chung | lịch sử | — |
| _audit/TECHNICAL-READINESS-REPORT.md | TECHNICAL-READINESS-REPORT · V-TICKET · Phase 3 · 21/12/2026 | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-08, MOD-09 | lịch sử | — |
| mindmap/business-mindmap.md | V-TICKET 2.0 — Nghiệp vụ | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| mindmap/development-mindmap.md | V-TICKET 2.0 — Kế hoạch phát triển | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | TODO |
| mindmap/module-mindmap.md | V-TICKET 2.0 — 20 module | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| mindmap/project-mindmap.md | V-TICKET 2.0 — Tổng quan dự án | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| mindmap/technical-mindmap.md | V-TICKET 2.0 — Kỹ thuật | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
| mindmap/v-ticket.md | V-TICKET — Intelligent Ticketing & Adaptive Resource Optimization | 567 | chung | DOCUMENTED | — |
| mindmap/v-ticket.xmind | v-ticket | 567 | chung | DOCUMENTED | — |
| README.md | V-TICKET 2.0 — Documentation Index | 567 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-08 | DOCUMENTED | — |
