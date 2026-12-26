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
    StorageModule.saveData(this.state, this.currentUser, msg);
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
