/**
 * opsStorage.js — Part 2 Cash Budget Storage (Synced with Part 1 StorageModule.loadData)
 * 1) MMK (Myanmar) items: (50%) CS + BPO နှစ်ကြောင်းကို SUP (100%) တစ်ကြောင်းတည်း ပေါင်းပြသည်။
 * 2) Thailand (MMK eq.) items: Default FX (160) ဖြင့် ÷ 160 ပြန်စားပြီး THB အဖြစ်
 *    7. TH Supporting / 2. TH Master တွင် အလိုအလျောက် ပြသပေးသည်။
 * 3) Save & Sync Actuals နှိပ်လျှင် THB items များကို × fxRate ပြန်မြှောက်ပြီး၊
 *    merged items များကို 50/50 ပြန်ခွဲကာ Part 1 actuals[mIdx] တစ်ခုတည်းကိုသာ Safe Update လုပ်သည်။
 */
const OpsStorage = {
  _cache: null,
  KEY: 'snv_fy27_monthly_ops_v5',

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
    return /\(\s*(?:[^)]*,\s*)?50%\s*\)/i.test(String(desc || ''));
  },

  _cleanDesc(desc) {
    return String(desc || '')
      .replace(/,\s*50%\s*,\s*MMK eq\.\s*\)/i, ')')
      .replace(/\(\s*50%\s*,\s*MMK eq\.\s*\)/i, '')
      .replace(/\(\s*MMK eq\.\s*\)/i, '')
      .replace(/,\s*50%\s*\)/i, ')')
      .replace(/\(\s*50%\s*\)/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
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
            if (this._isHalfAllocatedItem(rawDesc)) {
              bu = 'SUP';
            }
          } else {
            // တခြား eq. items များကို Cash Budget တွင် နှစ်ခါမပေါင်းအောင် ဖယ်ထုတ်မည်
            return;
          }
        }

        // 50% Supporting item (MMK ရော TH eq. ပါ) ကို 100% တစ်ကြောင်းတည်း ပေါင်းမည်
        if (this._isHalfAllocatedItem(rawDesc) && !isRev) {
          const cleanDesc = this._cleanDesc(rawDesc);
          const key = `${ccy}|${code}|${cleanDesc.toLowerCase()}`;

          if (mergedMap.has(key)) {
            const existing = mergedMap.get(key);
            existing.est += est;
            existing.act += act;
            existing.sourceIds.push(row.id);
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
      sourceIds: [],
      convertedFromMmkEq: false,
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
    const defaultFx = Number(m.defaultFx || 160);
    const p1 = this._loadPart1();

    if (p1 && Array.isArray(p1.budgetItems) && typeof StorageModule.saveData === 'function') {
      m.items.forEach(item => {
        if (item.source !== 'budget') return;
        const ids = Array.isArray(item.sourceIds) && item.sourceIds.length ? item.sourceIds : [item.id];
        const fx = Number(item.fxRate || defaultFx);
        // Part 1 တွင် MMK eq. အဖြစ် သိမ်းထားသော item ဖြစ်ပါက × fx ပြန်မြှောက်၍ Sync လုပ်မည်
        const syncTotal = item.convertedFromMmkEq
          ? Math.round(Number(item.act || 0) * fx)
          : Number(item.act || 0);

        if (ids.length === 1) {
          const target = p1.budgetItems.find(b => String(b.id) === String(ids[0]));
          if (target && Array.isArray(target.actuals)) {
            target.actuals[mIdx] = syncTotal;
          }
        } else {
          // Merged 100% -> 50/50 ပြန်ခွဲ၍ ပို့မည်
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
