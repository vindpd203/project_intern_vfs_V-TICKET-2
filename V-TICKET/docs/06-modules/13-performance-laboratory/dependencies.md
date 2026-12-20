# Dependencies — MOD-13 Simulation & Performance Laboratory (LAB)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md). LAB là module **xuyên suốt**: phụ thuộc hạ tầng (MOD-14) và
> "phụ thuộc kiểm thử" vào mọi module được đo (SUT) — không module nghiệp vụ nào phụ thuộc vào LAB lúc chạy.

## 1. Sơ đồ

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"auth, RBAC, engine phê duyệt (sync + identity.approval.*)"| LAB["MOD-13 LAB"]
    OPS["MOD-14 OPS"] -->|"môi trường, CI, metrics, allowlist, điều khiển relay/job"| LAB
    LAB -.->|"tải k6 (HTTP/WS) trong môi trường test"| BKG["MOD-04 BKG"]
    LAB -.->|"tải spike"| WRM["MOD-05 WRM"]
    LAB -.->|"thanh toán/hoàn tiền đồng thời, điều khiển cổng mô phỏng"| PAY["MOD-08 PAY"]
    LAB -.->|"check-in tải (bước 2), truy vấn vé trùng"| TKT["MOD-09 TKT"]
    LAB -.->|"hủy sự kiện tổng hợp (FEAT-LAB-015)"| EVT["MOD-02 EVT"]
    LAB -.->|"gợi ý ghế cho persona nhóm"| REC["MOD-18 REC"]
    LAB -->|"lab.run.correctness_violated, lab.run.*"| NTF["Notification Center MOD-14"]
    LAB -.->|"điều tra bằng chứng"| TTM["MOD-20 TTM"]
    LAB -.->|"benchmark hàm thuần"| ALG["MOD-06 SSA / MOD-15 GSO / MOD-12 RCV matching"]
    LAB -.->|"benchmark + kiểm tra tất định"| TWN["MOD-19 TWN"]
    LAB -->|"lab.run.completed"| CI["CI GitHub Actions / MOD-14"]
```

## 2. Upstream

| Module / Hệ thống | Cần gì | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Xác thực user, role assignment; service account `lab-runner`; **engine phê duyệt** (tạo/rút approval request `LAB_RUN`, event `identity.approval.approved`/`rejected`) | Sync + Async | 401/403; engine lỗi → không tạo được run destructive trên môi trường dùng chung (503, run không được tạo) | Chạy trên môi trường tạm (không cần duyệt) |
| MOD-14 OPS | Docker Compose môi trường `perf-lab` (kể cả `--scale` cho FEAT-LAB-014), Testcontainers trong CI, endpoint metrics SUT, file cấu hình allowlist, cờ `APP_ENV`, cờ tạm dừng outbox relay/job worker chỉ có ở môi trường test (`QUEUE_BACKLOG`), Notification Center (gửi thông báo từ event `lab.run.*`) | Hạ tầng | Không lấy được metric SUT → run vẫn chạy, `metadata_complete` có thể false | Thu metric tối thiểu từ k6 |
| Repo Git | Script k6/benchmark, seed script | Tĩnh | Hash script không khớp → runner từ chối chạy (`FAILED` `SCRIPT_HASH_MISMATCH`) | Không |
| Module SUT (BKG, WRM, PAY, TKT, EVT) | Endpoint API, truy vấn kiểm tra invariant và bộ đếm tính đúng (SQL chỉ-đọc do module sở hữu cung cấp/duyệt — FEAT-LAB-016) | Qua mạng / DB chỉ-đọc trong môi trường test | Không chạy được truy vấn → `INCONCLUSIVE` | Không |
| MOD-06 SSA, MOD-15 GSO, MOD-19 TWN, MOD-12 RCV | Thư viện thuần + version | In-process trong runner | Exception → kết quả lỗi cho thuật toán đó | Các thuật toán khác vẫn ghi |
| MOD-08 PAY | Điều khiển thử nghiệm của cổng thanh toán mô phỏng (ADR-013: độ trễ, tỷ lệ thất bại, gửi trùng, đảo thứ tự) chỉ có ở môi trường test; luồng hoàn tiền hàng loạt | Qua mạng trong môi trường test | Không có điều khiển → 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` / `FAILED` | Bỏ persona `PAYMENT_FAILER` và fault cổng |
| MOD-02 EVT | API hủy sự kiện/suất diễn (dùng bởi tài khoản tổng hợp) | Qua mạng trong môi trường test | Hủy lỗi → `FAILED` (`BUSINESS_PRECONDITION_FAILED`) | Không |
| MOD-06 SSA / MOD-18 REC | Gợi ý ghế cho persona `GROUP_BUYER` | Qua mạng trong môi trường test | Gợi ý lỗi → persona chọn tay | Chọn tay |
| MOD-20 TTM | Timeline giao dịch để điều tra bằng chứng vi phạm (trong môi trường test) | Liên kết UI | Không có → xem bằng chứng dạng danh sách ID | Không |

## 3. Downstream

| Bên nhận | Nhận gì | Kiểu | Ảnh hưởng khi LAB lỗi |
|---|---|---|---|
| CI / MOD-14 | `lab.run.completed` (verdict, regressions) | Async | PR không có bình luận benchmark; không chặn merge (gate là cảnh báo ở bước 1 của Phase 5) |
| Notification Center MOD-14 | `lab.run.*`, `lab.run.correctness_violated` (render theo template của LAB) | Async | Không có thông báo; trạng thái vẫn xem được trên UI |
| ADR (18-decisions) | Báo cáo làm bằng chứng (ADR-008, ADR-012) | Thủ công | ADR giữ trạng thái Proposed đến khi có bằng chứng |
| PROGRESS / báo cáo cuối | Báo cáo Markdown | Thủ công | — |

## 4. Events

| Hướng | Event |
|---|---|
| Published | `lab.run.completed` (canonical); nội bộ `lab.run.created/approved/rejected/started/cancelled/failed`, `lab.run.correctness_violated` (v2) |
| Consumed | `identity.approval.approved`, `identity.approval.rejected` (MOD-01, `subject_type=LAB_RUN`); `simulation.run.completed` (tùy chọn, kiểm tra tất định khi benchmark engine TWN trong môi trường test) |

## 5. Lan truyền lỗi và cô lập

- LAB không chạy ở production → lỗi LAB không thể ảnh hưởng khách thật.
- Trong môi trường dùng chung, run phá hủy cần duyệt (BR-LAB-013) và khóa môi trường (BR-LAB-008) để lỗi do test không lan sang người dùng khác của môi trường.
- Dữ liệu tổng hợp gắn `lab_dataset_id` để purge chính xác (BR-LAB-002, BR-LAB-020).
