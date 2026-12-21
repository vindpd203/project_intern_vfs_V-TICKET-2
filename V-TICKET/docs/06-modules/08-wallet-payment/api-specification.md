# API Specification — MOD-08 Wallet & Payment (PAY)

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code` dạng `PAY_*`. Cursor pagination `?cursor=&limit=` (limit 1–100, mặc định 20).
> Auth: JWT access token (Bearer) — ADR-011. Mọi API: **Status = Planned** (chưa implement).
> `Idempotency-Key` (UUID) bắt buộc với API ghi tiền: API-PAY-002, 004, 008, 009, 014, 041, 054, 058, 062 (BR-PAY-006).
> API-PAY-001..035 từ vòng 1; API-PAY-036..063 bổ sung theo đặc tả v2. Quyết định phê duyệt hoàn tiền/batch/settlement nằm trong engine phê duyệt MOD-01 (BR-PAY-044).

## 1. Danh mục

| API | Method | Endpoint | Permission | Idempotency | Feature | Status |
|---|---|---|---|---|---|---|
| API-PAY-001 | GET | `/wallets/me` | PERM-PAY-001 | — | FEAT-PAY-001 | Planned |
| API-PAY-002 | POST | `/wallets/me/topups` | PERM-PAY-002 | Bắt buộc | FEAT-PAY-001 | Planned |
| API-PAY-003 | GET | `/wallets/me/transactions` | PERM-PAY-001 | — | FEAT-PAY-012 | Planned |
| API-PAY-004 | POST | `/orders/{orderId}/payments` | PERM-PAY-003 | Bắt buộc | FEAT-PAY-002 | Planned |
| API-PAY-005 | GET | `/payments/{paymentId}` | PERM-PAY-004 / 005 / 006 | — | FEAT-PAY-002 | Planned |
| API-PAY-006 | POST | `/payments/simulator/callbacks` | Chữ ký HMAC (không JWT) | Theo `eventId` | FEAT-PAY-001, 002 | Planned |
| API-PAY-007 | GET | `/payments` | PERM-PAY-005 / 006 | — | FEAT-PAY-012 | Planned |
| API-PAY-008 | POST | `/orders/{orderId}/refund-requests` | PERM-PAY-008 | Bắt buộc | FEAT-PAY-005, 006 | Planned |
| API-PAY-009 | POST | `/refunds` | PERM-PAY-009 | Bắt buộc | FEAT-PAY-005, 006 | Planned |
| API-PAY-010 | POST | `/refunds/{refundId}/approve` | PERM-PAY-010 | Tự nhiên (state guard) | FEAT-PAY-005 | Deprecated (ADR-014) → engine phê duyệt MOD-01 |
| API-PAY-011 | POST | `/refunds/{refundId}/reject` | PERM-PAY-010 | Tự nhiên | FEAT-PAY-005 | Deprecated (ADR-014) → engine phê duyệt MOD-01 |
| API-PAY-012 | GET | `/refunds` | PERM-PAY-011 / 012 | — | FEAT-PAY-012 | Planned |
| API-PAY-013 | GET | `/refunds/{refundId}` | PERM-PAY-011 / 012 | — | FEAT-PAY-005 | Planned |
| API-PAY-014 | POST | `/refund-batches` | PERM-PAY-013 | Bắt buộc | FEAT-PAY-007 | Planned |
| API-PAY-015 | POST | `/refund-batches/{batchId}/approve` | PERM-PAY-014 | Tự nhiên | FEAT-PAY-007 | Deprecated (ADR-014) → engine phê duyệt MOD-01 |
| API-PAY-016 | POST | `/refund-batches/{batchId}/pause` | PERM-PAY-015 | Tự nhiên | FEAT-PAY-007 | Planned |
| API-PAY-017 | POST | `/refund-batches/{batchId}/resume` | PERM-PAY-015 | Tự nhiên | FEAT-PAY-007 | Planned |
| API-PAY-018 | GET | `/refund-batches/{batchId}` | PERM-PAY-012 | — | FEAT-PAY-007 | Planned |
| API-PAY-019 | GET | `/fee-policies/quote` | Public (rate limit) | — | FEAT-PAY-008 | Planned |
| API-PAY-020 | PUT | `/admin/fee-policies/{feeType}` | PERM-PAY-019 | `If-Match` version | FEAT-PAY-008 | Planned |
| API-PAY-021 | Internal | `TransferFeeService.hold / capture / release / refund` | Gọi nội bộ từ MOD-09 | Theo `transferId` | FEAT-PAY-009 | Planned |
| API-PAY-022 | GET | `/ledger/accounts` | PERM-PAY-020 | — | FEAT-PAY-010 | Planned |
| API-PAY-023 | GET | `/ledger/journal-entries` | PERM-PAY-020 | — | FEAT-PAY-010 | Planned |
| API-PAY-024 | GET | `/ledger/trial-balance` | PERM-PAY-020 | — | FEAT-PAY-010 | Planned |
| API-PAY-025 | POST | `/reconciliation-runs` | PERM-PAY-021 | Unique run đang chạy | FEAT-PAY-011 | Planned |
| API-PAY-026 | GET | `/reconciliation-runs/{runId}` | PERM-PAY-022 | — | FEAT-PAY-011 | Planned |
| API-PAY-027 | POST | `/reconciliation-items/{itemId}/resolution` | PERM-PAY-023 | Tự nhiên | FEAT-PAY-011 | Planned |
| API-PAY-028 | POST | `/reconciliation-items/{itemId}/resolution/approve` | PERM-PAY-024 | Tự nhiên | FEAT-PAY-011 | Planned |
| API-PAY-029 | GET | `/escrows` | PERM-PAY-016 | — | FEAT-PAY-003, 004 | Planned |
| API-PAY-030 | POST | `/escrows/{performanceId}/freeze` | PERM-PAY-017 | Tự nhiên | FEAT-PAY-003 | Planned |
| API-PAY-031 | POST | `/escrows/{performanceId}/unfreeze` | PERM-PAY-017 (Accountant) | Tự nhiên | FEAT-PAY-003 | Planned |
| API-PAY-032 | GET | `/ops/payments/stuck` | PERM-PAY-007 | — | FEAT-PAY-013 | Planned |
| API-PAY-033 | POST | `/ops/payments/{paymentId}/recover` | PERM-PAY-007 | Tự nhiên | FEAT-PAY-013 | Planned |
| API-PAY-034 | POST | `/ops/refunds/{refundId}/retry` | PERM-PAY-007 | Tự nhiên | FEAT-PAY-013 | Planned |
| API-PAY-035 | GET | `/refund-batches` | PERM-PAY-012 | — | FEAT-PAY-007 | Planned |
| API-PAY-036 | POST | `/wallets/me` | PERM-PAY-001 | Tự nhiên (unique `user_id`) | FEAT-PAY-014 | Planned |
| API-PAY-037 | GET | `/wallets/me/holds` | PERM-PAY-001 | — | FEAT-PAY-014 | Planned |
| API-PAY-038 | GET | `/wallets` | PERM-PAY-025 | — | FEAT-PAY-015 | Planned |
| API-PAY-039 | POST | `/wallets/{walletId}/lock` | PERM-PAY-026 | Tự nhiên | FEAT-PAY-015 | Planned |
| API-PAY-040 | POST | `/wallets/{walletId}/unlock` | PERM-PAY-026 | Tự nhiên | FEAT-PAY-015 | Planned |
| API-PAY-041 | POST | `/payments/{paymentId}/confirm` | PERM-PAY-003 | Bắt buộc | FEAT-PAY-017 | Planned |
| API-PAY-042 | POST | `/payments/{paymentId}/cancel` | PERM-PAY-003 | Tự nhiên | FEAT-PAY-017 | Planned |
| API-PAY-043 | GET | `/receipts` | PERM-PAY-004 / 011 / 005 / 006 | — | FEAT-PAY-019 | Planned |
| API-PAY-044 | GET | `/receipts/{receiptNo}` | PERM-PAY-004 / 011 / 005 / 006 | — | FEAT-PAY-019 | Planned |
| API-PAY-045 | GET | `/orders/{orderId}/refund-eligibility` | PERM-PAY-008 / 012 | — | FEAT-PAY-020 | Planned |
| API-PAY-046 | GET | `/events/{eventId}/cancellation-fee-policy` | Public (sự kiện đã công bố) | — | FEAT-PAY-020 | Planned |
| API-PAY-047 | PUT | `/events/{eventId}/cancellation-fee-policy` | PERM-PAY-027 | `If-Match` version | FEAT-PAY-020 | Planned |
| API-PAY-048 | GET | `/finance/dashboards/refunds` | PERM-PAY-012 | — | FEAT-PAY-021 | Planned |
| API-PAY-049 | POST | `/ledger/rebuild-runs` | PERM-PAY-028 | Unique run đang chạy | FEAT-PAY-022 | Planned |
| API-PAY-050 | GET | `/ledger/rebuild-runs/{runId}` | PERM-PAY-020 | — | FEAT-PAY-022 | Planned |
| API-PAY-051 | GET | `/ledger/accounts/{accountId}` | PERM-PAY-020 | — | FEAT-PAY-010 | Planned |
| API-PAY-052 | Internal | `CompensationService.post` | Gọi nội bộ từ MOD-20 / MOD-12 (approval MOD-01) | Theo `compensationId` | FEAT-PAY-010 | Planned |
| API-PAY-053 | GET | `/finance/revenue/events/{eventId}` | PERM-PAY-029 | — | FEAT-PAY-023 | Planned |
| API-PAY-054 | POST | `/settlements` | PERM-PAY-030 | Bắt buộc | FEAT-PAY-024 | Planned |
| API-PAY-055 | GET | `/settlements` | PERM-PAY-031 | — | FEAT-PAY-024 | Planned |
| API-PAY-056 | GET | `/settlements/{settlementId}` | PERM-PAY-031 | — | FEAT-PAY-024 | Planned |
| API-PAY-057 | POST | `/settlements/{settlementId}/submit` | PERM-PAY-030 | Tự nhiên | FEAT-PAY-024 | Planned |
| API-PAY-058 | POST | `/settlements/{settlementId}/payout` | PERM-PAY-033 | Bắt buộc | FEAT-PAY-024 | Planned |
| API-PAY-059 | POST | `/finance/exports` | PERM-PAY-034 | — | FEAT-PAY-025 | Planned |
| API-PAY-060 | GET | `/finance/exports/{exportId}` | Người tạo export | — | FEAT-PAY-025 | Planned |
| API-PAY-061 | GET | `/ops/payments/orphaned` | PERM-PAY-035 | — | FEAT-PAY-018 | Planned |
| API-PAY-062 | POST | `/ops/payments/{paymentId}/orphan-resolution` | PERM-PAY-035 | Bắt buộc | FEAT-PAY-018 | Planned |
| API-PAY-063 | POST | `/ledger/accounts/{accountId}/close` | PERM-PAY-028 | Tự nhiên | FEAT-PAY-010 | Planned |

"Tự nhiên" = idempotent nhờ state guard (`UPDATE … WHERE status=<from>`): gọi lần 2 trả trạng thái hiện tại với 200 nếu đã ở trạng thái đích.

## 2. Chi tiết

### API-PAY-001 — GET `/wallets/me`
| Mục | Nội dung |
|---|---|
| Response 200 | `{ walletId, balance, currency: "VND", status }` — tạo ví lười nếu chưa có |
| Errors | 401 `ACC_UNAUTHENTICATED` |

### API-PAY-002 — POST `/wallets/me/topups`
| Mục | Nội dung |
|---|---|
| Body | `{ amount: 500000, scenario?: "SUCCESS" }` (`scenario` chỉ chấp nhận ở môi trường demo/test) |
| Response | 201 `{ topupId, status: "SUCCEEDED", balanceAfter, journalEntryId }`; 202 khi `PROCESSING` |
| Validation / BR | BR-PAY-011, BR-PAY-028, BR-PAY-029 |
| Errors | 400 `PAY_VALIDATION_FAILED`; 402 `PAY_PROVIDER_DECLINED`; 409 `GEN_IDEMPOTENCY_IN_PROGRESS`; 422 `PAY_TOPUP_LIMIT_EXCEEDED`, `GEN_IDEMPOTENCY_KEY_REUSED`; 429 `PAY_RATE_LIMITED` |
| Transaction | TX-1 ([data-model.md](data-model.md) §5) |

### API-PAY-003 — GET `/wallets/me/transactions`
| Mục | Nội dung |
|---|---|
| Query | `type` (`TOPUP`,`PAYMENT`,`REFUND`,`TRANSFER_FEE`), `from`, `to`, `cursor`, `limit` |
| Response 200 | `{ items: [{ id, type, direction, amount, status, occurredAt, orderId?, journalEntryId }], nextCursor }` |

### API-PAY-004 — POST `/orders/{orderId}/payments`
| Mục | Nội dung |
|---|---|
| Body | `{ method: "WALLET" \| "SIM_CARD", scenario?: "SUCCESS" \| "DECLINE" \| "TIMEOUT" \| "DELAYED_SUCCESS" }` — **không có `amount`** |
| Response | 200 `SUCCEEDED` (ví) / 202 `PENDING` (thẻ giả lập) `{ paymentId, status, amount, attemptNo, holdExpiresAt, graceUntil }` |
| Validation / BR | BR-PAY-003, 005, 006, 007, 008, 030, 035; field lạ (`amount`, `cardNumber`, `cvv`) → 400 |
| Errors | 400 `PAY_VALIDATION_FAILED`; 402 `PAY_INSUFFICIENT_FUNDS`, `PAY_PROVIDER_DECLINED`; 404 `PAY_NOT_FOUND`; 409 `PAY_ORDER_NOT_PAYABLE` (gồm hold hết hạn tại `beginPayment`, từ `BKG_HOLD_EXPIRED` của API-BKG-022; `PAY_HOLD_TOO_CLOSE_TO_EXPIRY` không phát nữa theo Proposed ADR-017, biên 15 s ở API-BKG-029), `PAY_PAYMENT_IN_PROGRESS`, `PAY_ORDER_ALREADY_PAID`, `GEN_IDEMPOTENCY_IN_PROGRESS`; 422 `PAY_MAX_ATTEMPTS_EXCEEDED`, `GEN_IDEMPOTENCY_KEY_REUSED` |
| Transaction | TX-1 (ví) hoặc TX-2 khi callback |

Ví dụ:

```http
POST /api/v1/orders/0193f0a2-7c1e-7b1a-9d0e-1a2b3c4d5e6f/payments
Authorization: Bearer <access-token>
Idempotency-Key: 6f1c2d3e-4b5a-4c6d-8e7f-90a1b2c3d4e5
Content-Type: application/json

{ "method": "WALLET" }
```

```json
{ "paymentId": "0193f0a3-1111-7aaa-8bbb-ccccdddd0001", "status": "SUCCEEDED", "amount": 2100000,
  "attemptNo": 1, "holdExpiresAt": "2026-12-20T03:05:00Z", "graceUntil": "2026-12-20T03:07:00Z" }
```

```json
{ "type": "https://vticket.example/problems/order-not-payable", "title": "Đơn hàng không thể thanh toán",
  "status": 409, "code": "PAY_ORDER_NOT_PAYABLE", "detail": "Hold đã hết hạn khi bắt đầu thanh toán (BKG_HOLD_EXPIRED, API-BKG-022). Biên tối thiểu 15 giây kiểm ở checkout API-BKG-029." }
```

### API-PAY-005 — GET `/payments/{paymentId}`
| Mục | Nội dung |
|---|---|
| Response 200 | `{ paymentId, orderId, method, amount, feeAmount, refundedAmount, status, attempts: [...], createdAt, succeededAt }`; PII che theo role |
| Errors | 404 `PAY_NOT_FOUND` (mọi trường hợp ngoài scope — Own hoặc tổ chức — không lộ tồn tại); 403 `PAY_FORBIDDEN` (trong scope nhưng thiếu quyền hành động) |

### API-PAY-006 — POST `/payments/simulator/callbacks`
| Mục | Nội dung |
|---|---|
| Auth | Header `X-Sim-Signature: sha256=<HMAC(secret, rawBody)>`, `X-Sim-Timestamp` (lệch ≤ 300 s) |
| Body | `{ eventId, providerRef, status: "SUCCEEDED" \| "FAILED" \| "CANCELLED", amount, occurredAt }` |
| Response | 204 (kể cả callback trùng `eventId`) |
| BR | BR-PAY-003, BR-PAY-009, BR-PAY-010, BR-PAY-029 |
| Errors | 401 `PAY_INVALID_SIGNATURE`; 422 `PAY_AMOUNT_MISMATCH` (amount ≠ payment → item đối soát) |
| Transaction | TX-2 |

### API-PAY-007 — GET `/payments`
| Mục | Nội dung |
|---|---|
| Query | `organizationId`, `performanceId`, `status`, `from`, `to`, `supportCaseId` (bắt buộc với Operator/Admin), `cursor`, `limit` |
| Response 200 | Danh sách payment, khách che (`Ng*** V** A`, `a***@mail.com`) |
| Errors | 403 `PAY_FORBIDDEN`; 422 `PAY_SUPPORT_CASE_REQUIRED` |

### API-PAY-008 — POST `/orders/{orderId}/refund-requests`
| Mục | Nội dung |
|---|---|
| Body | `{ orderItemIds?: [uuid], reasonNote?: string }` — rỗng = toàn bộ đơn |
| Response 201 | `{ refundId, status: "APPROVED" \| "PENDING_APPROVAL", amount, feeRefunded, requiresApproval }` |
| BR | BR-PAY-004, 015, 017, 018, 020, 031 |
| Errors | 409 `PAY_ALREADY_REFUNDED`, `PAY_REFUND_ALREADY_OPEN`; 422 `PAY_REFUND_WINDOW_CLOSED`, `PAY_TICKET_ALREADY_USED`, `PAY_TICKET_TRANSFERRED`, `PAY_INVALID_ORDER_ITEM` |
| Transaction | TX-3 |

### API-PAY-009 — POST `/refunds`
| Mục | Nội dung |
|---|---|
| Body | `{ orderId, kind: "FULL" \| "PARTIAL" \| "GOODWILL", orderItemIds?, amount? (GOODWILL), reason, note, sourceRef? }` |
| Response 201 | `{ refundId, status, amount, requiresApproval }` |
| BR | BR-PAY-004, 015, 016, 018, 020, 031 |
| Errors | 403 `PAY_FORBIDDEN`; 422 `PAY_REFUND_EXCEEDS_PAID`, `PAY_INVALID_ORDER_ITEM`, `PAY_TICKET_ALREADY_USED`; 409 `PAY_ITEM_ALREADY_REFUNDED` |

Ví dụ body: `{ "orderId": "…", "kind": "PARTIAL", "orderItemIds": ["…a1", "…a2"], "reason": "RECOVERY", "note": "Khu B đóng do sự cố kỹ thuật", "sourceRef": "<recoveryPlanId>" }`

### API-PAY-010 / API-PAY-011 — POST `/refunds/{refundId}/approve` | `/reject`
| Mục | Nội dung |
|---|---|
| Body | approve: `{ note? }`; reject: `{ reason }` (10–500 ký tự) |
| Response 200 | `{ refundId, status }` |
| BR | BR-PAY-004, BR-PAY-016, BR-PAY-031 |
| Errors | 403 `PAY_SOD_VIOLATION`; 409 `PAY_INVALID_STATE`; 422 `PAY_TICKET_ALREADY_USED`, `PAY_REFUND_EXCEEDS_PAID` |
| Transaction | TX-3 (approve) |

### API-PAY-012 / API-PAY-013 — GET `/refunds`, `/refunds/{refundId}`
| Mục | Nội dung |
|---|---|
| Query | `status`, `reason`, `batchId`, `organizationId`, `mine=true` (Customer), `cursor`, `limit` |
| Response 200 | Refund + items + lịch sử trạng thái + entry liên quan (Accountant) |

### API-PAY-014 — POST `/refund-batches`
| Mục | Nội dung |
|---|---|
| Body | `{ source, sourceRef, performanceId?, orderIds? (≤ 10.000, chỉ MANUAL), reason }` |
| Response 201 | `{ batchId, status: "PENDING_APPROVAL", totalOrders, totalAmount }` |
| BR | BR-PAY-022, BR-PAY-023 |
| Errors | 409 `PAY_BATCH_ALREADY_ACTIVE`; 422 `PAY_BATCH_TOO_LARGE`, `PAY_BATCH_SOURCE_INVALID` |

### API-PAY-015..017 — approve / pause / resume batch
| Mục | Nội dung |
|---|---|
| Response 200 | `{ batchId, status }` |
| Errors | 403 `PAY_SOD_VIOLATION` (approve); 409 `PAY_INVALID_STATE` |

### API-PAY-018 / API-PAY-035 — GET batch / danh sách batch
| Mục | Nội dung |
|---|---|
| Response 200 | `{ batchId, status, totalOrders, processed, succeeded, failed, skipped, totalAmount, refundedAmount, startedAt, etaSeconds?, failedRefundIds[] }` |

### API-PAY-019 — GET `/fee-policies/quote`
| Mục | Nội dung |
|---|---|
| Query | `performanceId`, `tierId`, `ticketCount` (1–6) |
| Response 200 | `{ feePerTicket, feeTotal, policyVersion, refundableReasons }` |
| Rate limit | 60 req/phút/IP |

### API-PAY-020 — PUT `/admin/fee-policies/{feeType}`
| Mục | Nội dung |
|---|---|
| Body | `{ organizationId?, rateBps?, minPerTicket?, maxPerTicket?, flatPerTicket?, refundableReasons?, effectiveFrom }` |
| Errors | 403 `PAY_FORBIDDEN`; 409 `PAY_VERSION_CONFLICT`; 422 `PAY_FEE_POLICY_RETROACTIVE`, `PAY_FEE_POLICY_INVALID` |

### API-PAY-021 — Internal `TransferFeeService`
| Method | Chữ ký | Kết quả |
|---|---|---|
| `hold` | `(transferId, payerUserId, ticketCount, eventId)` — khi gửi yêu cầu | `{ walletHoldId, amount, status: HELD \| WAIVED }` hoặc lỗi `PAY_INSUFFICIENT_FUNDS` |
| `capture` | `(transferId)` — khi người nhận chấp nhận | `{ feeChargeId, status: CHARGED \| WAIVED }` — idempotent |
| `release` | `(transferId)` — từ chối/hủy/hết hạn/thất bại | `{ status: RELEASED \| NOTHING_TO_RELEASE }` — idempotent |
| `refund` | `(transferId)` — chỉ khi lỗi sau khi đã chốt | `{ status: REFUNDED \| NOTHING_TO_REFUND }` — idempotent |

> Thời điểm phí theo quyết định D6: giữ (`wallet_holds`) khi yêu cầu, chốt khi chấp nhận, nhả khi không thành.

### API-PAY-022..024 — Ledger (read-only)
| API | Response |
|---|---|
| API-PAY-022 | Danh sách tài khoản `{ id, code, purpose, owner, balance, status }` trong scope |
| API-PAY-023 | Entry + postings, lọc `accountId`, `entryType`, `sourceId`, `from`, `to` |
| API-PAY-024 | `{ asOf, totalsByType, debitTotal, creditTotal, difference }` — `difference` phải = 0 |

Không có POST/PUT/DELETE cho ledger (BR-PAY-002).

### API-PAY-025..028 — Reconciliation
| API | Body / Response | Errors |
|---|---|---|
| API-PAY-025 | Body `{ scopeType, scopeId?, dateFrom, dateTo, checks[] }` → 202 `{ runId }` | 409 `PAY_RECONCILIATION_RUNNING`; 400 `PAY_VALIDATION_FAILED` |
| API-PAY-026 | 200 `{ runId, status, itemsByType, items[] }` | 404 |
| API-PAY-027 | Body `{ action: REVERSAL \| REFUND \| RECOVER_PAYMENT \| REBUILD_BALANCE_CACHE \| ACCEPT, note }` → 200 item `PROPOSED` | 409 `PAY_INVALID_STATE` |
| API-PAY-028 | → 200 item `RESOLVED`/`ACCEPTED_AS_IS` + `resolutionEntryId` | 403 `PAY_SOD_VIOLATION` |

### API-PAY-029..031 — Escrow
| API | Nội dung | Errors |
|---|---|---|
| API-PAY-029 | Query `organizationId`, `performanceId`, `status` → `{ performanceId, balance, status, frozenReason, settledAt? }` | 403 |
| API-PAY-030 | Body `{ reason, incidentId? }` | 403 `PAY_FORBIDDEN` (Operator không có incident mở); 409 `PAY_ESCROW_CLOSED` |
| API-PAY-031 | Body `{ note }` | 403 (Operator); 409 `PAY_INVALID_STATE` |

### API-PAY-032..034 — Ops recovery
| API | Nội dung | Errors |
|---|---|---|
| API-PAY-032 | Danh sách payment `PENDING` quá ngưỡng, refund `FAILED`, batch `COMPLETED_WITH_ERRORS` | — |
| API-PAY-033 | Body `{ reason }` → hỏi lại provider ngay; 200 `{ status, resolution }` | 409 `PAY_INVALID_STATE` |
| API-PAY-034 | Body `{ reason }` → reset `attempt_count`, lên lịch retry | 409 `PAY_INVALID_STATE` |

## 2b. Mở rộng API hiện có theo đặc tả v2

| API | Thay đổi | Feature |
|---|---|---|
| API-PAY-001 | Response thêm `available`, `held`, `total`, `lockSource?`; `balance` giữ làm alias của `total` để tương thích | FEAT-PAY-014 |
| API-PAY-002 | Ví `LOCKED` → 409 `PAY_WALLET_LOCKED`; thành công sinh biên nhận (`receiptNo` trong response) | FEAT-PAY-001, 019 |
| API-PAY-003 | Item thêm `availableAfter`, `heldAfter`, `receiptNo?`; `type` thêm `HOLD`, `HOLD_RELEASE`, `CAPTURE`; query thêm `ref` (tra theo `paymentId`/`refundId`/`receiptNo`/`orderId`) | FEAT-PAY-012 |
| API-PAY-004 | Body thêm `confirm` (boolean, mặc định `true`); `method` `VOUCHER_ONLY` — Deprecated (ADR-014) (đơn 0 ₫ không gọi PAY, D7); response thêm `expiresAt`, `walletHoldId?`, `discountAmount`, `nextAction`. Lỗi mới: 409 `PAY_WALLET_LOCKED`; 422 `PAY_PAYMENT_METHOD_NOT_ALLOWED` | FEAT-PAY-016, 017 |
| API-PAY-005 | Query `refresh=true` hỏi lại provider (tối đa 1 lần/10 s/payment, quá → trả trạng thái lưu); response thêm `expiresAt`, `cancelReason?`, `orphanStatus`, `receiptNo?` | FEAT-PAY-017, 018 |
| API-PAY-006 | Callback được lưu vào `provider_webhook_events` trước khi xử lý (BR-PAY-055); trùng `(provider, eventId)` → 204, không side effect | FEAT-PAY-002 |
| API-PAY-008 / API-PAY-009 | Nhận `ticketIds` (ưu tiên) hoặc `orderItemIds`; response thêm `cancellationFee`, `cancellationFeePolicyVersion`, `approvalRequestId?`; `reason` thêm `TICKET_NOT_ISSUED`, `DUPLICATE_CHARGE` (chỉ hệ thống) | FEAT-PAY-006, 020 |
| API-PAY-010 / API-PAY-011 / API-PAY-015 | **Deprecated (ADR-014) → engine phê duyệt MOD-01.** Quyết định duyệt/từ chối nằm trong engine phê duyệt chung; PAY áp dụng qua `identity.approval.approved/rejected` (BR-PAY-044). Endpoint không được triển khai | FEAT-PAY-005, 007 |
| API-PAY-013 | Response thêm `timeline[] {status, at, actor (che), note}`, `approval {requestId, status, decidedAt}`, `items[] {ticketId, status}` | FEAT-PAY-021 |
| API-PAY-022 | Query `asOf` (ISO datetime ≤ now) → số dư tính từ posting `posted_at ≤ asOf` | FEAT-PAY-022 |
| API-PAY-025 | Body thêm `runType` (`ON_DEMAND`/`DAILY_CLOSE`), `businessDate` (bắt buộc với `DAILY_CLOSE`). Lỗi mới 409 `PAY_RECONCILIATION_ALREADY_CLOSED` | FEAT-PAY-011 |
| API-PAY-027 | `action` thêm `REFUND_DUPLICATE`; loại item mới `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER`, `DUPLICATE_RECORDING`, `TICKET_NOT_ISSUED` | FEAT-PAY-011 |

## 2c. Chi tiết API bổ sung (API-PAY-036..063)

### API-PAY-036 — POST `/wallets/me`
| Mục | Nội dung |
|---|---|
| Auth / Permission | JWT; PERM-PAY-001 |
| Body | Không có |
| Response | 201 `{ walletId, status: "ACTIVE", available: 0, held: 0, total: 0, currency: "VND" }`; 200 cùng schema nếu ví đã tồn tại |
| Idempotency | Tự nhiên — unique `wallets.user_id` |
| BR | BR-PAY-037 |
| Errors | 401 `ACC_UNAUTHENTICATED` |
| Transaction | {INSERT `ledger_accounts` 2010 + 2011, INSERT `wallets`} — `ON CONFLICT (user_id) DO NOTHING` rồi đọc lại |

### API-PAY-037 — GET `/wallets/me/holds`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-001 |
| Query | `status`, `cursor`, `limit` |
| Response 200 | `{ items: [{ walletHoldId, purpose: "PAYMENT" \| "RESALE", refType, refId, amount, status, expiresAt, createdAt }], nextCursor }` |

### API-PAY-038 — GET `/wallets`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-025 (`supportCaseId` bắt buộc với Operator/Admin) |
| Query | `userId` hoặc `email`, `status`, `supportCaseId?`, `cursor`, `limit` |
| Response 200 | `{ items: [{ walletId, user: { id, emailMasked, nameMasked }, status, lockSource?, available, held, lastActivityAt }] }` |
| Errors | 403 `PAY_FORBIDDEN`; 422 `PAY_SUPPORT_CASE_REQUIRED` |

### API-PAY-039 / API-PAY-040 — POST `/wallets/{walletId}/lock` | `/unlock`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-026 |
| Body | lock: `{ reason, supportCaseId? }`; unlock: `{ note }` |
| Response 200 | `{ walletId, status, lockSource, lockedAt? }` |
| Idempotency | Tự nhiên (state guard) |
| BR | BR-PAY-038 |
| Errors | 403 `PAY_FORBIDDEN`; 404 `PAY_NOT_FOUND`; 409 `PAY_WALLET_LOCK_SOURCE_IDENTITY` (unlock) |
| Events | Outbox `payment.wallet.locked` / `payment.wallet.unlocked` (module-internal) |

### API-PAY-041 — POST `/payments/{paymentId}/confirm`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-003 (chủ đơn) |
| Header | `Idempotency-Key` bắt buộc |
| Body | Không có (không nhận `amount`) |
| Response | 200 `{ paymentId, status: "SUCCEEDED" }` (ví) / 202 `{ status: "PENDING", nextAction: "WAIT_PROVIDER" }` (sandbox) |
| BR | BR-PAY-039, BR-PAY-037, BR-PAY-053 |
| Errors | 404 `PAY_NOT_FOUND`; 409 `PAY_PAYMENT_REQUEST_EXPIRED`, `PAY_WALLET_LOCKED`, `PAY_INVALID_STATE`, `GEN_IDEMPOTENCY_IN_PROGRESS` |
| Transaction | TX-6 ([data-model.md](data-model.md) §5) |

Ví dụ:

```http
POST /api/v1/payments/0193f0a3-1111-7aaa-8bbb-ccccdddd0002/confirm
Authorization: Bearer <access-token>
Idempotency-Key: 1d2e3f40-5a6b-4c7d-8e9f-0a1b2c3d4e5f
```

```json
{ "type": "https://vticket.example/problems/payment-request-expired", "title": "Yêu cầu thanh toán đã hết hạn",
  "status": 409, "code": "PAY_PAYMENT_REQUEST_EXPIRED", "detail": "Yêu cầu hết hạn lúc 2026-12-20T03:07:00Z. Số tiền đang giữ đã được trả lại ví." }
```

### API-PAY-042 — POST `/payments/{paymentId}/cancel`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-003 |
| Response 200 | `{ paymentId, status: "CANCELLED", cancelReason: "CUSTOMER_CANCELLED" }` |
| Rule | Chỉ payment `PENDING` chưa xác nhận; sandbox đã gọi `createCharge` → chỉ `CANCELLED` khi provider xác nhận hủy (như WF-PAY-002) |
| Errors | 409 `PAY_INVALID_STATE` |

### API-PAY-043 — GET `/receipts`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-004 / 011 (Own), PERM-PAY-005 (Organization), PERM-PAY-006 (Platform) |
| Query | `sourceType` (`PAYMENT`/`REFUND`/`TOPUP`), `orderId`, `from`, `to`, `cursor`, `limit` |
| Response 200 | `{ items: [{ receiptNo, kind, sourceType, sourceId, amount, issuedAt }], nextCursor }` |

### API-PAY-044 — GET `/receipts/{receiptNo}`
| Mục | Nội dung |
|---|---|
| Accept | `application/json` (mặc định) hoặc `application/pdf` |
| Response 200 | `{ receiptNo, kind: "ORIGINAL" \| "ADJUSTMENT", adjustsReceiptNo?, issuedAt, seller: { organizationName }, event: { name, performanceStartsAt }, lines: [{ description, seat?, tier?, listPrice, discount, fee, amount }], cancellationFee?, total, method, sourceType, sourceId }` |
| Errors | 404 `PAY_NOT_FOUND`; 409 `PAY_RECEIPT_NOT_AVAILABLE`; 400 `PAY_VALIDATION_FAILED` (sai mẫu số) |

### API-PAY-045 — GET `/orders/{orderId}/refund-eligibility`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-008 (Own); PERM-PAY-012 (xem hộ, trong scope) |
| Query | `ticketIds?` (mặc định tất cả vé của đơn), `reason?` (mặc định `CUSTOMER_REQUEST`) |
| Response 200 | `{ orderId, deadline, policyVersion, items: [{ ticketId, orderItemId, eligible, reasons[], paidAmount, platformFeeRefundable, cancellationFee, refundAmount }], total: { refundAmount, cancellationFee } }` `paidAmount` = `order_items.final_amount` (DD-01, VND nguyên); `refundAmount` = `paidAmount` − phí nền tảng không hoàn − `cancellationFee`. |
| BR | BR-PAY-043, BR-PAY-017, BR-PAY-020, BR-PAY-031 |
| Errors | 404 `PAY_NOT_FOUND`; 503 `PAY_DEPENDENCY_UNAVAILABLE` (không đọc được trạng thái vé/policy) |

### API-PAY-046 / API-PAY-047 — GET / PUT `/events/{eventId}/cancellation-fee-policy`
| Mục | Nội dung |
|---|---|
| Permission | GET: public cho sự kiện đã công bố (hiển thị chính sách); PUT: PERM-PAY-027 |
| Body (PUT) | `{ tiers: [{ minHoursBefore: 168, feeBps: 1000 }, { minHoursBefore: 48, feeBps: 2000 }], effectiveFrom }`, header `If-Match` version |
| Response 200 | `{ eventId, version, tiers, effectiveFrom, platformMaxBps }` |
| BR | BR-PAY-043 |
| Errors | 404 `PAY_NOT_FOUND`; 409 `PAY_VERSION_CONFLICT`; 422 `PAY_CANCELLATION_FEE_POLICY_INVALID`, `PAY_FEE_POLICY_RETROACTIVE` |

### API-PAY-048 — GET `/finance/dashboards/refunds`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-012 |
| Query | `organizationId?`, `eventId?`, `from`, `to` |
| Response 200 | `{ asOf, countsByStatus, amountByStatus, countsByReason, pendingApproval: { count, ageP50Seconds, oldestCreatedAt }, failed: { count, amount }, runningBatches: [{ batchId, processed, totalOrders }] }` |
| Ghi chú | Đọc read model cập nhật ≤ 60 s |

### API-PAY-049 — POST `/ledger/rebuild-runs`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-028 |
| Body | `{ scopeType: "PLATFORM" \| "ORGANIZATION" \| "ACCOUNT", scopeId?, mode: "DRY_RUN" \| "APPLY", reason }` |
| Response | 202 `{ runId, status: "RUNNING" }` |
| BR | BR-PAY-046 |
| Errors | 409 `PAY_REBUILD_RUNNING`; 400 `PAY_VALIDATION_FAILED` |

### API-PAY-050 — GET `/ledger/rebuild-runs/{runId}`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-020 |
| Response 200 | `{ runId, mode, status, accountsChecked, driftCount, driftTotal, drifts: [{ accountId, code, cached, computed, diff }], startedAt, completedAt }` |

### API-PAY-051 — GET `/ledger/accounts/{accountId}`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-020 |
| Query | `from`, `to`, `cursor`, `limit` (sao kê) |
| Response 200 | `{ account: { id, code, purpose, owner, status, balance, allowNegative }, statement: [{ journalEntryId, entryType, direction, amount, balanceAfter, postedAt }] }` |
| Ghi chú | Đóng tài khoản: API-PAY-063 |

### API-PAY-063 — POST `/ledger/accounts/{accountId}/close`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-028 (Accountant platform) |
| Body | `{ note }` |
| Response 200 | `{ accountId, status: "CLOSED" }` |
| Rule | Chỉ khi số dư (tính từ posting) = 0; tài khoản 2010/2011 của ví và tài khoản hệ thống (1010, 1020, 2040, 4010, 4020, 5010) không đóng thủ công; escrow `CLOSED` do settlement thì không cần gọi |
| Errors | 409 `PAY_ACCOUNT_NOT_EMPTY`, `PAY_INVALID_STATE`; 422 `PAY_ACCOUNT_NOT_CLOSABLE` |

### API-PAY-052 — Internal `CompensationService.post`
| Method | Chữ ký | Kết quả |
|---|---|---|
| `post` | `(compensationId, approvalRequestId, sourceModule, compensatesEntryId?, postings[{accountId, direction, amount}], description)` | `{ journalEntryId }`; lỗi `PAY_COMPENSATION_NOT_APPROVED`, `PAY_LEDGER_UNBALANCED`, `PAY_INSUFFICIENT_FUNDS` |

Idempotent theo `compensationId` (unique `journal_entries(entry_type='COMPENSATION', source_type='COMPENSATION', source_id)`); PAY xác minh `approval_request` `APPROVED` qua service interface của MOD-01 và người duyệt ≠ người đề xuất (SOD-06) — BR-PAY-047.

### API-PAY-053 — GET `/finance/revenue/events/{eventId}`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-029 |
| Query | `performanceId?`, `asOf?` |
| Response 200 | `{ eventId, asOf, gross, discount, collected, refunded, cancellationFeeRetained, platformFee, transferFee, escrowHeld, settled, organizerPayable, paidOut, byPerformance: [...], ledgerCheck: { difference } }` |
| BR | BR-PAY-052 |
| Errors | 404 `PAY_NOT_FOUND` |

### API-PAY-054 — POST `/settlements`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-030 |
| Header | `Idempotency-Key` bắt buộc |
| Body | `{ organizationId, eventId, note? }` |
| Response 201 | `{ settlementId, status: "DRAFT", lines: [...], netPayable }` |
| BR | BR-PAY-050 |
| Errors | 409 `PAY_SETTLEMENT_NOT_READY` (kèm `reasons[]`), `PAY_SETTLEMENT_ALREADY_EXISTS` |

### API-PAY-055 / API-PAY-056 — GET `/settlements`, `/settlements/{settlementId}`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-031 |
| Query (055) | `organizationId`, `eventId`, `status`, `cursor`, `limit` |
| Response 200 | Settlement + `lines[] {lineType, amount, sourceRef}` + `approval {requestId, status}` + `payoutEntryId?` |

### API-PAY-057 — POST `/settlements/{settlementId}/submit`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-030 |
| Response 200 | `{ settlementId, status: "PENDING_APPROVAL", approvalRequestId }` |
| Rule | Tính lại bảng kê; nếu khác `DRAFT` đã lưu → cập nhật trước khi gửi; tạo approval request `subject_type=SETTLEMENT` trong engine MOD-01 |
| Errors | 409 `PAY_INVALID_STATE`, `PAY_SETTLEMENT_NOT_READY` |

### API-PAY-058 — POST `/settlements/{settlementId}/payout`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-033 |
| Header | `Idempotency-Key` bắt buộc |
| Body | `{ payoutRef, note? }` |
| Response 200 | `{ settlementId, status: "COMPLETED", payoutEntryId }` |
| BR | BR-PAY-050, BR-PAY-001 |
| Errors | 409 `PAY_INVALID_STATE` (chưa `APPROVED`), `PAY_SETTLEMENT_STALE` |
| Transaction | TX-7 |

### API-PAY-059 — POST `/finance/exports`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-034 + quyền đọc nguồn dữ liệu |
| Body | `{ reportType, format: "CSV" \| "XLSX", filters: { organizationId?, eventId?, from?, to?, runId?, settlementId?, batchId? } }` |
| Response | 202 `{ exportId, status: "QUEUED" }` |
| BR | BR-PAY-051 |
| Errors | 403 `PAY_FORBIDDEN`; 422 `PAY_EXPORT_TOO_LARGE`; 400 `PAY_VALIDATION_FAILED` |

### API-PAY-060 — GET `/finance/exports/{exportId}`
| Mục | Nội dung |
|---|---|
| Permission | Người tạo export (cùng scope) |
| Response 200 | `{ exportId, status, rowCount, downloadUrl?, expiresAt? }` — mỗi lần gọi khi `READY` cấp link ký mới (15 phút) |
| Errors | 404 `PAY_NOT_FOUND`; 410 `PAY_EXPORT_EXPIRED` |

### API-PAY-061 — GET `/ops/payments/orphaned`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-035 |
| Query | `orphanStatus` (`DETECTED`/`RESOLVED_TICKETED`/`RESOLVED_COMPENSATED`), `eventId?`, `cursor`, `limit` |
| Response 200 | `{ items: [{ paymentId, orderId, paidAt, detectedAt, missingItems: [{ orderItemId, seatLabel }], autoCompensateAt }] }` |

### API-PAY-062 — POST `/ops/payments/{paymentId}/orphan-resolution`
| Mục | Nội dung |
|---|---|
| Permission | PERM-PAY-035 |
| Header | `Idempotency-Key` bắt buộc (hành động `REFUND` tạo refund) |
| Body | `{ action: "RETRY_ISSUANCE" \| "REFUND", orderItemIds?, reason }` |
| Response 200 | `{ paymentId, orphanStatus, refundId? }` |
| BR | BR-PAY-036 |
| Errors | 409 `PAY_INVALID_STATE` (không ở `DETECTED`); 422 `PAY_INVALID_ORDER_ITEM` |

## 3. WebSocket (`/ws`)

| Event | Kênh / người nhận | Payload |
|---|---|---|
| `payment.status_changed` | User sở hữu payment | `{ paymentId, orderId, status, failureCode? }` |
| `refund.status_changed` | User sở hữu đơn; Accountant trong scope | `{ refundId, orderId, status }` |
| `refund_batch.progress` | Accountant/Operator đang xem batch | `{ batchId, processed, succeeded, failed, skipped, status }` — tối đa 1 msg/2 s |
| `wallet.balance_changed` | User sở hữu ví | `{ walletId, available, held, reason }` — sau nạp, giữ, nhả, capture, hoàn (đặc tả v2) |
| `finance_export.status_changed` | Người tạo export | `{ exportId, status, rowCount? }` (đặc tả v2) |

## 4. Domain events

| Event | Hướng | Payload chính | Consumer / Producer |
|---|---|---|---|
| `payment.payment.succeeded` | Publish | `paymentId, orderId, amount, method, succeededAt` | MOD-04, MOD-20, MOD-11 |
| `payment.payment.failed` | Publish | `paymentId, orderId, failureCode` | MOD-04 |
| `payment.refund.requested` | Publish | `refundId, orderId, amount, reason` | MOD-20 |
| `payment.refund.approved` | Publish | `refundId, orderId, orderItemIds[], reason` | MOD-09 kiểm quyền và thu hồi đúng item theo WF16. MOD-04 chưa trả tồn. Hai lý do WF14 có danh sách rỗng, không thu hồi. |
| `payment.refund.succeeded` | Publish | `refundId, orderId, orderItemIds[], amount, reason, restoreVoucher` | MOD-04 cập nhật đúng item sau xác nhận WF16, MOD-12, MOD-07 theo BR-PAY-041, MOD-14 thông báo. Hai lý do WF14 có orderItemIds rỗng, restoreVoucher=false. |
| `payment.refund.failed` | Publish | `refundId, attemptCount` | MOD-14 (alert), MOD-12 |
| `payment.refund.rejected` | Publish (module-internal) | `refundId, reason` | Notification Center MOD-14 |
| `payment.wallet.topped_up` | Publish (**canonical** từ đặc tả v2) | `walletId, userId, amount, topupId` | Notification Center MOD-14, MOD-20 |
| `payment.refund_batch.completed` | Publish (module-internal) | `batchId, succeeded, failed, skipped` | MOD-12, MOD-14 |
| `payment.escrow.settled` (thay `payment.settlement.posted` — Deprecated (ADR-014); khác `payment.settlement.completed` của thanh quyết toán theo sự kiện) | Publish (module-internal) | `performanceId, net, fee` | MOD-02 (báo cáo) |
| `payment.transfer_fee.charged` | Publish (module-internal) | `transferId, amount` | MOD-09 |
| `payment.reconciliation.mismatch_detected` | **Deprecated (ADR-014) → `payment.reconciliation.discrepancy_found`** | — | — |
| `payment.reconciliation.completed` | Publish (canonical) | `runId, runType, businessDate?, itemsByType, criticalCount` | MOD-20, MOD-14, MOD-11 |
| `payment.reconciliation.discrepancy_found` | Publish (canonical) | `runId, itemId, itemType, severity, paymentId?, orderId?` | MOD-14 (alert), MOD-20 (WF25) |
| `payment.settlement.completed` | Publish (canonical) | `settlementId, organizationId, eventId, netPayable, payoutEntryId` | MOD-02, MOD-11, MOD-20, Notification Center MOD-14 |
| `payment.payment.orphaned` | Publish (canonical) | `paymentId, orderId, missingOrderItemIds[], paidAt, detectedAt` | MOD-09 (phát hành lại), MOD-12, MOD-20 (WF15) |
| `payment.payment.orphan_resolved` | Publish (module-internal) | `paymentId, resolution, refundId?` | MOD-20, Notification Center MOD-14 |
| `payment.payment.cancelled` | Publish | `paymentId, orderId, cancelReason` (`EXPIRED`/`CUSTOMER_CANCELLED`/`ORDER_CLOSED`) | MOD-04 (trả hold theo H4/H5 — Proposed, ADR-017), MOD-20 |
| `payment.wallet.locked`, `payment.wallet.unlocked` | Publish (module-internal) | `walletId, userId, lockSource, reason?` | Notification Center MOD-14, MOD-20 |
| `payment.receipt.issued` | Publish (module-internal) | `receiptNo, sourceType, sourceId, userId` | Notification Center MOD-14 (email biên nhận) |
| `payment.export.ready` | Publish (module-internal) | `exportId, requestedBy` | Notification Center MOD-14 |
| `booking.order.expired`, `booking.order.cancelled` | Consume | | Hủy payment `PENDING` (sau khi provider xác nhận) |
| `catalog.performance.cancelled`, `catalog.event.cancelled` | Consume | | Tạo refund batch |
| `catalog.event.completed` | Consume | | Kích hoạt kiểm tra settlement |
| `recovery.incident.reported` | Consume | | Gợi ý freeze escrow (Operator xác nhận) |
| `recovery.plan.executed` | Consume | | Tạo refund `RECOVERY` / batch theo plan |
| `identity.user.locked` | Consume | | Ví `LOCKED` với `lock_source=IDENTITY` (chặn chi, vẫn nhận hoàn) |
| `identity.approval.approved`, `identity.approval.rejected` | Consume | `approvalRequestId, subjectType, subjectId, decidedBy` | Áp dụng quyết định cho `REFUND`, `REFUND_BATCH`, `SETTLEMENT` (BR-PAY-044) |
| `catalog.event.refund_processing_started` | Consume | | Tạo refund batch theo sự kiện (BR-PAY-054) |
| `catalog.performance.completed` | Consume | | Kích hoạt kiểm tra settlement escrow (FEAT-PAY-004) |
| `booking.order.paid` | Consume | | Bắt đầu đếm giờ phát hiện orphan (FEAT-PAY-018) |
| `ticket.ticket.issued` | Consume | | Đánh dấu item đã có vé; khép orphan |

Mọi event publish qua Transactional Outbox (ADR-007) trong cùng transaction với thay đổi trạng thái; consumer idempotent theo `eventId`.
