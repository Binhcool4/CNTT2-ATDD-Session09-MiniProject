# Plan: Quản lý thư viện câu lạc bộ Đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Cài đặt lệnh `books` và hàm dùng chung

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Produces: `normalizeCode(s)`, `countAvailable(book, loans)`, `formatBookLine(book, loans)`, `cmdBooks()` trong `src/library.js`; điều phối lệnh `books` trong `src/app.js`.

**Các bước:**
1. Tạo `src/library.js` với `normalizeCode(s)` (trim + uppercase), `countAvailable(book, loans)` (`copies` trừ số phiếu `return_date === null`), `formatBookLine(book, loans)` và `cmdBooks()`.
2. Cập nhật `run(params)` trong `src/app.js` để gọi `cmdBooks()` khi `params[0] === 'books'`; các lệnh chưa làm hoặc lệnh lạ vẫn trả `USAGE` với mã thoát 1.
3. Dừng để người dùng đọc diff (không commit).

- Run: `node scripts/try.js books`
- Expected: In 8 dòng bắt đầu từ `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` đến `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`.
- Run: `npm test`
- Expected: 3/18 ca qua (`books` và 2 ca `Cách dùng`).

### Task 2: Cài đặt lệnh `borrow` và 6 bước kiểm lỗi

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode`, `countAvailable` từ Task 1; `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`.
- Produces: `nextLoanCode(loans)` và `cmdBorrow(args)` trong `src/library.js`; điều phối lệnh `borrow` trong `src/app.js`.

**Các bước:**
1. Thêm `nextLoanCode(loans)` lấy số lớn nhất từ mã `PMxxx` cộng 1, pad đủ 3 chữ số (`PM010`).
2. Thêm `cmdBorrow(args)` kiểm đúng thứ tự 6 lỗi theo `docs/contract.md`: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn (`due_date < today()`) → bạn đọc đang mượn 3 cuốn → sách hết bản.
3. Khi hợp lệ, thêm phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`), gọi `writeData('loans', loans)`, trả về `Đã tạo phiếu ...` với mã thoát 0.
4. Dừng để người dùng đọc diff (không commit).

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
- Run: `node scripts/try.js borrow s03 bd05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
- Run: `node scripts/try.js borrow S99 BD01`
- Expected: `Không có sách S99` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: `Không có bạn đọc BD09` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S05 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản` và `mã thoát 1`.
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.
- Run: `npm test`
- Expected: 12/18 ca qua.

### Task 3: Cài đặt lệnh `return`

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode` từ Task 1; `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Produces: `cmdReturn(args)` trong `src/library.js`; điều phối lệnh `return` trong `src/app.js`.

**Các bước:**
1. Thêm `cmdReturn(args)` kiểm lỗi theo thứ tự: thiếu mã phiếu → không có phiếu → phiếu đã trả (`return_date !== null`).
2. Khi hợp lệ, cập nhật `return_date = today()`, lưu `writeData('loans', loans)`, tính `late = daysBetween(loan.due_date, today())`; nếu `late > 0` thêm ` (trễ ${late} ngày)`.
3. Nối `return` vào `run(params)` trong `src/app.js`.
4. Dừng để người dùng đọc diff (không commit).

- Run: `node scripts/try.js return PM004`
- Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999` và `mã thoát 1`.
- Run: `npm test`
- Expected: 16/18 ca qua.

### Task 4: Cài đặt lệnh `overdue`

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Produces: `cmdOverdue()` trong `src/library.js`; điều phối lệnh `overdue` trong `src/app.js`.

**Các bước:**
1. Thêm `cmdOverdue()` lọc các phiếu có `return_date === null && loan.due_date < today()`, sắp xếp theo `due_date` tăng dần rồi theo `code` tăng dần.
2. Nếu rỗng trả `Không có phiếu quá hạn`, ngược lại trả từng dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`, mã thoát 0.
3. Nối `overdue` vào `run(params)` trong `src/app.js`.
4. Dừng để người dùng đọc diff (không commit).

- Run: `node scripts/try.js overdue`
- Expected: 2 dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`.
- Run: `npm test`
- Expected: 18/18 ca qua.

### Task 5: Cài đặt lệnh `find` và cập nhật `USAGE`, `AGENTS.md`

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `formatBookLine` từ Task 1; `readData` từ `src/store.js`.
- Produces: `stripAccents(s)` và `cmdFind(args)` trong `src/library.js`; cập nhật `USAGE` và điều phối `find` trong `src/app.js`; thêm lệnh `find` vào mục `## Lệnh` của `AGENTS.md`.

**Các bước:**
1. Thêm `stripAccents(s)` chuẩn hóa NFD, bỏ dấu thanh và đổi `đ`/`Đ` thành `d`, chuyển chữ thường.
2. Thêm `cmdFind(args)`: ghép `args` bằng dấu cách và trim; nếu rỗng trả lỗi `Cách dùng: node src/app.js find <từ khóa>` (mã thoát 1); lọc `books` theo tên hoặc tác giả chứa từ khóa đã chuẩn hóa; nếu có kết quả in bằng `formatBookLine`, nếu không có in `Không tìm thấy sách phù hợp với "<từ khóa>"` (mã thoát 0).
3. Cập nhật `USAGE` và `run(params)` trong `src/app.js`; thêm `node scripts/try.js find mang` vào `AGENTS.md`.
4. Dừng để người dùng đọc diff (không commit).

- Run: `node scripts/try.js find mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.
- Run: `node scripts/try.js find hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.
- Run: `node scripts/try.js find python`
- Expected: `Không tìm thấy sách phù hợp với "python"` và `mã thoát 0`.
- Run: `node scripts/try.js find`
- Expected: `Cách dùng: node src/app.js find <từ khóa>` và `mã thoát 1`.
- Run: `npm test`
- Expected: 18/18 ca qua.
