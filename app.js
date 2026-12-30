/* =====================================================================
- 7. APP CONTROLLER MODULE (js/app.js)
- Main Navigation, Lifecycle, Real-time Sync, Role Gate & Styled ExcelJS Export
- ===================================================================== */
const AppModule = {
  state: null,
  currentUser: '',
  ui: {
    group: 'overview',
    overviewMode: 'compare',
    dashGroup: 'cash',
    activeTab: 'overview',
    cmpMode: 'target',
    cmpCcyMode: 'split',
    cmpMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    buViewBU: 'BPO',
    buViewCcyMode: 'split',
    buViewMode: 'target',
    buViewMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    myaMonths: [0, 1, 2],
    supMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    cfMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    cfMode: 'estimate',
    hrBU: 'BPO',
    hrCCY: 'ALL',
    hrMonths: [0, 1, 2],
    inputMonth: 0,
    inputBU: 'CS',
    opsRole: 'admin',
    opsSheet: 'mm_master',
    opsMonth: 0
  },

  isAdmin() {
    if (this.currentUser === 'admin') return true;
    if (typeof AuthModule !== 'undefined' && typeof AuthModule.getUserRole === 'function') {
      return AuthModule.getUserRole() === 'super_admin';
    }
    return false;
  },

  showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2600);
  },

  saveAndToast(msg) {
    StorageModule.saveData(this.state, this.currentUser, msg);
    this.updateFooter();
    this.showToast(msg);
  },

  async exportExcel() {
    try {
      const table = document.querySelector('#app-root table');
      if (!table) {
        this.showToast('Export လုပ်ရန် ဇယား (Table) မရှိသေးပါ။');
        return;
      }

      const tabName = (this.ui.activeTab || 'report').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `SHEINOVIC_FY27_${tabName}_${new Date().toISOString().slice(0, 10)}.xlsx`;

      if (typeof ExcelJS !== 'undefined') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(tabName.slice(0, 31));

        const thinBorder = {
          top: { style: 'thin', color: { argb: 'FF94A3B8' } },
          bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
          left: { style: 'thin', color: { argb: 'FF94A3B8' } },
          right: { style: 'thin', color: { argb: 'FF94A3B8' } }
        };

        const trs = Array.from(table.querySelectorAll('tr'));
        const occupied = new Set();
        const colWidths = [];
        let headerRowCount = 0;

        trs.forEach((tr, rIdx) => {
          const isHead = tr.closest('thead') !== null;
          if (isHead) headerRowCount = rIdx + 1;

          const rowText = (tr.innerText || '').trim();
          const isTotalRow = /total\s+estimated|combined\s+hr|grand\s+total|^total\b/i.test(rowText);
          const isSubtotalRow = /subtotal|sub-total/i.test(rowText);

          let cIdx = 0;
          const cells = Array.from(tr.querySelectorAll('th, td'));
          const excelRow = ws.getRow(rIdx + 1);

          cells.forEach((el) => {
            while (occupied.has(`${rIdx},${cIdx}`)) cIdx++;

            const colspan = parseInt(el.getAttribute('colspan') || '1', 10);
            const rowspan = parseInt(el.getAttribute('rowspan') || '1', 10);

            for (let dr = 0; dr < rowspan; dr++) {
              for (let dc = 0; dc < colspan; dc++) {
                occupied.add(`${rIdx + dr},${cIdx + dc}`);
              }
            }

            const inputEl = el.querySelector('input, select');
            let rawText = inputEl ? (inputEl.value ?? '') : (el.innerText || '');
            rawText = String(rawText).replace(/\s+/g, ' ').trim();

            const cleanedNum = rawText.replace(/,/g, '');
            const isNum = cleanedNum !== '' && /^-?\d+(\.\d+)?$/.test(cleanedNum) && !/^0\d+/.test(cleanedNum);
            const cellVal = isNum ? Number(cleanedNum) : rawText;

            const excelCell = excelRow.getCell(cIdx + 1);
            excelCell.value = cellVal;
            excelCell.border = thinBorder;

            if (isNum) excelCell.numFmt = '#,##0';

            const alignRight = isNum || el.style?.textAlign === 'right' || el.classList?.contains('text-right');
            const alignCenter = el.style?.textAlign === 'center' || el.classList?.contains('text-center');

            excelCell.alignment = {
              vertical: 'middle',
              horizontal: alignCenter ? 'center' : (alignRight ? 'right' : 'left'),
              wrapText: true
            };

            if (isHead) {
              excelCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FFFFFFFF' } };
              excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
            } else if (isTotalRow) {
              excelCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
              excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
            } else if (isSubtotalRow) {
              excelCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
              excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2EFDA' } };
            } else {
              excelCell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
            }

            if (colspan > 1 || rowspan > 1) {
              ws.mergeCells(rIdx + 1, cIdx + 1, rIdx + rowspan, cIdx + colspan);
              for (let dr = 0; dr < rowspan; dr++) {
                for (let dc = 0; dc < colspan; dc++) {
                  ws.getRow(rIdx + 1 + dr).getCell(cIdx + 1 + dc).border = thinBorder;
                }
              }
            } else {
              const strLen = String(rawText).length;
              colWidths[cIdx] = Math.min(Math.max(colWidths[cIdx] || 11, strLen + (cIdx === 0 ? 4 : 3)), 44);
            }

            cIdx += colspan;
          });

          excelRow.height = isHead ? 24 : (isTotalRow ? 22 : 19);
        });

        colWidths.forEach((w, idx) => { ws.getColumn(idx + 1).width = w || 14; });
        if (headerRowCount > 0) ws.views = [{ state: 'frozen', ySplit: headerRowCount }];

        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('Excel ဖိုင် (Borders & Styling အပြည့်) ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။');
        return;
      }

      if (typeof XLSX === 'undefined') {
        this.showToast('Excel Library load မဖြစ်သေးပါ။');
        return;
      }
      const wb = XLSX.utils.table_to_book(table, { sheet: tabName.slice(0, 31), raw: false });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const range = XLSX.utils.decode_range(ws['!ref']);
      const thinBorder = {
        top: { style: 'thin', color: { rgb: 'CBD5E1' } },
        bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
        left: { style: 'thin', color: { rgb: 'CBD5E1' } },
        right: { style: 'thin', color: { rgb: 'CBD5E1' } }
      };
      const colWidths = [];
      for (let R = range.s.r; R <= range.e.r; R++) {
        for (let C = range.s.c; C <= range.e.c; C++) {
          const addr = XLSX.utils.encode_cell({ r: R, c: C });
          if (!ws[addr]) ws[addr] = { t: 's', v: '' };
          const cell = ws[addr];
          const valStr = String(cell.v ?? '');
          colWidths[C] = Math.min(Math.max(colWidths[C] || 10, valStr.length + (C === 0 ? 4 : 3)), 42);
          cell.s = { font: { name: 'Calibri', sz: 10 }, border: thinBorder, alignment: { vertical: 'center', horizontal: C === 0 ? 'left' : 'right' } };
        }
      }
      ws['!cols'] = colWidths.map(w => ({ wch: w }));
      XLSX.writeFile(wb, fileName);
      this.showToast('Excel ဖိုင် ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။');
    } catch (err) {
      this.showToast('Export Error: ' + err.message);
    }
  },

  updateFooter() {
    const meta = this.state.meta || {};
    document.getElementById('footer-meta').textContent = `${ConfigModule.STORAGE_KEY} | Last updated by: ${meta.lastUpdatedBy || '-'} (${meta.lastUpdatedAt || '-'})`;
    const logText = document.getElementById('last-log-text');
    const logTime = document.getElementById('last-log-time');
    if (logText) {
      const user = meta.lastUpdatedBy || 'System';
      const action = meta.lastAction || 'FY2027 Budget ဒေတာများကို ချိတ်ဆက်ထားပါသည်';
      logText.textContent = `${user} မှ "${action}"`;
    }
    if (logTime) {
      logTime.textContent = meta.lastUpdatedAt || '—';
    }
  },

  openLogHistory() {
    const modal = document.getElementById('log-history-modal');
    const body = document.getElementById('log-history-body');
    if (!modal || !body) return;
    const logs = Array.isArray(this.state.activityLogs) ? this.state.activityLogs : [];
    if (!logs.length) {
      const m = this.state.meta || {};
      body.innerHTML = `<div class="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
        <p class="font-semibold text-slate-700 mb-1">နောက်ဆုံး မှတ်တမ်း (၁) ကြောင်းသာ ရှိသေးပါသည်</p>
        <p>${m.lastUpdatedBy || 'System'} မှ "${m.lastAction || 'FY2027 Budget ဒေတာများကို ချိတ်ဆက်ထားပါသည်'}" (${m.lastUpdatedAt || '—'})</p>
      </div>`;
    } else {
      body.innerHTML = `
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">
              <tr>
                <th class="px-3 py-2 w-10 text-center">#</th>
                <th class="px-3 py-2 w-28">User</th>
                <th class="px-3 py-2">ပြင်ဆင်မှု အကြောင်းအရာ (Action)</th>
                <th class="px-3 py-2 w-40 text-right">အချိန် (Time)</th>
              </tr>
            </thead>
            <tbody>
              ${logs.map((l, i) => `
                <tr class="border-t border-slate-100 hover:bg-slate-50">
                  <td class="px-3 py-2 text-center text-slate-400 font-mono">${i + 1}</td>
                  <td class="px-3 py-2 font-bold text-[#0f172a]">👤 ${l.user || '-'}</td>
                  <td class="px-3 py-2 text-slate-700">${l.action || '-'}</td>
                  <td class="px-3 py-2 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap">${l.time || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
    }
    modal.classList.remove('hidden');
  },

  renderNav() {
    const admin = this.isAdmin();
    const ovBtn = document.getElementById('group-overview');
    const dashBtn = document.getElementById('group-dash');
    const opsBtn = document.getElementById('group-ops');
    const bnBtn = document.getElementById('btn-budget-notes');
    const inpBtn = document.getElementById('group-input');

    // Admin မဟုတ်ပါက Monthly Ops တစ်ခုတည်းသာ ပြမည်
    if (ovBtn) ovBtn.classList.toggle('hidden', !admin);
    if (dashBtn) dashBtn.classList.toggle('hidden', !admin);
    if (bnBtn) bnBtn.classList.toggle('hidden', !admin);
    if (inpBtn) inpBtn.classList.toggle('hidden', !admin);
    if (opsBtn) opsBtn.classList.remove('hidden');

    const isNotes = this.ui.group === 'dash' && this.ui.activeTab === 'dash-notes';
    const actCls = 'px-3 py-2 text-xs font-bold transition whitespace-nowrap border-b-2 border-[#c5a059] text-[#c5a059]';
    const inactCls = 'px-3 py-2 text-xs font-semibold transition whitespace-nowrap border-b-2 border-transparent text-slate-300 hover:text-white hover:border-slate-500';
    if (ovBtn) ovBtn.className = (!admin ? 'hidden ' : '') + (this.ui.group === 'overview' ? actCls : inactCls);
    if (dashBtn) dashBtn.className = (!admin ? 'hidden ' : '') + ((this.ui.group === 'dash' && !isNotes) ? actCls : inactCls);
    if (opsBtn) opsBtn.className = this.ui.group === 'ops' ? actCls : inactCls;
    if (bnBtn) bnBtn.className = (!admin ? 'hidden ' : '') + (isNotes ? actCls : inactCls);
    if (inpBtn) inpBtn.className = (!admin ? 'hidden ' : '') + (this.ui.group === 'input' ? actCls : inactCls);

    const groupNav = document.getElementById('group-nav');
    const groupDivider = document.getElementById('group-divider');
    const subNav = document.getElementById('sub-nav');
    if (!subNav) return;

    if (!admin || this.ui.group === 'overview' || this.ui.group === 'ops' || isNotes) {
      if (groupNav) groupNav.innerHTML = '';
      if (groupDivider) groupDivider.classList.add('hidden');
      subNav.innerHTML = '';
      return;
    }

    if (this.ui.group === 'dash') {
      const groups = ConfigModule.DASH_GROUPS || [];
      if (groupDivider) groupDivider.classList.add('hidden');
      if (groupNav) groupNav.innerHTML = '';
      subNav.className = 'flex items-stretch justify-center gap-5 overflow-x-auto min-w-max py-0.5';
      subNav.innerHTML = groups.map((g, gi) => `
        <div class="flex flex-col justify-between items-center ${gi > 0 ? 'border-l border-slate-600/80 pl-5' : ''}">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 text-center w-full pb-1 mb-1.5 border-b border-slate-600/70 px-2">${g.label}</div>
          <div class="flex items-center justify-center gap-1.5">
            ${g.tabs.map(t => {
              const isAct = this.ui.activeTab === t.id;
              const cls = isAct
                ? 'px-3 py-1 rounded-lg text-[11px] font-bold bg-[#c5a059] text-[#0f172a] shadow-sm whitespace-nowrap transition shrink-0'
                : 'px-3 py-1 rounded-lg text-[11px] font-semibold text-slate-200 hover:bg-slate-700/80 hover:text-white whitespace-nowrap transition shrink-0';
              return `<button class="${cls}" data-tab="${t.id}">${t.label}</button>`;
            }).join('')}
          </div>
        </div>
      `).join('');
    } else {
      if (groupNav) groupNav.innerHTML = '';
      if (groupDivider) groupDivider.classList.add('hidden');
      subNav.className = 'flex items-center justify-center gap-2 overflow-x-auto';
      const tabs = ConfigModule.INPUT_TABS;
      subNav.innerHTML = tabs.map(t => {
        const isAct = this.ui.activeTab === t.id;
        const cls = isAct
          ? 'px-3.5 py-1.5 text-xs font-bold text-[#0f172a] bg-[#c5a059] rounded-lg shadow-sm whitespace-nowrap transition shrink-0'
          : 'px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700/80 hover:text-white rounded-lg whitespace-nowrap transition shrink-0';
        return `<button class="${cls}" data-tab="${t.id}">${t.label}</button>`;
      }).join('');
    }

    subNav.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        this.ui.activeTab = btn.getAttribute('data-tab');
        this.render();
      };
    });
  },

  render() {
    // Admin မဟုတ်ပါက Monthly Ops သို့သာ အတင်းပြန်ပို့မည်
    if (!this.isAdmin()) {
      this.ui.group = 'ops';
      this.ui.activeTab = 'ops-master';
    }

    this.renderNav();
    const root = document.getElementById('app-root');
    if (!root) return;
    if (ViewsModule.destroyCharts) ViewsModule.destroyCharts();
    const rerender = () => this.render();
    const save = (msg) => this.saveAndToast(msg);
    const reset = async () => {
      this.state = await StorageModule.resetData(this.currentUser);
      this.showToast('မူရင်း Seed Data ပြန်ထားပြီးပါပြီ။');
      this.render();
    };
    const t = this.ui.activeTab;
    if (!this.isAdmin() || this.ui.group === 'ops' || t === 'ops-master') OpsViewsModule.render(root, this.state, this.ui, rerender, save);
    else if (this.ui.group === 'overview' || t === 'overview') ViewsModule.renderExecutiveOverview(root, this.state, this.ui, rerender);
    else if (t === 'dash-mya') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'mya', rerender);
    else if (t === 'dash-thai') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'thai', rerender);
    else if (t === 'dash-ccy-mmk') ViewsModule.renderCurrencyBudget(root, this.state, this.ui, 'MMK', rerender);
    else if (t === 'dash-ccy-thb') ViewsModule.renderCurrencyBudget(root, this.state, this.ui, 'THB', rerender);
    else if (t === 'dash-cf') ViewsModule.renderCF(root, this.state, this.ui, rerender, false);
    else if (t === 'dash-cf-detail') ViewsModule.renderCF(root, this.state, this.ui, rerender, true);
    else if (t === 'dash-compare') ViewsModule.renderCompare(root, this.state, this.ui, false, rerender);
    else if (t === 'dash-compare-detail') ViewsModule.renderCompare(root, this.state, this.ui, true, rerender);
    else if (t === 'dash-bu-single') ViewsModule.renderBUSingleView(root, this.state, this.ui, rerender);
    else if (t === 'dash-sup') ViewsModule.renderSupporting(root, this.state, this.ui, rerender);
    else if (t === 'dash-hr') ViewsModule.renderHR(root, this.state, this.ui, rerender);
    else if (t === 'dash-notes') ViewsModule.renderNotes(root);
    else if (t === 'input-actual') ViewsModule.renderInputActual(root, this.state, this.ui, rerender, save);
    else if (t === 'input-hr') ViewsModule.renderInputHR(root, this.state, save);
    else if (t === 'input-settings') ViewsModule.renderSettings(root, this.state, save, reset);
    this.updateFooter();
  },

  start() {
    this.state = StorageModule.loadData();
    if (!this.state.users) this.state.users = { ...ConfigModule.USERS };
    const ovBtn = document.getElementById('group-overview');
    if (ovBtn) ovBtn.onclick = () => { if (!this.isAdmin()) return; this.ui.group = 'overview'; this.ui.activeTab = 'overview'; this.render(); };
    document.getElementById('group-dash').onclick = () => { if (!this.isAdmin()) return; this.ui.group = 'dash'; this.ui.dashGroup = this.ui.dashGroup || 'cash'; this.ui.activeTab = 'dash-ccy-mmk'; this.render(); };
    const opsBtn = document.getElementById('group-ops');
    if (opsBtn) opsBtn.onclick = () => { this.ui.group = 'ops'; this.ui.activeTab = 'ops-master'; this.render(); };
    const bnBtn = document.getElementById('btn-budget-notes');
    if (bnBtn) bnBtn.onclick = () => { if (!this.isAdmin()) return; this.ui.group = 'dash'; this.ui.activeTab = 'dash-notes'; this.render(); };
    document.getElementById('group-input').onclick = () => { if (!this.isAdmin()) return; this.ui.group = 'input'; this.ui.activeTab = 'input-actual'; this.render(); };
    const exportBtn = document.getElementById('btn-export-excel');
    if (exportBtn) exportBtn.onclick = () => this.exportExcel();
    const openLogBtn = document.getElementById('btn-open-log-history');
    if (openLogBtn) openLogBtn.onclick = () => this.openLogHistory();
    const closeLogBtn = document.getElementById('btn-close-log-modal');
    if (closeLogBtn) closeLogBtn.onclick = () => document.getElementById('log-history-modal').classList.add('hidden');

    StorageModule.initCloud((remoteData) => {
      this.state = remoteData;
      if (!this.state.users) this.state.users = { ...ConfigModule.USERS };
      if (this.currentUser) this.render();
    });

    AuthModule.init(
      () => this.state.users || ConfigModule.USERS,
      (user) => {
        this.currentUser = user;
        if (!this.isAdmin()) {
          this.ui.group = 'ops';
          this.ui.activeTab = 'ops-master';
        }
        StorageModule.saveData(this.state, user, 'စနစ်သို့ Login ဝင်ရောက်ခဲ့သည်');
        this.render();
      }
    );
  }
};

window.addEventListener('DOMContentLoaded', () => AppModule.start());
