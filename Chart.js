<!DOCTYPE html>
<html lang="my">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SHEINOVIC (MM&amp;TH) | FY2027 ဘတ်ဂျက်နှင့် ငွေသားစီးဆင်းမှု</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Myanmar:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    body {
      font-family: 'Noto Sans Myanmar', 'Inter', sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
    }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .sticky-col { position: sticky; left: 0; z-index: 10; }
    /* Table scroll လုပ်ရင် ခေါင်းစဉ်တွေ (thead) အပေါ်မှာ ကပ်ကျန်နေစေရန် */
    .overflow-x-auto:has(> table) { max-height: 72vh; overflow-y: auto; }
    table { border-collapse: separate; border-spacing: 0; }
    thead { position: sticky; top: 0; z-index: 20; background-color: #1e3a8a; }
    thead tr { position: relative; }
    thead th { position: static; }
    thead th.sticky-col { position: sticky; left: 0; z-index: 30; }
    .nav-btn.active { background-color: #c5a059; color: #0f172a; font-weight: 700; }
    .input-amber { background-color: #fffbeb; border: 1px solid #fcd34d; }
    .input-amber:focus { outline: none; border-color: #c5a059; box-shadow: 0 0 0 2px rgba(197, 160, 89, 0.25); }
    ::-webkit-scrollbar { height: 7px; width: 7px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
  </style>
</head>
<body class="min-h-screen flex flex-col">

  <!-- Login Overlay Container -->
  <div id="login-screen" class="fixed inset-0 z-50 bg-[#0f172a] flex items-center justify-center p-4 hidden">
    <div class="bg-white rounded-2xl shadow-2xl border-2 border-[#c5a059] max-w-md w-full p-8 text-center">
      <div class="w-20 h-20 mx-auto rounded-2xl bg-[#0f172a] p-2 flex items-center justify-center shadow-lg mb-3 overflow-hidden border border-[#c5a059]/40">
        <img src="logo.jpg" alt="SHEINOVIC Logo" class="w-full h-full object-contain" />
      </div>
      <h2 class="text-lg font-bold text-[#0f172a]">SHEINOVIC (MM&amp;TH)</h2>
      <p class="text-xs text-slate-500">FY2027 ဘတ်ဂျက်နှင့် ငွေသားစီးဆင်းမှု စနစ်</p>
      <div class="mt-6 text-left space-y-3">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">အသုံးပြုသူအမည် (Username)</label>
          <input id="login-username" type="text" placeholder="ဥပမာ - admin, may, aung" class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-[#c5a059] focus:ring-2 focus:ring-[#c5a059]/30 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">စကားဝှက် (Password)</label>
          <div class="relative">
            <input id="login-password" type="password" placeholder="စကားဝှက်ထည့်ပါ" class="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-300 focus:outline-none focus:border-[#c5a059] focus:ring-2 focus:ring-[#c5a059]/30 text-sm" />
            <button type="button" id="btn-toggle-pw" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-sm select-none" title="Show/Hide Password">👁️</button>
          </div>
        </div>
        <p id="login-error" class="text-xs text-rose-600 mt-1 hidden">Username သို့မဟုတ် Password မှားယွင်းနေပါသည်။</p>
      </div>
      <button id="btn-login" class="mt-5 w-full py-2.5 rounded-xl bg-[#0f172a] text-white font-bold text-sm hover:bg-slate-800 transition shadow">
        ဝင်ရောက်မည် (Login)
      </button>
      <p class="text-[11px] text-slate-400 mt-4">အသုံးပြုသူအားလုံး တူညီသော Role ဖြင့် ကြည့်ရှု/ပြင်ဆင်နိုင်ပါသည်။</p>
    </div>
  </div>

  <!-- Main App Shell -->
  <div id="app-shell" class="min-h-screen flex flex-col hidden">
    <header class="bg-[#0f172a] text-white shadow-lg border-b-2 border-[#c5a059] sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl bg-black/90 p-1 flex items-center justify-center shadow border border-[#c5a059]/60 overflow-hidden shrink-0">
            <img src="logo.jpg" alt="SHEINOVIC Logo" class="w-full h-full object-contain" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold tracking-tight leading-snug">
              SHEINOVIC (MM&amp;TH) | FY2027<br />
              ဘတ်ဂျက်နှင့် ငွေသားစီးဆင်းမှု
            </h1>
            <p class="text-xs text-slate-300 mt-0.5">Executive Dashboard &bull; Estimate FX: 160 MMK/THB (Fixed) &bull; Actual FX: Dynamic</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl">
            <button id="group-overview" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition bg-[#c5a059] text-[#0f172a]">🏠 Executive Overview</button>
            <button id="group-dash" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition text-slate-200 hover:bg-slate-700">📊 Reports &amp; Budgets</button>
            <button id="btn-budget-notes" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition text-white hover:bg-slate-700 border border-amber-500/40">📌 Budget Notes &amp; Plans</button>
            <button id="group-input" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition text-slate-200 hover:bg-slate-700">✏️ Data Input (ထည့်သွင်းရန်)</button>
            <button id="btn-export-excel" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition bg-emerald-600 hover:bg-emerald-500 text-white">📥 Export Excel</button>
          </div>
          <div class="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl text-xs">
            <span id="cloud-status" class="text-[11px] font-semibold text-emerald-400">☁️ Cloud Synced</span>
            <span class="text-slate-600">|</span>
            <span id="active-user-badge" class="font-semibold text-amber-300">👤 -</span>
            <button id="btn-logout" class="text-slate-300 hover:text-white underline text-[11px] ml-1">ထွက်မည်</button>
          </div>
        </div>
      </div>
      <div class="bg-[#1e293b] border-t border-slate-700/60">
        <div class="max-w-7xl mx-auto px-4 py-2 flex flex-col gap-1.5" id="sub-nav-wrap">
          <div id="group-nav" class="flex items-center gap-2 overflow-x-auto"></div>
          <div id="sub-nav" class="flex items-center gap-2 overflow-x-auto"></div>
        </div>
      </div>
    </header>

    <!-- Live Sync Log Banner & Firebase Status Bar -->
    <div class="max-w-7xl w-full mx-auto px-4 pt-5 space-y-2.5">
      <div class="bg-[#0f172a] text-white rounded-2xl px-4 py-3 shadow-md border border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0 text-blue-300 text-base">
            🕒
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-bold text-slate-300 uppercase tracking-wide">နောက်ဆုံး: DATA UPDATE ပြုလုပ်ချက်</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Live Sync
              </span>
            </div>
            <p id="last-log-text" class="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
              FY2027 Budget ဒေတာများကို ချိတ်ဆက်ထားပါသည်
            </p>
          </div>
        </div>
        <div class="sm:text-right shrink-0 pl-12 sm:pl-0 flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
          <div>
            <div class="text-[10px] text-slate-400">Update ချိန်</div>
            <div id="last-log-time" class="text-xs font-mono font-semibold text-blue-300">—</div>
          </div>
          <button id="btn-open-log-history" class="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold text-amber-300 border border-slate-600 transition whitespace-nowrap">
            📋 History ကြည့်ရန်
          </button>
        </div>
      </div>

      <div class="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
        <div class="flex items-center gap-2 text-emerald-900 font-medium">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
          <span>Firebase Cloud Realtime Database: <strong class="font-mono">sheinovic-fy27</strong> (Connected &amp; Active)</span>
        </div>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-700 font-semibold text-[11px] w-fit">
          ☁️ Multi-Device Auto Sync
        </span>
      </div>
    </div>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 py-6" id="app-root"></main>

    <footer class="bg-white border-t border-slate-200 py-3 px-4 text-center text-xs text-slate-500">
      SHEINOVIC Myanmar &amp; Thailand &bull; FY2027 Budget &amp; Cash Flow Tracker &bull; Supporting 50:50 (BPO &amp; CS) &bull; Modular Storage: <span class="font-mono" id="footer-meta">snv_fy27_v6</span>
    </footer>
  </div>

  <div id="toast" class="fixed bottom-5 right-5 z-50 hidden bg-[#0f172a] text-white px-4 py-3 rounded-xl shadow-xl border border-[#c5a059] text-sm"></div>

  <!-- Activity Log History Modal -->
  <div id="log-history-modal" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 hidden">
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[82vh] flex flex-col overflow-hidden">
      <div class="bg-[#0f172a] text-white px-5 py-3.5 flex items-center justify-between border-b-2 border-[#c5a059]">
        <div>
          <h3 class="text-sm font-bold">📋 Activity Log History (ပြင်ဆင်မှု မှတ်တမ်းများ)</h3>
          <p class="text-[11px] text-slate-300">နောက်ဆုံး ပြင်ဆင်ခဲ့သော မှတ်တမ်း (၁၀၀) ကြောင်းအထိ ပြသထားပါသည်။</p>
        </div>
        <button id="btn-close-log-modal" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-sm">✕</button>
      </div>
      <div id="log-history-body" class="p-4 overflow-y-auto flex-1 bg-slate-50"></div>
    </div>
  </div>

  <!-- Firebase Cloud SDK (v11.6.1) -->
  <script type="module">
    import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
    import { getAuth, signInAnonymously, signInWithCustomToken } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
    import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
    window._CloudSDK = { initializeApp, getAuth, signInAnonymously, signInWithCustomToken, getFirestore, doc, setDoc, onSnapshot };
  </script>

  <!-- App Modules (Exact Load Order) -->
  <script src="config.js"></script>
  <script src="seedData.js"></script>
  <script src="storage.js"></script>
  <script src="calc.js"></script>
  <script src="views.js"></script>
  <script src="auth.js"></script>
  <script src="app.js"></script>
</body>
</html>
