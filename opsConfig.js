/**
 * opsConfig.js — Part 2: Monthly Ops Configuration
 * - Defines STORAGE_KEY, DEFAULT_EST_FX, MONTHS, TABS, ROLES, and COA_SECTIONS
 * - Updated E-2.5 title to 'Operating Expense (Supporting)'
 */
window.OPS_CONFIG = {
  STORAGE_KEY: 'snv_fy27_monthly_ops_v6',
  DEFAULT_EST_FX: 160,

  MONTHS: [
    { key: '2027-01', label: 'Jan 2027' },
    { key: '2027-02', label: 'Feb 2027' },
    { key: '2027-03', label: 'Mar 2027' },
    { key: '2027-04', label: 'Apr 2027' },
    { key: '2027-05', label: 'May 2027' },
    { key: '2027-06', label: 'Jun 2027' },
    { key: '2027-07', label: 'Jul 2027' },
    { key: '2027-08', label: 'Aug 2027' },
    { key: '2027-09', label: 'Sep 2027' },
    { key: '2027-10', label: 'Oct 2027' },
    { key: '2027-11', label: 'Nov 2027' },
    { key: '2027-12', label: 'Dec 2027' }
  ],

  TABS: [
    { id: 'mm_master', label: '1. MM Master' },
    { id: 'th_master', label: '2. TH Master' },
    { id: 'cs',        label: '3. CS',          bu: 'CS' },
    { id: 'bpo',       label: '4. BPO',         bu: 'BPO' },
    { id: 'kibo',      label: '5. KIBO',        bu: 'KIBO' },
    { id: 'mm_sup',    label: '6. MM Sup',      bu: 'SUP', ccy: 'MMK' },
    { id: 'th_sup',    label: '7. TH Sup',      bu: 'SUP', ccy: 'THB' },
    { id: 'hold_cj',   label: '8. Hold/CJ' },
    { id: 'hr',        label: '9. HR Summary',  type: 'hr' }
  ],

  ROLES: {
    super_admin: {
      label: 'Super Admin (All 9 Tabs)',
      tabs: 'all',
      ccys: ['MMK', 'THB'],
      showRev: true,
      hideSalary: false,
      canEditFX: true
    },
    cs_user: {
      label: 'CS User',
      tabs: ['cs', 'hr'],
      ccys: ['MMK', 'THB'],
      showRev: true,
      hideSalary: false,
      canEditFX: false
    },
    cs_exp_only: {
      label: 'CS Expense Only',
      tabs: ['cs'],
      ccys: ['MMK', 'THB'],
      showRev: false,
      hideSalary: true,
      canEditFX: false
    },
    bpo_user: {
      label: 'BPO User',
      tabs: ['bpo', 'hr'],
      ccys: ['MMK', 'THB'],
      showRev: true,
      hideSalary: false,
      canEditFX: false
    },
    kibo_user: {
      label: 'KIBO User',
      tabs: ['kibo', 'hr'],
      ccys: ['THB'],
      showRev: true,
      hideSalary: false,
      canEditFX: false
    },
    mm_sup_user: {
      label: 'MM Supporting User',
      tabs: ['mm_sup'],
      ccys: ['MMK'],
      showRev: false,
      hideSalary: false,
      canEditFX: false
    },
    th_sup_user: {
      label: 'TH Supporting User',
      tabs: ['th_sup'],
      ccys: ['THB'],
      showRev: false,
      hideSalary: false,
      canEditFX: false
    },
    hold_cj_user: {
      label: 'Holding & CJ User',
      tabs: ['hold_cj'],
      ccys: ['MMK', 'THB'],
      showRev: false,
      hideSalary: false,
      canEditFX: false
    }
  },

  COA_SECTIONS: [
    {
      id: 'E-1',
      title: 'Direct Cost / COGS',
      subtotalLabel: 'Total Direct Costs',
      groups: [
        {
          code: 'E-1',
          title: 'Direct Cost (COGS)',
          subtotal: '',
          match: (code) => /^E-1(\.|$)/i.test(code)
        }
      ]
    },
    {
      id: 'E-2.1',
      parent: 'E-2',
      title: 'HR Costs',
      subtotalLabel: 'Total HR Costs',
      groups: [
        {
          code: 'E-2.1.1',
          title: 'Salary - basic',
          subtotal: 'Salary - basic Total',
          match: (code) => /^E-2\.1\.[12](\.|$)/i.test(code)
        },
        {
          code: 'E-2.1.9',
          title: 'Expert Support / Other HR',
          subtotal: '',
          match: (code) => /^E-2\.1(\.|$)/i.test(code) && !/^E-2\.1\.[12](\.|$)/i.test(code)
        }
      ]
    },
    {
      id: 'E-2.2',
      parent: 'E-2',
      title: 'Marketing & Sales',
      subtotalLabel: 'Total Marketing Expense',
      groups: [
        {
          code: 'E-2.2',
          title: 'Marketing & Promotion',
          subtotal: '',
          match: (code) => /^E-2\.2(\.|$)/i.test(code)
        }
      ]
    },
    {
      id: 'E-2.3',
      parent: 'E-2',
      title: 'Operation Expense',
      subtotalLabel: 'Total Operation Expense',
      groups: [
        {
          code: 'E-2.3',
          title: 'General / Operating Expenses',
          subtotal: '',
          match: (code) => /^E-2\.3(\.|$)/i.test(code)
        },
        {
          code: 'E-2.4',
          title: 'Unexpected Cost',
          subtotal: '',
          match: (code) => /^E-2\.4(\.|$)/i.test(code)
        },
        {
          code: 'E-2.5',
          title: 'Operating Expense (Supporting)',
          subtotal: '',
          match: (code) => /^E-2\.5(\.|$)/i.test(code)
        }
      ]
    }
  ]
};
