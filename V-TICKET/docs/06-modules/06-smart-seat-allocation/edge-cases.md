# Edge Cases — MOD-06 SSA

| EC | Scenario | Related tests |
|---|---|---|
| EC-SSA-001 | Không còn khối k ghế liền nào | TC-SSA-005, 033 |
| EC-SSA-002 | Gợi ý lỗi thời khi giữ ghế | TC-SSA-039, 041 |
| EC-SSA-003 | Hàng nghìn khách nhận cùng phương án tốt nhất (herding) | TC-SSA-054, 051 |
| EC-SSA-004 | Ngân sách thấp hơn khối rẻ nhất | TC-SSA-005 |
| EC-SSA-005 | Số vé vượt giới hạn | TC-SSA-008, 010 |
| EC-SSA-006 | Nhu cầu ghế tiếp cận vượt số ghế accessible còn lại | TC-SSA-015 |
| EC-SSA-007 | Hàng bị lối đi chia cắt | TC-SSA-016 |
| EC-SSA-008 | Ghế BLOCKED/HELD xen giữa hàng | TC-SSA-017 |
| EC-SSA-009 | Sơ đồ không có sân khấu/tiêu điểm hoặc sân khấu 360° | TC-SSA-020 |
| EC-SSA-010 | Sơ đồ rất lớn → hết thời gian tính | TC-SSA-035, 053 |
| EC-SSA-011 | Performance chuyển SALES_PAUSED giữa lúc khách xem gợi ý | TC-SSA-036 |
| EC-SSA-012 | Policy đổi giữa lúc gợi ý và so sánh | TC-SSA-045 |
| EC-SSA-013 | Mọi đoạn hàng ngắn hơn k (sơ đồ phân mảnh nặng) | TC-SSA-033 |
| EC-SSA-014 | Giá thay đổi sau gợi ý | TC-SSA-059 |
| EC-SSA-015 | Khách đã có hold khác cho performance | TC-SSA-061 |
| EC-SSA-016 | Cache snapshot quá tuổi / DB chậm | TC-SSA-052 |
| EC-SSA-017 | Sơ đồ đối xứng → nhiều phương án bằng điểm | TC-SSA-023 |
| EC-SSA-018 | Nhóm 1 người lấp đúng một ghế lẻ | TC-SSA-030 |
| EC-SSA-019 | Ngân sách mỗi vé thấp hơn giá ghế rẻ nhất còn lại | TC-SSA-066 |
| EC-SSA-020 | Khu vực khách chọn không còn khối khả thi | TC-SSA-068 |
| EC-SSA-021 | Ghế của phương án chuyển `RESERVED`/`MAINTENANCE`/`RECOVERY_HOLD` (không do khách khác) giữa lúc gợi ý và lúc giữ | TC-SSA-088, 089 |
| EC-SSA-022 | Chế độ `ACCESSIBILITY` trên sơ đồ không có ghế tiếp cận | TC-SSA-078 |
| EC-SSA-023 | Chuỗi phương án thay thế cạn ứng viên | TC-SSA-084 |
| EC-SSA-024 | `BEST_VIEW` nhưng mọi khối còn lại đều chứa ghế tầm nhìn hạn chế | TC-SSA-076 |
| EC-SSA-025 | Cổng đánh giá phân mảnh MOD-17 lỗi hoặc chậm | TC-SSA-095 |
| EC-SSA-026 | Dùng chuỗi thay thế/kiểm tra lại để dò sơ đồ | TC-SSA-085, 091 |

---

### EC-SSA-001 — Không còn khối k ghế liền nào
| Trường | Nội dung |
|---|---|
| Cause | Hạng vé gần hết, còn ghế rải rác |
| Preconditions | Max đoạn AVAILABLE liên tiếp < k trong T |
| Trigger | API-SSA-001 |
| Expected behavior | Thử split nếu `allowSplit`; không có → `NO_RESULT` + `relaxationHints.maxContiguousAvailable`, `alternativeTierIds`, `allowSplitWouldHelp` |
| Data impact | 1 dòng `allocation_requests` `NO_RESULT` |
| Recovery | Khách áp dụng hint hoặc chọn tay |
| User message | "Không còn {k} ghế liền nhau ở hạng đã chọn. Tối đa còn {m} ghế liền." |

### EC-SSA-002 — Gợi ý lỗi thời khi giữ ghế
| Trường | Nội dung |
|---|---|
| Cause | Người khác giữ ghế sau `snapshotAt` (snapshot ≤ 1 giây + thời gian khách quyết định) |
| Preconditions | Phương án đã trả cho khách |
| Trigger | Hold MOD-04 trả `BKG_SEAT_UNAVAILABLE` |
| Expected behavior | Không bán trùng (MOD-04 đảm bảo INV-001); FE gợi ý lại 1 lần với `retryOfRequestId` (WF-SSA-003) |
| Data impact | Request cũ → `STALE` |
| Recovery | Tự động một lần, sau đó thủ công |
| User message | "Ghế vừa có người giữ. Đây là các phương án mới." |

### EC-SSA-003 — Herding
| Trường | Nội dung |
|---|---|
| Cause | Thuật toán tất định + cùng tham số → cùng top-1 cho hàng nghìn người (mục tiêu nghiên cứu: 10.000 người cùng đặt một ghế) |
| Preconditions | Mở bán, nhiều khách cùng k và hồ sơ |
| Trigger | Gợi ý đồng thời |
| Expected behavior | Đa dạng hóa trong ε (BR-SSA-025) phân tán top-1; MOD-04 vẫn chỉ cho 1 hold thành công mỗi ghế |
| Data impact | Stale rate tăng — theo dõi qua API-SSA-009 |
| Recovery | Tăng `diversifyEpsilon` hoặc tạm dừng gợi ý (FEAT-SSA-012); chuyển sang batch MOD-15 cho đợt mở bán lớn |
| User message | Như EC-SSA-002 |

### EC-SSA-004 — Ngân sách thấp hơn khối rẻ nhất
| Trường | Nội dung |
|---|---|
| Cause | B < min Σ giá khối k ghế liền |
| Trigger | API-SSA-001 |
| Expected behavior | `NO_RESULT`, `relaxationHints.minBudgetVnd` |
| Data impact | Log `NO_RESULT` |
| Recovery | Khách bấm "Tăng ngân sách lên {x}" |
| User message | "Cần tối thiểu {x} đ cho {k} ghế liền nhau." |

### EC-SSA-005 — Số vé vượt giới hạn
| Trường | Nội dung |
|---|---|
| Cause | Đoàn > `order.max_tickets` hoặc client cũ không biết giới hạn mới |
| Trigger | API-SSA-001 |
| Expected behavior | 422 `SSA_INVALID_QUANTITY` + `maxTickets` |
| Data impact | Không ghi |
| Recovery | Chia nhóm hoặc liên hệ Organizer (batch MOD-15) |
| User message | "Mỗi đơn tối đa {max} vé." |

### EC-SSA-006 — Không đủ ghế accessible
| Trường | Nội dung |
|---|---|
| Cause | Ghế tiếp cận (`seat_type` `WHEELCHAIR`/`EASY_ACCESS`) đã giữ/bán hết |
| Trigger | API-SSA-001 với a > 0 |
| Expected behavior | `NO_RESULT` + `accessibleSeatsRemaining`; **không** tự bỏ ràng buộc |
| Data impact | Log `NO_RESULT` |
| Recovery | Hiển thị kênh hỗ trợ của Organizer |
| User message | "Hiện không còn đủ chỗ cho xe lăn ở hạng này. Liên hệ ban tổ chức để được hỗ trợ." |

### EC-SSA-007 — Hàng bị lối đi chia cắt
| Trường | Nội dung |
|---|---|
| Cause | MOD-03 có phần tử lối đi giữa ghế 5 và 6 của cùng hàng |
| Expected behavior | Hai đoạn hàng riêng; cửa sổ không vượt lối đi (BR-SSA-006) |
| Data impact | Không |
| Recovery | — |
| User message | — |

### EC-SSA-008 — Ghế không khả dụng xen giữa hàng
| Trường | Nội dung |
|---|---|
| Cause | Ghế ở bất kỳ trạng thái nào khác `AVAILABLE`: `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED` (`PRODUCTION`, `INCIDENT`, `QUOTA`…), `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`. Ghế tầm nhìn hạn chế **không** thuộc trường hợp này (là thuộc tính, vẫn eligible trừ chế độ `BEST_VIEW`/`FAMILY`) |
| Expected behavior | Prefix sum eligible loại mọi cửa sổ chứa ghế đó; mọi ghế không `AVAILABLE` được coi như biên khi đếm ghế lẻ |
| Data impact | Không |
| Recovery | — |
| User message | — |

### EC-SSA-009 — Thiếu tiêu điểm / sân khấu 360°
| Trường | Nội dung |
|---|---|
| Cause | Sơ đồ không có `STAGE`, policy không có `focalPoint`; hoặc sân khấu trung tâm |
| Expected behavior | Thiếu tiêu điểm: bỏ Distance + Angle, phân bổ lại trọng số theo tỉ lệ; 360°: chỉ bỏ Angle. Trả `degradedCriteria` |
| Data impact | `policy_snapshot.degradedCriteria` |
| Recovery | Organizer/Venue Manager đặt `focalPoint` (SCR-SSA-004) |
| User message | Thẻ phương án ẩn thanh tiêu chí bị bỏ |

### EC-SSA-010 — Hết thời gian tính
| Trường | Nội dung |
|---|---|
| Cause | Sơ đồ 50.000 ghế (mục tiêu nghiên cứu), split nhiều tổ hợp, CPU tranh chấp |
| Expected behavior | `PARTIAL` với top-K đã có (BR-SSA-014) |
| Data impact | `partial=true`, `duration_ms` |
| Recovery | Cảnh báo khi PARTIAL rate > 5% (WF-SSA-004) |
| User message | Không hiển thị khác biệt (khách vẫn nhận phương án) |

### EC-SSA-011 — Performance tạm dừng bán
| Trường | Nội dung |
|---|---|
| Cause | Organizer/Operator `SALES_PAUSED` |
| Expected behavior | Request mới 409; phương án đã hiển thị không giữ được (MOD-04 chặn); cache snapshot bị xóa khi nhận `catalog.performance.sales_paused` |
| Data impact | Không |
| Recovery | Khi `ON_SALE` lại, khách gợi ý lại |
| User message | "Suất diễn đang tạm dừng bán." |

### EC-SSA-012 — Policy đổi giữa gợi ý và so sánh
| Trường | Nội dung |
|---|---|
| Expected behavior | So sánh dùng `policy_snapshot` của request (điểm không đổi); chỉ request mới dùng policy mới (BR-SSA-019) |
| Data impact | Không |
| Recovery | — |
| User message | — |

### EC-SSA-013 — Mọi đoạn hàng ngắn hơn k
| Trường | Nội dung |
|---|---|
| Cause | Sơ đồ bàn tròn 4 ghế, k = 6 |
| Expected behavior | Không có cửa sổ; split chỉ giữa 2 hàng liền kề → thường `NO_RESULT` với `maxContiguousAvailable` |
| Recovery | Organizer cân nhắc batch MOD-15 hoặc giới hạn k theo sơ đồ |
| User message | Như EC-SSA-001 |

### EC-SSA-014 — Giá thay đổi sau gợi ý
| Trường | Nội dung |
|---|---|
| Cause | MOD-07 đổi giá (dynamic pricing, Phase 4) sau `snapshotAt` |
| Expected behavior | Giá chốt do MOD-04/MOD-07 tính lại (INV-010); UI checkout hiển thị chênh lệch trước thanh toán; gợi ý vượt ngân sách mới không bị SSA chặn lại (đã ra khỏi SSA) |
| Data impact | Không ở SSA |
| Recovery | Khách hủy hold nếu không đồng ý |
| User message | "Giá đã thay đổi từ {old} thành {new}." |

### EC-SSA-015 — Khách đã có hold khác
| Trường | Nội dung |
|---|---|
| Cause | `hold.max_active_per_user_per_performance` = 1 |
| Expected behavior | Response kèm `activeHoldWarning` (BR-SSA-024); UI hỏi trước khi giữ |
| Recovery | Khách nhả hold cũ qua MOD-04 |
| User message | "Bạn đang giữ ghế khác cho suất này (hết hạn lúc {time}). Bỏ ghế đó để giữ phương án mới?" |

### EC-SSA-016 — Snapshot quá tuổi / DB chậm
| Trường | Nội dung |
|---|---|
| Cause | Tải mở bán, PostgreSQL quá tải |
| Expected behavior | Reload snapshot; quá 500 ms → 503 `SSA_SNAPSHOT_UNAVAILABLE`; single-flight: một lần reload/performance/instance dù nhiều request đồng thời |
| Data impact | Không ghi log cho request 503 |
| Recovery | Client retry với backoff; Operator cân nhắc kill switch |
| User message | "Không tải được trạng thái ghế, vui lòng thử lại." |

### EC-SSA-017 — Nhiều phương án bằng điểm
| Trường | Nội dung |
|---|---|
| Cause | Sơ đồ đối xứng trái/phải |
| Expected behavior | Tie-break tất định (BR-SSA-013); đa dạng hóa có seed (BR-SSA-025) |
| Recovery | — |
| User message | — |

### EC-SSA-018 — Nhóm 1 người lấp ghế lẻ
| Trường | Nội dung |
|---|---|
| Cause | k = 1, còn ghế lẻ |
| Expected behavior | orphanDelta = −1 → s_frag = 1; ghế lẻ có lợi thế bằng điểm Fragmentation tối đa (không thưởng thêm — giữ S ∈ [0,1]) |
| Recovery | — |
| User message | — |

### EC-SSA-019 — Ngân sách mỗi vé thấp hơn giá ghế rẻ nhất
| Trường | Nội dung |
|---|---|
| Cause | `perTicketBudgetVnd` < giá tham khảo nhỏ nhất của ghế còn `AVAILABLE` trong T ∩ khu vực |
| Preconditions | Có `perTicketBudgetVnd` |
| Trigger | API-SSA-001 |
| Expected behavior | Mảng eligible rỗng → `NO_RESULT` + `minPerTicketBudgetVnd` (giá ghế nhỏ nhất giúp có khối k ghế) |
| Data impact | Log `NO_RESULT` |
| Recovery | Khách bấm "Tăng giá mỗi vé lên {x}" |
| User message | "Cần tối thiểu {x} đ mỗi vé để có {k} ghế phù hợp." |

### EC-SSA-020 — Khu vực chọn không còn khối khả thi
| Trường | Nội dung |
|---|---|
| Cause | Khu khách chọn đã gần kín, các khu khác còn ghế |
| Trigger | API-SSA-001 với `sectionIds` |
| Expected behavior | Không tự mở rộng khu (ràng buộc cứng BR-SSA-027); `NO_RESULT` + `alternativeSectionIds` (khu còn khối k ghế, cùng hạng) |
| Data impact | Log `NO_RESULT` |
| Recovery | Khách áp dụng gợi ý khu khác hoặc chọn tay |
| User message | "Khu {A} không còn {k} ghế phù hợp. Khu {B}, {C} vẫn còn." |

### EC-SSA-021 — Ghế chuyển trạng thái nội bộ giữa gợi ý và giữ
| Trường | Nội dung |
|---|---|
| Cause | Organizer/Venue Manager để dành ghế (`RESERVED`), báo hỏng (`MAINTENANCE`) hoặc MOD-12 giữ ghế thay thế (`RECOVERY_HOLD`) sau `snapshotAt` |
| Preconditions | Phương án đã trả cho khách |
| Trigger | API-SSA-013 hoặc hold MOD-04 |
| Expected behavior | Kiểm tra lại trả `SOME_UNAVAILABLE` **không** nêu lý do/trạng thái (BR-SSA-034); trả phương án `REPLACEMENT`; nếu bỏ qua kiểm tra lại, MOD-04 từ chối hold |
| Data impact | Request cũ `STALE`, request thay thế mới |
| Recovery | Khách chọn phương án thay thế |
| User message | "Một số ghế vừa không còn khả dụng. Đây là phương án gần nhất còn trống." |

### EC-SSA-022 — `ACCESSIBILITY` trên sơ đồ không có ghế tiếp cận
| Trường | Nội dung |
|---|---|
| Cause | Seat map version không có ghế `WHEELCHAIR`/`EASY_ACCESS` (hoặc đã bán hết) |
| Trigger | API-SSA-001 `selectionMode=ACCESSIBILITY`, a ≥ 1 |
| Expected behavior | `NO_RESULT` + `accessibleSeatsRemaining=0`; không nới ràng buộc; UI ẩn chế độ khi API-SSA-010 biết sơ đồ không có ghế tiếp cận |
| Data impact | Log `NO_RESULT` |
| Recovery | Hiển thị kênh hỗ trợ của Organizer (Customer Support — MOD-09) |
| User message | "Suất diễn này chưa có chỗ dành cho xe lăn/khó di chuyển. Vui lòng liên hệ ban tổ chức." |

### EC-SSA-023 — Chuỗi thay thế cạn ứng viên
| Trường | Nội dung |
|---|---|
| Cause | Sau khi loại trừ ghế đã hiển thị, không còn khối thỏa ràng buộc cứng |
| Trigger | API-SSA-012 |
| Expected behavior | `NO_RESULT` + `relaxationHints`; request gốc vẫn giữ được nếu còn ghế |
| Data impact | Log `NO_RESULT` có `alternative_of_request_id` |
| Recovery | Khách quay lại phương án cũ hoặc nới nhu cầu |
| User message | "Không còn phương án khác với điều kiện hiện tại." |

### EC-SSA-024 — `BEST_VIEW` chỉ còn khối có ghế tầm nhìn hạn chế
| Trường | Nội dung |
|---|---|
| Cause | Sơ đồ có cột/giàn đèn che khuất nhiều khu, phần còn trống chủ yếu là ghế tầm nhìn hạn chế |
| Trigger | API-SSA-001 `BEST_VIEW` (hoặc `FAMILY`) |
| Expected behavior | Không trả khối chứa ghế hạn chế; `NO_RESULT` với hint gợi ý chế độ `BALANCED` (cho phép ghế hạn chế kèm cảnh báo) |
| Data impact | Log `NO_RESULT` |
| Recovery | Khách đổi chế độ |
| User message | "Không còn {k} ghế có tầm nhìn đầy đủ. Bạn có thể xem cả ghế bị che khuất một phần." |

### EC-SSA-025 — Cổng MOD-17 lỗi hoặc chậm
| Trường | Nội dung |
|---|---|
| Cause | MOD-17 lỗi, quá tải hoặc vượt `allocation.frg_timeout_ms` |
| Trigger | Chấm điểm top-K' |
| Expected behavior | Giữ `orphanDelta` và khóa hòa cục bộ cho toàn pool, `fragmentationSource=LOCAL`. Không trả lỗi cho khách. Chỉ trả PARTIAL khi lượt quét chưa hoàn thành do hết thời gian |
| Data impact | `allocation_results.fragmentation_source=LOCAL`; metric `ssa_frg_fallback_total` |
| Recovery | Cảnh báo Operator khi tỉ lệ fallback > 5% trong 5 phút |
| User message | — |

### EC-SSA-026 — Dò sơ đồ bằng chuỗi thay thế / kiểm tra lại
| Trường | Nội dung |
|---|---|
| Cause | Bot gọi liên tục API-SSA-012/013 để liệt kê ghế còn trống hoặc phát hiện ghế để dành |
| Trigger | Tần suất cao từ một user |
| Expected behavior | Độ sâu chuỗi ≤ 3 (409), API-SSA-012 tính vào rate limit gợi ý, API-SSA-013 giới hạn 20/phút (429), API-SSA-013 không trả trạng thái ghế |
| Data impact | Không |
| Recovery | MOD-16 FAE có thể gắn cờ rủi ro dựa trên log (ngoài phạm vi SSA) |
| User message | "Bạn đã yêu cầu quá nhiều lần, thử lại sau {retryAfter} giây." |
