# Simulation

- Module: MOD-19 TWN Event Digital Twin, MOD-13 LAB Performance Laboratory (ghi vào schema sim/lab, ADR-010)
- Đặc tả: [docs/06-modules/19-event-digital-twin](../../../../docs/06-modules/19-event-digital-twin/)
- Phase: Phase 5
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
