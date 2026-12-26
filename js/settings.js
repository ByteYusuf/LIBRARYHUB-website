document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  if (!user) return;

  const fullNameInput = document.getElementById('settingsFullName');
  const emailInput = document.getElementById('settingsEmail');
  const profileForm = document.getElementById('profileForm');
  const bookCountEl = document.getElementById('settingsBookCount');
  const clearBtn = document.getElementById('clearLibraryBtn');

  fullNameInput.value = user.fullName;
  emailInput.value = user.email;

  function refreshCount() {
    const count = getUserBooks().length;
    if (bookCountEl) {
      bookCountEl.textContent =
        count === 0
          ? 'Your library is currently empty.'
          : `Permanently delete all ${count} book${count === 1 ? '' : 's'} in your personal library.`;
    }
  }
  refreshCount();

  // 1. Update Display Name (syncs both currentUser & users array)
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newName = fullNameInput.value.trim();
    if (!newName) {
      showToast('Full name cannot be empty.', 'error');
      return;
    }

    const updatedSession = { ...user, fullName: newName };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));

    const users = getUsers().map((u) =>
      u.id === user.id ? { ...u, fullName: newName } : u
    );
    saveUsers(users);

    const displayNameEl = document.getElementById('displayUserName');
    if (displayNameEl) displayNameEl.textContent = newName;

    showToast('Profile name updated!', 'success');
  });

  // 2. Clear all books in current user's library (with confirmation modal)
  clearBtn.addEventListener('click', () => {
    if (getUserBooks().length === 0) {
      showToast('Your library is already empty.', 'error');
      return;
    }

    openDeleteModal('ALL books in your library', () => {
      saveUserBooks([]);
      refreshCount();
      showToast('All books have been removed.', 'success');
    });
  });
});
