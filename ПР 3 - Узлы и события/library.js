// 3.3
class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books
    this.users = users
    this.loans = loans
    this.currentUser = null
    this.checkLoans()
  }

  checkLoans() {
    for (const loan of this.loans) {
      if (loan.returnedAt !== null) continue
      const book = this.books.find(book => book.id === loan.bookId)
      if (book) book.available = false
    }
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const text = query.trim().toLowerCase()
    const result = this.books.filter(book => {
      const title = book.title.toLowerCase()
      const author = book.author.toLowerCase()
      if (genre && book.genre !== genre) return false
      return title.includes(text) || author.includes(text)
    })

    if (sortKey) {
      result.sort((a, b) => {
        if (typeof a[sortKey] === "number") {
          return (a[sortKey] - b[sortKey]) * sortDir
        }
        return a[sortKey].localeCompare(b[sortKey], "ru") * sortDir
      })
    }
    return result
  }

  // 3.5
  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу")
    const book = this.books.find(book => book.id === bookId)
    if (!book) throw new Error("Книга не найдена")
    if (!book.available) throw new Error("Книга уже выдана")

    const loan = {
      id: Math.max(0, ...this.loans.map(item => item.id)) + 1,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    }
    this.loans.push(loan)
    book.available = false
    return loan
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null)
  }
}
