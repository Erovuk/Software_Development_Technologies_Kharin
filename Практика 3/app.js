const library = new Library({ books, users, loans });
const state = { query: "", genre: "", sortKey: null, sortDir: 1 };
const tbody = document.querySelector("#books tbody");
let timer = null;

function createRow(book) {
  const row = document.getElementById("book-row-template").content.cloneNode(true);
  const tr = row.querySelector("tr");
  tr.dataset.id = book.id;
  tr.dataset.available = book.available;
  ["title", "author", "year", "genre", "rating"].forEach(key => {
    row.querySelector(`.${key}`).textContent = book[key];
  });
  const button = row.querySelector(".take");
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  return row;
}

function renderCatalog(list) {
  tbody.replaceChildren(...list.map(createRow));
}

function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  const active = library.getActiveLoans(userId);
  list.replaceChildren();
  active.forEach(loan => {
    const book = books.find(item => item.id === loan.bookId);
    const item = document.createElement("li");
    item.dataset.bookId = book.id;
    item.textContent = `${book.title} — выдана ${loan.takenAt}`;
    list.append(item);
  });
  if (!active.length) list.textContent = "Нет выданных книг";
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks(library.currentUser.id);
}

const search = document.querySelector('#search-form [name="q"]');
search.addEventListener("input", event => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.query = event.target.value;
    refresh();
  }, 250);
});

search.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    search.value = "";
    state.query = "";
    refresh();
  }
});

document.querySelector('#search-form [name="genre"]').addEventListener("change", event => {
  state.genre = event.target.value;
  refresh();
});

document.getElementById("search-form").addEventListener("submit", event => event.preventDefault());

document.querySelector("h1").addEventListener("click", function showClick(event) {
  console.log(event.type, event.target.tagName, event.clientX, event.clientY);
  this.removeEventListener("click", showClick);
});

document.querySelector("#books thead").addEventListener("click", event => {
  const th = event.target.closest("th[data-sort]");
  if (!th) return;
  const key = th.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});

tbody.addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (!button || button.disabled) return;
  try {
    library.takeBook(Number(button.closest("tr").dataset.id));
    document.getElementById("message").textContent = "Книга выдана";
  } catch (error) {
    document.getElementById("message").textContent = error.message;
  }
  refresh();
});

refresh();
