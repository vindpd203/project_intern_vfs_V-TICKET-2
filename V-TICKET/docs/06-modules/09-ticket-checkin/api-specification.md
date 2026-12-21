# API Specification — MOD-09 Ticket Issuance & Check-in (TKT)

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 + `code` dạng `TKT_*`. Cursor pagination. Auth JWT Bearer (ADR-011). Mọi API: **Status = Planned**.
> Không có API tạo vé công khai — vé chỉ sinh từ `booking.order.paid` (BR-TKT-001).

## 1. Danh mục

| API | Method | Endpoint | Permission | Idempotency | Feature | Status |
|---|---|---|---|---|---|---|
| API-TKT-001 | GET | `/me/tickets` | PERM-TKT-001 | — | FEAT-TKT-001, 004, 015 | Planned |
| API-TKT-002 | GET | `/me/tickets/{ticketId}` | PERM-TKT-001 | — | FEAT-TKT-004 | Planned |
| API-TKT-003 | GET | `/me/tickets/{ticketId}/qr-tokens` | PERM-TKT-004 | — | FEAT-TKT-002 | Planned |
| API-TKT-004 | GET | `/me/tickets/{ticketId}/pdf` | PERM-TKT-005 | — | FEAT-TKT-003 | Planned |
| API-TKT-005 | POST | `/me/tickets/{ticketId}/transfers` (tạo yêu cầu, chờ người nhận chấp nhận) | PERM-TKT-006 | `Idempotency-Key` bắt buộc | FEAT-TKT-010 | Planned |
| API-TKT-006 | POST | `/me/tickets/{ticketId}/reissue` | PERM-TKT-007 | `Idempotency-Key` bắt buộc | FEAT-TKT-009 | Planned |
| API-TKT-007 | POST | `/tickets/{ticketId}/reissue` | PERM-TKT-008 | `Idempotency-Key` bắt buộc | FEAT-TKT-009 | Planned |
| API-TKT-008 | POST | `/tickets/{ticketId}/revoke` | PERM-TKT-009 | Tự nhiên (state guard) | FEAT-TKT-008 | Planned |
| API-TKT-009 | GET | `/tickets/{ticketId}/ownerships` | PERM-TKT-010 | — | FEAT-TKT-004 | Planned |
| API-TKT-010 | GET | `/organizer/performances/{performanceId}/tickets` | PERM-TKT-002 | — | FEAT-TKT-004 | Planned |
| API-TKT-011 | POST | `/staff/scans/verify` | PERM-TKT-011 | `scanId` | FEAT-TKT-005 | Planned |
| API-TKT-012 | POST | `/staff/checkins` | PERM-TKT-012 | `scanId` | FEAT-TKT-006, 007 | Planned |
| API-TKT-013 | GET | `/staff/assignments/me` | PERM-TKT-011 | — | FEAT-TKT-006, 012 | Planned |
| API-TKT-014 | POST | ~~`/venues/{venueId}/gates`~~ | PERM-TKT-014 | Unique `code` | FEAT-TKT-012 | Deprecated (ADR-014) → API-TKT-037 (danh mục cổng địa điểm thuộc `venue_gates` của MOD-02) |
| API-TKT-015 | GET | ~~`/venues/{venueId}/gates`~~ | PERM-TKT-014 | — | FEAT-TKT-012 | Deprecated (ADR-014) → API-TKT-038 |
| API-TKT-016 | PATCH | `/gates/{gateId}` | PERM-TKT-014 (+ PERM-TKT-016 cho `offlineEnabled`) | `If-Match` version | FEAT-TKT-012, 007 | Planned |
| API-TKT-017 | POST | `/performances/{performanceId}/staff-assignments` | PERM-TKT-015 | Partial unique ACTIVE | FEAT-TKT-012 | Planned |
| API-TKT-018 | DELETE | `/staff-assignments/{assignmentId}` | PERM-TKT-015 | Tự nhiên | FEAT-TKT-012 | Planned |
| API-TKT-019 | GET | `/performances/{performanceId}/staff-assignments` | PERM-TKT-015 | — | FEAT-TKT-012 | Planned |
| API-TKT-020 | GET | `/performances/{performanceId}/checkin-stats` | PERM-TKT-013 | — | FEAT-TKT-011 | Planned |
| API-TKT-021 | POST | `/staff/checkins/offline-sync` | PERM-TKT-012 | `scanId` từng dòng | FEAT-TKT-007 (Phase 2 mở rộng) | Planned |
| API-TKT-022 | GET | `/staff/performances/{performanceId}/offline-bundle` | PERM-TKT-012 + cổng `offline_enabled` | — | FEAT-TKT-007 (Phase 2 mở rộng) | Planned |
| API-TKT-023 | POST | `/admin/ticket-signing-keys/rotate` | PERM-TKT-017 | Tự nhiên | FEAT-TKT-002 | Planned |
| API-TKT-024 | GET | `/tickets/{ticketId}` | PERM-TKT-002 / PERM-TKT-003 | — | FEAT-TKT-004 | Planned |
| API-TKT-025 | PUT | `/me/tickets/{ticketId}/attendee` | PERM-TKT-019 | Tự nhiên (ghi đè) | FEAT-TKT-013 | Planned |
| API-TKT-026 | POST | `/me/tickets/{ticketId}/email-resend` | PERM-TKT-020 | Khóa `ticketId` + giờ (gửi tới Notification Center) | FEAT-TKT-014 | Planned |
| API-TKT-027 | GET | `/me/tickets/{ticketId}/entry-guide` | PERM-TKT-001 | — | FEAT-TKT-016 | Planned |
| API-TKT-028 | GET | `/me/tickets/{ticketId}/refund-eligibility` | PERM-TKT-001 | — | FEAT-TKT-017 | Planned |
| API-TKT-029 | GET | `/me/ticket-transfers` | PERM-TKT-001 / PERM-TKT-021 | — | FEAT-TKT-010, 015 | Planned |
| API-TKT-030 | POST | `/me/ticket-transfers/{transferId}/accept` | PERM-TKT-021 | `Idempotency-Key` bắt buộc | FEAT-TKT-010 | Planned |
| API-TKT-031 | POST | `/me/ticket-transfers/{transferId}/decline` | PERM-TKT-021 | Tự nhiên (state guard) | FEAT-TKT-010 | Planned |
| API-TKT-032 | POST | `/me/ticket-transfers/{transferId}/cancel` | PERM-TKT-006 | Tự nhiên (state guard) | FEAT-TKT-010 | Planned |
| API-TKT-033 | POST | `/staff/checkins/manual` | PERM-TKT-022 | `scanId` | FEAT-TKT-018 | Planned |
| API-TKT-034 | POST | `/staff/checkin-exceptions` | PERM-TKT-023 | `Idempotency-Key` bắt buộc | FEAT-TKT-019 | Planned |
| API-TKT-035 | GET | `/staff/checkin-exceptions/{exceptionId}` | PERM-TKT-023 | — | FEAT-TKT-019 | Planned |
| API-TKT-036 | GET | `/performances/{performanceId}/checkin-exceptions` | PERM-TKT-024 | — | FEAT-TKT-019 | Planned |
| API-TKT-037 | POST | `/performances/{performanceId}/gates/sync` | PERM-TKT-014 | Tự nhiên (upsert theo `venue_gate_id`) | FEAT-TKT-012 | Planned |
| API-TKT-038 | GET | `/performances/{performanceId}/gates` | PERM-TKT-014 / PERM-TKT-013 | — | FEAT-TKT-012 | Planned |
| API-TKT-039 | GET | `/performances/{performanceId}/gates/load` | PERM-TKT-013 | — | FEAT-TKT-011, 020 | Planned |
| API-TKT-040 | POST | `/performances/{performanceId}/gate-dispatches` | PERM-TKT-025 | `Idempotency-Key` bắt buộc | FEAT-TKT-020 | Planned |
| API-TKT-041 | POST | `/gate-dispatches/{dispatchId}/cancel` | PERM-TKT-025 | Tự nhiên (state guard) | FEAT-TKT-020 | Planned |
| API-TKT-042 | POST | `/staff/gates/{gateId}/overload-reports` | PERM-TKT-012 | Gộp 10 phút/cổng | FEAT-TKT-020 | Planned |
| API-TKT-043 | GET | `/tickets/{ticketId}/verifications` | PERM-TKT-018 | — | FEAT-TKT-021 | Planned |
| API-TKT-044 | GET | `/performances/{performanceId}/scan-anomalies` | PERM-TKT-026 | — | FEAT-TKT-021 | Planned |
| API-TKT-045 | POST | `/me/support-cases` | PERM-TKT-027 (Staff tạo hộ: PERM-TKT-029, `requesterUserId`) | `Idempotency-Key` bắt buộc | FEAT-TKT-022, 025 | Planned |
| API-TKT-046 | GET | `/me/support-cases` | PERM-TKT-027 | — | FEAT-TKT-026 | Planned |
| API-TKT-047 | GET | `/support-cases/{caseId}` | PERM-TKT-027 (Own) / PERM-TKT-028 | — | FEAT-TKT-024, 025, 026 | Planned |
| API-TKT-048 | POST | `/support-cases/{caseId}/messages` | PERM-TKT-027 / PERM-TKT-029 | `clientMessageId` | FEAT-TKT-024 | Planned |
| API-TKT-049 | POST | `/support-cases/{caseId}/attachments` | PERM-TKT-027 / PERM-TKT-029 | `sha256` trùng trong case → trả tệp cũ | FEAT-TKT-022, 024 | Planned |
| API-TKT-050 | GET | `/support-cases` (hàng đợi người xử lý) | PERM-TKT-028 | — | FEAT-TKT-023 | Planned |
| API-TKT-051 | POST | `/support-cases/{caseId}/assignment` | PERM-TKT-030 (tự nhận: PERM-TKT-029) | `If-Match` version | FEAT-TKT-023 | Planned |
| API-TKT-052 | POST | `/support-cases/{caseId}/escalations` | PERM-TKT-031 | `If-Match` version | FEAT-TKT-026 | Planned |
| API-TKT-053 | POST | `/support-cases/{caseId}/transitions` | PERM-TKT-029 (người xử lý) / PERM-TKT-027 (khách: `WITHDRAW`, `REOPEN`) | `If-Match` version | FEAT-TKT-025, 026, 027 | Planned |
| API-TKT-054 | POST | `/me/support-cases/{caseId}/rating` | PERM-TKT-027 | Unique một lần/case | FEAT-TKT-027 | Planned |
| API-TKT-055 | GET | `/support-cases/satisfaction-stats` | PERM-TKT-032 | — | FEAT-TKT-027 | Planned |
| API-TKT-056 | PATCH | `/scan-anomalies/{anomalyId}` | PERM-TKT-026 (Organizer, Operator, Admin) | `If-Match` version | FEAT-TKT-021 | Planned |

## 2. Chi tiết

### API-TKT-001 / 002 — Vé của tôi
| Mục | Nội dung |
|---|---|
| Query (001) | `group` ∈ `ALL`, `UPCOMING` (mặc định), `USED`, `CANCELLED`, `TRANSFERRING` (BR-TKT-031, FEAT-TKT-015); `status` (lọc thô, giữ tương thích), `cursor`, `limit` |
| Response 200 | `{ counts: {upcoming, used, cancelled, transferring}, items: [{ ticketId, ticketRef, group, badge, event, performance: {id, startsAt, venue}, seat: {section, row, number, label}, tier, status, lockReason?, attendeeNameMasked?, transferable, reissuable, refundable }], nextCursor }` |
| Errors | 404 `TKT_NOT_FOUND` (vé không thuộc user) |

### API-TKT-003 — Token QR động
| Mục | Nội dung |
|---|---|
| Query | `fromWindow?` (mặc định cửa sổ hiện tại), `count` (1–180, mặc định 180 = 3 giờ) |
| Response 200 | `{ serverTime, rotationSeconds: 60, tokens: [{ window, token: "VT1.eyJyIjoi…In0.MEUCIQ…" }] }` |
| BR | BR-TKT-006, 007, 026 |
| Errors | 409 `TKT_TICKET_NOT_ACTIVE`; 429 `TKT_RATE_LIMITED` |

### API-TKT-004 — PDF
| Mục | Nội dung |
|---|---|
| Response | 200 `application/pdf`; header `Cache-Control: no-store` |
| Errors | 409 `TKT_TICKET_NOT_ACTIVE`; 429 `TKT_RATE_LIMITED` |

### API-TKT-005 — Chuyển nhượng
| Mục | Nội dung |
|---|---|
| Body | `{ recipientEmail, message? }` |
| Response 202 | `{ transferId, status: "PENDING", expiresAt, ticketStatus: "LOCKED", recipient: { displayNameMasked }, feeCharged }` — cập nhật ADR-014: vé chỉ chuyển khi người nhận chấp nhận (API-TKT-030) |
| BR | BR-TKT-003, 017, 018, 027, 028, 033 |
| Errors | 402 `TKT_TRANSFER_FEE_FAILED`; 409 `TKT_TICKET_LOCKED`, `TKT_TICKET_NOT_ACTIVE`, `TKT_TRANSFER_FAILED_FEE_REFUNDED`, `TKT_TRANSFER_PENDING_EXISTS`; 422 `TKT_TRANSFER_DISABLED`, `TKT_TRANSFER_NOT_ALLOWED`, `TKT_TRANSFER_CUTOFF_PASSED`, `TKT_TRANSFER_LIMIT_EXCEEDED`, `TKT_RECIPIENT_INVALID`; 429 |
| Transaction | Saga: PAY charge → TX khóa vé `LOCKED(TRANSFER)` + `ticket_transfers PENDING` → (lỗi) PAY refund |

Ví dụ:

```http
POST /api/v1/me/tickets/0193f1b0-2222-7ccc-8ddd-eeeeffff0002/transfers
Authorization: Bearer <access-token>
Idempotency-Key: 9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d
Content-Type: application/json

{ "recipientEmail": "ban.cua.toi@example.com" }
```

```json
{ "transferId": "0193f1b1-…", "status": "PENDING", "expiresAt": "2026-12-30T12:00:00Z", "ticketStatus": "LOCKED",
  "recipient": { "displayNameMasked": "Tr*** T** B" }, "feeCharged": 0 }
```

### API-TKT-006 / 007 — Cấp lại
| Mục | Nội dung |
|---|---|
| Body (006) | `{ reason: "QR_COMPROMISED" }` |
| Body (007) | `{ reason: "SUPPORT" \| "RECOVERY_SEAT_CHANGE", supportCaseId?, newPerformanceSeatId?, recoveryOfferId? }` |
| Response 200 | `{ oldTicketId, newTicketId, newTicketRef }` — phát `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.reissued` |
| BR | BR-TKT-016, 023, 027, 028 |
| Errors | 409 `TKT_TICKET_ALREADY_USED`, `TKT_TICKET_LOCKED`; 422 `TKT_REISSUE_LIMIT_EXCEEDED`, `TKT_SEAT_CHANGE_NOT_CONSENTED`, `TKT_PERFORMANCE_STARTED` |

MOD-12 gọi cùng logic qua service interface nội bộ `TicketReissueService.reissueForRecovery(offerId)` (không qua REST).

### API-TKT-008 — Thu hồi
| Mục | Nội dung |
|---|---|
| Body | `{ reason: "FRAUD" \| "DISPUTE", note }` (`REFUND`/`PERFORMANCE_CANCELLED` chỉ hệ thống) |
| Response 200 | `{ ticketId, status: "REVOKED" }` |
| Errors | 403 `TKT_FORBIDDEN`; 409 `TKT_TICKET_ALREADY_USED`; 400 `TKT_VALIDATION_FAILED` |

### API-TKT-009 / 024 / 010 — Tra cứu
| API | Response |
|---|---|
| API-TKT-009 | `[{ ownerMasked (hoặc đầy đủ nếu Own), acquiredVia, validFrom, validTo, ticketRef }]` theo `lineage_root_id` |
| API-TKT-024 | Chi tiết vé (che PII); Operator/Admin cần query `supportCaseId` |
| API-TKT-010 | Danh sách vé của suất: `ticketRef`, ghế, hạng, trạng thái, `ownerMasked`, `checkedInAt`, lọc `status`, `section`, `q` (ticketRef/mã đơn) |

### API-TKT-011 / 012 — Xác minh và check-in
| Mục | Nội dung |
|---|---|
| Body | `{ token, gateId, deviceId, scanId }` |
| Response 200 | `{ result: "ACCEPTED" \| "VALID" \| "REJECTED_*", ticket?: { section, row, seat, tier, ownerMasked, status }, firstCheckin?: { gateCode, at }, warning?: "SEAT_BLOCKED_INCIDENT" }` — từ chối nghiệp vụ vẫn trả **200** với `result` (để app hiển thị nhanh); lỗi quyền/định dạng mới dùng 4xx |
| BR | BR-TKT-004, 009, 010, 011, 012, 013, 014, 020, 024, 028, 037, 046 |
| Kết quả bổ sung (đặc tả v2) | `REJECTED_WRONG_EVENT`; response từ chối có `exceptionAllowed: true` khi lý do thuộc BR-TKT-035 (app hiện nút "Yêu cầu ngoại lệ"); `dispatchNote?` khi cổng nhận khách theo điều phối |
| Errors | 400 `TKT_VALIDATION_FAILED`; 403 `TKT_ASSIGNMENT_INACTIVE`; 429 `TKT_RATE_LIMITED` |
| Transaction | Check-in: TX đơn (§4 data-model) |

Ví dụ response từ chối:

```json
{ "result": "REJECTED_ALREADY_CHECKED_IN",
  "ticket": { "section": "B", "row": "12", "seat": "07", "tier": "VIP", "ownerMasked": "Ng*** V** A", "status": "CHECKED_IN" },
  "firstCheckin": { "gateCode": "G2", "at": "2026-12-31T12:41:07Z" } }
```

### API-TKT-013 — Ca của tôi
| Response 200 | `[{ assignmentId, performance: {id, name, startsAt}, gate?: {id, code}, validUntil }]` |
|---|---|

### API-TKT-014..016 — Cổng
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-014 | Deprecated (ADR-014) → API-TKT-037 | — |
| API-TKT-015 | Deprecated (ADR-014) → API-TKT-038 | — |
| API-TKT-016 | `{ name?, allowedSectionIds?, capacityPerMinute?, status?, offlineEnabled? }` (cổng theo suất) | 403 (`offlineEnabled` cần Operator); 409 `TKT_VERSION_CONFLICT`; 422 `TKT_SECTION_INVALID` |

### API-TKT-017..019 — Phân công
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-017 | `{ userId, gateId? }` → 201 `{ assignmentId, validUntil }` | 409 `TKT_ASSIGNMENT_EXISTS`; 422 `TKT_STAFF_NOT_MEMBER`, `TKT_PERFORMANCE_ENDED` |
| API-TKT-018 | → 200 `{ status: "REVOKED" }` | 404 |
| API-TKT-019 | → danh sách assignment (tên Staff đầy đủ — Staff là thành viên tổ chức) | — |

### API-TKT-020 — Thống kê
| Mục | Nội dung |
|---|---|
| Query | `groupBy` (`gate`,`bucket`,`tier`,`section`), `from`, `to` |
| Response 200 | `{ issued, checkedIn, rate, rejectedByReason: {…}, duplicatesOffline, byGate: [{gateCode, checkedIn, rejected, lastScanAt}], timeline: [{bucketStart, checkedIn}] }` |

### API-TKT-021 / 022 — Offline (Phase 2 mở rộng)
| API | Nội dung | Errors |
|---|---|---|
| API-TKT-022 | → `{ generatedAt, expiresAt (+30 phút), publicKeys[{kid, key}], tickets: [{ refHash, qrVersion, sectionId, status }] }` — không PII; nén gzip | 403 `TKT_OFFLINE_NOT_ENABLED` |
| API-TKT-021 | Body `{ deviceId, gateId, scans: [{ scanId, ticketRef, qrVersion, scannedAt, localResult }] }` (≤ 500 dòng) → `{ applied, duplicates: [{scanId, firstScanId}], rejected: [...] }` | 422 `TKT_BUNDLE_EXPIRED` |

### API-TKT-023 — Xoay khóa
| Mục | Nội dung |
|---|---|
| Body | `{ reason, compromised: false }` |
| Response 200 | `{ newKid, previousKid, previousStatus: "VERIFY_ONLY" \| "REVOKED", affectedTickets? }` |
| Errors | 403; 409 `TKT_ROTATION_IN_PROGRESS` |

### API-TKT-025 — Cập nhật người tham dự
| Mục | Nội dung |
|---|---|
| Body | `{ attendeeName, attendeeEmail? }` (gửi `attendeeName: null` để xóa) |
| Response 200 | `{ ticketId, attendee: { nameMasked, hasEmail }, editableUntil }` |
| BR | BR-TKT-029 |
| Errors | 409 `TKT_TICKET_NOT_ACTIVE`; 422 `TKT_ATTENDEE_EDIT_CLOSED`; 400 `TKT_VALIDATION_FAILED` |

### API-TKT-026 — Gửi lại email vé
| Mục | Nội dung |
|---|---|
| Response 202 | `{ requestedAt, channel: "EMAIL", lastDelivery?: { status, at } }` (trạng thái đọc từ Notification Center MOD-14) |
| BR | BR-TKT-030 |
| Errors | 409 `TKT_TICKET_NOT_ACTIVE`; 422 `TKT_EMAIL_NOT_VERIFIED`; 429 `TKT_RATE_LIMITED` |

### API-TKT-027 — Hướng dẫn vào cửa
| Mục | Nội dung |
|---|---|
| Response 200 | `{ seat: { section, row, number, label, viewRestriction? }, mapPreview: { seatMapVersionId, highlightSeatId }, gates: [{ code, name, recommended, redirectedFrom?, validUntil? }], doorsOpenAt, attendeeIdRequired, instructions: [string] }` |
| BR | BR-TKT-010, 020, 037 |
| Errors | 404 `TKT_NOT_FOUND` |

### API-TKT-028 — Điều kiện hoàn vé
| Mục | Nội dung |
|---|---|
| Response 200 | `{ eligible: false, reasons: ["TICKET_LOCKED"], orderId, orderItemId }` — `reasons` ⊂ {`TICKET_LOCKED`, `TICKET_USED`, `TICKET_NOT_ACTIVE`, `NOT_ORIGINAL_BUYER`, `REFUND_IN_PROGRESS`}; khi `eligible=true` client gọi API-PAY-008 của MOD-08 |
| BR | BR-TKT-032 |
| Errors | 404 `TKT_NOT_FOUND` |

### API-TKT-029..032 — Chuyển nhượng chờ chấp nhận
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-029 | Query `direction` = `INCOMING` \| `OUTGOING`, `status` → `[{ transferId, direction, ticket: {event, performance, seatLabel}, counterpartMasked, message?, status, expiresAt }]` | — |
| API-TKT-030 | → 200 `{ transferId, status: "ACCEPTED", newTicketId }`; TX VOID + ISSUE; events `ticket.transfer.accepted`, `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred` | 404 `TKT_NOT_FOUND` (không phải người nhận); 409 `TKT_TRANSFER_NOT_PENDING`; 422 `TKT_RECIPIENT_INVALID` (tài khoản bị khóa) |
| API-TKT-031 | Body `{ reason? }` → 200 `{ status: "DECLINED" }`; vé `ISSUED`, hoàn phí | 409 `TKT_TRANSFER_NOT_PENDING` |
| API-TKT-032 | → 200 `{ status: "CANCELLED" }` (người chuyển) | 409 `TKT_TRANSFER_NOT_PENDING` |

### API-TKT-033 — Check-in thủ công
| Mục | Nội dung |
|---|---|
| Body | `{ ticketRef, gateId, deviceId, scanId, confirm }` |
| Response 200 | `confirm=false`: `{ preview: { seatLabel, tier, attendeeMasked, status } }`; `confirm=true`: như API-TKT-012 với `inputMethod: "MANUAL"` |
| BR | BR-TKT-034, 004, 011, 013 |
| Errors | 400 `TKT_VALIDATION_FAILED`; 403 `TKT_ASSIGNMENT_INACTIVE`; 429 `TKT_MANUAL_ENTRY_LOCKED`, `TKT_RATE_LIMITED`; mã sai trả 200 `result: REJECTED_INVALID_CODE` |

### API-TKT-034..036 — Ngoại lệ check-in
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-034 | `{ scanId, reasonCode, note, idDocumentChecked }` → 201 `{ exceptionId, status: "PENDING_APPROVAL", approvalRequestId, expiresAt }` | 422 `TKT_EXCEPTION_NOT_ALLOWED`; 409 `TKT_EXCEPTION_EXISTS`; 404 `TKT_NOT_FOUND` (scan không phải của Staff) |
| API-TKT-035 | → `{ exceptionId, status, decision?: { by (che), at, note }, executionResult? }` | 404 |
| API-TKT-036 | Query `status` → hàng đợi ngoại lệ của suất kèm vé (che), lý do, người yêu cầu, thời gian còn lại; quyết định gửi tới API của engine phê duyệt MOD-01 theo `approvalRequestId` | 404 ngoài scope |

### API-TKT-037 / 038 — Cổng theo suất
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-037 | Body `{}` → 200 `{ created: n, kept: n, gates: [...] }` — upsert theo `venue_gate_id` từ `venue_gates` (MOD-02); không xóa cổng đã có `checkins` | 422 `TKT_VENUE_GATES_MISSING`, `TKT_PERFORMANCE_ENDED` |
| API-TKT-038 | → `[{ gateId, code, name, status, allowedSectionIds, capacityPerMinute, offlineEnabled }]` | 404 |

### API-TKT-039..042 — Tải cổng và điều phối
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-039 | → `{ asOf, gates: [{ gateCode, acceptedPerMinute, capacityPerMinute, utilization, backlog, overloaded, activeDispatches[] }] }` | 404 |
| API-TKT-040 | `{ fromGateId, toGateId, sectionIds[], validMinutes, notifyAttendees, message? }` → 201 `{ dispatchId, status: "ACTIVE", validUntil, affectedTickets }` | 422 `TKT_GATE_INACTIVE`, `TKT_SECTION_INVALID`; 409 `TKT_DISPATCH_CONFLICT` |
| API-TKT-041 | → 200 `{ status: "CANCELLED" }` | 409 `TKT_DISPATCH_NOT_ACTIVE` |
| API-TKT-042 | `{ note? }` → 202 `{ alertId }` | 403 `TKT_ASSIGNMENT_INACTIVE` |

### API-TKT-043 / 044 / 056 — Lịch sử xác thực và quét bất thường
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-043 | Query `supportCaseId?`/`incidentId?` (bắt buộc với Operator/Admin) → `[{ at, action, result, gateCode, inputMethod, source, staffMasked, deviceId, exceptionId? }]` | 403 `TKT_CASE_REQUIRED`; 404 |
| API-TKT-044 | Query `status`, `type`, `cursor` → danh sách cảnh báo | 404 |
| API-TKT-056 | `{ status: "ACKNOWLEDGED" \| "RESOLVED" \| "DISMISSED", note }` | 409 `TKT_VERSION_CONFLICT`; 422 `TKT_INVALID_TRANSITION` |

### API-TKT-045..055 — Customer Support
| API | Body / Response | Errors |
|---|---|---|
| API-TKT-045 | `{ category, subject, description, links: [{type, id}], attachmentIds[]?, requesterUserId? (Staff tạo hộ) }` → 201 `{ caseId, caseNumber, status: "NEW", priority, queue }` | 404 `TKT_NOT_FOUND` (đối tượng không thuộc khách); 409 `TKT_SUPPORT_CASE_EXISTS` (kèm `caseId`); 422 `TKT_SUPPORT_LINK_REQUIRED`; 429 |
| API-TKT-046 | Query `status`, `cursor` → case của khách (không có ghi chú nội bộ) | — |
| API-TKT-047 | → `{ case, messages[], attachments[], timeline: [{status, at}], context?: { order, payment, refund, ticket, verifications } (chỉ người xử lý), ttmTimelineLink? }` — `ttmTimelineLink` trỏ API-TTM-001 với `orderId`/`ticketId` cho Operator/Accountant | 404 ngoài scope |
| API-TKT-048 | `{ body, visibility, attachmentIds[], clientMessageId }` → 201 `{ messageId }` | 403 `TKT_FORBIDDEN` (khách gửi `INTERNAL`); 409 `TKT_SUPPORT_CASE_CLOSED` |
| API-TKT-049 | `multipart/form-data` (một tệp) → 201 `{ attachmentId, scanStatus: "PENDING" }`; tải về qua URL ký 5 phút trong API-TKT-047 | 422 `TKT_ATTACHMENT_INVALID`; 409 `TKT_SUPPORT_CASE_CLOSED` |
| API-TKT-050 | Query `queue`, `status`, `priority`, `assignee=me`, `slaBreached`, `cursor` → hàng đợi trong scope | — |
| API-TKT-051 | `{ assigneeUserId? , queue?, note? }` → 200 case | 422 `TKT_ASSIGNEE_OUT_OF_SCOPE`; 409 `TKT_SUPPORT_CASE_CLOSED`, `TKT_VERSION_CONFLICT` |
| API-TKT-052 | `{ reason }` → 200 `{ status: "ESCALATED", escalationLevel, queue }` | 422 `TKT_ESCALATION_MAX_LEVEL` |
| API-TKT-053 | `{ action: START \| WAIT_CUSTOMER \| RESOLVE \| WITHDRAW \| REOPEN, resolutionCode?, resolutionRefs?, summary?, reason? }` → 200 case | 422 `TKT_INVALID_TRANSITION`, `TKT_SUPPORT_REOPEN_EXPIRED`; 403 (khách dùng hành động của người xử lý) |
| API-TKT-054 | `{ rating, comment? }` → 201 | 409 `TKT_SUPPORT_ALREADY_RATED`; 422 `TKT_SUPPORT_NOT_RESOLVED` |
| API-TKT-055 | Query `organizationId?`, `from`, `to`, `groupBy=category` → `{ ratingAvg, ratedCount, reopenRate, medianResolutionHours, byCategory[] }` | 404 ngoài scope |

Ví dụ tạo khiếu nại thanh toán:

```http
POST /api/v1/me/support-cases
Authorization: Bearer <access-token>
Idempotency-Key: 5c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f
Content-Type: application/json

{ "category": "PAYMENT_COMPLAINT", "subject": "Bị trừ tiền ví nhưng đơn báo hết hạn",
  "description": "Thanh toán lúc 20:01, ví bị trừ 1.200.000 đ nhưng đơn chuyển hết hạn giữ ghế.",
  "links": [{ "type": "ORDER", "id": "0193f1c0-1111-7aaa-8bbb-cccc00000001" }] }
```

```json
{ "caseId": "0193f1c5-…", "caseNumber": "SC-261220-00042", "status": "NEW", "priority": "NORMAL", "queue": "ACCOUNTANT" }
```

## 3. WebSocket (`/ws`)

| Event | Phòng / người nhận | Payload |
|---|---|---|
| `ticket.status_changed` | Chủ vé | `{ ticketId, status, reason? }` (phát hành, check-in, thu hồi, bị thay thế) |
| `checkin.stats_updated` | `performance:{id}:checkin` — Organizer, Operator, Venue Manager trong scope | `{ performanceId, checkedIn, issued, byGate[{gateCode, checkedIn, acceptedPerMinute, utilization}], rejectedLast5m }` — tối đa 1 msg/5 s |
| `checkin.gate_load_alert` | `performance:{id}:checkin` + Staff của cổng | `{ performanceId, gateCode, utilization, backlog, source, suggestedGateCode? }` (FEAT-TKT-020) |
| `checkin.dispatch_updated` | `performance:{id}:checkin` + Staff cổng nguồn/đích | `{ dispatchId, fromGateCode, toGateCode, sectionLabels[], status, validUntil }` |
| `checkin.exception_decided` | Staff yêu cầu ngoại lệ | `{ exceptionId, status, executionResult? }` (FEAT-TKT-019) |
| `checkin.anomaly_detected` | `performance:{id}:checkin` (Organizer, Operator) | `{ anomalyId, type, gateCode?, occurrences }` — không PII |
| `ticket.transfer_updated` | Người chuyển và người nhận | `{ transferId, status, expiresAt }` |
| `support.case_updated` | Khách của case + người xử lý | `{ caseId, status, lastMessageAt, unreadCount }` — không gửi nội dung tin nhắn qua WS |

## 4. Domain events

| Event | Hướng | Payload | Consumer / Producer |
|---|---|---|---|
| `ticket.ticket.issued` | Publish | `ticketId, orderItemId, performanceSeatId?, zoneInventoryId?, ownerUserId` | MOD-20, MOD-11, notification |
| `ticket.ticket.checked_in` | Publish | `ticketId, performanceId, gateId, at` | MOD-20, MOD-19 (dữ liệu tham chiếu) |
| `ticket.ticket.locked` | Publish | `ticketId, lockReason` | MOD-10, MOD-12 |
| `ticket.ticket.voided` | Publish | `ticketId, voidReason, replacedBy` | MOD-10, MOD-20 |
| `ticket.ticket.revoked` | Publish | `ticketId, revokeReason, orderItemId` | MOD-08, MOD-12, MOD-20 |
| `ticket.ticket.transferred` | Publish | `transferId, oldTicketId, newTicketId, fromUserId, toUserId` | MOD-08 (đối chiếu phí), MOD-14 Notification Center, MOD-20 |
| `ticket.ticket.reissued` | Publish (canonical mới) | `oldTicketId, newTicketId, reason, actorType, supportCaseId?, recoveryOfferId?` | MOD-14 (gửi lại vé), MOD-20, MOD-12 |
| `ticket.transfer.requested` | Publish (canonical mới) | `transferId, ticketId, fromUserId, toUserId, expiresAt, feeAmount` | MOD-14 (thông báo người nhận), MOD-11 (hành vi chuyển nhượng bất thường), MOD-20 |
| `ticket.transfer.accepted` | Publish (canonical mới) | `transferId, oldTicketId, newTicketId, fromUserId, toUserId` | MOD-14, MOD-20 |
| `ticket.transfer.declined` / `ticket.transfer.cancelled` / `ticket.transfer.expired` | Publish (module-internal) | `transferId, ticketId, feeRefundRequired` | MOD-14, MOD-08 (đối chiếu hoàn phí) |
| `ticket.checkin.rejected` | Publish (canonical mới) | `checkinId, ticketId?, eventId, performanceId, gateId, result, inputMethod, exceptionId?` — không PII | MOD-20 (timeline WF20), MOD-11 |
| `ticket.gate.overloaded` | Publish (module-internal) | `performanceId, gateId, utilization, backlog, source` | MOD-14 (alert), MOD-11 |
| `ticket.scan.anomaly_detected` | Publish (module-internal) | `anomalyId, type, performanceId, ticketId?, deviceId?` | MOD-11, MOD-14 |
| `support.case.created` | Publish (canonical mới) | `caseId, caseNumber, category, priority, queue, requesterUserId, links[]` | MOD-14 (xác nhận cho khách, thông báo hàng đợi), MOD-20 |
| `support.case.resolved` | Publish (canonical mới) | `caseId, resolutionCode, resolutionRefs[], resolvedBy` | MOD-14 (mời đánh giá), MOD-20, MOD-11 (báo cáo) |
| `support.case.escalated` / `support.case.closed` | Publish (module-internal) | `caseId, escalationLevel?, reason?` | MOD-14 |
| `ticket.ticket.unlocked` | Publish (module-internal) | `ticketId` | MOD-10, MOD-12 |
| `ticket.ticket.revoke_skipped` | Publish (module-internal) | `ticketId, refundOrderItemId, reason: CHECKED_IN` | MOD-08 (đối soát) |
| `ticket.checkin.duplicate_detected` | Publish (module-internal) | `ticketId, scanIds[]` | MOD-14 (alert) |
| `booking.order.paid` | Consume | | Phát hành vé |
| `payment.refund.approved` | Consume | | Thu hồi vé |
| `catalog.performance.cancelled`, `catalog.performance.postponed` | Consume | | Chặn check-in / tính lại cửa sổ |
| `recovery.offer.accepted` | Consume | | Cấp lại có đổi ghế (qua lệnh của MOD-12) |
| `identity.user.locked` | Consume | | Chặn chuyển nhượng tới/từ user bị khóa; hủy transfer `PENDING` liên quan |
| `identity.approval.approved`, `identity.approval.rejected` | Consume (`subject_type=CHECKIN_EXCEPTION`) | | Thực thi / từ chối ngoại lệ check-in (FEAT-TKT-019) |
| `notification.delivery.failed` | Consume (template của TKT) | | Đánh dấu cảnh báo "Email chưa gửi được" trên vé (FEAT-TKT-014) |
| `catalog.performance.completed` | Consume | | Dừng job tính tải cổng; chuyển case `CHECKIN_ISSUE` đang ở hàng đợi Staff về Operator khi assignment hết hạn |

### Biểu diễn quyền vào cửa theo item

Cho API-TKT-001/002 và kết quả tra cứu có vị trí, nhánh ghế dùng seat và seatLabel hiện có. Nhánh đứng trả seat, seatLabel và mapPreview bằng null, kèm section và tên khu từ sơ đồ đúng phiên bản. Không trả vị trí giả. Xác thực và check-in vẫn theo ticketId, scanId, suất, cổng và allowed_section_ids. Hai vé đứng cùng khu có hai ticketId khác nhau. API đổi ghế chỉ nhận newPerformanceSeatId cho vé đánh số. Không đổi loại vé qua thao tác cấp lại.

### Xác nhận trước khi chi hoàn theo WF16

Hợp đồng nội bộ đề xuất, chưa phải route. Trong Unit of Work, lớp điều phối khóa các item BKG theo ID tăng dần trước khi kiểm tra vé qua TKT. Với mỗi orderItemId, TKT trả bằng chứng REVOKED gắn đúng item, hoặc xác nhận chưa có vé sau khi đã đặt chặn phát hành. Nếu CHECKED_IN, thiếu bằng chứng hay phiên bản thay đổi, giữ hoàn ở đối soát. Không suy ra an toàn từ việc chưa thấy event.

Với nhánh thiếu vé, PAY ghi quyết định bồi hoàn theo item trong cùng TX dưới khóa trên. Mọi đường phát hành và cấp lại phải kiểm quyết định đó qua lớp điều phối sau khóa trước INSERT, kể cả replay. Đã có vé hợp lệ thì không tự hoàn theo nhánh thiếu vé. Refund thông thường cần thu hồi theo WF16. Rời TX rồi mới gọi provider. Nếu adapter hoặc cổng kiểm tra không khả dụng thì dừng, không mặc định cho phép. Không dùng nhánh này để thu hồi vé của khoản thu chính khi chỉ hoàn khoản thu trùng.
