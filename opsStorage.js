/* =====================================================================
 * OPS STORAGE MODULE (js/opsStorage.js)
 * Separate Storage for Part 2 (Does NOT mutate Part 1 Estimates)
 * Actuals are synced into Part 1 ONLY when user clicks "Save & Sync Actuals"
 * ===================================================================== */
const OpsStorageModule = {
  createSeedFromPart1(part1State) {
    const estFx = Number(part1State?.settings?.estimateFx) || OpsConfigModule.ESTIMATE_FX;
    const z12 = () => Array(12).fill(0);
    const n12 = () => Array(12).fill(null);

    // Clone Part 1 budget lines into Part 2 working copy (separate object references)
    const lines = (part1State?.budgetItems || []).map(it => {
      let opsBu = it.bu_id;
      if (it.category === 'Shared Supporting (50:50)') {
        const isThai = it.ccy === 'THB' || /thailand|thai/i.test(it.desc);
        opsBu = isThai ? 'TH SUP' : 'MM SUP';
      }
      return {
        id: it.id,
        part1Id: it.id,
        bu: opsBu,
        code: it.code,
        cat: it.category === 'Revenue' ? 'Revenue' : 'Expense',
        desc: it.desc,
        ccy: it.ccy,
        est: Array.isArray(it.targets) ? [...it.targets] : z12(),
        act: Array.isArray(it.actuals) ? [...it.actuals] : z12(),
        customFx: n12(),
        isNew: false
      };
    });

    return {
      meta: { updatedAt: new Date().toISOString(), updatedBy: 'System' },
      defaultActualFx: Array(12).fill(estFx),
      lines
    };
  },

  load(part1State) {
    try {
      const raw = localStorage.getItem(OpsConfigModule.OPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.lines)) return parsed;
      }
    } catch (e) {
      console.warn('OpsStorage load error:', e);
    }
    return this.createSeedFromPart1(part1State);
  },

  save(opsState, user) {
    try {
      opsState.meta = {
        updatedAt: new Date().toISOString(),
        updatedBy: user || 'admin'
      };
      localStorage.setItem(OpsConfigModule.OPS_STORAGE_KEY, JSON.stringify(opsState));
    } catch (e) {
      console.warn('OpsStorage save error:', e);
    }
  },

  /**
   * Sync ONLY Actual numbers from Part 2 -> Part 1.
   * Part 1 Estimates (targets) are NEVER modified.
   */
  syncActualsToPart1(opsState, part1State, monthIdx) {
    if (!part1State || !Array.isArray(part1State.budgetItems)) return 0;
    let syncedCount = 0;

    opsState.lines.forEach(line => {
      if (!line.part1Id) return; // Ad-hoc Part 2 line stays in Part 2 unless mapped
      const p1Item = part1State.budgetItems.find(x => x.id === line.part1Id);
      if (p1Item && Array.isArray(p1Item.actuals)) {
        p1Item.actuals[monthIdx] = Number(line.act[monthIdx]) || 0;
        syncedCount++;
      }
    });

    return syncedCount;
  }
};
