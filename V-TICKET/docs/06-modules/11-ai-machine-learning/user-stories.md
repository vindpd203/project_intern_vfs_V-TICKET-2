# User Stories — MOD-11 AI & Machine Learning (AIM)

> Epic: **EP-AIM-DATA** (dữ liệu & mô hình: US-AIM-001..005, 014..017, 030, 031, 036), **EP-AIM-INSIGHT** (dự báo & gợi ý: US-AIM-006..013, 018..020, 022..027), **EP-AIM-RISK** (bất thường & cảnh báo: US-AIM-021, 028, 029) và **EP-AIM-REPORT** (báo cáo & dashboard dùng chung — §V.3 đặc tả v2: US-AIM-032..035). Priority: Phase 5 (MOD-11 thuộc Phase 5 — [docs/README.md §4](../../README.md)).
> DoD chung: pipeline/endpoint có test, lineage đầy đủ, không có PII trong dataset (test quét), báo cáo đánh giá lưu kèm version, tài liệu đồng bộ — [definition-of-done.md](../../17-planning/definition-of-done.md).

| US | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|
| US-AIM-001 | FEAT-AIM-001 | Phase 5 — lõi | Event log (ADR-007), view bút danh | AC-AIM-001, 027 |
| US-AIM-002 | FEAT-AIM-001 | Phase 5 — lõi | MOD-19 TWN | AC-AIM-002 |
| US-AIM-003 | FEAT-AIM-002 | Phase 5 — lõi | US-AIM-001 | AC-AIM-003 |
| US-AIM-004 | FEAT-AIM-003 | Phase 5 — lõi | US-AIM-003 | AC-AIM-004 |
| US-AIM-005 | FEAT-AIM-004 | Phase 5 — lõi | US-AIM-004, OPS job runner | AC-AIM-005, 006, 029 |
| US-AIM-006 | FEAT-AIM-005 | Phase 5 — lõi | US-AIM-015 | AC-AIM-007, 008, 026, 028 |
| US-AIM-007 | FEAT-AIM-006 | Phase 5 — lõi | US-AIM-006, MOD-07 | AC-AIM-009 |
| US-AIM-008 | FEAT-AIM-007 | Phase 5 — lõi | US-AIM-006 | AC-AIM-010 |
| US-AIM-009 | FEAT-AIM-008 | Phase 5 — lõi | Operations Center (MOD-14) | AC-AIM-011, 012 |
| US-AIM-010 | FEAT-AIM-009 | Phase 5 — mở rộng | Consent (MOD-01) | AC-AIM-013, 014, 030 |
| US-AIM-011 | FEAT-AIM-009 | Phase 5 — mở rộng | — | AC-AIM-015 |
| US-AIM-012 | FEAT-AIM-010 | Phase 5 — mở rộng | US-AIM-004 | AC-AIM-016, 017 |
| US-AIM-013 | FEAT-AIM-011 | Phase 5 — mở rộng | MOD-05 | AC-AIM-018 |
| US-AIM-014 | FEAT-AIM-012 | Phase 5 — lõi | US-AIM-005 | AC-AIM-019, 020 |
| US-AIM-015 | FEAT-AIM-013 | Phase 5 — lõi | US-AIM-014 | AC-AIM-021, 022, 025 |
| US-AIM-016 | FEAT-AIM-013 | Phase 5 — lõi | US-AIM-015 | AC-AIM-023 |
| US-AIM-017 | FEAT-AIM-013 | Phase 5 — lõi | — | AC-AIM-024 |
| US-AIM-018 | FEAT-AIM-005 | Phase 5 — lõi | US-AIM-006, sơ đồ MOD-03 | AC-AIM-031 |
| US-AIM-019 | FEAT-AIM-006 | Phase 5 — lõi | US-AIM-018, MOD-07 | AC-AIM-032 |
| US-AIM-020 | FEAT-AIM-009 | Phase 5 — mở rộng | US-AIM-011 | AC-AIM-033 |
| US-AIM-021 | FEAT-AIM-008 | Phase 5 — lõi | US-AIM-029 | AC-AIM-034 |
| US-AIM-022 | FEAT-AIM-014 | Phase 5 — mở rộng | MOD-05, MOD-16, MOD-14 | AC-AIM-035 |
| US-AIM-023 | FEAT-AIM-015 | Phase 5 — mở rộng | MOD-04, MOD-17 | AC-AIM-036 |
| US-AIM-024 | FEAT-AIM-016 | Phase 5 — mở rộng | Consent (MOD-01), MOD-18 | AC-AIM-037 |
| US-AIM-025 | FEAT-AIM-017 | Phase 5 — mở rộng | MOD-02 (khuyến mãi), US-AIM-026 | AC-AIM-038 |
| US-AIM-026 | FEAT-AIM-018 | Phase 5 — mở rộng | MOD-07, US-AIM-034 | AC-AIM-039 |
| US-AIM-027 | FEAT-AIM-019 | Phase 5 — mở rộng | US-AIM-018, MOD-09 | AC-AIM-040 |
| US-AIM-028 | FEAT-AIM-020 | Phase 5 — lõi | US-AIM-029 | AC-AIM-041, 042 |
| US-AIM-029 | FEAT-AIM-021 | Phase 5 — lõi | Notification Center MOD-14, MOD-16 | AC-AIM-043, 044 |
| US-AIM-030 | FEAT-AIM-022 | Phase 5 — lõi | US-AIM-015, US-AIM-034 | AC-AIM-045 |
| US-AIM-031 | FEAT-AIM-023 | Phase 5 — lõi | — | AC-AIM-046 |
| US-AIM-032 | FEAT-AIM-024 | Phase 5 — lõi | US-AIM-034, MOD-14 scheduler | AC-AIM-047, 048 |
| US-AIM-033 | FEAT-AIM-025 | Phase 5 — lõi | US-AIM-032 | AC-AIM-049 |
| US-AIM-034 | FEAT-AIM-026 | Phase 5 — lõi | Domain event các module | AC-AIM-050 |
| US-AIM-035 | FEAT-AIM-026 | Phase 5 — lõi | US-AIM-034 | AC-AIM-051 |
| US-AIM-036 | FEAT-AIM-013 | Phase 5 — lõi | Engine phê duyệt MOD-01 | AC-AIM-052 |

---

### US-AIM-001 — Dataset từ event log
- **As an** Analyst, **I want** to build a pseudonymized dataset from the domain event log for a time window, **so that** I can train models without touching personal data.
- Diễn giải: trích xuất cửa sổ event thành file bất biến có checksum, không có PII.
- Given cửa sổ 01–30/11 · When tôi tạo dataset `EVENT_LOG` · Then dataset `READY`, cột người dùng là bút danh, có nhãn `REAL`.

### US-AIM-002 — Dataset từ mô phỏng
- **As an** Analyst, **I want** to build datasets from completed simulation runs, **so that** I can train models before real sales data exists.
- Diễn giải: giải quyết cold start bằng dữ liệu MOD-19, gắn nhãn `SYNTHETIC` và seed.
- Given 5 run `COMPLETED` · When tôi tạo dataset `SIMULATION` · Then nhãn `SYNTHETIC`, `synthetic_ratio=1.0`, ghi `simRunIds` và seed.

### US-AIM-003 — Làm sạch
- **As an** Analyst, **I want** duplicates and invalid events removed with a quality report, **so that** models do not learn from broken data.
- Diễn giải: loại trùng `event_id`, loại tenant kiểm thử, báo cáo chất lượng.
- Given dataset RAW có 2% event trùng · When làm sạch · Then dataset CLEANED không còn trùng, báo cáo ghi số dòng bị loại.

### US-AIM-004 — Feature as-of
- **As an** Analyst, **I want** features computed only from data before the prediction time, **so that** evaluation metrics are not inflated by leakage.
- Diễn giải: feature theo spec có version, kiểm leakage tự động.
- Given spec `demand_v1` · When tạo feature dataset · Then `leakageCheck=PASSED`, `feature_spec_hash` được ghi.

### US-AIM-005 — Huấn luyện tái lập
- **As an** Analyst, **I want** to train a model with a fixed seed and full lineage, **so that** anyone can reproduce it.
- Diễn giải: version lưu dataset, spec, code SHA, seed, artifact SHA-256.
- Given cùng dataset, seed, code · When huấn luyện hai lần · Then metric giống nhau.

### US-AIM-006 — Dự báo nhu cầu
- **As an** Organizer, **I want** to see a demand forecast range per ticket tier for my performance, **so that** I can decide whether to add a performance or change sales phases.
- Diễn giải: khoảng P10–P90, có cờ khi dữ liệu chưa đủ hoặc chủ yếu mô phỏng; quyết định vẫn do BTC.
- Given suất diễn `ON_SALE` · When mở dashboard · Then thấy P10/P50/P90 theo hạng/ngày và phiên bản mô hình.

### US-AIM-007 — Dự báo doanh thu
- **As an** Organizer or Accountant, **I want** a revenue forecast range, **so that** I can plan budgets.
- Diễn giải: doanh thu theo giá hiện hành; Accountant chỉ thấy doanh thu.
- Given dự báo nhu cầu còn hạn · When xem doanh thu · Then thấy P10/P50/P90 VND và doanh thu đã thực thu.

### US-AIM-008 — Dự báo bán hết
- **As an** Organizer, **I want** the probability and expected time of sell-out per tier, **so that** I can prepare queues and staff.
- Diễn giải: xác suất bán hết trước giờ diễn và thời điểm dự kiến.
- Given hạng VIP còn 200 ghế · When xem · Then thấy xác suất bán hết và khoảng thời điểm (hoặc "khó bán hết").

### US-AIM-009 — Cảnh báo bất thường
- **As an** Operator, **I want** alerts about bot-like holding or payment failure spikes, **so that** I can investigate early without the system punishing real customers automatically.
- Diễn giải: cảnh báo có điểm và lý do; mọi hành động là thủ công.
- Given mẫu hành vi bot trong 15 phút · When batch chạy · Then có cảnh báo `OPEN`, không tài khoản nào bị khóa tự động.

### US-AIM-010 — Gợi ý cá nhân hóa
- **As a** Customer who consented, **I want** event suggestions based on my history, **so that** I discover shows I like.
- Diễn giải: gợi ý chỉ sự kiện còn mua được; rút consent là dừng cá nhân hóa.
- Given tôi đã consent · When mở `/events` · Then thấy mục "Gợi ý cho bạn" với lý do ngắn.

### US-AIM-011 — Gợi ý phổ biến
- **As a** Guest, **I want** to see popular events near me, **so that** I can explore without an account.
- Diễn giải: danh sách không cá nhân hóa.
- Given chưa đăng nhập · When mở trang chủ · Then thấy sự kiện phổ biến theo thành phố.

### US-AIM-012 — Phân nhóm khách
- **As an** Analyst or Organizer, **I want** aggregated customer segments, **so that** I can design marketing campaigns without seeing individuals.
- Diễn giải: chỉ số liệu tổng hợp, nhóm nhỏ bị gộp.
- Given phân nhóm tuần này · When xem báo cáo · Then mỗi nhóm có ≥ 10 người và mô tả trung vị.

### US-AIM-013 — Dự báo bỏ hàng đợi
- **As an** Operator, **I want** to know how many waiting users are likely to abandon in the next 10 minutes, **so that** I can tune admission rate and messaging.
- Diễn giải: số liệu tổng hợp theo phòng; không ảnh hưởng thứ tự hàng đợi.
- Given phòng chờ 20.000 lượt · When mở panel · Then thấy số dự kiến bỏ (khoảng) và ETA hiệu chỉnh.

### US-AIM-014 — Đánh giá so baseline
- **As an** Analyst, **I want** an evaluation report comparing my model with the baseline on the same temporal holdout, **so that** only genuinely better models are proposed.
- Diễn giải: tách kết quả theo dữ liệu thật/mô phỏng.
- Given version `TRAINED` · When đánh giá 4 fold · Then báo cáo có metric chính, baseline, % cải thiện, guardrail.

### US-AIM-015 — Promotion có phê duyệt
- **As an** Admin, **I want** to approve model promotions proposed by Analysts, **so that** model changes are controlled like software releases.
- Diễn giải: người duyệt khác người huấn luyện/đề xuất; phát `ml.model.promoted`.
- Given version `PENDING_APPROVAL` do người khác đề xuất · When tôi duyệt · Then version `PRODUCTION`, version cũ `ARCHIVED`.

### US-AIM-016 — Rollback
- **As an** Admin or Operator, **I want** to roll back to the previous production model, **so that** a bad model can be removed in minutes.
- Diễn giải: rollback không cần duyệt lại, có lý do và audit.
- Given version hiện tại gây dự báo sai · When rollback · Then version trước trở lại `PRODUCTION`.

### US-AIM-017 — Kill switch
- **As a** Super Admin, **I want** to disable a whole model family, **so that** harmful predictions stop immediately.
- Diễn giải: serving trả `MODEL_DISABLED` trong ≤ 60 giây.
- Given họ `EVENT_RECOMMENDATION` bật · When tôi tắt · Then API gợi ý trả danh sách phổ biến với `reason=MODEL_DISABLED`.

### US-AIM-018 — Dự báo theo khu và vé bán dự kiến
- **As an** Organizer, **I want** demand and expected tickets sold per zone of my seat map, **so that** I can see which zones will sell out and how much demand exceeds capacity.
- Diễn giải: tách nhu cầu không ràng buộc với vé bán dự kiến (bị chặn bởi ghế còn bán theo 8 trạng thái); Σ khu khớp tổng.
- Given suất diễn `ON_SALE`, khu A còn 120 ghế `AVAILABLE` và 30 ghế `MAINTENANCE` · When xem dự báo `groupBy=zone` · Then vé bán dự kiến khu A ≤ 120, nhu cầu không ràng buộc có thể lớn hơn, tổng các khu bằng tổng suất diễn.

### US-AIM-019 — Doanh thu theo khu
- **As an** Organizer, **I want** a revenue forecast range per zone, **so that** I can compare zones before changing tier allocation.
- Diễn giải: dùng giá hiện hành của khu/hạng; tổng khu khớp tổng suất diễn.
- Given dự báo theo khu còn hạn · When xem thẻ doanh thu theo khu · Then mỗi khu có P10/P50/P90 VND và tổng khớp doanh thu suất diễn (sai lệch chỉ do làm tròn).

### US-AIM-020 — Sự kiện tương tự
- **As a** Customer or Guest, **I want** to see similar events on an event page, **so that** I can find alternatives when this event is sold out or does not suit me.
- Diễn giải: không cần đăng nhập, chỉ sự kiện còn mua được.
- Given sự kiện X đã hết vé · When mở trang X · Then thấy tối đa 10 sự kiện tương tự còn bán, không có X.

### US-AIM-021 — Phát hiện mua vé bất thường gần thời gian thực
- **As an** Operator, **I want** abnormal purchase behaviour flagged within one scoring cycle, **so that** I can investigate bots during a sales opening.
- Diễn giải: chấm điểm trong module `ml`, cảnh báo lưu bảng riêng; Analyst chỉ thấy bút danh.
- Given một tài khoản mô phỏng bot giữ 40 ghế ở 8 suất trong 10 phút · When chu kỳ chấm điểm chạy · Then có cảnh báo `ABNORMAL_PURCHASE` `OPEN` và không có hành động tự động nào.

### US-AIM-022 — Dự báo lưu lượng mở bán
- **As an** Operator, **I want** a forecast of arrivals in the first hour after sales open, **so that** I can set admission rate and infrastructure capacity in advance.
- Diễn giải: số liệu tổng hợp, khoảng P10–P90; quyết định đổi tốc độ admit do tôi thực hiện ở MOD-05.
- Given 3 đợt mở bán trong 7 ngày tới · When mở trang tổng quan phân tích · Then thấy đỉnh lượt đến/phút và tổng lượt giờ đầu của từng đợt kèm cờ chất lượng dữ liệu.

### US-AIM-023 — Gợi ý khu vực ngồi
- **As a** Customer, **I want** the system to suggest up to three zones that still fit my group, **so that** I do not have to scan a huge seat map.
- Diễn giải: chỉ khu còn đủ ghế; gợi ý không giữ ghế.
- Given tôi muốn mua 4 vé · When mở trang chọn ghế · Then thấy ≤ 3 khu có khối 4 ghế liền kề với lý do ngắn; bấm khu thì sơ đồ phóng tới khu đó.

### US-AIM-024 — Đề xuất ghế theo thói quen
- **As a** Customer who consented, **I want** seat recommendations to learn from the seats I chose before, **so that** suggestions match my habits.
- Diễn giải: AIM cấp tín hiệu sở thích cho MOD-18; chưa đủ lịch sử thì dùng mặc định.
- Given tôi đã mua 5 lần, đều gần lối đi khu giữa · When yêu cầu đề xuất ghế · Then MOD-18 nhận tín hiệu sở thích có trọng số lối đi cao và độ tin cậy > 0.

### US-AIM-025 — Tác động khuyến mãi
- **As an** Organizer, **I want** to simulate a promotion before activating it, **so that** I know its expected redemptions, cost and when the budget runs out.
- Diễn giải: what-if không kích hoạt chương trình; tối đa 15 chương trình một lần.
- Given chương trình nháp giảm 15% cho hạng B, ngân sách 50.000.000 VND · When chạy dự báo · Then thấy khoảng lượt dùng, vé tăng thêm, chi phí và ngày cạn ngân sách dự kiến; chương trình vẫn ở trạng thái nháp.

### US-AIM-026 — Hiệu quả giá vé
- **As an** Organizer, **I want** to know whether each tier's price is selling faster or slower than expected and what each price change did, **so that** I can propose a pricing policy change with evidence.
- Diễn giải: tư vấn ở mức hạng/khu; đổi giá vẫn ở MOD-07.
- Given hạng A đổi giá 2 lần · When mở tab Giá · Then thấy tác động từng lần đổi so với phản thực tế và độ co giãn có khoảng tin cậy hoặc "Chưa đủ dữ liệu".

### US-AIM-027 — Lấp đầy và số người có mặt
- **As an** Organizer, **I want** forecasts of final occupancy and expected attendance, **so that** I can plan gates and staff with the venue team.
- Diễn giải: lấp đầy bán và dự kiến có mặt là hai số khác nhau; ghế bảo trì không tính.
- Given 1.000 ghế, 20 ghế `MAINTENANCE`, 50 vé mời từ ghế `RESERVED` · When xem dự báo · Then lấp đầy tính trên 980 ghế, vé mời hiển thị riêng.

### US-AIM-028 — Giữ ghế liên tục, giao dịch và chuyển nhượng bất thường
- **As an** Operator, **I want** alerts for repeated seat holding, abnormal payments/refunds and suspicious transfer chains, **so that** I can stop seat camping and scalping early.
- Diễn giải: quy tắc có phiên bản, bằng chứng là danh sách event.
- Given một tài khoản giữ lại cùng 2 ghế 4 lần trong 30 phút không thanh toán · When bộ phát hiện chạy · Then có cảnh báo `REPEATED_HOLD` với 4 `event_id` làm bằng chứng.

### US-AIM-029 — Xử lý cảnh báo rủi ro
- **As an** Operator, **I want** to acknowledge, assign and resolve risk alerts with an outcome, **so that** every risk is handled and traceable.
- Diễn giải: hành động với khách làm ở module đích; cảnh báo nghiêm trọng quá hạn được leo thang.
- Given cảnh báo `HIGH` `OPEN` 16 phút chưa ai nhận · When job SLA chạy · Then Admin trực nhận thông báo leo thang; khi tôi resolve với `CONFIRMED` và tham chiếu hạn chế ở MOD-16, cảnh báo thành `RESOLVED`.

### US-AIM-030 — Theo dõi sai số
- **As an** Analyst, **I want** live error of each production model compared with its baseline, **so that** I notice when a model trained on simulated data fails on real sales.
- Diễn giải: hệ thống chỉ gắn cờ `DEGRADED` và thông báo; rollback do người quyết định.
- Given mô hình nhu cầu kém baseline 25% trong 14 ngày · When job giám sát chạy · Then mô hình có `health_status=DEGRADED` và tôi nhận thông báo đề xuất rollback.

### US-AIM-031 — Ước tính theo quy tắc khi chưa đủ dữ liệu
- **As an** Organizer, **I want** a rule-based estimate clearly labelled when there is not enough data for a model, **so that** I still get guidance without being misled about accuracy.
- Diễn giải: mọi họ có fallback tất định; không có đầu vào thì không trả số.
- Given hệ thống mới, chưa có version `PRODUCTION` · When xem dự báo nhu cầu · Then thấy khoảng ước tính có nhãn "Ước tính theo quy tắc" và mã quy tắc.

### US-AIM-032 — Báo cáo định kỳ
- **As an** Organizer, **I want** daily, weekly and monthly sales reports delivered automatically, **so that** my team does not have to compile them by hand.
- Diễn giải: lịch theo giờ Việt Nam; báo cáo là snapshot bất biến.
- Given định nghĩa `SALES_SUMMARY` lịch `WEEKLY` · When đến 06:00 thứ Hai · Then có run cho tuần trước và tôi nhận thông báo "Báo cáo sẵn sàng".

### US-AIM-033 — Xuất CSV, Excel, PDF
- **As an** Accountant, **I want** to export a revenue report to Excel or PDF, **so that** I can archive and share it with finance.
- Diễn giải: file đúng snapshot run, link tải ngắn hạn, có audit.
- Given run `REVENUE_SUMMARY` tháng 11 `SUCCEEDED` · When xuất `XLSX` · Then file có cùng tổng doanh thu với run, có watermark, link hết hạn sau 15 phút.

### US-AIM-034 — Dashboard ban tổ chức
- **As an** Organizer, **I want** one dashboard across all my events, **so that** I can compare sales, revenue, occupancy and check-in quickly.
- Diễn giải: số liệu phân tích theo một định nghĩa; ghi thời điểm dữ liệu.
- Given tổ chức có 4 sự kiện đang bán · When mở `/organizer/reports` · Then thấy KPI tổng và theo sự kiện kèm "Dữ liệu tính đến …".

### US-AIM-035 — Dashboard doanh thu cho kế toán
- **As an** Accountant, **I want** a revenue dashboard by event, tier, zone and channel, **so that** I can follow gross, discount, fee, refund and net revenue.
- Diễn giải: số liệu phân tích; đối soát chính thức vẫn ở MOD-08.
- Given tháng 12 có hoàn tiền một phần · When mở `/finance/reports` · Then doanh thu ròng = gộp − hoàn tiền thành công và tổng theo hạng khớp tổng chung.

### US-AIM-036 — Duyệt promotion mô hình qua trung tâm phê duyệt
- **As an** Admin, **I want** model promotion requests to appear in the shared approval inbox, **so that** I approve them with the same history and rejection reasons as other approvals.
- Diễn giải: AIM tạo approval request ở engine MOD-01 và phản ứng với kết quả.
- Given version `PENDING_APPROVAL` có approval request · When tôi duyệt trong hộp duyệt chung · Then version thành `PRODUCTION` sau khi AIM nhận `identity.approval.approved`.
