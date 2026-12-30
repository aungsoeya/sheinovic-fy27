/**
 * opsConfig.js — Part 2: Monthly Ops & Budget Master Configuration
 * Part 1 (FY2027 Annual) ကို လုံးဝ မထိခိုက်ပါ။
 */
const OPS_CONFIG = {
  DEFAULT_EST_FX: 160,
  FISCAL_YEAR: 2027,
  STORAGE_KEY: 'snv_fy27_monthly_ops_v6',
  MONTHS: [
    { key: '2027-01', label: 'Jan 2027', short: 'Jan' },
    { key: '2027-02', label: 'Feb 2027', short: 'Feb' },
    { key: '2027-03', label: 'Mar 2027', short: 'Mar' },
    { key: '2027-04', label: 'Apr 2027', short: 'Apr' },
    { key: '2027-05', label: 'May 2027', short: 'May' },
    { key: '2027-06', label: 'Jun 2027', short: 'Jun' },
    { key: '2027-07', label: 'Jul 2027', short: 'Jul' },
    { key: '2027-08', label: 'Aug 2027', short: 'Aug' },
    { key: '2027-09', label: 'Sep 2027', short: 'Sep' },
    { key: '2027-10', label: 'Oct 2027', short: 'Oct' },
    { key: '2027-11', label: 'Nov 2027', short: 'Nov' },
    { key: '2027-12', label: 'Dec 2027', short: 'Dec' }
  ],
  TABS: [
    { id: 'mm_master', label: '1. MM Master (All)', ccy: 'MMK', type: 'master' },
    { id: 'th_master', label: '2. TH Master (All)', ccy: 'THB', type: 'master' },
    { id: 'cs',        label: '3. CS (Charmya Study)', bu: 'CS', type: 'bu' },
    { id: 'bpo',       label: '4. BPO', bu: 'BPO', type: 'bu' },
    { id: 'kibo',      label: '5. KIBO (Jan–Jun)', bu: 'KIBO', type: 'bu' },
    { id: 'mm_sup',    label: '6. MM Supporting', bu: 'SUP', ccy: 'MMK', type: 'bu' },
    { id: 'th_sup',    label: '7. TH Supporting', bu: 'SUP', ccy: 'THB', type: 'bu' },
    { id: 'hold_cj',   label: '8. Holding & CJ', bus: ['HOLD', 'CJ'], type: 'bu' },
    { id: 'hr',        label: '9. HR Cost Summary', type: 'hr' }
  ],
  ROLES: {
    super_admin: { label: 'Super Admin (All 9 Tabs)', tabs: 'all', showRev: true, canEditFX: true, hideSalary: false },
    cs_user:     { label: 'CS User', tabs: ['cs'], showRev: true, canEditFX: false, hideSalary: true },
    cs_exp_only: { label: 'CS Expense Only', tabs: ['cs'], showRev: false, canEditFX: false, hideSalary: true },
    bpo_user:    { label: 'BPO User', tabs: ['bpo'], showRev: true, canEditFX: false, hideSalary: true },
    kibo_user:   { label: 'KIBO User', tabs: ['kibo'], showRev: true, canEditFX: false, hideSalary: true },
    mm_sup_user: { label: 'MM Supporting User', tabs: ['mm_sup'], showRev: false, canEditFX: false, hideSalary: true },
    th_sup_user: { label: 'TH Supporting User', tabs: ['th_sup'], showRev: false, canEditFX: false, hideSalary: true },
    hold_cj_user:{ label: 'Holding & CJ User', tabs: ['hold_cj'], showRev: false, canEditFX: false, hideSalary: true }
  },
  COA_SECTIONS: [
    {
      id: 'E-1',
      title: 'Direct Cost (COGS)',
      subtotalLabel: 'Total Direct Cost',
      groups: [
        { code: 'E-1', title: 'Direct Cost Items', match: (c) => /^E-1(\.|$)/.test(c) }
      ]
    },
    {
      id: 'E-2.1',
      title: 'HR Costs',
      parent: 'E-2 Indirect Cost',
      subtotalLabel: 'Total HR Costs',
      groups: [
        { code: 'E-2.1.1', title: 'Salary - basic', match: (c) => /^E-2\.1\.1/.test(c), subtotal: 'Salary - basic Total' },
        { code: 'E-2.1.2', title: 'Salary - overtime / Director', match: (c) => /^E-2\.1\.2/.test(c), subtotal: 'Salary - overtime Total' },
        { code: 'E-2.1.3', title: 'Accommodation', match: (c) => /^E-2\.1\.3/.test(c) },
        { code: 'E-2.1.4', title: 'SSB / SSF', match: (c) => /^E-2\.1\.4/.test(c) },
        { code: 'E-2.1.5', title: 'Recruitment Costs', match: (c) => /^E-2\.1\.5/.test(c) },
        { code: 'E-2.1.6', title: 'Representative Costs', match: (c) => /^E-2\.1\.6/.test(c) },
        { code: 'E-2.1.7', title: 'Freelancer Costs', match: (c) => /^E-2\.1\.7/.test(c) },
        { code: 'E-2.1.9', title: 'Expert Support / Other HR', match: (c) => /^E-2\.1(\.(?!1|2|3|4|5|6|7)|$)/.test(c) }
      ]
    },
    {
      id: 'E-2.2',
      title: 'Sales & Marketing Costs',
      parent: 'E-2 Indirect Cost',
      subtotalLabel: 'Total Sales & Marketing Costs',
      groups: [
        { code: 'E-2.2.1', title: 'Media Buying', match: (c) => /^E-2\.2\.1/.test(c) },
        { code: 'E-2.2.2', title: 'Event & Seminar', match: (c) => /^E-2\.2\.2/.test(c) },
        { code: 'E-2.2.3', title: 'Marketing Materials', match: (c) => /^E-2\.2\.3/.test(c) },
        { code: 'E-2.2.4', title: 'Other Sales & Marketing Expenses', match: (c) => /^E-2\.2(\.(?!1|2|3)|$)/.test(c) }
      ]
    },
    {
      id: 'E-2.3',
      title: 'Operation Expense',
      parent: 'E-2 Indirect Cost',
      subtotalLabel: 'Total Operation Expense',
      groups: [
        { code: 'E-2.3',    title: 'General / Operating Expenses', match: (c) => /^E-2\.3$/.test(c) },
        { code: 'E-2.3.1',  title: 'Equipment Purchase', match: (c) => /^E-2\.3\.1$/.test(c) },
        { code: 'E-2.3.2',  title: 'Transportation', match: (c) => /^E-2\.3\.2$/.test(c) },
        { code: 'E-2.3.3',  title: 'Business Travel', match: (c) => /^E-2\.3\.3$/.test(c) },
        { code: 'E-2.3.4',  title: 'Fuel', match: (c) => /^E-2\.3\.4/.test(c) },
        { code: 'E-2.3.5',  title: 'Internet', match: (c) => /^E-2\.3\.5/.test(c) },
        { code: 'E-2.3.6',  title: 'Telephone', match: (c) => /^E-2\.3\.6/.test(c) },
        { code: 'E-2.3.7',  title: 'Stationery', match: (c) => /^E-2\.3\.7/.test(c) },
        { code: 'E-2.3.8',  title: 'Computer Accessories', match: (c) => /^E-2\.3\.8/.test(c) },
        { code: 'E-2.3.9',  title: 'Repair & Maintenance', match: (c) => /^E-2\.3\.9/.test(c) },
        { code: 'E-2.3.10', title: 'IT Cost', match: (c) => /^E-2\.3\.10/.test(c) },
        { code: 'E-2.3.11', title: 'Utilities Expenses', match: (c) => /^E-2\.3\.11/.test(c) },
        { code: 'E-2.3.12', title: 'Building Rental', match: (c) => /^E-2\.3\.12/.test(c) },
        { code: 'E-2.3.13', title: 'Motor Vehicle Expense', match: (c) => /^E-2\.3\.13/.test(c) },
        { code: 'E-2.3.14', title: 'Entertainment - Guest', match: (c) => /^E-2\.3\.14/.test(c) },
        { code: 'E-2.3.15', title: 'Entertainment - Staff', match: (c) => /^E-2\.3\.15/.test(c) },
        { code: 'E-2.3.16', title: 'Office Supply / Production / Other Ops', match: (c) => /^E-2\.3\.(1[6-9]|[2-9]\d)/.test(c) },
        { code: 'E-2.4',    title: 'Unexpected Cost', match: (c) => /^E-2\.4/.test(c) },
        { code: 'E-2.5',    title: 'Other BU Expenses', match: (c) => /^E-2\.5/.test(c) }
      ]
    },
    {
      id: 'E-2.6',
      title: 'Fixed Assets',
      parent: 'E-2 Indirect Cost',
      subtotalLabel: 'Total Fixed Assets Costs',
      groups: [
        { code: 'E-2.6', title: 'Fixed Assets', match: (c) => /^(E-)?2\.6/.test(c) }
      ]
    }
  ]
};

window.OPS_CONFIG = OPS_CONFIG;
