/**
 * opsStorage.js — Part 2 Storage synced directly with Part 1 (StorageModule.loadData)
 * budgetItems (108) နှင့် hrRows (57) ကို လအလိုက် တိုက်ရိုက်ဆွဲယူပြီး
 * Save & Sync လုပ်လျှင် Part 1 ရဲ့ actuals[monthIndex] ကိုသာ Safe Update လုပ်သည်။
 */
const OpsStorage = {
  _cache: null,
  KEY: 'snv_fy27_monthly_ops_v3',

  _monthIndex(monthKey) {
    // '2027-01' -> 0 ... '2027-12' -> 11
    const parts = String(monthKey || '2027-01').split('-');
    const m = parseInt(parts[1], 10);
    if (isNaN(m) || m < 1 || m > 12) return 0;
    return m - 1;
  },

  _loadPart1() {
    if (typeof StorageModule !== 'undefined' && typeof StorageModule.loadData === 'function') {
      return StorageModule.loadData();
    }
    return null;
  },

  _extractItemsForMonth(monthKey) {
    const p1 = this._loadPart1();
    const mIdx = this._monthIndex(monthKey);
    const out = [];

    if (!p1) return out;

    // 1) budgetItems (108 items)
    if (Array.isArray(p1.budgetItems)) {
      p1.budgetItems.forEach((row, idx) => {
        if (!row) return;
        const code = String(row.code || '');
        const cat = String(row.category || '').toLowerCase();
        const isRev = cat.includes('rev') || /^r-?/i.test(code);
        const est = Array.isArray(row.targets) ? Number(row.targets[mIdx] || 0) : 0;
        const act = Array.isArray(row.actuals) ? Number(row.actuals[mIdx] || 0) : 0;

        out.push({
          id: row.id || `bi-${idx}`,
          source: 'budget',
          code,
          kind: isRev ? 'rev' : 'exp',
          desc: row.desc || row.name || '',
          bu: String(row.bu_id || row.bu || 'SUP').toUpperCase(),
          ccy: row.ccy === 'THB' ? 'THB' : 'MMK',
          est,
          act,
          fxRate: null,
          note: row.note || ''
        });
      });
    }

    // 2) hrRows (57 items) — HR Cost Summary tab အတွက်
    if (Array.isArray(p1.hrRows)) {
      p1.hrRows.forEach((row, idx) => {
        if (!row) return;
        const monthlyAmt = Array.isArray(row.monthly) ? Number(row.monthly[mIdx] || 0) : 0;
        out.push({
          id: row.id || `hr-${idx}`,
          source: 'hr',
          code: String(row.code || 'E-2.1.1'),
          kind: 'exp',
          desc: row.name ? `${row.name}${row.comp ? ' — ' + row.comp : ''}` : (row.comp || 'HR Cost'),
          bu: String(row.bu_id || row.bu || 'SUP').toUpperCase(),
          ccy: row.ccy === 'THB' ? 'THB' : 'MMK',
          est: monthlyAmt,
          act: monthlyAmt,
          fxRate: null,
          note: row.comp || ''
        });
      });
    }

    return out;
  },

  _loadAll() {
    if (this._cache) return this._cache;
    try {
      const raw = localStorage.getItem(this.KEY);
      this._cache = raw ? JSON.parse(raw) : { months: {} };
    } catch (_) {
      this._cache = { months: {} };
    }
    if (!this._cache.months) this._cache.months = {};
    return this._cache;
  },

  _saveAll() {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this._cache));
    } catch (_) {}
  },

  getMonthData(monthKey) {
    const all = this._loadAll();
    const existing = all.months[monthKey];

    // မရှိသေးလျှင် သို့မဟုတ် item အရေအတွက် နည်းနေလျှင် Part 1 မှ အပြည့်ပြန်ဆွဲမည်
    if (!existing || !Array.isArray(existing.items) || existing.items.length < 15) {
      all.months[monthKey] = {
        defaultFx: (window.OPS_CONFIG && window.OPS_CONFIG.DEFAULT_EST_FX) || 160,
        items: this._extractItemsForMonth(monthKey)
      };
      this._saveAll();
    }
    return all.months[monthKey];
  },

  setDefaultFx(monthKey, fx) {
    const m = this.getMonthData(monthKey);
    m.defaultFx = Number(fx) || 160;
    this._saveAll();
  },

  updateItem(monthKey, itemId, patch) {
    const m = this.getMonthData(monthKey);
    const target = m.items.find(i => String(i.id) === String(itemId));
    if (target) {
      Object.assign(target, patch);
      this._saveAll();
    }
  },

  addItem(monthKey, item) {
    const m = this.getMonthData(monthKey);
    m.items.push({
      id: item.id || `custom-${Date.now()}`,
      source: 'custom',
      code: item.code || 'E-2.3.99',
      kind: item.kind === 'rev' ? 'rev' : 'exp',
      desc: item.desc || 'New Budget Item',
      bu: String(item.bu || 'CS').toUpperCase(),
      ccy: item.ccy === 'THB' ? 'THB' : 'MMK',
      est: Number(item.est || 0),
      act: Number(item.act || 0),
      fxRate: item.fxRate ? Number(item.fxRate) : null,
      note: item.note || ''
    });
    this._saveAll();
  },

  saveAndSyncActuals(monthKey) {
    this._saveAll();
    const m = this.getMonthData(monthKey);
    const mIdx = this._monthIndex(monthKey);
    const p1 = this._loadPart1();

    if (p1 && Array.isArray(p1.budgetItems) && typeof StorageModule.saveData === 'function') {
      m.items.forEach(item => {
        if (item.source !== 'budget') return;
        const target = p1.budgetItems.find(b => String(b.id) === String(item.id));
        if (target && Array.isArray(target.actuals)) {
          target.actuals[mIdx] = Number(item.act || 0);
        }
      });
      // Part 1 targets များကို မထိခိုက်ဘဲ actuals သာ သိမ်းဆည်းမည်
      StorageModule.saveData(p1);
    }
  }
};

window.OpsStorage = OpsStorage;
