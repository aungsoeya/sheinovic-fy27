/**
 * opsViews.js — Part 2: Monthly Ops & Budget Master (Separate MMK / THB Columns)
 * - Currency Separation: MMK နှင့် THB ကို FX convert မလုပ်ဘဲ သီးသန့်ကော်လံများဖြင့် ခွဲပြသည်။
 * - Per-User Permissions: AuthModule.getUserPerms() အလိုက် Tab များ၊ MMK/THB၊
 *   Revenue၊ Salary (E-2.1.1 / E-2.1.2)၊ FX Edit နှင့် Excel Export ခွင့်တို့ကို ထိန်းချုပ်သည်။
 * - + Budget No. Modal: Revenue (R-xxx) / Expense (E-xxx) ရွေးထည့်နိုင်ပြီး Duplicate Check & createdBy ပါဝင်သည်။
 * - Delete Budget Line: ညာဘက်အစွန်ဆုံး Delete ကော်လံတွင် ထားရှိပြီး super_admin သည် အကုန်ဖျက်ခွင့်ရှိကာ
 *   သာမန် user သည် ကိုယ်တိုင်ထည့်ထားသော လိုင်းကိုသာ ဖျက်ခွင့်ရှိသည်။
 * - Actual column: Transaction Ledger Modal (+ Add / Delete) ဖြင့် Auto-Sum တွက်ချက်ပေးသည်။
 * - Natural Code Sorting: Budget No. များကို ဂဏန်းအစဉ်အတိုင်း (E-2.3.5 -> E-2.3.11 -> E-2.3.12) စီပေးသည်။
 * - 9. HR Cost Summary: BU filter buttons (All / BPO / CS / etc.) + Native Currency only
 * - Export Excel: Styled .xlsx via ExcelExportHelper
 */
const OpsViews = {
  fmt(n) {
    if (n === null || n === undefined || isNaN(n)) return '0';
    return Math.round(Number(n)).toLocaleString('en-US');
  },

  fmtOrDash(n) {
    if (!n || isNaN(n) || Number(n) === 0) return '—';
    return Math.round(Number(n)).toLocaleString('en-US');
  },

  compareBudgetCode(a, b) {
    const codeA = String(a?.code || '').toUpperCase().trim();
    const codeB = String(b?.code || '').toUpperCase().trim();

    const partsA = codeA.split(/[-.]/).filter(Boolean);
    const partsB = codeB.split(/[-.]/).filter(Boolean);

    const len = Math.max(partsA.length, partsB.length);
    for (let i = 0; i < len; i++) {
      const pA = partsA[i] || '';
      const pB = partsB[i] || '';
      const nA = parseInt(pA, 10);
      const nB = parseInt(pB, 10);

      if (!isNaN(nA) && !isNaN(nB)) {
        if (nA !== nB) return nA - nB;
      } else if (pA !== pB) {
        return pA.localeCompare(pB);
      }
    }
    return String(a?.desc || '').localeCompare(String(b?.desc || ''));
  },

  getCurrentCalendarMonthKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  },

  isCurrentMonth(monthKey) {
    return monthKey === this.getCurrentCalendarMonthKey();
  },

  getLoggedInRole() {
    if (typeof AuthModule !== 'undefined' && typeof AuthModule.getUserRole === 'function') {
      const r = AuthModule.getUserRole();
      if (r) return r;
    }
    return 'super_admin';
  },

  getLoggedInUser() {
    if (typeof StorageModule !== 'undefined' && typeof StorageModule.getUser === 'function') {
      return (StorageModule.getUser() || '').trim().toLowerCase();
    }
    return '';
  },

  getLoggedInPerms() {
    if (typeof AuthModule !== 'undefined' && typeof AuthModule.getUserPerms === 'function') {
      const p = AuthModule.getUserPerms();
      if (p) return p;
    }
    return { tabs: 'all', ccys: ['MMK', 'THB'], showRev: true, showSalary: true, canEditFX: true, canExport: true };
  },

  isSalaryCode(code) {
    return /^E-2\.1\.[12](\.|$)/i.test(String(code || '').trim());
  },

  renderMonthlyMaster(container, state = {}) {
    if (!container) return;
    const cfg = window.OPS_CONFIG || {};
    const roles = cfg.ROLES || { super_admin: { label: 'Super Admin', tabs: 'all', showRev: true, canEditFX: true, hideSalary: false } };
    const tabs = cfg.TABS || [];
    const months = cfg.MONTHS || [];

    const loginRoleKey = this.getLoggedInRole();
    const isSuperAdmin = loginRoleKey === 'super_admin';
    const currentUser = this.getLoggedInUser();

    const roleKey = isSuperAdmin ? (state.opsRole && roles[state.opsRole] ? state.opsRole : 'super_admin') : loginRoleKey;
    state.opsRole = roleKey;

    let effPerms;
    if (isSuperAdmin) {
      if (roleKey === 'super_admin') {
        effPerms = { tabs: 'all', ccys: ['MMK', 'THB'], showRev: true, showSalary: true, canEditFX: true, canExport: true };
      } else {
        const r = roles[roleKey] || {};
        const defCcys = roleKey === 'th_sup_user' ? ['THB'] : (roleKey === 'mm_sup_user' ? ['MMK'] : ['MMK', 'THB']);
        effPerms = {
          tabs: r.tabs === 'all' ? 'all' : (Array.isArray(r.tabs) ? r.tabs : []),
          ccys: Array.isArray(r.ccys) ? r.ccys : defCcys,
          showRev: Boolean(r.showRev),
          showSalary: !r.hideSalary,
          canEditFX: Boolean(r.canEditFX),
          canExport: true
        };
      }
    } else {
      effPerms = this.getLoggedInPerms();
    }

    const calKey = this.getCurrentCalendarMonthKey();
    const defaultMonth = months.some(m => m.key === calKey) ? calKey : (months[0]?.key || '2027-01');
    const monthKey = state.opsMonth || defaultMonth;
    state.opsMonth = monthKey;

    const isCurrent = this.isCurrentMonth(monthKey);

    const visibleTabs = effPerms.tabs === 'all'
      ? tabs
      : tabs.filter(t => Array.isArray(effPerms.tabs) && effPerms.tabs.includes(t.id));

    if (!visibleTabs.length) {
      container.innerHTML = `
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:28px;text-align:center;color:#475569;">
          <div style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:6px;">ကြည့်ရှုခွင့်ရှိသော Tab မရှိသေးပါ</div>
          <div style="font-size:13px;">Admin ထံမှ Settings → User Management တွင် Permission ဖွင့်ခိုင်းပေးပါ။</div>
        </div>`;
      return;
    }

    let activeTabId = state.opsTab;
    if (!visibleTabs.some(t => t.id === activeTabId)) {
      activeTabId = visibleTabs[0].id;
      state.opsTab = activeTabId;
    }
    const activeTab = visibleTabs.find(t => t.id === activeTabId) || visibleTabs[0];

    const monthData = window.OpsStorage
      ? OpsStorage.getMonthData(monthKey)
      : { defaultFx: cfg.DEFAULT_EST_FX || 160, items: [] };

    const defaultFx = Number(monthData.defaultFx || cfg.DEFAULT_EST_FX || 160);
    const items = Array.isArray(monthData.items) ? monthData.items : [];

    const filtered = this.filterItemsForTab(items, activeTab, effPerms);
    const revItems = filtered.filter(i => i.kind === 'rev').sort((a, b) => this.compareBudgetCode(a, b));
    const expItems = filtered.filter(i => i.kind !== 'rev').sort((a, b) => this.compareBudgetCode(a, b));

    const monthLabel = (months.find(m => m.key === monthKey) || { label: monthKey }).label;
    const roleLabel = (roles[roleKey] || { label: roleKey }).label;
    const ccyLabel = Array.isArray(effPerms.ccys) ? effPerms.ccys.join(' / ') : 'MMK / THB';

    const activeModalItem = state.opsModalItemId
      ? items.find(i => String(i.id) === String(state.opsModalItemId))
      : null;

    container.innerHTML = `
      <div class="ops-wrap" style="font-family:system-ui,-apple-system,sans-serif;color:#0f172a;">
        <div style="background:#0f172a;color:#fff;border-radius:12px;padding:14px 18px;margin-bottom:12px;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:17px;font-weight:700;">SNV Monthly Budget Master — ${monthLabel}</div>
              <div style="font-size:12px;color:#94a3b8;">FY2027 Structure • Est FX: ${cfg.DEFAULT_EST_FX || 160} • Default Actual FX: ${defaultFx} • Role: ${roleLabel} • CCY: ${ccyLabel}${!effPerms.showSalary ? ' (Salary Hidden)' : ''}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <select id="opsMonthSelect" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                ${months.map(m => `<option value="${m.key}" ${m.key === monthKey ? 'selected' : ''}>${m.label}${this.isCurrentMonth(m.key) ? ' (Current)' : ''}</option>`).join('')}
              </select>
              ${isSuperAdmin ? `
                <select id="opsRoleSelect" title="Switch view role (Admin Only)" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                  ${Object.entries(roles).map(([k, r]) => `<option value="${k}" ${k === roleKey ? 'selected' : ''}>${r.label}</option>`).join('')}
                </select>
              ` : `
                <span style="padding:6px 10px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fbbf24;font-size:12px;font-weight:600;">🔒 ${roleLabel}</span>
              `}
              ${effPerms.canEditFX ? `
                <label style="font-size:12px;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
                  FX:
                  <input id="opsDefaultFxInput" type="number" value="${defaultFx}" style="width:68px;padding:5px 6px;border-radius:6px;border:1px solid #475569;background:#fff;color:#0f172a;font-weight:600;text-align:right;">
                </label>
              ` : ''}
              ${effPerms.canExport ? `<button id="opsExportExcelBtn" type="button" style="padding:6px 12px;border-radius:6px;border:1px solid #475569;background:#334155;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Export Excel</button>` : ''}
              <button id="opsAddItemBtn" type="button" style="padding:6px 12px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">+ Budget No.</button>
              <button id="opsSaveSyncBtn" type="button" style="padding:6px 12px;border-radius:6px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Save & Sync Actuals</button>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
            ${visibleTabs.map(t => `
              <button type="button" class="ops-tab-btn" data-tab="${t.id}"
                style="padding:6px 11px;border-radius:7px;border:1px solid ${t.id === activeTab.id ? '#f59e0b' : '#334155'};background:${t.id === activeTab.id ? '#fef3c7' : '#1e293b'};color:${t.id === activeTab.id ? '#92400e' : '#e2e8f0'};font-size:12px;font-weight:600;cursor:pointer;">
                ${t.label}
              </button>
            `).join('')}
          </div>
        </div>

        ${!isCurrent ? `
          <div style="background:#fef3c7;border:1px solid #f59e0b;color:#92400e;border-radius:8px;padding:9px 14px;margin-bottom:12px;font-size:12.5px;font-weight:600;">
            သတိပြုရန်: လက်ရှိ ပြက္ခဒိန်လ မဟုတ်သော <u>${monthLabel}</u> ၏ ဒေတာကို ကြည့်ရှု/ပြင်ဆင်နေပါသည်။ Save ပြုလုပ်ပါက သေချာစွာ စစ်ဆေးပါ။
          </div>
        ` : ''}

        ${activeTab.type === 'hr'
          ? this.renderHrSummaryTable(items, state, effPerms)
          : this.renderHierarchyTable(revItems, expItems, activeTab, effPerms, defaultFx, monthLabel, isSuperAdmin, currentUser)}

        ${activeModalItem ? this.renderLedgerModal(activeModalItem, monthKey, monthLabel) : ''}
        ${state.opsShowAddModal ? this.renderAddItemModal(monthLabel, effPerms) : ''}
      </div>
    `;

    this.bindEvents(container, state, monthKey, isCurrent, activeTab, effPerms, items, monthLabel, isSuperAdmin);
  },

  filterItemsForTab(items, tab, perms = {}) {
    let list = items.filter(i => i.source !== 'hr');

    if (perms && perms.showSalary === false) {
      list = list.filter(i => !this.isSalaryCode(i.code));
    }

    if (perms && Array.isArray(perms.ccys)) {
      list = list.filter(i => perms.ccys.includes(i.ccy || 'MMK'));
    }

    if (tab.id === 'mm_master') return list.filter(i => i.ccy === 'MMK');
    if (tab.id === 'th_master') return list.filter(i => i.ccy === 'THB');
    if (tab.id === 'hold_cj')   return list.filter(i => ['HOLD', 'CJ'].includes(i.bu));
    if (tab.bu && tab.ccy)      return list.filter(i => i.bu === tab.bu && i.ccy === tab.ccy);
    if (tab.bu)                 return list.filter(i => i.bu === tab.bu);
    return list;
  },

  renderSubtotalRow(label, totals, showFxCol, bg = '#e2efda', isGrand = false) {
    const varMmk = totals.estMmk - totals.actMmk;
    const varThb = totals.estThb - totals.actThb;
    const pad = isGrand ? '8px' : '6px 8px';
    const bColor = isGrand ? '#94a3b8' : '#cbd5e1';
    const fSize = isGrand ? 'font-size:13px;font-weight:800;' : 'font-weight:700;';
    return `
      <tr style="background:${bg};${fSize}">
        <td style="border:1px solid ${bColor};padding:${pad};"></td>
        <td style="border:1px solid ${bColor};padding:${pad};">${label}</td>
        <td style="border:1px solid ${bColor};"></td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;">${this.fmt(totals.estMmk)}</td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;color:#0369a1;">${this.fmt(totals.estThb)}</td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;">${this.fmt(totals.actMmk)}</td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;color:#0369a1;">${this.fmt(totals.actThb)}</td>
        <td style="border:1px solid ${bColor};"></td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;color:${varMmk < 0 ? '#b45309' : '#0f766e'};">${this.fmt(varMmk)}</td>
        <td style="border:1px solid ${bColor};padding:${pad};text-align:right;color:${varThb < 0 ? '#b45309' : '#0f766e'};">${this.fmt(varThb)}</td>
        ${showFxCol ? `<td style="border:1px solid ${bColor};"></td>` : ''}
        <td style="border:1px solid ${bColor};"></td>
        <td style="border:1px solid ${bColor};"></td>
      </tr>
    `;
  },

  addItemToTotals(totals, item) {
    const isThb = String(item.ccy || 'MMK').toUpperCase() === 'THB';
    const est = Number(item.est || 0);
    const act = Number(item.act || 0);
    if (isThb) {
      totals.estThb += est;
      totals.actThb += act;
    } else {
      totals.estMmk += est;
      totals.actMmk += act;
    }
  },

  renderHierarchyTable(revItems, expItems, tab, perms, defaultFx, monthLabel, isSuperAdmin = false, currentUser = '') {
    const showFxCol = Boolean(perms.canEditFX);
    // 12 columns (+ 1 FX column if allowed)
    const colSpan = showFxCol ? 13 : 12;
    const sections = (window.OPS_CONFIG && window.OPS_CONFIG.COA_SECTIONS) || [];

    const checkCanDelete = (item) => {
      if (isSuperAdmin) return true;
      return Boolean(item.createdBy && String(item.createdBy).toLowerCase() === currentUser);
    };

    let rowsHtml = '';
    const revTot = { estMmk: 0, estThb: 0, actMmk: 0, actThb: 0 };

    if (perms.showRev && revItems.length > 0) {
      rowsHtml += `<tr><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;background:#f8fafc;border:1px solid #cbd5e1;">Estimated Revenue</td></tr>`;
      revItems.sort((a, b) => this.compareBudgetCode(a, b)).forEach(item => {
        this.addItemToTotals(revTot, item);
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol, checkCanDelete(item));
      });
      rowsHtml += this.renderSubtotalRow('Total Estimated Revenue', revTot, showFxCol, '#e2efda', false);
    }

    rowsHtml += `<tr><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;background:#f8fafc;border:1px solid #cbd5e1;">Estimated Expense</td></tr>`;

    const grandExp = { estMmk: 0, estThb: 0, actMmk: 0, actThb: 0 };
    const usedIds = new Set();
    let indirectHeaderShown = false;

    sections.forEach(section => {
      const sectionItems = expItems.filter(i => section.groups.some(g => g.match(String(i.code || ''))));
      if (!sectionItems.length) return;

      if (section.parent && !indirectHeaderShown) {
        indirectHeaderShown = true;
        rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;"><td style="border:1px solid #cbd5e1;padding:6px 8px;">E-2</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">Indirect Cost</td></tr>`;
      }

      rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;"><td style="border:1px solid #cbd5e1;padding:6px 8px;">${section.id}</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">${section.title}</td></tr>`;

      const secTot = { estMmk: 0, estThb: 0, actMmk: 0, actThb: 0 };
      section.groups.forEach(grp => {
        const gItems = sectionItems
          .filter(i => !usedIds.has(i.id) && grp.match(String(i.code || '')))
          .sort((a, b) => this.compareBudgetCode(a, b));
        if (!gItems.length) return;

        if (section.groups.length > 1) {
          rowsHtml += `<tr style="background:#fff;font-weight:600;color:#334155;"><td style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.code}</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.title}</td></tr>`;
        }

        const gTot = { estMmk: 0, estThb: 0, actMmk: 0, actThb: 0 };
        gItems.forEach(item => {
          usedIds.add(item.id);
          this.addItemToTotals(gTot, item);
          rowsHtml += this.renderItemRow(item, defaultFx, showFxCol, checkCanDelete(item));
        });

        secTot.estMmk += gTot.estMmk;
        secTot.estThb += gTot.estThb;
        secTot.actMmk += gTot.actMmk;
        secTot.actThb += gTot.actThb;

        if (grp.subtotal) {
          rowsHtml += this.renderSubtotalRow(grp.subtotal, gTot, showFxCol, '#e2efda', false);
        }
      });

      grandExp.estMmk += secTot.estMmk;
      grandExp.estThb += secTot.estThb;
      grandExp.actMmk += secTot.actMmk;
      grandExp.actThb += secTot.actThb;

      rowsHtml += this.renderSubtotalRow(section.subtotalLabel, secTot, showFxCol, '#e2efda', false);
    });

    const otherItems = expItems
      .filter(i => !usedIds.has(i.id))
      .sort((a, b) => this.compareBudgetCode(a, b));
    if (otherItems.length) {
      rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;"><td style="border:1px solid #cbd5e1;padding:6px 8px;">OTHER</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">Other / Custom Budget Items</td></tr>`;
      otherItems.forEach(item => {
        this.addItemToTotals(grandExp, item);
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol, checkCanDelete(item));
      });
    }

    rowsHtml += this.renderSubtotalRow('Total Estimated Costs', grandExp, showFxCol, '#ddebf7', true);

    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;">
        <div style="padding:10px 14px;border-bottom:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:14px;">${tab.label} — ${monthLabel}</strong>
          <span style="font-size:11.5px;color:#475569;">💡 <b>MMK / THB</b> ကို သီးသန့်ကော်လံဖြင့် ခွဲပြထားပါသည် • <b>+ Add</b> ကိုနှိပ်၍ ထည့်ပါ</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#ddebf7;">
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:82px;">No</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;min-width:190px;">Description</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:88px;">BU / CCY</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:96px;text-align:right;">Budget (MMK)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:88px;text-align:right;color:#0369a1;">Budget (THB)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:96px;text-align:right;">Actual (MMK)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:88px;text-align:right;color:#0369a1;">Actual (THB)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:84px;text-align:center;">Action</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:92px;text-align:right;">Var (MMK)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:84px;text-align:right;color:#0369a1;">Var (THB)</th>
              ${showFxCol ? `<th style="border:1px solid #cbd5e1;padding:7px 6px;width:72px;text-align:right;">Item FX</th>` : ''}
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;width:130px;">Note</th>
              <th style="border:1px solid #cbd5e1;padding:7px 6px;width:54px;text-align:center;">Delete</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  },

  renderItemRow(item, defaultFx, showFxCol, canDelete = false) {
    const est = Number(item.est || 0);
    const act = Number(item.act || 0);
    const variance = est - act;
    const isThb = String(item.ccy || 'MMK').toUpperCase() === 'THB';
    const fxVal = item.fxRate ?? '';
    const entryCount = Array.isArray(item.entries) ? item.entries.length : 0;

    return `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;color:#475569;font-size:11.5px;">${item.code || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;">${item.desc || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:center;font-size:11px;">${item.bu || ''} <span style="color:#64748b;">(${item.ccy || 'MMK'})</span></td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;">${!isThb ? this.fmtOrDash(est) : '—'}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;color:#0369a1;">${isThb ? this.fmtOrDash(est) : '—'}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;font-weight:700;background:#fffbeb;color:#0f172a;">${!isThb ? this.fmt(act) : '—'}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;font-weight:700;background:#fffbeb;color:#0369a1;">${isThb ? this.fmt(act) : '—'}</td>
        <td style="border:1px solid #cbd5e1;padding:4px 4px;text-align:center;white-space:nowrap;">
          <button type="button" class="ops-open-ledger-btn" data-id="${item.id}"
            style="padding:4px 7px;border-radius:5px;border:1px solid ${entryCount > 0 ? '#0284c7' : '#cbd5e1'};background:${entryCount > 0 ? '#e0f2fe' : '#f8fafc'};color:${entryCount > 0 ? '#0369a1' : '#334155'};font-size:11px;font-weight:600;cursor:pointer;">
            ${entryCount > 0 ? `+ Add / ${entryCount}` : '+ Add'}
          </button>
        </td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;color:${!isThb && variance < 0 ? '#b45309' : '#0f766e'};font-weight:600;">${!isThb ? this.fmt(variance) : '—'}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 6px;text-align:right;color:${isThb && variance < 0 ? '#b45309' : '#0f766e'};font-weight:600;">${isThb ? this.fmt(variance) : '—'}</td>
        ${showFxCol ? `
          <td style="border:1px solid #cbd5e1;padding:4px 4px;background:#f8fafc;">
            ${isThb
              ? `<input class="ops-fx-input" data-id="${item.id}" type="number" placeholder="${defaultFx}" value="${fxVal}" style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:4px;padding:3px 4px;text-align:right;font-size:11px;">`
              : `<div style="text-align:center;color:#94a3b8;font-size:11px;">—</div>`}
          </td>
        ` : ''}
        <td style="border:1px solid #cbd5e1;padding:5px 6px;color:#64748b;font-size:11px;">${item.note || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:4px 4px;text-align:center;">
          ${canDelete ? `
            <button type="button" class="ops-del-item-btn" data-id="${item.id}" title="Delete Budget Line"
              style="padding:4px 6px;border-radius:5px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:11px;font-weight:600;cursor:pointer;">
              ဖျက်
            </button>
          ` : `<span style="color:#cbd5e1;font-size:11px;">—</span>`}
        </td>
      </tr>
    `;
  },

  renderLedgerModal(item, monthKey, monthLabel) {
    const entries = Array.isArray(item.entries) ? item.entries : [];
    const defaultDate = `${monthKey}-${String(Math.min(28, new Date().getDate())).padStart(2, '0')}`;
    const ccy = item.ccy || 'MMK';

    const rowsHtml = entries.length
      ? entries.map(e => `
          <tr>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;white-space:nowrap;">${e.date || ''}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;font-weight:600;">${this.fmt(e.amount)} ${ccy}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;color:#334155;">${e.note || '—'}</td>
            <td style="border:1px solid #cbd5e1;padding:4px 6px;text-align:center;">
              <button type="button" class="ops-del-entry-btn" data-entry-id="${e.id}"
                style="padding:3px 8px;border-radius:4px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:11.5px;font-weight:600;cursor:pointer;">
                ဖျက်
              </button>
            </td>
          </tr>
        `).join('')
      : `<tr><td colspan="4" style="border:1px solid #cbd5e1;padding:16px;text-align:center;color:#94a3b8;">မှတ်တမ်း မရှိသေးပါ။ အပေါ်မှ ထည့်သွင်းနိုင်ပါသည်။</td></tr>`;

    return `
      <div id="opsLedgerOverlay" style="position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;">
        <div style="background:#fff;border-radius:12px;width:100%;max-width:680px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 25px -5px rgba(0,0,0,0.2);border:1px solid #cbd5e1;">
          <div style="padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:12px 12px 0 0;">
            <div>
              <div style="font-size:15px;font-weight:700;color:#0f172a;">${item.desc || ''}</div>
              <div style="font-size:12px;color:#64748b;">${item.code || ''} • ${item.bu || ''} (${ccy}) • ${monthLabel}</div>
            </div>
            <button type="button" id="opsCloseLedgerBtn" style="padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;">✕</button>
          </div>
          <div style="padding:16px 18px;">
            <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px;background:#f1f5f9;padding:10px 14px;border-radius:8px;font-size:13px;">
              <div>Budget: <strong>${this.fmt(item.est)} ${ccy}</strong></div>
              <div style="color:#cbd5e1;">|</div>
              <div>Total Actual (Auto-Sum): <strong style="color:#0369a1;">${this.fmt(item.act)} ${ccy}</strong></div>
              <div style="color:#cbd5e1;">|</div>
              <div>Variance: <strong>${this.fmt(Number(item.est || 0) - Number(item.act || 0))} ${ccy}</strong></div>
            </div>
            <div style="border:1px solid #bae6fd;background:#f0f9ff;padding:12px;border-radius:8px;margin-bottom:16px;">
              <div style="font-size:12px;font-weight:700;color:#0369a1;margin-bottom:8px;">+ မှတ်တမ်းအသစ် ထည့်ရန် (New Entry)</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <input id="opsEntryDate" type="date" value="${defaultDate}" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">
                <input id="opsEntryAmount" type="number" placeholder="Amount (${ccy})" style="flex:1;min-width:120px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">
                <input id="opsEntryNote" type="text" placeholder="Note (e.g. Taxi, Invoice #...)" style="flex:2;min-width:160px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">
                <button type="button" id="opsAddEntrySubmitBtn" style="padding:6px 14px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;">+ Add</button>
              </div>
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#334155;margin-bottom:6px;">Saved Entries (မှတ်တမ်းများ — ${entries.length} ခု)</div>
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
              <thead>
                <tr style="background:#ddebf7;">
                  <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;width:110px;">Date</th>
                  <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;width:140px;">Amount</th>
                  <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Note</th>
                  <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;width:70px;">Action</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
            <div style="margin-top:16px;text-align:right;">
              <button type="button" id="opsDoneLedgerBtn" style="padding:7px 16px;border:none;border-radius:6px;background:#0f172a;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;">Done / Close</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderAddItemModal(monthLabel, perms = {}) {
    const allowedCcys = Array.isArray(perms.ccys) && perms.ccys.length ? perms.ccys : ['MMK', 'THB'];
    const canAddRev = perms.showRev !== false;

    return `
      <div id="opsAddModalOverlay" style="position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;">
        <div style="background:#fff;border-radius:12px;width:100%;max-width:480px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.2);border:1px solid #cbd5e1;overflow:hidden;">
          <div style="padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;background:#0f172a;color:#fff;">
            <div>
              <div style="font-size:15px;font-weight:700;">+ Add Budget No. (${monthLabel})</div>
              <div style="font-size:11.5px;color:#94a3b8;">Revenue သို့မဟုတ် Expense လိုင်းအသစ် ထည့်သွင်းရန်</div>
            </div>
            <button type="button" id="opsCloseAddModalBtn" style="padding:4px 10px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;font-weight:700;cursor:pointer;">✕</button>
          </div>

          <div style="padding:16px 18px;display:flex;flex-direction:column;gap:12px;font-size:13px;">
            <div>
              <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">အမျိုးအစား (Type)</label>
              <select id="opsNewKind" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;font-weight:600;">
                <option value="exp">Expense (အသုံးစရိတ် — E-xxx)</option>
                ${canAddRev ? `<option value="rev">Revenue (ဝင်ငွေ — R-xxx)</option>` : ''}
              </select>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Budget No. (Code)</label>
                <input id="opsNewCode" type="text" value="E-2.3.5" placeholder="E-2.3.5 / R-1.8" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
              </div>
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Budget Estimate</label>
                <input id="opsNewEst" type="number" value="0" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;text-align:right;font-weight:600;">
              </div>
            </div>

            <div>
              <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Description (အကြောင်းအရာ)</label>
              <input id="opsNewDesc" type="text" placeholder="ဥပမာ - Office Internet / Tuition Fee" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">BU</label>
                <select id="opsNewBu" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
                  <option value="CS">CS (Charmya Study)</option>
                  <option value="BPO">BPO</option>
                  <option value="KIBO">KIBO</option>
                  <option value="SUP">SUP (Supporting)</option>
                  <option value="HOLD">HOLD</option>
                  <option value="CJ">CJ</option>
                </select>
              </div>
              <div>
                <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Currency (ငွေကြေး)</label>
                <select id="opsNewCcy" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
                  ${allowedCcys.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
            </div>

            <div>
              <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Note (မှတ်ချက် — မထည့်လည်း ရပါသည်)</label>
              <input id="opsNewNote" type="text" placeholder="Optional note..." style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
            </div>

            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" id="opsCancelAddModalBtn" style="padding:8px 14px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#334155;font-weight:600;cursor:pointer;">Cancel</button>
              <button type="button" id="opsSubmitAddItemBtn" style="padding:8px 16px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;">+ ထည့်သွင်းမည်</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderHrSummaryTable(items, state = {}, perms = {}) {
    let hrItems = items.filter(i => i.source === 'hr');
    if (perms && Array.isArray(perms.ccys)) {
      hrItems = hrItems.filter(i => perms.ccys.includes(i.ccy === 'THB' ? 'THB' : 'MMK'));
    }
    if (!hrItems.length) {
      return `<div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;text-align:center;color:#64748b;">HR line items မရှိသေးပါ။</div>`;
    }

    const buSet = new Set();
    hrItems.forEach(i => buSet.add((i.bu || 'SUP').toUpperCase()));
    const buList = ['ALL', ...Array.from(buSet).sort()];
    const activeBu = (state.hrBuFilter || 'ALL').toUpperCase();
    const filtered = activeBu === 'ALL' ? hrItems : hrItems.filter(i => (i.bu || 'SUP').toUpperCase() === activeBu);

    const groups = new Map();
    const currencyTotals = { MMK: 0, THB: 0 };
    filtered.forEach(i => {
      const bu = (i.bu || 'SUP').toUpperCase();
      const ccy = i.ccy === 'THB' ? 'THB' : 'MMK';
      const key = `${bu}|${ccy}`;
      if (!groups.has(key)) groups.set(key, { bu, ccy, rows: [] });
      groups.get(key).rows.push(i);
    });

    let sectionsHtml = '';
    groups.forEach(({ bu, ccy, rows }) => {
      rows.sort((a, b) => this.compareBudgetCode(a, b));
      let subNative = 0;
      const bodyRows = rows.map(i => {
        const amt = Number(i.act || i.est || 0);
        subNative += amt;
        currencyTotals[ccy] = (currencyTotals[ccy] || 0) + amt;
        return `<tr>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;color:#475569;">${i.code}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">${i.desc}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${bu}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${ccy}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;font-weight:600;">${this.fmt(amt)} ${ccy}</td>
        </tr>`;
      }).join('');
      sectionsHtml += `
        <tr style="background:#f1f5f9;font-weight:700;"><td colspan="5" style="border:1px solid #cbd5e1;padding:7px 10px;color:#0f172a;">${bu} — ${ccy} (${rows.length} items)</td></tr>
        ${bodyRows}
        <tr style="background:#e2efda;font-weight:700;"><td colspan="4" style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">Subtotal (${bu} - ${ccy})</td><td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(subNative)} ${ccy}</td></tr>`;
    });

    const summaryTotalsHtml = Object.entries(currencyTotals)
      .filter(([, val]) => val > 0)
      .map(([ccy, val]) => `<tr style="background:#ddebf7;font-weight:800;font-size:13px;"><td colspan="4" style="border:1px solid #94a3b8;padding:8px;text-align:right;">Total (${activeBu === 'ALL' ? 'All BUs' : activeBu} — ${ccy})</td><td style="border:1px solid #94a3b8;padding:8px;text-align:right;">${this.fmt(val)} ${ccy}</td></tr>`)
      .join('');

    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;">
        <div style="padding:10px 14px;border-bottom:1px solid #cbd5e1;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:14px;">9. HR Cost Summary (Native Currency Only — ${activeBu === 'ALL' ? 'All BUs' : activeBu})</strong>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${buList.map(bu => `<button type="button" class="ops-hr-bu-btn" data-bu="${bu}" style="padding:4px 10px;border-radius:6px;border:1px solid ${bu === activeBu ? '#0284c7' : '#cbd5e1'};background:${bu === activeBu ? '#e0f2fe' : '#fff'};color:${bu === activeBu ? '#0369a1' : '#334155'};font-size:12px;font-weight:600;cursor:pointer;">${bu === 'ALL' ? 'All' : bu}</button>`).join('')}
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead>
            <tr style="background:#ddebf7;">
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:90px;">Code</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;">Employee / Item</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:90px;">BU</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:80px;">CCY</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:160px;text-align:right;">Amount (Native)</th>
            </tr>
          </thead>
          <tbody>${sectionsHtml}${summaryTotalsHtml}</tbody>
        </table>
      </div>
    `;
  },

  exportCurrentTabExcel(activeTab, perms, items, state, monthKey, monthLabel) {
    if (!window.ExcelExportHelper) { alert('excelExport.js မပါသေးပါ။'); return; }
    if (!perms.canExport) { alert('Excel Export ထုတ်ခွင့် မရှိပါ။'); return; }

    if (activeTab.type === 'hr') {
      let hrItems = items.filter(i => i.source === 'hr');
      if (perms && Array.isArray(perms.ccys)) {
        hrItems = hrItems.filter(i => perms.ccys.includes(i.ccy === 'THB' ? 'THB' : 'MMK'));
      }
      const activeBu = (state.hrBuFilter || 'ALL').toUpperCase();
      const filtered = (activeBu === 'ALL' ? hrItems : hrItems.filter(i => (i.bu || 'SUP').toUpperCase() === activeBu))
        .sort((a, b) => this.compareBudgetCode(a, b));
      window.ExcelExportHelper.exportTableToXlsx({
        filename: `SNV_HR_Summary_${monthKey}_${activeBu}.xlsx`,
        sheetName: `HR_${monthKey}`,
        title: `9. HR Cost Summary — ${monthLabel} (${activeBu})`,
        columns: [
          { header: 'Code', key: 'code', width: 12, align: 'left' },
          { header: 'Employee / Item', key: 'desc', width: 38, align: 'left' },
          { header: 'BU', key: 'bu', width: 10, align: 'center' },
          { header: 'CCY', key: 'ccy', width: 8, align: 'center' },
          { header: 'Amount (Native)', key: 'amt', width: 18, align: 'right', numFmt: '#,##0' }
        ],
        rows: filtered.map(i => ({ code: i.code, desc: i.desc, bu: (i.bu || 'SUP').toUpperCase(), ccy: i.ccy === 'THB' ? 'THB' : 'MMK', amt: Number(i.act || i.est || 0) }))
      });
      return;
    }

    const filtered = this.filterItemsForTab(items, activeTab, perms)
      .sort((a, b) => this.compareBudgetCode(a, b));
    let estMmk = 0, estThb = 0, actMmk = 0, actThb = 0;
    const rows = filtered.map(i => {
      const isThb = String(i.ccy || 'MMK').toUpperCase() === 'THB';
      const est = Number(i.est || 0), act = Number(i.act || 0);
      if (isThb) { estThb += est; actThb += act; } else { estMmk += est; actMmk += act; }
      return {
        code: i.code || '',
        desc: i.desc || '',
        bu: i.bu || '',
        ccy: i.ccy || 'MMK',
        estMmk: !isThb ? est : 0,
        estThb: isThb ? est : 0,
        actMmk: !isThb ? act : 0,
        actThb: isThb ? act : 0,
        varMmk: !isThb ? est - act : 0,
        varThb: isThb ? est - act : 0,
        note: i.note || ''
      };
    });
    rows.push({
      _style: 'total',
      code: '',
      desc: 'Total',
      bu: '',
      ccy: '',
      estMmk, estThb, actMmk, actThb,
      varMmk: estMmk - actMmk,
      varThb: estThb - actThb,
      note: ''
    });

    window.ExcelExportHelper.exportTableToXlsx({
      filename: `SNV_${activeTab.id}_${monthKey}.xlsx`,
      sheetName: activeTab.id,
      title: `${activeTab.label} — ${monthLabel}`,
      columns: [
        { header: 'No', key: 'code', width: 12, align: 'left' },
        { header: 'Description', key: 'desc', width: 40, align: 'left' },
        { header: 'BU', key: 'bu', width: 10, align: 'center' },
        { header: 'CCY', key: 'ccy', width: 8, align: 'center' },
        { header: 'Budget (MMK)', key: 'estMmk', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Budget (THB)', key: 'estThb', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Actual (MMK)', key: 'actMmk', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Actual (THB)', key: 'actThb', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Var (MMK)', key: 'varMmk', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Var (THB)', key: 'varThb', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Note', key: 'note', width: 28, align: 'left' }
      ],
      rows
    });
  },

  bindEvents(container, state, monthKey, isCurrent, activeTab, perms, items, monthLabel, isSuperAdmin) {
    const self = this;

    const mSel = container.querySelector('#opsMonthSelect');
    if (mSel) mSel.onchange = () => { state.opsMonth = mSel.value; state.opsModalItemId = null; self.renderMonthlyMaster(container, state); };

    if (isSuperAdmin) {
      const rSel = container.querySelector('#opsRoleSelect');
      if (rSel) rSel.onchange = () => {
        state.opsRole = rSel.value;
        const rObj = (window.OPS_CONFIG?.ROLES || {})[rSel.value];
        state.opsTab = (!rObj || rObj.tabs === 'all') ? 'mm_master' : rObj.tabs[0];
        state.opsModalItemId = null;
        self.renderMonthlyMaster(container, state);
      };
    }

    container.querySelectorAll('.ops-tab-btn').forEach(btn => { btn.onclick = () => { state.opsTab = btn.dataset.tab; state.opsModalItemId = null; self.renderMonthlyMaster(container, state); }; });
    container.querySelectorAll('.ops-hr-bu-btn').forEach(btn => { btn.onclick = () => { state.hrBuFilter = btn.dataset.bu; self.renderMonthlyMaster(container, state); }; });

    const fxInput = container.querySelector('#opsDefaultFxInput');
    if (fxInput) fxInput.onchange = () => { if (window.OpsStorage) OpsStorage.setDefaultFx(monthKey, Number(fxInput.value) || 160); self.renderMonthlyMaster(container, state); };

    container.querySelectorAll('.ops-fx-input').forEach(inp => {
      inp.onchange = () => {
        const val = inp.value.trim() === '' ? null : Number(inp.value);
        if (window.OpsStorage) OpsStorage.updateItem(monthKey, inp.dataset.id, { fxRate: val });
        self.renderMonthlyMaster(container, state);
      };
    });

    const expBtn = container.querySelector('#opsExportExcelBtn');
    if (expBtn) expBtn.onclick = () => { self.exportCurrentTabExcel(activeTab, perms, items, state, monthKey, monthLabel); };

    container.querySelectorAll('.ops-open-ledger-btn').forEach(btn => { btn.onclick = () => { state.opsModalItemId = btn.dataset.id; self.renderMonthlyMaster(container, state); }; });

    // Delete Budget Line (Super Admin: all | Regular User: own createdBy only)
    container.querySelectorAll('.ops-del-item-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const target = items.find(i => String(i.id) === String(id));
        if (!target) return;

        const currentUser = self.getLoggedInUser();
        const isOwner = target.createdBy && String(target.createdBy).toLowerCase() === currentUser;
        if (!isSuperAdmin && !isOwner) {
          alert('ကိုယ်တိုင် ထည့်ထားသော Budget Line ကိုသာ ဖျက်ခွင့်ရှိပါသည်။');
          return;
        }

        if (!confirm(`"${target.code} — ${target.desc}" ကို ဖျက်ရန် သေချာပါသလား?`)) return;

        if (window.OpsStorage && typeof OpsStorage.deleteItem === 'function') {
          OpsStorage.deleteItem(monthKey, id);
        } else {
          const opsKey = (window.OPS_CONFIG && window.OPS_CONFIG.STORAGE_KEY) || 'snv_fy27_monthly_ops_v6';
          const ops = JSON.parse(localStorage.getItem(opsKey) || '{"months":{}}');
          if (ops.months && ops.months[monthKey] && Array.isArray(ops.months[monthKey].items)) {
            ops.months[monthKey].items = ops.months[monthKey].items.filter(i => String(i.id) !== String(id));
            localStorage.setItem(opsKey, JSON.stringify(ops));
            if (window.OpsStorage) {
              window.OpsStorage._cache = ops;
              if (typeof window.OpsStorage.save === 'function') window.OpsStorage.save(ops);
            }
          }
        }
        self.renderMonthlyMaster(container, state);
      };
    });

    const closeModal = () => { state.opsModalItemId = null; self.renderMonthlyMaster(container, state); };
    const closeBtn = container.querySelector('#opsCloseLedgerBtn');
    const doneBtn = container.querySelector('#opsDoneLedgerBtn');
    const overlay = container.querySelector('#opsLedgerOverlay');
    if (closeBtn) closeBtn.onclick = closeModal;
    if (doneBtn) doneBtn.onclick = closeModal;
    if (overlay) overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

    const addEntryBtn = container.querySelector('#opsAddEntrySubmitBtn');
    if (addEntryBtn && state.opsModalItemId) {
      addEntryBtn.onclick = () => {
        const date = container.querySelector('#opsEntryDate')?.value || `${monthKey}-01`;
        const amount = Number(container.querySelector('#opsEntryAmount')?.value || 0);
        const note = container.querySelector('#opsEntryNote')?.value || '';
        if (!amount || isNaN(amount)) { alert('ကျေးဇူးပြု၍ Amount ပမာဏ မှန်ကန်စွာ ထည့်သွင်းပါ။'); return; }
        if (window.OpsStorage) OpsStorage.addEntry(monthKey, state.opsModalItemId, { date, amount, note });
        self.renderMonthlyMaster(container, state);
      };
    }

    container.querySelectorAll('.ops-del-entry-btn').forEach(btn => {
      btn.onclick = () => {
        if (!state.opsModalItemId) return;
        if (!confirm('ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
        if (window.OpsStorage) OpsStorage.deleteEntry(monthKey, state.opsModalItemId, btn.dataset.entryId);
        self.renderMonthlyMaster(container, state);
      };
    });

    const addBtn = container.querySelector('#opsAddItemBtn');
    if (addBtn) addBtn.onclick = () => {
      state.opsShowAddModal = true;
      self.renderMonthlyMaster(container, state);
    };

    const closeAddModal = () => {
      state.opsShowAddModal = false;
      self.renderMonthlyMaster(container, state);
    };
    const closeAddBtn = container.querySelector('#opsCloseAddModalBtn');
    const cancelAddBtn = container.querySelector('#opsCancelAddModalBtn');
    const addOverlay = container.querySelector('#opsAddModalOverlay');
    if (closeAddBtn) closeAddBtn.onclick = closeAddModal;
    if (cancelAddBtn) cancelAddBtn.onclick = closeAddModal;
    if (addOverlay) addOverlay.onclick = (e) => { if (e.target === addOverlay) closeAddModal(); };

    const kindSel = container.querySelector('#opsNewKind');
    const codeInp = container.querySelector('#opsNewCode');
    if (kindSel && codeInp) {
      kindSel.onchange = () => {
        codeInp.value = kindSel.value === 'rev' ? 'R-1.8' : 'E-2.3.5';
      };
    }

    const submitAddBtn = container.querySelector('#opsSubmitAddItemBtn');
    if (submitAddBtn) {
      submitAddBtn.onclick = () => {
        const kind = container.querySelector('#opsNewKind')?.value || 'exp';
        const code = (container.querySelector('#opsNewCode')?.value || '').trim();
        const desc = (container.querySelector('#opsNewDesc')?.value || '').trim();
        const bu = (container.querySelector('#opsNewBu')?.value || 'CS').toUpperCase();
        const ccy = (container.querySelector('#opsNewCcy')?.value || 'MMK').toUpperCase();
        const est = Number(container.querySelector('#opsNewEst')?.value || 0);
        const note = (container.querySelector('#opsNewNote')?.value || '').trim();

        if (!code || !desc) {
          alert('Budget No. နှင့် Description နှစ်ခုလုံး ဖြည့်ပေးပါ။');
          return;
        }

        const isDup = items.some(i =>
          String(i.code || '').trim().toUpperCase() === code.toUpperCase() &&
          String(i.bu || '').toUpperCase() === bu &&
          String(i.ccy || 'MMK').toUpperCase() === ccy
        );
        if (isDup) {
          const ok = confirm(`သတိပြုရန်: ${bu} (${ccy}) တွင် Budget No. "${code}" ရှိပြီးသား ဖြစ်နေပါသည်။\nဆက်လက် ထပ်ထည့်မှာ သေချာပါသလား?`);
          if (!ok) return;
        }

        const currentUser = self.getLoggedInUser();
        if (window.OpsStorage) {
          OpsStorage.addItem(monthKey, { kind, code, desc, bu, ccy, est, act: 0, note, createdBy: currentUser });
        }
        state.opsShowAddModal = false;
        self.renderMonthlyMaster(container, state);
      };
    }

    const saveBtn = container.querySelector('#opsSaveSyncBtn');
    if (saveBtn) saveBtn.onclick = () => {
      if (!isCurrent) {
        if (!confirm(`သတိပြုရန်: လက်ရှိလ မဟုတ်သော ${monthKey} ဒေတာကို Save & Sync လုပ်မှာ သေချာပါသလား?`)) return;
      }
      if (window.OpsStorage) OpsStorage.saveAndSyncActuals(monthKey);
      alert(`${monthKey} Actual များကို သိမ်းဆည်းပြီး Part 1 သို့ Sync လုပ်ပြီးပါပြီ။`);
    };
  }
};

window.OpsViews = OpsViews;
window.OpsViewsModule = {
  render: (container, state) => OpsViews.renderMonthlyMaster(container, state),
  renderMonthlyMaster: (container, state) => OpsViews.renderMonthlyMaster(container, state)
};
