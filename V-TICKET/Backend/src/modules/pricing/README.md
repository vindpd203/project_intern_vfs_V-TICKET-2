# Pricing

- Module: MOD-07 PRC Dynamic Pricing
- Đặc tả: [docs/06-modules/07-dynamic-pricing](../../../../docs/06-modules/07-dynamic-pricing/)
- Phase: Phase 4 (bảng giá tĩnh + voucher ở Phase 2)
- Trạng thái: ⬜ chưa làm. Khi làm, theo 4 lớp Clean Architecture như [identity/](../identity/): `domain/` → `application/` (use case + port) → `infrastructure/` (pg, thư viện ngoài) → `presentation/http/` (Express + Zod), cửa vào `index.ts`.
