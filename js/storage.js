const DEFAULT_BOOK_COVER =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80';

const STARTER_BOOKS = [
  {
    id: 'bk_starter_1',
    title: 'Eloquent JavaScript',
    author: 'Marijn Haverbeke',
    genre: 'Technology',
    year: '2024',
    coverUrl: 'https://eloquentjavascript.net/img/cover.jpg',
    readUrl: 'https://eloquentjavascript.net/',
    status: 'Currently Reading',
    description: 'A modern introduction to JavaScript programming covering fundamentals, the browser, and Node.js.',
    bookmarked: true,
    dateAdded: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'bk_starter_2',
    title: 'You Don\'t Know JS Yet: Get Started',
    author: 'Kyle Simpson',
    genre: 'Technology',
    year: '2020',
    coverUrl: 'https://github.com/getify/You-Dont-Know-JS/raw/2nd-ed/get-started/images/cover.png',
    readUrl: 'https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/README.md',
    status: 'Available',
    description: 'A deep dive into the core mechanisms of the JavaScript language, starting with the foundational concepts.',
    bookmarked: false,
    dateAdded: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'bk_starter_3',
    title: 'The Art of War',
    author: 'Sun Tzu',
    genre: 'History',
    year: '1910',
    coverUrl: 'https://www.gutenberg.org/cache/epub/132/pg132.cover.medium.jpg',
    readUrl: 'https://www.gutenberg.org/ebooks/132',
    status: 'Completed',
    description: 'A classic ancient treatise on strategy, planning, and decision-making that remains influential in leadership and life.',
    bookmarked: true,
    dateAdded: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'bk_starter_4',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: 'Fiction',
    year: '1813',
    coverUrl: 'https://www.gutenberg.org/cache/epub/1342/pg1342.cover.medium.jpg',
    readUrl: 'https://www.gutenberg.org/ebooks/1342',
    status: 'Available',
    description: 'A witty romantic classic following Elizabeth Bennet as she navigates manners, family, and love in Regency England.',
    bookmarked: false,
    dateAdded: new Date().toISOString(),
  },
];

function getBooksStorageKey() {
  const user = getCurrentUser();
  if (!user) return null;
  return `libraryhub_books_${user.id}`;
}

function getSeededFlagKey() {
  const user = getCurrentUser();
  if (!user) return null;
  return `libraryhub_seeded_${user.id}`;
}

function getUserBooks() {
  const key = getBooksStorageKey();
  const seededKey = getSeededFlagKey();
  if (!key) return [];

  try {
    const raw = localStorage.getItem(key);
    const alreadySeeded = localStorage.getItem(seededKey);
    const existing = raw ? JSON.parse(raw) : [];

    // Seed once per account — even if the user already has other books saved
    if (!alreadySeeded) {
      const existingIds = new Set(existing.map((b) => b.id));
      const toAdd = STARTER_BOOKS.filter((b) => !existingIds.has(b.id));
      const merged = [...existing, ...toAdd];
      localStorage.setItem(key, JSON.stringify(merged));
      localStorage.setItem(seededKey, 'true');
      return merged;
    }

    return existing;
  } catch {
    return [];
  }
}

function saveUserBooks(books) {
  const key = getBooksStorageKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(books));
}

function addBook(bookData) {
  const books = getUserBooks();
  const newBook = {
    id: 'bk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    genre: bookData.genre,
    year: String(bookData.year).trim(),
    coverUrl: bookData.coverUrl?.trim() || DEFAULT_BOOK_COVER,
    readUrl: bookData.readUrl?.trim() || '',
    status: bookData.status || 'Available',
    description: bookData.description?.trim() || '',
    bookmarked: false,
    dateAdded: new Date().toISOString(),
  };
  books.unshift(newBook);
  saveUserBooks(books);
  return newBook;
}

function getBookById(id) {
  return getUserBooks().find((b) => b.id === id) || null;
}

function updateBook(id, updates) {
  const books = getUserBooks();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  books[idx] = {
    ...books[idx],
    ...updates,
    coverUrl: updates.coverUrl?.trim() || books[idx].coverUrl || DEFAULT_BOOK_COVER,
    readUrl:
      updates.readUrl !== undefined
        ? updates.readUrl.trim()
        : books[idx].readUrl || '',
  };
  saveUserBooks(books);
  return books[idx];
}

function deleteBook(id) {
  const books = getUserBooks().filter((b) => b.id !== id);
  saveUserBooks(books);
}

function toggleBookmark(id) {
  const book = getBookById(id);
  if (!book) return null;
  return updateBook(id, { bookmarked: !book.bookmarked });
}

function getLibraryStats() {
  const books = getUserBooks();
  return {
    total: books.length,
    available: books.filter((b) => b.status === 'Available').length,
    borrowed: books.filter((b) => b.status === 'Borrowed').length,
    reading: books.filter((b) => b.status === 'Currently Reading').length,
    completed: books.filter((b) => b.status === 'Completed').length,
  };
}
