/* =====================================================================
 * 2. SEED DATA MODULE (js/seedData.js)
 * Default FY2027 Budget Items & 64 Exact HR Rows
 * ===================================================================== */
const SeedDataModule = {
  getDefaultData() {
    const z12 = () => Array(12).fill(0);
    const fill12 = (v) => Array(12).fill(v);
    const fill6 = (v) => [v, v, v, v, v, v, 0, 0, 0, 0, 0, 0];

    return {
      meta: { lastUpdatedBy: 'System Seed', lastUpdatedAt: new Date().toISOString() },
      users: { ...ConfigModule.USERS },
      settings: {
        estimateFx: 160,
        actualFx: fill12(160),
        openingCashMMK: 0,
        openingCashTHB: 0
      },
      budgetItems: [
        // Charmya Study (CS) - MMK
        { id: 'cs_r15', sheet: 'mya', bu_id: 'CS', code: 'R-1.5', category: 'Revenue', desc: 'Initial Payment', ccy: 'MMK', targets: [32000000,50000000,50000000,54000000,34000000,34000000,33000000,30000000,30000000,33000000,33000000,34000000], actuals: z12() },
        { id: 'cs_r16', sheet: 'mya', bu_id: 'CS', code: 'R-1.6', category: 'Revenue', desc: '2nd Payment', ccy: 'MMK', targets: [0,91200000,60800000,0,273600000,182400000,0,27000000,18000000,270000000,180000000,0], actuals: z12() },
        { id: 'cs_r17', sheet: 'mya', bu_id: 'CS', code: 'R-1.7', category: 'Revenue', desc: 'Final Payment', ccy: 'MMK', targets: [0,17100000,11400000,0,30600000,20400000,0,91200000,60800000,0,9000000,6000000], actuals: z12() },
        { id: 'cs_e11', sheet: 'mya', bu_id: 'CS', code: 'E-1.1', category: 'Direct Cost (COGS)', desc: 'Lawyer fee', ccy: 'MMK', targets: [2880000,4500000,4500000,4860000,3060000,3060000,2970000,2700000,2700000,2970000,2970000,3060000], actuals: z12() },
        { id: 'cs_e19a', sheet: 'mya', bu_id: 'CS', code: 'E-1.9', category: 'Direct Cost (COGS)', desc: 'Sales incentive', ccy: 'MMK', targets: [1600000,2500000,2500000,2700000,1700000,1700000,1650000,1500000,1500000,1650000,1650000,1700000], actuals: z12() },
        { id: 'cs_e19b', sheet: 'mya', bu_id: 'CS', code: 'E-1.9', category: 'Direct Cost (COGS)', desc: 'Interview bonus', ccy: 'MMK', targets: [0,2448000,0,0,7296000,0,0,720000,0,7200000,0,0], actuals: z12() },
        { id: 'cs_e19c', sheet: 'mya', bu_id: 'CS', code: 'E-1.9', category: 'Direct Cost (COGS)', desc: 'COE bonus', ccy: 'MMK', targets: [0,1392000,0,0,2448000,0,0,7296000,0,0,720000,0], actuals: z12() },
        { id: 'cs_e12', sheet: 'mya', bu_id: 'CS', code: 'E-1.2', category: 'Direct Cost (COGS)', desc: 'Referral fee', ccy: 'MMK', targets: [0,2600000,0,0,7600000,0,0,800000,0,7500000,0,0], actuals: z12() },
        { id: 'cs_e13', sheet: 'mya', bu_id: 'CS', code: 'E-1.3', category: 'Direct Cost (COGS)', desc: 'Delivery cost', ccy: 'MMK', targets: [0,0,15300000,0,0,45600000,0,0,4500000,0,45000000,0], actuals: z12() },
        { id: 'cs_hr1', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.1', category: 'HR Costs', desc: 'Basic salary – Myanmar', ccy: 'MMK', targets: [2250000,2450000,2450000,2450000,2450000,2450000,2450000,2450000,2450000,2450000,2450000,2450000], actuals: z12() },
        { id: 'cs_hr2', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.1', category: 'HR Costs', desc: 'Basic salary – Thailand', ccy: 'MMK', targets: fill12(5600000), actuals: z12() },
        { id: 'cs_hr3', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.2', category: 'HR Costs', desc: 'Director Payment (MMK)', ccy: 'MMK', targets: fill12(1500000), actuals: z12() },
        { id: 'cs_hr4', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.11', category: 'HR Costs', desc: 'HR Reserve (Recruitment/Increase)', ccy: 'MMK', targets: [0,0,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500], actuals: z12() },
        { id: 'cs_hr_ahbu', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.1', category: 'HR Costs', desc: 'Ma Ah Bu (KIBO Yangon)', ccy: 'MMK', targets: fill12(1000000), actuals: z12() },
        { id: 'cs_visa', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.10', category: 'HR Costs', desc: 'Visa Allowance – Thailand (MMK eq.)', ccy: 'MMK', targets: [1600000,0,0,0,0,0,0,0,1600000,1600000,0,0], actuals: z12() },
        { id: 'cs_mkt', sheet: 'mya', bu_id: 'CS', code: 'E-2.2.4', category: 'Operating Expense', desc: 'Monthly marketing allocation', ccy: 'MMK', targets: fill12(3000000), actuals: z12() },
        // CS Share (50%) — Myanmar Supporting HR (excl. Ma Ah Bu)
        { id: 'cs_sup_hr', sheet: 'mya', bu_id: 'CS', code: 'E-2.1', category: 'Shared Supporting (50:50)', desc: 'Myanmar Supporting HR (50%)', ccy: 'MMK', targets: [1325000,1325000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000], actuals: z12() },
        // CS Share (50%) — Myanmar Supporting Regular Operating Expenses (Itemized)
        { id: 'cs_sup_opex_01', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.1', category: 'Shared Supporting (50:50)', desc: 'Transportation (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'cs_sup_opex_02', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.2', category: 'Shared Supporting (50:50)', desc: 'Fuel (50%)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'cs_sup_opex_03', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.3', category: 'Shared Supporting (50:50)', desc: 'Office internet (50%)', ccy: 'MMK', targets: fill12(180500), actuals: z12() },
        { id: 'cs_sup_opex_04', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.4', category: 'Shared Supporting (50:50)', desc: 'Office phone bill (50%)', ccy: 'MMK', targets: fill12(5000), actuals: z12() },
        { id: 'cs_sup_opex_05', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.5', category: 'Shared Supporting (50:50)', desc: 'Office stationery (50%)', ccy: 'MMK', targets: fill12(50000), actuals: z12() },
        { id: 'cs_sup_opex_06', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.6', category: 'Shared Supporting (50:50)', desc: 'Computer accessories (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'cs_sup_opex_07', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.7', category: 'Shared Supporting (50:50)', desc: 'Repair & maintenance – 203 (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'cs_sup_opex_08', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.8', category: 'Shared Supporting (50:50)', desc: 'Computer repair (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'cs_sup_opex_09', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.9', category: 'Shared Supporting (50:50)', desc: 'Printer repair (50%)', ccy: 'MMK', targets: fill12(75000), actuals: z12() },
        { id: 'cs_sup_opex_10', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.10', category: 'Shared Supporting (50:50)', desc: 'Electricity bill (50%)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'cs_sup_opex_11', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.11', category: 'Shared Supporting (50:50)', desc: 'Water bill – Room 203,803,504 (6M, 50%)', ccy: 'MMK', targets: [100000,0,0,0,0,0,100000,0,0,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_12', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.12', category: 'Shared Supporting (50:50)', desc: 'Housing fee – Room 203 & 803 (6M, 50%)', ccy: 'MMK', targets: [300000,0,0,0,0,0,300000,0,0,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_13', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.13', category: 'Shared Supporting (50:50)', desc: 'Car maintenance (50%)', ccy: 'MMK', targets: fill12(250000), actuals: z12() },
        { id: 'cs_sup_opex_14', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.14', category: 'Shared Supporting (50:50)', desc: 'Staff food & drink (50%)', ccy: 'MMK', targets: fill12(25000), actuals: z12() },
        { id: 'cs_sup_opex_15', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.15', category: 'Shared Supporting (50:50)', desc: 'Medical (50%)', ccy: 'MMK', targets: fill12(20000), actuals: z12() },
        { id: 'cs_sup_opex_16', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.16', category: 'Shared Supporting (50:50)', desc: 'Drinking water (50%)', ccy: 'MMK', targets: fill12(20000), actuals: z12() },
        { id: 'cs_sup_opex_17', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.17', category: 'Shared Supporting (50:50)', desc: 'Birthday (50%)', ccy: 'MMK', targets: fill12(30000), actuals: z12() },
        { id: 'cs_sup_opex_18', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.18', category: 'Shared Supporting (50:50)', desc: 'Office supply (50%)', ccy: 'MMK', targets: fill12(50000), actuals: z12() },
        // CS Share (50%) — Myanmar Supporting Scheduled & Annual Expenses
        { id: 'cs_sup_opex_19', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.19', category: 'Shared Supporting (50:50)', desc: 'Office rental – 12M advance (50%)', ccy: 'MMK', targets: [9000000,0,0,0,0,0,0,0,0,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_20', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.20', category: 'Shared Supporting (50:50)', desc: 'Outlook email (50%)', ccy: 'MMK', targets: [0,4000000,0,0,0,0,0,0,0,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_21', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.21', category: 'Shared Supporting (50:50)', desc: 'Firewall (50%)', ccy: 'MMK', targets: [0,0,0,0,0,3000000,0,0,0,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_22', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.22', category: 'Shared Supporting (50:50)', desc: 'Car insurance (50%)', ccy: 'MMK', targets: [750000,0,0,0,0,0,0,0,0,0,0,750000], actuals: z12() },
        { id: 'cs_sup_opex_23', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.23', category: 'Shared Supporting (50:50)', desc: 'Vehicle licence renewal (50%)', ccy: 'MMK', targets: [0,0,0,0,0,0,0,200000,200000,0,0,0], actuals: z12() },
        { id: 'cs_sup_opex_24', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.24', category: 'Shared Supporting (50:50)', desc: 'Domain extension (50%)', ccy: 'MMK', targets: [200000,0,0,0,0,200000,0,0,0,0,200000,0], actuals: z12() },
        // CS Share (50%) — Thai Supporting HR + Operating Expenses (Itemized, MMK eq.)
        { id: 'cs_sup_th_hr', sheet: 'mya', bu_id: 'CS', code: 'E-2.1', category: 'Shared Supporting (50:50)', desc: 'Thai Supporting HR (50%, MMK eq.)', ccy: 'MMK', targets: fill12(2572000), actuals: z12() },
        { id: 'cs_sup_th_opex_01', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.25', category: 'Shared Supporting (50:50)', desc: 'Business travel – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(560000), actuals: z12() },
        { id: 'cs_sup_th_opex_02', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.26', category: 'Shared Supporting (50:50)', desc: 'Transportation – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(40000), actuals: z12() },
        { id: 'cs_sup_th_opex_03', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.27', category: 'Shared Supporting (50:50)', desc: 'Computer accessories – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'cs_sup_th_opex_04', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.28', category: 'Shared Supporting (50:50)', desc: 'Computer repair & maint. – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'cs_sup_th_opex_05', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.29', category: 'Shared Supporting (50:50)', desc: 'Motor vehicle maintenance – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'cs_sup_th_opex_06', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.30', category: 'Shared Supporting (50:50)', desc: 'Fuel – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'cs_sup_unexp_mmk', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.31', category: 'Shared Supporting (50:50)', desc: 'Unexpected Cost – Myanmar (50%)', ccy: 'MMK', targets: fill12(500000), actuals: z12() },
        { id: 'cs_sup_unexp_thb', sheet: 'mya', bu_id: 'CS', code: 'E-2.5.32', category: 'Shared Supporting (50:50)', desc: 'Unexpected Cost – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(800000), actuals: z12() },
        { id: 'cs_sup_visa', sheet: 'mya', bu_id: 'CS', code: 'E-2.1.10', category: 'Shared Supporting (50:50)', desc: 'Thai Supporting Visa Allowance (50%, MMK eq.)', ccy: 'MMK', targets: [0,0,0,800000,0,0,0,0,0,0,0,0], actuals: z12() },

        // BPO - MMK
        { id: 'bpo_r1', sheet: 'mya', bu_id: 'BPO', code: 'R-2.1', category: 'Revenue', desc: 'BPO Service Revenue', ccy: 'MMK', targets: fill12(62750000), actuals: z12() },
        { id: 'bpo_hr1', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.1', category: 'HR Costs', desc: 'Basic salary – Myanmar', ccy: 'MMK', targets: fill12(2250000), actuals: z12() },
        { id: 'bpo_hr2', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.1', category: 'HR Costs', desc: 'Basic salary – Thailand (MMK eq.)', ccy: 'MMK', targets: fill12(10560000), actuals: z12() },
        { id: 'bpo_hr3', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.3', category: 'HR Costs', desc: 'Accommodation (MMK eq.)', ccy: 'MMK', targets: fill12(2048000), actuals: z12() },
        { id: 'bpo_hr4', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.11', category: 'HR Costs', desc: 'HR Reserve (25% revised base)', ccy: 'MMK', targets: [0,0,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500], actuals: z12() },
        { id: 'bpo_visa', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.10', category: 'HR Costs', desc: 'Visa Allowance – Thailand (MMK eq.)', ccy: 'MMK', targets: [0,0,0,0,0,0,0,0,3200000,0,0,0], actuals: z12() },
        { id: 'bpo_op', sheet: 'mya', bu_id: 'BPO', code: 'E-2.3', category: 'Operating Expense', desc: 'BPO Operating Expenses', ccy: 'MMK', targets: fill12(3021000), actuals: z12() },
        // BPO Share (50%) — Myanmar Supporting HR (excl. Ma Ah Bu)
        { id: 'bpo_sup_hr', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1', category: 'Shared Supporting (50:50)', desc: 'Myanmar Supporting HR (50%)', ccy: 'MMK', targets: [1325000,1325000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000,1625000], actuals: z12() },
        // BPO Share (50%) — Myanmar Supporting Regular Operating Expenses (Itemized)
        { id: 'bpo_sup_opex_01', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.1', category: 'Shared Supporting (50:50)', desc: 'Transportation (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'bpo_sup_opex_02', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.2', category: 'Shared Supporting (50:50)', desc: 'Fuel (50%)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'bpo_sup_opex_03', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.3', category: 'Shared Supporting (50:50)', desc: 'Office internet (50%)', ccy: 'MMK', targets: fill12(180500), actuals: z12() },
        { id: 'bpo_sup_opex_04', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.4', category: 'Shared Supporting (50:50)', desc: 'Office phone bill (50%)', ccy: 'MMK', targets: fill12(5000), actuals: z12() },
        { id: 'bpo_sup_opex_05', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.5', category: 'Shared Supporting (50:50)', desc: 'Office stationery (50%)', ccy: 'MMK', targets: fill12(50000), actuals: z12() },
        { id: 'bpo_sup_opex_06', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.6', category: 'Shared Supporting (50:50)', desc: 'Computer accessories (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'bpo_sup_opex_07', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.7', category: 'Shared Supporting (50:50)', desc: 'Repair & maintenance – 203 (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'bpo_sup_opex_08', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.8', category: 'Shared Supporting (50:50)', desc: 'Computer repair (50%)', ccy: 'MMK', targets: fill12(100000), actuals: z12() },
        { id: 'bpo_sup_opex_09', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.9', category: 'Shared Supporting (50:50)', desc: 'Printer repair (50%)', ccy: 'MMK', targets: fill12(75000), actuals: z12() },
        { id: 'bpo_sup_opex_10', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.10', category: 'Shared Supporting (50:50)', desc: 'Electricity bill (50%)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'bpo_sup_opex_11', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.11', category: 'Shared Supporting (50:50)', desc: 'Water bill – Room 203,803,504 (6M, 50%)', ccy: 'MMK', targets: [100000,0,0,0,0,0,100000,0,0,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_12', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.12', category: 'Shared Supporting (50:50)', desc: 'Housing fee – Room 203 & 803 (6M, 50%)', ccy: 'MMK', targets: [300000,0,0,0,0,0,300000,0,0,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_13', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.13', category: 'Shared Supporting (50:50)', desc: 'Car maintenance (50%)', ccy: 'MMK', targets: fill12(250000), actuals: z12() },
        { id: 'bpo_sup_opex_14', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.14', category: 'Shared Supporting (50:50)', desc: 'Staff food & drink (50%)', ccy: 'MMK', targets: fill12(25000), actuals: z12() },
        { id: 'bpo_sup_opex_15', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.15', category: 'Shared Supporting (50:50)', desc: 'Medical (50%)', ccy: 'MMK', targets: fill12(20000), actuals: z12() },
        { id: 'bpo_sup_opex_16', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.16', category: 'Shared Supporting (50:50)', desc: 'Drinking water (50%)', ccy: 'MMK', targets: fill12(20000), actuals: z12() },
        { id: 'bpo_sup_opex_17', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.17', category: 'Shared Supporting (50:50)', desc: 'Birthday (50%)', ccy: 'MMK', targets: fill12(30000), actuals: z12() },
        { id: 'bpo_sup_opex_18', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.18', category: 'Shared Supporting (50:50)', desc: 'Office supply (50%)', ccy: 'MMK', targets: fill12(50000), actuals: z12() },
        // BPO Share (50%) — Myanmar Supporting Scheduled & Annual Expenses
        { id: 'bpo_sup_opex_19', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.19', category: 'Shared Supporting (50:50)', desc: 'Office rental – 12M advance (50%)', ccy: 'MMK', targets: [9000000,0,0,0,0,0,0,0,0,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_20', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.20', category: 'Shared Supporting (50:50)', desc: 'Outlook email (50%)', ccy: 'MMK', targets: [0,4000000,0,0,0,0,0,0,0,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_21', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.21', category: 'Shared Supporting (50:50)', desc: 'Firewall (50%)', ccy: 'MMK', targets: [0,0,0,0,0,3000000,0,0,0,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_22', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.22', category: 'Shared Supporting (50:50)', desc: 'Car insurance (50%)', ccy: 'MMK', targets: [750000,0,0,0,0,0,0,0,0,0,0,750000], actuals: z12() },
        { id: 'bpo_sup_opex_23', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.23', category: 'Shared Supporting (50:50)', desc: 'Vehicle licence renewal (50%)', ccy: 'MMK', targets: [0,0,0,0,0,0,0,200000,200000,0,0,0], actuals: z12() },
        { id: 'bpo_sup_opex_24', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.24', category: 'Shared Supporting (50:50)', desc: 'Domain extension (50%)', ccy: 'MMK', targets: [200000,0,0,0,0,200000,0,0,0,0,200000,0], actuals: z12() },
        // BPO Share (50%) — Thai Supporting HR + Operating Expenses (Itemized, MMK eq.)
        { id: 'bpo_sup_th_hr', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1', category: 'Shared Supporting (50:50)', desc: 'Thai Supporting HR (50%, MMK eq.)', ccy: 'MMK', targets: fill12(2572000), actuals: z12() },
        { id: 'bpo_sup_th_opex_01', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.25', category: 'Shared Supporting (50:50)', desc: 'Business travel – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(560000), actuals: z12() },
        { id: 'bpo_sup_th_opex_02', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.26', category: 'Shared Supporting (50:50)', desc: 'Transportation – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(40000), actuals: z12() },
        { id: 'bpo_sup_th_opex_03', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.27', category: 'Shared Supporting (50:50)', desc: 'Computer accessories – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'bpo_sup_th_opex_04', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.28', category: 'Shared Supporting (50:50)', desc: 'Computer repair & maint. – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'bpo_sup_th_opex_05', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.29', category: 'Shared Supporting (50:50)', desc: 'Motor vehicle maintenance – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(200000), actuals: z12() },
        { id: 'bpo_sup_th_opex_06', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.30', category: 'Shared Supporting (50:50)', desc: 'Fuel – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(120000), actuals: z12() },
        { id: 'bpo_sup_unexp_mmk', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.31', category: 'Shared Supporting (50:50)', desc: 'Unexpected Cost – Myanmar (50%)', ccy: 'MMK', targets: fill12(500000), actuals: z12() },
        { id: 'bpo_sup_unexp_thb', sheet: 'mya', bu_id: 'BPO', code: 'E-2.5.32', category: 'Shared Supporting (50:50)', desc: 'Unexpected Cost – Thailand (50%, MMK eq.)', ccy: 'MMK', targets: fill12(800000), actuals: z12() },
        { id: 'bpo_sup_visa', sheet: 'mya', bu_id: 'BPO', code: 'E-2.1.10', category: 'Shared Supporting (50:50)', desc: 'Thai Supporting Visa Allowance (50%, MMK eq.)', ccy: 'MMK', targets: [0,0,0,800000,0,0,0,0,0,0,0,0], actuals: z12() },

        // KIBO - THB (Jan–Jun only)
        { id: 'kibo_r52', sheet: 'thai', bu_id: 'KIBO', code: 'R-5.2', category: 'Revenue', desc: 'Japan VISA Service revenue', ccy: 'THB', targets: [20000,20000,20000,20000,20000,30000,0,0,0,0,0,0], actuals: z12() },
        { id: 'kibo_e18', sheet: 'thai', bu_id: 'KIBO', code: 'E-1.8', category: 'Direct Cost (COGS)', desc: 'Direct costs (COGS)', ccy: 'THB', targets: [4000,4000,4000,4000,4000,6000,0,0,0,0,0,0], actuals: z12() },
        { id: 'kibo_hr1', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.1.1', category: 'HR Costs', desc: 'Weeradech Saenta – basic salary', ccy: 'THB', targets: fill6(30000), actuals: z12() },
        { id: 'kibo_hr2', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.1.1', category: 'HR Costs', desc: 'Suttida Homdee – basic salary', ccy: 'THB', targets: fill6(20000), actuals: z12() },
        { id: 'kibo_hr3', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.1.4', category: 'HR Costs', desc: 'Weeradech & Suttida – SSF', ccy: 'THB', targets: fill6(1307), actuals: z12() },
        { id: 'kibo_hr4', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.1.7', category: 'HR Costs', desc: 'Freelance Teacher', ccy: 'THB', targets: fill6(4000), actuals: z12() },
        { id: 'kibo_op1', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.3.12', category: 'Operating Expense', desc: 'KIBO building rental', ccy: 'THB', targets: fill6(12000), actuals: z12() },
        { id: 'kibo_op2', sheet: 'thai', bu_id: 'KIBO', code: 'E-2.3.11', category: 'Operating Expense', desc: 'Electricity', ccy: 'THB', targets: fill6(1500), actuals: z12() },

        // CF-Only: Holding (HOLD) & Chanmya Job (CJ)
        { id: 'hold_th', sheet: 'thai', bu_id: 'HOLD', code: 'CF-HOLD', category: 'Holding', desc: 'Holding Thailand payments (Salary + Accom.)', ccy: 'THB', targets: [69800,17800,17800,17800,17800,17800,17800,17800,17800,17800,17800,17800], actuals: z12() },
        { id: 'hold_visa', sheet: 'thai', bu_id: 'HOLD', code: 'E-2.1.10', category: 'Holding', desc: 'Holding Visa Allowance (Khaing Mon Oo)', ccy: 'THB', targets: [0,0,0,0,0,0,0,0,10000,0,0,0], actuals: z12() },
        { id: 'hold_mm', sheet: 'mya', bu_id: 'HOLD', code: 'CF-HOLD', category: 'Holding', desc: 'Holding Myanmar salary (Nang Ei Su Su Phyoe + Myat Hay Mar Kyaw)', ccy: 'MMK', targets: [910000,6910000,6910000,6910000,6910000,6910000,6910000,6910000,6910000,6910000,6910000,6910000], actuals: z12() },
        { id: 'cj_th', sheet: 'thai', bu_id: 'CJ', code: 'CF-CJ', category: 'Holding', desc: 'Chanmya Job HR payments', ccy: 'THB', targets: fill12(28300), actuals: z12() },
        { id: 'cj_visa', sheet: 'thai', bu_id: 'CJ', code: 'E-2.1.10', category: 'Holding', desc: 'Chanmya Job Visa Allowance (Aye Chan Nwe)', ccy: 'THB', targets: [0,0,0,0,0,0,0,0,0,10000,0,0], actuals: z12() }
      ],
      hrRows: [
        // BPO (19 rows)
        { id:'hr1', bu_id:'BPO', name:'Aung Soe Ya', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(50000) },
        { id:'hr2', bu_id:'BPO', name:'Aung Soe Ya', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(9000) },
        { id:'hr3', bu_id:'BPO', name:'Cho Thet Swe', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[6000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr4', bu_id:'BPO', name:'Cho Thet Swe', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:[2000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr5', bu_id:'BPO', name:'Htet Aung Wunna', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[6000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr6', bu_id:'BPO', name:'Htet Aung Wunna', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:[2000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr7', bu_id:'BPO', name:'Min Khant Thura', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[6000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr8', bu_id:'BPO', name:'Min Khant Thura', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:[2000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr9', bu_id:'BPO', name:'Nandar Lin', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[6000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr10', bu_id:'BPO', name:'Nandar Lin', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:[1700,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr11', bu_id:'BPO', name:'New Member 1', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(500000) },
        { id:'hr12', bu_id:'BPO', name:'New Member 2', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(500000) },
        { id:'hr13', bu_id:'BPO', name:'Nyein Chan Aung', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(6000) },
        { id:'hr14', bu_id:'BPO', name:'Nyein Chan Aung', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(2000) },
        { id:'hr15', bu_id:'BPO', name:'Phoo Pyae Pyae Thein', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(650000) },
        { id:'hr16', bu_id:'BPO', name:'Thet Lwin Win', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[6000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000] },
        { id:'hr17', bu_id:'BPO', name:'Thet Lwin Win', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1800) },
        { id:'hr18', bu_id:'BPO', name:'Yoon Pyae Thaw', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(600000) },
        { id:'hr19', bu_id:'BPO', name:'Unallocated', code:'E-2.1.11', comp:'HR Reserve', ccy:'MMK', monthly:[0,0,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500,3714500] },
        // CS (12 rows)
        { id:'hr20', bu_id:'CS', name:'Khin Pa Pa Kyaw', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(450000) },
        { id:'hr21', bu_id:'CS', name:'Shoon La Pyae', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(10000) },
        { id:'hr22', bu_id:'CS', name:'Shoon La Pyae', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1800) },
        { id:'hr23', bu_id:'CS', name:'Shwe Eain Si', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(15000) },
        { id:'hr24', bu_id:'CS', name:'Shwe Eain Si', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1800) },
        { id:'hr25', bu_id:'CS', name:'Thazin Khaing', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(450000) },
        { id:'hr26', bu_id:'CS', name:'Yoon Yadanar Kyaw', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:[800000,1000000,1000000,1000000,1000000,1000000,1000000,1000000,1000000,1000000,1000000,1000000] },
        { id:'hr27', bu_id:'CS', name:'Yu Ya Nway', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(10000) },
        { id:'hr28', bu_id:'CS', name:'Yu Ya Nway', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(2000) },
        { id:'hr29', bu_id:'CS', name:'Zaw Lin Naing', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(550000) },
        { id:'hr30', bu_id:'CS', name:'Ma Khin May Hsu', code:'E-2.1.2', comp:'Director Payment', ccy:'MMK', monthly:fill12(1500000) },
        { id:'hr31', bu_id:'CS', name:'Unallocated', code:'E-2.1.11', comp:'HR Reserve', ccy:'MMK', monthly:[0,0,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500,2236500] },
        // KIBO (7 rows)
        { id:'hr32', bu_id:'KIBO', name:'Suttida Homdee', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill6(20000) },
        { id:'hr33', bu_id:'KIBO', name:'Suttida Homdee', code:'E-2.1.4', comp:'SSB / SSF', ccy:'THB', monthly:fill6(875) },
        { id:'hr34', bu_id:'KIBO', name:'WEERADECH SAENTA', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill6(30000) },
        { id:'hr35', bu_id:'KIBO', name:'WEERADECH SAENTA', code:'E-2.1.4', comp:'SSB / SSF', ccy:'THB', monthly:fill6(432) },
        { id:'hr36', bu_id:'KIBO', name:'Freelance Teacher', code:'E-2.1.7', comp:'Freelance teacher', ccy:'THB', monthly:fill6(4000) },
        { id:'hr37', bu_id:'KIBO', name:'WEERADECH SAENTA', code:'E-2.1.8', comp:'Separation payment', ccy:'THB', monthly:[0,0,0,0,0,90000,0,0,0,0,0,0] },
        { id:'hr38', bu_id:'KIBO', name:'Suttida Homdee', code:'E-2.1.8', comp:'Separation payment', ccy:'THB', monthly:[0,0,0,0,0,60000,0,0,0,0,0,0] },
        // SUP (9 rows)
        { id:'hr39', bu_id:'SUP', name:'Aye Mya Htwe', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(450000) },
        { id:'hr40', bu_id:'SUP', name:'Hlwar Kyi Aye', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(12500) },
        { id:'hr41', bu_id:'SUP', name:'Hlwar Kyi Aye', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1850) },
        { id:'hr42', bu_id:'SUP', name:'Pyae Kyaw Zaw Hein', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(16000) },
        { id:'hr43', bu_id:'SUP', name:'Pyae Kyaw Zaw Hein', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1800) },
        { id:'hr44', bu_id:'SUP', name:'Zaw Lin Aung', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(1700000) },
        { id:'hr45', bu_id:'CS', name:'Ma Ah Bu (KIBO Yangon)', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(1000000) },
        { id:'hr46', bu_id:'SUP', name:'Unallocated', code:'E-2.1.9', comp:'Recruitment', ccy:'MMK', monthly:fill12(500000) },
        { id:'hr47', bu_id:'SUP', name:'Unallocated', code:'E-2.1.3', comp:'Employee accommodation', ccy:'MMK', monthly:[0,0,600000,600000,600000,600000,600000,600000,600000,600000,600000,600000] },
        // CJ (4 rows)
        { id:'hr48', bu_id:'CJ', name:'Aye Chan Nwe', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(13500) },
        { id:'hr49', bu_id:'CJ', name:'Aye Chan Nwe', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(2000) },
        { id:'hr50', bu_id:'CJ', name:'Phyo Darli', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(11000) },
        // HOLD (6 rows)
        { id:'hr52', bu_id:'HOLD', name:'Khaing Mon Oo', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:fill12(16000) },
        { id:'hr53', bu_id:'HOLD', name:'Khaing Mon Oo', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:fill12(1800) },
        { id:'hr54', bu_id:'HOLD', name:'Myat Hay Mar Kyaw', code:'E-2.1.1', comp:'Basic salary', ccy:'THB', monthly:[43000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr55', bu_id:'HOLD', name:'Myat Hay Mar Kyaw', code:'E-2.1.3', comp:'Accommodation', ccy:'THB', monthly:[9000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr56', bu_id:'HOLD', name:'Nang Ei Su Su Phyoe', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:fill12(910000) },
        { id:'hr65', bu_id:'HOLD', name:'Myat Hay Mar Kyaw', code:'E-2.1.1', comp:'Basic salary', ccy:'MMK', monthly:[0,6000000,6000000,6000000,6000000,6000000,6000000,6000000,6000000,6000000,6000000,6000000] },
        // Visa Allowance (E-2.1.10) — 8 rows (80,000 THB Total)
        { id:'hr57', bu_id:'CS', name:'Shwe Eain Si', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[10000,0,0,0,0,0,0,0,0,0,0,0] },
        { id:'hr58', bu_id:'SUP', name:'Pyae Kyaw Zaw Hein', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,10000,0,0,0,0,0,0,0,0] },
        { id:'hr59', bu_id:'CS', name:'Shoon La Pyae', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,0,10000,0,0] },
        { id:'hr60', bu_id:'CJ', name:'Aye Chan Nwe', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,0,10000,0,0] },
        { id:'hr61', bu_id:'CS', name:'Yu Ya Nway', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,10000,0,0,0] },
        { id:'hr62', bu_id:'HOLD', name:'Khaing Mon Oo', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,10000,0,0,0] },
        { id:'hr63', bu_id:'BPO', name:'Nyein Chan Aung', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,10000,0,0,0] },
        { id:'hr64', bu_id:'BPO', name:'Thet Lwin Win', code:'E-2.1.10', comp:'Visa Allowance', ccy:'THB', monthly:[0,0,0,0,0,0,0,0,10000,0,0,0] }
      ]
    };
  }
};
