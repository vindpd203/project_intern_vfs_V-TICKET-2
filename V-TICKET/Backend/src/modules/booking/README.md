# Inventory & Booking

- Module: MOD-04 BKG Real-time Booking, MOD-05 WRM Virtual Waiting Room, MOD-16 FAE Fair Access Engine
- Đặc tả: [docs/06-modules/04-booking-engine](../../../../docs/06-modules/04-booking-engine/)
- Phase: Phase 2 (MOD-16: Phase 4)
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
