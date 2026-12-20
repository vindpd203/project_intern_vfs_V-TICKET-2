# Module Dependencies — V-TICKET 2.0

> Đồ thị phụ thuộc giữa 20 module. **Đề xuất** — kiểm chứng khi khởi tạo bằng luật lint import (ví dụ `eslint-plugin-boundaries` hoặc `dependency-cruiser`).
> Context map chi tiết (OHS, ACL, Conformist): [bounded-context.md](../08-system-design/bounded-context.md). Phụ thuộc trong từng module: `NN-*/dependencies.md`.

## 1. Quy ước

| Ký hiệu | Ý nghĩa |
|---|---|
| `A --> B` | **Sync**: A gọi service interface của B trong cùng process (hoặc thư viện thuần B) |
| `A -->` có nhãn "tùy chọn" | Sync qua port có adapter mặc định (fallback) — A vẫn chạy khi B chưa được xây (P1/P2) |
| `A -.-> B` | **Async**: A tiêu thụ domain event do B publish (qua outbox) |

Phụ thuộc ngầm của **mọi** module, không vẽ để đồ thị đọc được: MOD-01 ACC (guard xác thực, `AuthPrincipal`) và MOD-14 OPS (logger, jobs, outbox relay, health, migration).

## 2. Đồ thị

```mermaid
flowchart TB
    subgraph F["F. Engineering"]
        LAB["M19 LAB"]
        OPS["M20 OPS"]
    end
    subgraph E["E. Simulation & Recovery"]
        TWN["M16 TWN"]
        RCV["M17 RCV"]
        TTM["M18 TTM"]
    end
    subgraph C["C. Commerce & Finance"]
        PRC["M09 PRC"]
        PAY["M10 PAY"]
        TKT["M11 TKT"]
        RSL["M12 RSL"]
    end
    subgraph B["B. Booking & Distribution"]
        BKG["M04 BKG"]
        WRM["M05 WRM"]
        SSA["M06 SSA"]
        GSO["M07 GSO"]
        FAE["M08 FAE"]
    end
    subgraph D["D. Intelligence"]
        AIM["M13 AIM"]
        FRG["M14 FRG"]
        REC["M15 REC"]
    end
    subgraph A["A. Core Management"]
        ACC["M01 ACC"]
        EVT["M02 EVT"]
        MAP["M03 MAP"]
    end

    EVT --> MAP
    BKG --> EVT
    BKG --> MAP
    BKG --> WRM
    BKG --> SSA
    BKG --> GSO
    BKG -->|"tùy chọn P1"| PRC
    BKG -->|"tùy chọn P1"| FAE
    BKG -->|"tùy chọn P1"| REC
    WRM --> EVT
    FAE --> EVT
    GSO --> SSA
    REC --> SSA
    REC -->|"tùy chọn P2"| AIM
    FRG --> SSA
    FRG --> MAP
    FRG -->|"tùy chọn P2"| AIM
    PRC --> EVT
    PRC -->|"tùy chọn P2"| AIM
    PAY --> BKG
    TKT --> BKG
    TKT --> EVT
    RSL --> TKT
    RSL --> PAY
    RSL --> EVT
    TWN --> SSA
    TWN --> GSO
    TWN --> MAP
    TWN --> EVT
    TWN --> BKG
    RCV --> BKG
    RCV --> TKT
    RCV --> PAY
    RCV --> TWN
    RCV --> GSO
    RCV --> EVT
    TTM --> BKG
    TTM --> PAY
    TTM --> TKT
    LAB --> TWN
    LAB --> SSA
    LAB --> GSO

    EVT -.-> MAP
    BKG -.-> PAY
    BKG -.-> EVT
    TKT -.-> BKG
    TKT -.-> PAY
    WRM -.-> EVT
    WRM -.-> FAE
    PRC -.-> BKG
    PRC -.-> AIM
    AIM -.-> BKG
    AIM -.-> FRG
    FRG -.-> BKG
    RCV -.-> EVT
    RCV -.-> PAY
```

## 3. Danh sách cạnh

### 3.1. Sync

| Từ | Tới | Dữ liệu/dịch vụ | Bắt buộc |
|---|---|---|---|
| EVT | MAP | Kiểm tra `seat_map_version` `PUBLISHED` khi gán cho performance | Có |
| BKG | EVT | Trạng thái performance (`ON_SALE`), `event_policies` (hold TTL, max vé), `ticket_tiers` | Có |
| BKG | MAP | Hình học ghế để sinh `performance_seats` | Có |
| BKG | WRM | Xác minh admission token khi tạo hold | Có (khi phòng chờ bật cho suất diễn) |
| BKG | SSA, GSO | Gọi thư viện với snapshot ghế do BKG cung cấp | Có |
| BKG | PRC | Báo giá, price lock | Tùy chọn — fallback giá niêm yết của `ticket_tiers` |
| BKG | FAE | Kiểm tra quota/điều kiện presale | Tùy chọn — fallback không giới hạn quota |
| BKG | REC | Gợi ý + giải thích trên snapshot | Tùy chọn |
| WRM, FAE, PRC | EVT | Lịch mở bán, sự kiện, hạng vé | Có |
| GSO, REC, FRG | SSA | Primitive hình học/kề nhau/chấm điểm dùng chung | Có |
| FRG | MAP | Hình học cho snapshot phân mảnh | Có |
| REC, FRG, PRC | AIM | Dự báo/trọng số cá nhân hóa | Tùy chọn (P2) |
| PAY | BKG | Số tiền và trạng thái đơn khi tạo thanh toán | Có |
| TKT | BKG, EVT | Order items, performance cho check-in | Có |
| RSL | TKT, PAY, EVT | Khóa/chuyển vé, thanh toán, chính sách giá trần | Có |
| TWN | SSA, GSO, MAP, EVT, BKG | Thư viện allocation; snapshot sơ đồ/chính sách; snapshot tồn kho **ẩn danh** (ACL, ghi sang `sim`) | Có |
| RCV | BKG, TKT, PAY, TWN, GSO, EVT | Recovery hold, khóa/phát hành lại vé, yêu cầu hoàn tiền, dry-run, matching, thông tin suất diễn | Có |
| TTM | BKG, PAY, TKT | Thực thi giao dịch bù trừ qua API của module sở hữu (không ghi thẳng bảng) | Có |
| LAB | TWN, SSA, GSO | Chạy mô phỏng và benchmark thuật toán | Có |

### 3.2. Async (event)

| Consumer | Producer | Event | Phản ứng |
|---|---|---|---|
| EVT | MAP | `venue.seat_map_version.published` | Cho phép chọn version cho performance |
| BKG | PAY | `payment.payment.succeeded`, `payment.payment.failed` | Đơn `PAID` / hold về `ACTIVE` hoặc `EXPIRED` |
| BKG | EVT | `catalog.performance.sales_paused`, `catalog.performance.cancelled` | Chặn hold mới |
| TKT | BKG | `booking.order.paid` | Phát hành vé |
| TKT | PAY | `payment.refund.succeeded` | Thu hồi vé (`REVOKED`) |
| WRM | EVT | `catalog.performance.sales_opened` | Bắt đầu admission |
| WRM | FAE | `access.draw.completed` | Xếp thứ tự admission theo kết quả lottery |
| PRC | BKG | `booking.order.paid` | Tốc độ bán cho giá động |
| PRC | AIM | `ml.model.promoted` | Dùng mô hình dự báo mới |
| AIM | BKG | Event booking (ẩn danh hóa) | Dữ liệu huấn luyện |
| AIM | FRG | Snapshot phân mảnh (batch export) | Đặc trưng huấn luyện |
| FRG | BKG | `booking.hold.created`, `booking.order.paid`, `booking.hold.released` | Cập nhật snapshot phân mảnh |
| RCV | EVT | `catalog.performance.cancelled`, `catalog.performance.postponed` | Mở incident |
| RCV | PAY | `payment.refund.succeeded`, `payment.refund.failed` | Theo dõi tiến độ thực thi phương án |

TTM đọc toàn bộ `domain_events` (shared kernel) — không đăng ký từng event nên không vẽ.

## 4. Quy tắc phân tầng

| # | Quy tắc | Kiểm chứng |
|---|---|---|
| L-01 | Đồ thị **sync** không có chu trình. Chiều ngược lại chỉ được đi bằng event (ví dụ PAY → BKG sync, BKG ⇠ PAY async) | Lint import + review |
| L-02 | Lõi thư viện allocation (SSA, GSO, phần thuật toán của FRG/REC) là hàm thuần: **không** phụ thuộc BKG hay module stateful nào, không import `@nestjs/*`, `@prisma/*` ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) | Lint |
| L-03 | Module allocation không gọi BKG để lấy snapshot; caller (BKG, TWN, RCV, LAB) truyền snapshot vào | Review |
| L-04 | Chỉ module sở hữu ghi bảng của mình (AP-01); TTM/RCV thay đổi dữ liệu module khác qua API của module đó | Review + DB grant theo schema khi khả thi |
| L-05 | TWN/LAB chỉ ghi schema `sim`/`lab` (INV-012); đọc dữ liệu vận hành qua snapshot ẩn danh | DB role `vticket_sim`, `vticket_lab` |
| L-06 | Module MVP không phụ thuộc **bắt buộc** vào module P1/P2; phụ thuộc như vậy phải qua port có adapter mặc định | Review khi lập kế hoạch sprint |
| L-07 | OPS không phụ thuộc module nghiệp vụ nào | Lint |
| L-08 | MAP không gọi EVT. `venues` thuộc EVT ([domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)); MAP chỉ lưu `venue_id` làm tham chiếu (FK DB) để tránh chu trình EVT ↔ MAP | Review |

## 5. Thứ tự xây dựng suy ra

Thứ tự topo theo cạnh sync bắt buộc, lọc theo ưu tiên:

| Bước | Module | Ghi chú |
|---|---|---|
| 0 | OPS (CI, Docker, migration), shared kernel (outbox, audit, idempotency) | Nền cho mọi thứ — M1 |
| 1 | ACC | |
| 2 | MAP | |
| 3 | EVT | Cần MAP |
| 4 | SSA → GSO | Thư viện thuần; có thể làm song song với 1–3 (PoC-04/05) |
| 5 | WRM | Cần EVT |
| 6 | BKG | Cần EVT, MAP, WRM, SSA, GSO; port PRC/FAE/REC dùng adapter mặc định |
| 7 | PAY | Cần BKG |
| 8 | TKT | Cần BKG |
| 9 | TWN | Cần thư viện allocation, MAP, EVT, BKG (snapshot) |
| 10 | RCV | Cần BKG, TKT, PAY, TWN, GSO |
| 11 | LAB | Xuyên suốt; benchmark từng phần ngay khi thành phần sẵn sàng |
| P1 | FAE, PRC, REC, TTM | Thay adapter mặc định trong BKG |
| P2 | AIM, FRG, RSL | AIM trước FRG/PRC giá động |

Lộ trình theo phase: [roadmap.md](../17-planning/roadmap.md), [dependencies.md](../17-planning/dependencies.md).
