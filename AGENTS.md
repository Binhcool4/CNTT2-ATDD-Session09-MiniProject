# Quy ước repo library

## Lệnh

- `npm test`: chạy bộ test hợp đồng (`test/contract.test.js`).
- `node scripts/try.js books`: chạy thử lệnh trên bản sao dữ liệu với hôm nay là `2026-12-18`, không làm đổi `data/`.
- `node scripts/try.js borrow S03 BD05 + books`: chạy nhiều lệnh nối tiếp trên cùng một bản sao dữ liệu.
- `node scripts/try.js find mang`: tìm sách theo từ khóa tên sách hoặc tác giả (không dấu).
- `node src/app.js <lệnh> [tham số]`: chạy trực tiếp CLI (chỉ dùng khi đã hiểu rõ tác động lên `data/`).

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI, hàm `run(params)` và khối `USAGE`.
- `src/store.js`: cung cấp `readData(name)` và `writeData(name, data)` đọc/ghi JSON theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()`.
- `data/`: dữ liệu thật (`books.json`, `readers.json`, `loans.json`).
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: script chạy thử an toàn trên bản sao dữ liệu.
- `test/contract.test.js`: bộ test hợp đồng 18 ca.

## Quy ước code

- Dùng Node.js thuần (CommonJS `require`/`module.exports`), không phụ thuộc thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu phải đi qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại phải lấy qua `today()` trong `src/dates.js` (hỗ trợ biến môi trường `TODAY`).
- Thành công: trả `code: 0` và `lines` (in qua `console.log`); lỗi người dùng: trả `code: 1` và `errors` (in một dòng qua `console.error`, không ghi `console.log`, không thay đổi dữ liệu).
- Câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát phải khớp từng chữ với `docs/contract.md`.
- Mã sách, mã bạn đọc, mã phiếu chuẩn hóa bỏ khoảng trắng hai đầu và không phân biệt hoa thường; hiển thị mã viết hoa theo dữ liệu, câu lỗi `Không có ...` in lại đúng chuỗi đã trim.

## Không được làm

- Không sửa tay các tệp trong `data/`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`).
- Không tự ý chạy `git add` hoặc `git commit`.
