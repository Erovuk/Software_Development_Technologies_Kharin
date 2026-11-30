// Практическая 1.6
function getBookRows() {
  return [...document.querySelectorAll("#books tbody tr.book")];
}

function getRowByBookId(id) {
  return getBookRows().find(row => row.dataset.id === String(id)) ?? null;
}

function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent.trim());
}

function findByAuthor(text) {
  const needle = String(text).toLocaleLowerCase("ru");
  const cell = getBookRows().map(row => row.querySelector(".author"))
    .find(author => author.textContent.toLocaleLowerCase("ru").includes(needle));
  return cell?.closest("tr.book") ?? null;
}

function getRowFromButton(button) {
  return button.closest("tr.book");
}

function readBooks() {
  return getBookRows().map(row => {
    const book = { ...row.dataset };
    if (book.available === "true") book.available = true;
    if (book.available === "false") book.available = false;
    return book;
  });
}

function getMyBookIds() {
  return [...document.querySelectorAll("#my-list [data-book-id]")]
    .map(item => Number(item.dataset.bookId));
}
