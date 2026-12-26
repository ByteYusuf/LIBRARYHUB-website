function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? 'check-circle-2' : type === 'error' ? 'alert-circle' : 'info';
  toast.innerHTML = `<i data-lucide="${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);

  if (window.lucide) lucide.createIcons();

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function getStatusClass(status) {
  switch (status) {
    case 'Available':
      return 'status-available';
    case 'Currently Reading':
      return 'status-reading';
    case 'Borrowed':
      return 'status-borrowed';
    case 'Completed':
      return 'status-completed';
    default:
      return 'status-available';
  }
}

function getStatusLabel(status) {
  return status === 'Currently Reading' ? 'Reading' : status;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openDeleteModal(bookTitle, onConfirm) {
  const existing = document.getElementById('deleteConfirmModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'deleteConfirmModal';
  modal.className = 'modal-backdrop open';
  modal.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle">
      <div class="modal-icon danger">
        <i data-lucide="trash-2"></i>
      </div>
      <h3 class="modal-title" id="deleteModalTitle">Delete Book?</h3>
      <p class="modal-text">
        Are you sure you want to remove <strong>"${escapeHtml(bookTitle)}"</strong> from your library? This action cannot be undone.
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancelDeleteBtn">Cancel</button>
        <button type="button" class="btn btn-danger" id="confirmDeleteBtn">Yes, Delete</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();

  const close = () => modal.remove();
  modal.querySelector('#cancelDeleteBtn').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  modal.querySelector('#confirmDeleteBtn').addEventListener('click', () => {
    onConfirm();
    close();
  });
}

function openLogoutModal(onConfirm) {
  const existing = document.getElementById('logoutConfirmModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'logoutConfirmModal';
  modal.className = 'modal-backdrop open';
  modal.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="logoutModalTitle">
      <div class="modal-icon danger">
        <i data-lucide="log-out"></i>
      </div>
      <h3 class="modal-title" id="logoutModalTitle">Log out?</h3>
      <p class="modal-text">
        Are you sure you want to log out of <strong>LIBRARYHUB</strong>? You will need to sign in again to access your library.
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancelLogoutBtn">Cancel</button>
        <button type="button" class="btn btn-danger" id="confirmLogoutBtn">Yes, Log out</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();

  const close = () => modal.remove();
  modal.querySelector('#cancelLogoutBtn').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  modal.querySelector('#confirmLogoutBtn').addEventListener('click', () => {
    close();
    if (typeof onConfirm === 'function') onConfirm();
  });
}

function renderBookCardHTML(book) {
  const statusClass = getStatusClass(book.status);
  const statusLabel = getStatusLabel(book.status);
  return `
    <article class="book-card" data-id="${book.id}">
      <div class="book-cover-wrapper">
        <a href="book-details.html?id=${book.id}">
          <img
            src="${escapeHtml(book.coverUrl || DEFAULT_BOOK_COVER)}"
            alt="${escapeHtml(book.title)}"
            class="book-cover"
            onerror="this.src='${DEFAULT_BOOK_COVER}'"
          />
        </a>
        <span class="status-badge ${statusClass}">${statusLabel}</span>
        
      </div>
      <div class="book-info">
        <span class="book-genre">${escapeHtml(book.genre)}</span>
        <h3 class="book-title">
          <a href="book-details.html?id=${book.id}">${escapeHtml(book.title)}</a>
        </h3>
        <p class="book-author">${escapeHtml(book.author)}</p>
        <div class="book-status-row">
          <select class="status-inline-select" data-action="status" data-id="${book.id}" aria-label="Change status">
            <option value="Available" ${book.status === 'Available' ? 'selected' : ''}>Available</option>
            <option value="Currently Reading" ${book.status === 'Currently Reading' ? 'selected' : ''}>Currently Reading</option>
            <option value="Borrowed" ${book.status === 'Borrowed' ? 'selected' : ''}>Borrowed</option>
            <option value="Completed" ${book.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <div class="book-card-footer">
          <span class="book-year">${escapeHtml(book.year)}</span>
          <div class="book-actions">
            <a href="book-details.html?id=${book.id}" class="mini-icon-btn" title="View Details"><i data-lucide="eye"></i></a>
            <a href="add-book.html?edit=${book.id}" class="mini-icon-btn" title="Edit Book"><i data-lucide="pencil"></i></a>
            <button class="mini-icon-btn danger" data-action="delete" data-id="${book.id}" title="Delete Book"><i data-lucide="trash-2"></i></button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderEmptyStateHTML(title, message, showAddBtn = true) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon"><i data-lucide="book-open"></i></div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      ${
        showAddBtn
          ? `<a href="add-book.html" class="btn btn-primary"><i data-lucide="plus"></i> Add Your First Book</a>`
          : ''
      }
    </div>
  `;
}

function initCustomSelects(root = document) {
  root.querySelectorAll('select:not([data-customized])').forEach((select) => {
    select.dataset.customized = 'true';

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select-wrapper';
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const labelSpan = document.createElement('span');
    const selectedOpt = select.options[select.selectedIndex];
    labelSpan.textContent = selectedOpt ? selectedOpt.textContent : 'Select...';
    trigger.appendChild(labelSpan);

    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', 'chevron-down');
    trigger.appendChild(icon);

    const menu = document.createElement('div');
    menu.className = 'custom-select-menu';
    menu.setAttribute('role', 'listbox');

    function buildOptions() {
      menu.innerHTML = '';
      Array.from(select.options).forEach((opt, idx) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'custom-select-option' + (idx === select.selectedIndex ? ' selected' : '');
        item.textContent = opt.textContent;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', idx === select.selectedIndex);

        item.addEventListener('click', () => {
          select.value = opt.value;
          labelSpan.textContent = opt.textContent;
          wrapper.classList.remove('open');
          wrapper.closest('.book-card')?.classList.remove('select-open');
          trigger.setAttribute('aria-expanded', 'false');
          buildOptions();
          // Trigger native change event so existing JS listeners still work
          select.dispatchEvent(new Event('change', { bubbles: true }));
        });

        menu.appendChild(item);
      });
    }

    buildOptions();

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrapper.classList.contains('open');

      document.querySelectorAll('.custom-select-wrapper.open').forEach((w) => {
        w.classList.remove('open');
        w.closest('.book-card')?.classList.remove('select-open');
        w.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        buildOptions();
        wrapper.classList.add('open');
        wrapper.closest('.book-card')?.classList.add('select-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
  });

  if (window.lucide) lucide.createIcons();
}

// Close open dropdowns when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.custom-select-wrapper')) {
    document.querySelectorAll('.custom-select-wrapper.open').forEach((w) => {
      w.classList.remove('open');
      w.closest('.book-card')?.classList.remove('select-open');
      w.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
    });
  }
});

// Auto-upgrade static selects (like Genre & Status on add-book.html)
document.addEventListener('DOMContentLoaded', () => {
  initCustomSelects();
});

function setActiveSidebarLink() {
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const currentStatus = (params.get('status') || '').trim().toLowerCase();

  const navLinks = document.querySelectorAll('.sidebar a[href], .nav-links a[href], aside a[href]');
  if (!navLinks.length) return;

  // Clear any hardcoded active classes first
  navLinks.forEach((link) => link.classList.remove('active'));

  let matched = null;

  navLinks.forEach((link) => {
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref === '#') return;

    const url = new URL(rawHref, window.location.origin);
    const linkPath = url.pathname.toLowerCase();
    const linkStatus = (url.searchParams.get('status') || '').trim().toLowerCase();

    // Match library.html with ?status=... (Currently Reading, Available, Borrowed)
    if (path.endsWith('library.html') && linkPath.endsWith('library.html')) {
      if (currentStatus && linkStatus === currentStatus) {
        matched = link;
      } else if (!currentStatus && !linkStatus && !matched) {
        // Default to "My Library" when no ?status filter is in the URL
        matched = link;
      }
      return;
    }

    // Match all other pages (index.html, add-book.html, settings.html, etc.)
    if (linkPath === path || (path.endsWith('/') && linkPath.endsWith('index.html'))) {
      matched = link;
    }
  });

  if (matched) {
    matched.classList.add('active');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveSidebarLink();
});
