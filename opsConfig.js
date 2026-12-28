/* =====================================================================
 * OPS CONFIG MODULE (js/opsConfig.js)
 * Part 2: Monthly Budget Master — Tabs, Roles, Permissions & FX
 * ===================================================================== */
const OpsConfigModule = {
  OPS_STORAGE_KEY: 'snv_fy27_monthly_ops_v1',
  ESTIMATE_FX: 160,
  MONTHS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],

  // 9 Tabs matching FY2027 Structure (MM Supporting & TH Supporting separated)
  TABS: [
    { id: 'mm_master', label: '1. MM Master (All)', roles: ['admin'] },
    { id: 'th_master', label: '2. TH Master (All)', roles: ['admin'] },
    { id: 'cs', label: '3. CS (Charmya Study)', roles: ['admin', 'cs_user', 'cs_exp'] },
    { id: 'bpo', label: '4. BPO', roles: ['admin', 'bpo_user'] },
    { id: 'kibo', label: '5. KIBO (Jan–Jun)', roles: ['admin', 'kibo_user'] },
    { id: 'mm_sup', label: '6. MM Supporting', roles: ['admin', 'mm_sup_user'] },
    { id: 'th_sup', label: '7. TH Supporting', roles: ['admin', 'th_sup_user'] },
    { id: 'hold_cj', label: '8. Holding & CJ', roles: ['admin', 'hold_cj_user'] },
    { id: 'hr', label: '9. HR Cost Summary', roles: ['admin'] }
  ],

  // Role & Permission Matrix (BU Access + Revenue Show/Hide)
  ROLES: {
    admin:        { label: '👑 Super Admin', bus: ['CS', 'BPO', 'KIBO', 'MM SUP', 'TH SUP', 'HOLD', 'CJ'], showRev: true,  isAdmin: true },
    cs_user:      { label: '📘 CS User (Rev ON)', bus: ['CS'], showRev: true, isAdmin: false },
    cs_exp:       { label: '🔒 CS Staff (Expense Only)', bus: ['CS'], showRev: false, isAdmin: false },
    bpo_user:     { label: '💼 BPO User (Rev ON)', bus: ['BPO'], showRev: true, isAdmin: false },
    kibo_user:    { label: '🏫 KIBO User (Rev ON)', bus: ['KIBO'], showRev: true, isAdmin: false },
    mm_sup_user:  { label: '🇲🇲 MM SUP User', bus: ['MM SUP'], showRev: false, isAdmin: false },
    th_sup_user:  { label: '🇹🇭 TH SUP User', bus: ['TH SUP'], showRev: false, isAdmin: false },
    hold_cj_user: { label: '🏢 HOLD/CJ User', bus: ['HOLD', 'CJ'], showRev: false, isAdmin: false }
  },

  getCalendarMonthIdx() {
    const now = new Date();
    return now.getMonth(); // 0 = Jan ... 11 = Dec
  }
};
