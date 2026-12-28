/* =====================================================================
 * OPS VIEWS MODULE (js/opsViews.js)
 * Renders Part 2: Monthly Budget Master (9 Tabs, Per-Item FX, Warning)
 * ===================================================================== */
const OpsViewsModule = {
  render(root, state, ui, rerender, saveAndToast) {
    if (!ui.opsState) {
      ui.opsState = OpsStorageModule.load(state);
    }
    const ops = ui.opsState;
    const calMonthIdx = OpsConfigModule.getCalendarMonthIdx();
    const activeMonthIdx = typeof ui.opsMonth === 'number' ? ui.opsMonth : calMonthIdx;
    const roleKey = ui.opsRole || 'admin';
    const role = OpsConfigModule.ROLES[roleKey] || OpsConfigModule.ROLES.admin;
    const allowedTabs = OpsConfigModule.TABS.filter(t => t.roles.includes(roleKey));
    let activeTab = ui.opsSheet || allowedTabs[0].id;
    if (!allowedTabs.find(t => t.id === activeTab)) {
      activeTab = allowedTabs[0].id;
      ui.opsSheet = activeTab;
    }

    const estFx = Number(state?.settings?.estimateFx) || OpsConfigModule.ESTIMATE_FX;
    const defActFx = Number(ops.defaultActualFx?.[activeMonthIdx]) || estFx;
    const isNonCurrent = activeMonthIdx !== calMonthIdx;
    const hrBuFilter = ui.opsHrBu || 'ALL';

    const fmt = (n) => Math.round(n || 0).toLocaleString();
    const getRowFx = (r) => (r.customFx && r.customFx[activeMonthIdx]) ? Number(r.customFx[activeMonthIdx]) : defActFx;
    const toEqEst = (r) => r.ccy === 'THB' ? (Number(r.est[activeMonthIdx]) || 0) * estFx : (Number(r.est[activeMonthIdx]) || 0);
    const toEqAct = (r) => r.ccy === 'THB' ? (Number(r.act[activeMonthIdx]) || 0) * getRowFx(r) : (Number(r.act[activeMonthIdx]) || 0);

    // Filter rows for active tab & user permissions
    const getTabLines = () => {
      let list = ops.lines.map((r, i) => ({ ...r, _idx: i }));
      if (activeTab === 'mm_master') list = list.filter(r => r.ccy === 'MMK');
      else if (activeTab === 'th_master') list = list.filter(r => r.ccy === 'THB');
      else if (activeTab === 'cs') list = list.filter(r => r.bu === 'CS');
      else if (activeTab === 'bpo') list = list.filter(r => r.bu === 'BPO');
      else if (activeTab === 'kibo') list = list.filter(r => r.bu === 'KIBO');
      else if (activeTab === 'mm_sup') list = list.filter(r => r.bu === 'MM SUP');
      else if (activeTab === 'th_sup') list = list.filter(r => r.bu === 'TH SUP');
      else if (activeTab === 'hold_cj') list = list.filter(r => r.bu === 'HOLD' || r.bu === 'CJ');
      if (!role.showRev) list = list.filter(r => r.cat !== 'Revenue');
      return list;
    };

    const tabObj = OpsConfigModule.TABS.find(t => t.id === activeTab);
    const rows = activeTab === 'hr' ? [] : getTabLines();
    const revEstEq = rows.filter(r => r.cat === 'Revenue').reduce((s, r) => s + toEqEst(r), 0);
    const revActEq = rows.filter(r => r.cat === 'Revenue').reduce((s, r) => s + toEqAct(r), 0);
    const expEstEq = rows.filter(r => r.cat === 'Expense').reduce((s, r) => s + toEqEst(r), 0);
    const expActEq = rows.filter(r => r.cat === 'Expense').reduce((s, r) => s + toEqAct(r), 0);

    // Build HR Summary table (Individual Employee Salaries from Part 1 hrRows)
    const buildHrHtml = () => {
      const hrRows = (state.hrRows || []).filter(r => r.name !== 'Unallocated' && (hrBuFilter === 'ALL' || r.bu_id === hrBuFilter));
      const map = {};
      hrRows.forEach(r => {
        const key = `${r.bu_id}|${r.name}|${r.ccy}`;
        if (!map[key]) map[key] = { bu: r.bu_id, name: r.name, ccy: r.ccy, sal: 0, acc: 0, oth: 0 };
        const v = Number(r.monthly?.[activeMonthIdx]) || 0;
        if (/basic salary|director|freelance/i.test(r.comp)) map[key].sal += v;
        else if (/accommodation/i.test(r.comp)) map[key].acc += v;
        else map[key].oth += v;
      });
      const list = Object.values(map).filter(e => (e.sal + e.acc + e.oth) > 0);
      return `
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="font-bold text-[#0f172a]">👥 Individual HR Cost Summary — ${OpsConfigModule.MONTHS[activeMonthIdx]} 2027</div>
          <div class="flex flex-wrap gap-1">
            ${['ALL','BPO','CS','KIBO','SUP','CJ','HOLD'].map(b => `
              <button class="ops-hr-bu px-2 py-0.5 rounded border text-[11px] font-bold ${hrBuFilter === b ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-white text-slate-600 border-slate-300'}" data-bu="${b}">${b}</button>
            `).join('')}
          </div>
        </div>
        <div class="overflow-x-auto max-h-[65vh]">
          <table class="w-full text-xs border-collapse">
            <thead class="bg-[#ddebf7] text-[#0f172a] font-bold">
              <tr>
                <th class="px-3 py-2 border border-slate-300 text-center">BU</th>
                <th class="px-3 py-2 border border-slate-300 text-left">Employee Name</th>
                <th class="px-2.5 py-2 border border-slate-300 text-center">CCY</th>
                <th class="px-3 py-2 border border-slate-300 text-right">Salary / Dir</th>
                <th class="px-3 py-2 border border-slate-300 text-right">Accommodation</th>
                <th class="px-3 py-2 border border-slate-300 text-right">SSF / Other</th>
                <th class="px-3 py-2 border border-slate-300 text-right bg-emerald-100">Total</th>
                <th class="px-3 py-2 border border-slate-300 text-right bg-slate-200">MMK Eq. (@${defActFx})</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(e => {
                const tot = e.sal + e.acc + e.oth;
                return `<tr class="hover:bg-slate-50 bg-white">
                  <td class="px-3 py-1.5 border border-slate-300 text-center font-bold">${e.bu}</td>
                  <td class="px-3 py-1.5 border border-slate-300 font-semibold">${e.name}</td>
                  <td class="px-2.5 py-1.5 border border-slate-300 text-center font-mono text-slate-500">${e.ccy}</td>
                  <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums">${fmt(e.sal)}</td>
                  <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums">${fmt(e.acc)}</td>
                  <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums">${fmt(e.oth)}</td>
                  <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums font-bold bg-emerald-50/50">${fmt(tot)}</td>
                  <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums font-semibold bg-slate-50">${fmt(e.ccy === 'THB' ? tot * defActFx : tot)}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;
    };

    const buildBudgetTableHtml = () => {
      const revs = rows.filter(r => r.cat === 'Revenue');
      const exps = rows.filter(r => r.cat === 'Expense');
      const makeRow = (r) => {
        const estV = Number(r.est[activeMonthIdx]) || 0;
        const actV = Number(r.act[activeMonthIdx]) || 0;
        const diff = estV - actV;
        const badge = r.isNew ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-bold">NEW</span>` : '';
        const fxCell = r.ccy === 'THB'
          ? `<input type="number" class="ops-fx-inp w-16 text-center rounded border border-blue-300 bg-blue-50 text-blue-900 font-bold px-1 py-0.5" data-idx="${r._idx}" placeholder="${defActFx}" value="${r.customFx?.[activeMonthIdx] ?? ''}" />`
          : `<span class="text-slate-400">—</span>`;
        return `<tr class="hover:bg-slate-50 bg-white">
          <td class="px-2.5 py-1.5 border border-slate-300 font-mono font-bold whitespace-nowrap">${r.code}</td>
          <td class="px-3 py-1.5 border border-slate-300 whitespace-nowrap">${r.desc}${badge}</td>
          <td class="px-2.5 py-1.5 border border-slate-300 text-center font-semibold text-slate-600">${r.bu}</td>
          <td class="px-2 py-1.5 border border-slate-300 text-center font-mono text-slate-500">${r.ccy}</td>
          <td class="px-2 py-1 border border-slate-300 text-right"><input type="number" class="ops-est-inp w-28 text-right rounded border border-dashed border-slate-400 bg-slate-50 px-1.5 py-0.5 font-semibold tabular-nums" data-idx="${r._idx}" value="${estV}" /></td>
          <td class="px-2 py-1 border border-slate-300 text-right bg-amber-50/40"><input type="number" class="ops-act-inp w-28 text-right rounded border border-amber-400 bg-[#fffbeb] px-1.5 py-0.5 font-bold tabular-nums" data-idx="${r._idx}" value="${actV}" /></td>
          <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums font-bold ${diff < 0 ? 'text-rose-600' : 'text-emerald-700'}">${fmt(diff)}</td>
          <td class="px-2 py-1 border border-slate-300 text-center bg-blue-50/40">${fxCell}</td>
          <td class="px-3 py-1.5 border border-slate-300 text-right tabular-nums font-semibold bg-slate-50">${fmt(toEqAct(r))}</td>
        </tr>`;
      };

      let body = '';
      if (revs.length) {
        body += `<tr class="bg-blue-50 font-bold text-slate-800"><td colspan="9" class="px-3 py-1.5 border border-slate-300">Estimated Revenue</td></tr>` + revs.map(makeRow).join('');
        body += `<tr class="bg-[#e2efda] font-bold"><td colspan="8" class="px-3 py-2 border border-slate-300 text-right">Total Revenue (MMK Eq.)</td><td class="px-3 py-2 border border-slate-300 text-right tabular-nums">${fmt(revActEq)}</td></tr>`;
      }
      if (exps.length) {
        body += `<tr class="bg-slate-100 font-bold text-slate-800"><td colspan="9" class="px-3 py-1.5 border border-slate-300">Estimated Expense</td></tr>` + exps.map(makeRow).join('');
        body += `<tr class="bg-[#e2efda] font-bold"><td colspan="8" class="px-3 py-2 border border-slate-300 text-right">Total Expense (MMK Eq.)</td><td class="px-3 py-2 border border-slate-300 text-right tabular-nums">${fmt(expActEq)}</td></tr>`;
      }

      return `
        <div class="overflow-x-auto max-h-[62vh]">
          <table class="w-full text-xs border-collapse">
            <thead class="bg-[#ddebf7] text-[#0f172a] font-bold">
              <tr>
                <th class="px-2.5 py-2 border border-slate-300 text-left">Budget No.</th>
                <th class="px-3 py-2 border border-slate-300 text-left">Description</th>
                <th class="px-2.5 py-2 border border-slate-300 text-center">BU</th>
                <th class="px-2 py-2 border border-slate-300 text-center">CCY</th>
                <th class="px-3 py-2 border border-slate-300 text-right">Estimate (Part 2)</th>
                <th class="px-3 py-2 border border-slate-300 text-right bg-amber-100">Actual (Orig CCY)</th>
                <th class="px-3 py-2 border border-slate-300 text-right">Variance</th>
                <th class="px-2.5 py-2 border border-slate-300 text-center bg-blue-100">Item FX</th>
                <th class="px-3 py-2 border border-slate-300 text-right bg-slate-200">Actual MMK Eq.</th>
              </tr>
            </thead>
            <tbody>${body || '<tr><td colspan="9" class="p-6 text-center text-slate-400">ဒေတာမရှိပါ</td></tr>'}</tbody>
          </table>
        </div>`;
    };

    root.innerHTML = `
      <div class="space-y-4">
        <!-- Part 2 Control Bar -->
        <div class="bg-[#0f172a] text-white rounded-2xl p-4 border border-slate-700 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-bold flex items-center gap-2">📋 Part 2: Monthly Budget Master <span class="text-amber-300 text-xs font-normal">(FY2027 Structure &bull; 9 Tabs)</span></h2>
              <p class="text-[11px] text-slate-300 mt-0.5">Estimate FX: <b>${estFx}</b> &bull; Default Actual FX: <b class="text-amber-300">${defActFx}</b> &bull; Part 1 (FY2027 Estimate) ကို မထိခိုက်ဘဲ Actual သာ Sync ဝင်ပါမည်။</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <select id="ops-month-sel" class="bg-slate-800 text-white border border-slate-600 rounded-lg px-2.5 py-1.5 font-bold cursor-pointer">
                ${OpsConfigModule.MONTHS.map((m, i) => `<option value="${i}" ${i === activeMonthIdx ? 'selected' : ''}>${m} 2027</option>`).join('')}
              </select>
              <select id="ops-role-sel" class="bg-slate-800 text-amber-300 border border-slate-600 rounded-lg px-2.5 py-1.5 font-bold cursor-pointer">
                ${Object.entries(OpsConfigModule.ROLES).map(([k, r]) => `<option value="${k}" ${k === roleKey ? 'selected' : ''}>${r.label}</option>`).join('')}
              </select>
              ${role.isAdmin ? `
                <div class="flex items-center gap-1 bg-slate-800 border border-slate-600 rounded-lg px-2 py-1">
                  <span class="text-slate-300">FX:</span>
                  <input type="number" id="ops-def-fx" value="${defActFx}" class="w-14 bg-slate-900 text-amber-300 font-bold text-center rounded px-1 py-0.5" />
                </div>` : ''}
              <button id="ops-btn-sync" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm">💾 Save &amp; Sync Actuals</button>
            </div>
          </div>

          <!-- 9 Tabs Bar -->
          <div class="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-700/80">
            ${allowedTabs.map(t => `
              <button class="ops-tab-btn px-3 py-1 rounded-md text-[11px] font-semibold transition whitespace-nowrap ${
                activeTab === t.id ? 'bg-[#c5a059] text-[#0f172a] font-bold shadow-sm' : 'text-slate-200 hover:bg-slate-700'
              }" data-tab="${t.id}">${t.label}</button>
            `).join('')}
          </div>
        </div>

        <!-- Non-Current Month Warning -->
        ${isNonCurrent ? `
          <div class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 font-semibold flex flex-wrap items-center justify-between gap-2">
            <span>⚠️ သတိပြုရန်: လက်ရှိ ပြက္ခဒိန်လ (${OpsConfigModule.MONTHS[calMonthIdx]}) မဟုတ်သော <b>${OpsConfigModule.MONTHS[activeMonthIdx]} 2027</b> ၏ ဒေတာကို ကြည့်ရှု/ပြင်ဆင်နေပါသည်။</span>
            <button id="ops-btn-cur-month" class="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold">လက်ရှိလသို့ ပြန်သွားမည်</button>
          </div>` : ''}

        <!-- KPI Strip -->
        ${activeTab !== 'hr' ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm"><div class="text-[11px] font-bold text-slate-500">Active Tab / Lines</div><div class="text-sm font-extrabold text-[#0f172a] mt-1">${tabObj?.label || ''} &bull; ${rows.length}</div></div>
            <div class="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm"><div class="text-[11px] font-bold text-slate-500">${role.showRev ? 'Revenue (Est / Act Eq.)' : 'Revenue Access'}</div><div class="text-sm font-extrabold ${role.showRev ? 'text-emerald-700' : 'text-rose-600'} mt-1 tabular-nums">${role.showRev ? `${fmt(revEstEq)} / ${fmt(revActEq)}` : '🔒 Hidden'}</div></div>
            <div class="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm"><div class="text-[11px] font-bold text-slate-500">Expense (Est @${estFx} / Act @Item FX)</div><div class="text-sm font-extrabold text-amber-700 mt-1 tabular-nums">${fmt(expEstEq)} / ${fmt(expActEq)}</div></div>
            <div class="bg-[#0f172a] text-white rounded-xl p-3.5 border border-[#c5a059]/60 shadow-sm"><div class="text-[11px] font-bold text-amber-300">Net Variance (MMK Eq.)</div><div class="text-sm font-extrabold tabular-nums mt-1">${fmt((revActEq - expActEq) - (revEstEq - expEstEq))}</div></div>
          </div>` : ''}

        <!-- Sheet Table Card -->
        <div class="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden">
          ${activeTab === 'hr' ? buildHrHtml() : buildBudgetTableHtml()}
        </div>
      </div>
    `;

    // Bind events
    const mSel = document.getElementById('ops-month-sel');
    if (mSel) mSel.onchange = (e) => { ui.opsMonth = parseInt(e.target.value, 10) || 0; rerender(); };

    const rSel = document.getElementById('ops-role-sel');
    if (rSel) rSel.onchange = (e) => { ui.opsRole = e.target.value; rerender(); };

    const fxInp = document.getElementById('ops-def-fx');
    if (fxInp) fxInp.onchange = (e) => { ops.defaultActualFx[activeMonthIdx] = Number(e.target.value) || estFx; OpsStorageModule.save(ops); rerender(); };

    const curBtn = document.getElementById('ops-btn-cur-month');
    if (curBtn) curBtn.onclick = () => { ui.opsMonth = calMonthIdx; rerender(); };

    root.querySelectorAll('.ops-tab-btn').forEach(btn => {
      btn.onclick = () => { ui.opsSheet = btn.getAttribute('data-tab'); rerender(); };
    });

    root.querySelectorAll('.ops-hr-bu').forEach(btn => {
      btn.onclick = () => { ui.opsHrBu = btn.getAttribute('data-bu'); rerender(); };
    });

    root.querySelectorAll('.ops-est-inp').forEach(inp => {
      inp.onchange = (e) => {
        const idx = parseInt(e.target.getAttribute('data-idx'), 10);
        if (ops.lines[idx]) { ops.lines[idx].est[activeMonthIdx] = Number(e.target.value) || 0; OpsStorageModule.save(ops); rerender(); }
      };
    });

    root.querySelectorAll('.ops-act-inp').forEach(inp => {
      inp.onchange = (e) => {
        const idx = parseInt(e.target.getAttribute('data-idx'), 10);
        if (ops.lines[idx]) { ops.lines[idx].act[activeMonthIdx] = Number(e.target.value) || 0; OpsStorageModule.save(ops); rerender(); }
      };
    });

    root.querySelectorAll('.ops-fx-inp').forEach(inp => {
      inp.onchange = (e) => {
        const idx = parseInt(e.target.getAttribute('data-idx'), 10);
        const val = e.target.value.trim();
        if (ops.lines[idx]) { ops.lines[idx].customFx[activeMonthIdx] = val === '' ? null : (Number(val) || null); OpsStorageModule.save(ops); rerender(); }
      };
    });

    const syncBtn = document.getElementById('ops-btn-sync');
    if (syncBtn) syncBtn.onclick = () => {
      OpsStorageModule.save(ops);
      const count = OpsStorageModule.syncActualsToPart1(ops, state, activeMonthIdx);
      saveAndToast(`${OpsConfigModule.MONTHS[activeMonthIdx]} 2027 Actuals (${count} လိုင်း) ကို Part 1 သို့ Sync သိမ်းဆည်းပြီးပါပြီ။ (Part 1 Estimate မပြောင်းပါ)`);
    };
  }
};
