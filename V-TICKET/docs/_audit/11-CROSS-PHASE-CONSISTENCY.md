# 11 CROSS PHASE CONSISTENCY

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Chuỗi bằng chứng

Tra FR cùng hậu tố FEAT, BR/AC và expected ở 05, technical-design theo module, task ở §6.3 backlog, RED tại 02. Bảng đánh dấu nơi cần nối metric, xử lý và rủi ro cần thử, không mặc định đã có cảnh báo. Chỉ auth và nền tảng có bằng chứng code trong phạm vi rà soát. 036a, 037a, 039d và 104a là task, chưa chứng minh test chạy. J/C theo 14-testing. Gate deploy cần SHA xanh và digest theo deployment §2. Chưa có chuỗi hoàn chỉnh từ run tới drill.

| FEAT | Phase 5 | Phase 6 hoặc task liên quan | Phase 7 cần nối | Risk | Missing link |
|---|---|---|---|---|---|
| ACC-001 ACC-002 | TASK-035a / TASK-035a | J01 · TC-ACC-001, TC-ACC-007 | rate limit và log mail | email trùng, refresh replay | chưa có run → drill |
| ACC-014 | TASK-036a, TASK-036b, TASK-037b | 036a · TC-ACC-046 | audit deny, thu hồi phiên | khác scope bị từ chối | chưa có run → drill |
| ACC-012 | TASK-037a | 037a · TC-ACC-038 | đối soát membership | trùng tổ chức, owner | chưa có run → drill |
| EVT-004 | TASK-039a | J08 liên quan · TC-EVT-011 | khóa phiên bản, cô lập venue | khác venue | chưa có run → drill |
| MAP-004 | TASK-042a | J08 P7 · TC-MAP-004 | FPS, quay về bản published | ghế trùng sau undo | chưa có run → drill |
| EVT-001 | TASK-038a | J07 · TC-EVT-001 | audit, dừng publish | tự duyệt | chưa có run → drill |
| EVT-005 | TASK-039b | J07 liên quan · TC-EVT-014 | cảnh báo lịch | trùng giờ | chưa có run → drill |
| PRC-001 | TASK-104a | 104a · TC-PRC-001 | đối chiếu snapshot | đổi giá khi hold | chưa có run → drill |
| EVT-010 | TASK-039e, TASK-039d | 039d · TC-EVT-030 | giám sát quota, đóng đợt | ngoài cửa sổ | chưa có run → drill |
| EVT-018 | chưa nối VS | J02 liên quan · TC-EVT-075 | lọc cache, purge | sự kiện ẩn | chưa có run → drill |
| BKG-001 | TASK-046b | J02 J04 · TC-BKG-003 | NFR-003, tải lại | snapshot cũ | chưa có run → drill |
| SSA-009 | TASK-054a, TASK-055a, TASK-055b | J06 PoC-04 · TC-SSA-001 | latency, fallback chọn tay | không đủ ghế liền | chưa có run → drill |
| BKG-002 | TASK-010a, TASK-046a, TASK-046b | J04 C01 · TC-BKG-001 | NFR-001, RB-04/07 | hai người một ghế | chưa có run → drill |
| BKG-007 | TASK-048a | C21 · TC-BKG-022 | đơn mồ côi, reconciler | hai tab | chưa có run → drill |
| PAY-002 | TASK-059a, TASK-060a, TASK-107b | C06–08 · TC-PAY-002 | R9, đối soát provider | callback muộn | chưa có run → drill |
| TKT-001 | TASK-062a | J02 C02 · TC-TKT-001 | WF15, phát lại | consumer dừng | chưa có run → drill |
| OPS-027 | chưa nối VS | J14 · TC-OPS-067 | RB-06, chống trùng | gửi lỗi rồi replay | chưa có run → drill |
| TKT-006 | TASK-063a, TASK-063b | J09 C11 C20 · TC-TKT-005 | theo dõi từ chối, giữ lịch sử | scan lặp | chưa có run → drill |
| TKT-008 | chưa nối VS | J10 · TC-TKT-008 | audit, giữ ghế | thu hồi khi đã dùng | chưa có run → drill |
| PAY-005 | chưa nối VS | J10 C12 · TC-PAY-004 | đối soát trước nhả | chi thất bại | chưa có run → drill |
| EVT-014 | chưa nối VS | RCV-026 · TC-EVT-048 | đóng bán, theo dõi batch | hủy khi còn đơn | chưa có run → drill |
| PAY-011 | chưa nối VS | WF15 · TC-PAY-011 | báo sai lệch, xử lý tay | thu tiền thiếu vé | chưa có run → drill |
| PAY-023 | chưa nối VS | đối chiếu ledger · TC-PAY-094 | đối chiếu tổng theo suất | hoàn một phần | chưa có run → drill |


## Mâu thuẫn đã khử trùng


| Phase A | Phase B | Conflict | Impact | Resolution |
|---|---|---|---|---|
| 7 | 5 INV | VT-P567-001 · Đòi một vé cho mọi SOLD trước replay, khác business-invariants INV-002 | PITR sau PAID trước consumer hợp lệ bị bác, lùi mốc có thể mất đơn | Kiểm tối đa một theo ghế và item, replay cô lập, đối soát WF15 rồi kiểm đúng một khi hoàn tất |
| 5 | 5 ADR | VT-P567-003 · ADR-007 gắn PoC-02 ở dependencies, PoC-01 ở 18-decisions/README, Sprint 2 đòi quyết định trước PoC | Dev tự chốt relay, có thể mất thông báo sau lỗi | PO ghi riêng gate thiết kế trước S2 và gate lag sau PoC, đồng bộ ADR-018/020 |
| 5 | 5 DoR | VT-P567-004 · DoR §2 yêu cầu đã xong, 27 cạnh nội sprint | 034 khởi động khi 033a chưa xong làm sai hợp đồng audit | Chốt kiểm DoR khi kéo task, hiển thị blocked đến DoD tiền nhiệm |
| 6 | 5 NFR | VT-P567-006 · C01 cấm 5xx, TC-BKG-032 nhận 503, NFR-011 ghi cả 9999 x 409 và trần 5xx | Một 503 có thể được báo đạt dù không trả đúng mã | Tách C01 nghiêm ngặt và stress L6, yêu cầu barrier cùng log overlap |
| 6 | 5 RCV | VT-P567-008 · Công thức opt trừ H và biên trên áp cho cả min ở seat-reallocation §2 | Opt 100, chi phí 120 cho âm 20%, chọn nhầm heuristic | Tách min/max, bound/optimal và gap tuyệt đối khi opt 0 |
| 7 | 5 config | VT-P567-009 · JWT_ACCESS_SECRET và JWT_REFRESH_SECRET khác JWT_PRIVATE_KEY ở deployment §6.5, config.ts optional | Khởi động bằng khóa tạm làm mất hiệu lực phiên sau restart | Thống nhất profile và khóa bắt buộc demo, kiểm rotation kid và từ chối khi thiếu |
| 7 | 5 CI | VT-P567-010 · Còn ghi set -eux và thiếu gitleaks, workflow đã set -eu và có secrets, publish không needs docs | Reviewer nghĩ mọi job chặn publish dù docs có thể đỏ | Tách job hiện có, run đã chạy và gate release, chọn rõ docs có chặn không |
| 7 | 5 Docker | VT-P567-011 · Ghi live restart sau 3 lỗi, Backend/Dockerfile ready retries 5, chưa đủ bước RB | DB mất kết nối, trực ca chờ restart không có cơ chế chứng minh | Ghi rõ probe, người xử lý, cô lập DB, bước phục hồi và tiêu chí mở lại cho RB-03/04 |
| 7 | 7 DR | VT-P567-012 · backup-recovery §2–3 chọn WAL demo, deployment chỉ bật sau drill | Mất host sát cuối ngày có thể mất gần 24h dù mục tiêu 15 phút | Chọn RPO demo, kho ngoài host, WAL nếu giữ 15 phút, thử mất host |


## Đối chiếu không đếm thêm lỗi

Hold mặc định 300s khác cửa sổ checkout còn ≥15s (107a). Retry transaction ≤3 cho 40001/40P01 khác replay HTTP bằng key. Timeout ready 500ms khác lock_timeout. PAYMENT_PENDING không được nhả bởi event sai payment_id. PAID chưa có vé đi WF15, REVOKED chưa đủ để trả ghế trước khi chi hoàn. 409 tranh chấp khác 422 đổi body cùng key C21. 11 mã HTTP suy luận theo PROGRESS §13 cần chốt khi mở API. Node 24, BE 8000, nginx 8080 trong container, PG16 CI khác PG18.4 lịch sử local. Không coi ngày khác nhau là mâu thuẫn. D-VS-12 giải thích Testcontainers cũ. AGENTS ưu tiên hơn quy ước tạo folder hoặc commit của skill.

## Mô phỏng bàn giao

Developer có thể chạy local sạch, phải suy cú pháp PowerShell và gate S2. Tester có expected, phải quyết định verdict 503 và clock J03. DevOps có build, còn phải chọn host, khóa và mốc replay. Lead có DoD và dependency nhưng chưa có run cho SHA hiện tại. Người mới đi từ README tới docs/README, domain-model, invariant, role-overview rồi module, phải tách lịch sử _audit khỏi trạng thái trong PROGRESS. Không dùng bảng phase nghiên cứu thay sprint hiện hành.
