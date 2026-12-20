# Acceptance Testing (UAT) — V-TICKET 2.0

> **Dự kiến** — chưa có đợt UAT nào. Kiểm thử chấp nhận dùng `AC-<CODE>-NNN` dạng Given/When/Then đã định nghĩa trong `acceptance-criteria.md` của từng module; file này chỉ mô tả **quy trình**, không định nghĩa AC.
> Tổng hợp AC: [04-requirements/acceptance-criteria.md](../04-requirements/acceptance-criteria.md).

## 1. Vai trò trong UAT

| Vai trò dự án | Đại diện role nghiệp vụ | Trách nhiệm |
|---|---|---|
| Product Owner | — | Chốt danh sách AC trong phạm vi đợt, quyết định chấp nhận/không chấp nhận lỗi tồn đọng |
| Người kiểm thử nghiệp vụ | CUSTOMER, ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN (tài khoản test riêng mỗi role) | Thực hiện kịch bản theo AC, ghi kết quả + bằng chứng |
| QA | — | Chuẩn bị dữ liệu, môi trường, theo dõi lỗi, xác nhận sửa lỗi |
| Developer | — | Sửa lỗi, không tự đánh dấu AC đạt |
| Người hướng dẫn / mentor | — | Ký xác nhận cuối đợt (đề tài thực tập) |

## 2. Quy trình

```mermaid
flowchart LR
    A["Chọn AC trong phạm vi đợt"] --> B["Chuẩn bị môi trường + seed"]
    B --> C["Kiểm tra entry criteria"]
    C --> D["Thực hiện theo Given/When/Then"]
    D --> E{"Đạt?"}
    E -- "Có" --> F["Ghi bằng chứng"]
    E -- "Không" --> G["Tạo lỗi, gắn AC + mức độ"]
    G --> H["Sửa + kiểm lại"]
    H --> D
    F --> I["Tổng hợp + ký xác nhận"]
```

| Bước | Nội dung | Đầu ra |
|---|---|---|
| 1 | PO chọn AC theo phạm vi milestone ([milestones](../17-planning/milestones.md)); thứ tự theo 5 phase: Phase 1 nền tảng quản lý (tài khoản, phê duyệt, sự kiện, sơ đồ), Phase 2 mua vé, chống bán trùng, check-in, hoàn tiền, hỗ trợ khách; Phase 3 tối ưu chỗ ngồi; Phase 4 Recovery, định giá động, bán lại, công bằng; Phase 5 mô phỏng tất định, LAB, TTM | Danh sách AC của đợt |
| 2 | QA dựng môi trường `staging` (AC chức năng) hoặc dùng báo cáo từ `perf-lab` (AC hiệu năng/concurrency), seed tất định (seed ghi lại), tạo tài khoản test cho 10 role với scope đúng (Organization, Venue, Assigned) | Môi trường sẵn sàng |
| 3 | Kiểm entry criteria (§3) | Biên bản bắt đầu |
| 4 | Người kiểm thử thực hiện từng AC: thiết lập **Given**, thao tác **When**, quan sát **Then** trên UI và (khi AC yêu cầu) xác minh dữ liệu do QA truy vấn | Kết quả + bằng chứng |
| 5 | Lỗi ghi theo mức Critical/High/Medium/Low ([test-strategy §7](test-strategy.md)) | Danh sách lỗi |
| 6 | Kiểm lại sau sửa, chạy lại E2E liên quan | Cập nhật kết quả |
| 7 | Tổng hợp, ký xác nhận (§5) | Biên bản UAT |

Với AC liên quan concurrency/hiệu năng (ví dụ không bán trùng khi nhiều người cùng chọn), bằng chứng là báo cáo từ [concurrency-testing](concurrency-testing.md)/[performance-testing](performance-testing.md) kèm commit SHA — không kiểm bằng thao tác tay.

## 3. Entry / exit criteria

| | Tiêu chí |
|---|---|
| Entry | E2E critical đạt; concurrency suite đạt; không lỗi Critical mở; AC trong phạm vi đã được PO chốt và không còn mâu thuẫn với BR/permission |
| Exit | 100% AC phạm vi được thực hiện; 0 lỗi Critical/High mở; lỗi Medium/Low còn lại có quyết định chấp nhận của PO ghi trong biên bản |

## 4. Mẫu ghi kết quả

| AC | Role thực hiện | Môi trường / commit | Kết quả | Bằng chứng | Lỗi liên quan | Ghi chú |
|---|---|---|---|---|---|---|
| `AC-<CODE>-NNN` | Ví dụ: CUSTOMER | `staging` / `<sha>` | Chưa thực hiện | Ảnh, video, trace, truy vấn | — | — |

Quy tắc: chỉ ghi **Đạt** khi có bằng chứng; không ghi kết quả dự đoán. Kết quả đợt UAT được tóm tắt vào [PROGRESS.md](../../../PROGRESS.md) và [Worklog.md](../../../Worklog.md).

## 5. Ký xác nhận

| Vai trò | Họ tên | Quyết định | Ngày |
|---|---|---|---|
| Product Owner | | Chấp nhận / Chấp nhận có điều kiện / Không chấp nhận | |
| QA | | Xác nhận kết quả kiểm thử đầy đủ | |
| Mentor | | Xác nhận | |

## 6. Liên kết

[e2e-testing](e2e-testing.md) · [user-story-catalog](../04-requirements/user-story-catalog.md) · [definition-of-done](../17-planning/definition-of-done.md)
