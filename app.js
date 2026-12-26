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
    supMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    cfMonths: [0,1,2,3,4,5,6,7,8,9,10,11],
    cfMode: 'estimate',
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
      if (!table) { this.showToast('Export လုပ်ရန် ဇယား (Table) မရှိသေးပါ။'); return; }
      if (typeof XLSX === 'undefined') { this.showToast('Excel Library load မဖြစ်သေးပါ။'); return; }
      const tabName = (this.ui.activeTab || 'report').replace(/[^a-zA-Z0-9_-]/g, '_');
      const wb = XLSX.utils.table_to_book(table, { sheet: tabName.slice(0, 31), raw: false });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const range = XLSX.utils.decode_range(ws['!ref']);
      const thinBorder = { top: { style: 'thin', color: { rgb: 'CBD5E1' } }, bottom: { style: 'thin', color: { rgb: 'CBD5E1' } }, left: { style: 'thin', color: { rgb: 'CBD5E1' } }, right: { style: 'thin', color: { rgb: 'CBD5E1' } } };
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
      XLSX.writeFile(wb, `SHEINOVIC_FY27_${tabName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
      this.showToast('Excel ဖိုင် ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။');
    } catch (err) { this.showToast('Export Error: ' + err.message); }
  },
  updateFooter() {
    const meta = this.state.meta || {};
    document.getElementById('footer-meta').textContent = `${ConfigModule.STORAGE_KEY} | Last updated by: ${meta.lastUpdatedBy || '-'} (${meta.lastUpdatedAt || '-'})`;
  },
  renderNav() {
    const gd = document.getElementById('group-dash'), gi = document.getElementById('group-input'), bn = document.getElementById('btn-budget-notes');
    const isNotes = this.ui.activeTab === 'dash-notes';
    gd.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (this.ui.group === 'dash' && !isNotes ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700');
    gi.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (this.ui.group === 'input' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700');
    if (bn) bn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition ' + (isNotes ? 'bg-[#c5a059] text-[#0f172a] border border-[#c5a059]' : 'text-white hover:bg-slate-700 border border-amber-500/40');
    const tabs = this.ui.group === 'dash' ? ConfigModule.DASH_TABS : ConfigModule.INPUT_TABS;
    const subNav = document.getElementById('sub-nav');
    subNav.innerHTML = tabs.map(t => `<button class="nav-btn px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition ${this.ui.activeTab === t.id ? 'active' : (t.primary ? 'bg-teal-900/60 text-teal-200 border border-teal-500/50 hover:bg-teal-800/80 font-semibold' : 'text-slate-200 hover:bg-slate-700')}" data-tab="${t.id}">${t.label}</button>`).join('');
    subNav.querySelectorAll('.nav-btn').forEach(btn => { btn.onclick = () => { this.ui.activeTab = btn.getAttribute('data-tab'); this.render(); }; });
  },
  render() {
    try {
      this.renderNav();
      this.updateFooter();
      const root = document.getElementById('app-root');
      const rerender = () => this.render();
      const saveAndToast = (m) => this.saveAndToast(m);
      const resetApp = async () => { this.state = await StorageModule.resetData(this.currentUser); this.showToast('မူရင်း FY2027 Seed Data ပြန်လည်ထည့်သွင်းပြီးပါပြီ။'); this.render(); };

      if (this.ui.activeTab === 'dash-compare') ViewsModule.renderCompare(root, this.state, this.ui, false, rerender);
      else if (this.ui.activeTab === 'dash-compare-detail') ViewsModule.renderCompare(root, this.state, this.ui, true, rerender);
      else if (this.ui.activeTab === 'dash-bu-single') ViewsModule.renderBUSingleView(root, this.state, this.ui, rerender);
      else if (this.ui.activeTab === 'dash-mya') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'mya', rerender);
      else if (this.ui.activeTab === 'dash-thai') ViewsModule.renderBudgetSheet(root, this.state, this.ui, 'thai', rerender);
      else if (this.ui.activeTab === 'dash-cf') ViewsModule.renderCF(root, this.state, this.ui, rerender, false);
      else if (this.ui.activeTab === 'dash-cf-detail') ViewsModule.renderCF(root, this.state, this.ui, rerender, true);
      else if (this.ui.activeTab === 'dash-sup') ViewsModule.renderSupporting(root, this.state, this.ui, rerender);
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
    const bnBtn = document.getElementById('btn-budget-notes');
    if (bnBtn) bnBtn.onclick = () => { this.ui.group = 'dash'; this.ui.activeTab = 'dash-notes'; this.render(); };
    document.getElementById('group-input').onclick = () => { this.ui.group = 'input'; this.ui.activeTab = 'input-actual'; this.render(); };
    const exportBtn = document.getElementById('btn-export-excel');
    if (exportBtn) exportBtn.onclick = () => this.exportExcel();

    // Login မဝင်ခင်ကတည်းက Cloud ပေါ်က user စာရင်းအသစ်များကို ရယူထားရန်
    StorageModule.initCloud((remoteData) => {
      this.state = remoteData;
      if (!this.state.users) this.state.users = { ...ConfigModule.USERS };
      if (this.currentUser) this.render();
    });

    AuthModule.init(
      () => this.state.users || ConfigModule.USERS,
      (user) => {
        this.currentUser = user;
        this.render();
      }
    );
  }
};

window.addEventListener('DOMContentLoaded', () => AppModule.start());
