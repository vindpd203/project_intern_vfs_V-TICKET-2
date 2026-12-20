# Venue & Layout

- Module: MOD-03 MAP Seat Map Engine
- Đặc tả: [docs/06-modules/03-seat-map-engine](../../../../docs/06-modules/03-seat-map-engine/)
- Phase: Phase 1
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
