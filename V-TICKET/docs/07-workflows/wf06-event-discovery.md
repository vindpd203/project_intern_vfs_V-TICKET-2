# WF-GEN-006 — Tìm kiếm và khám phá sự kiện (spec WF06)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M02 2.1, M11 11.2](../04-requirements/product-specification-v2.md) (WF06) · ánh xạ: [spec-v2-mapping.md §2, §7](../04-requirements/spec-v2-mapping.md) · trạng thái sự kiện và suất diễn: [domain-model.md §3.1, §3.2](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-02 workflows](../06-modules/02-event-management/workflows.md), [MOD-11 workflows](../06-modules/11-ai-machine-learning/workflows.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-006 = spec **WF06** |
| Module | MOD-02 EVT (danh mục công khai, tìm kiếm, chi tiết, yêu thích, theo dõi, đăng ký nhận thông báo mở bán) · MOD-11 AIM (gợi ý sự kiện, sự kiện tương tự) · hỗ trợ: MOD-07 PRC (giá hiển thị "giá từ"), MOD-14 OPS (Notification Center), MOD-01 ACC (consent cá nhân hóa, đăng nhập) |
| Phase | Phase 1 — danh mục, tìm kiếm, lọc, chi tiết (MOD-02). Phase 5 — gợi ý cá nhân hóa và sự kiện tương tự (MOD-11); trước Phase 5 khối gợi ý dùng danh sách phổ biến/sắp diễn ra không cá nhân hóa |
| Actor | ROLE-01 Guest (xem, tìm kiếm, lọc, chia sẻ); ROLE-02 Customer (thêm: yêu thích, theo dõi ban tổ chức, đăng ký nhận thông báo mở bán, gợi ý cá nhân hóa khi có consent) |
| Trigger | Người dùng mở trang chủ `/` hoặc `/events`, nhập từ khóa, chọn bộ lọc, mở link chia sẻ `/events/:eventSlug` |
| Input | `q` (từ khóa), khoảng ngày, khoảng giá, danh mục, tỉnh/thành, địa điểm, sắp xếp (ngày gần nhất, giá thấp nhất, mới công bố), `cursor`, `limit ≤ 50` |
| Preconditions | Sự kiện đã `PUBLISHED` ([WF-GEN-003](wf03-event-creation-review.md)); với gợi ý cá nhân hóa: Customer đã đăng nhập và bật consent ở MOD-01 |
| Output / Postconditions | Danh sách/chi tiết sự kiện đúng trạng thái; bản ghi yêu thích/theo dõi/đăng ký thông báo (Customer); người dùng được dẫn tới phòng chờ ([WF-GEN-007](wf07-waiting-room.md)) hoặc trang chọn ghế ([WF-GEN-008](wf08-manual-seat-selection.md)) |
| Portal | Customer Portal: SCR-EVT-016 (trang chủ `/`), SCR-EVT-001 (danh sách, tìm kiếm), SCR-EVT-002 (chi tiết), SCR-EVT-017 (`/me/events`: yêu thích, theo dõi, đăng ký thông báo), SCR-AIM-011 (khối "Gợi ý cho bạn"), SCR-PRC-008 (bảng giá công khai của suất) · Admin Portal: SCR-EVT-019 (danh mục, sự kiện nổi bật) |

## 2. Các bước chính

1. **Trang chủ.** SCR-EVT-016 gọi API-EVT-042 lấy các bộ sưu tập: nổi bật (Admin chọn, ≤ 12), đang mở bán, sắp mở bán, sắp diễn ra, theo địa điểm (FEAT-EVT-017, BR-EVT-036) và khối gợi ý (bước 5).
2. **Tìm kiếm và lọc.** API-EVT-014 `GET /catalog/events` (không cần đăng nhập; FEAT-EVT-018, BR-EVT-037: từ khóa 2..100 ký tự so khớp không dấu trên tiêu đề, nghệ sĩ, địa điểm; lọc ngày, giá, danh mục API-EVT-056, tỉnh/thành, địa điểm; sắp xếp `relevance`/`startAt`/`priceAsc`/`priceDesc`/`newest`) trả `slug`, tiêu đề, ảnh bìa, địa điểm, tỉnh/thành, suất đầu tiên, `minPriceVnd`, `salesState`; phân trang cursor; cache công khai 30 giây. Chỉ sự kiện ở trạng thái công khai được trả về (bảng §5, BR-EVT-036).
3. **Xem chi tiết.** API-EVT-015 trả sự kiện, các suất (`status`, `salesState`, `nextPhaseStartsAt`, `soldOut`), hạng vé + giá, văn bản chính sách hoàn tiền, thông báo hoãn nếu có. `soldOut` là **thuộc tính dẫn xuất** (không còn ghế `AVAILABLE`), không phải trạng thái suất diễn. Bảng giá chi tiết của suất đọc từ MOD-07 (SCR-PRC-008, API-PRC-008).
4. **Tương tác (Customer).** Yêu thích sự kiện → `event_favorites` (API-EVT-044..046); theo dõi ban tổ chức → `event_follows` (API-EVT-047..049) — FEAT-EVT-019, BR-EVT-038; đăng ký nhận thông báo mở bán của suất/đợt → `sale_subscriptions` (API-EVT-050..052, FEAT-EVT-020, BR-EVT-039). Customer quản lý tại SCR-EVT-017. Guest bấm các nút này được chuyển tới đăng nhập ([WF-GEN-001](wf01-account-registration.md)) rồi quay lại. Chia sẻ: link `/events/:eventSlug` kèm thẻ Open Graph render phía server (không chứa dữ liệu cá nhân — BR-EVT-060).
5. **Gợi ý.** Customer có consent → API-AIM-019 (gợi ý cá nhân hóa từ mô hình `PRODUCTION`, chỉ tư vấn — BR-AIM-001). Guest hoặc không consent → API-AIM-020 (phổ biến, không cá nhân hóa). Trang chi tiết hiển thị "sự kiện tương tự" (API-AIM-026). Gợi ý loại bỏ sự kiện không `PUBLISHED` (hoặc trạng thái bán sau đó), đã hủy, đã qua, hết ghế (BR-AIM-018).
6. **Thông báo mở bán.** Khi MOD-02 phát `catalog.sales_phase.opened`, Notification Center (FEAT-OPS-027) gửi thông báo cho các `sale_subscriptions` khớp suất/đợt; khi `catalog.event.published`, gửi cho người theo dõi ban tổ chức (theo `notification_preferences` của MOD-01).
7. **Đi tới mua vé.** Bấm "Mua vé" ở suất `ON_SALE`: nếu suất có `queue_rooms` đang mở → [WF-GEN-007](wf07-waiting-room.md); không → trang chọn ghế [WF-GEN-008](wf08-manual-seat-selection.md). Suất `SCHEDULED` hiển thị đếm ngược tới `nextPhaseStartsAt` và nút đăng ký nhận thông báo.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor U as Guest hoặc Customer
    participant FE as Customer Portal
    participant EVT as MOD-02 EVT
    participant PRC as MOD-07 PRC
    participant AIM as MOD-11 AIM
    participant ACC as MOD-01 ACC
    participant NOTI as MOD-14 Notification Center
    U->>FE: Mở trang chủ, nhập từ khóa, chọn bộ lọc
    FE->>EVT: API-EVT-014 catalog events
    EVT-->>FE: Danh sách công khai, salesState, minPriceVnd, nextCursor
    par Khối gợi ý
        alt Customer có consent
            FE->>AIM: API-AIM-019 gợi ý cá nhân hóa
        else Guest hoặc không consent
            FE->>AIM: API-AIM-020 sự kiện phổ biến
        end
        AIM-->>FE: Danh sách đã lọc theo BR-AIM-018
    end
    FE->>EVT: API-EVT-042 bộ sưu tập trang chủ
    U->>FE: Mở chi tiết sự kiện
    FE->>EVT: API-EVT-015 chi tiết theo slug
    EVT-->>FE: Suất diễn, hạng vé, chính sách, soldOut
    FE->>PRC: API-PRC-008 giá của suất
    PRC-->>FE: Giá hiện hành theo hạng
    U->>FE: Đăng ký nhận thông báo mở bán
    FE->>ACC: Kiểm tra phiên đăng nhập
    FE->>EVT: API-EVT-050 lưu sale_subscriptions
    Note over EVT,NOTI: Khi đợt mở bán bắt đầu
    EVT-->>NOTI: catalog.sales_phase.opened
    NOTI-->>U: Thông báo đã mở bán
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Người dùng mở trang chủ hoặc tìm kiếm"] --> B["API-EVT-014 với bộ lọc"]
    B --> C{"Có kết quả?"}
    C -- "Không" --> C1["Trạng thái rỗng, gợi ý bỏ bớt bộ lọc"]
    C -- "Có" --> D["Mở chi tiết sự kiện"]
    D --> E{"Trạng thái sự kiện"}
    E -- "CANCELLED hoặc REFUND_PROCESSING" --> E1["Thông báo hủy, hướng dẫn hoàn tiền"]
    E -- "POSTPONED" --> E2["Thông báo hoãn, lịch mới nếu có"]
    E -- "Còn lại công khai" --> F{"Trạng thái suất"}
    F -- "SCHEDULED" --> G["Đếm ngược, đăng ký nhận thông báo"]
    F -- "ON_SALE" --> H{"soldOut?"}
    H -- "Có" --> H1["Hết vé, gợi ý suất khác hoặc chợ bán lại"]
    H -- "Không" --> I{"Có phòng chờ đang mở?"}
    I -- "Có" --> J["WF-GEN-007 phòng chờ"]
    I -- "Không" --> K["WF-GEN-008 chọn ghế"]
    F -- "SALES_PAUSED" --> L["Tạm dừng bán, chờ mở lại"]
    F -- "SALES_CLOSED hoặc IN_PROGRESS" --> M["Đã đóng bán"]
    G --> N{"Đã đăng nhập?"}
    N -- "Không" --> O["WF-GEN-001 đăng nhập rồi quay lại"]
    N -- "Có" --> P["Lưu sale_subscriptions"]
```

## 5. Rẽ nhánh

Trạng thái sự kiện hiển thị công khai theo BR-EVT-036 (14 trạng thái của domain-model §3.1):

| Trạng thái `events` | Trong danh sách | Trang chi tiết |
|---|---|---|
| `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS` | Có | Có, nhãn theo `salesState` |
| `POSTPONED` | Có, nhãn "Tạm hoãn" | Có, thông báo hoãn |
| `CANCELLED`, `REFUND_PROCESSING` | Không | Có qua link trực tiếp trong 30 ngày, thông báo hủy và hướng dẫn hoàn tiền |
| `COMPLETED` | Không | Có qua link trực tiếp trong 30 ngày, trạng thái "Đã kết thúc" |
| `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `ARCHIVED` | Không | `404 EVT_NOT_FOUND` |

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Có sự kiện phù hợp | Bước 1–3, 7 | Người dùng tới phòng chờ/chọn ghế |
| Alternative — gợi ý cá nhân hóa | Customer có consent, mô hình `PRODUCTION` tồn tại | API-AIM-019 | Danh sách gợi ý kèm nhãn tư vấn |
| Alternative — cold start | Dữ liệu thật dưới ngưỡng (BR-AIM-008) | Dùng danh sách phổ biến/sắp diễn ra | Không cá nhân hóa |
| Alternative — đăng ký thông báo | Suất chưa mở bán | Lưu `sale_subscriptions` | Nhận thông báo khi đợt mở |
| Failure — không có kết quả | Bộ lọc quá hẹp | Trả danh sách rỗng, gợi ý bỏ lọc | — |
| Failure — tham số sai | `limit > 50`, khoảng ngày ngược | `422` | — |
| Failure — AIM tắt | Kill switch họ mô hình (BR-AIM-024) hoặc AIM lỗi | Khối gợi ý ẩn hoặc dùng danh sách phổ biến của MOD-02 | Trang vẫn hoạt động |
| Cancellation | Customer rút consent | Lần gợi ý sau không cá nhân hóa (BR-AIM-017) | — |
| Cancellation — bỏ theo dõi | Customer bỏ yêu thích/theo dõi/đăng ký (API-EVT-045, 048, 051) | Xóa bản ghi tương ứng | Không nhận thông báo nữa |
| Expiry | Dự báo/gợi ý quá `ml.prediction_ttl_hours` | Không hiển thị gợi ý hết hạn (BR-AIM-015) | Fallback phổ biến |
| Recovery — cache cũ | Danh sách cache 30 giây chưa phản ánh hủy/hoãn | Trang chi tiết (cache 10 giây) và bước mua vé luôn kiểm tra lại trạng thái nguồn | Không vào được bán ở suất đã đóng |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 2–3 | `events`, `performances`, `ticket_tiers`, `event_media`, `venues` (EVT); `price_tables` (PRC) | Chỉ đọc |
| 4 | `event_favorites`, `event_follows`, `sale_subscriptions` (EVT) | INSERT/DELETE theo người dùng |
| 5 | `predictions` (AIM) | Chỉ đọc |
| 6 | `notifications`, `notification_deliveries` (OPS) | INSERT khi gửi thông báo mở bán/sự kiện mới |

Luồng không ghi `performance_seats`, `seat_holds` hay bất kỳ bảng giao dịch nào.

## 7. Domain events

| Event | Phát bởi | Tiêu thụ trong luồng này | Tác dụng |
|---|---|---|---|
| `catalog.event.published` | MOD-02 EVT | MOD-11 AIM (đưa vào ứng viên gợi ý), MOD-14 OPS (báo người theo dõi ban tổ chức) | Sự kiện xuất hiện trong danh mục |
| `catalog.sales_phase.opened`, `catalog.performance.sales_opened` | MOD-02 EVT | MOD-14 OPS (gửi theo `sale_subscriptions`) | Thông báo mở bán |
| `catalog.event.postponed`, `catalog.event.cancelled` | MOD-02 EVT | MOD-11 AIM (loại khỏi gợi ý), MOD-14 OPS (báo người yêu thích/đăng ký) | Cập nhật nhãn, loại khỏi danh sách |
| `catalog.performance.sales_closed` | MOD-02 EVT | MOD-11 AIM | Loại khỏi gợi ý "đang mở bán" |

Hành vi xem/tìm kiếm không phát domain event; số liệu cho MOD-11 lấy qua data pipeline đã bút danh hóa (WF-AIM-001).

## 8. Xử lý lỗi và bù trừ

- Luồng chủ yếu đọc; lỗi đọc trả lỗi hiển thị, không cần bù trừ.
- AIM là phụ thuộc mềm: timeout/lỗi không làm hỏng trang (fallback danh sách phổ biến của MOD-02).
- Ghi yêu thích/theo dõi/đăng ký idempotent theo `(user_id, đối tượng)`; bấm nhiều lần không tạo bản ghi trùng.
- Gửi thông báo mở bán lỗi → Notification Center retry, hết lượt phát `notification.delivery.failed`.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Business rule | BR-EVT-014, BR-EVT-022 | Điều kiện công khai; số liệu tổng hợp không lộ dữ liệu cá nhân |
| Business rule | BR-EVT-036, BR-EVT-037, BR-EVT-038, BR-EVT-039, BR-EVT-060 | Hiển thị công khai và bộ sưu tập; tìm kiếm/lọc/sắp xếp; yêu thích và theo dõi; đăng ký thông báo mở bán; chia sẻ |
| Business rule | BR-AIM-001, BR-AIM-008, BR-AIM-015, BR-AIM-017, BR-AIM-018, BR-AIM-024 | Gợi ý chỉ tư vấn; cold start; dự báo hết hạn; consent; loại sự kiện không hợp lệ; kill switch |
| Business rule | BR-PRC-007, BR-PRC-009 | Minh bạch giá; cấm định giá cá nhân hóa (giá hiển thị giống nhau với mọi người) |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-EVT-009 (khám phá → theo dõi → thông báo mở bán), WF-AIM-001 (data pipeline), WF-AIM-006 (phục vụ gợi ý có consent) |
| Feature | FEAT-EVT-017 Trang chủ và bộ sưu tập, FEAT-EVT-018 Tìm kiếm/lọc/sắp xếp, FEAT-EVT-019 Yêu thích và theo dõi ban tổ chức, FEAT-EVT-020 Đăng ký thông báo mở bán, FEAT-EVT-022 Danh mục sự kiện; FEAT-AIM-009 Gợi ý sự kiện (gồm sự kiện tương tự); FEAT-OPS-027 |
| API | API-EVT-014, API-EVT-015, API-EVT-042, API-EVT-044 … API-EVT-052, API-EVT-056; API-AIM-019, API-AIM-020, API-AIM-026; API-PRC-008 |
| Screen | SCR-EVT-001, SCR-EVT-002, SCR-EVT-016, SCR-EVT-017, SCR-EVT-019; SCR-AIM-011; SCR-PRC-008 |

## 11. Ghi chú và quyết định mở

- Tìm kiếm dùng PostgreSQL full-text không dấu (`unaccent`, GIN) theo MOD-02; công cụ tìm kiếm riêng chỉ cân nhắc khi đo thấy cần ([ADR-001](../18-decisions/ADR-001-modular-monolith.md)).
- `event_follows` có khóa `(user_id, organization_id)` — theo dõi ban tổ chức (đặc tả 2.1).
