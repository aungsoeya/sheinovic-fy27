/* =====================================================================
 * 4. CALCULATION & FORMAT MODULE (js/calc.js)
 * ===================================================================== */
const CalcModule = {
  fmt(n) {
    return Math.round(Number(n) || 0).toLocaleString('en-US');
  },
  fmtParen(n) {
    const v = Math.round(Number(n) || 0);
    if (v < 0) return '<span class="text-rose-600 font-semibold">(' + Math.abs(v).toLocaleString('en-US') + ')</span>';
    return v.toLocaleString('en-US');
  },
  getMonthsLabel(indices) {
    if (!indices || indices.length === 0) return 'None';
    if (indices.length === 12) return 'FY2027 Total (Jan–Dec)';
    return indices.map(i => ConfigModule.MONTHS[i]).join(', ') + ' 2027';
  },
  toggleMonth(arr, idx) {
    if (arr.includes(idx)) return arr.length > 1 ? arr.filter(x => x !== idx) : arr;
    return [...arr, idx].sort((a, b) => a - b);
  },
  itemSumMMK(item, indices, mode, settings) {
    const arr = mode === 'actual' ? item.actuals : item.targets;
    let sum = 0;
    indices.forEach(i => {
      const val = Number(arr[i]) || 0;
      if (item.ccy === 'THB') {
        const fx = mode === 'actual' ? (Number(settings.actualFx[i]) || settings.estimateFx) : settings.estimateFx;
        sum += val * fx;
      } else {
        sum += val;
      }
    });
    return sum;
  },
  buildPeriodBar(prefix, selectedArr) {
    const isAll = selectedArr.length === 12;
    return `
      <div class="flex flex-col gap-1.5">
        <p class="text-[11px] text-slate-500">
          💡 <span class="font-semibold text-slate-700">ရွေးချယ်ကြည့်ရှုနည်း:</span>
          တစ်နှစ်လုံးစာ ကြည့်လိုပါက <span class="font-semibold text-[#0f172a]">FY2027</span> ကိုနှိပ်ပါ။ လအလိုက် ကြည့်လိုပါက <span class="font-semibold text-[#1e3a8a]">Jan–Dec</span> ခလုတ်များကို တစ်လချင်း (သို့မဟုတ်) လများစွာ တွဲ၍ နှိပ်ရွေးနိုင်ပါသည်။
        </p>
        <div class="flex flex-wrap items-center gap-1.5">
          <button class="${prefix}-all px-2.5 py-1 rounded-lg text-xs border font-semibold transition ${isAll ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}">FY2027</button>
          <span class="text-slate-300 mx-1">|</span>
          ${ConfigModule.MONTHS.map((m, i) => `<button class="${prefix}-per px-2 py-1 rounded-lg text-xs border transition ${selectedArr.includes(i) ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}" data-p="${i}">${m}</button>`).join('')}
        </div>
      </div>`;
  }
};
