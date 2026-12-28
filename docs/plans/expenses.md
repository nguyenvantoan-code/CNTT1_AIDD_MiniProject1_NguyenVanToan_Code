# Plan: Sổ chi tiêu cá nhân (expenses)

**Spec:** `docs/specs/expenses.md`

### Task 1: Tạo các hàm dùng chung định dạng tiền, ngày, tháng và chuẩn hóa mã

**Files:**
- Create: `src/format.js`

**Interfaces:**
- Consumes: `isDate` từ `src/dates.js`.
- Produces: `formatMoney(amount)`, `formatNumber(amount)`, `isValidMonth(ym)`, `formatMonthYear(ym)`, `formatDayMonth(ymd)`, `daysInMonth(ym)`, `normalizeCode(raw)`, `findCategory(categories, rawCode)`.

**Các bước:**
1. Tạo `src/format.js` dùng CommonJS.
2. Cài đặt `formatNumber(n)` định dạng số nguyên với dấu chấm ngăn hàng nghìn (vd `1510000` → `1.510.000`) và `formatMoney(n)` trả về `${formatNumber(n)} đ`.
3. Cài đặt `isValidMonth(ym)` kiểm tra đúng dạng `YYYY-MM` và tháng từ `01` đến `12`, `formatMonthYear(ym)` (`2026-12` → `12/2026`), `formatDayMonth(ymd)` (`2026-12-18` → `18/12`), `daysInMonth(ym)` trả về số ngày của tháng đó (vd `2026-12` → `31`, hỗ trợ năm nhuận).
4. Cài đặt `normalizeCode(raw)` bỏ khoảng trắng hai đầu và chuyển chữ thường; `findCategory(categories, rawCode)` tìm danh mục theo mã không phân biệt hoa thường.
5. Dừng lại để người dùng đọc `git diff` và `git status --short` (không commit).

- Run: `node -e "const f = require('./src/format'); console.log(f.formatMoney(1510000), f.isValidMonth('2026-12'), f.isValidMonth('2026-13'), f.daysInMonth('2026-12'));"`
- Expected: `1.510.000 đ true false 31`

### Task 2: Cài đặt lệnh `list` và `total`

**Files:**
- Create: `src/commands/report.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatMoney`, `formatNumber`, `isValidMonth`, `formatMonthYear`, `formatDayMonth` (Task 1: `src/format.js`).
- Produces: `runList(params)`, `runTotal(params)` trong `src/commands/report.js`; điều phối `list` và `total` trong `run(params)` của `src/app.js`.

**Các bước:**
1. Tạo `src/commands/report.js`.
2. Cài đặt `runList(params)`: lấy tháng từ `params[0]` hoặc `today().slice(0, 7)`; kiểm tra `isValidMonth`, sai trả `{ code: 1, errors: ['Tháng không hợp lệ: ' + ym] }`; lọc khoản chi theo tháng, sắp xếp theo `date` rồi `code`; nếu rỗng trả `Tháng <mm/yyyy> chưa có khoản chi nào`; ngược lại in từng dòng `<mã> | <dd/mm> | <tên danh mục> | <số tiền> | <ghi chú hoặc ->` và dòng cuối `Tổng: <số tiền> (<n> khoản)`, `code: 0`.
3. Cài đặt `runTotal(params)`: kiểm tra tháng tương tự `runList`; duyệt `categories.json` theo đúng thứ tự, tính tổng đã chi và phần trăm làm tròn gần nhất (`Math.round`, 0.5 làm tròn lên), thêm ` vượt hạn mức` nếu đã chi > hạn mức; dòng cuối `Tổng: <số tiền>`, `code: 0`.
4. Sửa `src/app.js`: gọi `runList` khi `cmd === 'list'` và `runTotal` khi `cmd === 'total'`.
5. Dừng lại để người dùng đọc `git diff` và `git status --short` (không commit).

- Run: `node scripts/try.js list 2026-11`
- Expected: In ra 4 dòng (`GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa`, `GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh`, `GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt`, `Tổng: 195.000 đ (3 khoản)`) và `mã thoát 0` (tiêu chí 1).
- Run: `node scripts/try.js list 2027-01`
- Expected: `Tháng 01/2027 chưa có khoản chi nào` và `mã thoát 0` (tiêu chí 2).
- Run: `node scripts/try.js list 2026-13`
- Expected: `Tháng không hợp lệ: 2026-13` và `mã thoát 1` (tiêu chí 3).
- Run: `node scripts/try.js total 2026-12`
- Expected: In ra 6 dòng (`Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Học tập: 350.000 / 500.000 đ (70%)`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Khác: 90.000 / 200.000 đ (45%)`, `Tổng: 1.510.000 đ`) và `mã thoát 0` (tiêu chí 4).

### Task 3: Cài đặt lệnh `add`

**Files:**
- Create: `src/commands/add.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `isDate`, `formatDate` (`src/dates.js`), `formatMoney`, `findCategory` (Task 1: `src/format.js`).
- Produces: `runAdd(params)` trong `src/commands/add.js`; điều phối `add` trong `run(params)` của `src/app.js`.

**Các bước:**
1. Tạo `src/commands/add.js`, cài đặt `runAdd(params)` kiểm tra lỗi đúng thứ tự của `docs/contract.md`:
   - Thiếu ngày, số tiền hoặc mã danh mục → `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`, `code: 1`.
   - `!isDate(date)` → `Ngày không hợp lệ: <date>`, `code: 1`.
   - `date > today()` → `Không ghi khoản chi cho ngày sau hôm nay: <dd/mm/yyyy>`, `code: 1`.
   - Số tiền không chỉ gồm chữ số hoặc `<= 0` → `Số tiền không hợp lệ: <amount>`, `code: 1`.
   - `findCategory` không thấy → `Không có danh mục <mã đã trim>`, `code: 1`.
2. Sinh mã mới `GD` + số lớn nhất hiện có cộng 1 (đủ 3 chữ số), nối ghi chú từ `params.slice(3).join(' ')`, gọi `writeData('transactions', ...)`, trả `Đã thêm <mã>: <dd/mm/yyyy>, <tên danh mục>, <số tiền>`, `code: 0`.
3. Sửa `src/app.js`: điều phối `cmd === 'add'` sang `runAdd`.
4. Dừng lại để người dùng đọc `git diff` và `git status --short` (không commit).

- Run: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa`
- Expected: `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ` và `mã thoát 0` (tiêu chí 5).
- Run: `node scripts/try.js add 2026-12-19 35000 an-uong Cơm trưa`
- Expected: `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` và `mã thoát 1` (tiêu chí 6).
- Run: `node scripts/try.js add 2026-12-18 35k an-uong`
- Expected: `Số tiền không hợp lệ: 35k` và `mã thoát 1` (tiêu chí 7).
- Run: `node scripts/try.js add 2026-12-18 35000 an-vat`
- Expected: `Không có danh mục an-vat` và `mã thoát 1` (tiêu chí 8).

### Task 4: Cài đặt lệnh `delete`

**Files:**
- Create: `src/commands/delete.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today` (`src/dates.js`), `normalizeCode`, `formatMonthYear` (Task 1: `src/format.js`).
- Produces: `runDelete(params)` trong `src/commands/delete.js`; điều phối `delete` trong `run(params)` của `src/app.js`.

**Các bước:**
1. Tạo `src/commands/delete.js`, cài đặt `runDelete(params)` theo đúng thứ tự kiểm lỗi:
   - Thiếu mã (`params.length < 1`) → `Cách dùng: node src/app.js delete <mã khoản chi>`, `code: 1`.
   - Tìm theo `normalizeCode(params[0])` không thấy → `Không có khoản chi <mã đã trim>`, `code: 1`.
   - Khoản chi không thuộc tháng của `today()` → `Không xóa được <mã gốc>: khoản chi tháng <mm/yyyy> đã chốt`, `code: 1`.
2. Xóa khoản chi khỏi danh sách, gọi `writeData('transactions', ...)`, trả `Đã xóa <mã gốc>`, `code: 0`.
3. Sửa `src/app.js`: điều phối `cmd === 'delete'` sang `runDelete`.
4. Dừng lại để người dùng đọc `git diff` và `git status --short` (không commit).

- Run: `node scripts/try.js delete gd016`
- Expected: `Đã xóa GD016` và `mã thoát 0` (tiêu chí 9).
- Run: `node scripts/try.js delete GD002`
- Expected: `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` và `mã thoát 1` (tiêu chí 10).
- Run: `npm test`
- Expected: `tests 18`, `pass 18`, `fail 0`.

### Task 5: Cài đặt lệnh mới `remain` và cập nhật `USAGE`, `AGENTS.md`

**Files:**
- Create: `src/commands/remain.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatMoney`, `formatMonthYear`, `daysInMonth`, `findCategory` (Task 1: `src/format.js`).
- Produces: `runRemain(params)` trong `src/commands/remain.js`; điều phối `remain` và thêm dòng `remain` cuối `USAGE` trong `src/app.js`; thêm lệnh `node scripts/try.js remain` vào `AGENTS.md`.

**Các bước:**
1. Tạo `src/commands/remain.js`, cài đặt `runRemain(params)`:
   - Nếu `params.length > 1` → `Cách dùng: node src/app.js remain [mã danh mục]`, `code: 1`.
   - Lấy `cur = today()`, `ym = cur.slice(0, 7)`, `daysLeft = daysInMonth(ym) - Number(cur.slice(8, 10)) + 1`.
   - Nếu có `params[0]`, tìm bằng `findCategory`; không có trả `Không có danh mục <mã đã trim>`, `code: 1`.
   - Tính tổng đã chi trong tháng `ym` theo từng danh mục. Với mỗi danh mục: nếu `spent > limit` → `<tên>: vượt <formatMoney(spent - limit)>`; ngược lại `rem = limit - spent`, `perDay = Math.floor(rem / daysLeft / 1000) * 1000` → `<tên>: còn <formatMoney(rem)> (<formatMoney(perDay)>/ngày)`.
   - Dòng đầu: `Còn <daysLeft> ngày trong tháng <mm/yyyy>:`. Nếu xem tất cả (không truyền mã danh mục), thêm dòng cuối `Tổng: còn ...` hoặc `Tổng: vượt ...`.
2. Sửa `src/app.js`: thêm dòng `  node src/app.js remain [mã danh mục]                         số tiền còn được tiêu mỗi ngày trong tháng` vào cuối mảng `USAGE` (giữ nguyên `Cách dùng:` và 4 dòng hợp đồng), điều phối `cmd === 'remain'` sang `runRemain`.
3. Sửa `AGENTS.md`: thêm `- \`node scripts/try.js remain\`: ...` vào mục `## Lệnh` (giữ tổng số dòng có chữ <= 60).
4. Dừng lại để người dùng đọc `git diff` và `git status --short` (không commit).

- Run: `node scripts/try.js remain`
- Expected: In ra 7 dòng (`Còn 14 ngày trong tháng 12/2026:`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`, `Đi lại: vượt 10.000 đ`, `Học tập: còn 150.000 đ (10.000 đ/ngày)`, `Giải trí: vượt 30.000 đ`, `Khác: còn 110.000 đ (7.000 đ/ngày)`, `Tổng: còn 1.390.000 đ (99.000 đ/ngày)`) và `mã thoát 0` (tiêu chí 11).
- Run: `node scripts/try.js remain AN-UONG`
- Expected: In ra 2 dòng (`Còn 14 ngày trong tháng 12/2026:`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`) và `mã thoát 0` (tiêu chí 12).
- Run: `node scripts/try.js remain an-vat`
- Expected: `Không có danh mục an-vat` và `mã thoát 1` (tiêu chí 13).
- Run: `node scripts/try.js remain an-uong 2026-12`
- Expected: `Cách dùng: node src/app.js remain [mã danh mục]` và `mã thoát 1` (tiêu chí 14).
- Run: `npm test`
- Expected: `tests 18`, `pass 18`, `fail 0`.
