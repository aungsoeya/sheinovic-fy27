/* =====================================================================
 * 6. AUTH MODULE (js/auth.js)
 * Username & Password Login Gate (Same Role for All Users)
 * ===================================================================== */
const AuthModule = {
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

    const showApp = (user) => {
      loginScreen.classList.add('hidden');
      appShell.classList.remove('hidden');
      document.getElementById('active-user-badge').textContent = '👤 ' + user;
      onLoginSuccess(user);
    };

    const currentUser = StorageModule.getUser();
    if (currentUser) {
      showApp(currentUser);
    } else {
      loginScreen.classList.remove('hidden');
      appShell.classList.add('hidden');
    }

    const attemptLogin = () => {
      const name = inpUser.value.trim().toLowerCase();
      const pass = inpPass.value;
      const users = (typeof getUsers === 'function' ? getUsers() : null) || ConfigModule.USERS;
      if (!name || !pass || users[name] !== pass) {
        err.textContent = 'Username သို့မဟုတ် Password မှားယွင်းနေပါသည်။';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      StorageModule.setUser(name);
      showApp(name);
    };

    document.getElementById('btn-login').onclick = attemptLogin;
    inpUser.onkeydown = (e) => { if (e.key === 'Enter') inpPass.focus(); };
    inpPass.onkeydown = (e) => { if (e.key === 'Enter') attemptLogin(); };

    document.getElementById('btn-logout').onclick = () => {
      StorageModule.setUser('');
      inpUser.value = '';
      inpPass.value = '';
      appShell.classList.add('hidden');
      loginScreen.classList.remove('hidden');
    };
  }
};
