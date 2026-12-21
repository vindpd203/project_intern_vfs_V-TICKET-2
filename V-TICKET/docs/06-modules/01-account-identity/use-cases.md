# Use Cases — MOD-01 ACC

> 23 use case (UC-ACC-001..014 round 1; UC-ACC-015..023 bổ sung theo đặc tả v2 §M01 và §V.4). Requirement: FR-ACC-NNN cùng số với FEAT-ACC-NNN ([functional-requirements.md](../../04-requirements/functional-requirements.md)).

## Tổng quan

| UC | Tên | Actor chính | FEAT | Priority |
|---|---|---|---|---|
| UC-ACC-001 | Đăng ký và xác thực email | Guest | FEAT-ACC-001, FEAT-ACC-004 | Phase 1 |
| UC-ACC-002 | Đăng nhập (kèm 2FA nếu có) | Guest | FEAT-ACC-002, FEAT-ACC-008 | Phase 1 |
| UC-ACC-003 | Đăng xuất | User đã đăng nhập | FEAT-ACC-003 | Phase 1 |
| UC-ACC-004 | Khôi phục mật khẩu | Guest | FEAT-ACC-005, FEAT-ACC-006 | Phase 1 |
| UC-ACC-005 | Duy trì phiên bằng refresh token | Client FE | FEAT-ACC-007 | Phase 1 |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập | FEAT-ACC-008 | Phase 1 |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập | FEAT-ACC-009, FEAT-ACC-010 | Phase 1 |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập | FEAT-ACC-011 | Phase 1 |
| UC-ACC-009 | Đăng ký tổ chức và Admin duyệt | Customer, Admin | FEAT-ACC-012 | Phase 1 |
| UC-ACC-010 | Mời và quản lý thành viên | Organizer, người được mời | FEAT-ACC-013 | Phase 1 |
| UC-ACC-011 | Gán/thu hồi role trong tổ chức | Organizer | FEAT-ACC-014 | Phase 1 |
| UC-ACC-012 | Gán role đặc quyền (two-person) | Super Admin ×2 | FEAT-ACC-014 | Phase 1 |
| UC-ACC-013 | Khóa/mở khóa tài khoản | Admin, Super Admin | FEAT-ACC-015 | Phase 1 |
| UC-ACC-014 | Xem lịch sử hoạt động | User, Admin | FEAT-ACC-016 | Phase 1 |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest, User đã đăng nhập | FEAT-ACC-002, FEAT-ACC-018 | Phase 1 |
| UC-ACC-016 | Đăng nhập/liên kết Google | Guest | FEAT-ACC-017 | Phase 1 |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập | FEAT-ACC-011, FEAT-ACC-019, FEAT-ACC-020 | Phase 1 |
| UC-ACC-018 | Tự khóa hoặc xóa tài khoản | Customer | FEAT-ACC-021 | Phase 1 |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập, Admin | FEAT-ACC-022, FEAT-ACC-023 | Phase 1 |
| UC-ACC-020 | Chuyển quyền sở hữu tổ chức | Organizer (chủ sở hữu), Organizer nhận | FEAT-ACC-024 | Phase 1 |
| UC-ACC-021 | Quản lý danh mục role-permission và xem lịch sử quyền | Super Admin ×2, Organizer, Auditor | FEAT-ACC-025, FEAT-ACC-026 | Phase 1 |
| UC-ACC-022 | Xử lý tài khoản vi phạm | Admin, MOD-16/MOD-11 (hệ thống) | FEAT-ACC-027 | Phase 1 |
| UC-ACC-023 | Gửi và xử lý yêu cầu phê duyệt 1–2 cấp | Module nghiệp vụ, người yêu cầu, người duyệt cấp 1/2 | FEAT-ACC-028, FEAT-ACC-029 | Phase 1 |

```mermaid
flowchart LR
    G(["Guest"]) --> U1["UC-ACC-001 Đăng ký"]
    G --> U2["UC-ACC-002 Đăng nhập"]
    G --> U4["UC-ACC-004 Khôi phục mật khẩu"]
    C(["User đã đăng nhập"]) --> U3["UC-ACC-003 Đăng xuất"]
    C --> U6["UC-ACC-006 2FA"]
    C --> U7["UC-ACC-007 Phiên & thiết bị"]
    C --> U8["UC-ACC-008 Hồ sơ"]
    C --> U9["UC-ACC-009 Đăng ký tổ chức"]
    C --> U14["UC-ACC-014 Lịch sử hoạt động"]
    FE(["Client FE"]) --> U5["UC-ACC-005 Refresh"]
    O(["Organizer"]) --> U10["UC-ACC-010 Thành viên"]
    O --> U11["UC-ACC-011 Gán role tổ chức"]
    A(["Admin"]) --> U9
    A --> U13["UC-ACC-013 Khóa/mở khóa"]
    S(["Super Admin"]) --> U12["UC-ACC-012 Role đặc quyền"]
    S --> U13
    G --> U15["UC-ACC-015 SĐT/OTP"]
    G --> U16["UC-ACC-016 Google"]
    C --> U17["UC-ACC-017 Sở thích & thông báo"]
    C --> U18["UC-ACC-018 Khóa/xóa tài khoản"]
    C --> U19["UC-ACC-019 Lịch sử đăng nhập"]
    O --> U20["UC-ACC-020 Chuyển quyền sở hữu"]
    S --> U21["UC-ACC-021 Role-permission"]
    A --> U22["UC-ACC-022 Vi phạm"]
    M(["Module nghiệp vụ"]) --> U23["UC-ACC-023 Phê duyệt 1-2 cấp"]
    O --> U23
    A --> U23
```

---

### UC-ACC-001 — Đăng ký và xác thực email
| Mục | Nội dung |
|---|---|
| Actors | Guest; Email adapter (hệ thống phụ) |
| Trigger | Guest bấm "Đăng ký" (thường ngay trước giờ mở bán) |
| Preconditions | Chưa đăng nhập; không bị rate limit |
| Postconditions | User ACTIVE + CUSTOMER sau khi xác thực; `identity.user.registered` đã phát |
| Main Flow | 1. Nhập email, mật khẩu, họ tên, đồng ý điều khoản → 2. Hệ thống validate, tạo user PENDING_VERIFICATION, gửi email → 3. Guest mở link → 4. Hệ thống xác thực token, chuyển ACTIVE → 5. Hiển thị "Tài khoản đã sẵn sàng mua vé" |
| Alternative | A1. Email đã tồn tại → thông điệp giống hệt, email cảnh báo cho chủ email. A2. Không nhận email → gửi lại (202, hạn mức tính cả lần phát đầu theo BR-ACC-005). Link đã dùng trả 400, cho đăng nhập |
| Exception | E1. Mật khẩu yếu → báo lỗi tại form. E2. Token hết hạn → gửi lại. E3. Email adapter lỗi → outbox retry |
| Business Rules | BR-ACC-001, BR-ACC-002, BR-ACC-003, BR-ACC-004, BR-ACC-005, BR-ACC-007, BR-ACC-029 |
| Permissions | PERM-ACC-001, PERM-ACC-004 |
| Requirements | FR-ACC-001, FR-ACC-004 |
| Acceptance Criteria | AC-ACC-001, AC-ACC-002, AC-ACC-006, AC-ACC-007 |

### UC-ACC-002 — Đăng nhập
| Mục | Nội dung |
|---|---|
| Actors | Guest (có tài khoản) |
| Trigger | Bấm "Đăng nhập" hoặc bị chuyển hướng khi chọn ghế mà chưa đăng nhập (`returnUrl`) |
| Preconditions | Tài khoản tồn tại, không LOCKED |
| Postconditions | Session + refresh token ACTIVE; access token trong bộ nhớ FE |
| Main Flow | 1. Nhập email/mật khẩu → 2. Hệ thống xác thực → 3. Tạo phiên → 4. Quay về `returnUrl` (ví dụ trang sơ đồ ghế) |
| Alternative | A1. Có 2FA → nhập mã TOTP/recovery code. A2. Chưa xác thực email → banner "Xác thực email để mua vé". A3. Bị Admin buộc đổi mật khẩu → chuyển SCR-ACC-007 |
| Exception | E1. Sai credentials. E2. Khóa tạm 15 phút. E3. LOCKED. E4. Role nền tảng chưa có 2FA → bắt buộc enroll |
| Business Rules | BR-ACC-006, BR-ACC-007, BR-ACC-008, BR-ACC-013, BR-ACC-015 |
| Permissions | PERM-ACC-002 |
| Requirements | FR-ACC-002, FR-ACC-008 |
| Acceptance Criteria | AC-ACC-003, AC-ACC-004, AC-ACC-014 |

### UC-ACC-003 — Đăng xuất
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập |
| Trigger | Bấm "Đăng xuất" |
| Preconditions | Có phiên |
| Postconditions | Session REVOKED, cookie bị xóa, WebSocket đóng |
| Main Flow | 1. Bấm → 2. Hệ thống thu hồi refresh → 3. FE xóa trạng thái → 4. Về trang chủ |
| Alternative | A1. Phiên đã hết hạn → vẫn thành công |
| Exception | E1. Lỗi mạng → FE vẫn xóa trạng thái cục bộ |
| Business Rules | BR-ACC-011 |
| Permissions | PERM-ACC-003 |
| Requirements | FR-ACC-003 |
| Acceptance Criteria | AC-ACC-005 |

### UC-ACC-004 — Khôi phục mật khẩu
| Mục | Nội dung |
|---|---|
| Actors | Guest |
| Trigger | Bấm "Quên mật khẩu" |
| Preconditions | Không |
| Postconditions | Mật khẩu mới; mọi phiên cũ REVOKED |
| Main Flow | 1. Nhập email → 2. Nhận link (30 phút) → 3. Nhập mật khẩu mới → 4. Hệ thống cập nhật, thu hồi phiên → 5. Chuyển đăng nhập |
| Alternative | A1. User LOCKED → email hướng dẫn liên hệ hỗ trợ |
| Exception | E1. Token hết hạn/đã dùng. E2. Mật khẩu yếu |
| Business Rules | BR-ACC-002, BR-ACC-007, BR-ACC-010, BR-ACC-029 |
| Permissions | PERM-ACC-005 |
| Requirements | FR-ACC-005, FR-ACC-006 |
| Acceptance Criteria | AC-ACC-008, AC-ACC-009 |

### UC-ACC-005 — Duy trì phiên bằng refresh token
| Mục | Nội dung |
|---|---|
| Actors | Client FE (React), Auth service |
| Trigger | Access token còn < 60 giây hoặc API trả 401 `ACC_ACCESS_TOKEN_EXPIRED` |
| Preconditions | Cookie refresh hợp lệ |
| Postconditions | Access token mới; refresh token mới; token cũ ROTATED |
| Main Flow | 1. FE khóa single-flight → 2. Gọi refresh → 3. Nhận token → 4. Phát lại request bị 401 |
| Alternative | A1. 2 tab đua → tab thua nhận 409, đợi tab thắng phát token qua BroadcastChannel |
| Exception | E1. Reuse detected → mọi phiên của family bị thu hồi, chuyển đăng nhập. E2. Phiên hết hạn tuyệt đối 30 ngày |
| Business Rules | BR-ACC-008, BR-ACC-009, BR-ACC-012 |
| Permissions | Không (xác thực bằng refresh token) |
| Requirements | FR-ACC-007 |
| Acceptance Criteria | AC-ACC-011, AC-ACC-012 |

```mermaid
sequenceDiagram
    participant FE as Client FE
    participant API as Auth API
    participant DB as PostgreSQL
    FE->>API: POST /auth/refresh (cookie RT1)
    API->>DB: SELECT RT1 FOR UPDATE
    alt RT1 ACTIVE
        API->>DB: RT1 ROTATED, INSERT RT2
        API-->>FE: 200 accessToken + cookie RT2
    else RT1 ROTATED < 10s
        API-->>FE: 409 ACC_REFRESH_CONFLICT
    else RT1 ROTATED >= 10s
        API->>DB: REVOKE family + session
        API-->>FE: 401 ACC_REFRESH_REUSED
    end
```

### UC-ACC-006 — Bật/tắt xác thực hai lớp
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập |
| Trigger | Vào SCR-ACC-007; hoặc bị yêu cầu khi giữ role nền tảng |
| Preconditions | Email đã xác thực |
| Postconditions | `mfa_factors` TOTP confirmed; recovery codes đã hiển thị một lần |
| Main Flow | 1. Bấm "Bật 2FA" → 2. Quét QR → 3. Nhập mã → 4. Lưu recovery codes → 5. Xác nhận đã lưu |
| Alternative | A1. Tắt 2FA: nhập mật khẩu + mã. A2. Tạo lại recovery codes |
| Exception | E1. Mã sai. E2. Role nền tảng tắt 2FA → bị từ chối |
| Business Rules | BR-ACC-013, BR-ACC-014 |
| Permissions | PERM-ACC-009 |
| Requirements | FR-ACC-008 |
| Acceptance Criteria | AC-ACC-013, AC-ACC-014 |

### UC-ACC-007 — Quản lý phiên và thiết bị
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập |
| Trigger | Nhận email "thiết bị mới" hoặc nghi ngờ bị chiếm tài khoản |
| Preconditions | Đã đăng nhập |
| Postconditions | Phiên/thiết bị được chọn bị thu hồi |
| Main Flow | 1. Mở SCR-ACC-008 → 2. Xem phiên/thiết bị → 3. Thu hồi phiên lạ hoặc gỡ thiết bị → 4. (Khuyến nghị) đổi mật khẩu |
| Alternative | A1. "Đăng xuất mọi thiết bị khác" |
| Exception | E1. Phiên không thuộc user → 404 |
| Business Rules | BR-ACC-015, BR-ACC-016 |
| Permissions | PERM-ACC-010, PERM-ACC-011 |
| Requirements | FR-ACC-009, FR-ACC-010 |
| Acceptance Criteria | AC-ACC-015, AC-ACC-016 |

### UC-ACC-008 — Cập nhật hồ sơ
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập |
| Trigger | Mở SCR-ACC-006 |
| Preconditions | Đã đăng nhập |
| Postconditions | Hồ sơ cập nhật; email mới (nếu có) ở trạng thái chờ xác thực |
| Main Flow | 1. Sửa họ tên/SĐT/nhu cầu tiếp cận → 2. Lưu với version → 3. Thành công |
| Alternative | A1. Đổi email (nhập lại mật khẩu, xác thực email mới) |
| Exception | E1. Version conflict (sửa ở 2 tab) |
| Business Rules | BR-ACC-001, BR-ACC-017, BR-ACC-030 |
| Permissions | PERM-ACC-007, PERM-ACC-008 |
| Requirements | FR-ACC-011 |
| Acceptance Criteria | AC-ACC-017, AC-ACC-018 |

### UC-ACC-009 — Đăng ký tổ chức và Admin duyệt
| Mục | Nội dung |
|---|---|
| Actors | Customer (người đăng ký → Organizer), Admin |
| Trigger | Customer chọn "Trở thành nhà tổ chức" |
| Preconditions | Email đã xác thực; không giữ role nền tảng |
| Postconditions | Tổ chức ACTIVE; người tạo là Organizer có thể tạo venue/sự kiện (MOD-02) |
| Main Flow | 1. Điền hồ sơ tổ chức → 2. Hệ thống tạo PENDING_VERIFICATION + assignment ORGANIZER → 3. Admin xem hàng chờ → 4. Kiểm tra mã số thuế/giấy tờ → 5. Duyệt → ACTIVE, email thông báo |
| Alternative | A1. Từ chối có lý do → sửa → nộp lại. A2. Đình chỉ/mở lại sau khi ACTIVE |
| Exception | E1. Mã số thuế trùng. E2. Admin là thành viên tổ chức (SOD-03) |
| Business Rules | BR-ACC-018, BR-ACC-019, BR-ACC-033 |
| Permissions | PERM-ACC-013, PERM-ACC-014, PERM-ACC-015, PERM-ACC-016, PERM-ACC-017 |
| Requirements | FR-ACC-012 |
| Acceptance Criteria | AC-ACC-019, AC-ACC-020 |

### UC-ACC-010 — Mời và quản lý thành viên
| Mục | Nội dung |
|---|---|
| Actors | Organizer; người được mời |
| Trigger | Organizer cần thêm Venue Manager/Staff/Accountant/Analyst |
| Preconditions | Tổ chức ACTIVE |
| Postconditions | Thành viên ACTIVE với assignment đúng scope |
| Main Flow | 1. Organizer nhập email + role + scope → 2. Email mời → 3. Người nhận đăng nhập đúng email → 4. Chấp nhận → 5. Thành viên xuất hiện trong danh sách |
| Alternative | A1. Từ chối lời mời. A2. Organizer thu hồi lời mời. A3. Thành viên tự rời |
| Exception | E1. Sai email. E2. Lời mời hết hạn. E3. Gỡ Organizer cuối cùng |
| Business Rules | BR-ACC-019, BR-ACC-020, BR-ACC-021, BR-ACC-023 |
| Permissions | PERM-ACC-018, PERM-ACC-019, PERM-ACC-020 |
| Requirements | FR-ACC-013 |
| Acceptance Criteria | AC-ACC-021, AC-ACC-022 |

### UC-ACC-011 — Gán/thu hồi role trong tổ chức
| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Phân công Staff cho suất diễn, đổi vai trò thành viên |
| Preconditions | Người nhận là thành viên ACTIVE; scope thuộc tổ chức |
| Postconditions | Assignment ACTIVE/REVOKED; cache quyền người nhận bị xóa; `identity.role.assigned` / `identity.role.revoked` |
| Main Flow | 1. Chọn thành viên → 2. Chọn role + scope (STAFF @ suất 20:00 ngày 31/12) → 3. Hệ thống tính `expires_at` → 4. Lưu |
| Alternative | A1. Thu hồi trước hạn. A2. Assignment hết hạn tự động |
| Exception | E1. Scope ngoài tổ chức. E2. Tự gán. E3. Thu hồi ORGANIZER cuối |
| Business Rules | BR-ACC-020, BR-ACC-022, BR-ACC-023, BR-ACC-026 |
| Permissions | PERM-ACC-021, PERM-ACC-025 |
| Requirements | FR-ACC-014 |
| Acceptance Criteria | AC-ACC-023, AC-ACC-024 |

### UC-ACC-012 — Gán role đặc quyền (two-person)
| Mục | Nội dung |
|---|---|
| Actors | Super Admin A (người yêu cầu), Super Admin B (người duyệt) |
| Trigger | Cần thêm/thu hồi Admin hoặc Super Admin |
| Preconditions | ≥ 2 Super Admin ACTIVE; người nhận không là thành viên tổ chức nào |
| Postconditions | Assignment ADMIN/SUPER_ADMIN ACTIVE (hoặc REVOKED); audit đủ 2 người |
| Main Flow | 1. A tạo yêu cầu (lý do) → 2. B nhận thông báo → 3. B xem và duyệt (step-up MFA) → 4. Assignment được tạo |
| Alternative | A1. B từ chối (lý do). A2. Hết 72h → EXPIRED |
| Exception | E1. A tự duyệt / A là người nhận. E2. Thu hồi làm còn < 2 SA |
| Business Rules | BR-ACC-022, BR-ACC-024, BR-ACC-025 |
| Permissions | PERM-ACC-023, PERM-ACC-024 |
| Requirements | FR-ACC-014 |
| Acceptance Criteria | AC-ACC-024, AC-ACC-025 |

```mermaid
sequenceDiagram
    participant A as Super Admin A
    participant ACC as ACC service
    participant B as Super Admin B
    A->>ACC: POST /role-assignments (role=ADMIN)
    ACC-->>A: 202 request PENDING_APPROVAL
    ACC->>B: Thông báo yêu cầu
    B->>ACC: POST /role-assignment-requests/{id}/approve
    ACC->>ACC: kiểm tra B != A, B != target, chưa hết hạn
    ACC-->>B: 200 assignment ACTIVE
```

### UC-ACC-013 — Khóa/mở khóa tài khoản
| Mục | Nội dung |
|---|---|
| Actors | Admin, Super Admin |
| Trigger | Phát hiện bot giữ ghế hàng loạt, gian lận, yêu cầu của chủ tài khoản |
| Preconditions | Đối tượng không phải chính mình; Admin không khóa Admin/SA |
| Postconditions | LOCKED + phiên bị thu hồi; vé đã mua giữ nguyên |
| Main Flow | 1. Tra cứu user → 2. Xem chi tiết (PII che) → 3. Khóa, nhập lý do → 4. Hệ thống thu hồi phiên, phát `identity.user.locked` |
| Alternative | A1. Mở khóa. A2. Buộc đặt lại mật khẩu/2FA |
| Exception | E1. Tự khóa. E2. Không đủ thẩm quyền. E3. Min Super Admin |
| Business Rules | BR-ACC-025, BR-ACC-027, BR-ACC-028, BR-ACC-030 |
| Permissions | PERM-ACC-026, PERM-ACC-027, PERM-ACC-028, PERM-ACC-029 |
| Requirements | FR-ACC-015 |
| Acceptance Criteria | AC-ACC-026, AC-ACC-027 |

### UC-ACC-014 — Xem lịch sử hoạt động
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập; Admin (hỗ trợ) |
| Trigger | Kiểm tra truy cập lạ |
| Preconditions | Đã đăng nhập |
| Postconditions | Không đổi dữ liệu; truy cập của Admin được audit |
| Main Flow | 1. Mở SCR-ACC-009 → 2. Lọc theo loại/thời gian → 3. Thấy "Đăng nhập lúc 02:13 từ Chrome/Windows" → 4. Bấm "Không phải tôi" → chuyển SCR-ACC-008 |
| Alternative | A1. Admin xem với `supportCaseId` |
| Exception | E1. Khoảng thời gian > 180 ngày |
| Business Rules | BR-ACC-028, BR-ACC-030, BR-ACC-032 |
| Permissions | PERM-ACC-012, PERM-ACC-030 |
| Requirements | FR-ACC-016 |
| Acceptance Criteria | AC-ACC-028 |

---

## Bổ sung theo đặc tả v2

### UC-ACC-015 — Đăng nhập bằng SĐT/OTP và xác minh SĐT
| Mục | Nội dung |
|---|---|
| Actors | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| Trigger | Khách muốn vào nhanh bằng điện thoại trước giờ mở bán; khách cập nhật SĐT trên SCR-ACC-006 |
| Preconditions | Đăng nhập: SĐT đã xác minh và tài khoản ACTIVE. Xác minh: SĐT hợp lệ E.164, chưa thuộc tài khoản khác |
| Postconditions | Đăng nhập: phiên mới (`auth_method` = `PHONE_OTP` hoặc `PASSWORD`). Xác minh: `phone_verified_at` được ghi |
| Main Flow | 1. Mở SCR-ACC-002, chọn tab "Số điện thoại" → 2. Nhập SĐT, bấm "Gửi mã" (API-ACC-044, `purpose=LOGIN`) → 3. Nhận SMS mô phỏng → 4. Nhập 6 số (API-ACC-045) → 5. Hệ thống áp dụng giới hạn phiên (BR-ACC-045), chấm rủi ro (BR-ACC-044), cấp token |
| Alternative | A1. Nhập SĐT + mật khẩu (API-ACC-004 với `identifier`). A2. Xác minh SĐT: `purpose=PHONE_VERIFY` từ SCR-ACC-006. A3. Rủi ro HIGH → thử thách OTP email trước khi cấp phiên |
| Exception | E1. Sai mã 5 lần → hủy mã, 429. E2. Mã hết hạn → 410. E3. Gửi lại trước 60s → 429 `ACC_OTP_RESEND_TOO_SOON`. E4. SĐT không tồn tại/chưa xác minh → vẫn 202, không gửi SMS (chống dò tài khoản) |
| Business Rules | BR-ACC-007, BR-ACC-034, BR-ACC-035, BR-ACC-044, BR-ACC-045 |
| Permissions | PERM-ACC-002, PERM-ACC-033 |
| Requirements | FR-ACC-002, FR-ACC-018 |
| Acceptance Criteria | AC-ACC-029, AC-ACC-040, AC-ACC-041 |

### UC-ACC-016 — Đăng nhập/liên kết Google
| Mục | Nội dung |
|---|---|
| Actors | Guest; IdP Google (Phase 1: IdP giả lập sandbox) |
| Trigger | Khách bấm "Tiếp tục với Google" trên SCR-ACC-001/002 |
| Preconditions | IdP được cấu hình; trình duyệt chấp nhận cookie `vt_oauth` |
| Postconditions | Tài khoản mới ACTIVE hoặc `external_identities` được liên kết; phiên mới `auth_method=GOOGLE` |
| Main Flow | 1. API-ACC-046 chuyển hướng tới IdP với `state` + PKCE → 2. IdP trả về SCR-ACC-022 → 3. API-ACC-047 xác minh `state`, đổi mã, đọc `email_verified` → 4. Chưa có tài khoản: tạo user ACTIVE, gắn ROLE-02 → 5. Cấp token, quay về `returnUrl` |
| Alternative | A1. Email đã có tài khoản mật khẩu → trả `linkToken`, người dùng nhập mật khẩu (API-ACC-048) để liên kết. A2. Đã liên kết → đăng nhập ngay |
| Exception | E1. `state` sai → 400 `ACC_OAUTH_STATE_INVALID`. E2. Email chưa xác minh → 403 `ACC_OAUTH_EMAIL_UNVERIFIED`. E3. IdP lỗi/timeout → 502 `ACC_OAUTH_PROVIDER_ERROR`. E4. Tài khoản LOCKED → 423 như đăng nhập thường |
| Business Rules | BR-ACC-036, BR-ACC-044, BR-ACC-045 |
| Permissions | PERM-ACC-034 |
| Requirements | FR-ACC-017 |
| Acceptance Criteria | AC-ACC-038, AC-ACC-039 |

### UC-ACC-017 — Hồ sơ mở rộng, sở thích và tùy chọn thông báo
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| Trigger | Khách chuẩn bị mua vé cho một sự kiện lớn và muốn gợi ý ghế phù hợp |
| Preconditions | Đã đăng nhập, tài khoản ACTIVE |
| Postconditions | `user_profiles`/`notification_preferences` cập nhật; phát `identity.profile.preferences_updated` / `identity.notification_preferences.updated` (nội bộ) |
| Main Flow | 1. SCR-ACC-006: đặt ảnh đại diện (API-ACC-050) → 2. SCR-ACC-018: chọn thể loại, vị trí ghế ưa thích, số ghế liền nhau, nhu cầu tiếp cận + tích đồng ý (API-ACC-053) → 3. SCR-ACC-019: bật/tắt từng loại thông báo theo kênh (API-ACC-055) |
| Alternative | A1. Rút đồng ý tiếp cận → xóa nhu cầu tiếp cận. A2. Xóa ảnh đại diện (API-ACC-051) |
| Exception | E1. Ảnh sai định dạng/quá 2 MB → 422 `ACC_AVATAR_INVALID`. E2. Thiếu đồng ý cho dữ liệu tiếp cận → 422 `ACC_CONSENT_REQUIRED`. E3. Tắt hết kênh của loại bắt buộc → 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED`. E4. `If-Match` lệch → 412 |
| Business Rules | BR-ACC-038, BR-ACC-039, BR-ACC-040 |
| Permissions | PERM-ACC-008, PERM-ACC-036, PERM-ACC-037 |
| Requirements | FR-ACC-011, FR-ACC-019, FR-ACC-020 |
| Acceptance Criteria | AC-ACC-032, AC-ACC-042, AC-ACC-043 |

### UC-ACC-018 — Tự khóa hoặc xóa tài khoản
| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Nghi bị lộ mật khẩu (tự khóa); không còn dùng dịch vụ (xóa) |
| Preconditions | Đã đăng nhập; xác nhận lại mật khẩu hoặc OTP |
| Postconditions | Tự khóa: `LOCKED` (`lock_reason_code=USER_REQUEST`), mọi phiên REVOKED. Xóa: `PENDING_DELETION`, sau 14 ngày `DELETED` + ẩn danh PII + `identity.user.deleted` |
| Main Flow | 1. SCR-ACC-020 → 2. Chọn "Xóa tài khoản" → 3. Hệ thống kiểm tra điều kiện chặn (vé chưa diễn ra, giao dịch/hoàn tiền đang xử lý, tranh chấp mở) qua service interface của MOD-08/09/10 → 4. Không có chặn: tạo `account_closure_requests` PENDING, thu hồi phiên → 5. Job hết thời gian chờ ẩn danh hóa |
| Alternative | A1. Tự khóa: API-ACC-056 `type=LOCK`, mở lại bằng link (SCR-ACC-021, API-ACC-058). A2. Hủy yêu cầu xóa trong 14 ngày (API-ACC-057) |
| Exception | E1. Còn điều kiện chặn → 409 `ACC_ACCOUNT_DELETION_BLOCKED` kèm danh sách. E2. Đã có yêu cầu đang chờ → 409 `ACC_ACCOUNT_REQUEST_EXISTS`. E3. Là chủ sở hữu tổ chức → chặn cho đến khi chuyển quyền (UC-ACC-020) |
| Business Rules | BR-ACC-041, BR-ACC-042 |
| Permissions | PERM-ACC-038 |
| Requirements | FR-ACC-021 |
| Acceptance Criteria | AC-ACC-044, AC-ACC-045 |

### UC-ACC-019 — Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường
| Mục | Nội dung |
|---|---|
| Actors | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| Trigger | Nhận cảnh báo "Đăng nhập mới từ thiết bị lạ" qua MOD-14 |
| Preconditions | Có bản ghi `login_history` trong 180 ngày |
| Postconditions | Bản ghi được xác nhận/không xác nhận; nếu "Không phải tôi" thì phiên liên quan REVOKED và gợi ý đổi mật khẩu |
| Main Flow | 1. Mở SCR-ACC-008 tab "Lịch sử đăng nhập" (API-ACC-059) → 2. Thấy dòng rủi ro HIGH được đánh dấu → 3. Bấm "Không phải tôi" (API-ACC-061 `DENIED`) → 4. Hệ thống thu hồi phiên, chuyển tới đổi mật khẩu |
| Alternative | A1. Bấm "Đúng là tôi" (`CONFIRMED`). A2. Admin xem qua API-ACC-060 |
| Exception | E1. Khoảng thời gian > 180 ngày → 422. E2. Admin thiếu `supportCaseId` → 422 |
| Business Rules | BR-ACC-030, BR-ACC-043, BR-ACC-044 |
| Permissions | PERM-ACC-010, PERM-ACC-039, PERM-ACC-040 |
| Requirements | FR-ACC-022, FR-ACC-023 |
| Acceptance Criteria | AC-ACC-046, AC-ACC-047 |

### UC-ACC-020 — Chuyển quyền sở hữu tổ chức
| Mục | Nội dung |
|---|---|
| Actors | Organizer là chủ sở hữu; Organizer nhận |
| Trigger | Chủ sở hữu rời công ty tổ chức sự kiện |
| Preconditions | Tổ chức ACTIVE; người nhận là thành viên ACTIVE có role ORGANIZER trong tổ chức; cả hai đã bật 2FA; không có yêu cầu chuyển đang chờ |
| Postconditions | `organizations.owner_user_id` = người nhận; người cũ vẫn là Organizer; phát `identity.organization.ownership_transferred` |
| Main Flow | 1. SCR-ACC-011 mục "Chuyển quyền" → 2. Chọn người nhận, xác thực bước-tăng (OTP) → 3. API-ACC-063 tạo yêu cầu PENDING (hạn 72 giờ) → 4. Người nhận mở SCR-ACC-023, chấp nhận (API-ACC-064) → 5. Hệ thống khóa dòng tổ chức, đổi chủ sở hữu, ghi audit |
| Alternative | A1. Người nhận từ chối → DECLINED. A2. Chủ sở hữu hủy (API-ACC-065) |
| Exception | E1. Người nhận không hợp lệ → 422 `ACC_TRANSFER_TARGET_INVALID`. E2. Đã có yêu cầu chờ → 409 `ACC_TRANSFER_PENDING_EXISTS`. E3. Quá 72 giờ → EXPIRED. E4. Thiếu bước-tăng → 401 `ACC_STEP_UP_REQUIRED` |
| Business Rules | BR-ACC-046 |
| Permissions | PERM-ACC-042, PERM-ACC-043 |
| Requirements | FR-ACC-024 |
| Acceptance Criteria | AC-ACC-048 |

### UC-ACC-021 — Quản lý danh mục role-permission và xem lịch sử quyền
| Mục | Nội dung |
|---|---|
| Actors | Super Admin (đề xuất), Super Admin khác (duyệt); Organizer/Auditor (xem lịch sử) |
| Trigger | Thêm module mới cần cấp permission cho role ANALYST |
| Preconditions | Role và permission tồn tại trong danh mục |
| Postconditions | Ánh xạ role → permission thay đổi sau khi duyệt; `role_permission_changes` có bản ghi; phát `identity.role_permission.changed`; cache quyền làm mới |
| Main Flow | 1. SCR-ACC-024 xem danh mục (API-ACC-067/068) → 2. Tạo yêu cầu thay đổi (API-ACC-069) → 3. ACC gửi yêu cầu phê duyệt loại `ROLE_PERMISSION_CHANGE` qua engine → 4. Super Admin khác duyệt trên SCR-ACC-027 → 5. Áp dụng thay đổi |
| Alternative | A1. Organizer xem lịch sử phân quyền tổ chức (API-ACC-070, tab trên SCR-ACC-012). A2. Auditor/Admin xem toàn nền tảng (SCR-ACC-025) |
| Exception | E1. Tự duyệt → 403 `ACC_APPROVAL_SELF_DECISION`. E2. Gỡ permission bắt buộc bởi SoD → 422 `ACC_PERMISSION_REQUIRED_BY_SOD` |
| Business Rules | BR-ACC-049, BR-ACC-050, BR-ACC-053 |
| Permissions | PERM-ACC-032, PERM-ACC-045, PERM-ACC-046, PERM-ACC-047, PERM-ACC-052 |
| Requirements | FR-ACC-025, FR-ACC-026 |
| Acceptance Criteria | AC-ACC-049, AC-ACC-050 |

### UC-ACC-022 — Xử lý tài khoản vi phạm
| Mục | Nội dung |
|---|---|
| Actors | Admin; MOD-16 (tín hiệu bot), MOD-11 (bất thường); Admin/Support báo cáo thủ công |
| Trigger | `access.risk.flagged` cho một user trong đợt mở bán |
| Preconditions | User tồn tại, chưa DELETED |
| Postconditions | Hồ sơ vi phạm ACTIONED/DISMISSED; nếu `LOCK` thì user LOCKED qua luồng khóa (UC-ACC-013); phát `identity.violation.resolved` (nội bộ) |
| Main Flow | 1. Consumer nhận sự kiện, gộp vào hồ sơ OPEN cùng user/loại (khử trùng theo `event_id`) → 2. Admin mở SCR-ACC-026 (API-ACC-071) → 3. Xem tín hiệu, lịch sử → 4. Chọn hành động và lý do (API-ACC-073) |
| Alternative | A1. Báo cáo thủ công (API-ACC-072). A2. `WARN` gửi thông báo qua MOD-14 |
| Exception | E1. Người xử lý là người báo cáo → 403. E2. Hồ sơ đã xử lý → 409 `ACC_VIOLATION_ALREADY_RESOLVED` |
| Business Rules | BR-ACC-025, BR-ACC-051 |
| Permissions | PERM-ACC-048, PERM-ACC-049, PERM-ACC-050 |
| Requirements | FR-ACC-027 |
| Acceptance Criteria | AC-ACC-051 |

### UC-ACC-023 — Gửi và xử lý yêu cầu phê duyệt 1–2 cấp
| Mục | Nội dung |
|---|---|
| Actors | Module nghiệp vụ sở hữu đối tượng (MOD-02, 03, 07, 08, 12, 19, 20 và ACC); người yêu cầu; người duyệt cấp 1/cấp 2 |
| Trigger | Organizer gửi duyệt sự kiện; Accountant đề xuất hoàn tiền hàng loạt; Operations đề xuất thay đổi sơ đồ sau mở bán… |
| Preconditions | Có `approval_policies` ACTIVE cho `subjectType`; đối tượng ở trạng thái chờ duyệt do module sở hữu đặt |
| Postconditions | `approval_requests` APPROVED/REJECTED/CANCELLED/EXPIRED; `approval_steps` bất biến; sự kiện `identity.approval.*` phát qua outbox; module sở hữu tự đổi trạng thái đối tượng |
| Main Flow | 1. Module gọi `ApprovalService.requestApproval` hoặc API-ACC-074 với `Idempotency-Key` → 2. Engine tìm policy, xác định 1 hay 2 cấp, phát `identity.approval.requested`, đẩy `approval.inbox_updated` → 3. Người duyệt cấp 1 (khác người yêu cầu) mở hộp phê duyệt của portal (SCR-ACC-027..030) → 4. Duyệt (API-ACC-077) → 5. Một cấp: APPROVED, phát `identity.approval.approved`; hai cấp: chờ cấp 2 → 6. Người duyệt cấp 2 (khác cả hai) duyệt → APPROVED |
| Alternative | A1. Từ chối có lý do → REJECTED, phát `identity.approval.rejected`. A2. Người yêu cầu hủy (API-ACC-078) → CANCELLED. A3. Quá hạn → EXPIRED |
| Exception | E1. Đã có yêu cầu PENDING cho đối tượng → 409 `ACC_APPROVAL_ALREADY_PENDING`. E2. Tự duyệt → 403 `ACC_APPROVAL_SELF_DECISION`. E3. Cùng người duyệt hai cấp → 403 `ACC_APPROVAL_DUPLICATE_APPROVER`. E4. Thiếu quyền cấp → 403 `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED`. E5. Hai người duyệt đồng thời → người sau nhận 409 `ACC_APPROVAL_NOT_PENDING`. E6. Đã hết hạn → 410 `ACC_APPROVAL_EXPIRED` |
| Business Rules | BR-ACC-052, BR-ACC-053, BR-ACC-054, BR-ACC-055, BR-ACC-056 |
| Permissions | PERM-ACC-051, PERM-ACC-052, PERM-ACC-053, PERM-ACC-054, PERM-ACC-055, PERM-ACC-056 |
| Requirements | FR-ACC-028, FR-ACC-029 |
| Acceptance Criteria | AC-ACC-033, AC-ACC-052, AC-ACC-053, AC-ACC-054, AC-ACC-055, AC-ACC-056 |
