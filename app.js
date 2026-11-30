const library = new Library({ books, users, loans });
library.currentUser = users[0];

const state = { query: "", genre: "", sortKey: null, sortDir: 1 };

const catalogBody = document.querySelector("#books tbody");

let searchTimer = null;

function showMessage(text, target = "event-output") {
  document.getElementById(target).textContent = text;
}

function refresh() {
  renderCatalog(library.find(state));
  renderAuth();
  renderMyBooks(library.currentUser?.id);
}

function renderAuth() {
  const auth = document.getElementById("auth");
  const login = document.getElementById("login");
  
  if (library.currentUser) {
    auth.textContent = `${library.currentUser.name}. `;
    const logoutButton = document.createElement("button");
    logoutButton.id = "logout-btn";
    logoutButton.type = "button";
    logoutButton.textContent = "Выйти";
    auth.append(logoutButton);
    login.classList.add("hidden");
  
  } else {
    auth.textContent = "Гость. ";
    auth.insertAdjacentHTML("beforeend", '<a href="#login">Войти</a>');
    login.classList.add("hidden");
  }
}

function renderMyBooks(userId) {
  
  const list = document.getElementById("my-list");
  
  const history = document.getElementById("history");
  
  if (!list) return;
  list.replaceChildren();
  history?.replaceChildren();
  
  if (!userId) return;
  const activeLoans = library.getActiveLoans(userId);
  
  if (!activeLoans.length) {
    const item = document.createElement("li");
    item.textContent = "Активных выдач нет";
    list.append(item);
  }
  
  for (const loan of activeLoans) {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) continue;
    const item = document.createElement("li"); item.dataset.bookId = book.id;
    item.append(`${book.title} `);
    const due = document.createElement("span"); due.className = "due"; due.textContent = `выдана ${loan.takenAt}`; item.append(due, " ");
    const button = document.createElement("button"); button.type = "button"; button.dataset.returnLoan = loan.id; button.textContent = "Вернуть"; item.append(button);
    list.append(item);
  }
  
  if (history) {
    library.getHistory(userId).forEach(loan => {
      const book = library.books.find(item => item.id === loan.bookId);
      const item = document.createElement("li");
      item.textContent = `${book?.title ?? "Книга"}: ${loan.takenAt}; ${loan.returnedAt ? `возврат ${loan.returnedAt}` : "на руках"}`;
      
      if (loan.returnedAt) {
        const rating = document.createElement("select"); rating.dataset.rateLoan = loan.id; rating.add(new Option("Оценка", ""));
        for (let i = 1; i <= 5; i++) rating.add(new Option(`${i}/5`, String(i)));
        rating.value = loan.rating ? String(loan.rating) : ""; item.append(" ", rating);
      }
      history.append(item);
    });
  }
}

function act(action) {
  try { action(); showMessage("Готово."); }
  catch (error) { showMessage(error.message); }
  refresh();
}

function take(bookId) {
  try { library.takeBook(bookId); }
  catch (error) { alert(error.message); }
  refresh();
}

// Практическая 3.2
const searchInput = document.querySelector('#search-form [name="q"]');

searchInput.addEventListener("input", event => {
  
  clearTimeout(searchTimer);
  
  searchTimer = setTimeout(() => { state.query = event.target.value; refresh(); }, 250);
});

searchInput.addEventListener("keydown", event => {
  
  if (event.key === "Escape") { searchInput.value = ""; state.query = ""; refresh(); }
});

document.querySelector('#search-form [name="genre"]').addEventListener("change", event => {
  
  state.genre = event.target.value; refresh();

});

document.querySelector("h1").addEventListener("click", function showHeadingClick(event) {
  
  showMessage(`${event.type}: ${event.target.tagName}; координаты ${event.clientX}, ${event.clientY}`);
 
  this.removeEventListener("click", showHeadingClick);

});

document.getElementById("search-form").addEventListener("submit", event => event.preventDefault());

// Практические 3–4
document.querySelector("#books thead").addEventListener("click", event => {
  
  const heading = event.target.closest("th[data-sort]");
  
  if (!heading) return;
  
  const key = heading.dataset.sort;
 
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});

// Практическая 4
document.getElementById("catalog").addEventListener("click", event => {
  
  showMessage(`capture #catalog: ${event.type}, target=${event.target.tagName}`, "event-output");
}, true);

document.body.addEventListener("click", event => {

  console.log("body bubble", event.type, event.target.tagName, event.currentTarget.tagName);
}, false);
document.getElementById("books").addEventListener("click", event => {

  console.log("table bubble", event.type, event.target.tagName, event.currentTarget.tagName);
}, false);
catalogBody.addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (!button) return;
  const row = getRowFromButton(button);
  if (!button.disabled) take(Number(row.dataset.id));
  event.stopPropagation();
});

document.getElementById("auth").addEventListener("click", event => {

  if (event.target.matches("a[href='#login']")) { event.preventDefault(); document.getElementById("login").classList.remove("hidden"); }

  if (event.target.matches("#logout-btn")) { library.logout(); refresh(); showMessage("Вы вышли."); }
});
document.getElementById("login-form").addEventListener("submit", event => {
  event.preventDefault(); 
  const data = Object.fromEntries(new FormData(event.currentTarget));
  try { library.login(data.login, data.password); document.getElementById("login-error").textContent = ""; event.currentTarget.reset(); refresh(); showMessage("Вход выполнен."); }

  catch (error) { document.getElementById("login-error").textContent = error.message; }
});

document.getElementById("add-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;

  const data = Object.fromEntries(new FormData(form));

  data.available = form.elements.available.checked;
  try { library.addBook(data); document.getElementById("add-error").textContent = ""; form.reset(); refresh(); showMessage("Книга добавлена."); }

  catch (error) { document.getElementById("add-error").textContent = error.message; }
});

document.getElementById("my-list").addEventListener("click", event => {

  const button = event.target.closest("button[data-return-loan]");
  if (button) act(() => library.returnBook(button.dataset.returnLoan));
});
document.getElementById("history")?.addEventListener("change", event => {

  const select = event.target.closest("select[data-rate-loan]");
  if (select?.value) act(() => library.rateLoan(select.dataset.rateLoan, select.value));

});

refresh();
