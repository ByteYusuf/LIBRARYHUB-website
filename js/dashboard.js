document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('dashboardBooksGrid');
  if (!grid) return;

  const searchInput = document.getElementById('globalSearch');
  let activeCategory = 'All';

  function updateStats() {
    const stats = getLibraryStats();
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('statTotalBooks', stats.total);
    set('statAvailableBooks', stats.available);
    set('statReadingBooks', stats.reading);
    set('statBorrowedBooks', stats.borrowed);
  }

  function renderDashboard(category = activeCategory) {
    activeCategory = category || 'All';
    updateStats();

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let books = getUserBooks();

    if (activeCategory !== 'All') {
      books = books.filter((b) => b.genre === activeCategory);
    }

    if (query) {
      books = books.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.genre.toLowerCase().includes(query)
      );
    }

    if (books.length === 0) {
      grid.innerHTML = renderEmptyStateHTML(
        query
          ? 'No Matching Books'
          : activeCategory === 'All'
            ? 'Your Library is Empty'
            : `No ${activeCategory} Books Yet`,
        query
          ? `No books matched "${query}". Try a different title, author, or genre.`
          : activeCategory === 'All'
            ? 'Start building your personal collection by adding your first book.'
            : 'Try selecting another category or add a new book.',
        !query
      );
    } else {
      grid.innerHTML = books.slice(0, 8).map(renderBookCardHTML).join('');
      initCustomSelects(grid);
    }

    if (window.lucide) lucide.createIcons();
  }

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;


    if (action === 'delete') {
      const book = getBookById(id);
      if (!book) return;
      openDeleteModal(book.title, () => {
        deleteBook(id);
        showToast('Book deleted successfully.', 'success');
        renderDashboard(activeCategory);
      });
    }
  });

  grid.addEventListener('change', (e) => {
    if (e.target.dataset.action === 'status') {
      updateBook(e.target.dataset.id, { status: e.target.value });
      showToast(`Status updated to "${e.target.value}"`, 'success');
      renderDashboard(activeCategory);
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderDashboard(activeCategory);
    });
  }

  document.querySelectorAll('.category-pills .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.category-pills .pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderDashboard(pill.dataset.category);
    });
  });

  renderDashboard();
});
