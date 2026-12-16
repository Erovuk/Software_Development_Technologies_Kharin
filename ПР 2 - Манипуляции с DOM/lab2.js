// 2.1
{
  document.querySelector("h1").textContent = "Библиотека колледжа"
  document.getElementById("year").textContent = new Date().getFullYear()

  const auth = document.getElementById("auth")
  const link = ' <a href="#">Выйти</a>'
  auth.textContent = "Здравствуйте, Анна!"
  auth.insertAdjacentHTML("beforeend", link)
  console.log(auth.textContent)

  const name = "<b>Анна</b>"
  auth.textContent = "Здравствуйте, " + name + "!"
  auth.insertAdjacentHTML("beforeend", link)
  console.log(auth.textContent)

  auth.innerHTML = "Здравствуйте, " + name + "!"
  auth.insertAdjacentHTML("beforeend", link)
  console.log(auth.textContent)
  // textContent показывает теги <b> как текст, а innerHTML выделяет имя жирным.
}

// 2.2
{
  for (const header of document.querySelectorAll("th[data-sort]")) {
    console.log(header.dataset.sort)
  }

  for (const button of document.querySelectorAll(".take")) {
    button.setAttribute("title", button.disabled ? "Книга выдана" : "Взять книгу")
  }

  const row = document.querySelector('tr[data-id="6"]')
  const button = row.querySelector(".take")
  row.dataset.available = "true"
  button.disabled = false
  button.textContent = "Взять"
  button.title = "Взять книгу"

  function readData(row) {
    const data = { ...row.dataset }
    for (const key in data) {
      const value = data[key]
      if (value === "true") data[key] = true
      else if (value === "false") data[key] = false
      else if (value.trim() && !isNaN(value)) data[key] = Number(value)
    }
    return data
  }

  console.log({ ...row.dataset })
  console.log(readData(row))
}

// 2.3
{
  const rows = document.querySelectorAll(".book")
  for (const row of rows) {
    const rating = Number(row.querySelector(".rating").textContent)
    if (rating >= 4.5) row.classList.add("highlight")
  }

  const login = document.getElementById("login")
  login.classList.remove("hidden")
  login.classList.add("hidden")

  console.log(rows[0].classList.contains("highlight"), rows[0].className)

  const taken = document.querySelectorAll('.book[data-available="false"]')
  for (const row of taken) row.style.opacity = "0.5"
  for (const row of taken) row.style.removeProperty("opacity")

  rows.forEach((row, i) => {
    if (i % 2 === 0) row.classList.add("odd")
  })

  const style = document.createElement("style")
  style.textContent = ".odd { background: #f4f4f4 } .odd.highlight { background: #fff3b0 }"
  document.head.append(style)
}

// 2.4.1
{
  const list = document.getElementById("my-list")

  function item(title) {
    const li = document.createElement("li")
    li.textContent = title
    return li
  }

  list.append(item("Гиперион"))
  list.prepend(item("Война и мир"))
  list.firstElementChild.after(item("Собачье сердце"))
  list.lastElementChild.remove()
  list.children[1].replaceWith(item("Солярис"))

  const body = document.querySelector("#books tbody")
  const copy = body.rows[0].cloneNode(true)
  copy.dataset.id = 7
  copy.querySelector(".title").textContent = "Копия"
  body.append(copy)
}

// 2.4.2
{
  const list = document.getElementById("my-list")
  list.insertAdjacentHTML("beforeend", "<li>Гиперион</li>")
  list.insertAdjacentHTML("afterbegin", "<li>Война и мир</li>")
  list.insertAdjacentHTML("beforebegin", "<li>Собачье сердце</li>")
  list.firstElementChild.after(list.previousElementSibling)
  list.lastElementChild.remove()
  list.insertAdjacentHTML("afterend", "<li>Солярис</li>")
  list.children[1].replaceWith(list.nextElementSibling)

  const body = document.querySelector("#books tbody")
  const copy = body.rows[0].cloneNode(true)
  copy.dataset.id = 7
  copy.querySelector(".title").textContent = "Копия"
  body.insertAdjacentHTML("beforeend", copy.outerHTML)
}

// 2.5
{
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
    row.insertCell().append(button)
    return row
  }

  function renderCatalog(list) {
    const body = document.querySelector("#books tbody")
    body.replaceChildren()
    for (const book of list) body.append(createRow(book))
  }

  renderCatalog(books)
  renderCatalog(books.filter(book => book.available))
  renderCatalog(books.filter(book => book.genre === "Роман"))
  renderCatalog([...books].sort((a, b) => b.year - a.year))
  renderCatalog([])
  renderCatalog([...books, { ...books[0], id: 7, title: "<i>Тест</i>" }])
}

// 2.6
{
  function renderMyBooks(userId) {
    const list = document.getElementById("my-list")
    let history = document.getElementById("history")
    if (!history) {
      const heading = document.createElement("h3")
      heading.textContent = "История"
      history = document.createElement("ul")
      history.id = "history"
      list.after(heading, history)
    }

    list.replaceChildren()
    history.replaceChildren()
    for (const loan of loans) {
      if (loan.userId !== userId) continue
      const book = books.find(book => book.id === loan.bookId)
      const li = document.createElement("li")
      li.dataset.bookId = book.id
      if (loan.returnedAt === null) {
        li.textContent = book.title + " — взята " + loan.takenAt
        list.append(li)
      } else {
        const stars = "★".repeat(loan.rating) + "☆".repeat(5 - loan.rating)
        li.textContent = book.title + " — " + stars
        history.append(li)
      }
    }
  }

  renderMyBooks(99)
  renderMyBooks(2)
  renderMyBooks(1)
}
