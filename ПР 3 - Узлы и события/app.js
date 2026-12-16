// 3.1
function task3_1() {
  const body = document.querySelector("#books tbody")
  body.prepend(body.lastElementChild)

  const rows = Array.from(body.rows)
  rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru"))
  for (const row of rows) body.append(row)

  const template = document.createElement("template")
  template.innerHTML = '<li><span class="title"></span> <span class="due"></span></li>'
  const list = document.getElementById("my-list")

  function addItem(id, title, date) {
    const item = template.content.cloneNode(true)
    item.querySelector("li").dataset.bookId = id
    item.querySelector(".title").textContent = title
    item.querySelector(".due").textContent = "вернуть до " + date
    list.append(item)
  }

  addItem(1, "Война и мир", "12.12")
  addItem(5, "Собачье сердце", "15.12")
}

// 3.2
function task3_2() {
  const auth = document.getElementById("auth")
  auth.innerHTML = '<button id="login-btn" type="button">Войти</button>'
  document.getElementById("login-form").addEventListener("submit", event => event.preventDefault())

  const button = document.getElementById("login-btn")
  const login = document.getElementById("login")

  button.addEventListener("click", () => {
    const hidden = login.classList.toggle("hidden")
    button.textContent = hidden ? "Войти" : "Закрыть"
  })

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      login.classList.add("hidden")
      button.textContent = "Войти"
    }
  })

  const title = document.querySelector("h1")

  function first() {
    console.log("Первый обработчик")
  }

  function second() {
    console.log("Второй обработчик")
  }

  title.addEventListener("click", first)
  title.addEventListener("click", second)
  title.removeEventListener("click", second)

  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY)
  })
}

// 3.3
const library = new Library({ books, users, loans })
library.currentUser = users[0]

console.log(library.find().length)
console.log(library.find({ query: "БУЛ" }).map(book => book.title))
console.log(library.find({ genre: "Повесть" }).length)
console.log(library.find({ query: "гипер", genre: "Роман" }).length)
console.log(library.find({ sortKey: "title" }).map(book => book.title))
console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title)
console.log(library.books[0].title)

// 3.4
const state = { query: "", genre: "", sortKey: "", sortDir: 1 }
const search = document.getElementById("search-form")

function refresh() {
  renderCatalog(library.find(state))
  renderMyBooks()
}

search.addEventListener("submit", event => event.preventDefault())

search.elements.q.addEventListener("input", () => {
  state.query = search.elements.q.value
  refresh()
})

search.elements.genre.addEventListener("change", () => {
  state.genre = search.elements.genre.value
  refresh()
})

function sortBooks(key) {
  if (state.sortKey === key) state.sortDir *= -1
  else state.sortDir = 1
  state.sortKey = key
  refresh()
}

for (const header of document.querySelectorAll("th[data-sort]")) {
  header.addEventListener("click", () => sortBooks(header.dataset.sort))
}

function createRow(book) {
  const row = document.createElement("tr")
  row.className = "book"
  row.dataset.id = book.id
  row.dataset.genre = book.genre
  row.dataset.available = book.available
  if (!book.available) row.classList.add("unavailable")

  for (const key of ["title", "author", "year", "genre"]) {
    const cell = row.insertCell()
    cell.className = key
    cell.textContent = book[key]
  }

  const rating = row.insertCell()
  rating.className = "rating star"
  rating.dataset.value = book.rating
  const n = Math.round(book.rating)
  rating.textContent = "★".repeat(n) + "☆".repeat(5 - n)
  rating.title = book.rating
  if (book.rating >= 4.7) rating.classList.add("top")

  const button = document.createElement("button")
  button.type = "button"
  button.className = "take"
  button.disabled = !book.available
  button.textContent = book.available ? "Взять" : "Выдана"
  button.addEventListener("click", () => take(book.id))
  row.insertCell().append(button)
  return row
}

function renderCatalog(list) {
  const body = document.querySelector("#books tbody")
  body.replaceChildren()
  for (const book of list) body.append(createRow(book))
  document.getElementById("empty").hidden = list.length > 0
}

// 3.5
function take(bookId) {
  try {
    library.takeBook(bookId)
    refresh()
  } catch (error) {
    alert(error.message)
  }
}

function renderMyBooks() {
  const list = document.getElementById("my-list")
  list.replaceChildren()
  if (!library.currentUser) return

  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find(book => book.id === loan.bookId)
    const li = document.createElement("li")
    li.dataset.bookId = book.id
    li.textContent = book.title + " — взята " + loan.takenAt
    list.append(li)
  }
}

refresh()
