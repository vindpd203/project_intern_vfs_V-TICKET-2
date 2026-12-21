# 12 · Bảo mật, chất lượng và vận hành

[Tổng quan](00-AUDIT-SUMMARY.md) · [Phạm vi quyền](04-ROLE-PERMISSION-MATRIX.md)

Đánh giá tĩnh tại workspace ngày 21/12/2026. “MVP” dưới đây chỉ lát cắt nền tảng và giao dịch ở Phase 1–2 của [kế hoạch](../../17-planning/mvp-scope.md). Production là mốc xem xét nếu có triển khai thật. Không đặt thêm cam kết vận hành thương mại. Chưa chạy benchmark, CI, diễn tập hay kiểm thử xâm nhập trong lượt review này.

## Kiểm soát bảo mật

Đối chiếu [SEC](../../15-security/security-requirements.md), [xác thực](../../15-security/authentication-security.md), [dữ liệu](../../15-security/data-protection.md), [audit §3](../../15-security/audit-logging.md) với [composition root](../../../Backend/src/main.ts). Hiện chỉ Identity được gắn router nghiệp vụ. Các yêu cầu khác được đánh giá theo thiết kế.

Phạm vi | Bằng chứng và mức sẵn sàng | Phép thử chấp nhận cho MVP
---|---|---
Authentication, mật khẩu | Argon2, [chính sách](../../../Backend/src/modules/identity/domain/identity-policy.ts) khóa 15 phút sau 5 lần trong cửa sổ 15 phút, reset TTL 30 phút | Biên 4/5, hết khóa, reset một lần, phiên cũ mất hiệu lực
Session, vòng đời token | [Use case](../../../Backend/src/modules/identity/application/use-cases/authentication.ts) kiểm sid, ver, trạng thái, xoay refresh, thu hồi khi dùng lại ngoài grace. [Cookie](../../../Backend/src/modules/identity/presentation/http/middleware.ts) Secure, HttpOnly, Strict. VT-AUDIT-046 | Hai lần refresh trong và ngoài 10 giây, logout-all, cookie sai Origin theo SEC-030
Authorization và cách ly tổ chức | Scoped RBAC dự kiến, VT-AUDIT-041. Chưa có bằng chứng thực thi ma trận trên tenant | OR ở A, ST ở B thử sửa giá B, xuất dữ liệu A bằng assignment B, truy cập lại sau revoke
Input | [Zod strictObject](../../../Backend/src/modules/identity/presentation/http/schemas.ts) và [JSON 100kb](../../../Backend/src/app.ts) | Từ chối role thêm khi đăng ký, kiểm biên chuỗi và payload
Privacy, secrets | [JWT](../../../Backend/src/modules/identity/infrastructure/security/jwt-access-token.service.ts) có fallback khóa tạm local. SEC-025, NFR-026/027. VT-AUDIT-043/044 | Che PII ở serializer, export, log. Kiểm cấu hình ngoài local trước phát hành
Thanh toán và webhook | [BR-PAY-029](../../06-modules/08-wallet-payment/business-rules.md) mô phỏng, HMAC-SHA256, SEC-018 | Từ chối chữ ký sai, lệch đơn hoặc tiền. Callback lặp chỉ một bút toán
QR | SEC-015 ký ticket ID và version, không PII, kiểm server | Từ chối version cũ sau chuyển nhượng, hai máy quét cùng lúc chỉ một thành công
Rate limiting | Giới hạn gửi lại và khóa tài khoản ở ACC chưa chứng minh đủ giới hạn user/IP của NFR-024 | Test biên từng route theo user và IP, phân biệt khóa tài khoản với 429
Audit | SEC-027, INV-013 append-only, NFR-050. Cần chứng cứ trên DB | Đối chiếu bước duyệt và log bằng correlation ID, thử UPDATE/DELETE bằng role ứng dụng

## Khả năng đo từng NFR

Rút từ [NFR §2](../../04-requirements/non-functional-requirements.md). Đ = có tiêu chí kiểm thử trực tiếp, B = cần chuẩn hóa thêm để tái lập, X = khác chuẩn đối chiếu. Không ô nào biểu thị đã đạt. Hiệu năng 001–007, mở rộng 008–011, availability 012, recovery 013–014, reliability 015–020, observability 028–031, usability và accessibility 032–034, maintainability 035–039, portability 040–041. Compatibility có kiểm viewport và môi trường qua 033/040/048, danh sách phiên bản trình duyệt và thiết bị phải hỗ trợ còn UNKNOWN từ các NFR này.

NFR | Nội dung | Mức | Cách kết luận hoặc điều kiện cần chốt
---|---|---|---
NFR-001 | Độ trễ API giữ ghế | Đ | k6 1.000 req/s sau queue, p95 ≤300 và p99 ≤800 ms
NFR-002 | Render sơ đồ ghế lớn | B | Cố định máy, 50.000 ghế ≤2s và ≥30 fps
NFR-003 | Lan truyền trạng thái ghế | B | Đồng bộ đồng hồ commit và client, p95 ≤1s
NFR-004 | Gợi ý ghế một nhóm (≤ 6 ghế) | Đ | Nhóm ≤6, 50.000 ghế, p95 ≤200 ms
NFR-005 | Phân bổ lô nhiều nhóm | B | Xác định timeout bao gồm cả fallback trước khi bấm giờ
NFR-006 | Sinh phương án phục hồi | Đ | 500–5.000 ghế, ≥1 phương án đã chấm trong 60s
NFR-007 | Hoàn tiền hàng loạt | Đ | 10.000 trong 30 phút, không lặp, retry FAILED
NFR-008 | Quy mô tồn kho | Đ | Lặp 001 với 50.000 dòng mỗi suất
NFR-009 | Hấp thụ lưu lượng mở bán | B | Cố định cửa sổ spike 200.000 và admission, p95 join ≤1s
NFR-010 | Người dùng đồng thời | B | Chốt tỷ trọng HTTP/WS và mẫu số lỗi, 50.000 kết nối ≤1%
NFR-011 | Tranh chấp một ghế | Đ | C01, kiểm cả phản hồi, hold và outbox
NFR-012 | Sẵn sàng trong cửa sổ mở bán | Đ | Tính cả lỗi nghiệp vụ hợp lệ, tỷ lệ ≥99,5% trong run
NFR-013 | Suy giảm có kiểm soát | Đ | Dừng worker, thu hồi trong 60s từ restart
NFR-014 | Sao lưu và khôi phục | X | Drill demo, xem VT-AUDIT-047
NFR-015 | **Zero double-sell** | Đ | Không vi phạm INV-001/002 khi tranh chấp
NFR-016 | Zero double-charge | Đ | Tối đa một SUCCEEDED mỗi đơn, retry trả cùng kết quả
NFR-017 | Hết hạn giữ ghế chính xác | Đ | Đồng hồ giả, trễ tối đa 10s ngoài PAYMENT_PENDING
NFR-018 | Sổ cái cân bằng | Đ | Nợ trừ Có và chênh lệch đối soát bằng 0
NFR-019 | Giới hạn vé/đơn | Đ | Kiểm mọi đơn theo cấu hình, kiểm audit ngoại lệ
NFR-020 | Giao hàng domain event | Đ | Dừng consumer, phát lại, p95 ≤2s khi chạy bình thường
NFR-021 | Xác thực | B | Chốt TTL chính xác thay cho xấp xỉ, kiểm rotation và reuse
NFR-022 | Phân quyền | Đ | Phủ toàn bộ route bằng permission hoặc khai báo public, 10 role
NFR-023 | Bảo mật ứng dụng | Đ | Không High/Critical khi release, VT-AUDIT-044
NFR-024 | Chống lạm dụng | B | Cố định limit và cửa sổ user/IP từng route theo policy
NFR-025 | Bảo vệ đường truyền và bí mật | Đ | TLS ≥1.2 bên ngoài, scan repo
NFR-026 | Tối thiểu hóa và che PII | Đ | Kiểm field PII theo từng serializer, cả dữ liệu AIM
NFR-027 | Quyền của chủ thể dữ liệu | Đ | Mốc yêu cầu đến ẩn danh ≤30 ngày, kiểm dữ liệu giữ lại
NFR-028 | Audit log đầy đủ | Đ | Đối chiếu danh mục nhạy cảm, cấm sửa, tra cứu p95 ≤2s
NFR-029 | Truy vết giao dịch | Đ | Replay từng order từ domain_events, so trạng thái nguồn
NFR-030 | Log, metrics, trace | Đ | Kiểm schema JSON, correlationId, metric RED và trace theo phase
NFR-031 | Cảnh báo | X | VT-AUDIT-045
NFR-032 | Accessibility luồng khách hàng | Đ | WCAG 2.1 AA, axe và kiểm bàn phím, screen reader cho danh sách
NFR-033 | Responsive | B | 360px, quét ≤1s, cần kịch bản thao tác một tay
NFR-034 | Rõ ràng | B | Kiểm đủ mã lỗi và countdown, định nghĩa cách đánh giá dễ hiểu
NFR-035 | Ranh giới module | Đ | Kiểm import và câu SQL chéo chủ bảng, 0 truy cập trực tiếp
NFR-036 | Chất lượng mã | B | Lint và format toàn bộ, xác định chỉ số coverage cho ngưỡng 80%
NFR-037 | Quyết định có hồ sơ | Đ | PR đối chiếu thay đổi kiến trúc với ADR và tài liệu
NFR-038 | Bao phủ quy tắc | Đ | Anti-join BR/INV với TC phải rỗng
NFR-039 | Test tái lập | B | 0 flaky, ấn định số lần lặp và cửa sổ quan sát
NFR-040 | Chạy một lệnh | B | Chốt máy và mạng tải image, từ môi trường sạch đến sẵn sàng ≤15 phút
NFR-041 | Không khóa nhà cung cấp | Đ | Review dependency cloud bắt buộc từng phase
NFR-042 | Mô phỏng tất định | Đ | Cùng seed và version ≥3 lần, so hash event và metric
NFR-043 | Cách ly dữ liệu mô phỏng | Đ | Kiểm quyền DB và 0 ghi vào schema vận hành từ mô phỏng
NFR-044 | Báo cáo benchmark trung thực | Đ | Kiểm đủ máy, seed, dataset, version, phương pháp quy đổi từng run
NFR-045 | Quy mô cấu hình hạng vé | Đ | 8 hạng, quote p95 ≤150 ms, tồn kho ≤500 ms, kiểm chú giải
NFR-046 | Quy mô khuyến mãi mỗi sự kiện | Đ | 15 chương trình p95 ≤200 ms, chương trình 16 bị từ chối
NFR-047 | Giới hạn lượt dùng khuyến mãi dưới tải | Đ | Tranh lượt cuối đúng một redemption, hoàn trả một lần
NFR-048 | Đáp ứng của 6 portal | B | Cố định máy và mạng từng portal, p75 LCP ≤2,5s và INP ≤200 ms
NFR-049 | Giao thông báo tin cậy | Đ | Một notification mỗi bộ khóa, p95 ≤5s, kiểm retry và trạng thái cuối
NFR-050 | Kiểm toán phê duyệt | Đ | So bước duyệt với log, 0 tự duyệt, truy vấn p95 ≤2s

Không ngoại suy thành kết quả đạt NFR-010. Ở 011, [C01](../../14-testing/concurrency-testing.md) yêu cầu 0 lỗi 5xx vì 1 thành công + 9.999 xung đột đã đủ 10.000, nên mức ≤0,1% riêng lẻ không đủ để kết luận đạt.

## Testing và DevOps

Theo [test strategy](../../14-testing/test-strategy.md), [workflow thực tế](../../../../.github/workflows/ci.yml) và [lịch sử §mở đầu](../../16-devops/ci-cd.md). Lần chạy 50649856347 được tài liệu ghi nhận qua backend, frontend, compose-smoke và bị từ chối publish frontend. Trạng thái run hiện tại UNKNOWN. Job docs chạy riêng, publish chỉ phụ thuộc compose-smoke.

Hạng mục | Bằng chứng | Trước nghiệm thu MVP | Giai đoạn sau
---|---|---|---
Unit, rule, regression | [Identity specs](../../../Backend/test/identity) gồm password-and-token, login, refresh. Jest trên CI | Gắn BR/INV với test, giữ case hồi quy khi sửa lỗi | Mở rộng solver và replay
Integration, API | PostgreSQL 16 service, TEST_DATABASE_URL, smoke qua nginx kiểm register 202, login và me | Thử rollback, payload lỗi, phiên bị revoke và permission. CI service không tự chứng minh NFR-039 Testcontainers | Lặp mô phỏng lỗi worker
E2E, UAT | [Playwright dự kiến](../../14-testing/e2e-testing.md), [UAT §1–5](../../14-testing/acceptance-testing.md) chưa có đợt ký | Hành trình mua đến quét, tình huống hết hold, bằng chứng theo AC, ký theo vai trò | Recovery, đối soát toàn luồng
Concurrency, performance | [C01](../../14-testing/concurrency-testing.md), [k6](../../14-testing/performance-testing.md) dự kiến | Kiểm DB, outbox, phản hồi, tách lỗi nghiệp vụ khỏi 5xx, ghi tải thực | Lab mở rộng và failure simulation
Local, Docker | [README §8](../../../README.md), [Compose](../../../docker-compose.yml), CI Node 24, dựng stack từ .env.example | Đo cold start máy sạch, kiểm health và dịch vụ phụ thuộc | Cấu hình staging/demo riêng
CI/CD và migration | CI typecheck, Jest, frontend lint/build, build image tag SHA. [Schema](../../../Backend/db/schema.sql), migration-check dự kiến | Kiểm tạo DB rỗng và nâng phiên bản còn dữ liệu, chặn phát hành thiếu scan | [Deployment](../../16-devops/deployment.md) tự động sau thử rollback
Rollback và sự cố | [Backup §2](../../16-devops/backup-recovery.md), BR-OPS-033 | Quay lại image SHA tương thích schema, xác minh bản sao staging, kiểm invariant sau phục hồi | PITR demo, ghi recovery_runs, duyệt trước chuyển traffic
Monitoring, log, alert | [Thiết kế](../../16-devops/monitoring.md), hiện app.ts có /health | correlationId, lọc bí mật, phân biệt live/ready, test cảnh báo invariant và lag | Trace đầy đủ, diễn tập on-call và kiểm suppression

## Phát hiện

<a id="vt-audit-043"></a>

### VT-AUDIT-043 — Smoke test có thể đưa token vào log CI

- Severity: P1
- Category: Bảo vệ log
- Status: OPEN
- Affected Modules: MOD-01, 14
- Source Files: [CI compose-smoke](../../../../.github/workflows/ci.yml), [ConsoleMailer.send](../../../Backend/src/shared/infrastructure/mail/console-mailer.ts), [BR-OPS-015](../../16-devops/monitoring.md).
- Evidence: Shell dùng set -eux khi nhận accessToken rồi gửi Authorization. Nhánh failure in compose logs, mailer ghi toàn văn thư.
- Current Behavior: Trace có thể in giá trị biến sau mở rộng và link xác minh trong log lỗi.
- Expected Behavior: Log thành công và thất bại không chứa thông tin xác thực.
- Root Cause: Bật xtrace qua cả bước login, dùng mailer local.
- Business Impact: Dữ liệu tài khoản thử có thể bị người đọc log xem. Không có bằng chứng lộ token thật ngoài môi trường test.
- Technical Impact: Phạm vi tác động giới hạn bởi stack tạm và thời hạn token.
- Failure Scenario: Một bước sau register lỗi, log backend kèm thư thử được in.
- Recommended Solution: Trước “set -eux và dump log”, sau “set -eu, chỉ in status và log đã lọc”, dùng mailer test không phát nội dung.
- Alternative Solution: Chỉ thu thập danh sách container và mã lỗi khi failure.
- Trade-offs: Giảm dữ liệu debug, cần correlation ID.
- Estimated Effort: S
- Dependencies: Cấu hình CI và adapter test.
- Acceptance Criteria: Chạy smoke thành công và lỗi chủ đích sau login, kiểm cả stdout và stderr không chứa giá trị canary, bearer, link hoặc cookie.
- Confidence Level: Cao về cấu hình, chưa quan sát log thực.

<a id="vt-audit-044"></a>

### VT-AUDIT-044 — Publish chưa phụ thuộc vào kết quả kiểm tra an toàn

- Severity: P2
- Category: CI và phát hành
- Status: OPEN
- Affected Modules: MOD-14 và các ứng dụng
- Source Files: [NFR-023/025](../../04-requirements/non-functional-requirements.md), [CI/CD bước 9](../../16-devops/ci-cd.md), [workflow publish](../../../../.github/workflows/ci.yml).
- Evidence: Danh sách bước 9 có quét dependency, secret và image. NFR-023 còn yêu cầu SAST. Workflow hiện không có job scan trước publish.
- Current Behavior: Image có thể được đẩy khi smoke đạt, chưa chứng minh điều kiện release.
- Expected Behavior: Phân biệt xuất bản bản thử và release đã đạt NFR.
- Root Cause: Pipeline đang triển khai từng phần theo ghi chú CI/CD.
- Business Impact: Dễ dùng nhầm artifact chưa kiểm tra.
- Technical Impact: Thiếu bằng chứng tự động cho ngưỡng High/Critical.
- Failure Scenario: Review chỉ căn cứ tag SHA khi chấp nhận bản demo.
- Recommended Solution: Trước “publish cần compose-smoke”, sau đề xuất thêm kiểm tra SAST, dependency và secret trước release, ghi ngưỡng và kết quả theo SHA.
- Alternative Solution: Giữ publish cho bản thử và chặn ở bước promote.
- Trade-offs: Thêm thời gian CI hoặc cần quản lý trạng thái artifact.
- Estimated Effort: M
- Dependencies: Quy ước release, công cụ scan.
- Acceptance Criteria: Kết quả giả lập High/Critical hoặc secret khiến release dừng. Bản sạch có báo cáo gắn SHA.
- Confidence Level: Cao về workflow trong repo, kiểm soát ngoài repo UNKNOWN.

<a id="vt-audit-045"></a>

### VT-AUDIT-045 — Cảnh báo chậm relay không đạt thời hạn của NFR-031

- Severity: P2
- Category: Observability
- Status: OPEN
- Affected Modules: MOD-14
- Source Files: [NFR-031](../../04-requirements/non-functional-requirements.md), [OutboxLagHigh](../../16-devops/monitoring.md), [BR-OPS-017](../../06-modules/14-infrastructure-devops/business-rules.md).
- Evidence: Yêu cầu phát trong một phút khi lag >10s. Rule >30s kéo dài 5 phút.
- Current Behavior: Theo thiết kế rule có thể không phát trong khoảng yêu cầu.
- Expected Behavior: Có tín hiệu trong hạn kể cả trước khi nâng mức.
- Root Cause: Ngưỡng warning và rule on-call chưa ánh xạ rõ.
- Business Impact: Chậm phát hiện thông báo hoặc downstream bị trễ.
- Technical Impact: Test NFR và test rule có thể cho kết quả khác nhau.
- Failure Scenario: Lag ổn định 20s trong hai phút không kích hoạt rule này.
- Recommended Solution: Trước “>30s trong 5m”, sau đề xuất thêm warning >10s phát trong 1 phút, giữ rule dài cho escalation.
- Alternative Solution: Chốt lại NFR nếu chỉ cần cảnh báo muộn.
- Trade-offs: Cảnh báo sớm tăng nhiễu, tách cấp giảm số lần gọi trực.
- Estimated Effort: S
- Dependencies: Chốt định nghĩa thời điểm phát và chu kỳ scrape.
- Acceptance Criteria: Test promtool và kiểm thời điểm gửi với lag 10s, 20s, >30s kéo dài, có và không có suppression.
- Confidence Level: Cao về khác biệt, kênh cảnh báo bổ sung UNKNOWN.

<a id="vt-audit-046"></a>

### VT-AUDIT-046 — Access token chưa kiểm issuer và audience theo SEC-003

- Severity: P1
- Category: Authentication
- Status: OPEN
- Affected Modules: MOD-01
- Source Files: [SEC-003](../../15-security/security-requirements.md), [bảng access token](../../15-security/authentication-security.md), [issue và verify](../../../Backend/src/modules/identity/infrastructure/security/jwt-access-token.service.ts).
- Evidence: issue đặt subject, sid, ver, keyid và expiresIn. verify giới hạn ES256, kiểm exp, sub, sid, ver. Không có tham số issuer, audience.
- Current Behavior: Adapter chưa phát và đối chiếu hai claim theo SEC-003.
- Expected Behavior: Access token đúng bên phát và đối tượng nhận, thiếu hoặc sai phải bị từ chối.
- Root Cause: Hợp đồng claim chưa đồng bộ với adapter.
- Business Impact: Chưa thể xác nhận tiêu chí phân tách mục đích token.
- Technical Impact: Kiểm chữ ký và phiên vẫn có, không có bằng chứng truy cập trái phép.
- Failure Scenario: Kiểm thử tuân thủ audience sai không có bước đối chiếu tương ứng.
- Recommended Solution: Trước “verify theo algorithm”, sau “ký và xác minh cùng issuer, audience cấu hình theo môi trường, kiểm jti theo bảng claim”.
- Alternative Solution: Nếu thay đổi hợp đồng, phê duyệt và cập nhật đồng thời SEC cùng test trước phát hành.
- Trade-offs: Cần xử lý vòng đời token cũ khi thay claim.
- Estimated Effort: M
- Dependencies: Cấu hình Identity và quy ước phiên.
- Acceptance Criteria: Test adapter và API chấp nhận cặp đúng, trả 401 khi thiếu hoặc sai từng claim, không hồi quy kiểm session và expiry.
- Confidence Level: Cao.

<a id="vt-audit-047"></a>

### VT-AUDIT-047 — Hai chuẩn RTO cho cùng môi trường demo

- Severity: P2
- Category: Khôi phục
- Status: OPEN · NEEDS CLARIFICATION
- Affected Modules: MOD-14
- Source Files: [NFR-014](../../04-requirements/non-functional-requirements.md), [Backup §2](../../16-devops/backup-recovery.md), [BR-OPS-018/033](../../06-modules/14-infrastructure-devops/business-rules.md).
- Evidence: RPO đều 15 phút, RTO lần lượt 1 giờ và 2 giờ cho PostgreSQL demo.
- Current Behavior: Một drill có thể cho hai verdict.
- Expected Behavior: Một giới hạn được chốt và cách bấm giờ thống nhất.
- Root Cause: Hai đề xuất khác nhau, chưa có phép đo thực tế.
- Business Impact: Không rõ khi nào demo được xem đã phục hồi đạt yêu cầu.
- Technical Impact: Báo cáo recovery_runs khó đánh dấu đạt.
- Failure Scenario: Drill giả định 90 phút qua BR-OPS-018 nhưng trượt NFR-014.
- Recommended Solution: Trước “RTO 1h hoặc 2h”, sau đề xuất giữ 1h theo NFR nếu được phê duyệt, BR và runbook trỏ cùng chuẩn.
- Alternative Solution: Chọn 2h nếu nguồn lực demo yêu cầu và cập nhật NFR.
- Trade-offs: 1h đòi hỏi phục hồi nhanh hơn, 2h kéo dài gián đoạn cho phép.
- Estimated Effort: S
- Dependencies: PO, người vận hành demo.
- Acceptance Criteria: Ba nguồn cùng ngưỡng, test biên và drill ghi detected_at đến verified_at theo BR-OPS-033, xác minh invariant và RPO riêng.
- Confidence Level: Cao về tài liệu, thời gian thực tế UNKNOWN.
