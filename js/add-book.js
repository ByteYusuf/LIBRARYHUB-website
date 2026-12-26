document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('bookForm');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');

  const titleEl = document.getElementById('bookTitle');
  const authorEl = document.getElementById('bookAuthor');
  const genreEl = document.getElementById('bookGenre');
  const yearEl = document.getElementById('bookYear');
  const statusEl = document.getElementById('bookStatus');
  const coverEl = document.getElementById('bookCoverUrl');
  const readUrlEl = document.getElementById('bookReadUrl');
  const descEl = document.getElementById('bookDescription');

  // Edit Mode: Pre-populate form
  if (editId) {
    const existingBook = getBookById(editId);
    if (!existingBook) {
      showToast('Book not found.', 'error');
      setTimeout(() => (window.location.href = 'library.html'), 1000);
      return;
    }

    document.title = `Edit Book — LIBRARYHUB`;
    document.getElementById('formPageTitle').textContent = 'Edit Book';
    document.getElementById('formPageSubtitle').textContent = `Updating "${existingBook.title}".`;
    document.getElementById('saveBookBtn').innerHTML = `<i data-lucide="save"></i> Update Book`;

    titleEl.value = existingBook.title;
    authorEl.value = existingBook.author;
    genreEl.value = existingBook.genre;
    yearEl.value = existingBook.year;
    statusEl.value = existingBook.status;
    coverEl.value = existingBook.coverUrl || '';
    if (readUrlEl) readUrlEl.value = existingBook.readUrl || '';
    descEl.value = existingBook.description || '';
    if (window.lucide) lucide.createIcons();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = {
      title: titleEl.value.trim(),
      author: authorEl.value.trim(),
      genre: genreEl.value,
      year: yearEl.value.trim(),
      status: statusEl.value,
      coverUrl: coverEl.value.trim(),
      readUrl: readUrlEl ? readUrlEl.value.trim() : '',
      description: descEl.value.trim(),
    };

    if (!data.title || !data.author || !data.genre || !data.year) {
      showToast('Please fill in all required fields (*).', 'error');
      return;
    }

    if (editId) {
      updateBook(editId, data);
      showToast('Book updated successfully!', 'success');
      setTimeout(() => (window.location.href = `book-details.html?id=${editId}`), 700);
    } else {
      addBook(data);
      form.reset();
      showToast('Book added to your library!', 'success');
      setTimeout(() => (window.location.href = 'library.html'), 700);
    }
  });
});
