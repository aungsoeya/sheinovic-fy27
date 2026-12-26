/* =====================================================================
 * 5. VIEWS MODULE (js/views.js)
 * All Dashboard & Data Input UI Renderers
 * ===================================================================== */
const ViewsModule = {
  renderNotes(root) {
    root.innerHTML = `
      <div class="space-y-6">
        <!-- Header Banner -->
        <div class="bg-[#0f172a] text-white rounded-2xl p-6 shadow-sm border border-slate-700">
          <h2 class="text-xl font-bold flex items-center gap-2">📌 FY2027 Budget Notes &amp; Strategic Plans</h2>
          <p class="text-xs text-slate-300 mt-1">Word ဖိုင်များတွင် ဖော်ပြထားသည့်အတိုင်း BPO, KIBO, Charmya Study Revenue Plans၊ HR Cost ပြောင်းလဲမှုနှင့် FY2027 Budget Notes များကို အပြည့်အစုံ စုစည်းဖော်ပြထားပါသည်။</p>
        </div>

        <!-- 1. FY2027 Budget Notes (Full Content) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#c5a059] text-[#0f172a] px-5 py-3.5">
            <h3 class="font-bold text-sm">၁။ FY2027 Budget Notes</h3>
          </div>
          <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
            <div>
              <h4 class="font-bold text-[#0f172a] mb-1">၁။ Charmya Study (CS) — Marketing Cost</h4>
              <p>Marketing အတွက် January မှ December အထိ တစ်လ 3,000,000 MMK နှုန်းဖြင့် တစ်နှစ် 36,000,000 MMK လျာထားပါတယ်။ BU Budget မှာ E-2.2.4 — Monthly Marketing Allocation အဖြစ် သတ်မှတ်ထားပြီး Cash Flow Summary မှာ Operating Cost အောက် ထည့်တွက်ထားပါတယ်။</p>
            </div>

            <div class="pt-3 border-t border-slate-100 space-y-2">
              <h4 class="font-bold text-[#0f172a]">၂။ HR Reserve Fund</h4>
              <p>March မှ December အထိ လစာတိုးခြင်းနှင့် ဝန်ထမ်းအသစ်ခန့်အပ်ခြင်း အတွက် အခြေခံ HR Cost ပေါ် 25% လျာထားပါတယ်။ January နဲ့ February မှာ ဒီ 25% reserve ကို မထည့်ထားပါ။ Cash Flow မှာ လစာနဲ့ နေထိုင်စရိတ် အချိုးအရ MMK၊ THB ခွဲထားပါတယ်။</p>
              <div class="overflow-x-auto border rounded-xl max-w-md">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">BU</th><th class="px-3 py-2 text-right">တစ်လ MMK</th><th class="px-3 py-2 text-right">တစ်လ THB</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">Charmya Study</td><td class="px-3 py-1.5 text-right tabular-nums">612,500</td><td class="px-3 py-1.5 text-right tabular-nums">10,150</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">BPO</td><td class="px-3 py-1.5 text-right tabular-nums">562,500</td><td class="px-3 py-1.5 text-right tabular-nums">19,700</td></tr>
                    <tr class="border-t bg-slate-50 font-semibold"><td class="px-3 py-1.5">စုစုပေါင်း တစ်လ</td><td class="px-3 py-1.5 text-right tabular-nums">1,175,000</td><td class="px-3 py-1.5 text-right tabular-nums">29,850</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">March–December စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">11,750,000</td><td class="px-3 py-2 text-right tabular-nums">298,500</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100">
              <h4 class="font-bold text-[#0f172a] mb-1">၃။ KIBO — June 2027 အထိ</h4>
              <p>KIBO ရဲ့ ဝင်ငွေနဲ့ လည်ပတ်စရိတ်ကို January မှ June 2027 အထိ လျာထားပါတယ်။ Freelance Teacher အတွက် တစ်လ 4,000 THB ပါဝင်ပါတယ်။ June မှာ KIBO အလုပ်ရပ်စဲမှု နစ်နာကြေး (Staff Severance Pay) အဖြစ် Weeradech Saenta — 90,000 THB နဲ့ Suttida Homdee — 60,000 THB၊ စုစုပေါင်း 150,000 THB ထည့်ထားပါတယ်။ July မှစပြီး KIBO ဝင်ငွေနဲ့ လည်ပတ်စရိတ်ကို မထည့်တော့ပါဘူး။</p>
            </div>

            <div class="pt-3 border-t border-slate-100 space-y-2">
              <h4 class="font-bold text-[#0f172a]">၄။ Holding HR — လစာဖယ်ထားသည့် ဝန်ထမ်းများ</h4>
              <p>FY2027 Budget မှာ Holding လစာများကို January မှ December အထိ ဖယ်ထားပါတယ်။ အောက်ပါတို့ဖြစ်ပါတယ်။</p>
              <div class="overflow-x-auto border rounded-xl max-w-lg">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">အမည်</th><th class="px-3 py-2">လစာ</th><th class="px-3 py-2 text-right">ဆက်လက်လျာထားသည့် နေထိုင်စရိတ်</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">Khaing Mon Oo</td><td class="px-3 py-1.5">0 THB</td><td class="px-3 py-1.5 text-right tabular-nums">1,800 THB/လ</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Myat Hay Mar Kyaw</td><td class="px-3 py-1.5">0 THB</td><td class="px-3 py-1.5 text-right tabular-nums">9,000 THB/လ</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Nang Ei Su Su Phyoe</td><td class="px-3 py-1.5">0 MMK</td><td class="px-3 py-1.5 text-right">—</td></tr>
                    <tr class="border-t bg-slate-50 font-bold"><td class="px-3 py-2" colspan="2">စုစုပေါင်း နေထိုင်စရိတ်</td><td class="px-3 py-2 text-right tabular-nums">10,800 THB/လ</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100">
              <h4 class="font-bold text-[#0f172a] mb-1">၅။ Supporting Cost — BU အလိုက် 50% / 50%</h4>
              <p>Myanmar နဲ့ Thailand Supporting Cost ကို BPO 50%၊ Charmya Study 50% ခွဲဝေပြီး သက်ဆိုင်ရာ BU Budget ထဲ ထည့်ထားပါတယ်။ Cash Flow မှာ Supporting Cost ကို Region အလိုက် သီးခြား ဖော်ပြထားပါတယ်။</p>
            </div>
          </div>
        </div>

        <!-- 2. BPO FY2027 Revenue Plan (Full Content) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#1e3a8a] text-white px-5 py-3.5">
            <h3 class="font-bold text-sm">၂။ BPO FY2027 Revenue Plan</h3>
          </div>
          <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
            <p>BPO ရဲ့ FY2027 ဝင်ငွေရည်မှန်းချက်က တစ်လ ကျပ် 62.75 သန်း၊ တစ်နှစ် ကျပ် 753.00 သန်း ဖြစ်ပါတယ်။ လက်ရှိ Budget အရ Call Center &amp; CR Service က ဝင်ငွေရဲ့ 92.0% ရှိပြီး Legal Service က ကျန်တဲ့ 8.0% ကို ဖြည့်ပေးပါတယ်။</p>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၁။ ဝန်ဆောင်မှုအလိုက် ရည်မှန်းချက်နှင့် တွက်ချက်ပုံ (ယူနစ် — ကျပ်သန်း)</h4>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th class="px-3 py-2">Budget No.</th>
                      <th class="px-3 py-2">ဝန်ဆောင်မှု</th>
                      <th class="px-3 py-2 text-right">လစဉ် လျာထားငွေ</th>
                      <th class="px-3 py-2">တွက်ချက်ပုံ</th>
                      <th class="px-3 py-2 text-right">FY2027 ဝင်ငွေ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-2 font-mono">R-1.1</td><td class="px-3 py-2">Call Center &amp; CR Service</td><td class="px-3 py-2 text-right tabular-nums">57.75</td><td class="px-3 py-2">57.75 × 12 လ</td><td class="px-3 py-2 text-right tabular-nums font-semibold">693.00</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-mono">R-1.3</td><td class="px-3 py-2">Legal Service</td><td class="px-3 py-2 text-right tabular-nums">5.00</td><td class="px-3 py-2">5.00 × 12 လ</td><td class="px-3 py-2 text-right tabular-nums font-semibold">60.00</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2"></td><td class="px-3 py-2">စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">62.75</td><td class="px-3 py-2">62.75 × 12 လ</td><td class="px-3 py-2 text-right tabular-nums">753.00</td></tr>
                  </tbody>
                </table>
              </div>
              <p class="bg-slate-50 p-3 rounded-lg border text-slate-600">လက်ရှိ BPO Budget မှာ Digital Media ဝင်ငွေကို ဖယ်ထားပြီး M38 Production အတွက်လည်း BPO အောက်မှာ ဝင်ငွေ လျာထားချက် မရှိပါဘူး။</p>
            </div>

            <div>
              <h4 class="font-bold text-[#0f172a] mb-1">၂။ လစဉ် ဝင်ငွေခန့်မှန်းချက်</h4>
              <p>လက်ရှိ Budget မှာ January မှ December အထိ တစ်လစီ ကျပ် 62.75 သန်း တူညီစွာ လျာထားပါတယ်။ ဒါကြောင့် သုံးလပတ်တိုင်း ကျပ် 188.25 သန်း ဖြစ်ပါတယ်။</p>
            </div>
          </div>
        </div>

        <!-- 3. KIBO FY2027 Revenue Plan (Full Content) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-teal-800 text-white px-5 py-3.5">
            <h3 class="font-bold text-sm">၃။ KIBO FY2027 Revenue Plan</h3>
          </div>
          <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
            <p>KIBO ရဲ့ FY2027 ဝင်ငွေရည်မှန်းချက်က 130,000 THB (ကျပ် 20.8 သန်း) ဖြစ်ပါတယ်။ လက်ရှိ Budget မှာ January–June 2027 အတွင်း Japan Visa Application Service ကို လျှောက်ထားသူ 13 ဦးအတွက် ဆောင်ရွက်ပေးဖို့ လျာထားပါတယ်။</p>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၁။ ဝန်ဆောင်မှုရည်မှန်းချက်နှင့် တွက်ချက်ပုံ</h4>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th class="px-3 py-2">Budget No.</th>
                      <th class="px-3 py-2">ဝန်ဆောင်မှု</th>
                      <th class="px-3 py-2 text-right">တစ်ဦးလျှင် ဝန်ဆောင်ခ</th>
                      <th class="px-3 py-2 text-center">လျှောက်ထားသူ</th>
                      <th class="px-3 py-2 text-right">လျာထားဝင်ငွေ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-2 font-mono">R-5.2</td><td class="px-3 py-2">Japan Visa Application Service</td><td class="px-3 py-2 text-right tabular-nums">10,000 THB</td><td class="px-3 py-2 text-center">13 ဦး</td><td class="px-3 py-2 text-right tabular-nums font-semibold">130,000 THB</td></tr>
                  </tbody>
                </table>
              </div>
              <p>တွက်ချက်ပုံ — January–May မှာ တစ်လ 2 ဦးစီ × 5 လ = 10 ဦး၊ June မှာ 3 ဦး ဖြစ်ပါတယ်။ စုစုပေါင်း 13 ဦး × 10,000 THB = 130,000 THB ဖြစ်ပါတယ်။</p>
            </div>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၂။ လစဉ် ဝင်ငွေခန့်မှန်းချက်</h4>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th class="px-3 py-2">လ</th>
                      <th class="px-3 py-2 text-center">လျှောက်ထားသူ ရည်မှန်းချက်</th>
                      <th class="px-3 py-2 text-right">ဝင်ငွေ (THB)</th>
                      <th class="px-3 py-2 text-right">MMK Equivalent (ကျပ်သန်း)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">January</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-right tabular-nums">20,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">February</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-right tabular-nums">20,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">March</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-right tabular-nums">20,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">April</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-right tabular-nums">20,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">May</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-right tabular-nums">20,000</td><td class="px-3 py-1.5 text-right tabular-nums">3.2</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">June</td><td class="px-3 py-1.5 text-center">3</td><td class="px-3 py-1.5 text-right tabular-nums">30,000</td><td class="px-3 py-1.5 text-right tabular-nums">4.8</td></tr>
                    <tr class="border-t text-slate-400"><td class="px-3 py-1.5">July–December</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-right tabular-nums">0</td><td class="px-3 py-1.5 text-right tabular-nums">0.0</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">FY2027 စုစုပေါင်း</td><td class="px-3 py-2 text-center">13</td><td class="px-3 py-2 text-right tabular-nums">130,000</td><td class="px-3 py-2 text-right tabular-nums">20.8</td></tr>
                  </tbody>
                </table>
              </div>
              <p class="bg-slate-50 p-3 rounded-lg border text-slate-600">MMK Equivalent ကို Budget ငွေလဲနှုန်း 1 THB = 160 MMK နဲ့ တွက်ထားပါတယ်။ လက်ရှိအစီအစဉ်အရ KIBO ကို June 2027 အထိ လည်ပတ်ဖို့ လျာထားတာကြောင့် July မှစပြီး ဝင်ငွေ လျာထားချက် သုညဖြစ်ပါတယ်။</p>
            </div>
          </div>
        </div>

        <!-- 4. Charmya Study (CS) FY2027 Revenue Plan (Full Content) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-indigo-900 text-white px-5 py-3.5">
            <h3 class="font-bold text-sm">၄။ Charmya Study (CS) FY2027 Revenue Plan</h3>
          </div>
          <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
            <p>Charmya Study ရဲ့ FY2027 Plan မှာ ကျောင်းသားအသစ် 447 ဦး ခေါ်ယူဖို့ နဲ့ ဝန်ဆောင်ခ ကျပ် 1,796.5 သန်း ကောက်ခံဖို့ လျာထားပါတယ်။ 2027 မှာ ခေါ်ယူမယ့် ကျောင်းသားတွေထဲမှာ 2028 Intake အတွက် ကြိုတင်ခေါ်ယူမယ့်သူတွေ ပါဝင်ပါတယ်။</p>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၁။ Intake အလိုက် ကျောင်းသားရည်မှန်းချက်နှင့် FY2027 ဝင်ငွေ</h4>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th class="px-3 py-2">Intake</th>
                      <th class="px-3 py-2 text-center">ရှိပြီးသား</th>
                      <th class="px-3 py-2 text-center">Dec 2026 အသစ်</th>
                      <th class="px-3 py-2 text-center">2027 အသစ်</th>
                      <th class="px-3 py-2 text-center">ကျောင်းသား စုစုပေါင်း</th>
                      <th class="px-3 py-2 text-right">FY2027 ကောက်ခံငွေ (ကျပ်သန်း)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5 font-semibold">Apr 2027</td><td class="px-3 py-1.5 text-center">29</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">29</td><td class="px-3 py-1.5 text-right tabular-nums">28.5</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5 font-semibold">Jul 2027</td><td class="px-3 py-1.5 text-center">9</td><td class="px-3 py-1.5 text-center">10</td><td class="px-3 py-1.5 text-center">32</td><td class="px-3 py-1.5 text-center">51</td><td class="px-3 py-1.5 text-right tabular-nums">235.0</td></tr>
                    <tr class="border-t bg-indigo-50/50"><td class="px-3 py-1.5 font-semibold">Oct 2027</td><td class="px-3 py-1.5 text-center">2</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">150</td><td class="px-3 py-1.5 text-center">152</td><td class="px-3 py-1.5 text-right tabular-nums font-bold">758.0</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5 font-semibold">Jan 2028</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">15</td><td class="px-3 py-1.5 text-center">15</td><td class="px-3 py-1.5 text-right tabular-nums">75.0</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5 font-semibold">Apr 2028</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">150</td><td class="px-3 py-1.5 text-center">150</td><td class="px-3 py-1.5 text-right tabular-nums">600.0</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5 font-semibold">Jul 2028</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">0</td><td class="px-3 py-1.5 text-center">100</td><td class="px-3 py-1.5 text-center">100</td><td class="px-3 py-1.5 text-right tabular-nums">100.0</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">စုစုပေါင်း</td><td class="px-3 py-2 text-center">40</td><td class="px-3 py-2 text-center">10</td><td class="px-3 py-2 text-center">447</td><td class="px-3 py-2 text-center">497</td><td class="px-3 py-2 text-right tabular-nums">1,796.5</td></tr>
                  </tbody>
                </table>
              </div>
              <p>October 2027 Intake အတွက် အသစ် 150 ဦး ကို February၊ March နဲ့ April မှာ တစ်လ 50 ဦးစီ ခေါ်ယူဖို့ လျာထားပါတယ်။ ရှိပြီးသား 2 ဦး ပါပေါင်းရင် ဒီ Intake ရဲ့ ရည်မှန်းချက်က 152 ဦး ဖြစ်ပါတယ်။</p>
            </div>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၂။ ဝင်ငွေတွက်ချက်ပုံ</h4>
              <p>စာချုပ်အသစ်တစ်စောင်လျှင် ဝန်ဆောင်ခ ကျပ် 5 သန်း ကို သုံးရစ်ခွဲထားပါတယ်။</p>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">အရစ်</th><th class="px-3 py-2 text-right">တစ်ဦးလျှင် (ကျပ်သန်း)</th><th class="px-3 py-2">ကောက်ခံမည့်အချိန်</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">Initial Payment</td><td class="px-3 py-1.5 text-right tabular-nums">1.0</td><td class="px-3 py-1.5">ကျောင်းသားခေါ်ယူသည့်လ</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">2nd Payment</td><td class="px-3 py-1.5 text-right tabular-nums">3.0</td><td class="px-3 py-1.5">Interview ရလဒ်ထွက်မည့်လ 60%၊ နောက်လ 40%</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Final Payment</td><td class="px-3 py-1.5 text-right tabular-nums">1.0</td><td class="px-3 py-1.5">COE ရလဒ်ထွက်မည့်လ 60%၊ နောက်လ 40%</td></tr>
                    <tr class="border-t bg-slate-50 font-bold"><td class="px-3 py-2">စုစုပေါင်း</td><td class="px-3 py-2 text-right tabular-nums">5.0</td><td class="px-3 py-2"></td></tr>
                  </tbody>
                </table>
              </div>
              <p>ရှိပြီးသား ကျောင်းသားတွေအတွက်တော့ မူလစာချုပ်အရ ကျန်နေတဲ့ ပေးချေငွေ ကို သက်ဆိုင်ရာလမှာ ထည့်တွက်ထားပါတယ်။</p>

              <h5 class="font-bold text-[#0f172a] pt-2">October 2027 Intake တွက်ချက်ပုံ</h5>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">အရစ်</th><th class="px-3 py-2">တွက်ချက်ပုံ</th><th class="px-3 py-2 text-right">ကျပ်သန်း</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">Initial</td><td class="px-3 py-1.5">အသစ် 150 ဦး × 1 သန်း</td><td class="px-3 py-1.5 text-right tabular-nums">150.0</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">2nd</td><td class="px-3 py-1.5">အသစ် 150 ဦး × 3 သန်း + ရှိပြီးသားစာချုပ်မှ ကျန်ငွေ 6 သန်း</td><td class="px-3 py-1.5 text-right tabular-nums">456.0</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Final</td><td class="px-3 py-1.5">အသစ် 150 ဦး × 1 သန်း + ရှိပြီးသားစာချုပ်မှ ကျန်ငွေ 2 သန်း</td><td class="px-3 py-1.5 text-right tabular-nums">152.0</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">FY2027 ကောက်ခံငွေ</td><td class="px-3 py-2"></td><td class="px-3 py-2 text-right tabular-nums">758.0</td></tr>
                  </tbody>
                </table>
              </div>
              <p>ဒီ Intake ရဲ့ 2nd Payment ကျပ် 456 သန်း ကို 60:40 ခွဲလိုက်ရင် May မှာ 273.6 သန်း၊ June မှာ 182.4 သန်း ဖြစ်ပါတယ်။ ဒါက လစဉ် Revenue Forecast ထဲမှာ May နဲ့ June ငွေဝင်များရတဲ့ အဓိကအကြောင်းရင်းပါ။</p>
            </div>

            <div class="space-y-2 pt-2 border-t border-slate-100">
              <h4 class="font-bold text-[#0f172a]">၃။ စာချုပ်တန်ဖိုးကနေ FY2027 ကောက်ခံငွေကို ပြန်တိုက်စစ်ခြင်း</h4>
              <p>ကျောင်းသားအသစ် 457 ဦး (Dec 2026 မှ 10 ဦး + 2027 မှ 447 ဦး) × ကျပ် 5 သန်း = ကျပ် 2,285 သန်း ဖြစ်ပါတယ်။ ရှိပြီးသားစာချုပ်တွေရဲ့ ကျန်ငွေ ကျပ် 71.5 သန်း ပေါင်းရင် ကောက်ခံရန် ကျပ် 2,356.5 သန်း ရှိပါတယ်။</p>
              <p>အဲဒီပမာဏကို Dec 2026 မှာ 10.0 သန်း၊ FY2027 မှာ 1,796.5 သန်း၊ 2028 မှာ 550.0 သန်း ကောက်ခံဖို့ ခွဲလျာထားပါတယ်။ FY2027 ပမာဏက ခန့်မှန်းငွေကောက်ခံမှု ဖြစ်ပြီး ကျောင်းသားခေါ်ယူမှု၊ Interview/COE ရလဒ်နဲ့ ငွေပေးချေချိန်တို့ကို Plan အတိုင်း ရရှိမယ်လို့ ယူဆထားပါတယ်။ ပယ်ဖျက်မှု၊ ငွေပြန်အမ်းမှုနဲ့ ပေးချေမှုနောက်ကျခြင်းအတွက် လျှော့တွက်ချက်မှု မပါဝင်သေးပါဘူး။</p>
            </div>
          </div>
        </div>

        <!-- 5. FY2027 Budget — HR Cost ပြောင်းလဲမှု (Full Content) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-[#0f172a] text-white px-5 py-3.5">
            <h3 class="font-bold text-sm">၅။ FY2027 Budget — HR Cost ပြောင်းလဲမှု</h3>
          </div>
          <div class="p-5 space-y-5 text-xs text-slate-700 leading-relaxed">
            <p>December 2026 ကို အခြေခံလအဖြစ် ယူထားပါတယ်။ February 2027 ရောက်တဲ့အခါ စုစုပေါင်း လစဉ် HR Cost က December ထက် 110,000 MMK နှင့် 127,600 THB လျော့ကျ ပါတယ်။ Ma Khin May Hsu အတွက် Charmya Study Director Payment 1,500,000 MMK ကို December 2026 မှစပြီး ထည့်ထားပါတယ်။</p>

            <div class="space-y-2">
              <h4 class="font-bold text-[#0f172a]">၁။ January 2027 နှင့် December 2026 နှိုင်းယှဉ်ချက်</h4>
              <p>January မှာ HR Cost က December ထက် 310,000 MMK နှင့် 99,900 THB လျော့ကျ ပါတယ်။ THB စရိတ် လျော့ကျမှုအများစုက Holding လစာများကို FY2027 Budget မှ ဖယ်ထားခြင်း နဲ့ BPO HR Cost လျော့ကျခြင်း တို့ကြောင့် ဖြစ်ပါတယ်။</p>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">BU / အုပ်စု</th><th class="px-3 py-2 text-right">MMK ပြောင်းလဲမှု</th><th class="px-3 py-2 text-right">THB ပြောင်းလဲမှု</th><th class="px-3 py-2">အကြောင်းအရာ</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">Holding</td><td class="px-3 py-1.5 text-right tabular-nums">−910,000</td><td class="px-3 py-1.5 text-right tabular-nums">−59,000</td><td class="px-3 py-1.5">FY2027 Budget မှ Holding လစာများ ဖယ်ထားသည်</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">BPO</td><td class="px-3 py-1.5 text-right tabular-nums">+300,000</td><td class="px-3 py-1.5 text-right tabular-nums">−34,900</td><td class="px-3 py-1.5">MMK ဖြင့်ပေးသည့် HR Cost တိုးပြီး THB ဖြင့်ပေးသည့် HR Cost လျော့သည်</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">KIBO</td><td class="px-3 py-1.5 text-right">—</td><td class="px-3 py-1.5 text-right tabular-nums">−6,000</td><td class="px-3 py-1.5">လစာ 10,000 THB လျော့ပြီး Freelance Teacher စရိတ် 4,000 THB ထည့်ထားသည်</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Supporting</td><td class="px-3 py-1.5 text-right tabular-nums">+300,000</td><td class="px-3 py-1.5 text-right">—</td><td class="px-3 py-1.5">MMK ဖြင့်ပေးသည့် HR Cost တိုးသည်</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">Charmya Study နှင့် Chanmya Job</td><td class="px-3 py-1.5 text-right">—</td><td class="px-3 py-1.5 text-right">—</td><td class="px-3 py-1.5">December နှင့်တူသည်</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold text-emerald-950"><td class="px-3 py-2">စုစုပေါင်း ပြောင်းလဲမှု</td><td class="px-3 py-2 text-right tabular-nums">−310,000</td><td class="px-3 py-2 text-right tabular-nums">−99,900</td><td class="px-3 py-2">January − December</td></tr>
                  </tbody>
                </table>
              </div>

              <div class="overflow-x-auto border rounded-xl max-w-md">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">စုစုပေါင်း HR Cost</th><th class="px-3 py-2 text-right">MMK</th><th class="px-3 py-2 text-right">THB</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">December 2026</td><td class="px-3 py-1.5 text-right tabular-nums">9,960,000</td><td class="px-3 py-1.5 text-right tabular-nums">373,557</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">January 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9,650,000</td><td class="px-3 py-1.5 text-right tabular-nums">273,657</td></tr>
                    <tr class="border-t bg-slate-50 font-bold"><td class="px-3 py-1.5">January − December</td><td class="px-3 py-1.5 text-right tabular-nums">−310,000</td><td class="px-3 py-1.5 text-right tabular-nums">−99,900</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="space-y-2 pt-2 border-t border-slate-100">
              <h4 class="font-bold text-[#0f172a]">၂။ February 2027 နှင့် January၊ December နှိုင်းယှဉ်ချက်</h4>
              <div class="overflow-x-auto border rounded-xl max-w-lg">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2">စုစုပေါင်း HR Cost</th><th class="px-3 py-2 text-right">MMK</th><th class="px-3 py-2 text-right">THB</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-1.5">December 2026</td><td class="px-3 py-1.5 text-right tabular-nums">9,960,000</td><td class="px-3 py-1.5 text-right tabular-nums">373,557</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">January 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9,650,000</td><td class="px-3 py-1.5 text-right tabular-nums">273,657</td></tr>
                    <tr class="border-t"><td class="px-3 py-1.5">February 2027</td><td class="px-3 py-1.5 text-right tabular-nums">9,850,000</td><td class="px-3 py-1.5 text-right tabular-nums">245,957</td></tr>
                    <tr class="border-t bg-amber-50 font-bold"><td class="px-3 py-1.5">February − January</td><td class="px-3 py-1.5 text-right tabular-nums">+200,000</td><td class="px-3 py-1.5 text-right tabular-nums">−27,700</td></tr>
                    <tr class="border-t bg-emerald-50 font-bold"><td class="px-3 py-1.5">February − December</td><td class="px-3 py-1.5 text-right tabular-nums">−110,000</td><td class="px-3 py-1.5 text-right tabular-nums">−127,600</td></tr>
                  </tbody>
                </table>
              </div>
              <p>January နှင့်ယှဉ်လျှင် MMK စရိတ် 200,000 MMK တိုးခြင်း က Yoon Yadanar Kyaw ရဲ့ လစာတိုးမှုကြောင့် ဖြစ်ပါတယ်။ BPO မှာ Cho Thet Swe၊ Nandar Lin၊ Htet Aung Wunna နှင့် Min Khant Thura တို့ကို February HR Cost စာရင်းမှ ဖယ်ထားပါတယ်။ Thet Lwin Win ရဲ့ လစာက 6,000 THB မှ 10,000 THB သို့ တိုးလာပြီး အားလုံးပေါင်းတွက်လျှင် THB စရိတ် 27,700 THB လျော့ ပါတယ်။</p>
              <p>December နှင့်ယှဉ်လျှင် THB စရိတ် စုစုပေါင်း 127,600 THB လျော့ ပါတယ်။ အဲဒီထဲမှာ BPO 62,600 THB၊ Holding 59,000 THB နှင့် KIBO 6,000 THB စီ ပါဝင်ပါတယ်။ MMK စရိတ်က December ထက် 110,000 MMK လျော့ ပါတယ်။</p>
            </div>

            <div class="space-y-2 pt-2 border-t border-slate-100">
              <h4 class="font-bold text-[#0f172a]">၃။ March မှ December 2027 အထိ Budget မှာ ထည့်တွက်ထားသည့်အချက်များ</h4>
              <div class="overflow-x-auto border rounded-xl">
                <table class="w-full text-left border-collapse">
                  <thead class="bg-slate-100 text-slate-800 font-bold">
                    <tr><th class="px-3 py-2 w-1/3">အကြောင်းအရာ</th><th class="px-3 py-2">Budget သတ်မှတ်ချက်</th></tr>
                  </thead>
                  <tbody>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">HR Reserve</td><td class="px-3 py-2">March မှ December အထိ လစာတိုးခြင်းနှင့် ဝန်ထမ်းအသစ်ခန့်အပ်ခြင်းအတွက် 25% ထည့်တွက်ထားသည်။ Charmya Study Director Payment ကို သီးခြားလိုင်းဖြင့် ဖော်ပြထားသည်။</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">Charmya Study Director Payment</td><td class="px-3 py-2">Ma Khin May Hsu အတွက် 1,500,000 MMK/လ။ FY2027 စုစုပေါင်း 18,000,000 MMK။</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">Holding နှင့် Thailand Accommodation</td><td class="px-3 py-2">Holding လစာများကို FY2027 Budget မှ ဖယ်ထားသည်။ Thailand Accommodation ကို 10,800 THB/လ ဆက်ထည့်ထားသည်။</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">KIBO Freelance Teacher</td><td class="px-3 py-2">January မှ June အထိ 4,000 THB/လ။ ခြောက်လစုစုပေါင်း 24,000 THB။</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">KIBO ဝန်ထမ်းများအတွက် အလုပ်ရပ်စဲမှု နစ်နာကြေး</td><td class="px-3 py-2">June 2027 တွင် ဝန်ထမ်းနှစ်ဦးအတွက် 150,000 THB တစ်ကြိမ်စာ ထည့်ထားသည်။ တစ်ဦးအတွက် 90,000 THB နှင့် ကျန်တစ်ဦးအတွက် 60,000 THB ဖြစ်သည်။</td></tr>
                    <tr class="border-t"><td class="px-3 py-2 font-semibold">Supporting Accommodation</td><td class="px-3 py-2">November 2027 တွင် 6,000,000 MMK ထည့်ထားသည်။</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  },

  renderCompare(root, state, ui, detailed, rerender) {
    const idxs = ui.cmpMonths.length ? ui.cmpMonths : [0];
    const mode = ui.cmpMode;
    const ccyMode = ui.cmpCcyMode || 'split';
    const prefix = detailed ? 'cmpd' : 'cmp';

    const getSum = (items) => {
      let mmk = 0, thb = 0, eq = 0;
      items.forEach(it => {
        const arr = mode === 'actual' ? it.actuals : it.targets;
        idxs.forEach(i => {
          const val = Number(arr[i]) || 0;
          if (it.ccy === 'THB') {
            const fx = mode === 'actual' ? (Number(state.settings.actualFx[i]) || state.settings.estimateFx) : state.settings.estimateFx;
            thb += val;
            eq += val * fx;
          } else {
            mmk += val;
            eq += val;
          }
        });
      });
      return { mmk, thb, eq };
    };

    const addS = (a, b) => ({ mmk: a.mmk + b.mmk, thb: a.thb + b.thb, eq: a.eq + b.eq });
    const subS = (a, b) => ({ mmk: a.mmk - b.mmk, thb: a.thb - b.thb, eq: a.eq - b.eq });
    const zS = () => ({ mmk: 0, thb: 0, eq: 0 });

    const calcBuCat = (bu, cat) => getSum(state.budgetItems.filter(it => it.bu_id === bu && it.category === cat));
    const calcOther = () => addS(calcBuCat('HOLD', 'Other BU (CF-Only)'), calcBuCat('CJ', 'Other BU (CF-Only)'));

    const revByBu = { BPO: calcBuCat('BPO', 'Revenue'), CS: calcBuCat('CS', 'Revenue'), KIBO: calcBuCat('KIBO', 'Revenue'), OTHER: zS() };
    const totRev = addS(addS(revByBu.BPO, revByBu.CS), revByBu.KIBO);

    const costCats = ['Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)'];
    const costByBu = { BPO: zS(), CS: zS(), KIBO: zS(), OTHER: calcOther() };
    costCats.forEach(c => {
      costByBu.BPO = addS(costByBu.BPO, calcBuCat('BPO', c));
      costByBu.CS = addS(costByBu.CS, calcBuCat('CS', c));
      costByBu.KIBO = addS(costByBu.KIBO, calcBuCat('KIBO', c));
    });
    const totCost = addS(addS(addS(costByBu.BPO, costByBu.CS), costByBu.KIBO), costByBu.OTHER);

    const pl = {
      BPO: subS(revByBu.BPO, costByBu.BPO),
      CS: subS(revByBu.CS, costByBu.CS),
      KIBO: subS(revByBu.KIBO, costByBu.KIBO),
      OTHER: subS(zS(), costByBu.OTHER),
      TOT: subS(totRev, totCost)
    };
    const margin = (r, p) => r.eq > 0 ? ((p.eq / r.eq) * 100).toFixed(1) + '%' : 'N/A';

    const colSpan = ccyMode === 'split' ? 16 : 6;
    const renderCells = (v, isParen = false, isTot = false) => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      const bCls = isTot ? 'border-l-2 border-slate-300 bg-slate-50/70' : 'border-l border-slate-200';
      if (ccyMode === 'split') {
        return `<td class="px-2 py-2 text-right tabular-nums ${bCls}">${f(v.mmk)}</td><td class="px-2 py-2 text-right tabular-nums">${f(v.thb)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50/80">${f(v.eq)}</td>`;
      }
      return `<td class="px-4 py-2 text-right tabular-nums ${isTot ? 'font-bold' : ''}">${f(v.eq)}</td>`;
    };
    const renderRow = (label, b, cs, k, o, t, cls = 'border-b hover:bg-slate-50', isParen = false, stickyBg = 'bg-white') => `
      <tr class="${cls} text-xs">
        <td class="px-4 py-2 sticky-col ${stickyBg} whitespace-nowrap">${label}</td>
        ${renderCells(b, isParen)}${renderCells(cs, isParen)}${renderCells(k, isParen)}${renderCells(o, isParen)}${renderCells(t, isParen, true)}
      </tr>`;

    let bodyRows = '';
    if (!detailed) {
      bodyRows = `
        <tr class="bg-blue-50 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-2 text-xs uppercase tracking-wider sticky-col bg-blue-50">Revenue Details</td></tr>
        ${renderRow('Operating Revenue', revByBu.BPO, revByBu.CS, revByBu.KIBO, zS(), totRev)}
        ${renderRow('TOTAL REVENUE', revByBu.BPO, revByBu.CS, revByBu.KIBO, zS(), totRev, 'bg-emerald-50 font-bold border-y border-emerald-200 text-emerald-950', false, 'bg-emerald-50')}
        <tr class="bg-slate-100 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-2 text-xs uppercase tracking-wider sticky-col bg-slate-100">Cost Breakdown</td></tr>
        ${costCats.map(c => {
          const b = calcBuCat('BPO', c), cs = calcBuCat('CS', c), k = calcBuCat('KIBO', c), t = addS(addS(b, cs), k);
          return renderRow(c, b, cs, k, zS(), t);
        }).join('')}
        ${renderRow('Other BU Expenses (HOLD &amp; CJ)', zS(), zS(), zS(), costByBu.OTHER, costByBu.OTHER, 'bg-amber-50 border-b font-medium', false, 'bg-amber-50')}`;
    } else {
      const allCats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Other BU (CF-Only)'];
      bodyRows = allCats.map(cat => {
        const items = state.budgetItems.filter(it => it.category === cat);
        const hdr = `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;
        let sumB = zS(), sumCS = zS(), sumK = zS(), sumO = zS(), sumTot = zS();
        const rows = items.map(it => {
          const val = getSum([it]);
          const b = it.bu_id === 'BPO' ? val : zS(), cs = it.bu_id === 'CS' ? val : zS(), k = it.bu_id === 'KIBO' ? val : zS(), o = (it.bu_id === 'HOLD' || it.bu_id === 'CJ') ? val : zS();
          sumB = addS(sumB, b); sumCS = addS(sumCS, cs); sumK = addS(sumK, k); sumO = addS(sumO, o); sumTot = addS(sumTot, val);
          return renderRow(`<span class="inline-block bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono mr-2">${it.code}</span>${it.desc} <span class="text-slate-400">(${it.ccy})</span>`, b, cs, k, o, val);
        }).join('');
        const subCls = cat === 'Revenue' ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950 font-bold' : (cat === 'Other BU (CF-Only)' ? 'bg-amber-50 border-y border-amber-200 text-amber-950 font-bold' : 'bg-slate-100 border-y border-slate-200 text-slate-900 font-bold');
        const subBg = cat === 'Revenue' ? 'bg-emerald-50' : (cat === 'Other BU (CF-Only)' ? 'bg-amber-50' : 'bg-slate-100');
        return hdr + rows + renderRow(`Total ${cat}`, sumB, sumCS, sumK, sumO, sumTot, subCls, false, subBg);
      }).join('');
    }

    const buGroups = ['BPO', 'Charmya Study (CS)', 'KIBO', 'Holding / CJ', 'Total'];
    const theadHtml = ccyMode === 'split'
      ? `<tr>
          <th rowspan="2" class="px-4 py-2.5 sticky-col bg-[#1e3a8a]">Description</th>
          ${buGroups.map((g, i) => `<th colspan="3" class="px-2 py-1.5 text-center ${i === 4 ? 'border-l-2 border-slate-400 bg-[#0f172a]' : 'border-l border-blue-700'}">${g}</th>`).join('')}
        </tr>
        <tr class="bg-[#172554]">
          ${buGroups.map((_, i) => `<th class="px-2 py-1 text-right ${i === 4 ? 'border-l-2 border-slate-400' : 'border-l border-blue-800'}">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}
        </tr>`
      : `<tr>
          <th class="px-4 py-3 sticky-col bg-[#1e3a8a]">Description</th>
          <th class="px-4 py-3 text-right">BPO</th>
          <th class="px-4 py-3 text-right">Charmya Study (CS)</th>
          <th class="px-4 py-3 text-right">KIBO (MMK eq.)</th>
          <th class="px-4 py-3 text-right">Holding / CJ</th>
          <th class="px-4 py-3 text-right">Total</th>
        </tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold">${detailed ? 'BL Comparison (Detailed) — ' : 'Business Line Comparison — '}${CalcModule.getMonthsLabel(idxs)}</h2>
            <p class="text-xs text-slate-300">Currency View: ${ccyMode === 'split' ? 'Split (MMK / THB) + MMK Equivalent' : 'MMK Equivalent Only'} | Mode: ${mode === 'target' ? 'Estimate (Fixed FX 160)' : 'Actual (Dynamic FX)'}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="${prefix}-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="split">Split (MMK / THB)</button>
              <button class="${prefix}-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="mmk">MMK Equivalent</button>
            </div>
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="${prefix}-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'target' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="target">Estimate</button>
              <button class="${prefix}-mode px-3 py-1 rounded-lg text-xs font-semibold ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="actual">Actual</button>
            </div>
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar(prefix, idxs)}</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead>
            <tbody>
              ${bodyRows}
              ${renderRow('TOTAL COST', costByBu.BPO, costByBu.CS, costByBu.KIBO, costByBu.OTHER, totCost, 'bg-rose-50 font-bold border-y border-rose-200 text-rose-950', false, 'bg-rose-50')}
              ${renderRow('PROFIT / (LOSS)', pl.BPO, pl.CS, pl.KIBO, pl.OTHER, pl.TOT, 'bg-slate-100 font-bold border-b border-slate-300', true, 'bg-slate-100')}
              <tr class="bg-emerald-50 font-bold text-xs">
                <td class="px-4 py-2.5 sticky-col bg-emerald-50">Profit Margin (%)</td>
                ${ccyMode === 'split'
                  ? `<td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.BPO, pl.BPO)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.CS, pl.CS)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(revByBu.KIBO, pl.KIBO)}</td>
                     <td class="px-2 py-2.5 text-right border-l border-slate-200">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">N/A</td>
                     <td class="px-2 py-2.5 text-right border-l-2 border-slate-300">—</td><td class="px-2 py-2.5 text-right">—</td><td class="px-2 py-2.5 text-right">${margin(totRev, pl.TOT)}</td>`
                  : `<td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.BPO, pl.BPO)}</td>
                     <td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.CS, pl.CS)}</td>
                     <td class="px-4 py-2.5 text-right tabular-nums">${margin(revByBu.KIBO, pl.KIBO)}</td>
                     <td class="px-4 py-2.5 text-right tabular-nums">N/A</td>
                     <td class="px-4 py-2.5 text-right tabular-nums">${margin(totRev, pl.TOT)}</td>`}
              </tr>
            </tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.' + prefix + '-ccy').forEach(btn => { btn.onclick = () => { ui.cmpCcyMode = btn.getAttribute('data-c'); rerender(); }; });
    root.querySelectorAll('.' + prefix + '-mode').forEach(btn => { btn.onclick = () => { ui.cmpMode = btn.getAttribute('data-m'); rerender(); }; });
    const allBtn = root.querySelector('.' + prefix + '-all');
    if (allBtn) allBtn.onclick = () => { ui.cmpMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.' + prefix + '-per').forEach(btn => { btn.onclick = () => { ui.cmpMonths = CalcModule.toggleMonth(ui.cmpMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderBUSingleView(root, state, ui, rerender) {
    const bu = ui.buViewBU, mode = ui.buViewMode, ccyMode = ui.buViewCcyMode;
    const idxs = ui.buViewMonths.length ? ui.buViewMonths : [0];
    const items = state.budgetItems.filter(it => it.bu_id === bu);
    const buNames = { BPO: 'BPO', CS: 'Charmya Study (CS)', KIBO: 'KIBO', HOLD: 'Holding (HOLD)', CJ: 'Chanmya Job (CJ)' };

    const getCell = (it, mIdx) => {
      const raw = Number((mode === 'actual' ? it.actuals : it.targets)[mIdx]) || 0;
      const fx = mode === 'actual' ? (Number(state.settings.actualFx[mIdx]) || state.settings.estimateFx) : state.settings.estimateFx;
      return { rawMMK: it.ccy === 'MMK' ? raw : 0, rawTHB: it.ccy === 'THB' ? raw : 0, conv: it.ccy === 'THB' ? raw * fx : raw };
    };

    const allCats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Other BU (CF-Only)'];
    const revM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 }));
    const costM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 }));
    const colSpan = 1 + (idxs.length + 1) * (ccyMode === 'split' ? 3 : 1);

    let bodyRows = '';
    allCats.forEach(cat => {
      const catItems = items.filter(it => it.category === cat);
      if (!catItems.length) return;
      bodyRows += `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;
      const catM = idxs.map(() => ({ mmk: 0, thb: 0, conv: 0 }));

      catItems.forEach(it => {
        let tMMK = 0, tTHB = 0, tConv = 0;
        const mCells = idxs.map((mIdx, pos) => {
          const c = getCell(it, mIdx);
          catM[pos].mmk += c.rawMMK; catM[pos].thb += c.rawTHB; catM[pos].conv += c.conv;
          tMMK += c.rawMMK; tTHB += c.rawTHB; tConv += c.conv;
          return ccyMode === 'split'
            ? `<td class="px-2 py-2 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(c.rawMMK)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(c.rawTHB)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50/70">${CalcModule.fmt(c.conv)}</td>`
            : `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-100 font-medium">${CalcModule.fmt(c.conv)}</td>`;
        }).join('');
        const tCells = ccyMode === 'split'
          ? `<td class="px-2 py-2 text-right tabular-nums font-semibold border-l-2 border-slate-300 bg-slate-50">${CalcModule.fmt(tMMK)}</td><td class="px-2 py-2 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(tTHB)}</td><td class="px-2 py-2 text-right tabular-nums font-bold bg-slate-100">${CalcModule.fmt(tConv)}</td>`
          : `<td class="px-2.5 py-2 text-right tabular-nums font-bold border-l-2 border-slate-300 bg-slate-100">${CalcModule.fmt(tConv)}</td>`;
        bodyRows += `<tr class="border-b hover:bg-slate-50 text-xs"><td class="px-4 py-2 sticky-col bg-white whitespace-nowrap"><span class="inline-block bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-2">${it.code}</span>${it.desc} <span class="text-slate-400">(${it.ccy})</span></td>${mCells}${tCells}</tr>`;
      });

      let subMMK = 0, subTHB = 0, subConv = 0;
      catM.forEach((v, pos) => {
        subMMK += v.mmk; subTHB += v.thb; subConv += v.conv;
        if (cat === 'Revenue') { revM[pos].mmk += v.mmk; revM[pos].thb += v.thb; revM[pos].conv += v.conv; }
        else { costM[pos].mmk += v.mmk; costM[pos].thb += v.thb; costM[pos].conv += v.conv; }
      });
      const subCls = cat === 'Revenue' ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950' : 'bg-slate-100 border-y border-slate-200 text-slate-900';
      bodyRows += `<tr class="${subCls} font-bold text-xs">
        <td class="px-4 py-2 sticky-col ${cat === 'Revenue' ? 'bg-emerald-50' : 'bg-slate-100'} whitespace-nowrap">Total ${cat}</td>
        ${catM.map(v => ccyMode === 'split'
          ? `<td class="px-2 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(v.mmk)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(v.thb)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(v.conv)}</td>`
          : `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(v.conv)}</td>`).join('')}
        ${ccyMode === 'split'
          ? `<td class="px-2 py-2 text-right tabular-nums border-l-2 border-slate-300">${CalcModule.fmt(subMMK)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(subTHB)}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(subConv)}</td>`
          : `<td class="px-2.5 py-2 text-right tabular-nums border-l-2 border-slate-300">${CalcModule.fmt(subConv)}</td>`}
      </tr>`;
    });

    const totRevMMK = revM.reduce((s, v) => s + v.mmk, 0), totRevTHB = revM.reduce((s, v) => s + v.thb, 0), totRevConv = revM.reduce((s, v) => s + v.conv, 0);
    const totCostMMK = costM.reduce((s, v) => s + v.mmk, 0), totCostTHB = costM.reduce((s, v) => s + v.thb, 0), totCostConv = costM.reduce((s, v) => s + v.conv, 0);
    const margin = (r, p) => r > 0 ? ((p / r) * 100).toFixed(1) + '%' : 'N/A';

    const theadHtml = ccyMode === 'split'
      ? `<tr><th rowspan="2" class="px-4 py-2.5 sticky-col bg-[#1e3a8a]">Description</th>${idxs.map(m => `<th colspan="3" class="px-2 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]} 2027</th>`).join('')}<th colspan="3" class="px-2 py-1.5 text-center border-l-2 border-slate-400 bg-[#0f172a]">Total (${idxs.length}M)</th></tr>
         <tr class="bg-[#172554]">${idxs.map(() => `<th class="px-2 py-1 text-right border-l border-blue-800">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}<th class="px-2 py-1 text-right border-l-2 border-slate-400">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th></tr>`
      : `<tr><th class="px-4 py-3 sticky-col bg-[#1e3a8a]">Description</th>${idxs.map(m => `<th class="px-2.5 py-3 text-right border-l border-blue-700 whitespace-nowrap">${ConfigModule.MONTHS[m]} (MMK eq.)</th>`).join('')}<th class="px-2.5 py-3 text-right border-l-2 border-slate-400 bg-[#0f172a] whitespace-nowrap">Total (MMK eq.)</th></tr>`;

    const buildSumRow = (label, cls, bgCol, arrFn, totFn) => {
      const mCells = idxs.map((_, p) => {
        const v = arrFn(p);
        return ccyMode === 'split'
          ? `<td class="px-2 py-2.5 text-right tabular-nums border-l border-slate-200">${v.mmk}</td><td class="px-2 py-2.5 text-right tabular-nums">${v.thb}</td><td class="px-2 py-2.5 text-right tabular-nums">${v.conv}</td>`
          : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-200">${v.conv}</td>`;
      }).join('');
      const tv = totFn();
      const tCells = ccyMode === 'split'
        ? `<td class="px-2 py-2.5 text-right tabular-nums border-l-2 border-slate-300">${tv.mmk}</td><td class="px-2 py-2.5 text-right tabular-nums">${tv.thb}</td><td class="px-2 py-2.5 text-right tabular-nums">${tv.conv}</td>`
        : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l-2 border-slate-300">${tv.conv}</td>`;
      return `<tr class="${cls} font-bold"><td class="px-4 py-2.5 sticky-col ${bgCol} whitespace-nowrap">${label}</td>${mCells}${tCells}</tr>`;
    };

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold">${buNames[bu] || bu} — ${CalcModule.getMonthsLabel(idxs)}</h2>
            <p class="text-xs text-slate-300">Currency View: ${ccyMode === 'split' ? 'Split (MMK / THB) + MMK Equivalent' : 'MMK Equivalent Only'} | Mode: ${mode === 'target' ? 'Estimate (Fixed FX 160)' : 'Actual (Dynamic FX)'}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="buv-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="split">Split (MMK / THB)</button>
              <button class="buv-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-c="mmk">MMK Equivalent</button>
            </div>
            <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              <button class="buv-mode px-2.5 py-1 rounded-lg text-xs font-semibold ${mode === 'target' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="target">Estimate</button>
              <button class="buv-mode px-2.5 py-1 rounded-lg text-xs font-semibold ${mode === 'actual' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200'}" data-m="actual">Actual</button>
            </div>
          </div>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col gap-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-semibold text-slate-500 mr-1">BU ရွေးချယ်ရန်:</span>
            ${['BPO','CS','KIBO','HOLD','CJ'].map(b => `<button class="buv-bu px-3 py-1 rounded-lg text-xs border font-semibold ${bu === b ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}" data-b="${b}">${b}</button>`).join('')}
          </div>
          ${CalcModule.buildPeriodBar('buv', idxs)}
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white text-xs">${theadHtml}</thead>
            <tbody>
              ${bodyRows}
              ${buildSumRow('TOTAL REVENUE','bg-emerald-50 border-y border-emerald-200 text-xs','bg-emerald-50', p=>({mmk:CalcModule.fmt(revM[p].mmk),thb:CalcModule.fmt(revM[p].thb),conv:CalcModule.fmt(revM[p].conv)}), ()=>({mmk:CalcModule.fmt(totRevMMK),thb:CalcModule.fmt(totRevTHB),conv:CalcModule.fmt(totRevConv)}))}
              ${buildSumRow('TOTAL COST','bg-rose-50 border-y border-rose-200 text-xs','bg-rose-50', p=>({mmk:CalcModule.fmt(costM[p].mmk),thb:CalcModule.fmt(costM[p].thb),conv:CalcModule.fmt(costM[p].conv)}), ()=>({mmk:CalcModule.fmt(totCostMMK),thb:CalcModule.fmt(totCostTHB),conv:CalcModule.fmt(totCostConv)}))}
              ${buildSumRow('PROFIT / (LOSS)','bg-slate-100 border-b border-slate-300 text-xs','bg-slate-100', p=>({mmk:CalcModule.fmtParen(revM[p].mmk-costM[p].mmk),thb:CalcModule.fmtParen(revM[p].thb-costM[p].thb),conv:CalcModule.fmtParen(revM[p].conv-costM[p].conv)}), ()=>({mmk:CalcModule.fmtParen(totRevMMK-totCostMMK),thb:CalcModule.fmtParen(totRevTHB-totCostTHB),conv:CalcModule.fmtParen(totRevConv-totCostConv)}))}
              ${buildSumRow('Profit Margin (%)','bg-emerald-50 text-xs','bg-emerald-50', p=>({mmk:'—',thb:'—',conv:margin(revM[p].conv,revM[p].conv-costM[p].conv)}), ()=>({mmk:'—',thb:'—',conv:margin(totRevConv,totRevConv-totCostConv)}))}
            </tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.buv-bu').forEach(btn => { btn.onclick = () => { ui.buViewBU = btn.getAttribute('data-b'); rerender(); }; });
    root.querySelectorAll('.buv-ccy').forEach(btn => { btn.onclick = () => { ui.buViewCcyMode = btn.getAttribute('data-c'); rerender(); }; });
    root.querySelectorAll('.buv-mode').forEach(btn => { btn.onclick = () => { ui.buViewMode = btn.getAttribute('data-m'); rerender(); }; });
    const allBtn = root.querySelector('.buv-all');
    if (allBtn) allBtn.onclick = () => { ui.buViewMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.buv-per').forEach(btn => { btn.onclick = () => { ui.buViewMonths = CalcModule.toggleMonth(ui.buViewMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
  },

  renderBudgetSheet(root, state, ui, sheet, rerender) {
    const isMya = sheet === 'mya';
    const ccy = isMya ? 'MMK' : 'THB';
    const fx = Number(state.settings.estimateFx) || 160;
    const allItems = state.budgetItems.filter(it => it.sheet === sheet);
    const fxFilter = isMya ? (ui.myaFxFilter || 'ALL') : 'ALL';
    const ccyMode = isMya ? (ui.myaCcyMode || 'split') : 'single';
    const isThbConv = (it) => isMya && /thailand|thai|mmk eq\./i.test(it.desc);

    const items = isMya
      ? allItems.filter(it => fxFilter === 'ALL' ? true : (fxFilter === 'CONV' ? isThbConv(it) : !isThbConv(it)))
      : allItems;
    const mIdxs = ui.myaMonths.length ? ui.myaMonths : [0, 1, 2];
    const allCats = ['Revenue', 'Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Shared Supporting (50:50)', 'Other BU (CF-Only)'];

    const toSplit = (it, val) => {
      const n = Number(val) || 0;
      if (isThbConv(it)) return { mmk: 0, thb: Math.round(n / fx), eq: n };
      return { mmk: n, thb: 0, eq: n };
    };
    const addS = (a, b) => ({ mmk: a.mmk + b.mmk, thb: a.thb + b.thb, eq: a.eq + b.eq });
    const subS = (a, b) => ({ mmk: a.mmk - b.mmk, thb: a.thb - b.thb, eq: a.eq - b.eq });
    const zS = () => ({ mmk: 0, thb: 0, eq: 0 });

    const renderTriple = (s, isParen = false, extraCls = '') => {
      const f = isParen ? CalcModule.fmtParen : CalcModule.fmt;
      return `<td class="px-2 py-1.5 text-right tabular-nums border-l border-slate-100 ${extraCls}">${f(s.mmk)}</td>` +
             `<td class="px-2 py-1.5 text-right tabular-nums ${extraCls}">${f(s.thb)}</td>` +
             `<td class="px-2 py-1.5 text-right tabular-nums font-semibold bg-slate-50/70 ${extraCls}">${f(s.eq)}</td>`;
    };

    const isSplit = isMya && ccyMode === 'split';
    const colSpan = isSplit ? (1 + 3 + mIdxs.length * 6) : (2 + mIdxs.length * 2);

    let revFy = zS(), costFy = zS();
    const revT = mIdxs.map(zS), revA = mIdxs.map(zS);
    const costT = mIdxs.map(zS), costA = mIdxs.map(zS);

    let bodyRows = '';
    allCats.forEach(cat => {
      const catItems = items.filter(it => it.category === cat);
      if (!catItems.length) return;
      bodyRows += `<tr class="bg-blue-50/80 font-bold text-slate-800"><td colspan="${colSpan}" class="px-4 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/80">${cat}</td></tr>`;

      let catFy = zS();
      const catT = mIdxs.map(zS), catA = mIdxs.map(zS);

      catItems.forEach(it => {
        const fyRaw = it.targets.reduce((a, b) => a + (Number(b) || 0), 0);
        const fyS = toSplit(it, fyRaw);
        catFy = addS(catFy, fyS);
        const badge = isThbConv(it)
          ? `<span class="ml-1.5 inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-800 border border-teal-200">THB→MMK</span>`
          : '';
        bodyRows += `<tr class="border-b hover:bg-slate-50 text-xs">
          <td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}${badge}</td>
          ${isSplit
            ? renderTriple(fyS, false, 'bg-slate-50/50')
            : `<td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(fyS.eq)}</td>`}
          ${mIdxs.map((m, pos) => {
            const tS = toSplit(it, it.targets[m]);
            const aS = toSplit(it, it.actuals[m]);
            catT[pos] = addS(catT[pos], tS);
            catA[pos] = addS(catA[pos], aS);
            return isSplit
              ? renderTriple(tS) + renderTriple(aS, false, 'bg-amber-50/30')
              : `<td class="px-2.5 py-1.5 text-right tabular-nums border-l border-slate-100">${CalcModule.fmt(tS.eq)}</td><td class="px-2.5 py-1.5 text-right tabular-nums bg-amber-50/40">${CalcModule.fmt(aS.eq)}</td>`;
          }).join('')}
        </tr>`;
      });

      if (cat === 'Revenue') {
        revFy = addS(revFy, catFy);
        mIdxs.forEach((_, pos) => { revT[pos] = addS(revT[pos], catT[pos]); revA[pos] = addS(revA[pos], catA[pos]); });
      } else {
        costFy = addS(costFy, catFy);
        mIdxs.forEach((_, pos) => { costT[pos] = addS(costT[pos], catT[pos]); costA[pos] = addS(costA[pos], catA[pos]); });
      }

      const subCls = cat === 'Revenue'
        ? 'bg-emerald-50 border-y border-emerald-200 text-emerald-950'
        : (cat === 'Other BU (CF-Only)' ? 'bg-amber-50 border-y border-amber-200 text-amber-950' : 'bg-slate-100 border-y border-slate-200 text-slate-900');
      const subStickyBg = cat === 'Revenue' ? 'bg-emerald-50' : (cat === 'Other BU (CF-Only)' ? 'bg-amber-50' : 'bg-slate-100');

      bodyRows += `<tr class="${subCls} font-bold text-xs">
        <td class="px-4 py-2 sticky-col ${subStickyBg} whitespace-nowrap">Total ${cat}</td>
        ${isSplit
          ? renderTriple(catFy)
          : `<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(catFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit
          ? renderTriple(catT[pos]) + renderTriple(catA[pos])
          : `<td class="px-2.5 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(catT[pos].eq)}</td><td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(catA[pos].eq)}</td>`).join('')}
      </tr>`;
    });

    bodyRows += `
      <tr class="bg-rose-50 font-bold text-xs border-y border-rose-200 text-rose-950">
        <td class="px-4 py-2.5 sticky-col bg-rose-50 whitespace-nowrap">TOTAL COST</td>
        ${isSplit
          ? renderTriple(costFy)
          : `<td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmt(costFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit
          ? renderTriple(costT[pos]) + renderTriple(costA[pos])
          : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-rose-200">${CalcModule.fmt(costT[pos].eq)}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmt(costA[pos].eq)}</td>`).join('')}
      </tr>
      <tr class="bg-[#0f172a] text-white font-bold text-xs">
        <td class="px-4 py-2.5 sticky-col bg-[#0f172a] whitespace-nowrap">PROFIT / (LOSS)</td>
        ${isSplit
          ? renderTriple(subS(revFy, costFy), true, 'bg-[#0f172a] text-white border-slate-700')
          : `<td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revFy.eq - costFy.eq)}</td>`}
        ${mIdxs.map((_, pos) => isSplit
          ? renderTriple(subS(revT[pos], costT[pos]), true, 'bg-[#0f172a] text-white border-slate-700') + renderTriple(subS(revA[pos], costA[pos]), true, 'bg-[#0f172a] text-white border-slate-700')
          : `<td class="px-2.5 py-2.5 text-right tabular-nums border-l border-slate-700">${CalcModule.fmtParen(revT[pos].eq - costT[pos].eq)}</td><td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmtParen(revA[pos].eq - costA[pos].eq)}</td>`).join('')}
      </tr>`;

    const theadHtml = isSplit
      ? `<tr>
          <th rowspan="3" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th>
          <th colspan="3" rowspan="2" class="px-2 py-1.5 text-center bg-[#0f172a] border-l border-slate-600">FY2027 Target</th>
          ${mIdxs.map(m => `<th colspan="6" class="px-2 py-1.5 text-center border-l-2 border-blue-400">${ConfigModule.MONTHS[m]}</th>`).join('')}
        </tr>
        <tr class="bg-[#172554]">
          ${mIdxs.map(() => `<th colspan="3" class="px-2 py-1 text-center border-l-2 border-blue-400">Target</th><th colspan="3" class="px-2 py-1 text-center border-l border-blue-700">Actual</th>`).join('')}
        </tr>
        <tr class="bg-[#172554] text-[10px]">
          <th class="px-2 py-1 text-right border-l border-slate-600 bg-[#0f172a]">MMK</th><th class="px-2 py-1 text-right bg-[#0f172a]">THB</th><th class="px-2 py-1 text-right bg-[#0f172a]">Eq. (MMK)</th>
          ${mIdxs.map(() => `<th class="px-2 py-1 text-right border-l-2 border-blue-400">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th><th class="px-2 py-1 text-right border-l border-blue-700">MMK</th><th class="px-2 py-1 text-right">THB</th><th class="px-2 py-1 text-right">Eq. (MMK)</th>`).join('')}
        </tr>`
      : `<tr><th rowspan="2" class="px-4 py-2 sticky-col bg-[#1e3a8a]">Description</th><th rowspan="2" class="px-3 py-2 text-right bg-[#0f172a]">FY2027 Target</th>${mIdxs.map(m => `<th colspan="2" class="px-2.5 py-1.5 text-center border-l border-blue-700">${ConfigModule.MONTHS[m]}</th>`).join('')}</tr>
         <tr class="bg-[#172554]">${mIdxs.map(() => `<th class="px-2.5 py-1 text-right border-l border-blue-800">Target</th><th class="px-2.5 py-1 text-right">Actual</th>`).join('')}</tr>`;

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold">${isMya ? 'FY.27.SNV.Mya (MMK)' : 'FY.27.SNV.Thai (THB)'}</h2>
            <p class="text-xs text-slate-300">FY2027 Target Goal &amp; Monthly Target vs Actual (${isSplit ? 'Split MMK / THB + Eq. MMK' : ccy})</p>
          </div>
          ${isMya ? `
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button class="bs-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'split' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-c="split">Split (MMK / THB)</button>
                <button class="bs-ccy px-2.5 py-1 rounded-lg text-xs font-semibold ${ccyMode === 'mmk' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-c="mmk">MMK Equivalent</button>
              </div>
              <div class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'ALL' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-fx="ALL">All</button>
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'ORIG' ? 'bg-[#c5a059] text-[#0f172a]' : 'text-slate-200 hover:bg-slate-700'}" data-fx="ORIG">MMK Only</button>
                <button class="bs-fx px-2.5 py-1 rounded-lg text-xs font-semibold ${fxFilter === 'CONV' ? 'bg-teal-600 text-white' : 'text-slate-200 hover:bg-slate-700'}" data-fx="CONV">THB→MMK</button>
              </div>
            </div>` : ''}
        </div>
        <div class="px-5 py-3 bg-slate-50 border-b border-slate-200">${CalcModule.buildPeriodBar('bs', mIdxs)}</div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white">${theadHtml}</thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>`;

    const allBtn = root.querySelector('.bs-all');
    if (allBtn) allBtn.onclick = () => { ui.myaMonths = [0,1,2,3,4,5,6,7,8,9,10,11]; rerender(); };
    root.querySelectorAll('.bs-per').forEach(btn => { btn.onclick = () => { ui.myaMonths = CalcModule.toggleMonth(ui.myaMonths, parseInt(btn.getAttribute('data-p'), 10)); rerender(); }; });
    root.querySelectorAll('.bs-fx').forEach(btn => { btn.onclick = () => { ui.myaFxFilter = btn.getAttribute('data-fx'); rerender(); }; });
    root.querySelectorAll('.bs-ccy').forEach(btn => { btn.onclick = () => { ui.myaCcyMode = btn.getAttribute('data-c'); rerender(); }; });
  },

  renderCF(root, state, ui, rerender) {
    const reg = ui.cfRegion, fx = state.settings.estimateFx, unit = reg === 'THB' ? 'THB' : 'MMK';
    const cfItems = state.budgetItems.filter(it => {
      if (it.category === 'Shared Supporting (50:50)') return false;
      if (reg === 'MMK' && it.ccy !== 'MMK') return false;
      if (reg === 'THB' && it.ccy !== 'THB') return false;
      return true;
    });
    const itemMonthly = it => it.targets.map(v => (reg === 'CONSOLIDATED' && it.ccy === 'THB') ? (Number(v) || 0) * fx : (Number(v) || 0));

    const cashIn = Array(12).fill(0);
    const inRowsHtml = cfItems.filter(it => it.category === 'Revenue').map(it => {
      const mArr = itemMonthly(it);
      mArr.forEach((v, i) => cashIn[i] += v);
      return `<tr class="border-b hover:bg-slate-50 text-xs"><td class="px-4 py-1.5 sticky-col bg-white whitespace-nowrap"><span class="bg-slate-200 px-1.5 py-0.5 rounded font-mono mr-1.5 text-[11px]">${it.code}</span>${it.bu_id} — ${it.desc}</td>${mArr.map(v => `<td class="px-2.5 py-1.5 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(mArr.reduce((a,b)=>a+b,0))}</td></tr>`;
    }).join('');

    const cashOut = Array(12).fill(0);
    let outRowsHtml = '';
    ['Direct Cost (COGS)', 'HR Costs', 'Operating Expense', 'Other BU (CF-Only)'].forEach(cat => {
      const cItems = cfItems.filter(it => it.category === cat);
      if (!cItems.length) return;
      const catSum = Array(12).fill(0);
      cItems.forEach(it => itemMonthly(it).forEach((v, i) => { catSum[i] += v; cashOut[i] += v; }));
      outRowsHtml += `<tr class="border-b hover:bg-slate-50 text-xs"><td class="px-4 py-1.5 sticky-col bg-white font-medium">${cat}</td>${catSum.map(v => `<td class="px-2.5 py-1.5 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-1.5 text-right tabular-nums font-semibold bg-slate-50">${CalcModule.fmt(catSum.reduce((a,b)=>a+b,0))}</td></tr>`;
    });

    const openBal = reg === 'THB' ? Number(state.settings.openingCashTHB) || 0 : reg === 'MMK' ? Number(state.settings.openingCashMMK) || 0 : (Number(state.settings.openingCashMMK) || 0) + (Number(state.settings.openingCashTHB) || 0) * fx;
    const openArr = [], net = [], close = [];
    let run = openBal;
    for (let i = 0; i < 12; i++) { openArr.push(run); net.push(cashIn[i] - cashOut[i]); run += net[i]; close.push(run); }

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="bg-[#0f172a] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
          <div><h2 class="text-lg font-bold">CF.27.Mya&amp;Thai — Detailed Cash Flow Statement (${unit})</h2><p class="text-xs text-slate-300">Opening Balance: ${CalcModule.fmt(openBal)} ${unit} | FX Rate: ${fx} MMK/THB</p></div>
          <div class="flex gap-1.5">${['CONSOLIDATED','MMK','THB'].map(r => `<button class="cf-reg px-3 py-1 rounded-lg text-xs border font-semibold ${reg === r ? 'bg-[#c5a059] text-[#0f172a] border-[#c5a059]' : 'bg-slate-800 text-slate-200 border-slate-700'}" data-r="${r}">${r}</button>`).join('')}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#1e3a8a] text-white"><tr><th class="px-4 py-2.5 sticky-col bg-[#1e3a8a]">Description</th>${ConfigModule.MONTHS.map(m => `<th class="px-2.5 py-2.5 text-right">${m}</th>`).join('')}<th class="px-3 py-2.5 text-right bg-[#0f172a]">FY2027</th></tr></thead>
            <tbody>
              <tr class="border-b bg-blue-50 font-bold text-slate-800"><td class="px-4 py-2 sticky-col bg-blue-50">Opening Cash Balance</td>${openArr.map(v => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(openBal)}</td></tr>
              <tr class="bg-emerald-50/60 font-bold text-emerald-900 uppercase tracking-wider text-[11px]"><td colspan="14" class="px-4 py-1.5">Cash Receipts (Inflows)</td></tr>
              ${inRowsHtml}
              <tr class="border-y border-emerald-200 bg-emerald-50 font-bold text-emerald-950"><td class="px-4 py-2 sticky-col bg-emerald-50">Total Cash Receipts</td>${cashIn.map(v => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(cashIn.reduce((a,b)=>a+b,0))}</td></tr>
              <tr class="bg-rose-50/60 font-bold text-rose-900 uppercase tracking-wider text-[11px]"><td colspan="14" class="px-4 py-1.5">Cash Payments (Outflows)</td></tr>
              ${outRowsHtml}
              <tr class="border-y border-rose-200 bg-rose-50 font-bold text-rose-950"><td class="px-4 py-2 sticky-col bg-rose-50">Total Cash Payments</td>${cashOut.map(v => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmt(cashOut.reduce((a,b)=>a+b,0))}</td></tr>
              <tr class="border-b bg-slate-100 font-bold"><td class="px-4 py-2 sticky-col bg-slate-100">Net Cash Flow</td>${net.map(v => `<td class="px-2.5 py-2 text-right tabular-nums">${CalcModule.fmtParen(v)}</td>`).join('')}<td class="px-3 py-2 text-right tabular-nums">${CalcModule.fmtParen(net.reduce((a,b)=>a+b,0))}</td></tr>
              <tr class="bg-[#0f172a] text-white font-bold"><td class="px-4 py-2.5 sticky-col bg-[#0f172a]">Closing Cash Balance</td>${close.map(v => `<td class="px-2.5 py-2.5 text-right tabular-nums">${CalcModule.fmt(v)}</td>`).join('')}<td class="px-3 py-2.5 text-right tabular-nums">${CalcModule.fmt(close[11])}</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    root.querySelectorAll('.cf-reg').forEach(btn => { btn.onclick = () => { ui.cfRegion = btn.getAttribute('data-r'); rerender(); }; });
  },

  renderHR(root, state, ui, rerender) {
    const mIdxs = ui.hrMonths.length ? ui.hrMonths : [0,1,2];
    const buList = ui.hrBU === 'ALL' ? ['BPO','CS','KIBO','SUP','CJ','HOLD'] : [ui.hrBU];
    const colSpan = 2 + mIdxs.length * 4;

    const buildEmpMap = rows => {
      const empMap = {};
      rows.forEach(r => {
        const key = r.name + '|' + r.ccy;
        if (!empMap[key]) empMap[key] = { name: r.name, ccy: r.ccy, sal: Array(12).fill(0), acc: Array(12).fill(0), oth: Array(12).fill(0) };
        for (let i = 0; i < 12; i++) {
          if (r.comp === 'Basic salary' || r.comp === 'Director Payment' || r.comp === 'Freelance teacher') empMap[key].sal[i] += r.monthly[i];
          else if (r.comp === 'Accommodation' || r.comp === 'Employee accommodation') empMap[key].acc[i] += r.monthly[i];
          else empMap[key].oth[i] += r.monthly[i];
        }
      });
      return Object.values(empMap);
    };

    const grandSal = Array(12).fill(0), grandAcc = Array(12).fill(0), grandOth = Array(12).fill(0);
    let body = '';

    buList.forEach(buCode => {
      const buRows = state.hrRows.filter(r => r.bu_id === buCode && (ui.hrCCY === 'ALL' || r.ccy === ui.hrCCY));
      if (!buRows.length) return;
      const emps = buildEmpMap(buRows);
      if (ui.hrBU === 'ALL') body += `<tr class="bg-blue-50/90 font-bold text-slate-900 border-y border-blue-200"><td colspan="${colSpan}" class="px-3 py-1.5 text-xs uppercase tracking-wider sticky-col bg-blue-50/90">BU: ${buCode} (${emps.length} employees)</td></tr>`;
      const buSal = Array(12).fill(0), buAcc = Array(12).fill(0), buOth = Array(12).fill(0);

      emps.forEach(e => {
        for (let i = 0; i < 12; i++) { buSal[i] += e.sal[i]; buAcc[i] += e.acc[i]; buOth[i] += e.oth[i]; grandSal[i] += e.sal[i]; grandAcc[i] += e.acc[i]; grandOth[i] += e.oth[i]; }
        body += `<tr class="border-b hover:bg-slate-50 text-xs">
          <td class="px-3 py-2 sticky-col bg-white font-semibold">${e.name}</td><td class="px-2 py-2 text-center text-slate-500">${e.ccy}</td>
          ${mIdxs.map(m => {
            const tot = e.sal[m] + e.acc[m] + e.oth[m];
            const salCls = (m > 0 && e.sal[m] > e.sal[m-1]) ? 'bg-emerald-100 text-emerald-800 font-bold' : '';
            return `<td class="px-2 py-2 text-right tabular-nums border-l border-slate-100 ${salCls}">${CalcModule.fmt(e.sal[m])}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(e.acc[m])}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(e.oth[m])}</td><td class="px-2 py-2 text-right tabular-nums font-bold bg-blue-50/60">${CalcModule.fmt(tot)}</td>`;
          }).join('')}
        </tr>`;
      });

      body += `<tr class="bg-slate-100 font-bold text-xs border-y border-slate-300">
        <td class="px-3 py-2 sticky-col bg-slate-100">Total ${buCode}</td><td class="px-2 py-2 text-center text-slate-500">${ui.hrCCY === 'ALL' ? 'MIX' : ui.hrCCY}</td>
        ${mIdxs.map(m => `<td class="px-2 py-2 text-right tabular-nums border-l border-slate-200">${CalcModule.fmt(buSal[m])}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(buAcc[m])}</td><td class="px-2 py-2 text-right tabular-nums">${CalcModule.fmt(buOth[m])}</td><td class="px-2 py-2 text-right tabular-nums bg-slate-200/70">${CalcModule.fmt(buSal[m]+buAcc[m]+buOth[m])}</td>`).join('')}
      </tr>`;
    });

    if (ui.hrBU === 'ALL') {
      body += `<tr class="bg-[#0f172a] text-white font-bold text-xs">
        <td class="px-3 py-2.5 sticky-col bg-[#0f172a]">GRAND TOTAL (ALL BUs)</td><td class="px-2 py-2.5 text-center">${ui.hrCCY === 'ALL' ? 'MIX' : ui.hrCCY}</td>
        ${mIdxs.map(m => `<td class="px-2 py-2.5 text-right tabular-nums border-l border-slate-700">${CalcModule.fmt(grandSal[m])}</td><td class="px-2 py-2.5 text-right tabular-nums">${CalcModule.fmt(grandAcc[m])}</td><td class="px-2 py-2.5 text-right tabular-nums">${CalcModule.fmt(grandOth[m])}</td><td class="px-2 py-2.5 text-right tabular-nums bg-[#1e293b]">${CalcModule.fmt(grandSal[m]+grandAcc[m]+grandOth[m])}</td>`).join('')}
      </tr>`;
    }

    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-[#0f172a]">HR Cost by Name (56 Exact Rows)</h2>
            <div class="flex flex-wrap gap-1.5">
              ${['ALL','BPO','CS','KIBO','SUP','CJ','HOLD'].map(b => `<button class="hr-bu px-2.5 py-1 rounded-lg text-xs border font-semibold ${ui.hrBU === b ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white text-slate-700 border-slate-300'}" data-b="${b}">${b}</button>`).join('')}
              <select id="hr-ccy" class="ml-2 px-2 py-1 rounded-lg text-xs border border-slate-300 bg-white">
                <option value="ALL" ${ui.hrCCY==='ALL'?'selected':''}>All CCY</option><option value="MMK" ${ui.hrCCY==='MMK'?'selected':''}>MMK</option><option value="THB" ${ui.hrCCY==='THB'?'selected':''}>THB</option>
              </select>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5"><span class="text-xs font-semibold text-slate-500 mr-1">လရွေးချယ်ရန်:</span>${ConfigModule.MONTHS.map((m, i) => `<button class="hr-m px-2 py-1 rounded-lg text-xs border ${mIdxs.includes(i) ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-white text-slate-700 border-slate-300'}" data-m="${i}">${m}</button>`).join('')}</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-[#0f172a] text-white text-xs">
              <tr><th rowspan="2" class="px-3 py-2 sticky-col bg-[#0f172a]">Employee</th><th rowspan="2" class="px-2 py-2 text-center">CCY</th>${mIdxs.map(m => `<th colspan="4" class="px-2 py-1.5 text-center border-l border-slate-700">${ConfigModule.MONTHS[m]} 2027</th>`).join('')}</tr>
              <tr class="bg-[#1e293b]">${mIdxs.map(() => `<th class="px-2 py-1 text-right border-l border-slate-700">Salary</th><th class="px-2 py-1 text-right">Accom.</th><th class="px-2 py-1 text-right">SS/Other</th><th class="px-2 py-1 text-right">Total</th>`).join('')}</tr>
            </thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.hr-bu').forEach(btn => { btn.onclick = () => { ui.hrBU = btn.getAttribute('data-b'); rerender(); }; });
    document.getElementById('hr-ccy').onchange = e => { ui.hrCCY = e.target.value; rerender(); };
    root.querySelectorAll('.hr-m').forEach(btn => { btn.onclick = () => { ui.hrMonths = CalcModule.toggleMonth(ui.hrMonths, parseInt(btn.getAttribute('data-m'), 10)); rerender(); }; });
  },

  renderInputActual(root, state, ui, rerender, saveAndToast) {
    const items = state.budgetItems.filter(it => it.bu_id === ui.inputBU);
    const m = ui.inputMonth;
    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-lg font-bold text-[#0f172a]">လချုပ် Actual ထည့်သွင်းရန် (${ConfigModule.MONTHS[m]} 2027)</h2>
          <div class="flex items-center gap-2">
            <select id="in-bu" class="px-3 py-1.5 rounded-lg text-xs border border-slate-300 bg-white font-semibold">${['CS','BPO','KIBO','HOLD','CJ'].map(b => `<option value="${b}" ${ui.inputBU===b?'selected':''}>${b}</option>`).join('')}</select>
            <select id="in-m" class="px-3 py-1.5 rounded-lg text-xs border border-slate-300 bg-white font-semibold">${ConfigModule.MONTHS.map((mn, i) => `<option value="${i}" ${m===i?'selected':''}>${mn} 2027</option>`).join('')}</select>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#0f172a] text-white"><tr><th class="px-4 py-2.5">Code</th><th class="px-4 py-2.5">Description</th><th class="px-4 py-2.5 text-center">CCY</th><th class="px-4 py-2.5 text-right">Target (${ConfigModule.MONTHS[m]})</th><th class="px-4 py-2.5 text-right">Actual Input (${ConfigModule.MONTHS[m]})</th></tr></thead>
            <tbody>
              ${items.map(it => `<tr class="border-b"><td class="px-4 py-2 font-mono">${it.code}</td><td class="px-4 py-2">${it.desc}</td><td class="px-4 py-2 text-center">${it.ccy}</td><td class="px-4 py-2 text-right tabular-nums">${CalcModule.fmt(it.targets[m])}</td><td class="px-4 py-2 text-right"><input type="number" class="in-act input-amber px-2.5 py-1 rounded-lg w-36 text-right tabular-nums" data-id="${it.id}" value="${it.actuals[m] || 0}" /></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="px-5 py-3 bg-slate-50 border-t flex justify-end"><button id="btn-save-act" class="px-4 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800">သိမ်းဆည်းမည်</button></div>
      </div>`;
    document.getElementById('in-bu').onchange = e => { ui.inputBU = e.target.value; rerender(); };
    document.getElementById('in-m').onchange = e => { ui.inputMonth = parseInt(e.target.value, 10); rerender(); };
    document.getElementById('btn-save-act').onclick = () => {
      root.querySelectorAll('.in-act').forEach(inp => {
        const it = state.budgetItems.find(x => x.id === inp.getAttribute('data-id'));
        if (it) it.actuals[m] = Number(inp.value) || 0;
      });
      saveAndToast('Actual ဒေတာများ သိမ်းဆည်းပြီးပါပြီ။');
    };
  },

  renderInputHR(root, state, saveAndToast) {
    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 class="text-lg font-bold text-[#0f172a]">HR Roster ပြင်ဆင်ရန်</h2>
          <button id="btn-save-hr" class="px-4 py-1.5 rounded-xl bg-[#0f172a] text-white text-xs font-bold">သိမ်းဆည်းမည်</button>
        </div>
        <div class="overflow-x-auto max-h-[65vh]">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-[#0f172a] text-white sticky top-0"><tr><th class="px-3 py-2">BU</th><th class="px-3 py-2">Employee Name</th><th class="px-3 py-2">Component</th><th class="px-3 py-2">CCY</th><th class="px-3 py-2 text-right">Jan</th><th class="px-3 py-2 text-right">Feb</th></tr></thead>
            <tbody>
              ${state.hrRows.map(r => `<tr class="border-b"><td class="px-3 py-1.5 font-semibold">${r.bu_id}</td><td class="px-3 py-1.5"><input type="text" class="hr-name input-amber px-2 py-1 rounded w-48" data-id="${r.id}" value="${r.name}" /></td><td class="px-3 py-1.5">${r.comp}</td><td class="px-3 py-1.5">${r.ccy}</td><td class="px-3 py-1.5 text-right"><input type="number" class="hr-m0 input-amber px-2 py-1 rounded w-28 text-right tabular-nums" data-id="${r.id}" value="${r.monthly[0]}" /></td><td class="px-3 py-1.5 text-right"><input type="number" class="hr-m1 input-amber px-2 py-1 rounded w-28 text-right tabular-nums" data-id="${r.id}" value="${r.monthly[1]}" /></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    document.getElementById('btn-save-hr').onclick = () => {
      root.querySelectorAll('.hr-name').forEach(inp => { const r = state.hrRows.find(x => x.id === inp.getAttribute('data-id')); if (r) r.name = inp.value.trim() || r.name; });
      root.querySelectorAll('.hr-m0').forEach(inp => { const r = state.hrRows.find(x => x.id === inp.getAttribute('data-id')); if (r) r.monthly[0] = Number(inp.value) || 0; });
      root.querySelectorAll('.hr-m1').forEach(inp => { const r = state.hrRows.find(x => x.id === inp.getAttribute('data-id')); if (r) r.monthly[1] = Number(inp.value) || 0; });
      saveAndToast('HR Roster ပြင်ဆင်ချက်များ သိမ်းဆည်းပြီးပါပြီ။');
    };
  },

  renderSettings(root, state, saveAndToast, resetApp) {
    if (!state.users || typeof state.users !== 'object') {
      state.users = { ...ConfigModule.USERS };
    }
    const userEntries = Object.entries(state.users);
    root.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <h2 class="text-lg font-bold text-[#0f172a]">Settings — FX Rates, Opening Balance &amp; Users</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-slate-50 border"><label class="block text-xs font-bold text-slate-600 mb-1">Estimate FX (Fixed MMK/THB)</label><input id="set-efx" type="number" class="w-full px-3 py-2 rounded-lg border bg-slate-100 tabular-nums" value="${state.settings.estimateFx}" readonly /></div>
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200"><label class="block text-xs font-bold text-amber-800 mb-1">Opening Cash Balance (MMK)</label><input id="set-op-mmk" type="number" class="input-amber w-full px-3 py-2 rounded-lg tabular-nums" value="${state.settings.openingCashMMK}" /></div>
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200"><label class="block text-xs font-bold text-amber-800 mb-1">Opening Cash Balance (THB)</label><input id="set-op-thb" type="number" class="input-amber w-full px-3 py-2 rounded-lg tabular-nums" value="${state.settings.openingCashTHB}" /></div>
        </div>
        <div>
          <h3 class="text-sm font-bold text-slate-700 mb-2">Actual Dynamic FX Rate (MMK per THB) by Month</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            ${ConfigModule.MONTHS.map((m, i) => `<div><label class="block text-xs text-slate-500 mb-1">${m}</label><input type="number" class="set-afx input-amber w-full px-2 py-1.5 rounded-lg text-xs text-right tabular-nums" data-i="${i}" value="${state.settings.actualFx[i]}" /></div>`).join('')}
          </div>
        </div>

        <div class="pt-5 border-t border-slate-200 space-y-4">
          <div>
            <h3 class="text-sm font-bold text-[#0f172a]">👤 User Management (အသုံးပြုသူ စီမံခန့်ခွဲမှု)</h3>
            <p class="text-xs text-slate-500 mt-0.5">အသုံးပြုသူအသစ် ထပ်တိုးခြင်း၊ Password ပြောင်းခြင်းနှင့် ဖျက်ခြင်းများကို ဤနေရာမှ ပြုလုပ်နိုင်ပါသည်။</p>
          </div>
          <div class="overflow-x-auto border border-slate-200 rounded-xl">
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-[#0f172a] text-white">
                <tr><th class="px-4 py-2.5">Username</th><th class="px-4 py-2.5">Password</th><th class="px-4 py-2.5 text-right">Action</th></tr>
              </thead>
              <tbody>
                ${userEntries.map(([u, p]) => `
                  <tr class="border-b hover:bg-slate-50">
                    <td class="px-4 py-2 font-bold text-slate-800">${u}</td>
                    <td class="px-4 py-2"><input type="text" class="usr-pass input-amber px-2.5 py-1 rounded-lg w-48 font-mono" data-user="${u}" value="${p}" /></td>
                    <td class="px-4 py-2 text-right"><button class="usr-del px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold" data-user="${u}">ဖျက်မည်</button></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="flex flex-wrap items-end gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div><label class="block text-[11px] font-bold text-slate-600 mb-1">Username အသစ်</label><input id="new-usr-name" type="text" placeholder="ဥပမာ - kyaw" class="input-amber px-3 py-1.5 rounded-lg text-xs w-40" /></div>
            <div><label class="block text-[11px] font-bold text-slate-600 mb-1">Password အသစ်</label><input id="new-usr-pass" type="text" placeholder="Password ထည့်ပါ" class="input-amber px-3 py-1.5 rounded-lg text-xs w-40" /></div>
            <button id="btn-add-usr" class="px-4 py-1.5 rounded-lg bg-[#1e3a8a] text-white text-xs font-bold hover:bg-blue-800">+ User ထပ်တိုးမည်</button>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t">
          <button id="btn-reset" class="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold hover:bg-rose-50">မူရင်း Seed Data ပြန်ထားမည် (Reset)</button>
          <button id="btn-save-set" class="px-5 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800">Settings &amp; Users သိမ်းဆည်းမည်</button>
        </div>
      </div>`;

    document.getElementById('btn-add-usr').onclick = () => {
      const uname = document.getElementById('new-usr-name').value.trim().toLowerCase();
      const upass = document.getElementById('new-usr-pass').value.trim();
      if (!uname || !upass) { AppModule.showToast('Username နှင့် Password ၂ ခုလုံး ဖြည့်ပေးပါ။'); return; }
      state.users[uname] = upass;
      saveAndToast(`User "${uname}" ထပ်တိုးပြီးပါပြီ။`);
      AppModule.render();
    };
    root.querySelectorAll('.usr-del').forEach(btn => {
      btn.onclick = () => {
        const u = btn.getAttribute('data-user');
        if (Object.keys(state.users).length <= 1) { AppModule.showToast('အနည်းဆုံး User (၁) ဦး ကျန်ရှိရပါမည်။'); return; }
        delete state.users[u];
        saveAndToast(`User "${u}" ကို ဖျက်ပြီးပါပြီ။`);
        AppModule.render();
      };
    });
    document.getElementById('btn-save-set').onclick = () => {
      state.settings.openingCashMMK = Number(document.getElementById('set-op-mmk').value) || 0;
      state.settings.openingCashTHB = Number(document.getElementById('set-op-thb').value) || 0;
      root.querySelectorAll('.set-afx').forEach(inp => { state.settings.actualFx[parseInt(inp.getAttribute('data-i'), 10)] = Number(inp.value) || 160; });
      root.querySelectorAll('.usr-pass').forEach(inp => { const u = inp.getAttribute('data-user'), p = inp.value.trim(); if (u && p) state.users[u] = p; });
      saveAndToast('Settings နှင့် Users အားလုံး သိမ်းဆည်းပြီးပါပြီ။');
    };
    document.getElementById('btn-reset').onclick = resetApp;
  }
};
