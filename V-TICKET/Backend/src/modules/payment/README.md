# Payment

- Module: MOD-08 PAY Wallet & Payment
- Đặc tả: [docs/06-modules/08-wallet-payment](../../../../docs/06-modules/08-wallet-payment/)
- Phase: Phase 2
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
