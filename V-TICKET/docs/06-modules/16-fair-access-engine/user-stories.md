# User Stories — MOD-16 Fair Access Engine (FAE)

> AC đầy đủ (Given/When/Then) định nghĩa tại [acceptance-criteria.md](acceptance-criteria.md); bảng dưới chỉ tham chiếu.

## Epic

| Epic | Mô tả | User stories |
|---|---|---|
| EP-FAE-A Chiến lược phân phối | FIFO, Lottery, Weighted, Time Window, Priority, Quota, Hybrid | US-FAE-001 … US-FAE-008 |
| EP-FAE-B Quản trị chính sách | Cấu hình, kích hoạt, tạm dừng khẩn cấp, công khai quy tắc, pre-queue | US-FAE-009, US-FAE-010, US-FAE-028 |
| EP-FAE-C Bằng chứng công bằng | Mô phỏng, chỉ số, kiểm toán, loại gian lận, so sánh chính sách | US-FAE-011 … US-FAE-014, US-FAE-026, US-FAE-027 |
| EP-FAE-D Giới hạn và quyền mua (đặc tả v2 §16.1) | Giới hạn vé tích lũy, lượt giữ ghế, phiên đồng thời, quyền mua thành viên | US-FAE-015 … US-FAE-018 |
| EP-FAE-E Chống lạm dụng (đặc tả v2 §16.2, §16.3) | Phát hiện, chấm điểm, xác minh, hạn chế, khiếu nại, chống trùng vị trí | US-FAE-019 … US-FAE-025 |

## Definition of Done (chung cho mọi US của FAE)

1. Code + unit test (Jest) cho các hàm chiến lược thuần của FAE, coverage nhánh ≥ 90% (vị trí thư viện thuật toán dùng chung là quyết định mở).
2. Integration test với PostgreSQL thật (Testcontainers) cho mọi UPDATE có điều kiện.
3. Mọi AC liên kết có test tự động pass, có bằng chứng CI.
4. Audit log được ghi cho hành động nhạy cảm (BR-FAE-018).
5. Tài liệu module, API, permission matrix được cập nhật đồng bộ.

## Danh sách

| US | As a | I want | So that | Diễn giải | Epic | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|---|---|---|
| US-FAE-001 | Customer | to be admitted in the order I joined the waiting room | I trust that arriving earlier gives me an earlier turn | Khách vào phòng chờ sớm hơn được vào mua trước, hòa giờ thì phân xử tất định | EP-FAE-A | FEAT-FAE-001 | Phase 4 | MOD-05 WRM | AC-FAE-001, AC-FAE-002 |
| US-FAE-002 | Customer | to register once for a lottery with the number of tickets I need | I get an equal chance without racing bots | Đăng ký bốc thăm 1 lần, chọn 1–6 vé | EP-FAE-A | FEAT-FAE-002 | Phase 4 | MOD-01 ACC | AC-FAE-003 |
| US-FAE-003 | Customer | to verify the draw result myself using the revealed seed | I can be sure nobody manipulated the outcome | Tự tái lập kết quả bốc thăm bằng seed đã công bố | EP-FAE-C | FEAT-FAE-002, FEAT-FAE-011 | Phase 4 | — | AC-FAE-004, AC-FAE-024 |
| US-FAE-004 | Organizer | to give bounded extra weight to members or previous losers | loyal fans have better odds without excluding others | Lottery có trọng số giới hạn, công khai | EP-FAE-A | FEAT-FAE-003 | Phase 4 | MOD-19 TWN | AC-FAE-006, AC-FAE-007 |
| US-FAE-005 | Customer | everyone arriving in the first minutes to be shuffled randomly | I don't need to click at the exact second sales open | Cửa sổ ngẫu nhiên hóa, vào lại không đổi thứ tự | EP-FAE-A | FEAT-FAE-004 | Phase 4 | MOD-05 WRM | AC-FAE-008, AC-FAE-009 |
| US-FAE-006 | Customer cần hỗ trợ tiếp cận | a verified priority lane | I can buy accessible seats before they are taken | Lớp ưu tiên có xác minh, khách phổ thông không bị bỏ đói | EP-FAE-A | FEAT-FAE-005 | Phase 4 | MOD-01 ACC | AC-FAE-010, AC-FAE-011 |
| US-FAE-007 | Organizer | to reserve a share of a tier for a cohort | members and accessibility guests always get their portion | Quota theo cohort, phần dư trả về chung đúng giờ | EP-FAE-A | FEAT-FAE-006 | Phase 4 | MOD-04 BKG | AC-FAE-012, AC-FAE-013 |
| US-FAE-008 | Organizer | to chain a member lottery then a public time window then FIFO | one sale campaign follows our real release plan | Hybrid tối đa 3 stage | EP-FAE-A | FEAT-FAE-007 | Phase 4 | MOD-19 TWN | AC-FAE-014, AC-FAE-015 |
| US-FAE-009 | Organizer | to configure and lock a policy before sales start | buyers know the rules and they can't change midway | Cấu hình rồi khóa trước giờ mở bán (SOD-07) | EP-FAE-B | FEAT-FAE-008 | Phase 4 | MOD-02 EVT | AC-FAE-016, AC-FAE-018 |
| US-FAE-010 | Operator | to pause admission immediately during an incident with a recorded reason | I can protect the sale without changing its rules | Tạm dừng khẩn cấp, có audit | EP-FAE-B | FEAT-FAE-008 | Phase 4 | MOD-05 WRM | AC-FAE-017 |
| US-FAE-011 | Analyst | to simulate candidate policies on a synthetic crowd with a fixed seed | the organizer chooses based on evidence | Mô phỏng tái lập qua MOD-19 | EP-FAE-C | FEAT-FAE-009 | Phase 4 | MOD-19 TWN | AC-FAE-019, AC-FAE-020 |
| US-FAE-012 | Analyst | fairness metrics per cohort without personal data | I can report fairness without privacy risk | Jain's index, tỉ lệ thành công, ẩn cohort nhỏ | EP-FAE-C | FEAT-FAE-010 | Phase 4 | MOD-04 BKG, MOD-05 WRM | AC-FAE-021, AC-FAE-022 |
| US-FAE-013 | Admin | a complete, append-only audit trail of every policy and draw action | I can resolve disputes without being able to alter results | Audit đầy đủ, Admin không sửa được kết quả | EP-FAE-C | FEAT-FAE-011 | Phase 4 | Shared kernel | AC-FAE-023, AC-FAE-005 |
| US-FAE-014 | Operator | to exclude bot or duplicate entries with evidence before the draw | genuine fans are not crowded out | Loại entry gian lận trước khi bốc thăm | EP-FAE-C | FEAT-FAE-002, FEAT-FAE-011 | Phase 4 | MOD-01 ACC, MOD-14 OPS | AC-FAE-025 |
| US-FAE-015 | Customer | to see how many tickets I can still buy for this event before I pick seats | I don't lose my seats at checkout because of a hidden limit | Khách xem hạn mức còn lại theo suất/sự kiện/số đơn trước khi chọn ghế | EP-FAE-D | FEAT-FAE-012 | Phase 4 | MOD-04 BKG | AC-FAE-026, AC-FAE-027, AC-FAE-028 |
| US-FAE-016 | Organizer | to cap tickets per account per performance, per event and the number of orders | one buyer cannot hoard tickets by splitting into many small orders | Giới hạn tích lũy qua nhiều đơn, khóa khi mở bán | EP-FAE-D | FEAT-FAE-012 | Phase 4 | MOD-02 EVT, MOD-04 BKG | AC-FAE-026, AC-FAE-028 |
| US-FAE-017 | Organizer | to limit concurrent holds, hold attempts and parallel purchase sessions | seats are not blocked by people who repeatedly hold and release | Giới hạn hold đồng thời, số lần giữ ghế trong cửa sổ, số phiên mua song song | EP-FAE-D | FEAT-FAE-013 | Phase 4 | MOD-04 BKG, MOD-05 WRM | AC-FAE-029, AC-FAE-030 |
| US-FAE-018 | Organizer | to grant purchase rights to members and customer groups for a presale phase | our members get their promised access and quotas follow verified groups | Quyền mua theo hạng hội viên/danh sách, không chuyển nhượng, nối với quota | EP-FAE-D | FEAT-FAE-014, FEAT-FAE-006 | Phase 4 | MOD-01 ACC, MOD-02 EVT | AC-FAE-031, AC-FAE-032 |
| US-FAE-019 | Operator | the system to flag multi-tab queue grabbing, hold cycling, bots, unpaid orders and speculation with evidence | I can act on abuse before it takes tickets from real fans | Năm bộ phát hiện theo luật, tín hiệu có bằng chứng | EP-FAE-E | FEAT-FAE-015 | Phase 4 | MOD-05 WRM, MOD-04 BKG, MOD-10 RSL, MOD-11 AIM | AC-FAE-033, AC-FAE-034, AC-FAE-035 |
| US-FAE-020 | Operator | an explainable risk score per account and event | I know why an account is risky and how urgent it is | Điểm 0–100, mức, top lý do, phát `access.risk.flagged` | EP-FAE-E | FEAT-FAE-016 | Phase 4 | FEAT-FAE-015 | AC-FAE-036, AC-FAE-037 |
| US-FAE-021 | Customer | to prove I am a real person when flagged instead of being blocked outright | I can keep buying if the flag was a mistake | Xác minh bổ sung (OTP, thử thách) rồi được tiếp tục | EP-FAE-E | FEAT-FAE-017 | Phase 4 | MOD-01 ACC | AC-FAE-038 |
| US-FAE-022 | Operator | to apply a time-limited restriction with a recorded reason | abusers are stopped without touching tickets already issued | Hạn chế tạm có thời hạn, phạm vi, không ảnh hưởng vé đã phát hành | EP-FAE-E | FEAT-FAE-017 | Phase 4 | MOD-14 OPS | AC-FAE-039 |
| US-FAE-023 | Customer | to appeal a restriction or exclusion and follow its status | a wrong decision about me can be corrected | Gửi khiếu nại, theo dõi, xem xét lại một lần | EP-FAE-E | FEAT-FAE-018 | Phase 4 | MOD-09 TKT | AC-FAE-040 |
| US-FAE-024 | Operator | to review appeals I did not decide, within an SLA | appeals are judged independently and quickly | Người xét khác người ra quyết định; chấp nhận → gỡ hạn chế, ghi nhận cảnh báo nhầm | EP-FAE-E | FEAT-FAE-018 | Phase 4 | — | AC-FAE-041 |
| US-FAE-025 | Customer | each person to hold only one place in line and access rights to be non-shareable | people with many accounts or resold access links do not jump ahead of me | Một vị trí mỗi cụm danh tính; quyền truy cập không dùng lại | EP-FAE-E | FEAT-FAE-019 | Phase 4 | MOD-05 WRM, MOD-04 BKG | AC-FAE-042, AC-FAE-043 |
| US-FAE-026 | Analyst | to compare fairness metrics of past policies normalised by demand | the organizer picks the more effective policy next time | So sánh 2–6 chính sách đã đóng/run mô phỏng | EP-FAE-C | FEAT-FAE-020 | Phase 4 | FEAT-FAE-010 | AC-FAE-044 |
| US-FAE-027 | Analyst | tickets-per-account distribution, concentration, rejection and confirmed false-alarm rates | I can show whether tickets went to many real fans or a few accounts | Phân bố vé, Gini, top 1%, tỷ lệ từ chối, cảnh báo nhầm, thời gian chờ trung bình | EP-FAE-C | FEAT-FAE-010 | Phase 4 | MOD-04 BKG, MOD-05 WRM | AC-FAE-045, AC-FAE-046 |
| US-FAE-028 | Customer | to read the fairness rules and their times before sales, and join a randomised pre-queue | I don't have to wait at the exact second and I know the rules in advance | Trang quy tắc công khai có phiên bản; pre-queue bốc thăm thứ tự | EP-FAE-B | FEAT-FAE-008, FEAT-FAE-004 | Phase 4 | MOD-05 WRM, MOD-02 EVT | AC-FAE-047, AC-FAE-048 |
