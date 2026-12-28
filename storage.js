/* =====================================================================
- 3. STORAGE MODULE (js/storage.js)
- Cloud Storage (Firebase Firestore) + Real-time Sync (Part 1 & Part 2)
- ===================================================================== */
const StorageModule = {
  db: null,
  auth: null,
  appId: typeof __app_id !== 'undefined' ? __app_id : 'sheinovic-fy27',
  docRef: null,
  opsDocRef: null,
  userReady: false,

  setCloudStatus(text, cls) {
    const el = document.getElementById('cloud-status');
    if (!el) return;
    el.textContent = text;
    el.className = 'text-[11px] font-semibold ' + cls;
  },

  async initCloud(onRemoteUpdate) {
    try {
      if (!window._CloudSDK) {
        this.setCloudStatus('💾 Local Mode', 'text-amber-300');
        return false;
      }
      const { initializeApp, getAuth, signInAnonymously, signInWithCustomToken, getFirestore, doc, onSnapshot } = window._CloudSDK;
      const firebaseConfig = typeof __firebase_config !== 'undefined'
        ? JSON.parse(__firebase_config)
        : ConfigModule.DEFAULT_FIREBASE_CONFIG;

      const app = initializeApp(firebaseConfig);
      this.auth = getAuth(app);
      this.db = getFirestore(app);

      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(this.auth, __initial_auth_token);
      } else {
        await signInAnonymously(this.auth);
      }
      if (!this.auth.currentUser) return false;
      this.userReady = true;

      // Part 1 Document
      this.docRef = doc(this.db, 'artifacts', this.appId, 'public', 'data', 'snv_fy27', 'main');
      // Part 2 Document (Monthly Ops & Transaction Ledger v6)
      this.opsDocRef = doc(this.db, 'artifacts', this.appId, 'public', 'data', 'snv_fy27', 'ops_v6');

      // Listen: Part 1
      onSnapshot(
        this.docRef,
        (snap) => {
          this.setCloudStatus('☁️ Cloud Synced', 'text-emerald-400');
          if (snap.exists()) {
            const payload = snap.data();
            if (payload && payload.jsonData) {
              try {
                const parsed = JSON.parse(payload.jsonData);
                if (typeof onRemoteUpdate === 'function') onRemoteUpdate(parsed);
              } catch (e) {}
            }
          }
        },
        (err) => {
          console.error('Cloud sync error (Part 1):', err);
          this.setCloudStatus('⚠️ Offline', 'text-rose-400');
        }
      );

      // Listen: Part 2 (Ops Ledger v6)
      onSnapshot(
        this.opsDocRef,
        (snap) => {
          if (snap.exists()) {
            const payload = snap.data();
            if (payload && payload.jsonData && window.OpsStorage && typeof window.OpsStorage.applyRemoteData === 'function') {
              try {
                const parsedOps = JSON.parse(payload.jsonData);
                window.OpsStorage.applyRemoteData(parsedOps);
              } catch (e) {}
            }
          }
        },
        (err) => {
          console.error('Cloud sync error (Part 2 ops_v6):', err);
        }
      );

      return true;
    } catch (e) {
      this.setCloudStatus('💾 Local Mode', 'text-amber-300');
      return false;
    }
  },

  loadData() {
    return SeedDataModule.getDefaultData();
  },

  async saveData(data, username, actionDesc = '') {
    const nowStr = new Date().toLocaleString('en-GB');
    const actionText = actionDesc || data.meta?.lastAction || 'ဒေတာများကို အပ်ဒိတ်ပြုလုပ်ခဲ့သည်';
    data.meta = {
      lastUpdatedBy: username || 'Unknown',
      lastUpdatedAt: nowStr,
      lastAction: actionText
    };
    // Activity Log History (နောက်ဆုံး ၁၀၀ ကြောင်းအထိ သိမ်းဆည်းရန်)
    if (!Array.isArray(data.activityLogs)) data.activityLogs = [];
    data.activityLogs.unshift({
      user: data.meta.lastUpdatedBy,
      action: actionText,
      time: nowStr
    });
    if (data.activityLogs.length > 100) data.activityLogs = data.activityLogs.slice(0, 100);
    if (this.userReady && this.docRef && window._CloudSDK) {
      try {
        this.setCloudStatus('⏳ Saving...', 'text-amber-300');
        await window._CloudSDK.setDoc(this.docRef, {
          jsonData: JSON.stringify(data),
          updatedBy: data.meta.lastUpdatedBy,
          updatedAt: data.meta.lastUpdatedAt
        });
        this.setCloudStatus('☁️ Cloud Synced', 'text-emerald-400');
      } catch (e) {
        this.setCloudStatus('⚠️ Save Failed', 'text-rose-400');
      }
    }
  },

  async saveOpsData(opsObj) {
    if (this.userReady && this.opsDocRef && window._CloudSDK) {
      try {
        this.setCloudStatus('⏳ Syncing Ops...', 'text-amber-300');
        await window._CloudSDK.setDoc(this.opsDocRef, {
          jsonData: JSON.stringify(opsObj),
          updatedBy: this.getUser() || 'Unknown',
          updatedAt: new Date().toLocaleString('en-GB')
        });
        this.setCloudStatus('☁️ Cloud Synced', 'text-emerald-400');
      } catch (e) {
        console.error('Ops cloud save error:', e);
        this.setCloudStatus('⚠️ Save Failed', 'text-rose-400');
      }
    }
  },

  async resetData(username) {
    const fresh = SeedDataModule.getDefaultData();
    await this.saveData(fresh, username);
    return fresh;
  },

  getUser() {
    try { return sessionStorage.getItem(ConfigModule.USER_KEY) || ''; } catch (e) { return ''; }
  },
  setUser(name) {
    try {
      if (name) sessionStorage.setItem(ConfigModule.USER_KEY, name);
      else sessionStorage.removeItem(ConfigModule.USER_KEY);
    } catch (e) {}
  }
};
