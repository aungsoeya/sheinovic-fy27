/**
 * opsStorage.js — Part 2: Monthly Ops Storage & Sync Engine
 * - Manages snv_fy27_monthly_ops_v6 in localStorage (with in-memory cache)
 * - Preserves `createdBy` metadata on custom budget lines (+ Budget No.)
 * - Supports addItem, updateItem, deleteItem, addEntry, deleteEntry, setDefaultFx, saveAndSyncActuals
 */
const OpsStorage = {
  _cache: null,

  getStorageKey() {
    return (window.OPS_CONFIG && window.OPS_CONFIG.STORAGE_KEY) || 'snv_fy27_monthly_ops_v6';
  },

  loadAll() {
    if (this._cache) return this._cache;
    try {
      const raw = localStorage.getItem(this.getStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (!parsed.months) parsed.months = {};
          this._cache = parsed;
          return this._cache;
        }
      }
    } catch (e) {
      console.warn('OpsStorage.loadAll parse error:', e);
    }
    this._cache = { months: {} };
    return this._cache;
  },

  save(data) {
    const payload = data || this._cache || { months: {} };
    this._cache = payload;
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(payload));
    } catch (e) {
      console.warn('OpsStorage.save error:', e);
    }
  },

  getDefaultEstFx() {
    return (
      Number(window.AppModule?.state?.settings?.estimateFx) ||
      Number(window.OPS_CONFIG?.DEFAULT_EST_FX) ||
      160
    );
  },

  getMonthIndex(monthKey) {
    const parts = String(monthKey || '2027-01').split('-');
    const m = parseInt(parts[1], 10);
    if (isNaN(m) || m < 1 || m > 12) return 0;
    return m - 1;
  },

  _seedMonthFromPart1(monthKey) {
    const mIdx = this.getMonthIndex(monthKey);
    const estFx = this.getDefaultEstFx();
    const state = window.AppModule?.state || {};
    const budgetItems = Array.isArray(state.budgetItems) ? state.budgetItems : [];
    const hrRows = Array.isArray(state.hrRows) ? state.hrRows : [];
    const isThbConv = (it) => it.sheet === 'mya' && /thailand|thai|mmk eq\./i.test(it.desc || '');

    const items = [];

    budgetItems.forEach(it => {
      const rawEst = Number(it.targets?.[mIdx]) || 0;
      const rawAct = Number(it.actuals?.[mIdx]) || 0;
      const conv = isThbConv(it);
      const ccy = conv ? 'THB' : (it.ccy || 'MMK');
      const est = conv ? Math.round(rawEst / estFx) : rawEst;
      const act = conv ? Math.round(rawAct / estFx) : rawAct;

      items.push({
        id: it.id,
        source: 'part1',
        sourceIds: [it.id],
        convertedFromMmkEq: conv,
        code: it.code || '',
        desc: it.desc || '',
        bu: it.bu_id || it.bu || 'CS',
        ccy,
        kind: it.category === 'Revenue' ? 'rev' : 'exp',
        est,
        act,
        entries: [],
        fxRate: null,
        note: conv ? `Auto-from Part 1 (÷${estFx}, 100%)` : ''
      });
    });

    hrRows.forEach(r => {
      const amt = Number(r.monthly?.[mIdx]) || 0;
      items.push({
        id: `hr-${r.id}`,
        source: 'hr',
        sourceIds: [r.id],
        convertedFromMmkEq: false,
        code: r.code || 'E-2.1.1',
        desc: `${r.name || ''} — ${r.comp || ''}`.trim(),
        bu: r.bu_id || 'SUP',
        ccy: r.ccy === 'THB' ? 'THB' : 'MMK',
        kind: 'exp',
        est: amt,
        act: amt,
        entries: [],
        note: ''
      });
    });

    return {
      defaultFx: Number(state.settings?.actualFx?.[mIdx]) || estFx,
      items
    };
  },

  getMonthData(monthKey) {
    const db = this.loadAll();
    if (!db.months[monthKey] || !Array.isArray(db.months[monthKey].items) || db.months[monthKey].items.length === 0) {
      db.months[monthKey] = this._seedMonthFromPart1(monthKey);
      this.save(db);
    }
    return db.months[monthKey];
  },

  setDefaultFx(monthKey, fx) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    mData.defaultFx = Number(fx) || this.getDefaultEstFx();
    this.save(db);
    return mData;
  },

  addItem(monthKey, item = {}) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    const newItem = {
      id: item.id || `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      source: 'custom',
      sourceIds: [],
      convertedFromMmkEq: false,
      code: String(item.code || '').trim(),
      desc: String(item.desc || '').trim(),
      bu: String(item.bu || 'CS').toUpperCase(),
      ccy: String(item.ccy || 'MMK').toUpperCase(),
      kind: item.kind === 'rev' ? 'rev' : 'exp',
      est: Number(item.est || 0),
      act: Number(item.act || 0),
      entries: Array.isArray(item.entries) ? item.entries : [],
      fxRate: item.fxRate ?? null,
      note: String(item.note || '').trim(),
      createdBy: String(item.createdBy || '').trim().toLowerCase()
    };
    mData.items.push(newItem);
    this.save(db);
    return newItem;
  },

  updateItem(monthKey, itemId, patch = {}) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    const target = mData.items.find(i => String(i.id) === String(itemId));
    if (!target) return null;
    Object.assign(target, patch);
    this.save(db);
    return target;
  },

  deleteItem(monthKey, itemId) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    const before = mData.items.length;
    mData.items = mData.items.filter(i => String(i.id) !== String(itemId));
    this.save(db);
    return before - mData.items.length;
  },

  addEntry(monthKey, itemId, entry = {}) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    const target = mData.items.find(i => String(i.id) === String(itemId));
    if (!target) return null;

    if (!Array.isArray(target.entries)) target.entries = [];
    const newEntry = {
      id: `ent-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: entry.date || `${monthKey}-01`,
      amount: Number(entry.amount || 0),
      note: String(entry.note || '').trim()
    };
    target.entries.push(newEntry);
    target.act = target.entries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    this.save(db);
    return newEntry;
  },

  deleteEntry(monthKey, itemId, entryId) {
    const db = this.loadAll();
    const mData = this.getMonthData(monthKey);
    const target = mData.items.find(i => String(i.id) === String(itemId));
    if (!target || !Array.isArray(target.entries)) return null;

    target.entries = target.entries.filter(e => String(e.id) !== String(entryId));
    target.act = target.entries.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    this.save(db);
    return target;
  },

  saveAndSyncActuals(monthKey) {
    const mData = this.getMonthData(monthKey);
    const mIdx = this.getMonthIndex(monthKey);
    const fx = Number(mData.defaultFx) || this.getDefaultEstFx();
    const state = window.AppModule?.state;

    if (state && Array.isArray(state.budgetItems)) {
      mData.items.forEach(item => {
        if (item.source === 'hr') return;
        const p1 = state.budgetItems.find(b => String(b.id) === String(item.id));
        if (!p1) return;
        if (!Array.isArray(p1.actuals)) p1.actuals = Array(12).fill(0);

        if (item.convertedFromMmkEq) {
          const itemFx = Number(item.fxRate) || fx;
          p1.actuals[mIdx] = Math.round((Number(item.act) || 0) * itemFx);
        } else {
          p1.actuals[mIdx] = Number(item.act) || 0;
        }
      });

      if (!state.settings) state.settings = {};
      if (!Array.isArray(state.settings.actualFx) || state.settings.actualFx.length !== 12) {
        state.settings.actualFx = Array(12).fill(this.getDefaultEstFx());
      }
      state.settings.actualFx[mIdx] = fx;

      if (typeof window.AppModule.saveAndToast === 'function') {
        window.AppModule.saveAndToast(`${monthKey} Actual များကို Part 1 သို့ Sync လုပ်ပြီးပါပြီ။`);
      }
    }

    this.save();
  }
};

window.OpsStorage = OpsStorage;
