document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('readerContainer');
  const backLink = document.getElementById('backToDetails');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('id');
  const book = bookId ? getBookById(bookId) : null;

  if (!book) {
    container.innerHTML = renderEmptyStateHTML(
      'Book Not Found',
      'We could not find this book in your library.',
      false
    );
    if (window.lucide) lucide.createIcons();
    return;
  }

  document.title = `Reading: ${book.title} — LIBRARYHUB`;
  backLink.href = `book-details.html?id=${book.id}`;

  const textToRead =
    book.content?.trim() ||
    book.description?.trim() ||
    'No reading text has been added for this book yet. Click "Back" and choose "Edit Book" to paste your chapters or notes.';

  container.innerHTML = `
    <span class="book-genre">${escapeHtml(book.genre)}</span>
    <h1 class="reader-title">${escapeHtml(book.title)}</h1>
    <p class="reader-author">by ${escapeHtml(book.author)} &bull; ${escapeHtml(book.year)}</p>
    <div class="reader-body" id="readerBody">${escapeHtml(textToRead)}</div>
  `;

  if (window.lucide) lucide.createIcons();

  // Adjustable font size persisted in localStorage
  const bodyEl = document.getElementById('readerBody');
  let fontSize = Number(localStorage.getItem('libraryhub_reader_size')) || 17;

  function applyFontSize() {
    bodyEl.style.fontSize = `${fontSize}px`;
    localStorage.setItem('libraryhub_reader_size', String(fontSize));
  }
  applyFontSize();

  document.getElementById('fontDecreaseBtn').addEventListener('click', () => {
    if (fontSize > 13) {
      fontSize -= 2;
      applyFontSize();
    }
  });

  document.getElementById('fontIncreaseBtn').addEventListener('click', () => {
    if (fontSize < 26) {
      fontSize += 2;
      applyFontSize();
    }
  });
});
