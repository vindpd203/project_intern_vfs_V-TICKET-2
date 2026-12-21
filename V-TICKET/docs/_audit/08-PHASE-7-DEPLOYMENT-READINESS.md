# 08 PHASE 7 DEPLOYMENT READINESS

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Mô hình và release

16-devops/deployment §§1–6, docker §§1–4 và ADR-022. Một host Compose phù hợp demo cá nhân, có điểm lỗi đơn và downtime. Backend Node 24 slim multi-stage USER node 8000, Frontend Node 24 alpine build sang nginx unprivileged 8080. Chỉ proxy ra ngoài, giữ PostgreSQL, health và metric nội bộ. Kiểm chứng TLS, firewall, quyền volume, tài nguyên, log rotation và route WS trên host đích còn thiếu. Không cần Kubernetes hoặc blue/green khi chưa có yêu cầu duy trì liên tục.

Local/test dùng DB riêng, perf-lab tách demo, staging dùng cấu hình gần demo. §1 mô tả compose.yaml và overlay môi trường đích, hiện có docker-compose.yml ở V-TICKET cho local. Chưa xác nhận được bản compose staging theo digest. Cấu hình dưới đây lấy từ Backend/src/config.ts, deployment §6.5 và validations MOD-14, không đọc secret.

| Variable | Purpose | Required | Environment | Sensitive | Validation |
|---|---|---|---|---|---|
| DATABASE_URL | kết nối | có | BE | có | prefix postgres, cần kiểm quyền riêng |
| PORT | HTTP | mặc định 8000 | BE | không | 1–65535 |
| APP_URL | link | có default | BE | không | URL, cần xác nhận public origin |
| LOG_LEVEL | lọc log | default info | BE | không | enum |
| JWT_PRIVATE_KEY | ES256 | optional code, bắt buộc đích | demo | có | chuỗi PRIVATE KEY, cần kiểm parse và rotation |
| APP_DB_USER | login role | default | migration | nội bộ | tên dạng snake_case |
| APP_DB_PASSWORD | tạo login | optional schema | migration | có | ≥8 nếu có |
| APP_ENV | profile | yêu cầu thiết kế | OPS | không | enum chưa trong config.ts |
| JWT_ACCESS_SECRET, JWT_REFRESH_SECRET | bảng cũ | cần hòa giải | OPS | có | không dùng để suy cấu hình ES256 |
| TEST_DATABASE_URL | Jest | integration | test | có | DB phá hủy riêng |


## Trình tự kiểm chứng đề nghị

Dùng đúng SHA và digest hai image, CI xanh, changelog và người duyệt khác người kích hoạt demo. Kiểm backup đọc được, quyền tối thiểu, dung lượng, drift schema và phiên bản trước. Expand trước, backfill có checkpoint, kiểm tương thích hai bản rồi mới contract sau cửa sổ rollback. Chặn nếu advisory lock chờ quá ngân sách đã duyệt. Runner commit từng file nên lỗi file sau không hoàn tác file trước. Chưa tách hết migrator theo PROGRESS §13.

Recreate theo migrate → API kèm job → web. Kiểm ready, login, nghiệp vụ đã mở và lỗi log, theo dõi sau đổi. Nếu lỗi, dừng promote, quay image digest cũ chỉ khi schema tương thích, nếu đã contract cần quyết định sửa tiến hoặc khôi phục cô lập theo 10, đối soát ghi mới trước chuyển traffic. Chưa chứng minh rollback hoặc restore. Không dùng xóa volume như phương án phục hồi.
