document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('libraryBooksGrid');
  if (!grid) return;

  const searchInput = document.getElementById('librarySearch');
  const categoryFilter = document.getElementById('categoryFilter');
  const statusFilter = document.getElementById('statusFilter');
  const sortSelect = document.getElementById('sortSelect');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const resultsCount = document.getElementById('resultsCount');
  const pageTitle = document.getElementById('libraryPageTitle');

  // Apply URL query parameters (e.g., ?status=Currently+Reading or ?category=Fiction)
  const params = new URLSearchParams(window.location.search);
  const urlStatus = params.get('status');
  const urlCategory = params.get('category');

  if (urlStatus) {
    statusFilter.value = urlStatus;
    if (pageTitle) pageTitle.textContent = `${urlStatus} Books`;
  }
  if (urlCategory) {
    categoryFilter.value = urlCategory;
    if (pageTitle) pageTitle.textContent = `${urlCategory} Books`;
  }

  function getFilteredAndSortedBooks() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const status = statusFilter.value;
    const sortBy = sortSelect.value;

    let books = getUserBooks();

    // 1. Live Search (title or author)
    if (query) {
      books = books.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query)
      );
    }

    // 2. Category Filter
    if (category && category !== 'All') {
      books = books.filter((b) => b.genre === category);
    }

    // 3. Status Filter
    if (status && status !== 'All') {
      books = books.filter((b) => b.status === status);
    }

    // 4. Sorting
    switch (sortBy) {
      case 'title-asc':
        books.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'title-desc':
        books.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'year-desc':
        books.sort((a, b) => Number(b.year) - Number(a.year));
        break;
      case 'year-asc':
        books.sort((a, b) => Number(a.year) - Number(b.year));
        break;
      case 'oldest-added':
        books.sort((a, b) => new Date(a.dateAdded) - new Date(b.dateAdded));
        break;
      case 'newest-added':
      default:
        books.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
        break;
    }

    return books;
  }

  function renderLibrary() {
    const allBooks = getUserBooks();
    const filtered = getFilteredAndSortedBooks();

    if (resultsCount) {
      resultsCount.textContent = `Showing ${filtered.length} of ${allBooks.length} book${
        allBooks.length === 1 ? '' : 's'
      }`;
    }

    if (allBooks.length === 0) {
      grid.innerHTML = renderEmptyStateHTML(
        'Your Library is Empty',
        'Start building your personal collection by adding your first book.',
        true
      );
    } else if (filtered.length === 0) {
      grid.innerHTML = renderEmptyStateHTML(
        'No Matching Books',
        'Try adjusting your search term, category, or status filters.',
        false
      );
    } else {
      grid.innerHTML = filtered.map(renderBookCardHTML).join('');
      initCustomSelects(grid);
    }

    if (window.lucide) lucide.createIcons();
  }

  // Event listeners for Search, Filters & Sort
  searchInput.addEventListener('input', renderLibrary);
  categoryFilter.addEventListener('change', renderLibrary);
  statusFilter.addEventListener('change', renderLibrary);
  sortSelect.addEventListener('change', renderLibrary);

  clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = 'All';
    statusFilter.value = 'All';
    sortSelect.value = 'newest-added';
    if (pageTitle) pageTitle.textContent = 'My Library';
    renderLibrary();
  });

  // Event delegation for Bookmark, Delete & Status change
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
        renderLibrary();
      });
    }
  });

  grid.addEventListener('change', (e) => {
    if (e.target.dataset.action === 'status') {
      updateBook(e.target.dataset.id, { status: e.target.value });
      showToast(`Status updated to "${e.target.value}"`, 'success');
      renderLibrary();
    }
  });

  renderLibrary();
});
