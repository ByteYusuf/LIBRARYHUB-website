document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('bookDetailsContainer');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('id');
  const book = bookId ? getBookById(bookId) : null;

  if (!book) {
    container.innerHTML = renderEmptyStateHTML(
      'Book Not Found',
      'This book may have been deleted or does not belong to your account.',
      false
    );
    if (window.lucide) lucide.createIcons();
    return;
  }

  function render(current) {
    const addedDate = new Date(current.dateAdded).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    container.innerHTML = `
      <div class="details-card">
        <img
          src="${escapeHtml(current.coverUrl || DEFAULT_BOOK_COVER)}"
          alt="${escapeHtml(current.title)}"
          class="details-cover"
          onerror="this.src='${DEFAULT_BOOK_COVER}'"
        />
        <div>
          <span class="status-badge ${getStatusClass(current.status)}" style="position:static;display:inline-block;margin-bottom:10px;">
            ${escapeHtml(current.status)}
          </span>
          <h1 class="section-display-title sm">${escapeHtml(current.title)}</h1>
          <p class="section-subtitle">by <strong>${escapeHtml(current.author)}</strong></p>

          <div class="details-meta">
            <span class="meta-chip">Genre: ${escapeHtml(current.genre)}</span>
            <span class="meta-chip">Year: ${escapeHtml(current.year)}</span>
            <span class="meta-chip">Added: ${addedDate}</span>
          </div>

          <p class="details-description">
            ${escapeHtml(current.description || 'No description added yet. Click Edit Book to add notes or a summary.')}
          </p>

          <div class="details-actions">
            <select id="detailStatusSelect" class="form-control" style="width:auto;">
              <option value="Available" ${current.status === 'Available' ? 'selected' : ''}>Available</option>
              <option value="Currently Reading" ${current.status === 'Currently Reading' ? 'selected' : ''}>Currently Reading</option>
              <option value="Borrowed" ${current.status === 'Borrowed' ? 'selected' : ''}>Borrowed</option>
              <option value="Completed" ${current.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
            ${
              current.readUrl
                ? `<a href="${escapeHtml(current.readUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                     <i data-lucide="external-link"></i> Read Book
                   </a>`
                : ''
            }
            <a href="add-book.html?edit=${current.id}" class="btn ${current.readUrl ? 'btn-ghost' : 'btn-primary'}">
              <i data-lucide="pencil"></i> Edit Book
            </a>
            <button id="detailDeleteBtn" class="btn btn-danger">
              <i data-lucide="trash-2"></i> Delete
            </button>
          </div>
        </div>
      </div>
    `;

    initCustomSelects(container);
    if (window.lucide) lucide.createIcons();

    document.getElementById('detailStatusSelect').addEventListener('change', (e) => {
      const updated = updateBook(current.id, { status: e.target.value });
      showToast(`Status updated to "${e.target.value}"`, 'success');
      render(updated);
    });

    document.getElementById('detailDeleteBtn').addEventListener('click', () => {
      openDeleteModal(current.title, () => {
        deleteBook(current.id);
        showToast('Book deleted from your library.', 'success');
        setTimeout(() => (window.location.href = 'library.html'), 600);
      });
    });
  }

  render(book);
});
