document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const quickThemeBtn = document.getElementById('quickThemeBtn');
  const themeLabel = document.getElementById('themeLabel');

  // 1. Load Saved Theme (Default: light)
  const savedTheme = localStorage.getItem('libraryhub_theme') || 'light';
  applyTheme(savedTheme);

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem('libraryhub_theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  }

  function toggleTheme() {
    const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  }

  themeToggle?.addEventListener('click', toggleTheme);
  quickThemeBtn?.addEventListener('click', toggleTheme);

  // 2. Mobile Sidebar Drawer
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

  function openSidebar() {
    sidebar?.classList.add('open');
    sidebarOverlay?.classList.add('active');
  }

  function closeSidebar() {
    sidebar?.classList.remove('open');
    sidebarOverlay?.classList.remove('active');
  }

  menuToggleBtn?.addEventListener('click', openSidebar);
  sidebarCloseBtn?.addEventListener('click', closeSidebar);
  sidebarOverlay?.addEventListener('click', closeSidebar);

  // 3. Profile Dropdown Toggle
  const profileTrigger = document.getElementById('profileTrigger');
  const profileDropdown = document.getElementById('profileDropdown');

  profileTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdown?.classList.toggle('open');
  });

  document.addEventListener('click', () => {
    profileDropdown?.classList.remove('open');
  });

  // 4. Category Pill Active Toggle
  const pills = document.querySelectorAll('.pill');
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  // 5. Bookmark Toggle Visual Feedback
  document.querySelectorAll('.cover-bookmark-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('saved');
    });
  });
});
