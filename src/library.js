const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

function normalizeCode(s) {
  return String(s || '').trim().toUpperCase();
}

function countAvailable(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const avail = countAvailable(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${avail}/${book.copies}`;
}

function cmdBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map(b => formatBookLine(b, loans)) };
}

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const n = Number(String(loan.code || '').replace(/^PM/i, ''));
    if (n > max) max = n;
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

function cmdBorrow(args) {
  const rawBook = String(args[0] || '').trim();
  const rawReader = String(args[1] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) return { code: 1, errors: [`Không có sách ${rawBook}`] };

  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };

  const now = today();
  const activeLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some(l => l.due_date < now)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(now, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: now,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function cmdReturn(args) {
  const rawCode = String(args[0] || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(rawCode));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${rawCode}`] };

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const now = today();
  loan.return_date = now;
  writeData('loans', loans);

  const late = daysBetween(loan.due_date, now);
  const suffix = late > 0 ? ` (trễ ${late} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

function cmdOverdue() {
  const now = today();
  const loans = readData('loans')
    .filter(l => l.return_date === null && l.due_date < now)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!loans.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = loans.map(l => {
    const late = daysBetween(l.due_date, now);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${late} ngày`;
  });
  return { code: 0, lines };
}

function stripAccents(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function cmdFind(args) {
  const rawQuery = args.join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js find <từ khóa>'] };
  }

  const query = stripAccents(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    b => stripAccents(b.name).includes(query) || stripAccents(b.author).includes(query)
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }
  return { code: 0, lines: matched.map(b => formatBookLine(b, loans)) };
}

module.exports = {
  normalizeCode,
  countAvailable,
  formatBookLine,
  cmdBooks,
  nextLoanCode,
  cmdBorrow,
  cmdReturn,
  cmdOverdue,
  stripAccents,
  cmdFind,
};
