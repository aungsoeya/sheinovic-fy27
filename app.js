/**
 * app.js — Application Controller (Part 1 FY2027 Safe + Part 2 Monthly Ops Bridge)
 */
(function () {
  const state = {
    activeNav: 'overview',
    opsRole: 'super_admin',
    opsMonth: null,
    opsTab: 'mm_master',
    part1Actuals: {}
  };

  window.appState = state;

  function setActiveNavStyle(navKey) {
    document.querySelectorAll('#topNav .nav-tab').forEach((btn) => {
      const isActive = btn.dataset.nav === navKey;
      btn.classList.toggle('bg-sky-600', isActive);
      btn.classList.toggle('text-white', isActive);
      btn.classList.toggle('bg-slate-800', !isActive);
      btn.classList.toggle('text-slate-100', !isActive);
    });
  }

  function renderPart1(navKey) {
    const mainEl = document.getElementById('mainContent');
    const opsEl = document.getElementById('opsContainer');
    if (opsEl) opsEl.classList.add('hidden');
    if (!mainEl) return;
    mainEl.classList.remove('hidden');

    if (window.Views && typeof window.Views.render === 'function') {
      window.Views.render(mainEl, { ...state, nav: navKey });
      return;
    }

    if (navKey === 'reports' && typeof window.renderReports === 'function') {
      window.renderReports(mainEl, state);
      return;
    }
    if (navKey === 'notes' && typeof window.renderNotes === 'function') {
      window.renderNotes(mainEl, state);
      return;
    }
    if (navKey === 'input' && typeof window.renderDataInput === 'function') {
      window.renderDataInput(mainEl, state);
      return;
    }
    if (typeof window.renderOverview === 'function') {
      window.renderOverview(mainEl, state);
      return;
    }

    mainEl.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-700">
        FY2027 Executive Overview (Part 1) ready. Switch to <strong>Monthly Ops</strong> for Part 2.
      </div>
    `;
  }

  function renderMonthlyOps() {
    const mainEl = document.getElementById('mainContent');
    const opsContainer = document.getElementById('opsContainer') || mainEl;
    if (mainEl && opsContainer !== mainEl) mainEl.classList.add('hidden');
    if (opsContainer) opsContainer.classList.remove('hidden');

    if (window.OpsViewsModule && typeof window.OpsViewsModule.render === 'function') {
      window.OpsViewsModule.render(opsContainer, state);
    } else if (window.OpsViews && typeof window.OpsViews.renderMonthlyMaster === 'function') {
      window.OpsViews.renderMonthlyMaster(opsContainer, state);
    } else if (opsContainer) {
      opsContainer.innerHTML = `
        <div class="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl p-4 text-sm">
          OpsViewsModule မတွေ့ပါ။ <code>opsConfig.js</code>, <code>opsStorage.js</code>, <code>opsViews.js</code> load order ကို စစ်ဆေးပါ။
        </div>
      `;
    }
  }

  function renderApp() {
    setActiveNavStyle(state.activeNav);
    if (state.activeNav === 'monthly_ops') {
      renderMonthlyOps();
    } else {
      renderPart1(state.activeNav);
    }
  }

  function bindTopNav() {
    document.querySelectorAll('#topNav .nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeNav = btn.dataset.nav || 'overview';
        renderApp();
      });
    });

    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        if (typeof window.exportWorkbook === 'function') {
          window.exportWorkbook(state);
        } else {
          alert('Export function မချိတ်ဆက်ရသေးပါ။');
        }
      });
    }
  }

  window.AppController = {
    state,
    render: renderApp,
    openMonthlyOps: () => {
      state.activeNav = 'monthly_ops';
      renderApp();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    bindTopNav();
    renderApp();
  });
})();
