# Recovery

- Module: MOD-12 RCV Adaptive Recovery, MOD-20 TTM Transaction Time Machine
- Đặc tả: [docs/06-modules/12-adaptive-recovery](../../../../docs/06-modules/12-adaptive-recovery/)
- Phase: Phase 4 (MOD-20: Phase 5)
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
