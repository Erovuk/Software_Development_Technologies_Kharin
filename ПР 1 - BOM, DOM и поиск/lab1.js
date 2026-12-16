// 1.1
{
  console.log(location.href)
  console.log(location.pathname.split("/").pop())
  console.log(navigator.language)
  console.log(window.innerWidth, window.innerHeight)
  console.log(navigator.onLine)

  const name = prompt("Как вас зовут?")
  console.log(name === null ? "Аноним" : name)

  setTimeout(() => location.hash = "my", 3000)
  setTimeout(() => location.hash = "catalog", 6000)

  let seconds = 0
  const timer = setInterval(() => {
    seconds++
    console.log("Вы на странице " + seconds + " с")
    if (seconds === 10) clearInterval(timer)
  }, 1000)
}

// 1.2
{
  for (const selector of ["nav", "#my-list", "#my", "main"]) {
    const element = document.querySelector(selector)
    console.log(selector, element.childNodes.length, element.children.length)
  }

  // childNodes считает и текстовые узлы с пробелами и переносами строк, а children — только элементы.
  const list = document.getElementById("my-list")
  console.log(list.firstChild.nodeType, list.lastChild.nodeType)

  function countNodes(node, counts = { 1: 0, 3: 0 }) {
    const type = node.nodeType
    counts[type] = (counts[type] || 0) + 1
    for (const child of node.childNodes) countNodes(child, counts)
    return counts
  }

  console.log(countNodes(list))
}

// 1.3
{
  const table = document.getElementById("books")
  const body = table.tBodies[0]
  const headers = table.tHead.rows[0].cells
  console.log(Array.from(headers, cell => cell.textContent))
  console.log(body.rows[2].cells[1].textContent)

  for (const row of body.rows) {
    console.log(row.cells[0].textContent + " — " + row.cells[2].textContent)
  }

  console.log(body.lastElementChild.cells[0].textContent)

  let row = body.firstElementChild
  while (row) {
    console.log(row.dataset.id)
    row = row.nextElementSibling
  }

  let oldest = body.rows[0]
  for (const book of body.rows) {
    if (Number(book.cells[2].textContent) < Number(oldest.cells[2].textContent)) {
      oldest = book
    }
  }
  console.log(oldest.cells[0].textContent + " (" + oldest.cells[2].textContent + ")")
}

// 1.4
{
  const titles = document.querySelectorAll(".book .title")
  console.log(Array.from(titles, cell => cell.textContent))
  console.log(document.querySelectorAll('.book[data-available="true"]').length)

  const taken = document.querySelectorAll('.book[data-available="false"] .title')
  console.log(Array.from(taken, cell => cell.textContent))
  console.log(document.querySelectorAll('.book[data-genre="Фантастика"]'))

  const rows = Array.from(document.querySelectorAll("tr.book"))
  console.log(rows.filter(row => row.querySelector(".author").textContent.includes("Булгаков")))
  console.log(document.querySelector("#books tbody tr:last-child"))
  console.log(document.querySelectorAll("#books tbody tr:nth-child(even)"))
  console.log(document.querySelectorAll("th[data-sort]"))
  console.log(document.querySelectorAll('a[href^="#"]'))
  console.log(document.querySelectorAll("#add-form [required]"))

  function titlesByGenre(genre) {
    const books = rows.filter(row => row.dataset.genre === genre)
    return books.map(row => row.querySelector(".title").textContent)
  }

  console.log(titlesByGenre("Роман"))
  console.log(titlesByGenre("Фантастика"))
  console.log(titlesByGenre("Повесть"))
}

// 1.5.1
{
  const rows = document.getElementsByClassName("book")
  while (rows.length) rows[0].remove()
  console.log(document.getElementsByClassName("book").length)
}

// 1.5.2
{
  document.querySelector("#books tbody").replaceChildren()
  console.log(document.getElementsByClassName("book").length)
}
