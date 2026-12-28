# Quy ước dự án: expenses

## Lệnh

- `npm test`: chạy bộ test hợp đồng trong `test/contract.test.js`.
- `node scripts/try.js list`: chạy thử lệnh `list` trên bản sao dữ liệu với `TODAY=2026-12-18`.
- `node scripts/try.js total 2026-12`: chạy thử lệnh `total` cho tháng `2026-12` trên bản sao dữ liệu.
- `node scripts/try.js remain`: chạy thử lệnh `remain` xem số tiền còn được tiêu mỗi ngày trong tháng hiện tại.

## Cấu trúc thư mục

- `src/app.js`: điểm vào chính, xuất `run` và `USAGE` theo hợp đồng.
- `src/store.js`: cung cấp `readData` và `writeData` đọc ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/categories.json` và `data/transactions.json`: dữ liệu mẫu thật của sổ chi tiêu.
- `docs/contract.md`: hợp đồng 4 lệnh chuẩn (`add`, `list`, `total`, `delete`), câu lỗi và mã thoát.
- `scripts/try.js`: chạy thử app trên bản sao tạm của `data/` để không làm đổi dữ liệu thật.
- `test/contract.test.js`: bộ 18 test hợp đồng gốc.
- `package.json`: cấu hình Node thuần và script `npm test`.

## Quy ước code

- Dùng Node thuần (CommonJS, `require` / `module.exports`), không dùng thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu bắt buộc gọi `readData` và `writeData` từ `src/store.js`.
- Mọi thao tác lấy ngày hôm nay bắt buộc gọi `today()` từ `src/dates.js` (không tự gọi `new Date()` trực tiếp).
- Thành công: trả `code: 0`, in qua `lines` (`console.log`). Lỗi người dùng: trả `code: 1`, in đúng 1 dòng qua `errors` (`console.error`), không sửa dữ liệu.
- Câu chữ, định dạng tiền (`1.510.000 đ`), thứ tự kiểm lỗi và xử lý mã không phân biệt hoa thường phải đúng `docs/contract.md`.

## Không được làm

- Không sửa tay các tệp trong `data/` (`data/categories.json`, `data/transactions.json`).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` và `package.json`.
- Không chạy `npm install` hoặc thêm gói npm ngoài.
- Không tự chạy `git commit` hoặc `git add`; chỉ dừng lại báo kết quả để người dùng kiểm tra `git diff`.
