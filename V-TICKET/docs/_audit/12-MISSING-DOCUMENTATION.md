# 12 MISSING DOCUMENTATION

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## 14 bổ sung trong file hiện hữu

Không cần thêm file nguồn. Mỗi dòng là nội dung tối thiểu trước gate của phase tương ứng, P2 có thể cải tiến song song. Xem 13 cho phản ví dụ và phương án thay thế.
| Issue | Priority | Trước gate | File và mục | Nội dung cần bổ sung |
|---|---|---|---|---|
| VT-P567-001 | P0 | 7 | 16-devops/backup-recovery.md §5–7 | Kiểm tối đa một theo ghế và item, replay cô lập, đối soát WF15 rồi kiểm đúng một khi hoàn tất |
| VT-P567-002 | P0 | 7 | 16-devops/ci-cd.md §Nghiệm thu | Quy định sink thư cô lập, log theo allowlist, cấm xuất body cả khi lỗi |
| VT-P567-003 | P1 | 5 | 17-planning/dependencies.md §5 | PO ghi riêng gate thiết kế trước S2 và gate lag sau PoC, đồng bộ ADR-018/020 |
| VT-P567-004 | P2 | 5 | 17-planning/sprint-planning.md §3 | Chốt kiểm DoR khi kéo task, hiển thị blocked đến DoD tiền nhiệm |
| VT-P567-005 | P1 | 5 | 17-planning/product-backlog.md §6.3 | Thêm mẫu AC, file, seed, lệnh, RED đúng lỗi, GREEN, refactor và review cho task sắp lấy |
| VT-P567-006 | P1 | 6 | 14-testing/performance-testing.md §7 L1 | Tách C01 nghiêm ngặt và stress L6, yêu cầu barrier cùng log overlap |
| VT-P567-007 | P0 | 6 | 14-testing/concurrency-testing.md §3 | LEFT JOIN và coalesce tổng, tách khu đứng, kiểm scan_id và refund theo trạng thái |
| VT-P567-008 | P1 | 6 | 11-algorithms/algorithm-overview.md §Optimality gap | Tách min/max, bound/optimal và gap tuyệt đối khi opt 0 |
| VT-P567-009 | P1 | 7 | 06-modules/14-infrastructure-devops/validations.md §1 | Thống nhất profile và khóa bắt buộc demo, kiểm rotation kid và từ chối khi thiếu |
| VT-P567-010 | P2 | 7 | 16-devops/ci-cd.md §1–3 và cuối | Tách job hiện có, run đã chạy và gate release, chọn rõ docs có chặn không |
| VT-P567-011 | P1 | 7 | 16-devops/monitoring.md §5–8 | Ghi rõ probe, người xử lý, cô lập DB, bước phục hồi và tiêu chí mở lại cho RB-03/04 |
| VT-P567-012 | P1 | 7 | 16-devops/deployment.md §6.6 | Chọn RPO demo, kho ngoài host, WAL nếu giữ 15 phút, thử mất host |
| VT-P567-013 | P2 | 6 | 14-testing/test-strategy.md §4 | Nối TC với tên test, SHA, kết quả, defect và lần chạy lại |
| VT-P567-014 | P1 | 6 | 14-testing/performance-testing.md §7 L3 | Gắn trace theo epoch và seq, ghi sai số clock, batch, mất mẫu và dropped iterations |
