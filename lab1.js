// Практическая 1 (Результаты доступны в консоле)

(() => {
  const output = document.getElementById("lab-output");
  const nav = document.querySelector("nav");
  const myList = document.getElementById("my-list");
  const main = document.querySelector("main");
  const table = document.getElementById("books");

  console.group("Практическая 1 — BOM");
  console.log("href:", location.href, "pathname:", location.pathname, "hash:", location.hash);
  console.log("language:", navigator.language, "online:", navigator.onLine);
  console.log("window:", window.innerWidth, window.innerHeight);
  console.groupEnd();

  const countNodes = node => {
    const counts = { 1: 0, 3: 0 };
    const visit = current => {
      if (current.nodeType === 1 || current.nodeType === 3) counts[current.nodeType]++;
      current.childNodes.forEach(visit);
    };
    visit(node);
    return counts;
  };

  window.countNodes = countNodes;

  console.group("Практическая 1 — DOM");
  console.log("nav.childNodes / nav.children:", nav.childNodes, nav.children);
  console.log("#my-list:", myList, "parent:", myList.parentElement, "main:", main);
  console.log("nodeType #my-list:", myList.nodeType, "counts:", countNodes(myList));
  console.log("table parts:", table.tHead, table.tBodies, table.rows, table.rows[0]?.cells);
  
  const firstRow = table.tBodies[0].firstElementChild;
  
  console.log("first/last:", table.tBodies[0].firstChild, table.tBodies[0].lastChild, firstRow?.firstElementChild, table.tBodies[0].lastElementChild);
  
  let row = firstRow;
  while (row) { console.log("row data-id:", row.getAttribute("data-id"), row.dataset.id); row = row.nextElementSibling; }
  
  const selectors = [
    "#books", ".book", "tbody tr", "[data-genre]", ".take",
    "#my-list li:last-child", "#books tbody tr:nth-child(even)",
    "th[data-sort]", "a[href^='#']", "#add-form [required]"
  ];
  
  console.table(selectors.map(selector => ({ selector, count: document.querySelectorAll(selector).length })));
  console.log("books after reload:", document.getElementsByClassName("book").length);
  console.groupEnd();

  document.getElementById("bom-prompt").addEventListener("click", () => {
    const answer = prompt("Введите имя читателя:");
    output.textContent = answer === null ? "Ввод отменён (prompt вернул null)." : `Здравствуйте, ${answer}!`;
  });

  let intervalId = null;
  document.getElementById("bom-interval").addEventListener("click", () => {
    if (intervalId !== null) return;
    let seconds = 10;
    output.textContent = `Таймер: ${seconds} секунд`;
    intervalId = setInterval(() => {
      seconds--;
      output.textContent = `Таймер: ${seconds} секунд`;
      if (seconds <= 0) { clearInterval(intervalId); intervalId = null; output.textContent = "Таймер завершён."; }
    }, 1000);
  });
  document.getElementById("bom-stop").addEventListener("click", () => {
    if (intervalId !== null) clearInterval(intervalId);
    intervalId = null;
    output.textContent = "Таймер остановлен";
  });

  window.addEventListener("hashchange", () => console.log("location.hash:", location.hash));
})();
