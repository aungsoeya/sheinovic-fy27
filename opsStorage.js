/**
 * opsStorage.js — Part 2 Cash Budget Storage (Synced with Part 1 StorageModule.loadData)
 * v6 + Transaction Ledger:
 * 1) MMK (Myanmar) items: (50%) CS + BPO နှစ်ကြောင်းကို SUP (100%) တစ်ကြောင်းတည်း ပေါင်းပြသည်။
 * 2) Thailand (MMK eq.) items: Default FX (160) ဖြင့် ÷ 160 ပြန်စားပြီး ccy: 'THB' အဖြစ် ပြောင်းသည်။
 *    - (50%) ပါသော Thai Supporting items များကို bu: 'SUP' အဖြစ် သီးသန့်ခွဲထုတ်ပြီး
 *      7. TH Supporting နှင့် 2. TH Master တွင် အလိုအလျောက် ပြသပေးသည်။
 * 3) Item တိုင်းတွင် entries: [{ id, date, amount, note }] ဖြင့် မှတ်တမ်းသိမ်းပြီး
 *    act ကို entries စုစုပေါင်း (Auto-Sum) အဖြစ် အလိုအလျောက် တွက်ချက်ပေးသည်။
 * 4) Save & Sync Actuals နှိပ်လျှင် THB items များကို × fxRate ပြန်မြှောက်ပြီး၊
 *    merged items များကို 50/50 ပြန်ခွဲကာ Part 1 actuals[mIdx] တစ်ခုတည်းကိုသာ Safe Update လုပ်သည်။
 */
const OpsStorage = {
  _cache: null,
  KEY: 'snv_fy27_monthly_ops_v6',

  _monthIndex(monthKey) {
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

  _isEquivalentItem(desc) {
    return /eq\.|equivalent/i.test(String(desc || ''));
  },

  _isThailandSupportingEq(desc) {
    const d = String(desc || '');
    return this._isEquivalentItem(d) && /thai|thailand/i.test(d);
  },

  _isHalfAllocatedItem(desc) {
    return /\(\s*(?:[^)]*,\s*)?50\%(?:\s*,[^)]*)?\)/i.test(String(desc || ''));
  },

  _cleanDesc(desc) {
    return String(desc || '')
      .replace(/,\s*50%\s*,\s*MMK eq\.\s*\)/i, ')')
      .replace(/\(\s*50\%\s*,\s*MMK eq\.\s*\)/i, '')
      .replace(/\(\s*MMK eq\.\s*\)/i, '')
      .replace(/,\s*50%\s*\)/i, ')')
      .replace(/\(\s*50\%\s*\)/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  },

  _ensureEntries(item, monthKey) {
    if (!Array.isArray(item.entries)) {
      item.entries = [];
      const existingAct = Number(item.act || 0);
      if (existingAct !== 0) {
        item.entries.push({
          id: `init-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          date: `${monthKey || '2027-01'}-01`,
          amount: existingAct,
          note: 'Existing balance'
        });
      }
    }
    return item.entries;
  },

  _extractItemsForMonth(monthKey, defaultFx = 160) {
    const p1 = this._loadPart1();
    const mIdx = this._monthIndex(monthKey);
    const fx = Number(defaultFx) || 160;
    const out = [];

    if (!p1) return out;

    // 1) budgetItems (108 items)
    if (Array.isArray(p1.budgetItems)) {
      const mergedMap = new Map();

      p1.budgetItems.forEach((row, idx) => {
        if (!row) return;
        const code = String(row.code || '').trim();
        const rawDesc = String(row.desc || row.name || '').trim();
        const cat = String(row.category || '').toLowerCase();
        const isRev = cat.includes('rev') || /^r-?/i.test(code);
        const isHalf = this._isHalfAllocatedItem(rawDesc);

        let ccy = row.ccy === 'THB' ? 'THB' : 'MMK';
        let bu = String(row.bu_id || row.bu || 'SUP').toUpperCase();
        let est = Array.isArray(row.targets) ? Number(row.targets[mIdx] || 0) : 0;
        let act = Array.isArray(row.actuals) ? Number(row.actuals[mIdx] || 0) : 0;
        let convertedFromMmkEq = false;

        // Thailand Supporting (MMK eq.) ဖြစ်ပါက THB အဖြစ် ÷ 160 ပြန်ပြောင်းမည်
        if (this._isEquivalentItem(rawDesc)) {
          if (this._isThailandSupportingEq(rawDesc)) {
            est = Math.round(est / fx);
            act = Math.round(act / fx);
            ccy = 'THB';
            convertedFromMmkEq = true;
            if (isHalf) {
              bu = 'SUP';
            }
          } else {
            return;
          }
        }

        // 50% Supporting item (MMK ရော TH eq. ပါ) ကို SUP (100%) တစ်ကြောင်းတည်း ပေါင်းမည်
        if (isHalf && !isRev) {
          const cleanDesc = this._cleanDesc(rawDesc);
          const key = `${ccy}|${code}|${cleanDesc.toLowerCase()}`;

          if (mergedMap.has(key)) {
            const existing = mergedMap.get(key);
            existing.est += est;
            existing.act += act;
            existing.sourceIds.push(row.id);
            if (existing.act !== 0) {
              existing.entries = [{
                id: `init-${existing.id}`,
                date: `${monthKey}-01`,
                amount: existing.act,
                note: 'Synced from Part 1'
              }];
            }
          } else {
            const mergedItem = {
              id: `merged-${ccy}-${code}-${mergedMap.size}`,
              source: 'budget',
              sourceIds: [row.id],
              convertedFromMmkEq,
              code,
              kind: 'exp',
              desc: cleanDesc,
              bu: 'SUP',
              ccy,
              est,
              act,
              entries: act !== 0 ? [{
                id: `init-m-${mergedMap.size}`,
                date: `${monthKey}-01`,
                amount: act,
                note: 'Synced from Part 1'
              }] : [],
              fxRate: null,
              note: convertedFromMmkEq ? `Auto-from Part 1 (÷${fx}, 100%)` : 'Combined 100% (CS+BPO)'
            };
            mergedMap.set(key, mergedItem);
            out.push(mergedItem);
          }
          return;
        }

        // Regular item
        out.push({
          id: row.id || `bi-${idx}`,
          source: 'budget',
          sourceIds: [row.id],
          convertedFromMmkEq,
          code,
          kind: isRev ? 'rev' : 'exp',
          desc: convertedFromMmkEq ? this._cleanDesc(rawDesc) : rawDesc,
          bu,
          ccy,
          est,
          act,
          entries: act !== 0 ? [{
            id: `init-${row.id || idx}`,
            date: `${monthKey}-01`,
            amount: act,
            note: 'Synced from Part 1'
          }] : [],
          fxRate: null,
          note: convertedFromMmkEq ? `Auto-from Part 1 (÷${fx})` : (row.note || '')
        });
      });
    }

    // 2) hrRows (57 items) — HR Cost Summary tab (Admin Only) အတွက် သီးသန့်
    if (Array.isArray(p1.hrRows)) {
      p1.hrRows.forEach((row, idx) => {
        if (!row) return;
        const monthlyAmt = Array.isArray(row.monthly) ? Number(row.monthly[mIdx] || 0) : 0;
        out.push({
          id: row.id || `hr-${idx}`,
          source: 'hr',
          sourceIds: [row.id],
          convertedFromMmkEq: false,
          code: String(row.code || 'E-2.1.1'),
          kind: 'exp',
          desc: row.name ? `${row.name}${row.comp ? ' — ' + row.comp : ''}` : (row.comp || 'HR Cost'),
          bu: String(row.bu_id || row.bu || 'SUP').toUpperCase(),
          ccy: row.ccy === 'THB' ? 'THB' : 'MMK',
          est: monthlyAmt,
          act: monthlyAmt,
          entries: [],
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
    const defaultFx = (window.OPS_CONFIG && window.OPS_CONFIG.DEFAULT_EST_FX) || 160;

    if (!existing || !Array.isArray(existing.items) || existing.items.length < 10) {
      all.months[monthKey] = {
        defaultFx,
        items: this._extractItemsForMonth(monthKey, defaultFx)
      };
      this._saveAll();
    } else {
      // Existing items များတွင် entries array မပါသေးပါက အလိုအလျောက် ဖြည့်ပေးမည်
      existing.items.forEach(item => this._ensureEntries(item, monthKey));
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

  addEntry(monthKey, itemId, entry) {
    const m = this.getMonthData(monthKey);
    const target = m.items.find(i => String(i.id) === String(itemId));
    if (!target) return null;

    this._ensureEntries(target, monthKey);
    const amount = Number(entry.amount || 0);
    if (!amount || isNaN(amount)) return target;

    target.entries.push({
      id: `ent-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      date: entry.date || `${monthKey}-01`,
      amount,
      note: String(entry.note || '').trim()
    });
    target.act = target.entries.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    this._saveAll();
    return target;
  },

  deleteEntry(monthKey, itemId, entryId) {
    const m = this.getMonthData(monthKey);
    const target = m.items.find(i => String(i.id) === String(itemId));
    if (!target) return null;

    this._ensureEntries(target, monthKey);
    target.entries = target.entries.filter(e => String(e.id) !== String(entryId));
    target.act = target.entries.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    this._saveAll();
    return target;
  },

  addItem(monthKey, item) {
    const m = this.getMonthData(monthKey);
    m.items.push({
      id: item.id || `custom-${Date.now()}`,
      source: 'custom',
      sourceIds: [],
      convertedFromMmkEq: false,
      code: item.code || 'E-2.3.99',
      kind: item.kind === 'rev' ? 'rev' : 'exp',
      desc: item.desc || 'New Budget Item',
      bu: String(item.bu || 'CS').toUpperCase(),
      ccy: item.ccy === 'THB' ? 'THB' : 'MMK',
      est: Number(item.est || 0),
      act: Number(item.act || 0),
      entries: [],
      fxRate: item.fxRate ? Number(item.fxRate) : null,
      note: item.note || ''
    });
    this._saveAll();
  },

  saveAndSyncActuals(monthKey) {
    this._saveAll();
    const m = this.getMonthData(monthKey);
    const mIdx = this._monthIndex(monthKey);
    const defaultFx = Number(m.defaultFx || 160);
    const p1 = this._loadPart1();

    if (p1 && Array.isArray(p1.budgetItems) && typeof StorageModule.saveData === 'function') {
      m.items.forEach(item => {
        if (item.source !== 'budget') return;
        const ids = Array.isArray(item.sourceIds) && item.sourceIds.length ? item.sourceIds : [item.id];
        const fx = Number(item.fxRate || defaultFx);
        const syncTotal = item.convertedFromMmkEq
          ? Math.round(Number(item.act || 0) * fx)
          : Number(item.act || 0);

        if (ids.length === 1) {
          const target = p1.budgetItems.find(b => String(b.id) === String(ids[0]));
          if (target && Array.isArray(target.actuals)) {
            target.actuals[mIdx] = syncTotal;
          }
        } else {
          const baseShare = Math.floor(syncTotal / ids.length);
          const remainder = syncTotal - baseShare * ids.length;
          ids.forEach((srcId, i) => {
            const target = p1.budgetItems.find(b => String(b.id) === String(srcId));
            if (target && Array.isArray(target.actuals)) {
              target.actuals[mIdx] = baseShare + (i === 0 ? remainder : 0);
            }
          });
        }
      });

      StorageModule.saveData(p1);
    }
  }
};

window.OpsStorage = OpsStorage;
