/* =====================================================================
 * 7. APP CONTROLLER MODULE (js/app.js)
 * Main Navigation, Lifecycle & Real-time Sync Controller
 * ===================================================================== */
const AppModule = {
  state: null,
  currentUser: '',
  ui: {
    group: 'dash',
    activeTab: 'dash-mya',
    cmpMode: 'target',
    cmpCcyMode: 'split',
    cmpMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    buViewBU: 'BPO',
    buViewCcyMode: 'split',
    buViewMode: 'target',
    buViewMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    myaMonths: [0, 1, 2],
    cfRegion: 'CONSOLIDATED',
    hrBU: 'BPO',
    hrCCY: 'ALL',
    hrMonths: [0, 1, 2],
    inputMonth: 0,
    inputBU: 'CS'
  },
  showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2600);
  },
  saveAndToast(msg) {
    StorageModule.saveData(this.state, this.currentUser);
    this.updateFooter();
    this.showToast(msg);
  },
  exportExcel() {
    try {
      const table = document.querySelector('#app-root table');
      if (!table) {
        this.showToast('Export လုပ်ရန် ဇယား (Table) မရှိသေးပါ။');
        return;
      }
      if (typeof XLSX === 'undefined') {
        this.showToast('Excel Library load မဖြစ်သေးပါ။ အင်တာနက်စစ်ဆေးပါ။');
        return;
      }

      const tabName = (this.ui.activeTab || 'report').replace(/[^a-zA-Z0-9_-]/g, '_');
      const wb = XLSX.utils.table_to_book(table, { sheet: tabName.slice(0, 31), raw: false });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const range = XLSX.utils.decode_range(ws['!ref']);

      // Thin border style for all cells
      const thinBorder = {
        top: { style: 'thin', color: { rgb: 'CBD5E1' } },
        bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
        left: { style: 'thin', color: { rgb: 'CBD5E1' } },
        right: { style: 'thin', color: { rgb: 'CBD5E1' } }
      };

      const colWidths = [];
      for (let R = range.s.r; R <= range.e.r; R++) {
        const firstCellAddr = XLSX.utils.encode_cell({ r: R, c: 0 });
        const firstText = String((ws[firstCellAddr] && ws[firstCellAddr].v) || '').toUpperCase();
        const isHeaderRow = R <= 1;
        const isTotalRow = firstText.includes('TOTAL') || firstText.includes('PROFIT') || firstText.includes('BALANCE') || firstText.includes('MARGIN');
        const isSectionRow = firstText === 'REVENUE' || firstText.includes('DIRECT COST') || firstText === 'HR COSTS' || firstText.includes('OPERATING EXPENSE') || firstText.includes('SHARED SUPPORTING') || firstText.includes('CASH RECEIPTS') || firstText.includes('CASH PAYMENTS');

        for (let C = range.s.c; C <= range.e.c; C++) {
          const addr = XLSX.utils.encode_cell({ r: R, c: C });
          if (!ws[addr]) ws[addr] = { t: 's', v: '' };
          const cell = ws[addr];
          const valStr = String(cell.v ?? '');

          // Auto column width calculation
          const len = valStr.length + (C === 0 ? 4 : 3);
          colWidths[C] = Math.min(Math.max(colWidths[C] || 10, len), 42);

          // Format numbers cleanly
          const isNumeric = typeof cell.v === 'number' || (/^-?[\d,]+(\.\d+)?$/.test(valStr.trim()) && valStr.trim() !== '');
          if (isNumeric && typeof cell.v !== 'number') {
            const parsed = Number(valStr.replace(/,/g, ''));
            if (!isNaN(parsed)) {
              cell.t = 'n';
              cell.v = parsed;
            }
          }

          // Base cell style
          const style = {
            font: { name: 'Calibri', sz: 10, color: { rgb: '0F172A' } },
            border: thinBorder,
            alignment: { vertical: 'center', horizontal: C === 0 ? 'left' : (isNumeric ? 'right' : 'center') }
          };

          if (cell.t === 'n') {
            cell.z = '#,##0';
          }

          if (isHeaderRow) {
            style.fill = { fgColor: { rgb: '1E3A8A' } };
            style.font = { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } };
            style.alignment = { vertical: 'center', horizontal: 'center', wrapText: true };
            style.border = {
              top: { style: 'thin', color: { rgb: '0F172A' } },
              bottom: { style: 'thin', color: { rgb: '0F172A' } },
              left: { style: 'thin', color: { rgb: '3B82F6' } },
              right: { style: 'thin', color: { rgb: '3B82F6' } }
            };
          } else if (isTotalRow) {
            const fillRgb = firstText.includes('PROFIT') || firstText.includes('CLOSING')
              ? '0F172A'
              : (firstText.includes('REVENUE') || firstText.includes('RECEIPTS') ? 'ECFDF5' : 'F1F5F9');
            const textRgb = (fillRgb === '0F172A') ? 'FFFFFF' : '0F172A';
            style.fill = { fgColor: { rgb: fillRgb } };
            style.font = { name: 'Calibri', sz: 10, bold: true, color: { rgb: textRgb } };
          } else if (isSectionRow) {
            style.fill = { fgColor: { rgb: 'EFF6FF' } };
            style.font = { name: 'Calibri', sz: 10, bold: true, color: { rgb: '1E3A8A' } };
          }

          cell.s = style;
        }
      }

      ws['!cols'] = colWidths.map(w => ({ wch: w }));

      const dateStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `SHEINOVIC_FY27_${tabName}_${dateStr}.xlsx`);
      this.showToast('Cell Border နှင့် Formatting ပါပြီးသား Excel ဖိုင် ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။');
    } catch (err) {
      this.showToast('Export Error: ' + err.message);
    }
  },
  updateFooter() {
    const meta = this.state.meta || {};
    document.getElementById('footer-meta').textContent =
      `${ConfigModule.STORAGE_KEY} | Last updated by: ${meta.lastUpdatedBy || '-'} (${meta.lastUpdatedAt || '-'})`;
  },
  renderNav() {
    const gd = document.getElementById('group-dash');
    const gi = document.getElementById('group-input');
    gd.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (this.ui.group === 'dash' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700');
    gi.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (this.ui.group === 'input' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700');

    const tabs = this.ui.group === 'dash' ? ConfigModule.DASH_TABS : ConfigModule.INPUT_TABS;
    const subNav = document.getElementById('sub-nav');
    subNav.innerHTML = tabs.map(t => {
      const isActive = this.ui.activeTab === t.id;
      const cls = isActive
        ? 'active'
        : t.primary
          ? 'bg-teal-900/60 text-teal-200 border border-teal-500/50 hover:bg-teal-800/80 font-semibold'
          : 'text-slate-200 hover:bg-slate-700';
      return `<button class="nav-btn px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition ${cls}" data-tab="${t.id}">${t.label}</button>`;
    }).join('');
    subNav.querySelectorAll('.nav-btn').forEach(btn => {
      btn.onclick = () => { this.ui.activeTab = btn.getAttribute('data-tab'); this.render(); };
    });
  },
  render() {
    try {
      this.renderNav();
      this.updateFooter();
      const root = document.getElementById('app-root');
      const rerender = () => this.render();
      const saveAndToast = (m) => this.saveAndToast(m);
      const resetApp = async () => {
        this.state = await StorageModule.resetData(this.currentUser);
        this.showToast('မူရင်း FY2027 Seed Data ပြန်လည်ထည့်သွင်းပြီးပါပြီ။');
        this.render();
      };

      if (this.ui.activeTab === 'dash-compare') ViewsModule.renderCompare(root, this.state, this.ui, false, rerender);
      else if (this.ui.activeTab === 'dash-compare-detail') ViewsModule.renderCompare(root, this.state, this.ui, true, rerender);
      else if (this.ui.activeTab === 'dash-bu-single') ViewsModule.renderBUSingleView(root, this.state, this.ui, rerender);
      else if (this.ui.activeTab === 'dash-mya') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'mya', rerender);
      else if (this.ui.activeTab === 'dash-thai') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'thai', rerender);
      else if (this.ui.activeTab === 'dash-cf') ViewsModule.renderCF(root, this.state, this.ui, rerender);
      else if (this.ui.activeTab === 'dash-hr') ViewsModule.renderHR(root, this.state, this.ui, rerender);
      else if (this.ui.activeTab === 'dash-notes') ViewsModule.renderNotes(root);
      else if (this.ui.activeTab === 'input-actual') ViewsModule.renderInputActual(root, this.state, this.ui, rerender, saveAndToast);
      else if (this.ui.activeTab === 'input-hr') ViewsModule.renderInputHR(root, this.state, saveAndToast);
      else if (this.ui.activeTab === 'input-settings') ViewsModule.renderSettings(root, this.state, saveAndToast, resetApp);
    } catch (err) {
      document.getElementById('app-root').innerHTML = `<div class="p-6 bg-rose-50 text-rose-800 rounded-xl border border-rose-200">Error: ${err.message}</div>`;
    }
  },
  start() {
    this.state = StorageModule.loadData();
    if (!this.state.users) this.state.users = { ...ConfigModule.USERS };
    document.getElementById('group-dash').onclick = () => { this.ui.group = 'dash'; this.ui.activeTab = 'dash-mya'; this.render(); };
    document.getElementById('group-input').onclick = () => { this.ui.group = 'input'; this.ui.activeTab = 'input-actual'; this.render(); };
    const exportBtn = document.getElementById('btn-export-excel');
    if (exportBtn) exportBtn.onclick = () => this.exportExcel();
    AuthModule.init(
      () => this.state.users || ConfigModule.USERS,
      async (user) => {
        this.currentUser = user;
        this.render();
        await StorageModule.initCloud((remoteData) => {
          this.state = remoteData;
          if (!this.state.users) this.state.users = { ...ConfigModule.USERS };
          this.render();
        });
      }
    );
  }
};

window.addEventListener('DOMContentLoaded', () => AppModule.start());
