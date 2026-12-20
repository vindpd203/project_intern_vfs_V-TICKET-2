# Platform

- Module: MOD-14 OPS: Notification Center, feature flags, system limits, maintenance window
- Đặc tả: [docs/06-modules/14-infrastructure-devops](../../../../docs/06-modules/14-infrastructure-devops/)
- Phase: Phase 1 (cơ bản)
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
