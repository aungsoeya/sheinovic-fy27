/* =====================================================================
 * 1. CONFIG MODULE (js/config.js)
 * Users, Tabs, Months & Firebase Configuration
 * ===================================================================== */
const ConfigModule = {
  STORAGE_KEY: 'snv_fy27_v6',
  USER_KEY: 'snv_fy27_user',
  USERS: {
    admin: 'snv2027',
    may: 'snv2027',
    aung: 'snv2027'
  },
  MONTHS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  DASH_GROUPS: [
    {
      id: 'cash',
      label: '$ Cash Budget',
      tabs: [
        { id: 'dash-ccy-mmk', label: 'FY.27.SNV.Mya', primary: true },
        { id: 'dash-ccy-thb', label: 'FY.27.SNV.Thai', primary: true },
        { id: 'dash-cf', label: 'CF.27.Mya&Thai', primary: true },
        { id: 'dash-cf-detail', label: 'CF.27 (Detailed)', primary: true }
      ]
    },
    {
      id: 'bu',
      label: '🏢 BU Budgets',
      tabs: [
        { id: 'dash-mya', label: 'MM.BU.FY27', primary: true },
        { id: 'dash-thai', label: 'TH.BU.FY27', primary: true },
        { id: 'dash-bu-single', label: 'BU Single View' },
        { id: 'dash-compare', label: 'Business Line Comparison' },
        { id: 'dash-compare-detail', label: 'BL Comparison (Detailed)' }
      ]
    },
    {
      id: 'sup',
      label: '👥 Support & HR',
      tabs: [
        { id: 'dash-sup', label: 'Supporting Cost' },
        { id: 'dash-hr', label: 'HR Cost by Name' }
      ]
    }
  ],
  DASH_TABS: [
    { id: 'dash-mya', label: 'MM.BU.FY27', primary: true },
    { id: 'dash-thai', label: 'TH.BU.FY27', primary: true },
    { id: 'dash-ccy-mmk', label: 'FY.27.SNV.Mya', primary: true },
    { id: 'dash-ccy-thb', label: 'FY.27.SNV.Thai', primary: true },
    { id: 'dash-cf', label: 'CF.27.Mya&Thai', primary: true },
    { id: 'dash-cf-detail', label: 'CF.27 (Detailed)', primary: true },
    { id: 'dash-compare', label: 'Business Line Comparison' },
    { id: 'dash-compare-detail', label: 'BL Comparison (Detailed)' },
    { id: 'dash-bu-single', label: 'BU Single View' },
    { id: 'dash-sup', label: 'Supporting Cost' },
    { id: 'dash-hr', label: 'HR Cost by Name' }
  ],
  INPUT_TABS: [
    { id: 'input-actual', label: 'လချုပ် Actual ထည့်ရန်' },
    { id: 'input-hr', label: 'HR Roster ပြင်ဆင်ရန်' },
    { id: 'input-settings', label: 'Settings (FX & Opening Balance)' }
  ],
  DEFAULT_FIREBASE_CONFIG: {
    apiKey: "AIzaSyAl7eLUnBV0IVDValK_YgjCTM_cuXl9YhU",
    authDomain: "sheinovic-fy27.firebaseapp.com",
    projectId: "sheinovic-fy27",
    storageBucket: "sheinovic-fy27.firebasestorage.app",
    messagingSenderId: "1037247272047",
    appId: "1:1037247272047:web:85a6cbf78c09b6447fa99a"
  }
};
