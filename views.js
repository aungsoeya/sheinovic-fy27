/* =====================================================================
 * 5. VIEWS MODULE (js/views.js)
 * All Dashboard & Input View Renderers
 * ===================================================================== */
const ViewsModule = {
  _charts: [],
  destroyCharts() {
    if (Array.isArray(this._charts)) {
      this._charts.forEach(c => { try { c.destroy(); } catch (e) {} });
    }
    this._charts = [];
  },

  renderExecutiveOverview(root, state, ui, rerender) {
    this.destroyCharts();
    const fx = Number(state.settings?.estimateFx) || 160;
    const mode = ui.overviewMode || 'compare'; // 'plan' | 'actual' | 'compare'
    const isThbConv = (it) => it.sheet === 'mya' && /thailand|thai|mmk eq\./i.test(it.desc);

    const calcSeries = (srcKey) => {
      const revM = Array(12).fill(0);
      const costM = Array(12).fill(0);
      const revByBU = { CS: 0, BPO: 0, KIBO: 0 };
      const costByBU = { CS: 0, BPO: 0, KIBO: 0, HOLD_CJ: 0 };

      state.budgetItems.forEach(it => {
        const arr = srcKey === 'actual' ? it.actuals : it.targets;
        arr.forEach((v, i) => {
          const rate = srcKey === 'actual' ? (Number(state.settings?.actualFx?.[i]) || fx) : fx;
          const val = (Number(v) || 0) * (it.ccy === 'THB' ? rate : 1);
          if (it.category === 'Revenue') {
            revM[i] += val;
            if (revByBU[it.bu_id] !== undefined) revByBU[it.bu_id] += val;
          } else {
            costM[i] += val;
            if (costByBU[it.bu_id] !== undefined) costByBU[it.bu_id] += val;
            else if (it.bu_id === 'HOLD' || it.bu_id === 'CJ') costByBU.HOLD_CJ += val;
          }
        });
      });

      const profitM = revM.map((r, i) => r - costM[i]);
      const totRev = revM.reduce((a, b) => a + b, 0);
      const totCost = costM.reduce((a, b) => a + b, 0);
      const totProfit = totRev - totCost;

      let rM = Number(state.settings?.openingCashMMK) || 0;
      let rT = Number(state.settings?.openingCashTHB) || 0;
      const closeMMK = [];
      const closeTHB = [];
      for (let i = 0; i < 12; i++) {
        let inM = 0, outM = 0, inT = 0, outT = 0;
        const rate = srcKey === 'actual' ? (Number(state.settings?.actualFx?.[i]) || fx) : fx;
        state.budgetItems.forEach(it => {
          const arr = srcKey === 'actual' ? it.actuals : it.targets;
          const n = Number(arr[i]) || 0;
          const isRev = it.category === 'Revenue';
          if (it.ccy === 'THB') {
            if (isRev) inT += n; else outT += n;
          } else if (isThbConv(it)) {
            const thbVal = Math.round(n / rate);
            if (isRev) inT += thbVal; else outT += thbVal;
          } else {
            if (isRev) inM += n; else outM += n;
          }
        });
        rM += (inM - outM);
        rT += (inT - outT);
        closeMMK.push(rM);
        closeTHB.push(rT);
      }

      return { revM, costM, profitM, revByBU, costByBU, totRev, totCost, totProfit, closeMMK, closeTHB };
    };

    const plan = calcSeries('plan');
    const act = calcSeries('actual');
    const d = mode === 'actual' ? act : plan;
    const isCmp = mode === 'compare';

    const marginPct = d.totRev > 0 ? ((d.totProfit / d.totRev) * 100).toFixed(1) : '0.0';
    const toM = (v) => (v / 1e6).toFixed(1) + 'M';
    const pct = (v, t) => t > 0 ? Math.min(100, Math.max(0, Math.round((v / t) * 100))) : 0;
    const achPct = (a, p) => p > 0 ? ((a / p) * 100).toFixed(1) + '%' : '0.0%';

    root.innerHTML = `
      <div class="space-y-6">
        <!-- Hero Banner with Plan / Actual / Compare Switcher -->
        <div class="bg-[#0f172a] text-white rounded-2xl p-5 border border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold flex items-center gap-2">🏠 FY2027 Executive Overview</h2>
            <p class="text-xs text-slate-300 mt-0.5">BOD Infographic Dashboard &bull; Mode: <b class="text-amber-300">${mode === 'plan' ? 'Plan (Estimate Target)' : (mode === 'actual' ? 'Actual' : 'Plan vs Actual Compare')}</b> &bull; Fixed FX: ${fx} MMK/THB</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button class="ov-mode px-3 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'plan' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="plan">Plan (Target)</button>
              <button class="ov-mode px-3 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="actual">Actual</button>
              <button class="ov-mode px-3 py-1.5 rounded-lg text-xs font-semibold transition ${mode === 'compare' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="compare">Compare (Plan vs Actual)</button>
            </div>
            <span class="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold w-fit">FY2027 (Jan–Dec)</span>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">${isCmp ? 'FY27 Revenue (Actual vs Plan)' : 'Total FY27 Revenue'}</div>
            <div class="text-2xl font-bold text-[#0f172a] mt-1 tabular-nums">${toM(isCmp ? act.totRev : d.totRev)} <span class="text-xs font-semibold text-slate-400">MMK</span></div>
            <div class="text-[11px] font-semibold mt-1 ${isCmp ? 'text-[#1e3a8a]' : 'text-emerald-600'}">
              ${isCmp ? `Plan: ${toM(plan.totRev)} &bull; Ach: ${achPct(act.totRev, plan.totRev)}` : 'CS + BPO + KIBO (Eq.)'}
            </div>
          </div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">${isCmp ? 'FY27 Cost (Actual vs Plan)' : 'Total Cost & Outflow'}</div>
            <div class="text-2xl font-bold text-rose-600 mt-1 tabular-nums">${toM(isCmp ? act.totCost : d.totCost)} <span class="text-xs font-semibold text-slate-400">MMK</span></div>
            <div class="text-[11px] text-slate-500 font-medium mt-1">
              ${isCmp ? `Plan: ${toM(plan.totCost)} &bull; ${achPct(act.totCost, plan.totCost)}` : 'Incl. Supporting & Holding'}
            </div>
          </div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">${isCmp ? 'Net Profit (Actual vs Plan)' : 'Net Profit / Surplus'}</div>
            <div class="text-2xl font-bold ${(isCmp ? act.totProfit : d.totProfit) >= 0 ? 'text-emerald-600' : 'text-rose-600'} mt-1 tabular-nums">${toM(isCmp ? act.totProfit : d.totProfit)} <span class="text-xs font-semibold text-slate-400">MMK</span></div>
            <div class="text-[11px] font-semibold text-[#1e3a8a] mt-1">
              ${isCmp ? `Plan: ${toM(plan.totProfit)} &bull; Var: ${toM(act.totProfit - plan.totProfit)}` : `Net Margin: ${marginPct}%`}
            </div>
          </div>
          <div class="bg-[#0f172a] text-white rounded-2xl p-5 border border-[#c5a059]/60 shadow-sm">
            <div class="text-[11px] font-bold text-amber-300 uppercase tracking-wide">Closing Cash (Dec 27)</div>
            <div class="text-lg font-bold mt-1 tabular-nums">${CalcModule.fmt(d.closeMMK[11])} <span class="text-[11px] font-normal text-slate-300">MMK</span></div>
            <div class="text-sm font-semibold text-teal-300 mt-0.5 tabular-nums">${CalcModule.fmt(d.closeTHB[11])} <span class="text-[11px] font-normal text-slate-300">THB</span></div>
          </div>
        </div>

        <!-- Main Charts Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div class="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <h3 class="text-sm font-bold text-[#0f172a] mb-3">${isCmp ? '📊 Monthly Plan vs Actual Revenue (MMK Millions)' : '📊 Monthly Revenue vs Cost vs Profit (MMK Millions)'}</h3>
            <div class="relative h-72 w-full"><canvas id="chart-rev-cost"></canvas></div>
          </div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col">
            <h3 class="text-sm font-bold text-[#0f172a] mb-3">🍩 Revenue Share by BU (${mode === 'actual' ? 'Actual' : 'Plan'})</h3>
            <div class="relative h-64 w-full flex-1"><canvas id="chart-bu-donut"></canvas></div>
          </div>
        </div>

        <!-- Cash Position Trend -->
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <h3 class="text-sm font-bold text-[#0f172a] mb-3">💹 Cash Position Trend (Closing Balance — MMK Millions)</h3>
          <div class="relative h-64 w-full"><canvas id="chart-cash-trend"></canvas></div>
        </div>

        <!-- BU Health Mini Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${[
            { name: 'Charmya Study (CS)', rev: d.revByBU.CS, cost: d.costByBU.CS, color: 'bg-[#1e3a8a]' },
            { name: 'BPO', rev: d.revByBU.BPO, cost: d.costByBU.BPO, color: 'bg-[#c5a059]' },
            { name: 'KIBO (Jan–Jun)', rev: d.revByBU.KIBO, cost: d.costByBU.KIBO, color: 'bg-teal-600' }
          ].map(b => {
            const p = b.rev - b.cost;
            const share = pct(b.rev, d.totRev);
            return `
              <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-[#0f172a]">${b.name}</span>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${share}% share</span>
                </div>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full ${b.color} rounded-full" style="width:${share}%"></div>
                </div>
                <div class="flex justify-between text-[11px] text-slate-600 pt-1">
                  <span>Rev: <b class="text-slate-900">${toM(b.rev)}</b></span>
                  <span>Cost: <b class="text-rose-600">${toM(b.cost)}</b></span>
                  <span>Net: <b class="${p >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${toM(p)}</b></span>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`;

    root.querySelectorAll('.ov-mode').forEach(btn => {
      btn.onclick = () => { ui.overviewMode = btn.getAttribute('data-m'); rerender(); };
    });

    if (typeof Chart === 'undefined') return;

    // 1. Bar + Line Chart
    const c1Datasets = isCmp
      ? [
          { label: 'Plan Revenue', data: plan.revM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#94a3b8', borderRadius: 4 },
          { label: 'Actual Revenue', data: act.revM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#1e3a8a', borderRadius: 4 },
          { label: 'Plan Cost', data: plan.costM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#fda4af', borderRadius: 4 },
          { label: 'Actual Cost', data: act.costM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#e11d48', borderRadius: 4 }
        ]
      : [
          { label: 'Revenue', data: d.revM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#1e3a8a', borderRadius: 4 },
          { label: 'Cost', data: d.costM.map(v => +(v / 1e6).toFixed(2)), backgroundColor: '#e11d48', borderRadius: 4 },
          { label: 'Net Profit', data: d.profitM.map(v => +(v / 1e6).toFixed(2)), type: 'line', borderColor: '#c5a059', backgroundColor: '#c5a059', borderWidth: 2.5, tension: 0.3 }
        ];

    const c1 = new Chart(document.getElementById('chart-rev-cost'), {
      type: 'bar',
      data: { labels: ConfigModule.MONTHS, datasets: c1Datasets },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }
    });

    // 2. Donut Chart: Revenue Share by BU
    const c2 = new Chart(document.getElementById('chart-bu-donut'), {
      type: 'doughnut',
      data: {
        labels: ['Charmya Study (CS)', 'BPO', 'KIBO'],
        datasets: [{ data: [+(d.revByBU.CS/1e6).toFixed(2), +(d.revByBU.BPO/1e6).toFixed(2), +(d.revByBU.KIBO/1e6).toFixed(2)], backgroundColor: ['#1e3a8a', '#c5a059', '#0d9488'], borderWidth: 2 }]
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' } } }
    });

    // 3. Area Line Chart: Cash Position Trend
    const c3Datasets = isCmp
      ? [
          { label: 'Plan Closing Cash (MMK M)', data: plan.closeMMK.map(v => +(v / 1e6).toFixed(2)), borderColor: '#1e3a8a', backgroundColor: 'rgba(30, 58, 138, 0.08)', fill: false, borderWidth: 2.5, tension: 0.3 },
          { label: 'Actual Closing Cash (MMK M)', data: act.closeMMK.map(v => +(v / 1e6).toFixed(2)), borderColor: '#c5a059', backgroundColor: 'rgba(197, 160, 89, 0.14)', fill: true, borderWidth: 2.5, tension: 0.3 }
        ]
      : [
          { label: 'Closing Cash (MMK Millions)', data: d.closeMMK.map(v => +(v / 1e6).toFixed(2)), borderColor: '#0f172a', backgroundColor: 'rgba(15, 23, 42, 0.12)', fill: true, borderWidth: 2.5, tension: 0.3 }
        ];

    const c3 = new Chart(document.getElementById('chart-cash-trend'), {
      type: 'line',
      data: { labels: ConfigModule.MONTHS, datasets: c3Datasets },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }
    });

    this._charts.push(c1, c2, c3);
  },

  renderSupporting(root, state, ui, rerender) {
    const mIdxs = ui.supMonths && ui.supMonths.length ? ui.supMonths : [0,1,2,3,4,5,6,7,8,9,10,11];
    const supRows = state.hrRows.filter(r => r.bu_id === 'SUP');
    const mmkRows = supRows.filter(r => r.ccy === 'MMK');
    const thbRows = supRows.filter(r => r.ccy === 'THB');

    const renderGroup = (title, badgeCls, rows, ccy, allocId) => {
      const allocItem = state.budgetItems.find(it => it.id === allocId);
      const totM = Array(12).fill(0);
      const rowsHtml = rows.map(r => {
        const fy = mIdxs.reduce((s, m) => s + (Number(r.monthly[m]) || 0), 0);
        r.monthly.forEach((v, i) => { totM[i] += Number(v) || 0; });
        return `<tr class="border-b hover:bg-slate-50">
          <td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${r.code}</span>${r.name} — ${r.comp}</td>
          <td class="px-2 py-1.5 text-center text-slate-500">${ccy}</td>
          ${mIdxs.map(m => `<td class="px-2.5 py-1.5 text-right tabular-nums">${CalcModule.fmt(r.monthly[m])}</td>`).join('')}
          <td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(fy)}</td>
        </tr>`;
      }).join('');
      const hrTotFy = mIdxs.reduce((s, m) => s + totM[m], 0);
      const fx = Number(state.settings.estimateFx) || 160;
      const fullAllocM = allocItem ? allocItem.targets.map(v => ccy === 'THB' ? (Number(v) || 0) * 2 / fx : (Number(v) || 0) * 2) : Array(12).fill(0);
      const otherOpexM = fullAllocM.map((v, i) => Math.max(0, v - totM[i]));
      const otherFy = mIdxs.reduce((s, m) => s + otherOpexM[m], 0);

      // Itemized Office & Admin Opex lines (from budgetItems E-2.5.1 - E-2.5.4 if added, plus remainder)
      const opexPrefix = ccy === 'MMK' ? 'cs_sup_opex_' : 'cs_sup_th_opex_';
      const customOpexItems = state.budgetItems.filter(it => it.id.startsWith(opexPrefix));
      const opexSumM = Array(12).fill(0);
      const customOpexHtml = customOpexItems.map(it => {
        const vals = it.targets.map(v => ccy === 'THB' ? (Number(v) || 0) * 2 / fx : (Number(v) || 0) * 2);
        vals.forEach((v, i) => { opexSumM[i] += v; });
        const fy = mIdxs.reduce((s, m) => s + vals[m], 0);
        return `<tr class="border-b hover:bg-slate-50">
          <td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.desc.replace(/\s*\(50%\)/i, '')}</td>
          <td class="px-2 py-1.5 text-center text-slate-500">${ccy}</td>
          ${mIdxs.map(m => `<td class="px-2.5 py-1.5 text-right tabular-nums">${CalcModule.fmt(vals[m])}</td>`).join('')}
          <td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(fy)}</td>
        </tr>`;
      }).join('');
      const remOpexM = otherOpexM.map((v, i) => Math.max(0, v - opexSumM[i]));
      const remOpexFy = mIdxs.reduce((s, m) => s + remOpexM[m], 0);

      const unexpItem = state.budgetItems.find(it => it.id === (ccy === 'THB' ? 'cs_sup_unexp_thb' : 'cs_sup_unexp_mmk'));
      const unexpM = unexpItem ? unexpItem.targets.map(v => ccy === 'THB' ? (Number(v) || 0) * 2 / fx : (Number(v) || 0) * 2) : Array(12).fill(0);
      const unexpFy = mIdxs.reduce((s, m) => s + unexpM[m], 0);
      const grandM = fullAllocM.map((v, i) => Math.max(v, totM[i] + opexSumM[i]) + unexpM[i]);
      const grandFy = mIdxs.reduce((s, m) => s + grandM[m], 0);

      return `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="${badgeCls} px-5 py-3 flex items-center justify-between">
            <h3 class="font-bold text-sm">${title}</h3>
            <span class="text-xs font-mono opacity-90">Total: ${CalcModule.fmt(grandFy)} ${ccy}</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-[#1e3a8a] text-white">
                <tr>
                  <th class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th>
                  <th class="px-2 py-2 text-center">CCY</th>
                  ${mIdxs.map(m => `<th class="px-2.5 py-2 text-right">${ConfigModule.MONTHS[m]}</th>`).join('')}
                  <th class="px-3 py-2 text-right bg-[#0f172a]">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr class="bg-blue-50/70 font-bold text-slate-800 border-b"><td colspan="${3 + mIdxs.length}" class="px-4 py-1.5 text-[11px] uppercase tracking-wider sticky-col bg-blue-50/70">HR Supporting (${ccy})</td></tr>
                ${rowsHtml}
                <tr class="bg-slate-100 font-bold border-y border-slate-200">
                  <td class="px-4 py-2 sticky-col bg-slate-100">Total HR Supporting (${ccy})</td>
                  <td class="px-2 py-2 text-center">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(totM[m])}</td>`).join('')}
                  <td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(hrTotFy)}</td>
                </tr>
                <tr class="bg-blue-50/70 font-bold text-slate-800 border-b"><td colspan="${3 + mIdxs.length}" class="px-4 py-1.5 text-[11px] uppercase tracking-wider sticky-col bg-blue-50/70">Office &amp; Admin Opex (${ccy})</td></tr>
                ${customOpexHtml}
                ${remOpexFy > 0 ? `<tr class="border-b hover:bg-slate-50">
                  <td class="px-4 py-2 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">E-2.5</span>Other Office &amp; Admin Opex (${ccy})</td>
                  <td class="px-2 py-2 text-center text-slate-500">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(remOpexM[m])}</td>`).join('')}
                  <td class="px-3 py-2 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(remOpexFy)}</td>
                </tr>` : ''}
                <tr class="bg-slate-100 font-bold border-y border-slate-200">
                  <td class="px-4 py-2 sticky-col bg-slate-100">Total Office &amp; Admin Opex (${ccy})</td>
                  <td class="px-2 py-2 text-center">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(otherOpexM[m])}</td>`).join('')}
                  <td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(otherFy)}</td>
                </tr>
                ${unexpItem ? `<tr class="border-b hover:bg-slate-50 bg-amber-50/40">
                  <td class="px-4 py-2 sticky-col bg-amber-50/40 whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${unexpItem.code}</span>Unexpected Cost (${ccy})</td>
                  <td class="px-2 py-2 text-center">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(unexpM[m])}</td>`).join('')}
                  <td class="px-3 py-2 text-right tabular-nums font-semibold bg-amber-50/70">${CalcModule.fmt(unexpFy)}</td>
                </tr>` : ''}
                <tr class="bg-[#0f172a] text-white font-bold">
                  <td class="px-4 py-2.5 sticky-col bg-[#0f172a]">Grand Total ${title}</td>
                  <td class="px-2 py-2.5 text-center">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmt(grandM[m])}</td>`).join('')}
                  <td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmt(grandFy)}</td>
                </tr>
                <tr class="bg-emerald-50 font-semibold text-emerald-950 border-t border-emerald-200">
                  <td class="px-4 py-2 sticky-col bg-emerald-50">↳ CS Share (50%) / BPO Share (50%) — Each</td>
                  <td class="px-2 py-2 text-center">${ccy}</td>
                  ${mIdxs.map(m => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(grandM[m] / 2)}</td>`).join('')}
                  <td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(grandFy / 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>`;
    };

    root.innerHTML = `
      <div class="space-y-6">
        <div class="bg-[#0f172a] text-white rounded-2xl p-5 shadow-sm border border-slate-700 flex flex-col gap-3">
          <div>
            <h2 class="text-lg font-bold">Supporting Cost — မြန်မာ (MMK) &amp; ထိုင်း (THB)</h2>
            <p class="text-xs text-slate-300 mt-0.5">BU အလိုက် 50:50 (CS 50% / BPO 50%) ခွဲဝေထားပြီး Cash Flow (CF.27) တွင် တိုက်ရိုက် ငွေထွက် (Cash Outflow) အဖြစ် ထည့်သွင်းတွက်ချက်ထားပါသည်။</p>
          </div>
          <div class="bg-white rounded-xl p-3 text-slate-900">${CalcModule.buildPeriodBar('sup', mIdxs)}</div>
        </div>
        ${renderGroup('၁။ မြန်မာ Supporting Cost (MMK)', 'bg-[#1e3a8a] text-white', mmkRows, 'MMK', 'cs_sup1')}
        ${renderGroup('၂။ ထိုင်း Supporting Cost (THB)', 'bg-teal-800 text-white', thbRows, 'THB', 'cs_sup2')}
      </div>`;

    const allBtn = root.querySelector('.sup-all');
    if (allBtn) allBtn.onclick = () => { ui.supMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.sup-per').forEach(btn => { btn.onclick = () => { ui.supMonths = CalcModule.toggleMonth(ui.supMonths || [0,1,2,3,4,5,6,7,8,9,10,11], parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderNotes(root) {
    root.innerHTML = `
      <div class="space-y-6">
        <div class="bg-[#0f172a] text-white rounded-2xl p-6 shadow-sm border border-slate-700">
          <h2 class="text-xl font-bold flex items-center gap-2">📌 FY2027 Budget Notes &amp; Strategic Plans</h2>
          <p class="text-xs text-slate-300 mt-1">FY2027 ဘတ်ဂျက်ဖွဲ့စည်းပုံ (Structure &amp; Concept)၊ Budget Notes နှင့် BPO, KIBO, Charmya Study Revenue Plans၊ HR Cost ပြောင်းလဲမှုများကို အပြည့်အစုံ စုစည်းဖော်ပြထားပါသည်။</p>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#1e3a8a] text-white px-5 py-3.5"><h3 class="font-bold text-sm">၁။ FY2027 ဘတ်ဂျက်နှင့် ငွေသားစီးဆင်းမှု ဖွဲ့စည်းပုံ (Structure &amp; Concept)</h3></div>
          <div class="p-5 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>စာရင်းဇယားများကို ပိုမိုရှင်းလင်းစေရန်နှင့် လက်တွေ့ငွေသားစီးဆင်းမှု (Actual Cash Position) ကို တိကျစွာ သိရှိနိုင်ရန် အောက်ပါအတိုင်း ဖွဲ့စည်းတည်ဆောက်ထားပါသည်—</p>
            <div class="space-y-2.5">
              <div>
                <h4 class="font-bold text-[#0f172a]">၁။ FY.27.SNV.Mya (MMK Cash Budget)</h4>
                <ul class="list-disc pl-5 mt-1 space-y-0.5">
                  <li>မူရင်း <b>ကျပ်ငွေ (MMK)</b> ဖြင့် အမှန်တကယ် ဝင်/ထွက်မည့် ငွေသားစာရင်းအားလုံးကို တိုက်ရိုက် ဖော်ပြထားပါသည်။</li>
                  <li><b>Myanmar Supporting Cost အပြည့်အစုံ (100%)</b>၊ <b>CS နှင့် BPO (MMK ဝင်ငွေ/စရိတ်)</b> နှင့် <b>Holding (MMK)</b> တို့ အားလုံးကို စုစည်းထည့်သွင်းထားပါသည်။</li>
                </ul>
              </div>
              <div>
                <h4 class="font-bold text-[#0f172a]">၂။ FY.27.SNV.Thai (THB Cash Budget)</h4>
                <ul class="list-disc pl-5 mt-1 space-y-0.5">
                  <li>မူရင်း <b>ဘတ်ငွေ (THB)</b> ဖြင့် အမှန်တကယ် ဝင်/ထွက်မည့် ငွေသားစာရင်းအားလုံးကို တိုက်ရိုက် ဖော်ပြထားပါသည်။</li>
                  <li><b>KIBO (THB)</b>၊ <b>Thai Supporting Cost အပြည့်အစုံ (100%)</b>၊ <b>CS &amp; BPO အတွက် ထိုင်းဘတ်ငွေဖြင့် ပေးချေရသည့် လစာ/နေထိုင်စရိတ်/Visa Allowance</b> နှင့် <b>Holding &amp; Chanmya Job (CJ) (THB)</b> စရိတ်အားလုံးကို စုစည်းထည့်သွင်းထားပါသည်။</li>
                </ul>
              </div>
              <div>
                <h4 class="font-bold text-[#0f172a]">၃။ MM.BU.FY27 &amp; TH.BU.FY27 (BU Budgets / P&amp;L View)</h4>
                <ul class="list-disc pl-5 mt-1 space-y-0.5">
                  <li>လုပ်ငန်းယူနစ်တစ်ခုချင်းစီ၏ အမြတ်အရှုံး (P&amp;L) ကို သုံးသပ်နိုင်ရန် <b>MM.BU.FY27</b> (CS နှင့် BPO — Supporting Cost 50:50 ခွဲဝေချက်အပါအဝင်) နှင့် <b>TH.BU.FY27</b> (KIBO သီးသန့်) ဟူ၍ ခွဲခြားထားပါသည်။</li>
                  <li>Holding နှင့် Chanmya Job (CJ) စရိတ်များကို BU P&amp;L များတွင် မထည့်ဘဲ <b>Cash Budget / Cash Flow (CF.27)</b> တွင်သာ ထည့်သွင်းထားပါသည်။</li>
                </ul>
              </div>
              <div>
                <h4 class="font-bold text-[#0f172a]">၄။ Supporting Cost</h4>
                <ul class="list-disc pl-5 mt-1 space-y-0.5">
                  <li>မြန်မာ Supporting Cost (MMK) နှင့် ထိုင်း Supporting Cost (THB) ဟူ၍ (၂) ပိုင်းခွဲကာ အသေးစိတ် စာရင်းလိုင်းများ (HR နှင့် အခြားရုံးသုံးစရိတ်များ) ဖြင့် သီးသန့်ဖော်ပြထားပါသည်။</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#c5a059] text-[#0f172a] px-5 py-3.5"><h3 class="font-bold text-sm">၂။ FY2027 Budget Notes</h3></div>
          <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
            <div><h4 class="font-bold text-[#0f172a] mb-1">၁။ Charmya Study (CS) — Marketing Cost</h4><p>Marketing အတွက် January မှ December အထိ တစ်လ 3,000,000 MMK နှုန်းဖြင့် တစ်နှစ် 36,000,000 MMK လျာထားပါတယ်။ BU Budget မှာ E-2.2.4 — Monthly Marketing Allocation အဖြစ် သတ်မှတ်ထားပြီး Cash Flow Summary မှာ Operating Cost အောက် ထည့်တွက်ထားပါတယ်။</p></div>
            <div class="pt-3 border-t border-slate-100"><h4 class="font-bold text-[#0f172a] mb-1">၂။ Charmya Study (CS) — Referral Fee (E-1.2)</h4><p>Interview အောင်တဲ့ Referral ကျောင်းသားတစ်ဦးလျှင် <b>၁၀၀,၀၀၀ ကျပ် (၁ သိန်း)</b> ကို Interview အောင်တဲ့လမှာ ပေးဖို့ သတ်မှတ်ခဲ့ပါတယ်။ Budget တွက်ရာမှာ Interview အောင်သူတွေရဲ့ <b>၅၀%</b> ကို Referral Channel က လာသူ လို့ ခန့်မှန်းထားပါတယ်။ ဥပမာ Interview အောင်သူ ၅၀ ဦးရှိရင် Referral ကျောင်းသား ၂၅ ဦး × ၁ သိန်း = ၂၅ သိန်း ထည့်တွက်ပါတယ်။</p></div>
            <div class="pt-3 border-t border-slate-100 space-y-2">
              <h4 class="font-bold text-[#0f172a]">၃။ HR Reserve Fund</h4>
              <p>March မှ December အထိ လစာတိုးခြင်းနှင့် ဝန်ထမ်းအသစ်ခန့်အပ်ခြင်း အတွက် အခြေခံ HR Cost ပေါ် 25% လျာထားပါတယ်။ January နဲ့ February မှာ ဒီ 25% reserve ကို မထည့်ထားပါ။</p>
              <div class="overflow-x-auto border rounded-xl max-w-md"><table class="w-full text-left border-collapse"><thead class="bg-slate-100 text-slate-800 font-bold"><tr><th class="px-3 py-2">BU</th><th class="px-3 py-2 text-right">တစ်လ MMK</th><th class="px-3 py-2 text-right">တစ်လ THB</th></tr></thead><tbody><tr class="border-t"><td class="px-3 py-1.5">Charmya Study</td><td class="px-3 py-1.5 text-right tabular-nums">612,500</td><td class="px-3 py-1.5 text-right tabular-nums">10,150</td></tr><tr class="border-t"><td class="px-3 py-1.5">BPO</td><td class="px-3 py-1.5 text-right tabular-nums">562,500</td><td class="px-3 py-1.5 text-right tabular-nums">19,700</td></tr><tr class="border-t bg-slate-50 font-semibold"><td class="px-3 py-1.5">စုစုပေါင်း တစ်လ</td><td class="px-3 py-1.5 text-right tabular-nums">1,175,000</td><td class="px-3 py-1.5 text-right tabular-nums">29,850</td></tr><tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">March–December စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">11,750,000</td><td class="px-3 py-2 text-right tabular-nums">298,500</td></tr></tbody></table></div>
            </div>
            <div class="pt-3 border-t border-slate-100"><h4 class="font-bold text-[#0f172a] mb-1">၄။ KIBO — June 2027 အထိ</h4><p>KIBO ရဲ့ ဝင်ငွေနဲ့ လည်ပတ်စရိတ်ကို January မှ June 2027 အထိ လျာထားပါတယ်။ Freelance Teacher အတွက် တစ်လ 4,000 THB ပါဝင်ပါတယ်။ June မှာ KIBO အလုပ်ရပ်စဲမှု နစ်နာကြေး (Staff Severance Pay) အဖြစ် Weeradech Saenta — 90,000 THB နဲ့ Suttida Homdee — 60,000 THB၊ စုစုပေါင်း 150,000 THB ထည့်ထားပါတယ်။</p></div>
            <div class="pt-3 border-t border-slate-100"><h4 class="font-bold text-[#0f172a] mb-1">၅။ Supporting Cost — BU P&amp;L အတွက် 50% / 50% (Cash Budget တွင် 100%)</h4><p>BU P&amp;L (MM.BU.FY27) တွက်ချက်ရာတွင်သာ Myanmar နဲ့ Thailand Supporting Cost ကို BPO 50%၊ Charmya Study 50% ခွဲဝေထည့်ထားပါတယ်။ <b>Cash Budget (FY.27.SNV.Mya / Thai)</b> နှင့် <b>Cash Flow (CF.27)</b> မှာတော့ ခွဲဝေခြင်းမပြုဘဲ Myanmar Supporting 100% ကို MMK ကော်လံထဲ၊ Thailand Supporting 100% ကို THB ကော်လံထဲ တိုက်ရိုက် ငွေထွက်အဖြစ် ထည့်ထားပါတယ်။</p></div>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#1e3a8a] text-white px-5 py-3.5"><h3 class="font-bold text-sm">၃။ BPO FY2027 Revenue Plan</h3></div>
          <div class="p-5 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>BPO ရဲ့ FY2027 ဝင်ငွေရည်မှန်းချက်က တစ်လ <b>ကျပ် 62.75 သန်း</b>၊ တစ်နှစ် <b>ကျပ် 753.00 သန်း</b> ဖြစ်ပါတယ်။ လက်ရှိ Budget အရ Call Center &amp; CR Service က ဝင်ငွေရဲ့ 92.0% ရှိပြီး Legal Service က ကျန်တဲ့ 8.0% ကို ဖြည့်ပေးပါတယ်။</p>
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-left border-collapse">
                <thead class="bg-slate-100 text-slate-800 font-bold">
                  <tr><th class="px-3 py-2">Budget No.</th><th class="px-3 py-2">ဝန်ဆောင်မှု</th><th class="px-3 py-2 text-right">လစဉ် လျာထားငွေ</th><th class="px-3 py-2">တွက်ချက်ပုံ</th><th class="px-3 py-2 text-right">FY2027 ဝင်ငွေ (ကျပ်သန်း)</th></tr>
                </thead>
                <tbody>
                  <tr class="border-t"><td class="px-3 py-1.5 font-mono">R-1.1</td><td class="px-3 py-1.5">Call Center &amp; CR Service</td><td class="px-3 py-1.5 text-right tabular-nums">57.75</td><td class="px-3 py-1.5">57.75 × 12 လ</td><td class="px-3 py-1.5 text-right tabular-nums">693.00</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5 font-mono">R-1.3</td><td class="px-3 py-1.5">Legal Service</td><td class="px-3 py-1.5 text-right tabular-nums">5.00</td><td class="px-3 py-1.5">5.00 × 12 လ</td><td class="px-3 py-1.5 text-right tabular-nums">60.00</td></tr>
                  <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td colspan="2" class="px-3 py-2">စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">62.75</td><td class="px-3 py-2">62.75 × 12 လ</td><td class="px-3 py-2 text-right tabular-nums">753.00</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-slate-600">လက်ရှိ BPO Budget မှာ Digital Media ဝင်ငွေကို ဖယ်ထားပြီး M38 Production အတွက်လည်း BPO အောက်မှာ ဝင်ငွေ လျာထားချက် မရှိပါဘူး။ January မှ December အထိ တစ်လစီ ကျပ် 62.75 သန်း တူညီစွာ လျာထားပါတယ်။</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-teal-800 text-white px-5 py-3.5"><h3 class="font-bold text-sm">၄။ KIBO FY2027 Revenue Plan</h3></div>
          <div class="p-5 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>KIBO ရဲ့ FY2027 ဝင်ငွေရည်မှန်းချက်က <b>130,000 THB (ကျပ် 20.8 သန်း)</b> ဖြစ်ပါတယ်။ January–June 2027 အတွင်း Japan Visa Application Service (R-5.2) ကို လျှောက်ထားသူ <b>13 ဦး × 10,000 THB</b> ဆောင်ရွက်ပေးဖို့ လျာထားပါတယ်။</p>
            <div class="overflow-x-auto border rounded-xl max-w-xl">
              <table class="w-full text-left border-collapse">
                <thead class="bg-slate-100 text-slate-800 font-bold">
                  <tr><th class="px-3 py-2">လ</th><th class="px-3 py-2 text-right">လျှောက်ထားသူ</th><th class="px-3 py-2 text-right">ဝင်ငွေ (THB)</th><th class="px-3 py-2 text-right">MMK Eq. (ကျပ်သန်း)</th></tr>
                </thead>
                <tbody>
                  <tr class="border-t"><td class="px-3 py-1.5">January–May (တစ်လ)</td><td class="px-3 py-1.5 text-right tabular-nums">2 × 5 = 10</td><td class="px-3 py-1.5 text-right tabular-nums">20,000 × 5 = 100,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2 × 5 = 16.0</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">June</td><td class="px-3 py-1.5 text-right tabular-nums">3</td><td class="px-3 py-1.5 text-right tabular-nums">30,000</td><td class="px-3 py-1.5 text-right tabular-nums">4.8</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">July–December</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0.0</td></tr>
                  <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">FY2027 စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">13</td><td class="px-3 py-2 text-right tabular-nums">130,000</td><td class="px-3 py-2 text-right tabular-nums">20.8</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#0f172a] text-white px-5 py-3.5"><h3 class="font-bold text-sm">၅။ Charmya Study (CS) FY2027 Revenue Plan</h3></div>
          <div class="p-5 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>Charmya Study ရဲ့ FY2027 Plan မှာ ကျောင်းသားအသစ် <b>447 ဦး</b> ခေါ်ယူဖို့ နဲ့ ဝန်ဆောင်ခ <b>ကျပ် 1,796.5 သန်း</b> ကောက်ခံဖို့ လျာထားပါတယ်။ (စာချုပ်တစ်စောင်လျှင် ၅ သန်း = Initial 1.0M + 2nd 3.0M [60:40] + Final 1.0M [60:40])</p>
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-left border-collapse">
                <thead class="bg-slate-100 text-slate-800 font-bold">
                  <tr><th class="px-3 py-2">Intake</th><th class="px-3 py-2 text-right">ရှိပြီးသား</th><th class="px-3 py-2 text-right">Dec 2026 အသစ်</th><th class="px-3 py-2 text-right">2027 အသစ်</th><th class="px-3 py-2 text-right">စုစုပေါင်း</th><th class="px-3 py-2 text-right">FY2027 ကောက်ခံငွေ (ကျပ်သန်း)</th></tr>
                </thead>
                <tbody>
                  <tr class="border-t"><td class="px-3 py-1.5">Apr 2027</td><td class="px-3 py-1.5 text-right tabular-nums">29</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">29</td><td class="px-3 py-1.5 text-right tabular-nums">28.5</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">Jul 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9</td><td class="px-3 py-1.5 text-right tabular-nums">10</td><td class="px-3 py-1.5 text-right tabular-nums">32</td><td class="px-3 py-1.5 text-right tabular-nums">51</td><td class="px-3 py-1.5 text-right tabular-nums">235.0</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">Oct 2027</td><td class="px-3 py-1.5 text-right tabular-nums">2</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">150</td><td class="px-3 py-1.5 text-right tabular-nums">152</td><td class="px-3 py-1.5 text-right tabular-nums">758.0</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">Jan 2028</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">15</td><td class="px-3 py-1.5 text-right tabular-nums">15</td><td class="px-3 py-1.5 text-right tabular-nums">75.0</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">Apr 2028</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">150</td><td class="px-3 py-1.5 text-right tabular-nums">150</td><td class="px-3 py-1.5 text-right tabular-nums">600.0</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">Jul 2028</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">100</td><td class="px-3 py-1.5 text-right tabular-nums">100</td><td class="px-3 py-1.5 text-right tabular-nums">100.0</td></tr>
                  <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">40</td><td class="px-3 py-2 text-right tabular-nums">10</td><td class="px-3 py-2 text-right tabular-nums">447</td><td class="px-3 py-2 text-right tabular-nums">497</td><td class="px-3 py-2 text-right tabular-nums">1,796.5</td></tr>
                </tbody>
              </table>
            </div>
            <p class="text-slate-600">စုစုပေါင်း ကောက်ခံရန် 2,356.5 သန်း (အသစ် 457 × 5 = 2,285 သန်း + လက်ကျန် 71.5 သန်း) ကို Dec 2026 မှာ 10.0 သန်း၊ FY2027 မှာ 1,796.5 သန်း၊ 2028 မှာ 550.0 သန်း ခွဲလျာထားပါတယ်။</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-slate-800 text-white px-5 py-3.5"><h3 class="font-bold text-sm">၆။ FY2027 Budget — HR Cost ပြောင်းလဲမှု (Dec 2026 Base)</h3></div>
          <div class="p-5 space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>December 2026 ကို အခြေခံလအဖြစ် ယူထားပါတယ်။ Ma Khin May Hsu အတွက် Charmya Study Director Payment 1,500,000 MMK ကို December 2026 မှစပြီး ထည့်ထားပါတယ်။</p>
            <div class="overflow-x-auto border rounded-xl max-w-lg">
              <table class="w-full text-left border-collapse">
                <thead class="bg-slate-100 text-slate-800 font-bold">
                  <tr><th class="px-3 py-2">စုစုပေါင်း HR Cost</th><th class="px-3 py-2 text-right">MMK</th><th class="px-3 py-2 text-right">THB</th></tr>
                </thead>
                <tbody>
                  <tr class="border-t"><td class="px-3 py-1.5">December 2026</td><td class="px-3 py-1.5 text-right tabular-nums">9,960,000</td><td class="px-3 py-1.5 text-right tabular-nums">373,557</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">January 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9,650,000</td><td class="px-3 py-1.5 text-right tabular-nums">273,657</td></tr>
                  <tr class="border-t"><td class="px-3 py-1.5">February 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9,850,000</td><td class="px-3 py-1.5 text-right tabular-nums">245,957</td></tr>
                  <tr class="border-t bg-slate-50 font-semibold"><td class="px-3 py-1.5">February − January</td><td class="px-3 py-1.5 text-right tabular-nums">+200,000</td><td class="px-3 py-1.5 text-right tabular-nums">−27,700</td></tr>
                  <tr class="border-t bg-amber-50 font-bold text-amber-950"><td class="px-3 py-2">February − December</td><td class="px-3 py-2 text-right tabular-nums">−110,000</td><td class="px-3 py-2 text-right tabular-nums">−127,600</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>`;
  },

  renderCompare(root, state, ui, detailed, rerender) {
    const idxs = ui.cmpMonths.length ? ui.cmpMonths : [0];
    const mode = ui.cmpMode;
    const ccyMode = ui.cmpCcyMode || 'split';
    const prefix = detailed ? 'cmpd' : 'cmp';

    const getSum = (items) => {
      let mmk = 0, thb = 0, eq = 0;
      items.forEach(it => {
        const arr = mode === 'actual' ? it.actuals : it.targets;
        idxs.forEach(i => {
          const val = Number(arr[i]) || 0;
          if (it.ccy === 'THB') {
            const fx = mode === 'actual' ? (Number(state.settings.actualFx[i]) || state.settings.estimateFx) : state.settings.estimateFx;
            thb += val;
            eq += val * fx;
          } else {
            mmk += val;
            eq += val;
          }
        });
      });
      return { mmk, thb, eq };
    };

    const addS = (a, b) => ({ mmk: a.mmk + b.mmk, thb: a.thb + b.thb, eq: a.eq + b.eq });
    const subS = (a, b) => ({ mmk: a.mmk - b.mmk, thb: a.thb - b.thb, eq: a.eq - b.eq });
    const zS = () => ({ mmk: 0, thb: 0, eq: 0 });

    const calcBuCat = (bu, cat) => getSum(state.budgetItems.filter(it => it.bu_id === bu && it.category === cat));
    const calcOther = () => addS(calcBuCat('HOLD', 'Holding'), calcBuCat('CJ', 'Chanmya Job'));

    const revByBu = { BPO: calcBuCat('BPO', 'Revenue'), CS: calcBuCat('CS', 'Revenue'), KIBO: calcBuCat('KIBO', 'Revenue'), OTHER: zS() };
    const totRev = addS(addS(revByBu.BPO, revByBu.CS), revByBu.KIBO);

    const costCats = ['Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)'];
    const costByBu = { BPO: zS(), CS: zS(), KIBO: zS(), OTHER: calcOther() };
    costCats.forEach(c => {
      costByBu.BPO = addS(costByBu.BPO, calcBuCat('BPO', c));
      costByBu.CS = addS(costByBu.CS, calcBuCat('CS', c));
      costByBu.KIBO = addS(costByBu.KIBO, calcBuCat('KIBO', c));
    });
    const totCost = addS(addS(addS(costByBu.BPO, costByBu.CS), costByBu.KIBO), costByBu.OTHER);

    const pl = {
      BPO: subS(revByBu.BPO, costByBu.BPO),
      CS: subS(revByBu.CS, costByBu.CS),
      KIBO: subS(revByBu.KIBO, costByBu.KIBO),
      OTHER: subS(zS(), costByBu.OTHER),
      TOT: subS(totRev, totCost)
    };
    const margin = (r, p) => r.eq > 0 ? ((p.eq / r.eq) * 100).toFixed(1) + '%' : 'N/A';

    const colSpan = ccyMode === 'split' ? 16 : 6;
    const renderCells = (v, isParen = false, isTot = false) => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      const bCls = isTot ? 'border-l-2 border-slate-300 bg-slate-50/70' : 'border-l border-slate-200';
      if (ccyMode === 'split') {
        return `<td class="px-2 py-2 text-right tabular-nums ${bCls}">${f(v.mmk)}</td><td class="px-2 py-2 text-right tabular-nums">${f(v.thb)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50/80">${f(v.eq)}</td>`;
      }
      return `<td class="px-4 py-2 text-right tabular-nums ${isTot ? 'font-bold' : ''}">${f(v.eq)}</td>`;
    };
    const renderRow = (label, b, cs, k, o, t, cls = 'border-b hover:bg-slate-50', isParen = false, stickyBg = 'bg-white') => `
      <tr class="${cls} text-xs">
        <td class="px-4 py-2 sticky-col ${stickyBg} whitespace-nowrap">${label}</td>
        ${renderCells(b, isParen)}${renderCells(cs, isParen)}${renderCells(k, isParen)}${renderCells(o, isParen)}${renderCells(t, isParen, true)}
      </tr>`;

    let bodyRows = '';
    if (!detailed) {
      bodyRows = `
        <tr class="bg-blue-50 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-2 text-xs uppercase tracking-wider sticky-col bg-blue-50">Revenue Details</td></tr>
        ${renderRow('Operating Revenue', revByBu.BPO, revByBu.CS, revByBu.KIBO, zS(), totRev)}
        ${renderRow('TOTAL REVENUE', revByBu.BPO, revByBu.CS, revByBu.KIBO, zS(), totRev, 'bg-emerald-50 font-bold border-y border-emerald-200 text-emerald-950', false, 'bg-emerald-50')}
        <tr class="bg-slate-100 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-2 text-xs uppercase tracking-wider sticky-col bg-slate-100">Cost Breakdown</td></tr>
        ${costCats.map(c => {
          const b = calcBuCat('BPO', c), cs = calcBuCat('CS', c), k = calcBuCat('KIBO', c), t = addS(addS(b, cs), k);
          return renderRow(c, b, cs, k, zS(), t);
        }).join('')}
        ${renderRow('Holding (HOLD &amp; CJ)', zS(), zS(), zS(), costByBu.OTHER, costByBu.OTHER, 'bg-amber-50 border-b font-medium', false, 'bg-amber-50')}`;
    } else {
      const allCats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Holding', 'Chanmya Job'];
      bodyRows = allCats.map(cat => {
        const items = state.budgetItems.filter(it => it.category === cat);
        const hdr = `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;
        let sumB = zS(), sumCS = zS(), sumK = zS(), sumO = zS(), sumTot = zS();
        const rows = items.map(it => {
          const val = getSum([it]);
          const b = it.bu_id === 'BPO' ? val : zS(), cs = it.bu_id === 'CS' ? val : zS(), k = it.bu_id === 'KIBO' ? val : zS(), o = (it.bu_id === 'HOLD' || it.bu_id === 'CJ') ? val : zS();
          sumB = addS(sumB, b); sumCS = addS(sumCS, cs); sumK = addS(sumK, k); sumO = addS(sumO, o); sumTot = addS(sumTot, val);
          return renderRow(`<span class="inline-block bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono mr-2">${it.code}</span>${it.desc} <span class="text-slate-400">(${it.ccy})</span>`, b, cs, k, o, val);
        }).join('');
        const subCls = cat === 'Revenue' ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950 font-bold' : (cat === 'Holding' ? 'bg-amber-50 border-y border-amber-200 text-amber-950 font-bold' : 'bg-slate-100 border-y border-slate-200 text-slate-900 font-bold');
        const subBg = cat === 'Revenue' ? 'bg-emerald-50' : (cat === 'Holding' ? 'bg-amber-50' : 'bg-slate-100');
        return hdr + rows + renderRow(`Total ${cat}`, sumB, sumCS, sumK, sumO, sumTot, subCls, false, subBg);
      }).join('');
    }

    const buGroups = ['BPO', 'Charmya Study (CS)', 'KIBO', 'Holding / CJ', 'Total'];
    const theadHtml = ccyMode === 'split'
      ? `<tr><th rowspan="2" class="px-4 py-2.5 sticky-col bg-[#1e3a8a]">Description</th>${buGroups.map((g, i) => `<th colspan="3" class="px-2 py-1.5 text-center ${i === 4 ? 'border-l-2 border-slate-400 bg-[#0f172a]' : 'border-l border-blue-700'}">${g}</th>`).join('')}</tr>
         <tr class="bg-[#172554]">${buGroups.map((_, i) => `<th class="px-2 py-1 text-right ${i === 4 ? 'border-l-2 border-slate-400' : 'border-l border-blue-800'}">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}</tr>`
      : `<tr><th class="px-4 py-3 sticky-col bg-[#1e3a8a]">Description</th><th class="px-4 py-3 text-right">BPO</th><th class="px-4 py-3 text-right">Charmya Study (CS)</th><th class="px-4 py-3 text-right">KIBO (MMK eq.)</th><th class="px-4 py-3 text-right">Holding / CJ</th><th class="px-4 py-3 text-right">Total</th></tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold">${detailed ? 'BL Comparison (Detailed) — ' : 'Business Line Comparison — '}${CalcModule.getMonthsLabel(idxs)}</h2>
            <p class="text-xs text-slate-300">Currency View: ${ccyMode === 'split' ? 'Split (MMK / THB) + MMK Equivalent' : 'MMK Equivalent Only'} | Mode: ${mode === 'target' ? 'Estimate (Fixed FX 160)' : 'Actual (Dynamic FX)'}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="${prefix}-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="split">Split (MMK / THB)</button>
              <button class="${prefix}-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="mmk">MMK Equivalent</button>
            </div>
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="${prefix}-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'target' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="target">Estimate</button>
              <button class="${prefix}-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="actual">Actual</button>
            </div>
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar(prefix, idxs)}</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead>
            <tbody>
              ${bodyRows}
              ${renderRow('TOTAL COST', costByBu.BPO, costByBu.CS, costByBu.KIBO, costByBu.OTHER, totCost, 'bg-rose-50 font-bold border-y border-rose-200 text-rose-950', false, 'bg-rose-50')}
              ${renderRow('PROFIT / (LOSS)', pl.BPO, pl.CS, pl.KIBO, pl.OTHER, pl.TOT, 'bg-slate-100 font-bold border-b border-slate-300', true, 'bg-slate-100')}
              <tr class="bg-emerald-50 font-bold text-xs">
                <td class="px-4 py-2.5 sticky-col bg-emerald-50">Profit Margin (%)</td>
                ${ccyMode === 'split'
                  ? `<td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.BPO, pl.BPO)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.CS, pl.CS)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.KIBO, pl.KIBO)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">N/A</td>
                     <td class="px-2 py-2.5 text-right border-l-2 border-slate-300">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(totRev, pl.TOT)}</td>`
                  : `<td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.BPO, pl.BPO)}</td><td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.CS, pl.CS)}</td><td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.KIBO, pl.KIBO)}</td><td class="px-4 py-2.5 text-right tabular-nums">N/A</td><td class="px-4 py-2.5 text-right tabular-nums">${margin(totRev, pl.TOT)}</td>`}
              </tr>
            </tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.' + prefix + '-ccy').forEach(btn => { btn.onclick = () => { ui.cmpCcyMode = btn.getAttribute('data-c'); rerender(); }; });
    root.querySelectorAll('.' + prefix + '-mode').forEach(btn => { btn.onclick = () => { ui.cmpMode = btn.getAttribute('data-m'); rerender(); }; });
    const allBtn = root.querySelector('.' + prefix + '-all');
    if (allBtn) allBtn.onclick = () => { ui.cmpMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.' + prefix + '-per').forEach(btn => { btn.onclick = () => { ui.cmpMonths = CalcModule.toggleMonth(ui.cmpMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderBUSingleView(root, state, ui, rerender) {
    const bu = ui.buViewBU, mode = ui.buViewMode || 'target', ccyMode = ui.buViewCcyMode || 'split';
    const idxs = ui.buViewMonths.length ? ui.buViewMonths : [0];
    const items = state.budgetItems.filter(it => it.bu_id === bu);
    const buNames = { BPO: 'BPO', CS: 'Charmya Study (CS)', KIBO: 'KIBO', HOLD: 'Holding (HOLD)', CJ: 'Chanmya Job (CJ)' };
    const getCell = (it, mIdx) => {
      const raw = Number((mode === 'actual' ? it.actuals : it.targets)[mIdx]) || 0;
      const fx = mode === 'actual' ? (Number(state.settings.actualFx[mIdx]) || state.settings.estimateFx) : state.settings.estimateFx;
      return { rawMMK: it.ccy === 'MMK' ? raw : 0, rawTHB: it.ccy === 'THB' ? raw : 0, conv: it.ccy === 'THB' ? raw * fx : raw };
    };
    const allCats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Holding', 'Chanmya Job'];
    const revM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 })), costM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 }));
    const colSpan = 1 + (idxs.length + 1) * (ccyMode === 'split' ? 3 : 1);
    let bodyRows = '';
    allCats.forEach(cat => {
      const catItems = items.filter(it => it.category === cat);
      if (!catItems.length) return;
      bodyRows += `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;
      const catM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 }));
      catItems.forEach(it => {
        let tMMK = 0, tTHB = 0, tConv = 0;
        const mCells = idxs.map((mIdx, pos) => {
          const c = getCell(it, mIdx);
          catM[pos].mmk += c.rawMMK; catM[pos].thb += c.rawTHB; catM[pos].conv += c.conv;
          tMMK += c.rawMMK; tTHB += c.rawTHB; tConv += c.conv;
          return ccyMode === 'split'
            ? `<td class="px-2 py-2 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(c.rawMMK)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(c.rawTHB)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50/70">${CalcModule.fmt(c.conv)}</td>`
            : `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-100 font-medium">${CalcModule.fmt(c.conv)}</td>`;
        }).join('');
        const tCells = ccyMode === 'split'
          ? `<td class="px-2 py-2 text-right tabular-nums font-semibold border-l-2 border-slate-300 bg-slate-50">${CalcModule.fmt(tMMK)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(tTHB)}</td><td class="px-2 py-2 text-right tabular-nums font-bold bg-slate-100">${CalcModule.fmt(tConv)}</td>`
          : `<td class="px-2.5 py-2 text-right tabular-nums font-bold border-l-2 border-slate-300 bg-slate-100">${CalcModule.fmt(tConv)}</td>`;
        bodyRows += `<tr class="border-b hover:bg-slate-50 text-xs"><td class="px-4 py-2 sticky-col bg-white whitespace-nowrap"><span class="inline-block bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-2">${it.code}</span>${it.desc} <span class="text-slate-400">(${it.ccy})</span></td>${mCells}${tCells}</tr>`;
      });
      catM.forEach((v, pos) => {
        if (cat === 'Revenue') { revM[pos].mmk += v.mmk; revM[pos].thb += v.thb; revM[pos].conv += v.conv; }
        else { costM[pos].mmk += v.mmk; costM[pos].thb += v.thb; costM[pos].conv += v.conv; }
      });
    });

    const sumObj = (arr) => arr.reduce((a, b) => ({ mmk: a.mmk + b.mmk, thb: a.thb + b.thb, conv: a.conv + b.conv }), { mmk: 0, thb: 0, conv: 0 });
    const totRev = sumObj(revM), totCost = sumObj(costM);
    const plM = idxs.map((_, pos) => ({ mmk: revM[pos].mmk - costM[pos].mmk, thb: revM[pos].thb - costM[pos].thb, conv: revM[pos].conv - costM[pos].conv }));
    const totPL = { mmk: totRev.mmk - totCost.mmk, thb: totRev.thb - totCost.thb, conv: totRev.conv - totCost.conv };
    const marginStr = (r, p) => r > 0 ? ((p / r) * 100).toFixed(1) + '%' : 'N/A';
    const renderSumRow = (label, mArr, totObj, cls, stickyBg, isParen = false) => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      return `<tr class="${cls} font-bold text-xs">
        <td class="px-4 py-2.5 sticky-col ${stickyBg} whitespace-nowrap">${label}</td>
        ${mArr.map(v => ccyMode === 'split'
          ? `<td class="px-2 py-2.5 text-right tabular-nums border-l border-slate-200">${f(v.mmk)}</td><td class="px-2 py-2.5 text-right tabular-nums">${f(v.thb)}</td><td class="px-2 py-2.5 text-right tabular-nums">${f(v.conv)}</td>`
          : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-200">${f(v.conv)}</td>`).join('')}
        ${ccyMode === 'split'
          ? `<td class="px-2 py-2.5 text-right tabular-nums border-l-2 border-slate-300">${f(totObj.mmk)}</td><td class="px-2 py-2.5 text-right tabular-nums">${f(totObj.thb)}</td><td class="px-2 py-2.5 text-right tabular-nums">${f(totObj.conv)}</td>`
          : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l-2 border-slate-300">${f(totObj.conv)}</td>`}
      </tr>`;
    };
    bodyRows += renderSumRow('TOTAL COST', costM, totCost, 'bg-rose-50 border-y border-rose-200 text-rose-950', 'bg-rose-50', false);
    bodyRows += renderSumRow('PROFIT / (LOSS)', plM, totPL, 'bg-slate-100 border-b border-slate-300 text-slate-900', 'bg-slate-100', true);
    bodyRows += `<tr class="bg-emerald-50 font-bold text-xs text-emerald-950">
      <td class="px-4 py-2.5 sticky-col bg-emerald-50 whitespace-nowrap">Profit Margin (%)</td>
      ${idxs.map((_, pos) => ccyMode === 'split'
        ? `<td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right tabular-nums">${marginStr(revM[pos].conv, plM[pos].conv)}</td>`
        : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-200">${marginStr(revM[pos].conv, plM[pos].conv)}</td>`).join('')}
      ${ccyMode === 'split'
        ? `<td class="px-2 py-2.5 text-right border-l-2 border-slate-300">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right tabular-nums">${marginStr(totRev.conv, totPL.conv)}</td>`
        : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l-2 border-slate-300">${marginStr(totRev.conv, totPL.conv)}</td>`}
    </tr>`;

    const theadHtml = ccyMode === 'split'
      ? `<tr>
          <th rowspan="2" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th>
          ${idxs.map(m => `<th colspan="3" class="px-2 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}
          <th colspan="3" class="px-2 py-1.5 text-center border-l-2 border-slate-400 bg-[#0f172a]">Total (${idxs.length}M)</th>
        </tr>
        <tr class="bg-[#172554] text-[10px]">
          ${idxs.map(() => `<th class="px-2 py-1 text-right border-l border-blue-800">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}
          <th class="px-2 py-1 text-right border-l-2 border-slate-400 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th><th class="px-2 py-1 text-right bg-[#0f172a]">Eq. (MMK)</th>
        </tr>`
      : `<tr>
          <th class="px-4 py-2.5 sticky-col bg-[#1e3a8a]">Description</th>
          ${idxs.map(m => `<th class="px-2.5 py-2.5 text-right border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}
          <th class="px-2.5 py-2.5 text-right border-l-2 border-slate-400 bg-[#0f172a]">Total (${idxs.length}M)</th>
        </tr>`;

    root.innerHTML = `<div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold">${buNames[bu] || bu} — ${CalcModule.getMonthsLabel(idxs)}</h2>
          <p class="text-xs text-slate-300 mt-0.5">Currency View: ${ccyMode === 'split' ? 'Split (MMK / THB) + MMK Equivalent' : 'MMK Equivalent Only'} | Mode: ${mode === 'target' ? 'Estimate (Fixed FX 160)' : 'Actual (Dynamic FX)'}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
            <button class="buv-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="split">Split (MMK / THB)</button>
            <button class="buv-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="mmk">MMK Equivalent</button>
          </div>
          <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
            <button class="buv-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'target' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="target">Estimate</button>
            <button class="buv-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="actual">Actual</button>
          </div>
          <div class="flex gap-1">${['BPO','CS','KIBO','HOLD','CJ'].map(b => `<button class="buv-bu px-2.5 py-1 rounded-lg text-xs border font-semibold ${bu === b ? 'bg-[#c5a059] text-[#0f172a] border-[#c5a059]' : 'bg-slate-800 text-slate-200 border-slate-700'}" data-b="${b}">${b}</button>`).join('')}</div>
        </div>
      </div>
      <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar('buv', idxs)}</div>
      <div class="overflow-x-auto"><table class="w-full text-xs text-left border-collapse"><thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead><tbody>${bodyRows}</tbody></table></div>
    </div>`;
    root.querySelectorAll('.buv-ccy').forEach(btn => { btn.onclick = () => { ui.buViewCcyMode = btn.getAttribute('data-c'); rerender(); }; });
    root.querySelectorAll('.buv-mode').forEach(btn => { btn.onclick = () => { ui.buViewMode = btn.getAttribute('data-m'); rerender(); }; });
    root.querySelectorAll('.buv-bu').forEach(btn => { btn.onclick = () => { ui.buViewBU = btn.getAttribute('data-b'); rerender(); }; });
    const allBtn = root.querySelector('.buv-all');
    if (allBtn) allBtn.onclick = () => { ui.buViewMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.buv-per').forEach(btn => { btn.onclick = () => { ui.buViewMonths = CalcModule.toggleMonth(ui.buViewMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderBudgetSheet(root, state, ui, sheet, rerender) {
    const isMya = sheet === 'mya';
    const ccy = isMya ? 'MMK' : 'THB';
    const fx = Number(state.settings.estimateFx) || 160;
    // FY.27.SNV.Thai: KIBO ONLY (remove Other BU CF-Only HOLD/CJ)
    const allItems = state.budgetItems.filter(it => {
      if (it.sheet !== sheet) return false;
      if (it.category === 'Holding' || it.category === 'Chanmya Job') return false;
      return true;
    });
    const fxFilter = isMya ? (ui.myaFxFilter || 'ALL') : 'ALL';
    const ccyMode = isMya ? (ui.myaCcyMode || 'split') : 'single';
    const isThbConv = (it) => isMya && /thailand|thai|mmk eq\./i.test(it.desc);

    const items = isMya
      ? allItems.filter(it => fxFilter === 'ALL' ? true : (fxFilter === 'CONV' ? isThbConv(it) : !isThbConv(it)))
      : allItems;
    const mIdxs = ui.myaMonths.length ? ui.myaMonths : [0, 1, 2];
    const allCats = isMya
      ? ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)']
      : ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense'];

    const toSplit = (it, val) => {
      const n = Number(val) || 0;
      if (isThbConv(it)) return { mmk: 0, thb: Math.round(n / fx), eq: n };
      return { mmk: n, thb: 0, eq: n };
    };
    const addS = (a, b) => ({ mmk: a.mmk + b.mmk, thb: a.thb + b.thb, eq: a.eq + b.eq });
    const subS = (a, b) => ({ mmk: a.mmk - b.mmk, thb: a.thb - b.thb, eq: a.eq - b.eq });
    const zS = () => ({ mmk: 0, thb: 0, eq: 0 });
    const renderTriple = (s, isParen = false, extraCls = '') => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      return `<td class="px-2 py-1.5 text-right tabular-nums border-l border-slate-100 ${extraCls}">${f(s.mmk)}</td><td class="px-2 py-1.5 text-right tabular-nums ${extraCls}">${f(s.thb)}</td><td class="px-2 py-1.5 text-right tabular-nums font-semibold bg-slate-50/70 ${extraCls}">${f(s.eq)}</td>`;
    };

    const isSplit = isMya && ccyMode === 'split';
    const colSpan = isSplit ? (1 + 3 + mIdxs.length * 6) : (2 + mIdxs.length * 2);
    let revFy = zS(), costFy = zS();
    const revT = mIdxs.map(zS), revA = mIdxs.map(zS), costT = mIdxs.map(zS), costA = mIdxs.map(zS);

    let bodyRows = '';
    allCats.forEach(cat => {
      const catItems = items.filter(it => it.category === cat);
      if (!catItems.length) return;
      bodyRows += `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;
      let catFy = zS();
      const catT = mIdxs.map(zS), catA = mIdxs.map(zS);

      catItems.forEach(it => {
        const fyRaw = it.targets.reduce((a, b) => a + (Number(b) || 0), 0);
        const fyS = toSplit(it, fyRaw);
        catFy = addS(catFy, fyS);
        const badge = isThbConv(it) ? `<span class="ml-1.5 inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-800 border border-teal-200">THB→MMK</span>` : '';
        bodyRows += `<tr class="border-b hover:bg-slate-50 text-xs">
          <td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}${badge}</td>
          ${isSplit ? renderTriple(fyS, false, 'bg-slate-50/50') : `<td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(fyS.eq)}</td>`}
          ${mIdxs.map((m, pos) => {
            const tS = toSplit(it, it.targets[m]), aS = toSplit(it, it.actuals[m]);
            catT[pos] = addS(catT[pos], tS); catA[pos] = addS(catA[pos], aS);
            return isSplit ? renderTriple(tS) + renderTriple(aS, false, 'bg-amber-50/30') : `<td class="px-2.5 py-1.5 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(tS.eq)}</td><td class="px-2.5 py-1.5 text-right tabular-nums bg-amber-50/40">${CalcModule.fmt(aS.eq)}</td>`;
          }).join('')}
        </tr>`;
      });

      if (cat === 'Revenue') { revFy = addS(revFy, catFy); mIdxs.forEach((_, pos) => { revT[pos] = addS(revT[pos], catT[pos]); revA[pos] = addS(revA[pos], catA[pos]); }); }
      else { costFy = addS(costFy, catFy); mIdxs.forEach((_, pos) => { costT[pos] = addS(costT[pos], catT[pos]); costA[pos] = addS(costA[pos], catA[pos]); }); }

      const subCls = cat === 'Revenue' ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950' : 'bg-slate-100 border-y border-slate-200 text-slate-900';
      const subBg = cat === 'Revenue' ? 'bg-emerald-50' : 'bg-slate-100';
      bodyRows += `<tr class="${subCls} font-bold text-xs">
        <td class="px-4 py-2 sticky-col ${subBg} whitespace-nowrap">Total ${cat}</td>
        ${isSplit ? renderTriple(catFy) : `<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(catFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit ? renderTriple(catT[pos]) + renderTriple(catA[pos]) : `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(catT[pos].eq)}</td><td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(catA[pos].eq)}</td>`).join('')}
      </tr>`;
    });

    bodyRows += `
      <tr class="bg-rose-50 font-bold text-xs border-y border-rose-200 text-rose-950">
        <td class="px-4 py-2.5 sticky-col bg-rose-50 whitespace-nowrap">TOTAL COST</td>
        ${isSplit ? renderTriple(costFy) : `<td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmt(costFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit ? renderTriple(costT[pos]) + renderTriple(costA[pos]) : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-rose-200">${CalcModule.fmt(costT[pos].eq)}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmt(costA[pos].eq)}</td>`).join('')}
      </tr>
      <tr class="bg-[#0f172a] text-white font-bold text-xs">
        <td class="px-4 py-2.5 sticky-col bg-[#0f172a] whitespace-nowrap">PROFIT / (LOSS)</td>
        ${isSplit ? renderTriple(subS(revFy, costFy), true, 'bg-[#0f172a] text-white border-slate-700') : `<td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revFy.eq - costFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit ? renderTriple(subS(revT[pos], costT[pos]), true, 'bg-[#0f172a] text-white border-slate-700') + renderTriple(subS(revA[pos], costA[pos]), true, 'bg-[#0f172a] text-white border-slate-700') : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-700">${CalcModule.fmtParen(revT[pos].eq - costT[pos].eq)}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revA[pos].eq - costA[pos].eq)}</td>`).join('')}
      </tr>`;

    const theadHtml = isSplit
      ? `<tr><th rowspan="3" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th><th colspan="3" rowspan="2" class="px-2 py-1.5 text-center bg-[#0f172a] border-l border-slate-600">FY2027 Target</th>${mIdxs.map(m => `<th colspan="6" class="px-2 py-1.5 text-center border-l-2 border-blue-400">${ConfigModule.MONTHS[m]}</th>`).join('')}</tr>
         <tr class="bg-[#172554]">${mIdxs.map(() => `<th colspan="3" class="px-2 py-1 text-center border-l-2 border-blue-400">Target</th><th colspan="3" class="px-2 py-1 text-center border-l border-blue-700">Actual</th>`).join('')}</tr>
         <tr class="bg-[#172554] text-[10px]"><th class="px-2 py-1 text-right border-l border-slate-600 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th><th class="px-2 py-1 text-right bg-[#0f172a]">Eq. (MMK)</th>${mIdxs.map(() => `<th class="px-2 py-1 text-right border-l-2 border-blue-400">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th><th class="px-2 py-1 text-right border-l border-blue-700">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}</tr>`
      : `<tr><th rowspan="2" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th><th rowspan="2" class="px-3 py-2 text-right bg-[#0f172a]">FY2027 Target</th>${mIdxs.map(m => `<th colspan="2" class="px-2.5 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}</tr>
         <tr class="bg-[#172554]">${mIdxs.map(() => `<th class="px-2.5 py-1 text-right border-l border-blue-800">Target</th><th class="px-2.5 py-1 text-right">Actual</th>`).join('')}</tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold">${isMya ? 'MM.BU.FY27 (MMK)' : 'TH.BU.FY27 (THB) — KIBO Only'}</h2>
            <p class="text-xs text-slate-300">${isMya ? 'CS & BPO + Supporting 50:50' : 'KIBO Revenue & Operating Costs (HOLD / CJ ဖယ်ထုတ်ထားသည်)'}</p>
          </div>
          ${isMya ? `
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button class="bs-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="split">Split (MMK / THB)</button>
                <button class="bs-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="mmk">MMK Equivalent</button>
              </div>
              <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'ALL' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-fx="ALL">All</button>
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'ORIG' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-fx="ORIG">MMK Only</button>
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'CONV' ? 'bg-teal-600 text-white' : 'text-slate-200'}" data-fx="CONV">THB→MMK</button>
              </div>
            </div>` : ''}
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar('bs', mIdxs)}</div>
        <div class="overflow-x-auto"><table class="w-full text-xs text-left border-collapse"><thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead><tbody>${bodyRows}</tbody></table></div>
      </div>`;

    const allBtn = root.querySelector('.bs-all');
    if (allBtn) allBtn.onclick = () => { ui.myaMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.bs-per').forEach(btn => { btn.onclick = () => { ui.myaMonths = CalcModule.toggleMonth(ui.myaMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
    root.querySelectorAll('.bs-fx').forEach(btn => { btn.onclick = () => { ui.myaFxFilter = btn.getAttribute('data-fx'); rerender(); }; });
    root.querySelectorAll('.bs-ccy').forEach(btn => { btn.onclick = () => { ui.myaCcyMode = btn.getAttribute('data-c'); rerender(); }; });
  },

  renderCurrencyBudget(root, state, ui, targetCcy, rerender) {
    const isMMK = targetCcy === 'MMK';
    const fx = Number(state.settings.estimateFx) || 160;
    const mIdxs = ui.myaMonths && ui.myaMonths.length ? ui.myaMonths : [0,1,2,3,4,5,6,7,8,9,10,11];
    const isThbConv = (it) => it.sheet === 'mya' && /thailand|thai|mmk eq\./i.test(it.desc);

    // Filter items by actual native currency (without FX mixing)
    const rows = state.budgetItems.filter(it => {
      if (isMMK) return it.ccy === 'MMK' && !isThbConv(it);
      return it.ccy === 'THB' || isThbConv(it);
    });

    const getVal = (it, m, isAct = false) => {
      const n = Number((isAct ? it.actuals : it.targets)[m]) || 0;
      if (!isMMK && isThbConv(it)) {
        const rate = isAct ? (Number(state.settings.actualFx[m]) || fx) : fx;
        return Math.round(n / rate);
      }
      return n;
    };

    const cats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Holding', 'Chanmya Job'];
    const colSpan = 2 + mIdxs.length * 2;
    let revFy = 0, costFy = 0;
    const revT = mIdxs.map(() => 0), revA = mIdxs.map(() => 0), costT = mIdxs.map(() => 0), costA = mIdxs.map(() => 0);

    let bodyRows = '';
    cats.forEach(cat => {
      const catItems = rows.filter(it => it.category === cat);
      if (!catItems.length) return;
      const catLabel = cat === 'Shared Supporting (50:50)'
        ? (isMMK ? 'Supporting Cost — Myanmar (100% Cash)' : 'Supporting Cost — Thailand (100% Cash)')
        : cat;
      bodyRows += `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${catLabel}</td></tr>`;
      let catFy = 0;
      const catT = mIdxs.map(() => 0), catA = mIdxs.map(() => 0);

      // Supporting Cost ကို CS 50% + BPO 50% ခွဲမပြဘဲ code အလိုက် 100% တစ်ကြောင်းတည်း ပေါင်းပြရန်
      const displayItems = [];
      if (cat === 'Shared Supporting (50:50)') {
        const map = {};
        catItems.forEach(it => {
          const cleanDesc = it.desc.replace(/\s*\(50%(?:,\s*MMK eq\.)?\)/i, ' (100%)').trim();
          const key = `${it.code}|${cleanDesc}`;
          if (!map[key]) {
            map[key] = {
              code: it.code,
              bu_id: 'SUP',
              desc: cleanDesc,
              targets: Array(12).fill(0),
              actuals: Array(12).fill(0),
              _isCombined: true
            };
          }
          for (let m = 0; m < 12; m++) {
            map[key].targets[m] += getVal(it, m, false);
            map[key].actuals[m] += getVal(it, m, true);
          }
        });
        Object.values(map).forEach(x => displayItems.push(x));
      } else {
        catItems.forEach(x => displayItems.push(x));
      }

      displayItems.forEach(it => {
        const getItemVal = (m, isAct) => it._isCombined
          ? (isAct ? it.actuals[m] : it.targets[m])
          : getVal(it, m, isAct);
        const fyVal = [0,1,2,3,4,5,6,7,8,9,10,11].reduce((s, m) => s + getItemVal(m, false), 0);
        catFy += fyVal;
        bodyRows += `<tr class="border-b hover:bg-slate-50 text-xs">
          <td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}</td>
          <td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(fyVal)}</td>
          ${mIdxs.map((m, pos) => {
            const tv = getItemVal(m, false), av = getItemVal(m, true);
            catT[pos] += tv; catA[pos] += av;
            return `<td class="px-2.5 py-1.5 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(tv)}</td><td class="px-2.5 py-1.5 text-right tabular-nums bg-amber-50/40">${CalcModule.fmt(av)}</td>`;
          }).join('')}
        </tr>`;
      });

      if (cat === 'Revenue') { revFy += catFy; mIdxs.forEach((_, pos) => { revT[pos] += catT[pos]; revA[pos] += catA[pos]; }); }
      else { costFy += catFy; mIdxs.forEach((_, pos) => { costT[pos] += catT[pos]; costA[pos] += catA[pos]; }); }

      const subCls = cat === 'Revenue' ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950' : (cat === 'Holding' ? 'bg-amber-50 border-y border-amber-200 text-amber-950' : 'bg-slate-100 border-y border-slate-200 text-slate-900');
      const subBg = cat === 'Revenue' ? 'bg-emerald-50' : (cat === 'Holding' ? 'bg-amber-50' : 'bg-slate-100');
      bodyRows += `<tr class="${subCls} font-bold text-xs">
        <td class="px-4 py-2 sticky-col ${subBg} whitespace-nowrap">Total ${catLabel}</td>
        <td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(catFy)}</td>
        ${mIdxs.map((_, pos) => `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(catT[pos])}</td><td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(catA[pos])}</td>`).join('')}
      </tr>`;
    });

    bodyRows += `
      <tr class="bg-rose-50 font-bold text-xs border-y border-rose-200 text-rose-950">
        <td class="px-4 py-2.5 sticky-col bg-rose-50 whitespace-nowrap">TOTAL ${targetCcy} OUTFLOW (COST)</td>
        <td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmt(costFy)}</td>
        ${mIdxs.map((_, pos) => `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-rose-200">${CalcModule.fmt(costT[pos])}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmt(costA[pos])}</td>`).join('')}
      </tr>
      <tr class="bg-[#0f172a] text-white font-bold text-xs">
        <td class="px-4 py-2.5 sticky-col bg-[#0f172a] whitespace-nowrap">NET ${targetCcy} SURPLUS / (DEFICIT)</td>
        <td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revFy - costFy)}</td>
        ${mIdxs.map((_, pos) => `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-700">${CalcModule.fmtParen(revT[pos] - costT[pos])}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revA[pos] - costA[pos])}</td>`).join('')}
      </tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4">
          <h2 class="text-lg font-bold">${isMMK ? 'FY.27.SNV.Mya — All MMK Cash Budget' : 'FY.27.SNV.Thai — All THB Cash Budget'}</h2>
          <p class="text-xs text-slate-300 mt-0.5">${isMMK ? 'မူရင်း ကျပ်ငွေ (MMK) ဖြင့် အမှန်တကယ် ဝင်/ထွက်မည့် ငွေသားစာရင်းအားလုံး (Myanmar Supporting 100%, CS & BPO MMK, Holding MMK)' : 'မူရင်း ဘတ်ငွေ (THB) ဖြင့် အမှန်တကယ် ဝင်/ထွက်မည့် ငွေသားစာရင်းအားလုံး (KIBO, Thai Supporting 100%, Thai Salaries/Visa, Holding/CJ THB)'}</p>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar('ccyb', mIdxs)}</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">
              <tr><th rowspan="2" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th><th rowspan="2" class="px-3 py-2 text-right bg-[#0f172a]">FY2027 Target (${targetCcy})</th>${mIdxs.map(m => `<th colspan="2" class="px-2.5 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}</tr>
              <tr class="bg-[#172554]">${mIdxs.map(() => `<th class="px-2.5 py-1 text-right border-l border-blue-800">Target</th><th class="px-2.5 py-1 text-right">Actual</th>`).join('')}</tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>`;

    const allBtn = root.querySelector('.ccyb-all');
    if (allBtn) allBtn.onclick = () => { ui.myaMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.ccyb-per').forEach(btn => { btn.onclick = () => { ui.myaMonths = CalcModule.toggleMonth(ui.myaMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderCF(root, state, ui, rerender, detailed = false) {
    // Actual Cash Flow in Dual Currency (MMK & THB) with Hybrid Mode: Estimate | Actual | Compare
    const mIdxs = ui.cfMonths && ui.cfMonths.length ? ui.cfMonths : [0,1,2,3,4,5,6,7,8,9,10,11];
    const mode = ui.cfMode || 'estimate';
    const fx = Number(state.settings.estimateFx) || 160;
    const isThbConv = (it) => it.sheet === 'mya' && /thailand|thai|mmk eq\./i.test(it.desc);
    const z12 = () => Array(12).fill(0);

    const calcCashArrays = (srcKey) => {
      const toCash = (it) => {
        const mmk = z12(), thb = z12();
        const arr = srcKey === 'actual' ? it.actuals : it.targets;
        arr.forEach((v, i) => {
          const n = Number(v) || 0;
          if (it.ccy === 'THB') thb[i] += n;
          else if (isThbConv(it)) {
            const rate = srcKey === 'actual' ? (Number(state.settings.actualFx[i]) || fx) : fx;
            thb[i] += Math.round(n / rate);
          } else mmk[i] += n;
        });
        return { mmk, thb };
      };
      const addArr = (a, b) => a.map((v, i) => v + b[i]);
      const cashInMMK = z12(), cashInTHB = z12(), cashOutMMK = z12(), cashOutTHB = z12();

      const revItems = state.budgetItems.filter(it => it.category === 'Revenue').map(it => {
        const c = toCash(it);
        for (let i = 0; i < 12; i++) { cashInMMK[i] += c.mmk[i]; cashInTHB[i] += c.thb[i]; }
        return { key: it.id, label: `<span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}`, mmk: c.mmk, thb: c.thb };
      });

      const outCats = ['Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Holding', 'Chanmya Job'];
      const outItems = [];
      outCats.forEach(cat => {
        const items = state.budgetItems.filter(it => it.category === cat);
        if (!items.length) return;
        let catMMK = z12(), catTHB = z12();
        if (detailed) {
          outItems.push({ isCatHeader: true, label: cat === 'Shared Supporting (50:50)' ? 'Supporting Cost (Myanmar→MMK, Thailand→THB)' : cat });
        }
        items.forEach(it => {
          const c = toCash(it);
          catMMK = addArr(catMMK, c.mmk);
          catTHB = addArr(catTHB, c.thb);
          if (detailed) {
            outItems.push({ key: it.id, label: `<span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}`, mmk: c.mmk, thb: c.thb });
          }
        });
        for (let i = 0; i < 12; i++) { cashOutMMK[i] += catMMK[i]; cashOutTHB[i] += catTHB[i]; }
        const label = cat === 'Shared Supporting (50:50)' ? 'Supporting Cost (Myanmar→MMK, Thailand→THB)' : cat;
        outItems.push({ key: cat, isSubTotal: detailed, label: detailed ? `Subtotal: ${label}` : label, mmk: catMMK, thb: catTHB });
      });

      const opMMK = Number(state.settings.openingCashMMK) || 0;
      const opTHB = Number(state.settings.openingCashTHB) || 0;
      const openMMK = [], openTHB = [], netMMK = [], netTHB = [], closeMMK = [], closeTHB = [];
      let rM = opMMK, rT = opTHB;
      for (let i = 0; i < 12; i++) {
        openMMK.push(rM); openTHB.push(rT);
        netMMK.push(cashInMMK[i] - cashOutMMK[i]); netTHB.push(cashInTHB[i] - cashOutTHB[i]);
        rM += netMMK[i]; rT += netTHB[i];
        closeMMK.push(rM); closeTHB.push(rT);
      }
      return { revItems, outItems, cashInMMK, cashInTHB, cashOutMMK, cashOutTHB, openMMK, openTHB, netMMK, netTHB, closeMMK, closeTHB };
    };

    const est = calcCashArrays('estimate');
    const act = calcCashArrays('actual');
    const isCmp = mode === 'compare';

    const sumM = (arr) => mIdxs.reduce((s, m) => s + arr[m], 0);
    const makeRow = (label, tMMK, tTHB, aMMK, aTHB, cls = 'border-b hover:bg-slate-50', stickyBg = 'bg-white', isParen = false) => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      if (isCmp) {
        return `<tr class="${cls} text-xs">
          <td class="px-4 py-1.5 sticky-col ${stickyBg} whitespace-nowrap">${label}</td>
          ${mIdxs.map(m => `
            <td class="px-2 py-1.5 text-right tabular-nums border-l-2 border-slate-200">${f(tMMK[m])}</td>
            <td class="px-2 py-1.5 text-right tabular-nums">${f(tTHB[m])}</td>
            <td class="px-2 py-1.5 text-right tabular-nums bg-amber-50/40 border-l border-slate-100">${f(aMMK[m])}</td>
            <td class="px-2 py-1.5 text-right tabular-nums bg-amber-50/40">${f(aTHB[m])}</td>`).join('')}
          <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold border-l-2 border-slate-300 bg-slate-50/80">${f(sumM(tMMK))}</td>
          <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold bg-slate-50/80">${f(sumM(tTHB))}</td>
          <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold bg-amber-100/60 border-l border-slate-200">${f(sumM(aMMK))}</td>
          <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold bg-amber-100/60">${f(sumM(aTHB))}</td>
        </tr>`;
      }
      const mArr = mode === 'actual' ? aMMK : tMMK;
      const tArr = mode === 'actual' ? aTHB : tTHB;
      return `<tr class="${cls} text-xs">
        <td class="px-4 py-1.5 sticky-col ${stickyBg} whitespace-nowrap">${label}</td>
        ${mIdxs.map(m => `<td class="px-2 py-1.5 text-right tabular-nums border-l border-slate-100">${f(mArr[m])}</td><td class="px-2 py-1.5 text-right tabular-nums">${f(tArr[m])}</td>`).join('')}
        <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold border-l-2 border-slate-300 bg-slate-50/80">${f(sumM(mArr))}</td>
        <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold bg-slate-50/80">${f(sumM(tArr))}</td>
      </tr>`;
    };

    const colSpan = 1 + (mIdxs.length + 1) * (isCmp ? 4 : 2);
    const inRows = est.revItems.map((it, i) => makeRow(it.label, it.mmk, it.thb, act.revItems[i].mmk, act.revItems[i].thb)).join('');
    const outRows = est.outItems.map((it, i) => {
      if (it.isCatHeader) {
        return `<tr class="bg-slate-100/90 font-bold text-slate-700 text-[11px] uppercase tracking-wider border-y border-slate-200"><td colspan="${colSpan}" class="px-4 py-1.5 sticky-col bg-slate-100/90">${it.label}</td></tr>`;
      }
      if (it.isSubTotal) {
        return makeRow(it.label, it.mmk, it.thb, act.outItems[i].mmk, act.outItems[i].thb, 'bg-slate-100 font-bold border-y border-slate-300 text-slate-900', 'bg-slate-100');
      }
      return makeRow(it.label, it.mmk, it.thb, act.outItems[i].mmk, act.outItems[i].thb);
    }).join('');

    const theadHtml = isCmp
      ? `<tr>
          <th rowspan="3" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th>
          ${mIdxs.map(m => `<th colspan="4" class="px-2 py-1.5 text-center border-l-2 border-blue-400">${ConfigModule.MONTHS[m]}</th>`).join('')}
          <th colspan="4" class="px-2 py-1.5 text-center border-l-2 border-slate-400 bg-[#0f172a]">Total (${mIdxs.length}M)</th>
        </tr>
        <tr class="bg-[#172554] text-[10px]">
          ${mIdxs.map(() => `<th colspan="2" class="px-2 py-1 text-center border-l-2 border-blue-400">Target</th><th colspan="2" class="px-2 py-1 text-center border-l border-blue-700">Actual</th>`).join('')}
          <th colspan="2" class="px-2 py-1 text-center border-l-2 border-slate-400 bg-[#0f172a]">Target</th><th colspan="2" class="px-2 py-1 text-center border-l border-slate-600 bg-[#0f172a]">Actual</th>
        </tr>
        <tr class="bg-[#172554] text-[10px]">
          ${mIdxs.map(() => `<th class="px-2 py-1 text-right border-l-2 border-blue-400">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right border-l border-blue-700">MMK</th><th class="px-2 py-1 text-right">THB</th>`).join('')}
          <th class="px-2 py-1 text-right border-l-2 border-slate-400 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th><th class="px-2 py-1 text-right border-l border-slate-600 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th>
        </tr>`
      : `<tr>
          <th rowspan="2" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th>
          ${mIdxs.map(m => `<th colspan="2" class="px-2 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}
          <th colspan="2" class="px-2 py-1.5 text-center border-l-2 border-slate-400 bg-[#0f172a]">Total (${mIdxs.length}M)</th>
        </tr>
        <tr class="bg-[#172554] text-[10px]">
          ${mIdxs.map(() => `<th class="px-2 py-1 text-right border-l border-blue-800">MMK</th><th class="px-2 py-1 text-right">THB</th>`).join('')}
          <th class="px-2 py-1 text-right border-l-2 border-slate-400 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th>
        </tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold">${detailed ? 'CF.27 (Detailed) — Budget Line Cash Flow (MMK &amp; THB)' : 'CF.27.Mya&amp;Thai — Actual Cash Flow (MMK &amp; THB)'}</h2>
            <p class="text-xs text-slate-300">Mode: ${mode === 'estimate' ? 'Estimate (Target)' : (mode === 'actual' ? 'Actual Cash' : 'Compare (Target vs Actual)')} | ${detailed ? 'Budget Line တစ်ခုချင်းစီ အသေးစိတ်' : 'Category အလိုက် အကျဉ်းချုပ်'}</p>
          </div>
          <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl shrink-0">
            <button class="cf-mode px-3 py-1 rounded-lg text-xs font-semibold transition ${mode === 'estimate' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="estimate">Estimate</button>
            <button class="cf-mode px-3 py-1 rounded-lg text-xs font-semibold transition ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="actual">Actual</button>
            <button class="cf-mode px-3 py-1 rounded-lg text-xs font-semibold transition ${mode === 'compare' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-m="compare">Compare</button>
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar('cf', mIdxs)}</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead>
            <tbody>
              ${makeRow('Opening Cash Balance', est.openMMK, est.openTHB, act.openMMK, act.openTHB, 'bg-blue-50 font-bold text-slate-800 border-b', 'bg-blue-50')}
              <tr class="bg-emerald-50/60 font-bold text-emerald-900 uppercase tracking-wider text-[11px]"><td colspan="${colSpan}" class="px-4 py-1.5">Cash Receipts (Inflows)</td></tr>
              ${inRows}
              ${makeRow('Total Cash Receipts', est.cashInMMK, est.cashInTHB, act.cashInMMK, act.cashInTHB, 'border-y border-emerald-200 bg-emerald-50 font-bold text-emerald-950', 'bg-emerald-50')}
              <tr class="bg-rose-50/60 font-bold text-rose-900 uppercase tracking-wider text-[11px]"><td colspan="${colSpan}" class="px-4 py-1.5">Cash Payments (Outflows)</td></tr>
              ${outRows}
              ${makeRow('Total Cash Payments', est.cashOutMMK, est.cashOutTHB, act.cashOutMMK, act.cashOutTHB, 'border-y border-rose-200 bg-rose-50 font-bold text-rose-950', 'bg-rose-50')}
              ${makeRow('Net Cash Flow', est.netMMK, est.netTHB, act.netMMK, act.netTHB, 'border-b bg-slate-100 font-bold', 'bg-slate-100', true)}
              ${makeRow('Closing Cash Balance', est.closeMMK, est.closeTHB, act.closeMMK, act.closeTHB, 'bg-[#0f172a] text-white font-bold', 'bg-[#0f172a]', false)}
            </tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.cf-mode').forEach(btn => { btn.onclick = () => { ui.cfMode = btn.getAttribute('data-m'); rerender(); }; });
    const allBtn = root.querySelector('.cf-all');
    if (allBtn) allBtn.onclick = () => { ui.cfMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.cf-per').forEach(btn => { btn.onclick = () => { ui.cfMonths = CalcModule.toggleMonth(ui.cfMonths || [0,1,2,3,4,5,6,7,8,9,10,11], parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderHR(root, state, ui, rerender) {
    const mIdxs = ui.hrMonths && ui.hrMonths.length ? ui.hrMonths : [0, 1, 2];
    const buList = ui.hrBU === 'ALL' ? ['BPO', 'CS', 'KIBO', 'SUP', 'CJ', 'HOLD'] : [ui.hrBU];
    const colSpan = 2 + mIdxs.length * 4;

    const buildEmpMap = (rows) => {
      const empMap = {};
      rows.forEach(r => {
        const key = r.name + '|' + r.ccy;
        if (!empMap[key]) {
          empMap[key] = {
            name: r.name,
            ccy: r.ccy,
            sal: Array(12).fill(0),
            acc: Array(12).fill(0),
            oth: Array(12).fill(0)
          };
        }
        for (let i = 0; i < 12; i++) {
          const val = Number(r.monthly[i]) || 0;
          if (r.comp === 'Basic salary' || r.comp === 'Director Payment' || r.comp === 'Freelance teacher') {
            empMap[key].sal[i] += val;
          } else if (r.comp === 'Accommodation' || r.comp === 'Employee accommodation') {
            empMap[key].acc[i] += val;
          } else {
            empMap[key].oth[i] += val;
          }
        }
      });
      return Object.values(empMap);
    };

    let body = '';
    buList.forEach(buCode => {
      const buRows = state.hrRows.filter(r => r.bu_id === buCode && r.name !== 'Unallocated' && (ui.hrCCY === 'ALL' || r.ccy === ui.hrCCY));
      if (!buRows.length) return;
      const emps = buildEmpMap(buRows).sort((a, b) => a.name.localeCompare(b.name));
      const uniqueCount = new Set(emps.map(e => e.name)).size;
      const nameCounts = emps.reduce((acc, e) => { acc[e.name] = (acc[e.name] || 0) + 1; return acc; }, {});

      if (ui.hrBU === 'ALL') {
        body += `
          <tr class="bg-blue-50/90 font-bold text-slate-900 border-y border-blue-200">
            <td colspan="${colSpan}" class="px-3 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/90">
              BU: ${buCode} (${uniqueCount} employees)
            </td>
          </tr>`;
      }

      const seenNames = {};
      emps.forEach(e => {
        const isMultiCcy = nameCounts[e.name] > 1;
        const isSecond = !!seenNames[e.name];
        seenNames[e.name] = true;
        const nameDisplay = isMultiCcy
          ? (isSecond
              ? `<span class="pl-4 text-slate-600 font-medium">↳ ${e.name}</span> <span class="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">${e.ccy}</span>`
              : `${e.name} <span class="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800">${e.ccy} → Switched</span>`)
          : e.name;

        body += `
          <tr class="border-b hover:bg-slate-50 text-xs ${isSecond ? 'bg-slate-50/40' : ''}">
            <td class="px-3 py-2 sticky-col ${isSecond ? 'bg-slate-50/40' : 'bg-white'} font-semibold whitespace-nowrap">${nameDisplay}</td>
            <td class="px-2 py-2 text-center text-slate-500">${e.ccy}</td>
            ${mIdxs.map(m => `
              <td class="px-2 py-2 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(e.sal[m])}</td>
              <td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(e.acc[m])}</td>
              <td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(e.oth[m])}</td>
              <td class="px-2 py-2 text-right tabular-nums font-bold bg-blue-50/60">${CalcModule.fmt(e.sal[m] + e.acc[m] + e.oth[m])}</td>
            `).join('')}
          </tr>`;
      });
    });

    const theadHtml = `
      <tr>
        <th rowspan="2" class="px-3 py-2 sticky-col bg-[#1e3a8a] text-white text-xs">Name</th>
        <th rowspan="2" class="px-2 py-2 text-center bg-[#1e3a8a] text-white text-xs">CCY</th>
        ${mIdxs.map(m => `<th colspan="4" class="px-2 py-1.5 text-center border-l border-blue-700 bg-[#1e3a8a] text-white text-xs">${ConfigModule.MONTHS[m]}</th>`).join('')}
      </tr>
      <tr class="bg-[#172554] text-white text-[10px]">
        ${mIdxs.map(() => `
          <th class="px-2 py-1 text-right border-l border-blue-800">Salary</th>
          <th class="px-2 py-1 text-right">Accom</th>
          <th class="px-2 py-1 text-right">Other</th>
          <th class="px-2 py-1 text-right bg-[#0f172a]">Total</th>
        `).join('')}
      </tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold">HR Cost by Name — ${CalcModule.getMonthsLabel(mIdxs)}</h2>
            <p class="text-xs text-slate-300 mt-0.5">ဝန်ထမ်းအမည်အလိုက် လစာ၊ နေထိုင်စရိတ်နှင့် အခြားခံစားခွင့်များ</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${['ALL', 'BPO', 'CS', 'KIBO', 'SUP', 'CJ', 'HOLD'].map(b => `
              <button class="hr-bu px-2.5 py-1 rounded-lg text-xs border font-semibold transition ${
                ui.hrBU === b
                  ? 'bg-[#c5a059] text-[#0f172a] border-[#c5a059]'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }" data-b="${b}">${b}</button>
            `).join('')}
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">
          ${CalcModule.buildPeriodBar('hr', mIdxs)}
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.hr-bu').forEach(btn => {
      btn.onclick = () => {
        ui.hrBU = btn.getAttribute('data-b');
        rerender();
      };
    });
    const allBtn = root.querySelector('.hr-all');
    if (allBtn) {
      allBtn.onclick = () => {
        ui.hrMonths = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        rerender();
      };
    }
    root.querySelectorAll('.hr-per').forEach(btn => {
      btn.onclick = () => {
        ui.hrMonths = CalcModule.toggleMonth(ui.hrMonths, parseInt(btn.getAttribute('data-p'), 10));
        rerender();
      };
    });
  },

  renderInputActual(root, state, ui, rerender, saveAndToast) {
    const items = state.budgetItems.filter(it => it.bu_id === ui.inputBU);
    const m = ui.inputMonth;
    root.innerHTML = `<div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"><div class="px-5 py-4 border-b flex items-center justify-between"><h2 class="text-lg font-bold">လချုပ် Actual ထည့်သွင်းရန် (${ConfigModule.MONTHS[m]} 2027)</h2><button id="btn-save-act" class="px-4 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold">သိမ်းဆည်းမည်</button></div><div class="overflow-x-auto"><table class="w-full text-xs text-left border-collapse"><tbody>${items.map(it => `<tr class="border-b"><td class="px-4 py-2 font-mono">${it.code}</td><td class="px-4 py-2">${it.desc}</td><td class="px-4 py-2 text-right"><input type="number" class="in-act input-amber px-2.5 py-1 rounded-lg w-36 text-right tabular-nums" data-id="${it.id}" value="${it.actuals[m] || 0}" /></td></tr>`).join('')}</tbody></table></div></div>`;
    document.getElementById('btn-save-act').onclick = () => { root.querySelectorAll('.in-act').forEach(inp => { const it = state.budgetItems.find(x => x.id === inp.getAttribute('data-id')); if (it) it.actuals[m] = Number(inp.value) || 0; }); saveAndToast('Actual ဒေတာများ သိမ်းဆည်းပြီးပါပြီ။'); };
  },

  renderInputHR(root, state, saveAndToast) {
    root.innerHTML = `<div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"><div class="px-5 py-4 border-b flex items-center justify-between"><h2 class="text-lg font-bold">HR Roster ပြင်ဆင်ရန်</h2><button id="btn-save-hr" class="px-4 py-1.5 rounded-xl bg-[#0f172a] text-white text-xs font-bold">သိမ်းဆည်းမည်</button></div><div class="overflow-x-auto max-h-[65vh]"><table class="w-full text-xs text-left border-collapse"><tbody>${state.hrRows.map(r => `<tr class="border-b"><td class="px-3 py-1.5 font-semibold">${r.bu_id}</td><td class="px-3 py-1.5">${r.name}</td><td class="px-3 py-1.5">${r.comp}</td><td class="px-3 py-1.5">${r.ccy}</td><td class="px-3 py-1.5 text-right"><input type="number" class="hr-m0 input-amber px-2 py-1 rounded w-28 text-right tabular-nums" data-id="${r.id}" value="${r.monthly[0]}" /></td></tr>`).join('')}</tbody></table></div></div>`;
    document.getElementById('btn-save-hr').onclick = () => { root.querySelectorAll('.hr-m0').forEach(inp => { const r = state.hrRows.find(x => x.id === inp.getAttribute('data-id')); if (r) r.monthly[0] = Number(inp.value) || 0; }); saveAndToast('HR Roster ပြင်ဆင်ချက်များ သိမ်းဆည်းပြီးပါပြီ။'); };
  },

  renderSettings(root, state, saveAndToast, resetApp) {
    const s = state.settings || { estimateFx: 160, actualFx: Array(12).fill(160), openingCashMMK: 0, openingCashTHB: 0 };
    if (!Array.isArray(s.actualFx) || s.actualFx.length !== 12) s.actualFx = Array(12).fill(s.estimateFx || 160);

    root.innerHTML = `
      <div class="space-y-6">
        <!-- FX & Opening Cash Balance -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h2 class="text-lg font-bold text-[#0f172a]">Settings (FX &amp; Opening Balance)</h2>
              <p class="text-xs text-slate-500 mt-0.5">Estimate FX, လအလိုက် Actual FX နှင့် FY2027 အစ Opening Cash Balance များကို သတ်မှတ်သိမ်းဆည်းနိုင်ပါသည်။</p>
            </div>
            <button id="btn-save-settings" class="px-5 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 transition shadow-sm">
              သိမ်းဆည်းမည် (Save Settings)
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Estimate FX (MMK / THB)</label>
              <input type="number" id="set-est-fx" class="input-amber w-full px-3 py-2 rounded-lg text-sm font-semibold tabular-nums" value="${s.estimateFx || 160}" />
              <p class="text-[11px] text-slate-500 mt-1">Target တွက်ချက်မှုအတွက် Fixed FX (မူလ: 160)</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Opening Cash Balance (MMK)</label>
              <input type="number" id="set-open-mmk" class="input-amber w-full px-3 py-2 rounded-lg text-sm font-semibold tabular-nums" value="${s.openingCashMMK || 0}" />
              <p class="text-[11px] text-slate-500 mt-1">Jan 2027 အစ ကျပ်ငွေလက်ကျန်</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Opening Cash Balance (THB)</label>
              <input type="number" id="set-open-thb" class="input-amber w-full px-3 py-2 rounded-lg text-sm font-semibold tabular-nums" value="${s.openingCashTHB || 0}" />
              <p class="text-[11px] text-slate-500 mt-1">Jan 2027 အစ ဘတ်ငွေလက်ကျန်</p>
            </div>
          </div>

          <div class="pt-2">
            <h3 class="text-xs font-bold text-slate-700 mb-2">Actual FX Rate — လအလိုက် (MMK / THB)</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              ${ConfigModule.MONTHS.map((m, i) => `
                <div class="p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">${m} 2027</label>
                  <input type="number" class="set-act-fx input-amber w-full px-2 py-1 rounded text-xs font-semibold text-right tabular-nums" data-m="${i}" value="${s.actualFx[i] || s.estimateFx || 160}" />
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- User Management (Create / Delete Users) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div>
            <h2 class="text-lg font-bold text-[#0f172a]">👥 User Management (အသုံးပြုသူ စီမံခန့်ခွဲမှု)</h2>
            <p class="text-xs text-slate-500 mt-0.5">စနစ်သို့ ဝင်ရောက်အသုံးပြုနိုင်သော Username / Password အသစ်များကို ဖန်တီးနိုင်၊ ဖျက်နိုင်ပါသည်။</p>
          </div>
          <div class="flex flex-wrap items-end gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Username အသစ်</label>
              <input type="text" id="new-user-name" placeholder="ဥပမာ - kyaw" class="input-amber px-3 py-1.5 rounded-lg text-xs w-40" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">Password</label>
              <input type="text" id="new-user-pass" placeholder="စကားဝှက်" class="input-amber px-3 py-1.5 rounded-lg text-xs w-40" />
            </div>
            <button id="btn-add-user" class="px-4 py-1.5 rounded-lg bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 transition">
              + အသုံးပြုသူ ထည့်မည်
            </button>
          </div>
          <div class="overflow-x-auto border border-slate-200 rounded-xl">
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th class="px-4 py-2">Username</th>
                  <th class="px-4 py-2">Password</th>
                  <th class="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${Object.entries(state.users || ConfigModule.USERS).map(([u, p]) => `
                  <tr class="border-t border-slate-100 hover:bg-slate-50">
                    <td class="px-4 py-2 font-semibold text-slate-800">👤 ${u}</td>
                    <td class="px-4 py-2 font-mono text-slate-600">${p}</td>
                    <td class="px-4 py-2 text-right">
                      ${u === 'admin' ? '<span class="text-[11px] text-slate-400">Protected</span>' : `<button class="btn-del-user text-rose-600 hover:underline font-semibold text-[11px]" data-u="${u}">ဖျက်မည်</button>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Backup & Restore -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div>
            <h2 class="text-lg font-bold text-[#0f172a]">Backup &amp; Restore</h2>
            <p class="text-xs text-slate-500 mt-0.5">စနစ်တစ်ခုလုံးရှိ Budget, Actuals နှင့် HR Roster ဒေတာများကို JSON ဖိုင်အဖြစ် Backup သိမ်းဆည်း/ပြန်လည်ထည့်သွင်းနိုင်ပါသည်။</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
              <h3 class="text-sm font-bold text-emerald-900">💾 Export Backup (.json)</h3>
              <p class="text-xs text-emerald-800/80">လက်ရှိ Cloud ပေါ်ရှိ ဒေတာအားလုံးကို စက်ထဲသို့ ဖိုင်တစ်ခုအဖြစ် ဒေါင်းလုဒ်ဆွဲသိမ်းပါမည်။</p>
              <button id="btn-export-json" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition shadow-sm">
                Export Backup (.json)
              </button>
            </div>

            <div class="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-2">
              <h3 class="text-sm font-bold text-blue-900">📂 Import Backup (.json)</h3>
              <p class="text-xs text-blue-800/80">ယခင်သိမ်းထားသော .json Backup ဖိုင်ကို ရွေးချယ်၍ Cloud ပေါ်သို့ ပြန်လည်တင်ပါမည်။</p>
              <input type="file" id="inp-import-json" accept=".json,application/json" class="hidden" />
              <button id="btn-import-json" class="px-4 py-2 rounded-xl bg-[#1e3a8a] text-white text-xs font-bold hover:bg-blue-800 transition shadow-sm">
                Import Backup (.json)
              </button>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200">
            <h3 class="text-sm font-bold text-rose-700 mb-2">⚠️ Reset Data</h3>
            <button id="btn-reset" class="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold hover:bg-rose-50 transition">
              မူရင်း Seed Data ပြန်ထားမည် (Reset)
            </button>
          </div>
        </div>
      </div>`;

    // Save FX & Opening Balance
    document.getElementById('btn-save-settings').onclick = () => {
      state.settings.estimateFx = Number(document.getElementById('set-est-fx').value) || 160;
      state.settings.openingCashMMK = Number(document.getElementById('set-open-mmk').value) || 0;
      state.settings.openingCashTHB = Number(document.getElementById('set-open-thb').value) || 0;
      const actArr = Array(12).fill(state.settings.estimateFx);
      root.querySelectorAll('.set-act-fx').forEach(inp => {
        const idx = parseInt(inp.getAttribute('data-m'), 10);
        actArr[idx] = Number(inp.value) || state.settings.estimateFx;
      });
      state.settings.actualFx = actArr;
      saveAndToast('FX နှင့် Opening Balance များ သိမ်းဆည်းပြီးပါပြီ။');
    };

    // Add User
    document.getElementById('btn-add-user').onclick = () => {
      const u = (document.getElementById('new-user-name').value || '').trim().toLowerCase();
      const p = (document.getElementById('new-user-pass').value || '').trim();
      if (!u || !p) {
        saveAndToast('Username နှင့် Password နှစ်ခုလုံး ထည့်ပေးပါ။');
        return;
      }
      if (!state.users) state.users = { ...ConfigModule.USERS };
      state.users[u] = p;
      saveAndToast(`User '${u}' ကို အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ။`);
      ViewsModule.renderSettings(root, state, saveAndToast, resetApp);
    };

    // Delete User
    root.querySelectorAll('.btn-del-user').forEach(btn => {
      btn.onclick = () => {
        const u = btn.getAttribute('data-u');
        if (u && u !== 'admin' && state.users && state.users[u]) {
          delete state.users[u];
          saveAndToast(`User '${u}' ကို ဖျက်ပြီးပါပြီ။`);
          ViewsModule.renderSettings(root, state, saveAndToast, resetApp);
        }
      };
    });

    // Export JSON Backup
    document.getElementById('btn-export-json').onclick = () => {
      try {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SHEINOVIC_FY27_Backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        saveAndToast('JSON Backup ဖိုင်ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။');
      } catch (e) {
        saveAndToast('Backup Export မအောင်မြင်ပါ: ' + e.message);
      }
    };

    // Import JSON Backup
    const inpFile = document.getElementById('inp-import-json');
    document.getElementById('btn-import-json').onclick = () => inpFile.click();
    inpFile.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed.budgetItems || !parsed.hrRows) {
            saveAndToast('မှားယွင်းသော Backup ဖိုင်ဖြစ်နေပါသည်။');
            return;
          }
          state.budgetItems = parsed.budgetItems;
          state.hrRows = parsed.hrRows;
          if (parsed.settings) state.settings = parsed.settings;
          if (parsed.users) state.users = parsed.users;
          saveAndToast('Backup ဒေတာများကို Cloud ပေါ်သို့ အောင်မြင်စွာ ပြန်တင်ပြီးပါပြီ။');
        } catch (err) {
          saveAndToast('JSON ဖတ်မရပါ: ' + err.message);
        }
        inpFile.value = '';
      };
      reader.readAsText(file);
    };

    document.getElementById('btn-reset').onclick = resetApp;
  }
};
