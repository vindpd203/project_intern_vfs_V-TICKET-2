# 14 REMEDIATION ROADMAP

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

Ước lượng cho tài liệu, không cam kết lịch. PO duyệt ADR, dev phụ trách DoR, QA duyệt oracle, Operator duyệt phục hồi. Ưu tiên P0 trước khi dùng kết quả liên quan.
## Must Fix Before Development

| Task | Phase | Files | Priority | Effort | Dependency | Expected Result |
|---|---|---|---|---|---|---|
| VT-P567-003 Gate outbox chưa thống nhất | 5 | 17-planning/dependencies.md | P1 | M | D-VS-01 | Một bảng duy nhất nêu người duyệt, thứ tự và điều kiện dừng |
| VT-P567-005 Thiếu bước RED theo task | 5 | 17-planning/product-backlog.md | P1 | S | DoR, TC | Reviewer tái hiện RED và GREEN trên DB riêng từ mô tả |


## Must Fix Before Testing

| Task | Phase | Files | Priority | Effort | Dependency | Expected Result |
|---|---|---|---|---|---|---|
| VT-P567-007 Oracle bỏ sót hold rỗng | 6 | 14-testing/concurrency-testing.md | P0 | M | data-model BKG, C16/C20 | Hai hold đứng hợp lệ không báo trùng, hold rỗng bị phát hiện, retry scan không thêm dòng |
| VT-P567-006 PASS trái nhau | 6 | 14-testing/performance-testing.md | P1 | S | PoC-01 | 1×201 + 9998×409 + 1×503 fail C01 ở mọi tài liệu |
| VT-P567-008 Sai hướng gap | 6 | 11-algorithms/algorithm-overview.md | P1 | S | benchmark-strategy | Ví dụ min cho +20%, opt 0 không chia, timeout không ghi optimal |
| VT-P567-014 Chưa tái lập phép đo WS | 6 | 14-testing/performance-testing.md | P1 | M | ADR-019 | Replay có batch chậm tăng p95 tương ứng và nêu số mẫu mất |


## Must Fix Before Deployment

| Task | Phase | Files | Priority | Effort | Dependency | Expected Result |
|---|---|---|---|---|---|---|
| VT-P567-002 Log thư chứa token | 7 | 16-devops/ci-cd.md | P0 | S | SEC, smoke | Ép lỗi với thư giả, artifact và console không chứa địa chỉ hoặc link |
| VT-P567-001 Kiểm vé quá sớm | 7 | 16-devops/backup-recovery.md | P0 | M | INV-002, R5 | Fixture PAID chưa vé qua tiền kiểm, vé trùng bị chặn, chỉ mở sau đối soát |
| VT-P567-009 Khóa triển khai không thống nhất | 7 | 06-modules/14-infrastructure-devops/validations.md | P1 | M | ADR-011 | Demo thiếu khóa phải dừng, restart đúng khóa giữ token hợp lệ |
| VT-P567-012 Hai chính sách PITR | 7 | 16-devops/deployment.md | P1 | M | NFR-014, bucket | Drill có mốc commit, phục hồi, RPO/RTO đo và phê duyệt |
| VT-P567-011 Nhầm probe và hành động | 7 | 16-devops/monitoring.md | P1 | M | ADR-022 | Diễn tập live 200 ready 503 không restart vòng lặp, DB lên và kiểm invariant trước mở |


## Should Improve

| Task | Phase | Files | Priority | Effort | Dependency | Expected Result |
|---|---|---|---|---|---|---|
| VT-P567-004 Tiền nhiệm cùng sprint | 5 | 17-planning/sprint-planning.md | P2 | S | backlog §6.3 | Duyệt topo 70 nút, không nhận task còn cạnh mở |
| VT-P567-010 Trạng thái pipeline cũ | 7 | 16-devops/ci-cd.md | P2 | S | ci.yml | Đối chiếu needs và trigger, mô tả đúng tác động từng job fail |
| VT-P567-013 Thiếu ánh xạ run | 6 | 14-testing/test-strategy.md | P2 | S | CI report | Truy từ AC-OPS-001 tới assertion và log đã lọc của một run |

## Future Enhancement

Sau MVP, chỉ cân nhắc mở rộng nhiều host trong 16-devops/infrastructure.md §6 nếu L2/L6 cho thấy nút thắt. P4 tùy chọn, M để đánh giá, không tính là lỗi. Giữ Compose, hoãn orchestration, tracing phân tán và Redis đến khi có số liệu.
