/* =====================================================================
- 6. AUTH MODULE (js/auth.js)
- Username & Password Login Gate with Role + Per-User Custom Permissions
- Supports: tabs, ccys (['MMK', 'THB']), showRev, showSalary, canEditFX, canExport
- ===================================================================== */
const AuthModule = {
  ROLE_KEY: 'snv_fy27_user_role',
  PERMS_KEY: 'snv_fy27_user_perms',

  getFullPerms() {
    return {
      tabs: 'all',
      ccys: ['MMK', 'THB'],
      showRev: true,
      showSalary: true,
      canEditFX: true,
      canExport: true
    };
  },

  getDefaultPermsForRole(roleKey) {
    if (roleKey === 'super_admin') return this.getFullPerms();
    const roleDefs = (window.OPS_CONFIG && window.OPS_CONFIG.ROLES) || {};
    const r = roleDefs[roleKey];
    let defaultCcys = ['MMK', 'THB'];
    if (roleKey === 'mm_sup_user') defaultCcys = ['MMK'];
    else if (roleKey === 'th_sup_user') defaultCcys = ['THB'];

    if (!r) {
      return {
        tabs: ['cs'],
        ccys: defaultCcys,
        showRev: true,
        showSalary: false,
        canEditFX: false,
        canExport: true
      };
    }
    return {
      tabs: r.tabs === 'all' ? 'all' : (Array.isArray(r.tabs) ? [...r.tabs] : ['cs']),
      ccys: Array.isArray(r.ccys) ? [...r.ccys] : defaultCcys,
      showRev: Boolean(r.showRev),
      showSalary: !r.hideSalary,
      canEditFX: Boolean(r.canEditFX),
      canExport: true
    };
  },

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

  getUserPerms() {
    try {
      const raw = sessionStorage.getItem(this.PERMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.ccys)) parsed.ccys = ['MMK', 'THB'];
        return parsed;
      }
    } catch (_) {}
    const role = this.getUserRole() || 'super_admin';
    return this.getDefaultPermsForRole(role);
  },

  setUserPerms(perms) {
    try {
      if (perms) sessionStorage.setItem(this.PERMS_KEY, JSON.stringify(perms));
      else sessionStorage.removeItem(this.PERMS_KEY);
    } catch (_) {}
  },

  _resolveEntry(users, name) {
    const entry = users ? users[name] : null;
    if (!entry) return null;
    if (typeof entry === 'string') {
      const role = 'super_admin';
      return {
        pass: entry,
        role,
        perms: this.getDefaultPermsForRole(role)
      };
    }
    if (typeof entry === 'object') {
      const role = name === 'admin' ? 'super_admin' : (entry.role || 'super_admin');
      const perms = name === 'admin'
        ? this.getFullPerms()
        : (entry.perms && typeof entry.perms === 'object'
            ? {
                tabs: entry.perms.tabs === 'all' ? 'all' : (Array.isArray(entry.perms.tabs) ? entry.perms.tabs : []),
                ccys: Array.isArray(entry.perms.ccys) ? entry.perms.ccys : this.getDefaultPermsForRole(role).ccys,
                showRev: Boolean(entry.perms.showRev),
                showSalary: Boolean(entry.perms.showSalary),
                canEditFX: Boolean(entry.perms.canEditFX),
                canExport: entry.perms.canExport !== false
              }
            : this.getDefaultPermsForRole(role));
      return {
        pass: entry.pass || entry.password || '',
        role,
        perms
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

    const showApp = (user, role, perms) => {
      loginScreen.classList.add('hidden');
      appShell.classList.remove('hidden');
      const resolvedRole = user === 'admin' ? 'super_admin' : (role || this.getUserRole() || 'super_admin');
      const resolvedPerms = user === 'admin'
        ? this.getFullPerms()
        : (perms || this.getUserPerms() || this.getDefaultPermsForRole(resolvedRole));

      this.setUserRole(resolvedRole);
      this.setUserPerms(resolvedPerms);

      const badge = document.getElementById('active-user-badge');
      if (badge) {
        badge.textContent = `👤 ${user}${resolvedRole ? ' (' + resolvedRole + ')' : ''}`;
      }
      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(user, resolvedRole, resolvedPerms);
      }
    };

    const currentUser = StorageModule.getUser();
    if (currentUser) {
      const users = (typeof getUsers === 'function' ? getUsers() : null) || ConfigModule.USERS;
      const entry = this._resolveEntry(users, currentUser);
      showApp(
        currentUser,
        (entry && entry.role) || this.getUserRole() || 'super_admin',
        (entry && entry.perms) || this.getUserPerms()
      );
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
      this.setUserPerms(entry.perms);
      showApp(name, entry.role, entry.perms);
    };

    document.getElementById('btn-login').onclick = attemptLogin;
    inpUser.onkeydown = (e) => { if (e.key === 'Enter') inpPass.focus(); };
    inpPass.onkeydown = (e) => { if (e.key === 'Enter') attemptLogin(); };

    document.getElementById('btn-logout').onclick = () => {
      StorageModule.setUser('');
      this.setUserRole('');
      this.setUserPerms(null);
      inpUser.value = '';
      inpPass.value = '';
      appShell.classList.add('hidden');
      loginScreen.classList.remove('hidden');
    };
  }
};

window.AuthModule = AuthModule;
