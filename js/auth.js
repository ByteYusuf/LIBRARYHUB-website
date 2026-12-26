const AUTH_USERS_KEY = 'libraryhub_users';
const CURRENT_USER_KEY = 'libraryhub_current_user';

function hashDemoPassword(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 'lh_' + Math.abs(hash).toString(36);
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
  } catch {
    return null;
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 8+ characters, at least 1 lowercase, 1 uppercase, 1 number, 1 special character
function isStrongPassword(password) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password);
}

function showAlert(message, type = 'error') {
  const alertEl = document.getElementById('authAlert');
  if (!alertEl) return;
  const icon = type === 'success' ? 'check-circle-2' : 'alert-circle';
  alertEl.className = `auth-alert show ${type}`;
  alertEl.innerHTML = `<i data-lucide="${icon}"></i><span>${message}</span>`;
  if (window.lucide) lucide.createIcons();
}

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (input) input.classList.toggle('error', Boolean(message));
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.toggle('show', Boolean(message));
  }
}

function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname.toLowerCase();
  const isAuthPage = path.endsWith('login.html') || path.endsWith('signup.html');
  const currentUser = getCurrentUser();

  // 1. Route Protection
  if (!isAuthPage && !currentUser) {
    window.location.href = 'login.html';
    return;
  }

  // If already logged in and visiting login/signup, go to dashboard
  if (isAuthPage && currentUser) {
    window.location.href = 'index.html';
    return;
  }

  // 2. Populate logged-in user name & wire logout buttons on protected pages
  if (currentUser && !isAuthPage) {
    const nameEl = document.getElementById('displayUserName');
    if (nameEl) nameEl.textContent = currentUser.fullName;

    const avatarEl = document.querySelector('.profile-trigger .avatar');
    if (avatarEl) {
      avatarEl.src = `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(
        currentUser.fullName
      )}&backgroundColor=fbe8ca`;
    }

    document.getElementById('logoutBtn')?.addEventListener('click', logoutUser);
    document.getElementById('dropdownLogoutBtn')?.addEventListener('click', logoutUser);
  }

  // 3. Password Visibility Toggle
  document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.innerHTML = `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}"></i>`;
      if (window.lucide) lucide.createIcons();
    });
  });

  // 4. Sign-Up Form Handler
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      // Reset errors
      setFieldError('fullName', 'fullNameError', '');
      setFieldError('email', 'emailError', '');
      setFieldError('password', 'passwordError', '');
      setFieldError('confirmPassword', 'confirmPasswordError', '');

      let valid = true;

      if (!fullName) {
        setFieldError('fullName', 'fullNameError', 'Full name is required.');
        valid = false;
      }
      if (!email) {
        setFieldError('email', 'emailError', 'Email address is required.');
        valid = false;
      } else if (!isValidEmail(email)) {
        setFieldError('email', 'emailError', 'Please enter a valid email address.');
        valid = false;
      }
      if (!password) {
        setFieldError('password', 'passwordError', 'Password is required.');
        valid = false;
      } else if (!isStrongPassword(password)) {
        setFieldError(
          'password',
          'passwordError',
          'Use 8+ chars with uppercase, lowercase, a number, and a special character.'
        );
        valid = false;
      }
      if (confirmPassword !== password) {
        setFieldError('confirmPassword', 'confirmPasswordError', 'Passwords do not match.');
        valid = false;
      }

      if (!valid) return;

      const users = getUsers();
      if (users.some((u) => u.email === email)) {
        showAlert('An account with this email already exists. Please log in instead.', 'error');
        return;
      }

      const btn = document.getElementById('signupBtn');
      btn.classList.add('loading');

      setTimeout(() => {
        const newUser = {
          id: 'usr_' + Date.now().toString(36),
          fullName,
          email,
          passwordHash: hashDemoPassword(password),
          createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        saveUsers(users);

        showAlert('Account created successfully! Redirecting to login...', 'success');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1200);
      }, 650);
    });
  }

  // 5. Login Form Handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;

      setFieldError('loginEmail', 'loginEmailError', '');
      setFieldError('loginPassword', 'loginPasswordError', '');

      let valid = true;
      if (!email) {
        setFieldError('loginEmail', 'loginEmailError', 'Please enter your email.');
        valid = false;
      }
      if (!password) {
        setFieldError('loginPassword', 'loginPasswordError', 'Please enter your password.');
        valid = false;
      }
      if (!valid) return;

      const btn = document.getElementById('loginBtn');
      btn.classList.add('loading');

      setTimeout(() => {
        const users = getUsers();
        const passwordHash = hashDemoPassword(password);
        const matchedUser = users.find(
          (u) => u.email === email && u.passwordHash === passwordHash
        );

        if (!matchedUser) {
          btn.classList.remove('loading');
          showAlert('Invalid email or password. Please try again.', 'error');
          return;
        }

        // Store session without passwordHash
        const sessionUser = {
          id: matchedUser.id,
          fullName: matchedUser.fullName,
          email: matchedUser.email,
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));

        showAlert('Login successful! Opening your dashboard...', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 700);
      }, 600);
    });
  }
});
