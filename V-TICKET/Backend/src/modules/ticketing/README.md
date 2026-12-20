# Ticketing

- Module: MOD-09 TKT Ticket & Check-in, MOD-10 RSL Resale Marketplace
- Đặc tả: [docs/06-modules/09-ticket-checkin](../../../../docs/06-modules/09-ticket-checkin/)
- Phase: Phase 2 (MOD-10: Phase 4)
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
