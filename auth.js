/* =====================================================================
- 6. AUTH MODULE (js/auth.js)
- Username & Password Login Gate with Role Support (Backward Compatible)
- Supports both:
    users[name] = "password"                      -> role defaults to 'super_admin' (admin) or 'staff'
    users[name] = { pass: "password", role: "..." }
- ===================================================================== */
const AuthModule = {
  ROLE_KEY: 'snv_fy27_user_role',

  getUserRole() {
    try {
      return sessionStorage.getItem(this.ROLE_KEY) || '';
    } catch (_) {
      return '';
    }
  },

  setUserRole(role) {
    try {
      if (role) sessionStorage.setItem(this.ROLE_KEY, role);
      else sessionStorage.removeItem(this.ROLE_KEY);
    } catch (_) {}
  },

  _resolveEntry(users, name) {
    const entry = users ? users[name] : null;
    if (!entry) return null;
    if (typeof entry === 'string') {
      return {
        pass: entry,
        role: name === 'admin' ? 'super_admin' : 'super_admin'
      };
    }
    if (typeof entry === 'object') {
      return {
        pass: entry.pass || entry.password || '',
        role: entry.role || (name === 'admin' ? 'super_admin' : 'super_admin')
      };
    }
    return null;
  },

  init(getUsers, onLoginSuccess) {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    const inpUser = document.getElementById('login-username');
    const inpPass = document.getElementById('login-password');
    const err = document.getElementById('login-error');
    const btnTogglePw = document.getElementById('btn-toggle-pw');

    if (btnTogglePw) {
      btnTogglePw.onclick = () => {
        const isPw = inpPass.type === 'password';
        inpPass.type = isPw ? 'text' : 'password';
        btnTogglePw.textContent = isPw ? '🙈' : '👁️';
      };
    }

    const showApp = (user, role) => {
      loginScreen.classList.add('hidden');
      appShell.classList.remove('hidden');
      const resolvedRole = role || this.getUserRole() || 'super_admin';
      this.setUserRole(resolvedRole);
      const badge = document.getElementById('active-user-badge');
      if (badge) {
        badge.textContent = `👤 ${user}${resolvedRole ? ' (' + resolvedRole + ')' : ''}`;
      }
      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(user, resolvedRole);
      }
    };

    const currentUser = StorageModule.getUser();
    if (currentUser) {
      const users = (typeof getUsers === 'function' ? getUsers() : null) || ConfigModule.USERS;
      const entry = this._resolveEntry(users, currentUser);
      showApp(currentUser, this.getUserRole() || (entry && entry.role) || 'super_admin');
    } else {
      loginScreen.classList.remove('hidden');
      appShell.classList.add('hidden');
    }

    const attemptLogin = () => {
      const name = inpUser.value.trim().toLowerCase();
      const pass = inpPass.value;
      const users = (typeof getUsers === 'function' ? getUsers() : null) || ConfigModule.USERS;
      const entry = this._resolveEntry(users, name);

      if (!name || !pass || !entry || entry.pass !== pass) {
        err.textContent = 'Username သို့မဟုတ် Password မှားယွင်းနေပါသည်။';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      StorageModule.setUser(name);
      this.setUserRole(entry.role);
      showApp(name, entry.role);
    };

    document.getElementById('btn-login').onclick = attemptLogin;
    inpUser.onkeydown = (e) => { if (e.key === 'Enter') inpPass.focus(); };
    inpPass.onkeydown = (e) => { if (e.key === 'Enter') attemptLogin(); };

    document.getElementById('btn-logout').onclick = () => {
      StorageModule.setUser('');
      this.setUserRole('');
      inpUser.value = '';
      inpPass.value = '';
      appShell.classList.add('hidden');
      loginScreen.classList.remove('hidden');
    };
  }
};

window.AuthModule = AuthModule;
