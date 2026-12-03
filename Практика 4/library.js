class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;

    for (const loan of loans) {
      if (!loan.returnedAt) {
        const book = books.find(item => item.id === loan.bookId);
        if (book) book.available = false;
      }
    }
  }

  find({ query = "", genre = "", sortKey = null, sortDir = 1 } = {}) {
    const text = query.trim().toLocaleLowerCase("ru");
    let result = this.books.filter(book => {
      const bookText = `${book.title} ${book.author}`.toLocaleLowerCase("ru");
      return (!text || bookText.includes(text)) && (!genre || book.genre === genre);
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        let compare;
        if (typeof a[sortKey] === "string") {
          compare = a[sortKey].localeCompare(b[sortKey], "ru");
        } else {
          compare = a[sortKey] - b[sortKey];
        }
        return compare * sortDir;
      });
    }
    return result;
  }

  login(login, password) {
    const user = this.users.find(item => item.login === login && item.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    return user;
  }

  logout() {
    this.currentUser = null;
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите в систему");
    const book = this.books.find(item => item.id === Number(bookId));
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    book.available = false;
    const loan = {
      id: Math.max(0, ...this.loans.map(item => item.id)) + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };
    this.loans.push(loan);
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === Number(userId) && !loan.returnedAt);
  }

  getHistory(userId) {
    return this.loans.filter(loan => loan.userId === Number(userId));
  }

  addBook(data) {
    const title = String(data.title || "").trim();
    const author = String(data.author || "").trim();
    const genre = String(data.genre || "").trim();
    const year = Number(data.year);
    const errors = [];

    if (title.length < 2) errors.push("Название: минимум 2 символа");
    if (author.length < 2) errors.push("Укажите автора");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) errors.push("Год: целое число от 1450 до 2026");
    if (!genre) errors.push("Выберите жанр");
    if (errors.length) throw new Error(errors.join(". "));

    const book = {
      id: Math.max(0, ...this.books.map(item => item.id)) + 1,
      title: title,
      author: author,
      year: year,
      genre: genre,
      available: data.available,
      rating: 0,
      condition: data.condition
    };
    this.books.unshift(book);
    return book;
  }

  returnBook(loanId) {
    const loan = this.loans.find(item => item.id === Number(loanId));
    if (!loan || loan.returnedAt) throw new Error("Активная выдача не найдена");
    if (!this.currentUser || loan.userId !== this.currentUser.id) throw new Error("Нет доступа к выдаче");

    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(item => item.id === loan.bookId);
    if (book) book.available = true;
    return loan;
  }

  rateLoan(loanId, rating) {
    const loan = this.loans.find(item => item.id === Number(loanId));
    const value = Number(rating);
    if (!loan || !loan.returnedAt) throw new Error("Сначала верните книгу");
    if (!this.currentUser || loan.userId !== this.currentUser.id) throw new Error("Нет доступа к выдаче");
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error("Оценка должна быть от 1 до 5");
    loan.rating = value;
    return loan;
  }
}
