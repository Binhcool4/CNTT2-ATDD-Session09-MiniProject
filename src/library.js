const { readData } = require('./store');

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

module.exports = {
  normalizeCode,
  countAvailable,
  formatBookLine,
  cmdBooks,
};
