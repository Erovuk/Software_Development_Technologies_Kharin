// Практическая 2
(() => {
  const heading = document.querySelector("h1");
  heading.textContent = "Городская библиотека — каталог книг";

  const auth = document.getElementById("auth");
  auth.textContent = "Гость. ";
  auth.insertAdjacentHTML("beforeend", '<a href="#login">Войти</a>');

  document.querySelectorAll("#books th[data-sort]").forEach(th => {
    th.dataset.sort = th.getAttribute("data-sort");
  });

  document.querySelectorAll("#books tbody tr.book").forEach(row => {
    
    const take = row.querySelector(".take");
   
    take.dataset.title = row.querySelector(".title").textContent.trim();
    
    const available = row.dataset.available === "true";
  
  take.disabled = !available;
    row.classList.toggle("unavailable", !available);
    if (row.dataset.id === "6") {
      row.dataset.available = "false";
      take.disabled = true;
    }
    const rating = Number(row.querySelector(".rating").textContent);
    row.querySelector(".rating").classList.toggle("highlight", rating > 4.5);
  });

  const loginSection = document.getElementById("login");
  loginSection.classList.add("hidden");
  loginSection.classList.remove("hidden");
  loginSection.classList.toggle("hidden", true);
  loginSection.className = "hidden";
  loginSection.style.opacity = "0.5";
  loginSection.style.removeProperty("opacity");

  const oddStyle = document.createElement("style");
  oddStyle.textContent = "#books tbody tr.odd { background: #f4f4f4; }";
  document.head.append(oddStyle);
  document.querySelectorAll("#books tbody tr").forEach((tr, index) => tr.classList.toggle("odd", index % 2 === 0));

  // A-пункт 2.4
  window.demoListOperations = () => {
    const list = document.getElementById("my-list");
  
    const first = list.firstElementChild;
    const appended = document.createElement("li"); appended.textContent = "Тест append"; list.append(appended);
    const prepended = document.createElement("li"); prepended.textContent = "Тест prepend"; list.prepend(prepended);
   
    const after = document.createElement("li"); after.textContent = "Тест after"; first?.after(after);
   
    after.before("Текстовый узел для проверки childNodes");
    const replacement = document.createElement("li"); replacement.textContent = "Тест replaceWith";
    appended.replaceWith(replacement);
    const copy = first?.cloneNode(true);
    if (copy) { copy.dataset.bookId = "7"; list.append(copy); }
    prepended.remove();
    return list;
  };

  window.demoInsertAdjacentHTML = () => {
    const list = document.getElementById("my-list");
    list.insertAdjacentHTML("beforebegin", "<!-- beforebegin -->");
    list.insertAdjacentHTML("afterbegin", "<li>afterbegin</li>");
    list.insertAdjacentHTML("beforeend", "<li>beforeend</li>");
    list.insertAdjacentHTML("afterend", "<!-- afterend -->");
  };

  window.createRow = book => {
    const fragment = document.getElementById("book-row-template").content.cloneNode(true);
   
    const row = fragment.querySelector("tr");
    row.dataset.id = book.id;
    row.dataset.genre = book.genre;
    row.dataset.available = String(book.available);
    row.dataset.value = String(book.rating ?? "");
    for (const key of ["title", "author", "year", "genre", "rating"]) row.querySelector(`.${key}`).textContent = String(book[key] ?? "");
    const button = row.querySelector(".take");
    button.dataset.title = book.title;
    button.disabled = !book.available;
    button.textContent = book.available ? "Взять" : "Выдана";
    return fragment;
  };

  window.renderCatalog = list => {
    const tbody = document.querySelector("#books tbody");
    if (list.length) {
      tbody.replaceChildren(...list.map(createRow));
    } else {
      
      const row = document.createElement("tr");
     
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.innerHTML = "<i>Книги не найдены</i>";
      row.append(cell);
      tbody.replaceChildren(row);
    }
    tbody.querySelectorAll("tr").forEach((tr, index) => tr.classList.toggle("odd", index % 2 === 0));
    return tbody;
  };

  window.renderTopBooks = () => {
    
    const top = books.filter(book => book.rating >= 4.7)
      .sort((a, b) => b.rating - a.rating);
    return renderCatalog(top);
  };

  window.renderMyBooks = userId => {
    const list = document.getElementById("my-list");
    const userLoans = loans.filter(loan => loan.userId === Number(userId));
    list.replaceChildren();
    for (const loan of userLoans) {
      const book = books.find(item => item.id === loan.bookId);
      const item = document.createElement("li");
      item.dataset.bookId = book.id;
      item.textContent = `${book.title} — ${loan.returnedAt ? "возвращена" : "на руках"}`;
      list.append(item);
    }
    if (!userLoans.length) list.textContent = "История выдач пуста";
    return list;
  };
})();
