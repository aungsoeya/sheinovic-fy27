/**
 * opsViews.js — Part 2: Monthly Ops & Budget Master (Exact Excel Hierarchy UI)
 */
const OpsViews = {
  fmt(n) {
    if (n === null || n === undefined || isNaN(n)) return '0';
    return Math.round(Number(n)).toLocaleString('en-US');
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

  renderMonthlyMaster(container, state) {
    if (!container) return;
    const roleKey = state.opsRole || 'super_admin';
    const role = OPS_CONFIG.ROLES[roleKey] || OPS_CONFIG.ROLES.super_admin;
    const monthKey = state.opsMonth || '2027-01';
    const isCurrent = this.isCurrentMonth(monthKey);
    const activeTabId = state.opsTab || (role.tabs === 'all' ? 'mm_master' : role.tabs[0]);
    const activeTab = OPS_CONFIG.TABS.find(t => t.id === activeTabId) || OPS_CONFIG.TABS[0];

    const monthData = (window.OpsStorage && OpsStorage.getMonthData)
      ? OpsStorage.getMonthData(monthKey)
      : { defaultFx: OPS_CONFIG.DEFAULT_EST_FX, items: [] };

    const defaultFx = Number(monthData.defaultFx || OPS_CONFIG.DEFAULT_EST_FX);
    const items = Array.isArray(monthData.items) ? monthData.items : [];

    // Filter items according to tab
    const filtered = this.filterItemsForTab(items, activeTab);
    const revItems = filtered.filter(i => i.kind === 'rev');
    const expItems = filtered.filter(i => i.kind !== 'rev');

    // Allowed tabs for current role
    const visibleTabs = role.tabs === 'all'
      ? OPS_CONFIG.TABS
      : OPS_CONFIG.TABS.filter(t => role.tabs.includes(t.id));

    const monthLabel = (OPS_CONFIG.MONTHS.find(m => m.key === monthKey) || { label: monthKey }).label;

    container.innerHTML = `
      <div class="ops-wrap" style="font-family:system-ui,-apple-system,sans-serif;color:#0f172a;">
        <!-- Header Bar -->
        <div style="background:#0f172a;color:#fff;border-radius:12px;padding:14px 18px;margin-bottom:12px;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:17px;font-weight:700;">SNV Monthly Budget Master — ${monthLabel}</div>
              <div style="font-size:12px;color:#94a3b8;">FY2027 Structure • Est FX: ${OPS_CONFIG.DEFAULT_EST_FX} • Default Actual FX: ${defaultFx} • Part 1 Safe Sync</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <select id="opsMonthSelect" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                ${OPS_CONFIG.MONTHS.map(m => `<option value="${m.key}" ${m.key === monthKey ? 'selected' : ''}>${m.label}${this.isCurrentMonth(m.key) ? ' (Current)' : ''}</option>`).join('')}
              </select>
              <select id="opsRoleSelect" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                ${Object.entries(OPS_CONFIG.ROLES).map(([k, r]) => `<option value="${k}" ${k === roleKey ? 'selected' : ''}>${r.label}</option>`).join('')}
              </select>
              ${role.canEditFX ? `
                <label style="font-size:12px;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
                  FX:
                  <input id="opsDefaultFxInput" type="number" value="${defaultFx}" style="width:64px;padding:5px 6px;border-radius:6px;border:1px solid #475569;background:#fff;color:#0f172a;font-weight:600;text-align:right;">
                </label>
              ` : ''}
              <button id="opsAddItemBtn" style="padding:6px 12px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">+ Budget No.</button>
              <button id="opsSaveSyncBtn" style="padding:6px 12px;border-radius:6px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Save & Sync Actuals</button>
            </div>
          </div>

          <!-- 9 Tabs -->
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
            ${visibleTabs.map(t => `
              <button class="ops-tab-btn" data-tab="${t.id}"
                style="padding:6px 11px;border-radius:7px;border:1px solid ${t.id === activeTab.id ? '#f59e0b' : '#334155'};background:${t.id === activeTab.id ? '#fef3c7' : '#1e293b'};color:${t.id === activeTab.id ? '#92400e' : '#e2e8f0'};font-size:12px;font-weight:600;cursor:pointer;">
                ${t.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Non-Current Month Warning -->
        ${!isCurrent ? `
          <div style="background:#fef3c7;border:1px solid #f59e0b;color:#92400e;border-radius:8px;padding:9px 14px;margin-bottom:12px;font-size:12.5px;font-weight:600;">
            ⚠️ သတိပြုရန်: လက်ရှိ ပြက္ခဒိန်လ မဟုတ်သော <u>${monthLabel}</u> ၏ ဒေတာကို ကြည့်ရှု/ပြင်ဆင်နေပါသည်။ Save ပြုလုပ်ပါက သေချာစွာ စစ်ဆေးပါ။
          </div>
        ` : ''}

        <!-- Main Table -->
        ${activeTab.type === 'hr'
          ? this.renderHrSummaryTable(items, defaultFx)
          : this.renderHierarchyTable(revItems, expItems, activeTab, role, defaultFx, monthLabel)}
      </div>
    `;

    this.bindEvents(container, state, monthKey, isCurrent, defaultFx);
  },

  filterItemsForTab(items, tab) {
    if (tab.id === 'mm_master') return items.filter(i => i.ccy === 'MMK');
    if (tab.id === 'th_master') return items.filter(i => i.ccy === 'THB');
    if (tab.id === 'hold_cj')   return items.filter(i => ['HOLD', 'CJ'].includes(i.bu));
    if (tab.bu && tab.ccy)      return items.filter(i => i.bu === tab.bu && i.ccy === tab.ccy);
    if (tab.bu)                 return items.filter(i => i.bu === tab.bu);
    return items;
  },

  renderHierarchyTable(revItems, expItems, tab, role, defaultFx, monthLabel) {
    const showFxCol = role.canEditFX;
    const colSpan = showFxCol ? 8 : 7;

    let rowsHtml = '';
    let totEstRev = 0, totActRev = 0;

    // 1) Estimated Revenue
    if (role.showRev && revItems.length > 0) {
      rowsHtml += `<tr style="background:#f8fafc;"><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;border:1px solid #cbd5e1;">Estimated Revenue</td></tr>`;
      revItems.forEach(item => {
        const est = Number(item.est || 0);
        const act = Number(item.act || 0);
        totEstRev += est;
        totActRev += act;
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol);
      });
      rowsHtml += `
        <tr style="background:#e2efda;font-weight:700;">
          <td style="border:1px solid #cbd5e1;padding:6px 8px;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">Total Estimated Revenue</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totEstRev)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totActRev)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totEstRev - totActRev)}</td>
          ${showFxCol ? `<td style="border:1px solid #cbd5e1;"></td>` : ''}
          <td style="border:1px solid #cbd5e1;"></td>
        </tr>
      `;
    }

    // 2) Estimated Expense (COA Hierarchy)
    rowsHtml += `<tr style="background:#f8fafc;"><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;border:1px solid #cbd5e1;">Estimated Expense</td></tr>`;

    let grandEstExp = 0, grandActExp = 0;
    const usedIds = new Set();
    let indirectHeaderShown = false;

    OPS_CONFIG.COA_SECTIONS.forEach(section => {
      const sectionItems = expItems.filter(i =>
        section.groups.some(g => g.match(String(i.code || '')))
      );
      if (sectionItems.length === 0) return;

      if (section.parent && !indirectHeaderShown) {
        indirectHeaderShown = true;
        rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;">
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">E-2</td>
          <td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">Indirect Cost</td>
        </tr>`;
      }

      // Section Header (e.g. E-1 Direct Cost, E-2.1 HR Costs)
      rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;">
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${section.id}</td>
        <td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">${section.title}</td>
      </tr>`;

      let secEst = 0, secAct = 0;

      section.groups.forEach(grp => {
        const gItems = sectionItems.filter(i => !usedIds.has(i.id) && grp.match(String(i.code || '')));
        if (gItems.length === 0) return;

        // Sub-group Header (e.g. E-2.1.1 Salary - basic)
        if (section.groups.length > 1) {
          rowsHtml += `<tr style="background:#ffffff;font-weight:600;color:#334155;">
            <td style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.code}</td>
            <td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.title}</td>
          </tr>`;
        }

        let gEst = 0, gAct = 0;
        gItems.forEach(item => {
          usedIds.add(item.id);
          gEst += Number(item.est || 0);
          gAct += Number(item.act || 0);
          rowsHtml += this.renderItemRow(item, defaultFx, showFxCol);
        });

        secEst += gEst;
        secAct += gAct;

        if (grp.subtotal) {
          rowsHtml += `
            <tr style="background:#e2efda;font-weight:700;">
              <td style="border:1px solid #cbd5e1;"></td>
              <td style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.subtotal}</td>
              <td style="border:1px solid #cbd5e1;"></td>
              <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;">${this.fmt(gEst)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;">${this.fmt(gAct)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;">${this.fmt(gEst - gAct)}</td>
              ${showFxCol ? `<td style="border:1px solid #cbd5e1;"></td>` : ''}
              <td style="border:1px solid #cbd5e1;"></td>
            </tr>`;
        }
      });

      grandEstExp += secEst;
      grandActExp += secAct;

      // Section Subtotal (Light Green)
      rowsHtml += `
        <tr style="background:#e2efda;font-weight:700;">
          <td style="border:1px solid #cbd5e1;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">${section.subtotalLabel}</td>
          <td style="border:1px solid #cbd5e1;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(secEst)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(secAct)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(secEst - secAct)}</td>
          ${showFxCol ? `<td style="border:1px solid #cbd5e1;"></td>` : ''}
          <td style="border:1px solid #cbd5e1;"></td>
        </tr>`;
    });

    // Uncategorized / Custom added Budget No. items
    const otherItems = expItems.filter(i => !usedIds.has(i.id));
    if (otherItems.length > 0) {
      let oEst = 0, oAct = 0;
      rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;">
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">OTHER</td>
        <td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">Other / Custom Budget Items</td>
      </tr>`;
      otherItems.forEach(item => {
        oEst += Number(item.est || 0);
        oAct += Number(item.act || 0);
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol);
      });
      grandEstExp += oEst;
      grandActExp += oAct;
    }

    // Grand Total Estimated Costs (Light Blue #ddebf7)
    rowsHtml += `
      <tr style="background:#ddebf7;font-weight:800;font-size:13px;">
        <td style="border:1px solid #94a3b8;padding:8px;"></td>
        <td style="border:1px solid #94a3b8;padding:8px;">Total Estimated Costs</td>
        <td style="border:1px solid #94a3b8;padding:8px;"></td>
        <td style="border:1px solid #94a3b8;padding:8px;text-align:right;">${this.fmt(grandEstExp)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;text-align:right;">${this.fmt(grandActExp)}</td>
        <td style="border:1px solid #94a3b8;padding:8px;text-align:right;">${this.fmt(grandEstExp - grandActExp)}</td>
        ${showFxCol ? `<td style="border:1px solid #94a3b8;"></td>` : ''}
        <td style="border:1px solid #94a3b8;"></td>
      </tr>
    `;

    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;">
        <div style="padding:10px 14px;border-bottom:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:14px;">${tab.label} — ${monthLabel}</strong>
          <div style="font-size:11px;display:flex;gap:10px;color:#475569;">
            <span><i style="display:inline-block;width:10px;height:10px;background:#ddebf7;border:1px solid #94a3b8;"></i> Total</span>
            <span><i style="display:inline-block;width:10px;height:10px;background:#e2efda;border:1px solid #94a3b8;"></i> Subtotal</span>
            <span><i style="display:inline-block;width:10px;height:10px;background:#fffbeb;border:1px solid #f59e0b;"></i> Editable Actual</span>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead>
            <tr style="background:#ddebf7;">
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:90px;">No</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;">Description</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:85px;">BU / CCY</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:120px;text-align:right;">Budget</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:130px;text-align:right;">Actual</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:110px;text-align:right;">Variance</th>
              ${showFxCol ? `<th style="border:1px solid #cbd5e1;padding:7px 8px;width:80px;text-align:right;">Item FX</th>` : ''}
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;width:160px;">Note</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  },

  renderItemRow(item, defaultFx, showFxCol) {
    const est = Number(item.est || 0);
    const act = Number(item.act || 0);
    const variance = est - act;
    const isThb = item.ccy === 'THB';
    const fxVal = item.fxRate || '';

    return `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;color:#475569;font-size:11.5px;">${item.code || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 10px;">${item.desc || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:center;font-size:11.5px;">${item.bu || ''} <span style="color:#64748b;">(${item.ccy || 'MMK'})</span></td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;">${this.fmt(est)}</td>
        <td style="border:1px solid #cbd5e1;padding:4px 6px;background:#fffbeb;">
          <input class="ops-act-input" data-id="${item.id}" type="number" value="${act}"
            style="width:100%;box-sizing:border-box;border:1px solid #f59e0b;border-radius:4px;padding:3px 6px;text-align:right;background:#fff;font-weight:600;">
        </td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;color:${variance < 0 ? '#b45309' : '#0f766e'};font-weight:600;">${this.fmt(variance)}</td>
        ${showFxCol ? `
          <td style="border:1px solid #cbd5e1;padding:4px 6px;background:#f8fafc;">
            ${isThb
              ? `<input class="ops-fx-input" data-id="${item.id}" type="number" placeholder="${defaultFx}" value="${fxVal}" style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:4px;padding:3px 5px;text-align:right;font-size:11.5px;">`
              : `<div style="text-align:center;color:#94a3b8;font-size:11px;">—</div>`}
          </td>
        ` : ''}
        <td style="border:1px solid #cbd5e1;padding:5px 8px;color:#64748b;font-size:11.5px;">${item.note || ''}</td>
      </tr>
    `;
  },

  renderHrSummaryTable(items, defaultFx) {
    const hrItems = items.filter(i => /^E-2\.1/.test(String(i.code || '')));
    let totalMmkEq = 0;
    const rows = hrItems.map(i => {
      const fx = i.ccy === 'THB' ? Number(i.fxRate || defaultFx) : 1;
      const amt = Number(i.act || i.est || 0);
      const mmkEq = i.ccy === 'THB' ? amt * fx : amt;
      totalMmkEq += mmkEq;
      return `
        <tr>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">${i.code}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">${i.desc}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${i.bu}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(amt)} ${i.ccy}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${i.ccy === 'THB' ? fx : '—'}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;font-weight:600;">${this.fmt(mmkEq)} MMK</td>
        </tr>
      `;
    }).join('');

    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;">
        <div style="padding:10px 14px;border-bottom:1px solid #cbd5e1;font-weight:700;">9. HR Cost Summary (Individual / Line-item Payroll — Admin Only)</div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead>
            <tr style="background:#ddebf7;">
              <th style="border:1px solid #cbd5e1;padding:7px 8px;">Code</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;">Employee / Item</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;">BU</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;">Amount (Native)</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;">FX Rate</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;">MMK Equivalent</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="6" style="padding:14px;text-align:center;color:#64748b;">HR line items မရှိသေးပါ။</td></tr>`}
            <tr style="background:#e2efda;font-weight:800;">
              <td colspan="5" style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;">Combined HR Cost (MMK Eq.)</td>
              <td style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;">${this.fmt(totalMmkEq)} MMK</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  },

  bindEvents(container, state, monthKey, isCurrent, defaultFx) {
    const self = this;

    const mSel = container.querySelector('#opsMonthSelect');
    if (mSel) mSel.addEventListener('change', () => {
      state.opsMonth = mSel.value;
      self.renderMonthlyMaster(container, state);
    });

    const rSel = container.querySelector('#opsRoleSelect');
    if (rSel) rSel.addEventListener('change', () => {
      state.opsRole = rSel.value;
      const role = OPS_CONFIG.ROLES[rSel.value];
      state.opsTab = role.tabs === 'all' ? 'mm_master' : role.tabs[0];
      self.renderMonthlyMaster(container, state);
    });

    container.querySelectorAll('.ops-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.opsTab = btn.dataset.tab;
        self.renderMonthlyMaster(container, state);
      });
    });

    const fxInput = container.querySelector('#opsDefaultFxInput');
    if (fxInput) fxInput.addEventListener('change', () => {
      if (window.OpsStorage && OpsStorage.setDefaultFx) {
        OpsStorage.setDefaultFx(monthKey, Number(fxInput.value) || OPS_CONFIG.DEFAULT_EST_FX);
      }
      self.renderMonthlyMaster(container, state);
    });

    container.querySelectorAll('.ops-act-input').forEach(inp => {
      inp.addEventListener('change', () => {
        if (window.OpsStorage && OpsStorage.updateItem) {
          OpsStorage.updateItem(monthKey, inp.dataset.id, { act: Number(inp.value) || 0 });
        }
        self.renderMonthlyMaster(container, state);
      });
    });

    container.querySelectorAll('.ops-fx-input').forEach(inp => {
      inp.addEventListener('change', () => {
        if (window.OpsStorage && OpsStorage.updateItem) {
          const val = inp.value.trim() === '' ? null : Number(inp.value);
          OpsStorage.updateItem(monthKey, inp.dataset.id, { fxRate: val });
        }
        self.renderMonthlyMaster(container, state);
      });
    });

    const saveBtn = container.querySelector('#opsSaveSyncBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      if (!isCurrent) {
        const ok = confirm(`သတိပြုရန်: လက်ရှိလ မဟုတ်သော ${monthKey} ဒေတာကို Save & Sync လုပ်မှာ သေချာပါသလား?`);
        if (!ok) return;
      }
      if (window.OpsStorage && OpsStorage.saveAndSyncActuals) {
        OpsStorage.saveAndSyncActuals(monthKey);
      }
      alert(`${monthKey} Actual များကို သိမ်းဆည်းပြီး Part 1 သို့ Sync လုပ်ပြီးပါပြီ။`);
    });
  }
};
