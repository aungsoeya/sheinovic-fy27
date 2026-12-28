/**
 * opsViews.js — Part 2: Monthly Ops & Budget Master (Exact Excel Hierarchy UI)
 * 9. HR Cost Summary: BU filter buttons (All / BPO / CS / etc.) + Native Currency only (No FX / No MMK eq.)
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

  renderMonthlyMaster(container, state = {}) {
    if (!container) return;
    const cfg = window.OPS_CONFIG || {};
    const roles = cfg.ROLES || { super_admin: { label: 'Super Admin', tabs: 'all', showRev: true, canEditFX: true } };
    const tabs = cfg.TABS || [];
    const months = cfg.MONTHS || [];

    const roleKey = state.opsRole || 'super_admin';
    const role = roles[roleKey] || roles.super_admin;

    const calKey = this.getCurrentCalendarMonthKey();
    const defaultMonth = months.some(m => m.key === calKey) ? calKey : (months[0]?.key || '2027-01');
    const monthKey = state.opsMonth || defaultMonth;
    state.opsMonth = monthKey;

    const isCurrent = this.isCurrentMonth(monthKey);
    const activeTabId = state.opsTab || (role.tabs === 'all' ? 'mm_master' : role.tabs[0]);
    const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0] || { id: 'mm_master', label: 'MM Master', type: 'master' };

    const monthData = window.OpsStorage
      ? OpsStorage.getMonthData(monthKey)
      : { defaultFx: cfg.DEFAULT_EST_FX || 160, items: [] };

    const defaultFx = Number(monthData.defaultFx || cfg.DEFAULT_EST_FX || 160);
    const items = Array.isArray(monthData.items) ? monthData.items : [];

    const filtered = this.filterItemsForTab(items, activeTab);
    const revItems = filtered.filter(i => i.kind === 'rev');
    const expItems = filtered.filter(i => i.kind !== 'rev');

    const visibleTabs = role.tabs === 'all'
      ? tabs
      : tabs.filter(t => role.tabs.includes(t.id));

    const monthLabel = (months.find(m => m.key === monthKey) || { label: monthKey }).label;

    container.innerHTML = `
      <div class="ops-wrap" style="font-family:system-ui,-apple-system,sans-serif;color:#0f172a;">
        <div style="background:#0f172a;color:#fff;border-radius:12px;padding:14px 18px;margin-bottom:12px;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:17px;font-weight:700;">SNV Monthly Budget Master — ${monthLabel}</div>
              <div style="font-size:12px;color:#94a3b8;">FY2027 Structure • Est FX: ${cfg.DEFAULT_EST_FX || 160} • Default Actual FX: ${defaultFx} • Part 1 Safe Sync</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <select id="opsMonthSelect" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                ${months.map(m => `<option value="${m.key}" ${m.key === monthKey ? 'selected' : ''}>${m.label}${this.isCurrentMonth(m.key) ? ' (Current)' : ''}</option>`).join('')}
              </select>
              <select id="opsRoleSelect" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12px;">
                ${Object.entries(roles).map(([k, r]) => `<option value="${k}" ${k === roleKey ? 'selected' : ''}>${r.label}</option>`).join('')}
              </select>
              ${role.canEditFX ? `
                <label style="font-size:12px;color:#cbd5e1;display:flex;align-items:center;gap:4px;">
                  FX:
                  <input id="opsDefaultFxInput" type="number" value="${defaultFx}" style="width:68px;padding:5px 6px;border-radius:6px;border:1px solid #475569;background:#fff;color:#0f172a;font-weight:600;text-align:right;">
                </label>
              ` : ''}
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
          ? this.renderHrSummaryTable(items, state)
          : this.renderHierarchyTable(revItems, expItems, activeTab, role, defaultFx, monthLabel)}
      </div>
    `;

    this.bindEvents(container, state, monthKey, isCurrent);
  },

  filterItemsForTab(items, tab) {
    // HR Cost Summary tab မှလွဲ၍ ကျန် tab များတွင် hrRows နှစ်ခါမပေါင်းအောင် ဖယ်ထားမည်
    const nonHr = items.filter(i => i.source !== 'hr');
    if (tab.id === 'mm_master') return nonHr.filter(i => i.ccy === 'MMK');
    if (tab.id === 'th_master') return nonHr.filter(i => i.ccy === 'THB');
    if (tab.id === 'hold_cj')   return nonHr.filter(i => ['HOLD', 'CJ'].includes(i.bu));
    if (tab.bu && tab.ccy)      return nonHr.filter(i => i.bu === tab.bu && i.ccy === tab.ccy);
    if (tab.bu)                 return nonHr.filter(i => i.bu === tab.bu);
    return nonHr;
  },

  renderHierarchyTable(revItems, expItems, tab, role, defaultFx, monthLabel) {
    const showFxCol = Boolean(role.canEditFX);
    const colSpan = showFxCol ? 8 : 7;
    const sections = (window.OPS_CONFIG && window.OPS_CONFIG.COA_SECTIONS) || [];

    let rowsHtml = '';
    let totEstRev = 0, totActRev = 0;

    if (role.showRev && revItems.length > 0) {
      rowsHtml += `<tr><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;background:#f8fafc;border:1px solid #cbd5e1;">Estimated Revenue</td></tr>`;
      revItems.forEach(item => {
        totEstRev += Number(item.est || 0);
        totActRev += Number(item.act || 0);
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol);
      });
      rowsHtml += `
        <tr style="background:#e2efda;font-weight:700;">
          <td style="border:1px solid #cbd5e1;padding:6px 8px;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;">Total Estimated Revenue</td>
          <td style="border:1px solid #cbd5e1;"></td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totEstRev)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totActRev)}</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(totEstRev - totActRev)}</td>
          ${showFxCol ? `<td style="border:1px solid #cbd5e1;"></td>` : ''}
          <td style="border:1px solid #cbd5e1;"></td>
        </tr>
      `;
    }

    rowsHtml += `<tr><td colspan="${colSpan}" style="padding:7px 10px;font-weight:700;text-decoration:underline;background:#f8fafc;border:1px solid #cbd5e1;">Estimated Expense</td></tr>`;

    let grandEstExp = 0, grandActExp = 0;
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

      let secEst = 0, secAct = 0;
      section.groups.forEach(grp => {
        const gItems = sectionItems.filter(i => !usedIds.has(i.id) && grp.match(String(i.code || '')));
        if (!gItems.length) return;

        if (section.groups.length > 1) {
          rowsHtml += `<tr style="background:#fff;font-weight:600;color:#334155;"><td style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.code}</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:5px 8px;">${grp.title}</td></tr>`;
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

    const otherItems = expItems.filter(i => !usedIds.has(i.id));
    if (otherItems.length) {
      rowsHtml += `<tr style="background:#f1f5f9;font-weight:700;"><td style="border:1px solid #cbd5e1;padding:6px 8px;">OTHER</td><td colspan="${colSpan - 1}" style="border:1px solid #cbd5e1;padding:6px 8px;">Other / Custom Budget Items</td></tr>`;
      otherItems.forEach(item => {
        grandEstExp += Number(item.est || 0);
        grandActExp += Number(item.act || 0);
        rowsHtml += this.renderItemRow(item, defaultFx, showFxCol);
      });
    }

    rowsHtml += `
      <tr style="background:#ddebf7;font-weight:800;font-size:13px;">
        <td style="border:1px solid #94a3b8;padding:8px;"></td>
        <td style="border:1px solid #94a3b8;padding:8px;">Total Estimated Costs</td>
        <td style="border:1px solid #94a3b8;"></td>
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
          <span style="font-size:11px;color:#475569;">Hierarchy COA + Per-Item Actual FX</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead>
            <tr style="background:#ddebf7;">
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:90px;">No</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left;">Description</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:95px;">BU / CCY</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:120px;text-align:right;">Budget</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:130px;text-align:right;">Actual</th>
              <th style="border:1px solid #cbd5e1;padding:7px 8px;width:110px;text-align:right;">Variance</th>
              ${showFxCol ? `<th style="border:1px solid #cbd5e1;padding:7px 8px;width:85px;text-align:right;">Item FX</th>` : ''}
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
    const fxVal = item.fxRate ?? '';

    return `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;color:#475569;font-size:11.5px;">${item.code || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 10px;">${item.desc || ''}</td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:center;font-size:11.5px;">${item.bu || ''} <span style="color:#64748b;">(${item.ccy || 'MMK'})</span></td>
        <td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:right;">${this.fmt(est)}</td>
        <td style="border:1px solid #cbd5e1;padding:4px 6px;background:#fffbeb;">
          <input class="ops-act-input" data-id="${item.id}" type="number" value="${act}" style="width:100%;box-sizing:border-box;border:1px solid #f59e0b;border-radius:4px;padding:3px 6px;text-align:right;background:#fff;font-weight:600;">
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

  renderHrSummaryTable(items, state = {}) {
    const hrItems = items.filter(i => i.source === 'hr');
    if (!hrItems.length) {
      return `
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;text-align:center;color:#64748b;">
          HR line items မရှိသေးပါ။
        </div>`;
    }

    // Available BUs for filter buttons
    const buSet = new Set();
    hrItems.forEach(i => buSet.add((i.bu || 'SUP').toUpperCase()));
    const buList = ['ALL', ...Array.from(buSet).sort()];
    const activeBu = (state.hrBuFilter || 'ALL').toUpperCase();

    const filtered = activeBu === 'ALL'
      ? hrItems
      : hrItems.filter(i => (i.bu || 'SUP').toUpperCase() === activeBu);

    // Group by BU + Currency (Native currency only — no FX / no MMK eq.)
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
      let subNative = 0;

      const bodyRows = rows.map(i => {
        const amt = Number(i.act || i.est || 0);
        subNative += amt;
        currencyTotals[ccy] = (currencyTotals[ccy] || 0) + amt;

        return `
          <tr>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;color:#475569;">${i.code}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;">${i.desc}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${bu}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:center;">${ccy}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;font-weight:600;">${this.fmt(amt)} ${ccy}</td>
          </tr>
        `;
      }).join('');

      sectionsHtml += `
        <tr style="background:#f1f5f9;font-weight:700;">
          <td colspan="5" style="border:1px solid #cbd5e1;padding:7px 10px;color:#0f172a;">
            ${bu} — ${ccy} (${rows.length} items)
          </td>
        </tr>
        ${bodyRows}
        <tr style="background:#e2efda;font-weight:700;">
          <td colspan="4" style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">Subtotal (${bu} - ${ccy})</td>
          <td style="border:1px solid #cbd5e1;padding:6px 8px;text-align:right;">${this.fmt(subNative)} ${ccy}</td>
        </tr>
      `;
    });

    const summaryTotalsHtml = Object.entries(currencyTotals)
      .filter(([, val]) => val > 0)
      .map(([ccy, val]) => `
        <tr style="background:#ddebf7;font-weight:800;font-size:13px;">
          <td colspan="4" style="border:1px solid #94a3b8;padding:8px;text-align:right;">Total (${activeBu === 'ALL' ? 'All BUs' : activeBu} — ${ccy})</td>
          <td style="border:1px solid #94a3b8;padding:8px;text-align:right;">${this.fmt(val)} ${ccy}</td>
        </tr>
      `).join('');

    return `
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;">
        <div style="padding:10px 14px;border-bottom:1px solid #cbd5e1;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:14px;">9. HR Cost Summary (Native Currency Only — ${activeBu === 'ALL' ? 'All BUs' : activeBu})</strong>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${buList.map(bu => `
              <button type="button" class="ops-hr-bu-btn" data-bu="${bu}"
                style="padding:4px 10px;border-radius:6px;border:1px solid ${bu === activeBu ? '#0284c7' : '#cbd5e1'};background:${bu === activeBu ? '#e0f2fe' : '#fff'};color:${bu === activeBu ? '#0369a1' : '#334155'};font-size:12px;font-weight:600;cursor:pointer;">
                ${bu === 'ALL' ? 'All' : bu}
              </button>
            `).join('')}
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
          <tbody>
            ${sectionsHtml}
            ${summaryTotalsHtml}
          </tbody>
        </table>
      </div>
    `;
  },

  bindEvents(container, state, monthKey, isCurrent) {
    const self = this;

    const mSel = container.querySelector('#opsMonthSelect');
    if (mSel) mSel.onchange = () => {
      state.opsMonth = mSel.value;
      self.renderMonthlyMaster(container, state);
    };

    const rSel = container.querySelector('#opsRoleSelect');
    if (rSel) rSel.onchange = () => {
      state.opsRole = rSel.value;
      const role = (window.OPS_CONFIG?.ROLES || {})[rSel.value];
      state.opsTab = (!role || role.tabs === 'all') ? 'mm_master' : role.tabs[0];
      self.renderMonthlyMaster(container, state);
    };

    container.querySelectorAll('.ops-tab-btn').forEach(btn => {
      btn.onclick = () => {
        state.opsTab = btn.dataset.tab;
        self.renderMonthlyMaster(container, state);
      };
    });

    container.querySelectorAll('.ops-hr-bu-btn').forEach(btn => {
      btn.onclick = () => {
        state.hrBuFilter = btn.dataset.bu;
        self.renderMonthlyMaster(container, state);
      };
    });

    const fxInput = container.querySelector('#opsDefaultFxInput');
    if (fxInput) fxInput.onchange = () => {
      if (window.OpsStorage) OpsStorage.setDefaultFx(monthKey, Number(fxInput.value) || 160);
      self.renderMonthlyMaster(container, state);
    };

    container.querySelectorAll('.ops-act-input').forEach(inp => {
      inp.onchange = () => {
        if (window.OpsStorage) OpsStorage.updateItem(monthKey, inp.dataset.id, { act: Number(inp.value) || 0 });
        self.renderMonthlyMaster(container, state);
      };
    });

    container.querySelectorAll('.ops-fx-input').forEach(inp => {
      inp.onchange = () => {
        const val = inp.value.trim() === '' ? null : Number(inp.value);
        if (window.OpsStorage) OpsStorage.updateItem(monthKey, inp.dataset.id, { fxRate: val });
        self.renderMonthlyMaster(container, state);
      };
    });

    const addBtn = container.querySelector('#opsAddItemBtn');
    if (addBtn) addBtn.onclick = () => {
      const code = prompt('Budget No. (e.g. E-2.3.5):', 'E-2.3.5');
      if (!code) return;
      const desc = prompt('Description:', 'New Line Item') || 'New Line Item';
      const bu = (prompt('BU (CS/BPO/KIBO/SUP/HOLD/CJ):', 'CS') || 'CS').toUpperCase();
      const ccy = (prompt('Currency (MMK/THB):', 'MMK') || 'MMK').toUpperCase();
      const est = Number(prompt('Budget Estimate:', '0') || 0);
      if (window.OpsStorage) OpsStorage.addItem(monthKey, { code, desc, bu, ccy, est, act: 0 });
      self.renderMonthlyMaster(container, state);
    };

    const saveBtn = container.querySelector('#opsSaveSyncBtn');
    if (saveBtn) saveBtn.onclick = () => {
      if (!isCurrent) {
        const ok = confirm(`သတိပြုရန်: လက်ရှိလ မဟုတ်သော ${monthKey} ဒေတာကို Save & Sync လုပ်မှာ သေချာပါသလား?`);
        if (!ok) return;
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
