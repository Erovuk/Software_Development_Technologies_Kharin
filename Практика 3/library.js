class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = users[0] || null;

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
      const name = `${book.title} ${book.author}`.toLocaleLowerCase("ru");
      return (!text || name.includes(text)) && (!genre || book.genre === genre);
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const x = a[sortKey], y = b[sortKey];
        const compare = typeof x === "string" ? x.localeCompare(y, "ru") : x - y;
        return compare * sortDir;
      });
    }
    return result;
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
}
