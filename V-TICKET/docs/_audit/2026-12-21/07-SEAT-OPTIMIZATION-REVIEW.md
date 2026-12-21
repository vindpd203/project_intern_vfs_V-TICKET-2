# 07 · Tối ưu chỗ ngồi

[Tổng quan](00-AUDIT-SUMMARY.md) · [Tranh chấp và sự cố](08-CONCURRENCY-FAILURE-REVIEW.md) · [Lộ trình](17-IMPROVEMENT-ROADMAP.md)

**Có thể làm PoC quét khối liền. Chưa đủ để nghiệm thu xếp hạng hoặc công bố khoảng cách tới tối ưu.** Với cùng đầu vào, hai công thức giá có thể cho điểm khác nhau. Hai bước lọc có thể bỏ mất ứng viên trước khi xếp hạng. Bốn vấn đề ở cuối báo cáo là đánh giá thiết kế. Trong cây [allocation](../../../Backend/src/modules/allocation/) và [simulation](../../../Backend/src/modules/simulation/) chỉ thấy README tại thời điểm kiểm tra.

## 1. Hợp đồng cần kiểm chứng

| Bước | Đặc tả và cách kiểm tra |
|---|---|
| Phạm vi | Customer yêu cầu cho chính mình (PERM-SSA-001), kiểm tra lại bằng PERM-SSA-003. Organizer có thể cấu hình BALANCED theo sự kiện, bật/tắt chế độ, giữ nguyên bộ lọc cứng. [Quyền SSA §1](../../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| Đầu vào cứng | Snapshot theo suất, phiên bản sơ đồ, đoạn hàng, tọa độ và tiêu điểm, trạng thái, hạng, giá, thuộc tính ghế. Chọn đúng k = 1..6 ghế AVAILABLE, đúng khu và hạng, thỏa cả trần mỗi vé và tổng, khoảng cách tối đa và số ghế tiếp cận đúng loại. Ví dụ hai vé 90 và 110 nghìn thỏa tổng 200 nghìn nhưng vi phạm trần 100 nghìn/vé. |
| Hình học | Sắp theo order_index trong cùng hàng và section, cắt ở vật cản hoặc lối đi. Không nối hai khu dù tọa độ sát nhau. Hàng lệch dùng cột ghế đầu chuẩn hóa theo bước ghế, dung sai hai cột giữa hàng kề. Với hàng cong hoặc nhiều ghế cùng cột chiếu, cần đối chiếu chỉ mục cột với vét cạn để phát hiện mất cửa sổ. |
| Điểm mềm | [SSA §3](../../06-modules/06-smart-seat-allocation/algorithms.md#L51) cộng sáu thành phần chuẩn hóa với trọng số BALANCED mặc định (0,30 khoảng cách, 0,20 góc, 0,15 liền kề, 0,15 giá, 0,15 phân mảnh, 0,05 tiếp cận). preferCenter tăng trọng số góc, preferAisle tăng tiếp cận thêm 0,15 trước khi chặn 0,6 và chuẩn hóa. Góc 2D chỉ xấp xỉ tầm nhìn. |
| Thứ tự | BEST_AVAILABLE bỏ trọng số giá nhưng vẫn giữ ngân sách. BEST_VIEW và FAMILY loại tầm nhìn hạn chế, chế độ thường nhân góc với 0,5. CHEAPEST ưu tiên tổng giá tăng, CLOSEST_TO_STAGE ưu tiên khoảng cách trung bình tăng, sau đó mới dùng S. [BR-SSA-013](../../06-modules/06-smart-seat-allocation/business-rules.md#L171) xử lý điểm chênh dưới 1e−9 bằng giá, thứ tự khu, hàng, ghế đầu. Chỉ SCORE mới hoán vị nhóm gần bằng theo ε và seed người dùng, suất, phút. |
| Khi thiếu ghế liền | Nếu đồng ý tách, thử hai hàng kề hoặc hai bên đúng một lối đi, thêm ba hàng kề cho GROUP đủ điều kiện. FAMILY và ACCESSIBILITY không tách. Hết phương án trả NO_RESULT kèm gợi ý nới điều kiện cho khách quyết định. Hết giờ trả PARTIAL, tránh khẳng định đã xét hết. |
| Đầu ra và tranh chấp | Tối đa 5 phương án, danh sách ghế, giá tham khảo, kiểu tách, điểm đầy đủ và điểm hiển thị /100, lý do. [SSA §5.7](../../06-modules/06-smart-seat-allocation/algorithms.md#L272) đọc lại PostgreSQL, trả ID ghế mất và đề nghị thay thế. Nếu trạng thái đổi sau bước này, MOD-04 phải giữ cả nhóm nguyên tử hoặc từ chối toàn bộ theo INV-001. Kiểm thử hai nhóm giao một ghế, chỉ một hold có thể thắng và nhóm thua không để lại ghế HELD. |

## 2. Tám bộ dữ liệu đã tính

Chạy phép tính JavaScript độc lập bên dưới trên tám hàng tổng hợp. So sánh **first-fit** (cửa sổ hợp lệ đầu tiên từ trái) với **BALANCED** theo SSA §3 (tính hết cửa sổ để lấy top-1). Cùng bộ lọc, k, giá đồng hạng, ngân sách bỏ trống, a=0, không tách, PENALIZE, ε=0. Đây là kiểm tra công thức trên dữ liệu nhỏ. Chưa chạy thư viện sản phẩm, đo độ trễ hay kiểm chứng triển khai prefix sum.

Mỗi ghế cách nhau một đơn vị, cùng hàng y=5, x đối xứng quanh 0, F=(0,0), n=(0,1), cả hai đầu giáp lối đi. Dấu chấm là ghế thường trống, X là ghế trống bị hạn chế tầm nhìn, # là ghế đã bán. Khoảng cách chuẩn hóa trên cả hàng kể cả #. Kết quả ghi **ghế đầu (đánh từ 1) / S / thay đổi số ghế lẻ**. Lấy tiếp k−1 ghế bên phải.

| Mẫu | Hàng | k | Khối hợp lệ | First-fit | BALANCED |
|---|---|---:|---:|---|---|
| D1 | `.......` | 1 | 7 | 1 / 0,671499 / 0 | 4 / 0,970000 / 0 |
| D2 | `......` | 2 | 5 | 1 / 0,783420 / 0 | 3 / 0,979007 / 0 |
| D3 | `...#..` | 2 | 3 | 1 / 0,708420 / +1 | 2 / 0,858481 / +1 |
| D4 | `..#..` | 3 | 0 | NO_RESULT | NO_RESULT |
| D5 | `.....#....` | 4 | 3 | 1 / 0,739705 / +1 | 2 / 0,817292 / +1 |
| D6 | `.#...` | 1 | 4 | 1 / 0,685695 / −1 | 3 / 0,980000 / 0 |
| D7 | `..X..` | 2 | 4 | 1 / 0,802343 / 0 | 2 / 0,824496 / +1 |
| D8 | `.......` | 6 | 2 | 1 / 0,805918 / +1 | 1 / 0,805918 / +1 |

D6 cho thấy phạt tạo ghế lẻ chưa khuyến khích lấp chỗ lẻ có sẵn vì Δ âm và 0 đều đạt điểm phân mảnh 1. D7 chọn gần tâm dù tầm nhìn bị che và để lại ghế lẻ. Đổi sang BEST_VIEW sẽ loại cả hai cửa sổ chứa X. D8 hòa đối xứng, ưu tiên ghế đầu nhỏ hơn. Tăng S khi tối đa hóa chính S không chứng minh khách hài lòng hơn. Tất cả mẫu đồng giá nên doanh thu tức thời bằng nhau nếu khách nhận phương án.

<details>
<summary>Tái lập trong JavaScript, không cần gói ngoài</summary>

```js
const cases = [[1,"......."],[2,"......"],[2,"...#.."],[3,"..#.."],[4,".....#...."],[1,".#..."],[2,"..X.."],[6,"......."]]
for(const [k,row] of cases){
 const n=row.length, x=i=>i-(n-1)/2, d=i=>Math.hypot(x(i),5)
 const ds=Array.from(row,(_,i)=>d(i)), lo=Math.min(...ds), hi=Math.max(...ds)
 const orph=r=>r.split("#").filter(t=>t.length===1).length
 const a=[]
 for(let i=0;i<=n-k;i++){
   if(row.slice(i,i+k).includes("#")) continue
   const delta=orph(row.slice(0,i)+"#".repeat(k)+row.slice(i+k))-orph(row)
   let s=.30+.15*(1-Math.max(0,delta)/2)+.05*(1-Math.min(i,n-i-k,5)/5)
   for(let j=i;j<i+k;j++)
     s+=(.30*(hi===lo?1:(hi-d(j))/(hi-lo))+.20*5/d(j)*(row[j]==="X"?.5:1))/k
   a.push([i+1,+s.toFixed(9),delta])
 }
 const first=a[0],best=a.slice().sort((p,q)=>q[1]-p[1]||p[0]-q[0])[0]
 console.log(row,k,a.length,first,best)
}
```

Trong mã, 0,30 cố định là tổng đóng góp liền kề và giá. Làm tròn 9 chữ số cho mẫu này để xử lý đối xứng, bảng hiển thị 6 chữ số. Khi kiểm tra dữ liệu bất kỳ cần áp dụng đúng ngưỡng BR-SSA-013.

</details>

**Hai nhóm.** Tính lại [GSO §11](../../06-modules/15-global-seat-optimization/algorithms.md#L235) với hàng A dài 6, B dài 4. Nhóm 4 đến trước lấy A2–A5 thì nhóm 6 không còn chỗ. Theo thứ tự lấp đầy, hài lòng, ghế lẻ, giữ nhóm, công bằng và doanh thu, F = 0,12 + 0,125 + 0 + 0,10 + 0,10 + 0,04 = 0,485. Chuyển nhóm 4 sang B **trong kế hoạch chưa giữ ghế**, nhóm 6 lấy A, F = 0,30 + 0,225 + 0,15 + 0,10 + 0,10 + 0,10 = 0,975. Lấp thêm 6 ghế nhưng mức hài lòng nhóm đầu giảm từ 1 xuống 0,8. Floor 0,85 loại phương án này. Phải báo cáo đồng thời số nhóm phục vụ, số khách, inversion và mức hài lòng thấp nhất. Không dùng phép đổi trên cho vé đã xác nhận (INV-011).

## 3. Quy mô và kiểm chứng

Giả định sơ đồ đều, mỗi đoạn 20 ghế, k=4, tất cả khả dụng, K′ ≤ 20. Mỗi đoạn có 17 cửa sổ. Đây là phép đếm lý thuyết, chưa có bằng chứng đạt mục tiêu hiệu năng.

| Ghế | Đoạn | Cửa sổ | Số lượt đọc ghế nếu duyệt lại 4 ghế/cửa sổ | Kiểm chứng thích hợp |
|---:|---:|---:|---:|---|
| 100 | 5 | 85 | 340 | So tập hợp và thứ tự với vét cạn |
| 1.000 | 50 | 850 | 3.400 | Đối chiếu quét trực tiếp B1 và prefix |
| 10.000 | 500 | 8.500 | 34.000 | Thêm sơ đồ lệch, phân mảnh, cache lạnh |
| 50.000 | 2.500 | 42.500 | 170.000 | Đo đuôi độ trễ, timeout, nghẽn event loop và stale |

- **Một nhóm.** Sliding window + prefix theo đoạn và heap tốn O(N + W log K′) khi thứ tự đoạn đã có, W là số cửa sổ xét. Mảng tĩnh O(N), heap O(K′). Quét trực tiếp tốn O(Wk) trước khi sắp xếp. Với k ≤ 6 nên đo cả hai. Tra cứu hai hàng phụ thuộc số ứng viên cùng cột, ba hàng còn nhân số cách chia k và số cặp khớp. Không suy tốc độ trường hợp tách từ bảng trên.
- **Nhiều nhóm.** Greedy theo thứ tự ưu tiên là baseline khả thi. Local search giới hạn bước có giá trị khi nhóm đầu chặn nhóm lớn như §2. DP theo độ dài đoạn phù hợp nhóm đồng hạng, không tách và không gian trạng thái nhỏ. Đồ thị phù hợp matching một người một ghế trong phục hồi, cạnh đơn không bảo đảm cả khối. CP-SAT dùng offline trên tập nhỏ để kiểm tra nghiệm cùng mục tiêu. [GSO §12](../../06-modules/15-global-seat-optimization/algorithms.md#L277) mô tả giới hạn từng biến thể. Chưa cần triển khai hết cho PoC.
- **Vận hành.** [Mục tiêu SSA](../../06-modules/06-smart-seat-allocation/technical-design.md#L144) là p95 thư viện ≤ 50 ms, API ≤ 150 ms và PARTIAL < 1%, timeout tính 200 ms. Đo riêng quét đủ, quét dở và fallback, tách cache nóng/lạnh, k=1..6, mức lấp đầy 0/50/80/95%, sơ đồ thẳng/cong theo [benchmark](../../11-algorithms/seat-selection.md#L191). Đếm lỗi ràng buộc, thời gian ghi log và tỷ lệ gợi ý mất ghế trước hold.
- **Mô phỏng.** [TWN §11–13](../../06-modules/19-event-digital-twin/algorithms.md#L133) có chiến lược CUSTOMER_PICK, SSA_RECOMMEND, GSO_BATCH và giới hạn bước tất định. Giữ nguyên tập khách, giá, thứ tự đến và chuỗi ngẫu nhiên theo hành vi giữa các nhánh, chạy lặp với seed con. Báo chênh lệch theo cặp về doanh thu sau hoàn, lấp đầy, ghế lẻ, tỷ lệ bỏ cuộc, chờ theo nhóm và số lần fallback. Không lấy thời gian ảo để kết luận latency API. Chưa biết phân phối hành vi có phản ánh khách thực hay không.

## 4. Vấn đề cần giải quyết

<a id="vt-audit-071"></a>

### VT-AUDIT-071 — Điểm giá khác chuẩn và điểm tiếp cận có trường hợp không xác định

- Severity: P1
- Category: Hợp đồng chấm điểm
- Status: OPEN
- Affected Modules: MOD-06, MOD-15, MOD-18
- Source Files: [Lý thuyết L33](../../11-algorithms/seat-selection.md#L33), [SSA L55–64](../../06-modules/06-smart-seat-allocation/algorithms.md#L55), [validation L20–21](../../06-modules/06-smart-seat-allocation/validations.md#L20), [AC-SSA-053 L59](../../06-modules/06-smart-seat-allocation/acceptance-criteria.md#L59).
- Evidence: Với B=500, P=400, P_min=300 (nghìn đồng), lý thuyết cho 1−100/200=0,5 còn SSA cho 1−400/500=0,2. a=k hợp lệ nhưng không có ghế ngoài nhóm tiếp cận để tính tỷ lệ COMPANION.
- Current Behavior: SSA §3 là chuẩn trực tiếp của module. Lý thuyết dùng một thang khác và không có quy ước rõ cho mẫu số rỗng trong s_acc của SSA.
- Expected Behavior: Cùng scoringVersion trả một vector hữu hạn duy nhất cho mọi khối hợp lệ.
- Root Cause: Hai định nghĩa giá cùng tồn tại, miền của tỷ lệ chưa bao phủ tập rỗng.
- Business Impact: Khách có thể nhận thứ tự và giải thích khác nhau, đặc biệt khi cần toàn bộ chỗ xe lăn.
- Technical Impact: Một phép chia 0/0 có thể làm hỏng so sánh trong heap và phép tính độ hài lòng.
- Failure Scenario: k=a=1, một ghế WHEELCHAIR hợp lệ, ACCESSIBILITY đặt trọng số 0,35 vào thành phần chưa xác định.
- Recommended Solution: Dẫn chiếu SSA §3 từ tài liệu lý thuyết và ghi rõ quy ước tập rỗng, xử lý thay đổi theo scoringVersion.
- Alternative Solution: Bỏ tiêu chí tiếp cận mềm khi không có ghế đi kèm và chuẩn hóa lại, vẫn lọc cứng.
- Trade-offs: Giá trị cố định dễ kiểm thử, chuẩn hóa lại thay đổi tương quan điểm giữa yêu cầu.
- Estimated Effort: M, sửa đặc tả và bộ dữ liệu kiểm thử liên module.
- Dependencies: Chủ sở hữu SSA và REC xác nhận quy ước trước khi đóng băng vector.
- Acceptance Criteria: Trường hợp giá trên trả 0,2 theo SSA, a=k=1 và a=k=2 cho điểm hữu hạn, TC-SSA-096 vẫn phân biệt ghế đi kèm khi có.
- Confidence Level: Cao về chênh lệch và trường hợp rỗng, giá trị thay thế cần xác nhận.

**Before** `s_acc = 0,5 + 0,5 × tỷ lệ COMPANION`. **After đề xuất** Khi tất cả ghế đều là ghế tiếp cận, cho s_acc=1 vì đã đủ nhu cầu. Trường hợp khác dùng tỷ lệ trên số ghế không phải ghế tiếp cận.

<a id="vt-audit-072"></a>

### VT-AUDIT-072 — Tập ứng viên bị thu hẹp trước khi áp dụng chính sách

- Severity: P1
- Category: Tính đúng đắn của top-K
- Status: OPEN
- Affected Modules: MOD-06
- Source Files: [SSA L163–200](../../06-modules/06-smart-seat-allocation/algorithms.md#L163), [SSA L239](../../06-modules/06-smart-seat-allocation/algorithms.md#L239), [BR-SSA-011 L151–155](../../06-modules/06-smart-seat-allocation/business-rules.md#L151), [AC-SSA-019 L25](../../06-modules/06-smart-seat-allocation/acceptance-criteria.md#L25), [AC-SSA-038 L44](../../06-modules/06-smart-seat-allocation/acceptance-criteria.md#L44).
- Evidence: Mã giả chỉ gọi splitFallback khi heap rỗng, sau đó mới applyOrphanPolicy trên tối đa 20 khối. Văn bản cho phép khối tách cạnh tranh ngay cả khi đã có khối liền.
- Current Behavior: Sao chép đúng mã giả sẽ bỏ mọi khối tách nếu tìm thấy một khối liền, và AVOID chỉ biết phần còn lại sau cắt.
- Expected Behavior: Nếu allowSplit và không preferTogether, xét cả hai dạng khi chế độ cho phép. AVOID phải tìm được khối không tạo ghế lẻ trong dung sai toàn tập đã quét.
- Root Cause: Thứ tự sinh ứng viên, lọc theo chính sách và giới hạn bộ nhớ chưa đồng nhất.
- Business Impact: Gợi ý kém phù hợp và có thể báo sai rằng ghế lẻ là không tránh được.
- Technical Impact: Sai top-K kể cả khi quét xong và không có tranh chấp.
- Failure Scenario: Fixture cấp ranker cho SCORE, ε=0, 20 khối S=0,90 và Δ=1, khối thứ 21 S=0,87 và Δ=0. Dung sai 0,05 đủ giữ khối thứ 21 nhưng heap đã loại nó.
- Recommended Solution: Dùng hai heap giới hạn cho mọi khối và cho Δ≤0, lưu S_best trước khi áp dụng AVOID. Chạy nhánh tách đúng cờ trước khi chọn tập cuối.
- Alternative Solution: Quét lần hai khi AVOID bật để tìm tập thay thế.
- Trade-offs: Hai heap thêm O(K′) bộ nhớ, quét lần hai tăng thời gian và rủi ro PARTIAL.
- Estimated Effort: M, đồng bộ mã giả và test ranker.
- Dependencies: VT-AUDIT-071 và VT-AUDIT-073 chốt S, Δ.
- Acceptance Criteria: Fixture trên trả khối thứ 21 cho K=1. Với khối liền 0,70 và tách 0,85 cùng hợp lệ, chỉ chọn tách khi bật allowSplit và tắt preferTogether. Đối chiếu TC-SSA-028, 072–073 và kiểm tra FAMILY.
- Confidence Level: Cao, đối chiếu trực tiếp mã giả và AC.

**Before** `heap.isEmpty() and req.allowSplit`. **After đề xuất** `modeAllowsSplit and req.allowSplit and (not req.preferTogether or noContiguous) and k >= 2 and not partial`, giữ riêng ứng viên Δ≤0 trong lúc quét.

<a id="vt-audit-073"></a>

### VT-AUDIT-073 — Đếm ghế lẻ cục bộ không tương đương MOD-17

- Severity: P1
- Category: Hợp đồng SSA và FRG
- Status: OPEN
- Affected Modules: MOD-06, MOD-17
- Source Files: [SSA L292–307](../../06-modules/06-smart-seat-allocation/algorithms.md#L292), [FRG L20](../../06-modules/17-predictive-seat-fragmentation/algorithms.md#L20), [FRG L66–73](../../06-modules/17-predictive-seat-fragmentation/algorithms.md#L66), [BR-FRG-004 L13](../../06-modules/17-predictive-seat-fragmentation/business-rules.md#L13), [TC-SSA-094/095 L102–103](../../06-modules/06-smart-seat-allocation/test-cases.md#L102).
- Evidence: SSA đếm run dài đúng 1. FRG cho k_min từ 2 đến 4, có loại trừ và xuất cả orphanPiecesCreated lẫn deltaOrphanSeats.
- Current Behavior: Với hàng 4 ghế thường trống, lấy hai ghế đầu và k_min=3, SSA trả 0, FRG đếm 1 đoạn dư, thay đổi ròng +2 ghế.
- Expected Behavior: AC-SSA-052 yêu cầu kết quả cục bộ và cổng bằng nhau trên cùng snapshot.
- Root Cause: Thiếu ánh xạ rõ đại lượng, ngưỡng và quy tắc loại trừ trên đường dự phòng.
- Business Impact: Cùng yêu cầu có thể nhận thứ tự khác khi cổng chậm.
- Technical Impact: Chấm lại tối đa 20 ứng viên không khôi phục được khối đã loại trong vòng quét.
- Failure Scenario: Trên hàng trên, timeout chuyển từ FRG sang LOCAL có thể đổi quyết định AVOID. Ngay k_min=2, lấy ghế lẻ thường đã có cho Δ ròng −1 nhưng số đoạn mới bằng 0.
- Recommended Solution: Dùng một hàm thuần cho deltaOrphanSeats với k_min, loại trừ và snapshot giống nhau. Quy định riêng cách chuyển Δ sang điểm.
- Alternative Solution: Cố định chính sách SSA ở k_min=2 và cùng ngoại lệ trên hai đường, ghi rõ khác biệt với chỉ số dashboard tùy cấu hình.
- Trade-offs: Dùng chung hàm cần truyền thêm dữ liệu biên, cố định ngưỡng giảm khả năng so trực tiếp với báo cáo.
- Estimated Effort: M, định nghĩa lại hợp đồng và kiểm thử thuộc tính.
- Dependencies: BR-FRG-004/005 và BR-SSA-032.
- Acceptance Criteria: TC-SSA-094/095 bao phủ k_min=2,3,4, ghế đơn cấu trúc, xe lăn, khối tách và lấp ghế đơn. So cả Δ, thứ tự và cờ AVOID khi seed, thời gian quét cố định.
- Confidence Level: Cao.

**Before** `after = [l=1] + [r=1]`. **After đề xuất** Với đoạn ghế thường, đặt h(t)=t khi 0<t<k_min, còn lại bằng 0. Tính Δ=h(l)+h(r)−h(l+k+r), áp quy tắc loại trừ FRG trước khi cộng với đoạn khác.

<a id="vt-audit-074"></a>

### VT-AUDIT-074 — Cận CP-SAT và điểm báo cáo không cùng hàm mục tiêu

- Severity: P2
- Category: Độ tin cậy benchmark
- Status: OPEN
- Affected Modules: MOD-15, MOD-13, MOD-19
- Source Files: [GSO L54–67](../../06-modules/15-global-seat-optimization/algorithms.md#L54), [GSO L149–171](../../06-modules/15-global-seat-optimization/algorithms.md#L149), [đối chiếu L149](../../11-algorithms/global-optimization.md#L149).
- Evidence: F có thưởng giữ nhóm, công bằng và ít ghế lẻ. Mục tiêu tuyến tính chỉ trừ phạt tách, phạt orphan, thay mẫu số bằng G và không chứa đủ các hạng của F. L171 lấy UB của solver trừ F_alg.
- Current Behavior: Dù tính lại F chính xác sau giải, UB vẫn thuộc mục tiêu thay thế.
- Expected Behavior: Chỉ công bố gap trên cùng hàm, tập ứng viên, ràng buộc, đơn vị và hệ số scale.
- Root Cause: Đồng nhất mục tiêu thay thế với chỉ số báo cáo sau giải.
- Business Impact: Báo cáo nghiên cứu có thể xếp sai chất lượng phương pháp.
- Technical Impact: Gap có thể âm với nghiệm tối ưu, hoặc không xác định khi UB=0.
- Failure Scenario: Một nhóm hai người, đúng hai ghế liền đồng giá dương, ngân sách vừa đủ, sat=1. Nghiệm gán cả hai đạt F=1. Theo L154–162, UB tối ưu chưa scale là 0,30+0,25+0,10=0,65. Gap tính theo L171 là −53,85%.
- Recommended Solution: Tính cả UB và điểm phương án heuristic theo cùng mục tiêu tuyến tính trên cùng C_g. Báo F riêng, ghi rõ phạm vi giới hạn M. Nếu UB=0 dùng chênh lệch tuyệt đối.
- Alternative Solution: Với tập nhỏ, vét cạn trực tiếp F để đối chiếu và bỏ chỉ số gap của F trên tập lớn.
- Trade-offs: Phương án đầu ít chi phí nhưng chỉ chứng minh chất lượng theo hàm thay thế. Vét cạn cho kết quả chính xác trên miền nhỏ, chi phí tăng nhanh theo số nhóm.
- Estimated Effort: M, sửa biểu mẫu và thêm oracle nhỏ.
- Dependencies: Chốt định nghĩa ghế lẻ VT-AUDIT-073 và phiên bản mục tiêu.
- Acceptance Criteria: Ví dụ trên có gap 0 trong cùng hệ đo. Kiểm tra cả UB=0, timeout có cận, thiếu cận và nghiệm ngoài tập ứng viên. Không gắn nhãn tối ưu toàn cục cho nghiệm chỉ tối ưu trên C_g.
- Confidence Level: Cao, phản ví dụ tính trực tiếp từ hệ số mặc định.

**Before** `(UB − F_alg) / UB`. **After đề xuất** Với UB dương, dùng `(UB_linear − objective_linear(solution)) / UB_linear` và công bố F ở cột riêng. Khi không cùng miền hoặc thiếu cận, ghi N/A kèm lý do.
