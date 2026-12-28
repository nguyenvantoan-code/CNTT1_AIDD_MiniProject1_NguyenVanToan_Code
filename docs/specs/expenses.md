# Spec: Sổ chi tiêu cá nhân (expenses)

Người duyệt: Nguyễn Văn Toàn · Trạng thái: đã duyệt 

## User story

Là Minh (sinh viên ở ký túc xá), mình muốn có một ứng dụng dòng lệnh ghi nhận các khoản chi, xem danh sách theo tháng, so sánh với hạn mức từng danh mục và xem số tiền còn được tiêu mỗi ngày từ hôm nay đến hết tháng, để kiểm soát chi tiêu kịp thời và không bị vượt hạn mức cuối tháng.

## Tiêu chí chấp nhận

1. Xem danh sách khoản chi theo tháng (list): chạy `node scripts/try.js list 2026-11` → in ra `GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa` / `GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh` / `GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt` / `Tổng: 195.000 đ (3 khoản)` → `mã thoát 0`.
2. Xem danh sách tháng chưa có khoản chi (list): chạy `node scripts/try.js list 2027-01` → in ra `Tháng 01/2027 chưa có khoản chi nào` → `mã thoát 0`.
3. Lỗi tháng sai định dạng (list): chạy `node scripts/try.js list 2026-13` → in ra `Tháng không hợp lệ: 2026-13` → `mã thoát 1` (dữ liệu không đổi).
4. Xem tổng theo danh mục so với hạn mức (total): chạy `node scripts/try.js total 2026-12` → in ra `Ăn uống: 330.000 / 1.500.000 đ (22%)` / `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức` / `Học tập: 350.000 / 500.000 đ (70%)` / `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức` / `Khác: 90.000 / 200.000 đ (45%)` / `Tổng: 1.510.000 đ` → `mã thoát 0`.
5. Thêm khoản chi hợp lệ (add): chạy `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa` → in ra `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ` → `mã thoát 0`.
6. Lỗi thêm khoản chi cho ngày sau hôm nay (add): chạy `node scripts/try.js add 2026-12-19 35000 an-uong Cơm trưa` → in ra `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` → `mã thoát 1` (dữ liệu không đổi).
7. Lỗi số tiền không hợp lệ (add): chạy `node scripts/try.js add 2026-12-18 35k an-uong` → in ra `Số tiền không hợp lệ: 35k` → `mã thoát 1` (dữ liệu không đổi).
8. Lỗi danh mục không tồn tại (add): chạy `node scripts/try.js add 2026-12-18 35000 an-vat` → in ra `Không có danh mục an-vat` → `mã thoát 1` (dữ liệu không đổi).
9. Xóa khoản chi tháng hiện tại không phân biệt hoa thường (delete): chạy `node scripts/try.js delete gd016` → in ra `Đã xóa GD016` → `mã thoát 0`.
10. Lỗi xóa khoản chi của tháng trước đã chốt (delete): chạy `node scripts/try.js delete GD002` → in ra `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` → `mã thoát 1` (dữ liệu không đổi).
11. Xem số tiền còn lại và mức mỗi ngày cho tất cả danh mục (remain): tính số ngày còn lại từ hôm nay tới cuối tháng (cuối_tháng - hôm_nay + 1), làm tròn xuống bội số 1.000 đ cho mức mỗi ngày, danh mục đã vượt ghi thẳng số tiền vượt; chạy `node scripts/try.js remain` → in ra `Còn 14 ngày trong tháng 12/2026:` / `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)` / `Đi lại: vượt 10.000 đ` / `Học tập: còn 150.000 đ (10.000 đ/ngày)` / `Giải trí: vượt 30.000 đ` / `Khác: còn 110.000 đ (7.000 đ/ngày)` / `Tổng: còn 1.390.000 đ (99.000 đ/ngày)` → `mã thoát 0`.
12. Xem số tiền còn lại cho riêng một danh mục không phân biệt hoa thường (remain): chạy `node scripts/try.js remain AN-UONG` → in ra `Còn 14 ngày trong tháng 12/2026:` / `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)` → `mã thoát 0`.
13. Lỗi xem danh mục không tồn tại (remain): chạy `node scripts/try.js remain an-vat` → in ra `Không có danh mục an-vat` → `mã thoát 1`.
14. Lỗi truyền thừa tham số (remain): chạy `node scripts/try.js remain an-uong 2026-12` → in ra `Cách dùng: node src/app.js remain [mã danh mục]` → `mã thoát 1`.

## Ngoài phạm vi

- Không vẽ biểu đồ thống kê và không xuất dữ liệu ra Excel/CSV.
- Lệnh `remain` chỉ tính cho tháng hiện tại của `today()`, không hỗ trợ xem mức chi mỗi ngày cho tháng quá khứ hoặc tháng tương lai.
- Không sửa đổi hợp đồng 4 lệnh chuẩn trong `docs/contract.md`, và giữ nguyên phần đầu khối `Cách dùng:` (`Cách dùng:` cùng 4 dòng lệnh hợp đồng, chỉ thêm dòng cho `remain`).
