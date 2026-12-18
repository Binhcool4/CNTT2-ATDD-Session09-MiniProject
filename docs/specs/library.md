# Spec: Quản lý thư viện câu lạc bộ Đọc sách

Người duyệt: Sinh viên · Trạng thái: đã duyệt

## User story

Là chị Ngọc (phụ trách thư viện câu lạc bộ Đọc sách), mình muốn có chương trình dòng lệnh để xem danh sách sách, cho mượn, ghi nhận trả sách, xem phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả (không dấu, không phân biệt hoa thường), để không phải dò sổ tay từng dòng khi bạn đọc hỏi mượn hoặc tìm sách.

## Tiêu chí chấp nhận

1. `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` (đủ 8 dòng theo thứ tự `books.json`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`) → mã thoát 0.
2. `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. `node scripts/try.js borrow S99 BD01` → `Không có sách S99` → mã thoát 1.
5. `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
6. `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
9. `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
10. `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
11. `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
13. `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
14. `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
15. `node scripts/try.js find mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
16. `node scripts/try.js find hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
17. `node scripts/try.js find python` → `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
18. `node scripts/try.js find` → `Cách dùng: node src/app.js find <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Thêm đầu sách mới, sửa tên sách hoặc thêm bạn đọc qua dòng lệnh (chị Ngọc tự sửa tệp JSON).
- Phân trang, sắp xếp kết quả tìm kiếm hoặc sửa lỗi chính tả gần đúng.
- Thông báo lỗi khi chạy sai lệnh luôn giữ nguyên dữ liệu trong `data/` (không ghi đè).
