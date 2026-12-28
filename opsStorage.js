/**
 * opsStorage.js — Part 2 Storage + Safe Actuals Sync to Part 1
 * Part 1 estimates ကို မပြောင်းဘဲ actuals ကိုသာ သီးသန့် sync လုပ်သည်။
 */
const OpsStorage = {
  _cache: null,

  _defaultItems() {
    const base = [
      { id: 'rev-cs-1', code: 'R-1.5', kind: 'rev', desc: 'Screening Fee / Exam Fee', bu: 'CS', ccy: 'MMK', est: 0, act: 0, fxRate: null, note: '' },
      { id: 'exp-e1-1', code: 'E-1.1', kind: 'exp', desc: 'Lawyer Fee', bu: 'CS', ccy: 'MMK', est: 270000, act: 0, fxRate: null, note: '' },
      { id: 'exp-hr-1', code: 'E-2.1.1', kind: 'exp', desc: 'Salary - basic (BPO Team)', bu: 'BPO', ccy: 'MMK', est: 2500000, act: 0, fxRate: null, note: '' },
      { id: 'exp-hr-2', code: 'E-2.1.1', kind: 'exp', desc: 'Salary - basic (CS Team)', bu: 'CS', ccy: 'MMK', est: 1700000, act: 0, fxRate: null, note: '' },
      { id: 'exp-hr-3', code: 'E-2.1.1', kind: 'exp', desc: 'Salary - basic (Supporting)', bu: 'SUP', ccy: 'MMK', est: 3350000, act: 0, fxRate: null, note: '' },
      { id: 'exp-sup-1', code: 'E-2.3.11', kind: 'exp', desc: 'Electric Bill (MM Supporting)', bu: 'SUP', ccy: 'MMK', est: 400000, act: 0, fxRate: null, note: '100% Cash' },
      { id: 'exp-th-1', code: 'E-2.3.5', kind: 'exp', desc: 'Office Internet (TH Supporting)', bu: 'SUP', ccy: 'THB', est: 12000, act: 0, fxRate: null, note: 'Per-item FX supported' }
    ];

    if (window.SEED_DATA && Array.isArray(window.SEED_DATA.items) && window.SEED_DATA.items.length > 0) {
      return window.SEED_DATA.items.map((row, idx) => ({
        id: row.id || `seed-${idx}`,
        code: row.code || row.budgetNo || `E-2.3.${idx + 1}`,
        kind: row.kind === 'rev' || row.type === 'rev' ? 'rev' : 'exp',
        desc: row.desc || row.name || row.description || 'Budget Item',
        bu: row.bu || 'SUP',
        ccy: row.ccy === 'THB' ? 'THB' : 'MMK',
        est: Number(row.est || row.budget || 0),
        act: 0,
        fxRate: null,
        note: row.note || ''
      }));
    }
    return base;
  },

  _loadAll() {
    if (this._cache) return this._cache;
    try {
      const raw = localStorage.getItem(OPS_CONFIG.STORAGE_KEY);
      this._cache = raw ? JSON.parse(raw) : { months: {} };
    } catch (_) {
      this._cache = { months: {} };
    }
    if (!this._cache.months) this._cache.months = {};
    return this._cache;
  },

  _saveAll() {
    try {
      localStorage.setItem(OPS_CONFIG.STORAGE_KEY, JSON.stringify(this._cache));
    } catch (_) {}
  },

  getMonthData(monthKey) {
    const all = this._loadAll();
    if (!all.months[monthKey]) {
      all.months[monthKey] = {
        defaultFx: OPS_CONFIG.DEFAULT_EST_FX,
        items: this._defaultItems()
      };
      this._saveAll();
    }
    return all.months[monthKey];
  },

  setDefaultFx(monthKey, fx) {
    const m = this.getMonthData(monthKey);
    m.defaultFx = Number(fx) || OPS_CONFIG.DEFAULT_EST_FX;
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
      code: item.code || 'E-2.3.99',
      kind: item.kind === 'rev' ? 'rev' : 'exp',
      desc: item.desc || 'New Budget Item',
      bu: item.bu || 'CS',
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
    // Part 1 state ရှိလျှင် actuals map ကိုသာ update လုပ်ပြီး estimates ကို မထိခိုက်ပါ
    if (window.appState && window.appState.part1Actuals) {
      window.appState.part1Actuals[monthKey] = m.items.reduce((acc, item) => {
        const fx = item.ccy === 'THB' ? Number(item.fxRate || m.defaultFx || OPS_CONFIG.DEFAULT_EST_FX) : 1;
        acc[item.code] = (acc[item.code] || 0) + Number(item.act || 0) * fx;
        return acc;
      }, {});
    }
  }
};

window.OpsStorage = OpsStorage;
