# Allocation

- Module: MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC — lớp mỏng gọi thư viện thuần (ADR-009)
- Đặc tả: [docs/06-modules/06-smart-seat-allocation](../../../../docs/06-modules/06-smart-seat-allocation/)
- Phase: Phase 3
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
