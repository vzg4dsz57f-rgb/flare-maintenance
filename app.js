/**
 * Flare Maintenance App — Main PWA Controller (Step 3: Full Request Lifecycle)
 */

(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const FILES = window.FLARE_FILES;

  const WORKFLOW_ORDER = [
    'New', 'Under Review', 'Assigned',
    'Quotation Submitted', 'GS Review', 'Owner Approval',
    'In Progress', 'Completed', 'Confirmed', 'Closed'
  ];

  // Photos a new request can carry (the server allows the same number).
  const MAX_REQUEST_PHOTOS = 15;

  // The kitchen asks for kitchen equipment; every other branch for gym equipment (the server checks the same).
  const KITCHEN_BRANCH = 'BR-07';
  const KITCHEN_CAT = 'CAT-KITCHEN';
  const GYM_CAT = 'CAT-GYM';
  const GYM_TYPES = ['Rower', 'Ski Erg', 'Bike', 'Other'];
  const KITCHEN_TYPES = ['Fridge', 'Freezer', 'Oven', 'Cooker', 'Hood', 'Dishwasher', 'Blender', 'Other'];
  function categoriesForBranch(categories, branchId) {
    if (branchId !== KITCHEN_BRANCH) return categories.filter((c) => c.categoryId !== KITCHEN_CAT);
    const kitchenFirst = (c) => (c.categoryId === KITCHEN_CAT ? 0 : 1);
    return categories.filter((c) => c.categoryId !== GYM_CAT).sort((a, b) => kitchenFirst(a) - kitchenFirst(b));
  }
  function equipmentTypesFor(categoryId) { return categoryId === KITCHEN_CAT ? KITCHEN_TYPES : GYM_TYPES; }
  function eqLabel(categoryId, type) { return categoryId === KITCHEN_CAT ? I18N.tMap('kitchenTypes', type) : type; }

  const state = {
    session: API.getCachedSession(),
    loginUsers: [],
    selectedLoginUserId: '',
    pinBuffer: '',
    route: 'home', // 'home' | 'requests' | 'new' | 'detail'
    selectedRequestId: null,
    homeTab: 'inbox', // 'inbox' | 'all' | 'paid'
    // Finance's own search on its two tabs (dates are Kuwait days, YYYY-MM-DD).
    finFilter: { from: '', to: '', search: '' },
    // How a list of requests is split: by stage, or a section per technician.
    // Technician sections the person closed stay closed when the list is drawn again.
    closedTech: {},
    // Which tile of the waiting-for-payment box is open ('done', 'run' or none).
    payOpen: '',
    groupBy: (function () { try { const g = localStorage.getItem('flare-group-by'); return g === 'tech' || g === 'all' ? g : 'status'; } catch (e) { return 'status'; } })(),
    requests: [],
    actionRequiredCount: 0,
    storeActionCount: 0,
    cleaningActionCount: 0,
    cleaningToo: false,
    meta: { branches: [], categories: [], technicians: [] },
    currentDetail: null,
    filters: {
      search: '',
      branchId: '',
      status: '',
      categoryId: '',
      techId: '',
      priority: '',
      paymentStatus: '',
      dateFrom: '',
      dateTo: ''
    },
    newReqDraft: {
      branchId: '',
      categoryId: '',
      equipmentType: '',
      equipmentCode: '',
      priority: 'Normal',
      description: '',
      photos: []
    },
    busy: false
  };

  // --- Utilities ---
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, ms = 3000) {
    const el = document.getElementById('toast-root');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), ms);
  }

  /** Drive thumbnails: ask for a 400px image in grids; the full size is only loaded when a photo is opened. */
  function smallThumb(url) {
    return String(url || '').replace(/([?&]sz=w)\d+/, '$1' + '400');
  }

  function statusClass(status) {
    return 'badge-' + String(status || '').toLowerCase().replace(/\s+/g, '-');
  }

  function prioClass(prio) {
    return 'prio-' + String(prio || 'normal').toLowerCase();
  }

  function payClass(payStatus) {
    return 'pay-' + String(payStatus || 'not-required').toLowerCase().replace(/\s+/g, '-');
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString(I18N.lang === 'ar' ? 'ar-KW' : 'en-GB', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function formatKwd(val) {
    if (val === null || val === undefined || val === '') return '—';
    return Number(val).toFixed(3) + ' KWD';
  }

  function getUserDisplayName(userObj) {
    if (!userObj) return '';
    return I18N.lang === 'ar' ? (userObj.nameAr || userObj.nameEn) : (userObj.nameEn || userObj.nameAr);
  }

  function getOpenedByLabel(req) {
    const name = I18N.lang === 'ar' ? (req.createdByNameAr || req.createdByNameEn) : (req.createdByNameEn || req.createdByNameAr);
    const roleLabel = I18N.tMap('jobTitles', req.createdByRoleLabel) !== req.createdByRoleLabel
      ? I18N.tMap('jobTitles', req.createdByRoleLabel)
      : I18N.tMap('roles', req.createdByRoleLabel);
    return `${name} (${roleLabel})`;
  }

  // --- Modal System ---
  function openModal(htmlContent) {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `<div class="modal-card" onclick="event.stopPropagation()">${htmlContent}</div>`;
    modal.classList.remove('hidden');
    modal.onclick = () => closeModal();
  }

  function openLightbox(src) {
    const modal = document.getElementById('modal-root');
    modal.innerHTML = `<img src="${esc(src)}" class="lightbox-img" referrerpolicy="no-referrer" onclick="event.stopPropagation()" />`;
    modal.classList.remove('hidden');
    modal.onclick = () => closeModal();
  }

  function closeModal() {
    const modal = document.getElementById('modal-root');
    modal.classList.add('hidden');
    modal.innerHTML = '';
  }

  // Cleaning supervisors work on the cleaning supplies only. Purchasing has the store as well, and neither sees the maintenance requests.
  function isCleaner() { return !!state.session && ['Cleaning Supervisor', 'Purchasing Officer'].includes(state.session.role); }
  function isBuyer() { return !!state.session && state.session.role === 'Purchasing Officer'; }
  // A technician who also supervises the cleaning of some branches keeps every technician screen and gets the cleaning one beside them.
  function isBoth() { return !!state.session && ['Technician', 'Technician Supervisor'].includes(state.session.role) && !!state.cleaningToo; }
  // Finance opens the cleaning screen to look only: what was bought, and the report.
  function canClean() { return isCleaner() || isBoth() || (!!state.session && ['GS Manager', 'Finance', 'Owner'].includes(state.session.role)); }
  function noStore() { return !!state.session && (state.session.role === 'Engineer' || state.session.userId === 'USR-BR-07'); } // v72; v88: no store for Chef Yousef either
  function noReports() { return !!state.session && ['Technician', 'Technician Supervisor'].indexOf(state.session.role) !== -1; } // v77

  // --- Topbar & Bottom Nav ---
  function renderChrome() {
    const topTitle = document.getElementById('topbar-title');
    const topSub = document.getElementById('topbar-sub');
    const btnLang = document.getElementById('btn-lang-toggle');
    const btnLogout = document.getElementById('btn-logout');
    const btnCounter = document.getElementById('btn-action-counter');
    const lblNeedsAction = document.getElementById('lbl-needs-action');
    const counterNum = document.getElementById('action-counter-num');
    const nav = document.getElementById('bottom-nav');

    btnLang.textContent = I18N.t('langSwitch');
    btnLogout.textContent = I18N.t('logout');
    lblNeedsAction.textContent = I18N.t('needsAction');

    if (!state.session) {
      if (state.viewAs) { state.viewAs = null; API.setViewAs(''); }
      const vb0 = document.getElementById('viewas-bar'); if (vb0) vb0.remove();
      document.body.classList.remove('viewing-as');
      topTitle.textContent = I18N.t('appTitle');
      topSub.textContent = I18N.t('appSub');
      btnLogout.classList.add('hidden');
      document.getElementById('btn-change-pin').classList.add('hidden');
      document.getElementById('btn-notify').classList.add('hidden');
      btnCounter.classList.add('hidden');
      nav.classList.add('hidden');
      return;
    }

    // v71: a bar that names whose view this is, with a way out.
    let vb = document.getElementById('viewas-bar');
    if (state.viewAs) {
      if (!vb) {
        vb = document.createElement('div');
        vb.id = 'viewas-bar';
        vb.className = 'viewas-bar';
        const tb = document.getElementById('topbar');
        tb.parentNode.insertBefore(vb, tb.nextSibling);
      }
      vb.innerHTML = `<span class="viewas-txt">👁 ${esc(I18N.lang === 'ar' ? 'تشاهد البرنامج كما يراه' : 'Viewing the app as')} <strong>${esc(getUserDisplayName(state.session))}</strong> · ${esc(I18N.lang === 'ar' ? 'للمشاهدة فقط' : 'view only')}</span>
        <button type="button" id="btn-viewas-exit" class="btn btn-sm viewas-exit">${esc(I18N.lang === 'ar' ? 'خروج من العرض' : 'Leave this view')}</button>`;
      vb.querySelector('#btn-viewas-exit').onclick = endViewAs;
      document.body.classList.add('viewing-as');
    } else {
      if (vb) vb.remove();
      document.body.classList.remove('viewing-as');
    }

    topTitle.textContent = getUserDisplayName(state.session);
    lookTopbar(); // v84
    let sub = I18N.roleOf(state.session) + (isBoth() ? ' + ' + I18N.tMap('roles', 'Cleaning Supervisor') : '');
    if (state.session.role === 'Branch Responsible' && state.session.branches && state.session.branches.length > 0) {
      const bNames = state.session.branches.map((b) => I18N.localizedName(b)).join(' · ');
      const jt = state.session.jobTitle ? ` (${I18N.tMap('jobTitles', state.session.jobTitle)})` : '';
      sub = `${bNames}${jt}`;
    }
    topSub.textContent = sub;

    btnLogout.classList.toggle('hidden', !!state.viewAs);
    const btnPin = document.getElementById('btn-change-pin');
    btnPin.classList.toggle('hidden', !!state.viewAs);
    btnPin.title = I18N.t('changePin');
    btnPin.setAttribute('aria-label', I18N.t('changePin'));
    const btnNotify = document.getElementById('btn-notify');
    btnNotify.classList.toggle('hidden', !!state.viewAs);
    btnNotify.title = I18N.t('notifyBtn');
    btnNotify.setAttribute('aria-label', I18N.t('notifyBtn'));
    btnCounter.classList.remove('hidden');
    const cleaningOnly = isCleaner();
    const bellN = (cleaningOnly ? state.cleaningActionCount : state.actionRequiredCount) || 0;
    counterNum.textContent = String(bellN);
    counterNum.classList.toggle('hidden', !bellN); // v87: no "0" on the bell
    btnCounter.onclick = () => {
      if (cleaningOnly) { navigate('cleaning'); return; }
      state.homeTab = 'inbox';
      state.closedTech['who:me'] = false; // v96: the bell opens "Needs your action"
      navigate('home');
    };

    const role = state.session.role;
    const cleaningItem = { id: 'cleaning', icon: '🧹', label: I18N.t('cleaning'), badge: state.cleaningActionCount };
    const storeItem = { id: 'store', icon: '📦', label: I18N.t('store'), badge: state.storeActionCount };
    // v70: one Requests page replaces Home and Requests. Tabs in this order: Requests, dashboard, reports, store,
    // cleaning, wallets, admin; each role keeps only the tabs it had. Finance keeps its payment page first.
    let navItems;
    if (isBuyer()) navItems = [cleaningItem, storeItem];
    else if (cleaningOnly) navItems = [cleaningItem];
    else {
      const seesReports = ['GS Manager', 'Owner', 'Engineer', 'Technician Supervisor', 'Technician', 'Finance'].indexOf(role) !== -1;
      navItems = [];
      if (role === 'Finance') navItems.push({ id: 'home', icon: '💵', label: I18N.lang === 'ar' ? 'الدفع' : 'Payments' });
      navItems.push({ id: 'requests', icon: '📋', label: I18N.t('requests') });
      if (seesReports) {
        navItems.push({ id: 'dashboard', icon: '📊', label: I18N.lang === 'ar' ? 'المتابعة' : I18N.t('dashboard') });
        if (!noReports()) navItems.push({ id: 'reports', icon: '📑', label: I18N.t('reports') }); // v77: not for technicians
      }
      if (!noStore()) navItems.push(storeItem); // v72: no store for the engineer; v88: nor for Chef Yousef
      if (isBoth() || role === 'Finance' || role === 'GS Manager' || role === 'Owner') navItems.push(cleaningItem); // v72: owner sees cleaning, view only
      if (window.FLARE_WALLET && window.FLARE_WALLET.canSee(state.session)) navItems.push({ id: 'wallet', icon: '💼', label: window.FLARE_WALLET.label(state.session) }); // v65 wallets
      if (role === 'GS Manager') navItems.push({ id: 'admin', icon: '⚙️', label: I18N.t('admin') });
    }

    // v84: line icons; with more than four places, the first three show and the rest sit under More.
    const NAV_IC = { home: 'cash', requests: 'list', dashboard: 'grid', reports: 'chart', store: 'box', cleaning: 'spark', wallet: 'wallet', admin: 'gear' };
    const L = window.FLARE_LOOK;
    const shown = navItems.length > 4 ? navItems.slice(0, 3) : navItems;
    const rest = navItems.length > 4 ? navItems.slice(3) : [];
    const navBtn = (item) => `
      <button type="button" class="nav-item ${state.route === item.id ? 'active' : ''} ${item.disabled ? 'disabled-phase' : ''}" data-nav="${item.id}" data-disabled="${item.disabled ? '1' : '0'}">
        <span class="nav-icon">${L ? L.icon(NAV_IC[item.id] || 'grid', 22) : item.icon}${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}</span>
        <span class="nav-lbl">${esc(item.label)}</span>
      </button>`;
    nav.innerHTML = shown.map(navBtn).join('') + (rest.length ? `
      <button type="button" class="nav-item ${rest.some((i) => i.id === state.route) ? 'active' : ''}" data-nav-more="1" data-more-ids="${esc(rest.map((i) => i.id).join(','))}">
        <span class="nav-icon">${L.icon('more', 22)}${rest.some((i) => i.badge) ? '<span class="nav-badge nav-dot"></span>' : ''}</span>
        <span class="nav-lbl">${esc(I18N.lang === 'ar' ? 'المزيد' : 'More')}</span>
      </button>` : '');
    const moreBtn = nav.querySelector('[data-nav-more]');
    if (moreBtn) moreBtn.onclick = () => lookSheet(rest.map((item) => ({
      id: item.id, icon: NAV_IC[item.id] || 'grid', label: item.label, badge: item.badge, active: state.route === item.id,
      run: () => { if (item.disabled) { showToast(I18N.t('phase4Soon')); return; } navigate(item.id); }
    })));
    nav.classList.remove('hidden');

    nav.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.disabled === '1') {
          showToast(I18N.t('phase4Soon'));
          return;
        }
        navigate(btn.dataset.nav);
      };
    });
  }

  // --- Data Loaders ---
  async function loadLoginUsers() {
    if (!API.isConfigured()) return;
    const cachedUsers = API.cacheGet('loginUsers');
    if (cachedUsers && cachedUsers.length && !state.loginUsers.length) {
      state.loginUsers = cachedUsers;
      render();
    }
    try {
      const data = await API.call('loginUsers', {});
      state.loginUsers = data.users || [];
      API.cacheSet('loginUsers', state.loginUsers);
    } catch (e) {
      showToast(I18N.formatError(e.message));
    }
  }

  function hasActiveFilters() {
    return Object.keys(state.filters).some((k) => state.filters[k]);
  }

  function applyListData(data) {
    state.requests = data.requests || [];
    state.actionRequiredCount = data.actionRequiredCount || 0;
    if (data.storeActionCount !== undefined) state.storeActionCount = data.storeActionCount || 0;
    if (data.cleaningActionCount !== undefined) state.cleaningActionCount = data.cleaningActionCount || 0;
    if (data.cleaningToo !== undefined) state.cleaningToo = !!data.cleaningToo;
    state.meta = data.meta || { branches: [], categories: [], technicians: [] };
  }

  /** Show the last known list straight away (from this device) while the fresh one loads. */
  function hydrateRequestsFromCache() {
    if (!state.session || state.requests.length) return;
    const cached = API.cacheGet('list_' + state.session.userId);
    if (cached) applyListData(cached);
  }

  // v79: the list comes in two parts. Requests still in progress come first and show at once; finished ones
  // (closed, rejected, cancelled, with nothing left to pay or approve) follow straight after. Photo links are left
  // out of the list, because only the request page shows them. Counts and dashboards wait for the whole list.
  let listSeq = 0;
  let listReadyP = Promise.resolve();
  const DONE_ST = ['Closed', 'Confirmed', 'Rejected', 'Cancelled'];
  const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : (a.createdAt > b.createdAt ? -1 : 0));
  function saveListCache() {
    API.cacheSet('list_' + state.session.userId, { requests: state.requests.slice(0, 150), actionRequiredCount: state.actionRequiredCount, cleaningToo: state.cleaningToo, meta: state.meta });
  }
  function listReady() { return listReadyP; }
  async function loadDonePart(seq, openIds) {
    try {
      const d = await API.call('listRequests', { filters: {}, part: 'done', lite: true });
      if (seq !== listSeq || state.listIsFiltered || !state.session) return;
      const done = d.requests || [];
      const doneIds = new Set(done.map((r) => r.requestId));
      state.requests = state.requests.filter((r) => openIds.has(r.requestId) && !doneIds.has(r.requestId)).concat(done).sort(byNewest);
      state.listComplete = true;
      saveListCache();
      const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('#app-root') && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      const modalOpen = !document.getElementById('modal-root').classList.contains('hidden');
      if ((state.route === 'requests' || state.route === 'home') && !typing && !modalOpen) render();
      else renderChrome();
    } catch (e) { /* the finished requests stay as last known; the next refresh asks again */ }
  }
  async function refreshRequests(opts) {
    if (!state.session) return;
    const filtered = state.route === 'requests' && hasActiveFilters();
    // Moving between tabs within 20 seconds: reuse what we already have instead of asking the server again.
    if (opts && opts.soft && !filtered && !state.listIsFiltered && state.listFetchedAt && Date.now() - state.listFetchedAt < 20000) return;
    const seq = ++listSeq;
    try {
      const data = await API.call('listRequests', filtered ? { filters: state.filters, lite: true } : { filters: {}, part: 'open', lite: true });
      if (seq !== listSeq) return;
      let rest = null;
      if (!filtered && data.listPart === 'open') {
        const prev = state.listIsFiltered ? [] : state.requests;
        const openIds = new Set((data.requests || []).map((r) => r.requestId));
        data.requests = (data.requests || []).concat(prev.filter((r) => !openIds.has(r.requestId) && DONE_ST.includes(r.status))).sort(byNewest);
        rest = openIds;
      }
      applyListData(data);
      state.listIsFiltered = filtered;
      state.listComplete = filtered || !rest;
      if (!filtered) {
        state.listFetchedAt = Date.now();
        if (rest) listReadyP = loadDonePart(seq, rest); else { saveListCache(); listReadyP = Promise.resolve(); }
      }
      renderChrome();
    } catch (e) {
      if (e.message === 'UNAUTHORIZED' || e.message === 'SESSION_EXPIRED') {
        state.session = null;
        render();
      }
      showToast(I18N.formatError(e.message));
    }
  }

  const detailCache = {};

  async function loadDetail(requestId) {
    if (detailCache[requestId]) {
      state.currentDetail = detailCache[requestId];
      render();
    } else { // v79: show what the list already has straight away, without any button
      const s = (state.requests || []).find((r) => r.requestId === requestId);
      if (s && state.route === 'detail' && state.selectedRequestId === requestId) { state.currentDetail = { request: s, quotations: [], timeline: [], partial: true }; render(); }
    }
    try {
      const data = await API.call('getRequestDetail', { requestId }, { loader: !detailCache[requestId] }); // v89
      detailCache[requestId] = data;
      if (state.route !== 'detail' || state.selectedRequestId !== requestId) return;
      state.currentDetail = data;
      render();
    } catch (e) {
      showToast(I18N.formatError(e.message));
    }
  }

  // --- Navigation ---
  /** Opens the cleaning screen, also for a technician who got the second role after signing in. */
  async function openCleaning() {
    if (!canClean()) {
      hydrateRequestsFromCache();
      state.route = 'home';
      render();
      await refreshRequests();
    }
    if (canClean()) navigate('cleaning');
    else render();
  }

  // --- Keeping the place in a list (v57) ---
  // Before a request opens, the page it was opened from, its tab and the card are kept with how far down the page was.
  // Back (the button in the request, the phone's back button or a swipe) returns there, at the same card, and the late
  // refresh of the list keeps it there. If the request moved to another stage or is no longer listed, the page stays
  // where it was. A tap on the bottom menu still opens a page at the top.
  const PLACE_ROUTES = ['home', 'requests', 'store', 'dashboard', 'reports', 'admin', 'wallet'];
  let backPlace = null; // where the open request was opened from
  let restorePlace = null; // the place being kept after going back, until the person touches the screen
  let detailPushed = false; // opening the request added a step to the phone's back history
  let lastTapped = null; // the card that was tapped last, so a request listed twice comes back at the right one
  const REQ_ATTRS = ['data-req-id', 'data-open-req', 'data-o-req'];

  function scrollYNow() { return window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0; }
  function scrollToY(y) { try { window.scrollTo(0, Math.max(0, Math.round(y))); } catch (e) { /* old browser */ } }
  function reqIdOf(el) { for (const a of REQ_ATTRS) { const v = el.getAttribute(a); if (v) return v; } return ''; }
  function cardsFor(requestId) {
    const root = document.getElementById('app-root');
    if (!root || !requestId) return [];
    return Array.from(root.querySelectorAll(REQ_ATTRS.map((a) => '[' + a + ']').join(','))).filter((el) => reqIdOf(el) === requestId);
  }
  function groupOf(card) {
    const sec = card.closest('[data-tech-sec]');
    return sec ? sec.getAttribute('data-tech-sec') : '';
  }
  function statusOf(requestId) {
    const r = (state.requests || []).find((x) => x.requestId === requestId);
    return r ? r.status + '|' + (r.paymentStatus || '') : null;
  }
  function savePlace(requestId) {
    const cards = cardsFor(requestId);
    let idx = lastTapped ? cards.indexOf(lastTapped) : -1;
    if (idx === -1) idx = 0;
    const card = cards[idx] || null;
    backPlace = {
      route: state.route,
      homeTab: state.homeTab,
      requestId,
      idx,
      y: scrollYNow(),
      top: card ? card.getBoundingClientRect().top : null,
      group: card ? groupOf(card) : '',
      status: statusOf(requestId)
    };
  }
  function applyPlace() {
    const p = restorePlace;
    if (!p) return;
    if (Date.now() > p.until || state.route !== p.route) { restorePlace = null; return; }
    let y = p.y;
    const now = statusOf(p.requestId);
    const moved = p.status !== null && now !== null && now !== p.status;
    if (!moved && p.top !== null) {
      const cards = cardsFor(p.requestId).filter((c) => !c.closest('details:not([open])'));
      const card = cards[p.idx] || cards.find((c) => groupOf(c) === p.group) || null;
      if (card && groupOf(card) === p.group) y = card.getBoundingClientRect().top + scrollYNow() - p.top;
    }
    if (Math.abs(scrollYNow() - y) > 1) scrollToY(y);
  }
  let placeQueued = false;
  function queuePlace() {
    if (!restorePlace || placeQueued) return;
    placeQueued = true;
    const run = () => { placeQueued = false; applyPlace(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run); else setTimeout(run, 0);
  }
  function returnToList() {
    const p = backPlace;
    detailPushed = false;
    if (!p) { navigate('home', { fromHistory: true }); return; }
    if (p.route === 'home' && p.homeTab) state.homeTab = p.homeTab;
    restorePlace = Object.assign({}, p, { until: Date.now() + 15000 });
    navigate(p.route, { restore: true });
  }
  /** The back button inside a request: the same step as the phone's back button, so both lead to the same place. */
  function backFromDetail() {
    if (detailPushed && window.history && window.history.length > 1) {
      const leftFrom = state.selectedRequestId;
      window.history.back();
      // If the browser did not go back (nothing to go back to), go there directly.
      setTimeout(() => { if (state.route === 'detail' && state.selectedRequestId === leftFrom) returnToList(); }, 700);
      return;
    }
    returnToList();
  }
  function setHash(h, replace) {
    if ((window.location.hash || '') === h) return;
    if (replace && window.history && window.history.replaceState) window.history.replaceState(window.history.state, '', h);
    else window.location.hash = h;
  }
  function hashOfState() {
    if (state.route === 'detail' && state.selectedRequestId) return '#/request/' + state.selectedRequestId;
    return '#/' + state.route;
  }
  function routeOfHash(h) {
    h = String(h || '');
    if (h.indexOf('#/request/') === 0) {
      const id = decodeURIComponent(h.replace('#/request/', '').trim());
      return id ? { route: 'detail', requestId: id } : null;
    }
    if (h === '' || h === '#' || h === '#/') return { route: 'home' };
    const r = h.replace('#/', '');
    return ['home', 'requests', 'store', 'cleaning', 'dashboard', 'reports', 'admin', 'wallet'].indexOf(r) !== -1 ? { route: r } : null;
  }
  /** The phone's back (or forward) button, a swipe back, or the Android app's back. */
  function onHashChange() {
    if (!state.session) return;
    const want = routeOfHash(window.location.hash);
    if (!want) return;
    if (want.route === state.route && (want.route !== 'detail' || want.requestId === state.selectedRequestId)) return;
    // Back with a window open closes the window and stays on the page.
    const modal = document.getElementById('modal-root');
    if (modal && !modal.classList.contains('hidden')) {
      closeModal();
      if (window.history && window.history.pushState) window.history.pushState(null, '', hashOfState());
      return;
    }
    if (want.route === 'detail') { navigate('detail', { requestId: want.requestId, fromHistory: true }); return; }
    if (state.route === 'detail' && backPlace && want.route === backPlace.route) { returnToList(); return; }
    if (state.route === 'detail' && !backPlace && want.route === 'home') { detailPushed = false; navigate('home', { fromHistory: true }); return; }
    navigate(want.route, { fromHistory: true });
  }

  /** Only finance keeps a page of its own before the requests (its payment lists). */
  function finHome() { return !!state.session && state.session.role === 'Finance'; }

  function navigate(route, params = {}) {
    const from = state.route;
    if (route === 'detail' && params.requestId) {
      if (PLACE_ROUTES.indexOf(from) !== -1) savePlace(params.requestId);
      else if (from !== 'detail') backPlace = null;
      if ((window.location.hash || '') !== '#/request/' + params.requestId) detailPushed = !params.fromHistory || detailPushed;
      restorePlace = null;
    } else if (!params.restore) {
      restorePlace = null;
    }
    // A fresh visit to the dashboard opens the dashboard itself, not a list opened from it earlier.
    if (!params.restore && window.FLARE_EXT && window.FLARE_EXT.resetView) window.FLARE_EXT.resetView(route);
    navigateTo(route, params);
    if (params.restore) applyPlace();
    else if (state.route === 'detail' && from === 'detail' && params.requestId === state.selectedRequestId) { /* same request again: stay */ }
    else scrollToY(0);
  }

  function navigateTo(route, params) {
    const replace = !!(params.fromHistory || params.restore);
    if (isCleaner() && !(isBuyer() && route === 'store')) route = 'cleaning';
    if (route === 'home' && !finHome()) route = 'requests'; // v70
    if (route === 'store' && noStore()) route = 'requests'; // v72
    if (route === 'reports' && noReports()) route = 'requests'; // v77
    state.route = route;
    if (route === 'cleaning') {
      setHash('#/cleaning', replace);
      render();
      if (window.FLARE_CLEANING) window.FLARE_CLEANING.load();
      return;
    }
    if (route === 'detail' && params.requestId) {
      state.selectedRequestId = params.requestId;
      state.currentDetail = null;
      setHash('#/request/' + params.requestId, replace);
      render();
      loadDetail(params.requestId);
      return;
    }
    if (route === 'new') {
      initNewRequestDraft();
    }
    if (route === 'dashboard' || route === 'reports' || route === 'admin') {
      setHash('#/' + route, replace);
      render();
      if (window.FLARE_EXT) window.FLARE_EXT.load(route);
      return;
    }
    if (route === 'wallet') {
      setHash('#/wallet', replace);
      render();
      if (window.FLARE_WALLET) window.FLARE_WALLET.load();
      return;
    }
    if (route === 'store') {
      setHash('#/store', replace);
      render();
      if (window.FLARE_STORE) window.FLARE_STORE.load();
      return;
    }
    if (route === 'home' || route === 'requests') {
      setHash('#/' + route, replace);
      hydrateRequestsFromCache();
      render();
      refreshRequests({ soft: true }).then(render);
      return;
    }
    render();
  }

  function initNewRequestDraft() {
    const branches = state.meta.branches || [];
    const onlyBranch = branches.length === 1 ? branches[0].branchId : '';
    const categories = categoriesForBranch(state.meta.categories || [], onlyBranch);
    state.newReqDraft = {
      branchId: onlyBranch,
      categoryId: categories.length > 0 ? categories[0].categoryId : '',
      equipmentType: '',
      equipmentCode: '',
      priority: 'Normal',
      description: '',
      photos: []
    };
  }

  // --- Views ---
  function renderLogin() {
    const root = document.getElementById('app-root');
    const configured = API.isConfigured();
    const selectedUser = state.loginUsers.find((u) => u.userId === state.selectedLoginUserId);

    const userOptions = state.loginUsers.map((u) => {
      const roleLabel = I18N.roleOf(u);
      const branchNames = (u.branches || []).map((b) => I18N.localizedName(b)).join(', ');
      const suffix = branchNames ? ` — ${roleLabel} (${branchNames})` : ` — ${roleLabel}`;
      // v109 (Ahmed, choice 1): branch staff by name only, the kitchen person with "كتشن"; owner, engineer and finance manager by name only (their name already says it); GS manager as "أحمد — مدير الخدمات العامة"
      let shown = getUserDisplayName(u) + suffix;
      const kitchen = (u.branches || []).some((b) => String(b.branchId) === 'BR-07' || /kitchen/i.test(String(b.nameEn || '')));
      if (u.role === 'Branch Responsible') shown = getUserDisplayName(u) + (kitchen ? (I18N.lang === 'ar' ? ' — كتشن' : ' — Kitchen') : '');
      else if (u.role === 'Owner' || u.role === 'Engineer' || (u.role === 'Finance' && u.jobTitle !== 'Accountant')) shown = getUserDisplayName(u);
      else if (u.role === 'GS Manager') shown = getUserDisplayName(u).replace(/\s*\([^)]*\)\s*/g, ' ').trim() + ` — ${roleLabel}`;
      return `<option value="${esc(u.userId)}" ${u.userId === state.selectedLoginUserId ? 'selected' : ''}>${esc(shown)}</option>`;
    }).join('');

    const dots = [0, 1, 2, 3, 4, 5].map((idx) =>
      `<span class="pin-dot ${idx < state.pinBuffer.length ? 'filled' : ''}"></span>`
    ).join('');

    root.innerHTML = `
      <div class="login-wrap">
        <div class="card">
          <h2 class="card-title">${esc(I18N.t('loginTitle'))}</h2>
          ${!configured ? `<div class="alert alert-warning">${esc(I18N.t('setupUrlMissing'))}</div>` : ''}
          <div class="form-group">
            <label class="form-label">${esc(I18N.t('selectUser'))}</label>
            <select id="login-user-select" class="form-control">
              <option value="">${esc(I18N.t('chooseUserOption'))}</option>
              ${userOptions}
            </select>
          </div>
          ${selectedUser && !selectedUser.hasPin ? `<div class="alert alert-danger">${esc(I18N.t('pinNotSetWarning'))}</div>` : ''}
          <div class="form-group">
            <label class="form-label" style="text-align:center;">${esc(I18N.t('enterPin'))}</label>
            <div class="pin-dots">${dots}</div>
            <div class="keypad">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) =>
                `<button type="button" class="key-btn" data-key="${k}">${k}</button>`
              ).join('')}
            </div>
          </div>
          <button id="btn-do-login" type="button" class="btn btn-primary btn-block" ${state.busy || !configured ? 'disabled' : ''}>
            ${state.busy ? esc(I18N.t('loading')) : esc(I18N.t('signIn'))}
          </button>
        </div>
      </div>
    `;

    const sel = document.getElementById('login-user-select');
    sel.onchange = () => {
      state.selectedLoginUserId = sel.value;
      renderLogin();
    };

    root.querySelectorAll('.key-btn').forEach((btn) => {
      btn.onclick = () => {
        const k = btn.dataset.key;
        if (k === 'C') state.pinBuffer = '';
        else if (k === '⌫') state.pinBuffer = state.pinBuffer.slice(0, -1);
        else if (state.pinBuffer.length < 8) state.pinBuffer += k;
        renderLogin();
      };
    });

    document.getElementById('btn-do-login').onclick = submitLogin;
  }

  async function submitLogin() {
    if (!state.selectedLoginUserId || !state.pinBuffer) {
      showToast(I18N.formatError('CREDENTIALS_REQUIRED'));
      return;
    }
    state.busy = true;
    renderLogin();
    try {
      const data = await API.call('login', {
        userId: state.selectedLoginUserId,
        pin: state.pinBuffer
      });
      state.session = data.session;
      state.cleaningToo = !!data.session.cleaningToo;
      state.cleaningActionCount = 0;
      API.setSession(data.session);
      state.pinBuffer = '';
      state.requests = [];
      state.listFetchedAt = 0;
      if (data.session.preferredLang) {
        I18N.setLanguage(data.session.preferredLang);
      }
      state.homeTab = 'inbox';
      navigate('home');
    } catch (e) {
      state.pinBuffer = '';
      showToast(I18N.formatError(e.message), 4000);
    } finally {
      state.busy = false;
      render();
    }
  }

  // A request sent back to an earlier stage, while it still sits in that stage (worked out by the server).
  function returnedTitle(rt) {
    const by = I18N.lang === 'en' ? (rt.byEn || rt.byAr) : (rt.byAr || rt.byEn);
    return [by, String(rt.at || '').substring(0, 10), rt.note].filter(Boolean).join(' · ');
  }

  // v80: more quotes were asked for and no newer quote has come yet (worked out by the server)
  function moreQuotesLabel() { return I18N.lang === 'en' ? 'Another quote requested' : 'مطلوب عرض سعر إضافي'; }
  function moreQuotesOf(req) {
    if (!req || req.status !== 'Quotation Submitted') return null;
    if (req.moreQuotes) return req.moreQuotes;
    const l = (state.requests || []).find((x) => x.requestId === req.requestId);
    return l && l.status === 'Quotation Submitted' && l.moreQuotes ? l.moreQuotes : null;
  }

  // v84: the new look. A sheet that slides up with a list of choices (More, and the account menu).
  function lookSheet(items, head) {
    const L = window.FLARE_LOOK;
    let el = document.getElementById('look-sheet');
    if (!el) { el = document.createElement('div'); el.id = 'look-sheet'; el.className = 'look-sheet-wrap'; document.body.appendChild(el); sheetDrag(el); }
    el.style.removeProperty('--sd');
    el.innerHTML = `<div class="look-sheet" role="dialog">
        <div class="look-grab"></div>
        ${head || ''}
        ${items.map((it, i) => `<button type="button" class="look-row ${it.active ? 'active' : ''}" data-i="${i}"${it.id ? ` data-id="${esc(it.id)}"` : ''}>
          <span class="sq sq-${it.tone || 'sl'}">${L.icon(it.icon, 20)}</span>
          <span class="look-row-t">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
          ${it.badge ? `<span class="nav-badge look-badge">${it.badge}</span>` : ''}
          <span class="look-chev">${L.icon('chev', 18)}</span>
        </button>`).join('')}
      </div>`;
    el.classList.add('open');
    const close = () => el.classList.remove('open');
    el.onclick = (e) => { if (e.target === el) close(); };
    el.querySelectorAll('.look-row').forEach((b) => { b.onclick = () => { if (el._dragged) return; close(); items[Number(b.dataset.i)].run(); }; });
  }
  // v94: the same sheet holding any content (the dashboard's request lists). It is pulled down the same way as More;
  // bind gets the sheet, a close function, and whether the last touch was a drag (so a drag never opens a row).
  function lookSheetHtml(html, bind) {
    let el = document.getElementById('look-sheet');
    if (!el) { el = document.createElement('div'); el.id = 'look-sheet'; el.className = 'look-sheet-wrap'; document.body.appendChild(el); sheetDrag(el); }
    el.style.removeProperty('--sd');
    el.innerHTML = `<div class="look-sheet look-sheet-list" role="dialog" aria-modal="true">${html}</div>`;
    el.classList.add('open');
    const sh = el.querySelector('.look-sheet');
    sh.scrollTop = 0;
    const close = () => el.classList.remove('open');
    el.onclick = (e) => { if (e.target === el) close(); };
    if (bind) bind(sh, close, () => !!el._dragged);
    return close;
  }
  // v89: the sheet follows the finger when it is pulled down. Let go past a third of its height, or flick it,
  // and it closes; otherwise it goes back up. A tap (a movement under 8 px) still opens a row. While a sheet is
  // open the page behind does not scroll or bounce. These sheets hold no typing, so nothing can be lost.
  function sheetDrag(wrap) {
    let y0 = 0, t0 = 0, dy = 0, drag = false, track = false, sh = null, pts = [], grab = false;
    const sheet = () => wrap.querySelector('.look-sheet');
    const setY = (y) => { sh.style.transform = y ? `translateY(${y}px)` : ''; wrap.style.setProperty('--sd', String(Math.max(0, 1 - y / (sh.offsetHeight || 1)))); };
    const end = (closeIt) => {
      sh.classList.add('ls-anim');
      if (closeIt) {
        setY(sh.offsetHeight + 40);
        setTimeout(() => { wrap.classList.remove('open'); sh.classList.remove('ls-anim'); sh.style.transform = ''; wrap.style.removeProperty('--sd'); }, 200);
      } else {
        setY(0);
        setTimeout(() => sh.classList.remove('ls-anim'), 220);
      }
    };
    wrap.addEventListener('touchstart', (e) => {
      sh = sheet(); wrap._dragged = false; drag = false; dy = 0;
      track = !!sh && sh.contains(e.target) && e.touches.length === 1;
      grab = !!(track && e.target.closest && e.target.closest('.look-grab, .ls-head')); // v94: the handle pulls even when the list is scrolled
      if (track) { y0 = e.touches[0].clientY; t0 = Date.now(); pts = [[t0, 0]]; }
    }, { passive: true });
    wrap.addEventListener('touchmove', (e) => {
      const inSheet = sh && sh.contains(e.target);
      if (!track || !inSheet) { if (e.cancelable) e.preventDefault(); return; } // the dimmed area: no page scroll behind
      dy = e.touches[0].clientY - y0;
      if (!drag) {
        if (dy > 0 && (sh.scrollTop <= 0 || grab)) { // pulling down at the top (or by the handle): the sheet, not the page, takes it
          if (e.cancelable) e.preventDefault();
          if (dy <= 8) return; // still a tap
          drag = true; y0 += 8; dy -= 8; sh.classList.remove('ls-anim');
        } else if (sh.scrollHeight <= sh.clientHeight + 1) { if (e.cancelable) e.preventDefault(); return; } // a list that cannot scroll: no bounce behind
        else return; // the list scrolls on its own
      }
      if (e.cancelable) e.preventDefault();
      pts.push([Date.now(), dy]); if (pts.length > 8) pts.shift();
      setY(Math.max(0, dy));
    }, { passive: false });
    const done = () => {
      if (!drag) return;
      drag = false; wrap._dragged = true; setTimeout(() => { wrap._dragged = false; }, 350);
      const now = Date.now(), p = pts.find((q) => now - q[0] <= 120) || pts[pts.length - 1] || [t0, 0];
      const v = (dy - p[1]) / Math.max(1, now - p[0]); // speed over the last moment: a flick
      end(dy > sh.offsetHeight / 3 || (v > 0.5 && dy > 30));
    };
    wrap.addEventListener('touchend', done);
    wrap.addEventListener('touchcancel', () => { if (drag) { drag = false; end(false); } });
  }
  function lookTopbar() {
    const L = window.FLARE_LOOK;
    if (!L || !state.session) return;
    const counter = document.getElementById('btn-action-counter');
    if (counter && !counter.querySelector('.ic')) counter.insertAdjacentHTML('afterbegin', L.icon('bell', 22));
    let me = document.getElementById('btn-me');
    if (!me) {
      me = document.createElement('button');
      me.id = 'btn-me'; me.type = 'button'; me.className = 'me-btn';
      document.querySelector('.topbar-actions').appendChild(me);
    }
    me.textContent = L.initials(getUserDisplayName(state.session));
    me.setAttribute('aria-label', I18N.lang === 'ar' ? 'حسابي' : 'My account');
    me.onclick = () => {
      const vis = (id) => { const b = document.getElementById(id); return b && !b.classList.contains('hidden') ? b : null; };
      const T = I18N.lang === 'ar'
        ? { lang: 'English', alerts: 'التنبيهات', pin: 'تغيير الرقم السري', look: 'المظهر', auto: 'حسب الهاتف', light: 'فاتح', dark: 'داكن', out: 'خروج' }
        : { lang: 'العربية', alerts: 'Notifications', pin: 'Change PIN', look: 'Appearance', auto: 'Same as the phone', light: 'Light', dark: 'Dark', out: 'Sign out' };
      const pick = L.themePick();
      const next = { auto: 'light', light: 'dark', dark: 'auto' }[pick] || 'dark';
      const items = [];
      if (vis('btn-lang-toggle')) items.push({ icon: 'globe', tone: 'bl', label: T.lang, run: () => vis('btn-lang-toggle').click() });
      if (vis('btn-notify')) items.push({ icon: 'bell', tone: 'or', label: T.alerts, run: () => vis('btn-notify').click() });
      if (vis('btn-change-pin')) items.push({ icon: 'key', tone: 'sl', label: T.pin, run: () => vis('btn-change-pin').click() });
      items.push({ icon: 'moon', tone: 'sl', label: T.look, sub: T[pick], run: () => { L.setTheme(next); showToast(T.look + ': ' + T[next]); } });
      if (vis('btn-logout')) items.push({ icon: 'logout', tone: 'rd', label: T.out, run: () => vis('btn-logout').click() });
      lookSheet(items, `<div class="look-me"><span class="me-btn me-big">${esc(L.initials(getUserDisplayName(state.session)))}</span><div><strong>${esc(getUserDisplayName(state.session))}</strong><div class="muted-sm">${esc(document.getElementById('topbar-sub').textContent)}</div></div></div>`);
    };
  }
  const WHO_IC = { me: ['hand', 'or'], gs: ['folder', 'bl'], tech: ['wrench', 'or'], owner: ['clip', 'pu'], branch: ['building', 'bl'], pay: ['cash', 'gr'], hold: ['pause', 'sl'], done: ['check', 'gr'], stopped: ['x', 'rd'], back: ['undo', 'or'] };
  function whoIcon(key) { const L = window.FLARE_LOOK; const w = WHO_IC[key] || ['list', 'sl']; return L ? `<span class="sq sq-sm sq-${w[1]}">${L.icon(w[0], 18)}</span>` : ''; }
  // one request as a row: tinted square, title, the problem's description, then its pills
  function reqRowHtml(req, opts) {
    const L = window.FLARE_LOOK;
    const o = opts || {};
    const eqInfo = req.equipmentType ? ` · ${eqLabel(req.categoryId, req.equipmentType)}${req.equipmentCode ? ' #' + req.equipmentCode : ''}` : '';
    return `<div class="rc-row">
        ${o.underType ? stageSquare(req) : L.catIcon(req, 22)}
        <div class="rc-main">
          ${o.underType
            ? `<div class="rc-title">${L.catMini(req, I18N.localizedName(req.category))}<strong>${esc(I18N.localizedName(req.branch))}</strong>${eqInfo ? `<span>${esc(eqInfo)}</span>` : ''}${cardMoney(req)}</div>`
            : `<div class="rc-title"><strong>${esc(I18N.localizedName(req.category))}</strong><span class="rc-dot">·</span><span>${esc(I18N.localizedName(req.branch))}${esc(eqInfo)}</span></div>`}
          <div class="rc-desc">${esc(req.description)}</div>
          ${o.pills || ''}
        </div>
        <span class="rc-chev">${L.icon('chev', 18)}</span>
      </div>`;
  }


  // v86: under a type heading the type is already said, so the card's square shows how long the request has been
  // in its current stage (red when it is late, by the same rule as the late mark) and the title shows the branch.
  let cardUnderType = false;
  let cardQuiet = false; // v93: closed, rejected and on hold: the days square stays grey, never red
  function stageSquare(req) {
    const h = Number(req.hoursInStage);
    if (!isFinite(h) || h < 0) return window.FLARE_LOOK.catIcon(req, 22);
    const ar = I18N.lang === 'ar';
    let n, unit;
    if (Math.round(h) < 24) {
      n = Math.max(1, Math.round(h));
      unit = ar ? (n === 2 ? 'ساعتان' : n >= 3 && n <= 10 ? 'ساعات' : 'ساعة') : (n === 1 ? 'hour' : 'hours');
    } else {
      n = Math.max(1, Math.floor(h / 24));
      unit = ar ? (n === 2 ? 'يومان' : n >= 3 && n <= 10 ? 'أيام' : n >= 11 ? 'يومًا' : 'يوم') : (n === 1 ? 'day' : 'days');
    }
    const t = (ar ? 'في هذه المرحلة منذ ' : 'In this stage for ') + n + ' ' + unit;
    return `<span class="sq sq-age ${req.isOverdue && !cardQuiet ? 'sq-age-late' : ''}" title="${esc(t)}" aria-label="${esc(t)}"><b>${n}</b><small>${esc(unit)}</small></span>`;
  }
  // the approved amount, where the request has one and this person's list carries it; otherwise how many quotes,
  // for the roles that work with quotes. The list has no quote amounts, so none is shown before approval.
  function cardMoney(req) {
    const v = req.financeApprovedAmount;
    const approved = req.ownerDecision === 'Approved' || (req.chefPath && req.closedAt);
    if (approved && v !== null && v !== undefined && v !== '' && !isNaN(Number(v))) {
      return `<span class="rc-amt">${esc(Number(v).toFixed(3))} ${I18N.lang === 'ar' ? 'د.ك' : 'KD'}</span>`;
    }
    const q = Number(req.quotationsCount) || 0;
    if (q > 0 && canSeeQuoteBack()) {
      const ar = I18N.lang === 'ar';
      const txt = ar ? (q === 1 ? 'عرض سعر واحد' : q === 2 ? 'عرضا سعر' : q + ' عروض أسعار') : (q + (q === 1 ? ' quote' : ' quotes'));
      return `<span class="rc-amt rc-q">${esc(txt)}</span>`;
    }
    return '';
  }
  function renderRequestCard(req) {
    const branchName = I18N.localizedName(req.branch);
    const catName = I18N.localizedName(req.category);
    const eqInfo = req.equipmentType ? ` · ${eqLabel(req.categoryId, req.equipmentType)}${req.equipmentCode ? ' #' + req.equipmentCode : ''}` : '';
    const techsStr = (req.assignedTechs && req.assignedTechs.length > 0)
      ? req.assignedTechs.map((t) => getUserDisplayName(t)).join(', ')
      : I18N.t('notAssigned');

    if (!window.FLARE_LOOK) return '';
    // v84: square, category · branch, the problem in words, then the pills and who has it
    const st0 = req.status;
    const pills = `<div class="rc-pills">
            <span class="badge ${statusClass(req.status)}">${esc(I18N.tMap('statuses', req.status))}</span>
            <span class="badge ${prioClass(req.priority)}">${esc(I18N.tMap('priorities', req.priority))}</span>
            ${req.isOverdue ? `<span class="badge od-late">${esc(I18N.t('overdueBadge'))}</span>` : ''}
            ${req.returned ? `<span class="badge req-returned" title="${esc(returnedTitle(req.returned))}">↩ ${esc(I18N.t('returnedFrom'))}: ${esc(I18N.tMap('statuses', req.returned.from))}</span>` : ''}
            ${req.moreQuotes && req.status === 'Quotation Submitted' ? `<span class="badge req-returned" title="${esc(returnedTitle(req.moreQuotes))}">${esc(moreQuotesLabel())}</span>` : ''}
            ${req.paymentStatus && req.paymentStatus !== 'Not Required' ? `<span class="badge ${payClass(req.paymentStatus)}">${esc(I18N.tMap('paymentStatuses', req.paymentStatus))}</span>` : ''}
            ${req.priceDiff && req.priceDiff.status === 'Pending' ? `<span class="badge pay-pending">${esc(I18N.t('pdPendingBadge'))}</span>` : ''}
            ${st0 === 'Completed' && whoKey(req) === 'pay' ? `<span class="badge req-noconf">${esc(I18N.lang === 'en' ? 'Branch has not confirmed yet' : 'الفرع لم يؤكد بعد')}</span>` : ''}
          </div>
          <div class="req-meta"><span class="req-id">${esc(req.requestId)}</span><span class="rm-i">${window.FLARE_LOOK.icon('user', 13)}${esc(getOpenedByLabel(req))}</span><span class="rm-i">${window.FLARE_LOOK.icon('wrench', 13)}${esc(techsStr)}</span></div>`;
    // v104: every request list uses the one card of "By who has it" (branch as the title, the days square, the
    // type's small icon). Closed and paid, rejected, cancelled and on hold keep the square grey, as there.
    const st = req.status;
    const quietNow = cardQuiet || ['Cancelled', 'Rejected', 'On Hold'].indexOf(st) !== -1 ||
      (['Confirmed', 'Closed'].indexOf(st) !== -1 && req.paymentStatus !== 'Pending');
    const keepQuiet = cardQuiet;
    cardQuiet = quietNow;
    let row;
    try { row = reqRowHtml(req, { pills, underType: true }); } finally { cardQuiet = keepQuiet; }
    return `
      <div class="req-card ${req.needsMyAction ? 'needs-action' : ''}" data-req-id="${esc(req.requestId)}" data-cat="${esc(branchName)} ${esc(catName)}" data-type="${esc(req.categoryId || 'CAT-OTHER')}">
        ${row}
      </div>
    `;
  }

  // Requests list order: open stages on top, finished below, cancelled, then rejected at the very bottom.
  // Inside a group: needs my action first, then overdue, then the server's order (newest first).
  const REQ_GROUPS = [
    { key: 'grpNew', statuses: ['New', 'Under Review'] },
    { key: 'grpReview', statuses: ['Assigned', 'Quotation Submitted', 'GS Review'] },
    { key: 'grpOwner', statuses: ['Owner Approval'] },
    { key: 'grpWork', statuses: ['In Progress'] },
    { key: 'grpHold', statuses: ['On Hold'] },
    { key: 'grpDone', statuses: ['Completed'] },
    { key: 'grpPay', statuses: ['Confirmed', 'Closed'], pay: true },
    { key: 'grpClosed', statuses: ['Confirmed', 'Closed'] },
    { key: 'grpStopped', statuses: ['Cancelled', 'Rejected'] } // v75: rejected and cancelled together, as in the report
  ];
  function reqGroupIndex(r) {
    const st = r.status;
    if (pdWaits(r)) return 2; // v74: a price difference waiting for approval stays with the owner
    if ((st === 'Confirmed' || st === 'Closed') && r.paymentStatus === 'Pending') return 6;
    for (let i = 0; i < REQ_GROUPS.length; i++) {
      if (REQ_GROUPS[i].pay) continue;
      if (REQ_GROUPS[i].statuses.indexOf(st) !== -1) return i;
    }
    return 3; // unknown status: keep it with the open work
  }
  // v74: inside every group, Safety first, then Urgent, then Normal, then Low.
  const PRIO_RANK = { Safety: 0, Urgent: 1, Normal: 2, Low: 3 };
  function prioRank(r) { const v = PRIO_RANK[r && r.priority]; return v === undefined ? 2 : v; }
  function pdWaits(r) { return !!(r && r.priceDiff && r.priceDiff.status === 'Pending') && !['Cancelled', 'Rejected'].includes(r.status); }
  function groupRequests(list) {
    const keyed = (list || []).map((r, i) => ({ r, i, g: reqGroupIndex(r) }));
    keyed.sort((a, b) => (a.g - b.g) || (prioRank(a.r) - prioRank(b.r)) ||
      ((b.r.needsMyAction ? 1 : 0) - (a.r.needsMyAction ? 1 : 0)) ||
      ((b.r.isOverdue ? 1 : 0) - (a.r.isOverdue ? 1 : 0)) ||
      (a.i - b.i));
    const groups = [];
    keyed.forEach((k) => {
      const last = groups[groups.length - 1];
      if (last && last.g === k.g) last.items.push(k.r);
      else groups.push({ g: k.g, key: REQ_GROUPS[k.g].key, items: [k.r] });
    });
    return groups;
  }
  function renderGroupedRequests(list) {
    const groups = groupRequests(list);
    if (groups.length < 2) return groups.length ? groups[0].items.map(renderRequestCard).join('') : '';
    return groups.map((gr) => `<div class="req-group-h req-group-${gr.g}" data-req-group="${gr.key}"><span>${esc(I18N.t(gr.key))}</span><span class="req-group-n">${gr.items.length}</span></div>` +
      gr.items.map(renderRequestCard).join('')).join('');
  }

  // A section per technician (in the order of the technicians list), each one split by stage inside.
  // A request with two technicians shows under both; one with none goes to its own section at the end.
  function canGroupByTech() {
    return !!state.session && ['GS Manager', 'Owner', 'Engineer', 'Finance'].indexOf(state.session.role) !== -1;
  }
  function techSections(list) {
    const order = (state.meta.technicians || []).map((t) => t.userId);
    const byId = {};
    const none = [];
    (list || []).forEach((r) => {
      const techs = r.assignedTechs && r.assignedTechs.length ? r.assignedTechs : [];
      if (!techs.length) { none.push(r); return; }
      techs.forEach((t) => {
        if (!byId[t.userId]) byId[t.userId] = { tech: t, items: [] };
        if (byId[t.userId].items.indexOf(r) === -1) byId[t.userId].items.push(r);
      });
    });
    const rank = (id) => { const i = order.indexOf(id); return i === -1 ? 9999 : i; };
    const secs = Object.keys(byId).sort((a, b) => (rank(a) - rank(b)) || (a < b ? -1 : a > b ? 1 : 0)).map((id) => byId[id]);
    if (none.length) secs.push({ tech: null, items: none });
    return secs;
  }
  function renderStageGroupsSmall(list) {
    return groupRequests(list).map((gr) => `<div class="req-group-h req-group-sub req-group-${gr.g}" data-req-group="${gr.key}"><span>${esc(I18N.t(gr.key))}</span><span class="req-group-n">${gr.items.length}</span></div>` +
      gr.items.map(renderRequestCard).join('')).join('');
  }
  function renderByTech(list) {
    return techSections(list).map((sec) => `<details class="tech-sec" data-tech-sec="${esc(sec.tech ? sec.tech.userId : 'none')}" ${state.closedTech[sec.tech ? sec.tech.userId : 'none'] === false ? 'open' : ''}>
        <summary class="tech-sec-h"><span>🔧 ${esc(sec.tech ? getUserDisplayName(sec.tech) : I18N.t('notAssigned'))}</span><span class="req-group-n">${sec.items.length}</span></summary>
        ${renderStageGroupsSmall(sec.items)}
      </details>`).join('');
  }
  // v82: every request together, by serial number, newest first; finished ones join as they load
  function renderAllRequests(list) {
    const l = (list || []).slice().sort((a, b) => String(b.requestId).localeCompare(String(a.requestId)));
    const loading = state.listComplete === false;
    return `<div class="all-head"><span>${esc(I18N.t('allRequestsTab'))}</span><span class="req-group-n">${l.length}</span></div>` + l.map(renderRequestCard).join('') +
      (loading ? `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.lang === 'en' ? 'Loading the finished requests…' : 'جارٍ تحميل الطلبات المنتهية…')}</div>` : '');
  }
  function renderRequestList(list) {
    if (state.groupBy === 'all') return renderAllRequests(list);
    if (state.groupBy === 'tech' && canGroupByTech()) return renderByTech(list);
    return renderGroupedRequests(list);
  }

  // v68: the Requests page groups by who the request is waiting on. What needs me comes first and is open;
  // each section opens on a tap; finished ones stay closed. Inside a section the late ones come first, oldest first.
  const WHO = [
    { key: 'me', icon: '✋', ar: 'بحاجة إلى إجراء منك', en: 'Needs your action' },
    { key: 'gs', icon: '🗂', ar: 'عند الخدمات العامة', en: 'With General Services' },
    { key: 'tech', icon: '🔧', ar: 'مع الفنيين', en: 'With the technicians' },
    { key: 'owner', icon: '👔', ar: 'بانتظار موافقة صاحب الشركة', en: 'Waiting for the owner' },
    { key: 'branch', icon: '🏢', ar: 'بانتظار تأكيد الفرع', en: 'Waiting for the branch to confirm' },
    { key: 'pay', icon: '💵', ar: 'منتهية - بانتظار الدفع', en: 'Finished, waiting for payment' },
    { key: 'hold', icon: '⏸️', ar: 'معلّقة', en: 'On hold' },
    { key: 'done', icon: '✔️', ar: 'المقفلة', en: 'Closed' },
    { key: 'stopped', icon: '⛔', ar: 'المرفوضة والملغاة', en: 'Rejected and cancelled' }
  ];
  function whoKey(r) {
    const st = r.status;
    if (['Cancelled', 'Rejected'].includes(st)) return 'stopped'; // v75: apart from the closed ones
    if (r.needsMyAction) return 'me';
    if (r.moreQuotes && st === 'Quotation Submitted') return 'tech'; // v80: more quotes asked, the technician is on it
    if (r.priceDiff && r.priceDiff.status === 'Pending') return 'owner';
    if (['New', 'Under Review', 'Quotation Submitted', 'GS Review'].includes(st)) return 'gs';
    if (['Assigned', 'Inspection', 'In Progress'].includes(st)) return 'tech';
    if (st === 'Owner Approval') return 'owner';
    if (st === 'Completed') return r.paymentStatus === 'Pending' ? 'pay' : 'branch'; // v106: finished and unpaid go with the payment group, marked when the branch has not confirmed yet (Ahmed)
    if (st === 'On Hold') return 'hold';
    if (['Confirmed', 'Closed'].includes(st)) return r.paymentStatus === 'Pending' ? 'pay' : 'done';
    return 'tech';
  }
  function whoSections(list) {
    const by = {};
    (list || []).forEach((r, i) => { const k = whoKey(r); (by[k] = by[k] || []).push({ r, i }); });
    const t = (r) => { const d = Date.parse(r.createdAt); return isNaN(d) ? 0 : d; };
    return WHO.filter((w) => by[w.key]).map((w) => ({
      w,
      items: by[w.key].sort((a, b) => (prioRank(a.r) - prioRank(b.r)) || ((b.r.isOverdue ? 1 : 0) - (a.r.isOverdue ? 1 : 0)) ||
        (a.r.isOverdue && b.r.isOverdue ? t(a.r) - t(b.r) : 0) || (a.i - b.i)).map((x) => x.r)
    }));
  }

  // v85: inside a stage with more than three requests, the requests show at once, grouped by type one after another,
  // each type under a small plain heading (icon, name, how many are late, count); nothing in it is a button.
  // Types with the most late requests come first, then the biggest; inside a type the stage's own order stays
  // (urgent first, then the oldest late one).
  function typeRows(s) {
    // v93: every stage row uses the same card (branch as the title, the days square, the type's small icon), as in
    // "With the technicians" and "Waiting for the owner". Closed and rejected keep their newest-first order.
    const quiet = ['done', 'stopped', 'hold'].indexOf(s.w.key) !== -1;
    const cardsOf = (items) => { cardUnderType = true; cardQuiet = quiet; try { return items.map(renderRequestCard).join(''); } finally { cardUnderType = false; cardQuiet = false; } };
    if (s.items.length <= 3 || s.w.key === 'done' || s.w.key === 'stopped') return cardsOf(s.items);
    const g = {}; const order = [];
    s.items.forEach((r) => { const k = r.categoryId || 'CAT-OTHER'; if (!g[k]) { g[k] = { k, r0: r, items: [], late: 0 }; order.push(k); } g[k].items.push(r); if (r.isOverdue) g[k].late++; });
    const gs = order.map((k) => g[k]).sort((a, b) => (b.late - a.late) || (b.items.length - a.items.length));
    return gs.map((x) => {
      const cards = cardsOf(x.items);
      return cards; // v87: no strip with the type's name and numbers; the type's small icon is on each card
    }).join('');
  }
  function renderByWho(list) {
    const secs = whoSections(list);
    const f = state.filters || {};
    const searching = !!String(f.search || '').trim();
    // v70: quotes sent back from owner approval get a section of their own, closed until tapped.
    const qb = canSeeQuoteBack() ? (list || []).filter((r) => r.quoteBack) : [];
    const qbOpen = 'who:back' in state.closedTech ? !state.closedTech['who:back'] : false;
    const qbSec = !qb.length ? '' : `<details class="tech-sec who-sec who-back" data-tech-sec="who:back" ${qbOpen ? 'open' : ''}>
        <summary class="tech-sec-h"><span class="who-t">${whoIcon('back')}${esc(I18N.t('qbTab'))}</span><span class="req-group-n">${qb.length}</span></summary>
        <div class="who-body">${renderQuoteBackList(qb)}</div>
      </details>`;
    const di = secs.findIndex((s) => s.w.key === 'done');
    return secs.map((s, idx) => {
      const id = 'who:' + s.w.key;
      const open = searching || (id in state.closedTech ? !state.closedTech[id] : false); // v96: closed until tapped
      return `<details class="tech-sec who-sec who-${s.w.key}" data-tech-sec="${id}" ${open ? 'open' : ''}>
        <summary class="tech-sec-h"><span class="who-t">${whoIcon(s.w.key)}${esc(I18N.lang === 'ar' ? s.w.ar : s.w.en)}</span><span class="req-group-n">${s.items.length}</span></summary>
        <div class="who-body">${typeRows(s)}</div>
      </details>`;
    }).map((h, idx) => (idx === di ? qbSec : '') + h).join('') + (di === -1 ? qbSec : '');
  }
  function groupByToggle() {
    const tech = canGroupByTech();
    const g = state.groupBy === 'all' ? 'all' : (state.groupBy === 'tech' && tech ? 'tech' : 'status');
    return `<div class="group-by-row">
        <button type="button" class="btn btn-sm ${g === 'status' ? 'btn-navy' : 'btn-outline'}" data-group-by="status">${esc(I18N.t('groupByStatus'))}</button>
        ${tech ? `<button type="button" class="btn btn-sm ${g === 'tech' ? 'btn-navy' : 'btn-outline'}" data-group-by="tech">${esc(I18N.t('groupByTech'))}</button>` : ''}
        <button type="button" class="btn btn-sm ${g === 'all' ? 'btn-navy' : 'btn-outline'}" data-group-by="all">${esc(I18N.t('allRequestsTab'))}</button>
      </div>`;
  }
  function bindGroupByToggle(container, rerender) {
    container.querySelectorAll('[data-group-by]').forEach((b) => {
      b.onclick = () => {
        state.groupBy = b.dataset.groupBy === 'tech' || b.dataset.groupBy === 'all' ? b.dataset.groupBy : 'status';
        try { localStorage.setItem('flare-group-by', state.groupBy); } catch (e) { /* private mode */ }
        rerender();
      };
    });
  }

  // Finance search. Waiting for payment goes by the day the owner approved; paid goes by the payment day.
  function kuwaitDay(v) {
    const s = String(v || '').trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    if (isNaN(d.getTime())) return s.substring(0, 10);
    return new Date(d.getTime() + 3 * 3600 * 1000).toISOString().substring(0, 10);
  }
  function finDayOf(r, paidTab) { return kuwaitDay(paidTab ? r.paymentDate : r.ownerDecisionAt); }
  function finMatches(r, paidTab) {
    const f = state.finFilter;
    if (f.from || f.to) {
      const day = finDayOf(r, paidTab);
      if (!day) return false;
      if (f.from && day < f.from) return false;
      if (f.to && day > f.to) return false;
    }
    const q = String(f.search || '').trim().toLowerCase();
    if (q) {
      const techs = (r.assignedTechs || []).map((t) => (t.nameAr || '') + ' ' + (t.nameEn || '')).join(' ');
      const br = r.branch ? (r.branch.nameAr || '') + ' ' + (r.branch.nameEn || '') : '';
      const hay = [r.requestId, r.description, r.equipmentCode, r.equipmentType, r.createdByNameAr, r.createdByNameEn, br, techs].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }
  function finTotal(list) {
    return list.reduce((sum, r) => sum + (r.financeApprovedAmount != null && !isNaN(Number(r.financeApprovedAmount)) ? Number(r.financeApprovedAmount) : 0), 0);
  }
  function monthRange(offset) {
    const now = new Date(Date.now() + 3 * 3600 * 1000);
    const y = now.getUTCFullYear(); const m = now.getUTCMonth() + offset;
    const first = new Date(Date.UTC(y, m, 1)); const last = new Date(Date.UTC(y, m + 1, 0));
    return { from: first.toISOString().substring(0, 10), to: last.toISOString().substring(0, 10) };
  }

  function bindRequestCards(container) {
    container.querySelectorAll('.req-card').forEach((card) => {
      card.onclick = () => navigate('detail', { requestId: card.dataset.reqId });
    });
    // Only a tap on a section's title is remembered (v70), not sections a search opened.
    container.querySelectorAll('details[data-tech-sec] > summary').forEach((s) => {
      s.addEventListener('click', () => { const d = s.parentElement; setTimeout(() => { state.closedTech[d.dataset.techSec] = !d.open; }, 0); });
    });
  }

  // Quotes sent back from owner approval and not back there yet (worked out by the server, v55).
  // GS manager, engineer and owner. Two sections: a new quote has arrived since, or still waiting for one.
  function canSeeQuoteBack() {
    return !!state.session && ['GS Manager', 'Owner', 'Engineer', 'Technician', 'Technician Supervisor'].indexOf(state.session.role) !== -1;
  }
  // Technicians (v56) see only their own requests (the server's usual rule) and get the ones waiting for a new quote first.
  function qbIsTech() {
    return !!state.session && ['Technician', 'Technician Supervisor'].indexOf(state.session.role) !== -1;
  }
  function qbTabBtn(all) {
    if (!canSeeQuoteBack()) return '';
    const n = (all || []).filter((r) => r.quoteBack).length;
    return `<button class="tab-btn ${state.homeTab === 'back' ? 'active' : ''}" data-tab="back">↩️ ${esc(I18N.t('qbTab'))} (${n})</button>`;
  }
  function qbKindLabel(k) {
    return I18N.t(k === 'Revision Requested' ? 'qbRevision' : (k === 'Rollback' ? 'qbRollback' : 'qbRejected'));
  }
  function renderQuoteBackCard(req) {
    const b = req.quoteBack || {};
    const by = I18N.lang === 'en' ? (b.byEn || b.byAr) : (b.byAr || b.byEn);
    const quotes = (b.quotes || []).map((q) => `<div class="qb-quote ${q.status === 'Rejected' ? 'qb-q-rej' : ''}">
        <span>${esc(q.vendorName)}</span><strong>${esc(formatKwd(q.amountKwd))}</strong>
        ${q.isNew ? `<span class="badge qb-new">${esc(I18N.t('qbNewBadge'))}</span>` : ''}
        ${q.status === 'Rejected' ? `<span class="badge qb-rej">${esc(I18N.t('qbRejectedQuote'))}</span>` : ''}
        ${q.selected && q.status !== 'Rejected' ? `<span class="badge qb-sel">${esc(I18N.t('qbSelected'))}</span>` : ''}
      </div>`).join('');
    const fresh = Number(b.newQuotes || 0);
    return `
      <div class="req-card qb-card" data-req-id="${esc(req.requestId)}">
        <div class="req-card-top">
          <span class="req-id">${esc(req.requestId)}</span>
          <span class="badge ${statusClass(req.status)}">${esc(I18N.tMap('statuses', req.status))}</span>
        </div>
        <div style="font-weight:700;font-size:14.5px;margin-bottom:4px;">${esc(I18N.localizedName(req.branch))} · ${esc(I18N.localizedName(req.category))}</div>
        <div style="font-size:13.5px;color:#334155;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(req.description)}</div>
        <div class="qb-why">↩️ ${esc(qbKindLabel(b.kind))}${by ? ' · ' + esc(by) : ''}${b.at ? ' · ' + esc(formatDateShort(b.at)) : ''}${b.note ? `<div class="qb-note">${esc(b.note)}</div>` : ''}</div>
        <div class="qb-quotes">${quotes || `<div class="muted-sm">${esc(I18N.t('qbNoQuotes'))}</div>`}</div>
        <div class="qb-state ${fresh ? 'qb-ready' : 'qb-wait'}">${fresh ? '✅ ' + esc(I18N.t('qbHasNew').replace('{n}', String(fresh))) : '⏳ ' + esc(I18N.t('qbWaiting'))}</div>
        ${!fresh && qbIsTech() ? `<div class="muted-sm qb-tech-hint">👆 ${esc(I18N.t('qbTechHint'))}</div>` : ''}
      </div>`;
  }
  function renderQuoteBackList(list) {
    if (!list.length) return `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('qbEmpty'))}</div>`;
    const byAt = (x, y) => String((y.quoteBack || {}).at || '').localeCompare(String((x.quoteBack || {}).at || ''));
    const ready = list.filter((r) => Number(r.quoteBack.newQuotes || 0) > 0).sort(byAt);
    const wait = list.filter((r) => !(Number(r.quoteBack.newQuotes || 0) > 0)).sort(byAt);
    const sec = (key, items, cls) => items.length ? `<div class="req-group-h ${cls}" data-qb-sec="${key}"><span>${esc(I18N.t(key))}</span><span class="req-group-n">${items.length}</span></div>` + items.map(renderQuoteBackCard).join('') : '';
    if (qbIsTech()) return `<div class="muted-sm qb-hint">${esc(I18N.t('qbHintTech'))}</div>` + sec('qbSecWaitTech', wait, 'qb-sec-wait') + sec('qbSecReady', ready, 'qb-sec-ready');
    return `<div class="muted-sm qb-hint">${esc(I18N.t('qbHint'))}</div>` + sec('qbSecReady', ready, 'qb-sec-ready') + sec('qbSecWait', wait, 'qb-sec-wait');
  }

  // Waiting for payment (v58): one box at the top of the dashboard (ext.js draws the page). The owner approved, payment is still pending.
  // Finished work = closed or completed; anything else still open is work in progress. Amounts as finance approved them.
  function canSeePayBox() {
    // v59: technicians too, from their own requests only (their list holds nothing else).
    return !!state.session && ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Technician', 'Technician Supervisor'].indexOf(state.session.role) !== -1;
  }
  function payDaysAgo(v) {
    const day = kuwaitDay(v);
    if (!day) return '';
    const today = kuwaitDay(new Date().toISOString());
    const n = Math.max(0, Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(day + 'T00:00:00Z')) / 86400000));
    if (I18N.lang !== 'ar') return n === 0 ? I18N.t('payToday') : n === 1 ? '1 day ago' : n + ' days ago';
    if (n === 0) return I18N.t('payToday');
    if (n === 1) return 'منذ يوم';
    if (n === 2) return 'منذ يومين';
    return 'منذ ' + n + (n <= 10 ? ' أيام' : ' يومًا');
  }
  function payCountWord(n) {
    if (I18N.lang !== 'ar') return n + (n === 1 ? ' request' : ' requests');
    if (n === 1) return 'طلب واحد';
    if (n === 2) return 'طلبان';
    return n + (n <= 10 ? ' طلبات' : ' طلبًا');
  }
  function payMoney(n) {
    return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }
  function renderPayBox(all, tappable) {
    if (!canSeePayBox()) return '';
    const amt = (r) => (r.financeApprovedAmount !== null && r.financeApprovedAmount !== undefined && !isNaN(Number(r.financeApprovedAmount)) ? Number(r.financeApprovedAmount) : 0);
    const pend = (all || []).filter((r) => r.paymentStatus === 'Pending' && (r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && !['Cancelled', 'Rejected'].includes(r.status));
    if (!pend.length) return '';
    const done = pend.filter((r) => ['Closed', 'Completed', 'Confirmed'].includes(r.status));
    const run = pend.filter((r) => done.indexOf(r) === -1);
    const sum = (l) => l.reduce((s, r) => s + amt(r), 0);
    const cur = I18N.t('kwd');
    const open = state.payOpen === 'done' ? done : state.payOpen === 'run' ? run : null;
    const tile = (k, label, l) => `<button type="button" class="pay-tile ${state.payOpen === k ? 'active' : ''}" data-pay="${k}"><span>${esc(label)} · ${l.length}</span><strong>${payMoney(sum(l))}</strong></button>`;
    const rows = open ? open.slice().sort((a, b) => amt(b) - amt(a)).map((r) => `<div class="pay-row" data-req-id="${esc(r.requestId)}">
        <div class="pay-row-main"><div class="pay-desc">${esc(r.description || r.requestId)}</div><div class="muted-sm">${esc(r.branch ? I18N.localizedName(r.branch) : '')} · ${esc(payDaysAgo(r.ownerDecisionAt))}</div></div>
        <strong class="pay-amt">${payMoney(amt(r))}</strong></div>`).join('') : '';
    return `<div class="card pay-box">
        <div class="pay-head"${tappable ? ' data-dash="pay" role="button" tabindex="0"' : ''}><span>${esc(I18N.t('payBoxTitle'))} · ${esc(payCountWord(pend.length))}</span><strong>${payMoney(sum(pend))} ${esc(cur)}</strong></div>
        <div class="pay-tiles">${tile('done', I18N.t('payDone'), done)}${tile('run', I18N.t('payRun'), run)}</div>
        ${open ? `<div class="pay-list">${rows || ''}</div>` : ''}
      </div>`;
  }
  // Paid (v59): every paid request to date, under the waiting-for-payment box; a tap opens them, newest payment first.
  function renderPaidBox(all, tappable) {
    if (!canSeePayBox()) return '';
    const paid = (all || []).filter((r) => r.paymentStatus === 'Paid');
    if (!paid.length) return '';
    const amt = (r) => ((r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && r.financeApprovedAmount !== null && r.financeApprovedAmount !== undefined && !isNaN(Number(r.financeApprovedAmount)) ? Number(r.financeApprovedAmount) : 0);
    return `<div class="card pay-box paid-box">
        <div class="pay-head"${tappable ? ' data-dash="paid" role="button" tabindex="0"' : ''}><span>${esc(I18N.t('paidBoxTitle'))} · ${esc(payCountWord(paid.length))}</span><strong>${payMoney(paid.reduce((s, r) => s + amt(r), 0))} ${esc(I18N.t('kwd'))}</strong></div>
      </div>`;
  }
  function bindPayBox(root, rerender) {
    root.querySelectorAll('[data-pay]').forEach((b) => { b.onclick = () => { state.payOpen = state.payOpen === b.dataset.pay ? '' : b.dataset.pay; rerender(); }; });
    root.querySelectorAll('.pay-row[data-req-id]').forEach((row) => { row.onclick = () => navigate('detail', { requestId: row.dataset.reqId }); });
  }

  function renderHome() {
    const root = document.getElementById('app-root');
    const role = state.session.role;
    const all = state.requests || [];
    const openReqs = all.filter((r) => !['Closed', 'Cancelled', 'Rejected'].includes(r.status));
    const overdueReqs = all.filter((r) => r.isOverdue);

    let listToShow = all;
    let tabsHtml = '';

    if (role === 'Branch Responsible') {
      const confirmReqs = all.filter((r) => r.status === 'Completed');
      listToShow = state.homeTab === 'inbox' ? confirmReqs : all;
      tabsHtml = `
        <button id="btn-home-new" class="btn btn-primary btn-block btn-big-cta" style="margin-bottom:14px;">
          ${esc(I18N.t('newRequestBtn'))}
        </button>
        <div class="tabs">
          <button class="tab-btn ${state.homeTab === 'inbox' ? 'active' : ''}" data-tab="inbox">${esc(I18N.t('needsConfirmTab'))} (${confirmReqs.length})</button>
          <button class="tab-btn ${state.homeTab === 'all' ? 'active' : ''}" data-tab="all">${esc(I18N.t('allRequestsTab'))} (${all.length})</button>
        </div>
      `;
    } else if (role === 'GS Manager') {
      const inboxReqs = all.filter((r) => r.needsMyAction);
      listToShow = state.homeTab === 'inbox' ? inboxReqs : all;
      tabsHtml = `
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-val">${inboxReqs.length}</div><div class="kpi-lbl">${esc(I18N.t('inboxTab'))}</div></div>
          <div class="kpi-box"><div class="kpi-val" style="color:var(--danger);">${overdueReqs.length}</div><div class="kpi-lbl">${esc(I18N.t('overdueCount'))}</div></div>
          <div class="kpi-box"><div class="kpi-val">${openReqs.length}</div><div class="kpi-lbl">${esc(I18N.t('openCount'))}</div></div>
        </div>
        <button id="btn-home-new" class="btn btn-outline btn-block" style="margin-bottom:12px;">
          ${esc(I18N.t('newRequestBtn'))}
        </button>
        <div class="tabs">
          <button class="tab-btn ${state.homeTab === 'inbox' ? 'active' : ''}" data-tab="inbox">${esc(I18N.t('inboxTab'))} (${inboxReqs.length})</button>
          <button class="tab-btn ${state.homeTab === 'all' ? 'active' : ''}" data-tab="all">${esc(I18N.t('allRequestsTab'))} (${all.length})</button>
          ${qbTabBtn(all)}
        </div>
      `;
    } else if (role === 'Technician' || role === 'Technician Supervisor') {
      const myAction = all.filter((r) => r.needsMyAction);
      listToShow = state.homeTab === 'inbox' ? myAction : all;
      tabsHtml = `
        <button id="btn-home-new" class="btn btn-outline btn-block" style="margin-bottom:12px;">
          ${esc(I18N.t('newRequestBtn'))}
        </button>
        <div class="tabs">
          <button class="tab-btn ${state.homeTab === 'inbox' ? 'active' : ''}" data-tab="inbox">${esc(I18N.t('myTasksTab'))} (${myAction.length})</button>
          <button class="tab-btn ${state.homeTab === 'all' ? 'active' : ''}" data-tab="all">${esc(I18N.t('allRequestsTab'))} (${all.length})</button>
          ${qbTabBtn(all)}
        </div>
      `;
    } else if ((role === 'Owner' || role === 'Engineer')) {
      const pending = all.filter((r) => r.status === 'Owner Approval' || (r.priceDiff && r.priceDiff.status === 'Pending'));
      listToShow = state.homeTab === 'inbox' ? pending : all;
      tabsHtml = `
        <div class="tabs">
          <button class="tab-btn ${state.homeTab === 'inbox' ? 'active' : ''}" data-tab="inbox">${esc(I18N.t('ownerPendingTab'))} (${pending.length})</button>
          <button class="tab-btn ${state.homeTab === 'all' ? 'active' : ''}" data-tab="all">${esc(I18N.t('allRequestsTab'))} (${all.length})</button>
          ${qbTabBtn(all)}
        </div>
      `;
    } else if (role === 'Finance') {
      const ff = state.finFilter;
      const pendingPay = all.filter((r) => r.paymentStatus === 'Pending' && finMatches(r, false));
      const paidPay = all.filter((r) => r.paymentStatus === 'Paid' && finMatches(r, true));
      const paidTab = state.homeTab === 'paid';
      listToShow = paidTab ? paidPay : pendingPay;
      const filtering = !!(ff.from || ff.to || String(ff.search || '').trim());
      tabsHtml = `
        <div class="tabs">
          <button class="tab-btn ${!paidTab ? 'active' : ''}" data-tab="inbox">${esc(I18N.t('financePendingTab'))} (${pendingPay.length})</button>
          <button class="tab-btn ${paidTab ? 'active' : ''}" data-tab="paid">${esc(I18N.t('financePaidTab'))} (${paidPay.length})</button>
        </div>
        <div class="card fin-search" id="fin-search">
          <div class="form-group" style="margin-bottom:8px;">
            <input id="fin-q" class="form-control" value="${esc(ff.search)}" placeholder="${esc(I18N.t('finSearchPlaceholder'))}" />
          </div>
          <div class="fin-dates">
            <label class="fin-date"><span>${esc(I18N.t('dateFrom'))}</span><input id="fin-from" type="date" class="form-control" value="${esc(ff.from)}" /></label>
            <label class="fin-date"><span>${esc(I18N.t('dateTo'))}</span><input id="fin-to" type="date" class="form-control" value="${esc(ff.to)}" /></label>
          </div>
          <div class="fin-quick">
            <button type="button" class="btn btn-outline btn-sm" data-fin-range="this">${esc(I18N.t('thisMonth'))}</button>
            <button type="button" class="btn btn-outline btn-sm" data-fin-range="last">${esc(I18N.t('lastMonth'))}</button>
            ${filtering ? `<button type="button" class="btn btn-outline btn-sm" data-fin-range="clear">${esc(I18N.t('clearFilters'))}</button>` : ''}
          </div>
          <div class="muted-sm" style="margin-top:6px;">${esc(I18N.t(paidTab ? 'finByPayDay' : 'finByApproveDay'))}</div>
          <div class="fin-total" id="fin-total"><strong>${listToShow.length}</strong> ${esc(I18N.t('finRequestsWord'))} · ${esc(I18N.t('finTotalWord'))} <strong>${finTotal(listToShow).toFixed(3)}</strong> ${esc(I18N.t('kwd'))}</div>
        </div>
      `;
    }

    // Returned quotes tab (v55): only where the tab exists for this role.
    const qbList = all.filter((r) => r.quoteBack);
    const qbActive = state.homeTab === 'back' && canSeeQuoteBack();
    // Two jobs on one account: both show first, then the technician's screen as usual.
    const twoJobs = !isBoth() ? '' : `<div class="st-two two-jobs">
        <button type="button" class="btn btn-primary" data-job="home">🔧 ${esc(I18N.t('maintenanceJob'))}${state.actionRequiredCount ? ` <span class="job-n">${state.actionRequiredCount}</span>` : ''}</button>
        <button type="button" class="btn btn-outline" data-job="cleaning">🧹 ${esc(I18N.t('cleaningJob'))}${state.cleaningActionCount ? ` <span class="job-n">${state.cleaningActionCount}</span>` : ''}</button>
      </div>`;
    root.innerHTML = `
      ${twoJobs}${tabsHtml}
      ${qbActive ? '' : groupByToggle()}
      <div id="home-list">
        ${qbActive ? renderQuoteBackList(qbList) : (listToShow.length ? renderRequestList(listToShow) : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('noRequests'))}</div>`)}
      </div>
    `;
    bindGroupByToggle(root, renderHome);
    if (role === 'Finance') {
      const q = document.getElementById('fin-q');
      if (q) {
        q.oninput = (e) => {
          state.finFilter.search = e.target.value;
          const pos = e.target.selectionStart;
          renderHome();
          const q2 = document.getElementById('fin-q');
          if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (err) { /* not a text box */ } }
        };
      }
      const setDate = (id, key) => { const el = document.getElementById(id); if (el) el.onchange = (e) => { state.finFilter[key] = e.target.value; renderHome(); }; };
      setDate('fin-from', 'from');
      setDate('fin-to', 'to');
      root.querySelectorAll('[data-fin-range]').forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.finRange;
          if (k === 'clear') state.finFilter = { from: '', to: '', search: '' };
          else Object.assign(state.finFilter, monthRange(k === 'last' ? -1 : 0));
          renderHome();
        };
      });
    }

    const newBtn = document.getElementById('btn-home-new');
    if (newBtn) newBtn.onclick = () => navigate('new');
    root.querySelectorAll('[data-job]').forEach((b) => { b.onclick = () => navigate(b.dataset.job); });

    root.querySelectorAll('.tab-btn').forEach((tb) => {
      tb.onclick = () => {
        state.homeTab = tb.dataset.tab;
        renderHome();
      };
    });
    bindRequestCards(root);
  }

  function renderNewRequest() {
    const root = document.getElementById('app-root');
    const draft = state.newReqDraft;
    const branches = state.meta.branches || [];
    const categories = categoriesForBranch(state.meta.categories || [], draft.branchId);
    if (!categories.some((c) => c.categoryId === draft.categoryId)) {
      // Moving between the kitchen and another branch swaps gym and kitchen equipment.
      draft.categoryId = categories.length ? categories[0].categoryId : '';
      draft.equipmentType = '';
    }
    const selCat = categories.find((c) => c.categoryId === draft.categoryId);

    root.innerHTML = `
      <div style="margin-bottom:12px;">
        <button id="btn-back-home" class="btn btn-outline btn-sm" type="button">← ${esc(I18N.t('back'))}</button>
      </div>
      <div class="card">
        <h2 class="card-title">${esc(I18N.t('newRequestBtn'))}</h2>

        <div class="form-group">
          <label class="form-label">${esc(I18N.t('branch'))}</label>
          <select id="nr-branch" class="form-control" ${branches.length === 1 ? 'disabled' : ''}>
            <option value="">--</option>
            ${branches.map((b) => `<option value="${esc(b.branchId)}" ${draft.branchId === b.branchId ? 'selected' : ''}>${esc(I18N.localizedName(b))}</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">${esc(I18N.t('category'))}</label>
          <select id="nr-category" class="form-control">
            ${categories.map((c) => `<option value="${esc(c.categoryId)}" ${draft.categoryId === c.categoryId ? 'selected' : ''}>${esc(I18N.localizedName(c))}</option>`).join('')}
          </select>
        </div>

        ${selCat && selCat.hasEquipmentSubfields ? `
          <div class="card" style="background:var(--surface-alt);">
            <div class="form-group">
              <label class="form-label">${esc(I18N.t('equipmentType'))}</label>
              <div class="pill-group">
                ${equipmentTypesFor(selCat.categoryId).map((eq) => `
                  <button type="button" class="pill-option ${draft.equipmentType === eq ? 'selected' : ''}" data-eq="${eq}">${esc(eqLabel(selCat.categoryId, eq))}</button>
                `).join('')}
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${esc(I18N.t(selCat.categoryId === KITCHEN_CAT ? 'equipmentCodeOptional' : 'equipmentCode'))}</label>
              <input id="nr-eq-code" class="form-control" value="${esc(draft.equipmentCode)}" placeholder="${selCat.categoryId === KITCHEN_CAT ? '' : 'e.g. Rower-04'}" />
            </div>
          </div>
        ` : ''}

        <div class="form-group">
          <label class="form-label">${esc(I18N.t('priority'))}</label>
          <div class="pill-group">
            ${['Low', 'Normal', 'Urgent', 'Safety'].map((pr) => `
              <button type="button" class="pill-option ${draft.priority === pr ? 'selected' : ''}" data-prio="${pr}">${esc(I18N.tMap('priorities', pr))}</button>
            `).join('')}
          </div>
        </div>

        ${state.session.role === 'Branch Responsible' && draft.branchId === 'BR-07' && draft.categoryId && draft.categoryId !== 'CAT-CIVIL' ? `<div class="alert alert-info" style="font-size:13px;">🧑‍🍳 ${esc(I18N.t('chefPathHint'))}</div>` : ''}

        <div class="form-group">
          <label class="form-label">${esc(I18N.t('description'))}</label>
          <textarea id="nr-desc" class="form-control">${esc(draft.description)}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">${esc(I18N.t('beforePhotos'))}</label>
          <label class="btn btn-outline btn-block" style="cursor:pointer;">
            ${esc(I18N.t('pickCameraGallery'))}
            <input id="nr-photos-input" type="file" accept="image/*" multiple style="display:none;" />
          </label>
          <div id="nr-photo-grid" class="photo-grid">
            ${draft.photos.map((p, idx) => `
              <div class="photo-thumb-wrap">
                <img src="${esc(p.previewUrl)}" alt="photo" />
                <button type="button" class="photo-remove-btn" data-rm-photo="${idx}">×</button>
              </div>
            `).join('')}
          </div>
        </div>

        <button id="btn-submit-new-req" type="button" class="btn btn-primary btn-block btn-big-cta" ${state.busy ? 'disabled' : ''}>
          ${state.busy ? esc(I18N.t('loading')) : esc(I18N.t('submitRequest'))}
        </button>
      </div>
    `;

    document.getElementById('btn-back-home').onclick = () => navigate('home');
    document.getElementById('nr-branch').onchange = (e) => { draft.branchId = e.target.value; renderNewRequest(); };
    document.getElementById('nr-category').onchange = (e) => { draft.categoryId = e.target.value; draft.equipmentType = ''; renderNewRequest(); };
    const eqInput = document.getElementById('nr-eq-code');
    if (eqInput) eqInput.oninput = (e) => { draft.equipmentCode = e.target.value; };
    document.getElementById('nr-desc').oninput = (e) => { draft.description = e.target.value; };

    root.querySelectorAll('[data-eq]').forEach((b) => {
      b.onclick = () => { draft.equipmentType = b.dataset.eq; renderNewRequest(); };
    });
    root.querySelectorAll('[data-prio]').forEach((b) => {
      b.onclick = () => { draft.priority = b.dataset.prio; renderNewRequest(); };
    });
    root.querySelectorAll('[data-rm-photo]').forEach((b) => {
      b.onclick = () => { draft.photos.splice(Number(b.dataset.rmPhoto), 1); renderNewRequest(); };
    });

    document.getElementById('nr-photos-input').onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      showToast(I18N.t('compressingImg'));
      for (const f of files) {
        if (draft.photos.length >= MAX_REQUEST_PHOTOS) { showToast(I18N.t('photosLimitReached')); break; }
        const compressed = await FILES.compressImage(f);
        draft.photos.push(compressed);
      }
      renderNewRequest();
    };

    document.getElementById('btn-submit-new-req').onclick = async () => {
      if (state.busy) return;
      state.busy = true;
      renderNewRequest();
      try {
        const res = await API.call('createRequest', {
          branchId: draft.branchId,
          categoryId: draft.categoryId,
          equipmentType: draft.equipmentType,
          equipmentCode: draft.equipmentCode,
          priority: draft.priority,
          description: draft.description,
          photos: draft.photos.map((p) => ({
            fileName: p.fileName,
            mimeType: p.mimeType,
            base64Data: p.base64Data
          }))
        });
        state.listFetchedAt = 0;
        showToast(I18N.t('requestSent') + ' ' + res.requestId, 4000);
        navigate('detail', { requestId: res.requestId });
      } catch (e) {
        showToast(I18N.formatError(e.message), 4000);
      } finally {
        state.busy = false;
        render();
      }
    };
  }

  function renderRequestsList() {
    const root = document.getElementById('app-root');
    const f = state.filters;
    const branches = state.meta.branches || [];
    const categories = state.meta.categories || [];
    const techs = state.meta.technicians || [];

    const role = state.session.role;
    const canNew = ['Branch Responsible', 'GS Manager', 'Technician', 'Technician Supervisor'].indexOf(role) !== -1;
    const nFlt = ['branchId', 'status', 'categoryId', 'techId', 'priority', 'paymentStatus', 'dateFrom', 'dateTo'].filter((k) => f[k]).length;
    // Two jobs on one account: both show first, as on the old home page.
    const twoJobs = !isBoth() ? '' : `<div class="st-two two-jobs">
        <button type="button" class="btn btn-primary" data-job="home">🔧 ${esc(I18N.t('maintenanceJob'))}${state.actionRequiredCount ? ` <span class="job-n">${state.actionRequiredCount}</span>` : ''}</button>
        <button type="button" class="btn btn-outline" data-job="cleaning">🧹 ${esc(I18N.t('cleaningJob'))}${state.cleaningActionCount ? ` <span class="job-n">${state.cleaningActionCount}</span>` : ''}</button>
      </div>`;
    root.innerHTML = `
      ${twoJobs}
      ${canNew ? `<button id="btn-home-new" type="button" class="btn btn-primary rq-new rq-fab" aria-label="${esc(String(I18N.t('newRequestBtn')).replace(/^\+\s*/, ''))}">${window.FLARE_LOOK.icon('plus', 22)}<span>${esc(String(I18N.t('newRequestBtn')).replace(/^\+\s*/, ''))}</span></button>` : ''}
      <div class="rq-search">
        <span class="rq-s-ic">${window.FLARE_LOOK.icon('search', 20)}</span>
        <input id="flt-search" class="rq-q" enterkeyhint="search" value="${esc(f.search)}" placeholder="${esc(I18N.lang === 'ar' ? 'ابحث برقم الطلب أو الوصف…' : 'Search by request number or description…')}" />
        <button type="button" id="btn-toggle-filters" class="rq-flt-btn">${window.FLARE_LOOK.icon('filter', 18)} ${esc(I18N.lang === 'ar' ? 'فلترة' : 'Filter')}${nFlt ? ` (${nFlt})` : ''}</button>
      </div>
      <div class="card rq-flt-card rv-flt ${state.filtersOpen ? '' : 'hidden'}">
        <div class="filters-grid" style="margin-top:10px;">
          <select id="flt-branch" class="form-control">
            <option value="">${esc(I18N.t('allBranches'))}</option>
            ${branches.map((b) => `<option value="${esc(b.branchId)}" ${f.branchId === b.branchId ? 'selected' : ''}>${esc(I18N.localizedName(b))}</option>`).join('')}
          </select>
          <select id="flt-status" class="form-control">
            <option value="">${esc(I18N.t('allStatuses'))}</option>
            ${Object.keys(I18N.dict.en.statuses).map((st) => `<option value="${esc(st)}" ${f.status === st ? 'selected' : ''}>${esc(I18N.tMap('statuses', st))}</option>`).join('')}
          </select>
          <select id="flt-category" class="form-control">
            <option value="">${esc(I18N.t('allCategories'))}</option>
            ${categories.map((c) => `<option value="${esc(c.categoryId)}" ${f.categoryId === c.categoryId ? 'selected' : ''}>${esc(I18N.localizedName(c))}</option>`).join('')}
          </select>
          <select id="flt-tech" class="form-control">
            <option value="">${esc(I18N.t('allTechs'))}</option>
            ${techs.map((t) => `<option value="${esc(t.userId)}" ${f.techId === t.userId ? 'selected' : ''}>${esc(getUserDisplayName(t))}</option>`).join('')}
          </select>
          <select id="flt-priority" class="form-control">
            <option value="">${esc(I18N.t('allPriorities'))}</option>
            ${['Low', 'Normal', 'Urgent', 'Safety'].map((p) => `<option value="${p}" ${f.priority === p ? 'selected' : ''}>${esc(I18N.tMap('priorities', p))}</option>`).join('')}
          </select>
          <select id="flt-pay" class="form-control">
            <option value="">${esc(I18N.t('allPaymentStatuses'))}</option>
            ${['Not Required', 'Pending', 'Paid'].map((ps) => `<option value="${ps}" ${f.paymentStatus === ps ? 'selected' : ''}>${esc(I18N.tMap('paymentStatuses', ps))}</option>`).join('')}
          </select>
          <input id="flt-from" type="date" class="form-control" value="${esc(f.dateFrom)}" title="${esc(I18N.t('dateFrom'))}" />
          <input id="flt-to" type="date" class="form-control" value="${esc(f.dateTo)}" title="${esc(I18N.t('dateTo'))}" />
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;">
          <button id="btn-apply-filters" class="btn btn-navy btn-sm" type="button">🔍 ${esc(I18N.t('requests'))}</button>
          <button id="btn-clear-filters" class="btn btn-outline btn-sm" type="button">${esc(I18N.t('clearFilters'))}</button>
        </div>
      </div>
      ${groupByToggle()}
      <div class="rq-list">
        ${(state.requests || []).length ? (state.groupBy === 'all' ? renderAllRequests(state.requests) : state.groupBy === 'tech' && canGroupByTech() ? renderByTech(state.requests) : renderByWho(state.requests)) : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('noRequests'))}</div>`}
      </div>
    `;
    bindGroupByToggle(root, renderRequestsList);
    const newBtn = document.getElementById('btn-home-new');
    if (newBtn) newBtn.onclick = () => navigate('new');
    root.querySelectorAll('[data-job]').forEach((b) => { b.onclick = () => navigate(b.dataset.job); });
    const gbs = root.querySelector('[data-group-by="status"]');
    if (gbs) gbs.textContent = I18N.lang === 'ar' ? 'حسب من عنده الطلب' : 'By who has it';

    const syncFilter = (id, key, autoRefresh) => {
      document.getElementById(id).onchange = (e) => {
        state.filters[key] = e.target.value;
        if (autoRefresh) refreshRequests().then(renderRequestsList);
      };
    };
    document.getElementById('flt-search').oninput = (e) => { state.filters.search = e.target.value; };
    document.getElementById('flt-search').onkeydown = (e) => { if (e.key === 'Enter') refreshRequests().then(renderRequestsList); };
    document.getElementById('btn-toggle-filters').onclick = () => { state.filtersOpen = !state.filtersOpen; root.querySelector('.rv-flt').classList.toggle('hidden', !state.filtersOpen); };
    root.querySelector('.rq-search').onclick = (e) => { if (e.target === e.currentTarget) document.getElementById('flt-search').focus(); };
    syncFilter('flt-branch', 'branchId', true);
    syncFilter('flt-status', 'status', true);
    syncFilter('flt-category', 'categoryId', true);
    syncFilter('flt-tech', 'techId', true);
    syncFilter('flt-priority', 'priority', true);
    syncFilter('flt-pay', 'paymentStatus', true);
    syncFilter('flt-from', 'dateFrom', true);
    syncFilter('flt-to', 'dateTo', true);

    document.getElementById('btn-apply-filters').onclick = () => refreshRequests().then(renderRequestsList);
    document.getElementById('btn-clear-filters').onclick = () => {
      state.filters = { search: '', branchId: '', status: '', categoryId: '', techId: '', priority: '', paymentStatus: '', dateFrom: '', dateTo: '' };
      refreshRequests().then(renderRequestsList);
    };
    bindRequestCards(root);
  }

  // --- Request Details & Actions ---
  // v105: before a technician or the chef closes a request with a cost, say whether the wallet covers it.
  // Enough: the cost comes off the wallet, as before. Not enough: the work closes as usual, nothing comes off the
  // wallet, and the request waits for finance to pay it (the server decides the same way when it closes).
  function walletNote(boxId, dueFn, input) {
    if (!state.session || !window.FLARE_WALLET) return;
    API.call('walletList', {}).then((w) => {
      const me = (w.wallets || []).find((x) => x.userId === state.session.userId);
      const box = document.getElementById(boxId);
      if (!me || !box) return;
      const ar = I18N.lang === 'ar';
      const f = (n) => Number(n || 0).toFixed(3) + (ar ? ' د.ك' : ' KD');
      const draw = () => {
        const due = Math.round(Number(dueFn() || 0) * 1000) / 1000;
        if (!(due > 0)) { box.innerHTML = ''; return; }
        box.innerHTML = me.balance + 0.0005 >= due
          ? `<div class="alert alert-info">${esc(ar ? 'سيُخصم ' + f(due) + ' من محفظتك، والرصيد الآن ' + f(me.balance) + '.' : f(due) + ' comes off your wallet; the balance now is ' + f(me.balance) + '.')}</div>`
          : `<div class="alert alert-warning"><strong>${esc(ar ? 'رصيد محفظتك لا يكفي' : 'Your wallet balance is too low')}</strong><br>${esc(ar ? 'الرصيد ' + f(me.balance) + ' والتكلفة ' + f(due) + '. يمكنك إنهاء العمل كالمعتاد، ويذهب الطلب إلى المالية بانتظار الدفع، ولا يُخصم شيء من محفظتك.' : 'The balance is ' + f(me.balance) + ' and the cost is ' + f(due) + '. You can finish the work as usual; the request goes to finance to pay, and nothing comes off your wallet.')}</div>`;
      };
      draw();
      if (input) input.addEventListener('input', draw);
    }).catch(() => {});
  }
  // v111 (Jan 2, Ahmed): up to five invoices when closing a request, each with a photo, a type and an amount.
  // The total becomes the actual cost; above the approved amount, the extra waits for the owner as today.
  const INV_MAX = 5;
  function invText() {
    return I18N.lang === 'en' ? {
      inv: 'Invoice', rm: 'Remove', pick: 'Add the invoice photo', change: 'Change photo', desc: 'Invoice type',
      chips: ['Purchases', 'Technician', 'Spare parts', 'Other'], other: 'or type another description', amt: 'Invoice amount (KWD)',
      add: 'Add another invoice', addSub: (n, m) => 'Optional · ' + n + ' of ' + m, total: 'Invoices total', appr: 'Approved amount',
      match: 'Matches the approved amount', less: (t) => 'Below the approved amount, so no approval is needed. The amount to pay becomes ' + t + '.',
      over: (z, a) => 'The extra ' + z + ' waits for the owner\'s approval. Finish the work as usual; the approved ' + a + ' stays until the owner approves.',
      reason: 'Reason for the extra (required)', dup: 'This invoice is already added', kwd: 'KWD', list: 'Invoices', open: 'View',
      label: 'Invoices (required: this request has an approved amount)', appendTitle: 'Add another invoice', photos: 'Add after-repair photos'
    } : {
      inv: 'فاتورة', rm: 'حذف', pick: 'إضافة صورة الفاتورة', change: 'تغيير الصورة', desc: 'نوع الفاتورة',
      chips: ['مشتريات', 'فني', 'قطع غيار', 'أخرى'], other: 'أو اكتب وصفاً آخر', amt: 'مبلغ الفاتورة (د.ك)',
      add: 'إضافة فاتورة أخرى', addSub: (n, m) => 'اختياري · ' + n + ' من ' + m, total: 'إجمالي الفواتير', appr: 'المبلغ المعتمد',
      match: 'مطابق للمبلغ المعتمد', less: (t) => 'أقل من المعتمد، ولا يحتاج موافقة. يصبح المبلغ المطلوب دفعه ' + t + '.',
      over: (z, a) => 'الزيادة ' + z + ' تنتظر موافقة صاحب الشركة. أنهِ العمل كالمعتاد، ويبقى المعتمد ' + a + ' حتى يوافق.',
      reason: 'سبب الزيادة (مطلوب)', dup: 'هذه الفاتورة مضافة من قبل', kwd: 'د.ك', list: 'الفواتير', open: 'عرض',
      label: 'الفواتير (مطلوبة لأن الطلب عليه مبلغ معتمد)', appendTitle: 'إضافة فاتورة أخرى', photos: 'إضافة صور بعد الإصلاح'
    };
  }
  function invCss() {
    if (document.getElementById('inv-css')) return;
    const st = document.createElement('style'); st.id = 'inv-css';
    st.textContent = '.inv-card{border:1px solid var(--border,#e2e8f0);border-radius:14px;padding:10px;margin-bottom:8px;background:rgba(255,255,255,.55)}'
      + '.inv-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:14px}'
      + '.inv-rm{background:none;border:0;color:#dc2626;font-weight:700;font-size:13px;padding:4px}'
      + '.inv-pick{display:flex;align-items:center;gap:10px;border:1.5px dashed #94a3b8;border-radius:12px;padding:10px;font-weight:700;font-size:14px;cursor:pointer;position:relative;overflow:hidden}'
      + '.inv-pick img{width:52px;height:52px;object-fit:cover;border-radius:8px}.inv-pick .inv-ic{width:52px;height:52px;border-radius:8px;background:#eef2ff;display:flex;align-items:center;justify-content:center;font-size:24px}'
      + '.inv-pick input{position:absolute;opacity:0;width:1px;height:1px;left:0;top:0}'
      + '.inv-lab{font-size:12px;font-weight:700;margin:10px 0 4px}.inv-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}'
      + '.inv-chip{border:1px solid #cbd5e1;border-radius:999px;padding:5px 12px;font-size:13px;background:#fff;color:inherit}.inv-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}'
      + '.inv-add{display:block;width:100%;border:2px dashed #64748b;border-radius:14px;padding:11px;text-align:center;font-weight:800;font-size:15px;background:transparent;color:inherit;margin-bottom:8px}'
      + '.inv-add small{display:block;font-weight:500;color:#64748b;font-size:12px;margin-top:2px}'
      + '.inv-tot{border-radius:12px;padding:9px 11px;font-size:13px;margin-bottom:8px;line-height:1.6}.inv-tot .n{font-weight:800;font-size:16px}'
      + '.inv-ok{background:#ecfdf5;border:1px solid #a7f3d0}.inv-ok b{color:#047857}.inv-info{background:#eff6ff;border:1px solid #bfdbfe}.inv-over{background:#fff7ed;border:1px solid #fdba74}.inv-over b{color:#c2410c}'
      + '.inv-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(148,163,184,.25);font-size:14px}';
    document.head.appendChild(st);
  }
  function invoiceBlock(boxId, opts) {
    const o = Object.assign({ approved: null, amounts: true, max: INV_MAX, onChange: null }, opts || {});
    const L = invText();
    const box = document.getElementById(boxId);
    if (!box) return null;
    invCss();
    const items = [{ file: null, key: '', chip: 0, text: '', amount: '' }];
    let reasonVal = '';
    box.innerHTML = '<div class="inv-list"></div><div class="inv-totbox"></div><div class="inv-addbox"></div>';
    const listEl = box.querySelector('.inv-list'), totEl = box.querySelector('.inv-totbox'), addEl = box.querySelector('.inv-addbox');
    const kwd = (n) => Number(n || 0).toFixed(3) + ' ' + L.kwd;
    const total = () => Math.round(items.reduce((t, it) => t + (Number(it.amount) > 0 ? Number(it.amount) : 0), 0) * 1000) / 1000;
    const diff = () => (o.approved === null || o.approved === undefined) ? 0 : Math.round((total() - Number(o.approved)) * 1000) / 1000;
    const changed = () => { if (o.onChange) o.onChange(total()); };
    function drawTotal() {
      if (!o.amounts || !items.some((x) => Number(x.amount) > 0)) { totEl.innerHTML = ''; return; }
      const t = total();
      if (o.approved === null || o.approved === undefined) { totEl.innerHTML = `<div class="inv-tot inv-info">${esc(L.total)}: <span class="n">${esc(kwd(t))}</span></div>`; return; }
      const d = diff();
      const head = `${esc(L.total)}: <span class="n">${esc(kwd(t))}</span><br>${esc(L.appr)}: ${esc(kwd(o.approved))}<br>`;
      if (Math.abs(d) <= 0.0005) totEl.innerHTML = `<div class="inv-tot inv-ok">${head}<b>✓ ${esc(L.match)}</b></div>`;
      else if (d < 0) totEl.innerHTML = `<div class="inv-tot inv-info">${head}${esc(L.less(kwd(t)))}</div>`;
      else {
        totEl.innerHTML = `<div class="inv-tot inv-over">${head}<b>⚠️ ${esc(L.over(kwd(d), kwd(o.approved)))}</b></div><div class="form-group"><label class="form-label">${esc(L.reason)}</label><textarea class="form-control" data-inv-reason>${esc(reasonVal)}</textarea></div>`;
        totEl.querySelector('[data-inv-reason]').oninput = (e) => { reasonVal = e.target.value; };
      }
    }
    function drawAdd() {
      const last = items[items.length - 1];
      addEl.innerHTML = last.file && items.length < o.max ? `<button type="button" class="inv-add" data-inv-add="1">＋ ${esc(L.add)}<small>${esc(L.addSub(items.length, o.max))}</small></button>` : '';
      const b = addEl.querySelector('[data-inv-add]');
      if (b) b.onclick = () => { items.push({ file: null, key: '', chip: 0, text: '', amount: '' }); drawList(); };
    }
    function drawList() {
      listEl.innerHTML = items.map((it, i) => `
        <div class="inv-card">
          <div class="inv-head"><strong>${esc(L.inv)} ${i + 1}</strong>${items.length > 1 ? `<button type="button" class="inv-rm" data-inv-rm="${i}">✕ ${esc(L.rm)}</button>` : ''}</div>
          <label class="inv-pick">${it.file ? (it.file.previewUrl ? `<img src="${esc(it.file.previewUrl)}" alt="">` : '<span class="inv-ic">📄</span>') + `<span>${esc(L.change)}</span>` : `<span class="inv-ic">📷</span><span>${esc(L.pick)}</span>`}<input type="file" accept="image/*,application/pdf" data-inv-file="${i}"></label>
          <div class="inv-lab">${esc(L.desc)}</div>
          <div class="inv-chips">${L.chips.map((c, k) => `<button type="button" class="inv-chip ${!it.text && it.chip === k ? 'on' : ''}" data-inv-chip="${i}:${k}">${esc(c)}</button>`).join('')}</div>
          <input class="form-control" data-inv-text="${i}" value="${esc(it.text)}" placeholder="${esc(L.other)}" maxlength="80">
          ${o.amounts ? `<div class="inv-lab">${esc(L.amt)}</div><input class="form-control" type="number" inputmode="decimal" min="0" step="0.001" dir="ltr" data-inv-amt="${i}" value="${esc(it.amount)}" placeholder="0.000">` : ''}
        </div>`).join('');
      listEl.querySelectorAll('[data-inv-file]').forEach((inp) => {
        inp.onchange = async (e) => {
          const i = Number(inp.dataset.invFile), f = e.target.files && e.target.files[0];
          if (!f) return;
          const key = [f.name, f.size, f.lastModified].join('|');
          if (items.some((x, j) => j !== i && x.key === key)) { showToast(L.dup); inp.value = ''; return; }
          const att = await FILES.readAttachment(f);
          if (att && items.some((x, j) => j !== i && x.file && x.file.base64Data === att.base64Data)) { showToast(L.dup); inp.value = ''; return; }
          items[i].file = att; items[i].key = key;
          drawList(); changed();
        };
      });
      listEl.querySelectorAll('[data-inv-rm]').forEach((b) => { b.onclick = () => { items.splice(Number(b.dataset.invRm), 1); if (!items.length) items.push({ file: null, key: '', chip: 0, text: '', amount: '' }); drawList(); changed(); }; });
      listEl.querySelectorAll('[data-inv-chip]').forEach((b) => { b.onclick = () => { const [i, k] = b.dataset.invChip.split(':').map(Number); items[i].chip = k; items[i].text = ''; drawList(); }; });
      listEl.querySelectorAll('[data-inv-text]').forEach((inp) => { inp.oninput = () => { const i = Number(inp.dataset.invText); items[i].text = inp.value; inp.parentElement.querySelectorAll('.inv-chip').forEach((c) => c.classList.toggle('on', !inp.value && Number(c.dataset.invChip.split(':')[1]) === items[i].chip)); }; });
      listEl.querySelectorAll('[data-inv-amt]').forEach((inp) => { inp.oninput = () => { items[Number(inp.dataset.invAmt)].amount = inp.value.trim(); drawTotal(); changed(); }; });
      drawTotal(); drawAdd();
    }
    drawList();
    return {
      total,
      count: () => items.filter((x) => x.file).length,
      check() {
        if (items.some((x) => !x.file)) return 'INVOICE_ATTACHMENT_REQUIRED';
        if (o.amounts && items.some((x) => !(Number(x.amount) > 0))) return 'INVOICE_AMOUNT_REQUIRED';
        if (o.amounts && diff() > 0.0005 && !reasonVal.trim()) return 'PRICE_DIFF_REASON_REQUIRED';
        return '';
      },
      reason: () => reasonVal.trim(),
      payload: () => items.map((x) => ({ file: { fileName: x.file.fileName, mimeType: x.file.mimeType, base64Data: x.file.base64Data }, desc: (x.text.trim() || L.chips[x.chip]), amount: x.amount })),
      first: () => items[0]
    };
  }

  async function execTransition(payload) {
    if (state.busy) return;
    state.busy = true;
    try {
      const updated = await API.call('transitionRequest', Object.assign({ requestId: state.selectedRequestId }, payload));
      state.currentDetail = updated;
      if (updated && updated.request) detailCache[updated.request.requestId] = updated;
      state.listFetchedAt = 0;
      closeModal();
      showToast(I18N.t('actionDone'));
      render();
      refreshRequests();
    } catch (e) {
      showToast(I18N.formatError(e.message), 4000);
      // A colleague got there first: show the request as it is now.
      if (e.message === 'PAYMENT_ALREADY_LOGGED') { closeModal(); loadDetail(state.selectedRequestId); refreshRequests(); }
    } finally {
      state.busy = false;
    }
  }


  // v68: history titles and system notes in the reader's language; typed notes stay as written.
  const RV_ACT = {
    ar: { CREATED: 'فُتح الطلب', QUOTATION_ADDED: 'عرض سعر جديد', QUOTATION_EDITED: 'تعديل عرض سعر', INVOICE_ADDED: 'صورة الفاتورة', PAYMENT_LOGGED: 'تسجيل الدفع', ACTUAL_COST_RECORDED: 'التكلفة الفعلية', MORE_QUOTES_REQUESTED: 'طلب عروض إضافية', PRICE_DIFF_REPORTED: 'فرق سعر', PRICE_DIFF_DECISION: 'قرار فرق السعر', REQUEST_EDITED: 'تعديل الطلب', PARTS_REQUESTED: 'طلب قطعة غيار', PARTS_APPROVED: 'اعتماد قطعة غيار', PARTS_RECEIVED: 'استلام قطعة غيار', PARTS_CANCELLED: 'إلغاء قطعة غيار', QUOTE_RESUBMITTED: 'إعادة إرسال العرض', ROLLBACK: 'إرجاع لمرحلة سابقة', ASSIGNED: 'تكليف', OWNER_DECISION: 'قرار صاحب الشركة', AUTO_CONFIRMED: 'تأكيد تلقائي', CHEF_REPAIR: 'إصلاح الشيف', CHEF_CLOSED: 'أقفله الشيف', WALLET_PAID: 'دفع من المحفظة', WALLET_SHORT: 'الرصيد لا يكفي', WALLET_BACK: 'رجع إلى المالية' },
    en: { CREATED: 'Request opened', QUOTATION_ADDED: 'New quote', QUOTATION_EDITED: 'Quote edited', INVOICE_ADDED: 'Invoice photo', PAYMENT_LOGGED: 'Payment logged', ACTUAL_COST_RECORDED: 'Actual cost', MORE_QUOTES_REQUESTED: 'More quotes requested', PRICE_DIFF_REPORTED: 'Price difference', PRICE_DIFF_DECISION: 'Price difference decision', REQUEST_EDITED: 'Request edited', PARTS_REQUESTED: 'Spare part requested', PARTS_APPROVED: 'Spare part approved', PARTS_RECEIVED: 'Spare part received', PARTS_CANCELLED: 'Spare part cancelled', QUOTE_RESUBMITTED: 'Quote sent back for approval', ROLLBACK: 'Moved back', ASSIGNED: 'Assigned', OWNER_DECISION: 'Owner decision', AUTO_CONFIRMED: 'Confirmed automatically', CHEF_REPAIR: 'Chef repair', CHEF_CLOSED: 'Closed by the chef', WALLET_PAID: 'Paid from wallet', WALLET_SHORT: 'Balance too low', WALLET_BACK: 'Back to finance' }
  };
  function rvEventTitle(ev) {
    const st = (s) => I18N.tMap('statuses', s);
    const acts = RV_ACT[I18N.lang === 'ar' ? 'ar' : 'en'];
    const a = ['STATUS_CHANGE', 'CREATED', 'ASSIGNED'].includes(ev.actionType) ? '' : acts[ev.actionType];
    if (ev.fromStatus && ev.toStatus && ev.fromStatus !== ev.toStatus) return (a ? a + ': ' : '') + st(ev.toStatus);
    return acts[ev.actionType] || st(ev.toStatus) || ev.actionType;
  }
  function rvNote(n) {
    n = String(n || '').trim();
    if (!n) return '';
    const ar = I18N.lang === 'ar';
    const cut = n.indexOf(' / ');
    if (cut > 0 && /[\u0600-\u06FF]/.test(n.slice(cut + 3)) && !/[\u0600-\u06FF]/.test(n.slice(0, cut))) {
      // a note the server writes in both languages, "English / Arabic"
      if (ar) return n.slice(cut + 3);
      const dash = n.slice(cut + 3).match(/ — (.*)$/);
      return n.slice(0, cut) + (dash ? ' — ' + dash[1] : '');
    }
    if (!ar) return n;
    const R = [
      [/^Recommended: (.+) \(([\d.]+) KWD\)$/, 'رُشّح: $1 ($2 د.ك)'],
      [/^Assigned (\d+) technician\(s\)$/, 'تكليف $1 فني'],
      [/^Inspection started$/, 'بدأت المعاينة'],
      [/^Approved \(([\d.]+) KWD\)\.?\s*(.*)$/, 'موافقة ($1 د.ك) $2'],
      [/^Approved$/, 'موافقة'],
      [/^Rejected: (.*)$/, 'رفض: $1'],
      [/^Revision Requested: (.*)$/, 'طلب تعديل: $1'],
      [/^Rejected quotation \((.+)\): (.*)$/, 'رُفض عرض $1: $2'],
      [/^(.+) — ([\d.]+) KWD$/, '$1 — $2 د.ك'],
      [/^Payment logged: ([\d.]+) KWD on (.+)$/, 'دُفع $1 د.ك بتاريخ $2'],
      [/^Automatically closed after auto-confirmation\.?$/, 'أُغلق تلقائياً بعد التأكيد'],
      [/^Auto-confirmed after (\d+) days without branch action\.?$/, 'تأكيد تلقائي بعد $1 أيام دون رد الفرع'],
      [/^Auto-confirmed after (\d+) hours without branch action\.?$/, 'تأكيد تلقائي بعد $1 ساعة دون رد الفرع'], // v82
      [/^Internal repair \(no purchase required\)$/, 'إصلاح داخلي بدون تكلفة'],
      [/^Work completed with after photo\(s\)$/, 'انتهى العمل مع صورة بعد الإصلاح'],
      [/^Sent to GS Review$/, 'أُرسل لمراجعة الخدمات العامة'],
      [/^Branch confirmed completion$/, 'أكّد الفرع انتهاء العمل'],
      [/^Request closed$/, 'أُغلق الطلب'],
      [/^Resumed from On Hold$/, 'استُؤنف بعد التعليق'],
      [/^Note saved$/, 'حُفظت الملاحظة'],
      [/^New quote$/, 'عرض سعر جديد'],
    ];
    for (const [re, to] of R) if (re.test(n)) return n.replace(re, to);
    return n;
  }

  // v79: a request opens at once from what the list already holds; photos, quotes, steps and buttons follow when the server answers
  function renderDetailPartial(req) {
    const root = document.getElementById('app-root');
    const RV = I18N.lang === 'ar'
      ? { inStage: 'في هذه المرحلة', late: 'متأخر', wait: 'جارٍ تحميل الصور وعروض الأسعار والخطوات…' }
      : { inStage: 'in this stage', late: 'Late', wait: 'Loading photos, quotes and steps…' };
    const isChef = !!req.chefPath;
    const techsText = isChef ? (req.chefTechName || I18N.t('chefTechPending')) : (req.assignedTechs && req.assignedTechs.length)
      ? req.assignedTechs.map((t) => getUserDisplayName(t)).join(', ')
      : I18N.t('notAssigned');
    root.innerHTML = `
      <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
        <button id="btn-back-list" class="btn btn-outline btn-sm rv-back" type="button">${window.FLARE_LOOK.icon('chev', 18)} ${esc(I18N.t('back'))}</button>
        <span style="font-size:12.5px;color:var(--text-muted);">${esc(formatDateShort(req.createdAt))}</span>
      </div>

      <div class="card rv-head">
        <div class="rv-top">
          ${window.FLARE_LOOK.catIcon(req, 26)}
          <div class="rv-top-t">
            <div class="rv-cat">${esc(I18N.localizedName(req.category))}</div>
            <div class="req-id rv-id">${esc(req.requestId)}</div>
          </div>
        </div>
        <div class="rc-pills rv-pills">
            <span class="badge ${statusClass(req.status)}">${esc(I18N.tMap('statuses', req.status))}</span>
            <span class="badge ${prioClass(req.priority)}">${esc(I18N.tMap('priorities', req.priority))}</span>
            ${req.autoConfirmed ? `<span class="badge badge-confirmed">${esc(I18N.t('autoConfirmedBadge'))}</span>` : ''}
        </div>
        ${req.holdOrCancelReason ? `<div class="alert alert-warning" style="margin-top:8px;">${esc(req.holdOrCancelReason)}</div>` : ''}
        ${moreQuotesOf(req) ? `<div class="alert alert-info" style="margin-top:8px;">🔁 ${esc(moreQuotesLabel())} · ${esc(I18N.lang === 'en' ? 'with the technician' : 'عند الفني')}<div class="muted-sm">${esc(I18N.lang === 'en' ? (moreQuotesOf(req).byEn || moreQuotesOf(req).byAr) : (moreQuotesOf(req).byAr || moreQuotesOf(req).byEn))} · ${esc(formatDateShort(moreQuotesOf(req).at))}</div></div>` : ''}
        <p class="rv-desc">${esc(req.description)}</p>

        <div class="rv-meta">${window.FLARE_LOOK.icon('pin', 16)} ${esc(I18N.localizedName(req.branch))}${req.branch && req.branch.mapsUrl ? ` <a href="${esc(req.branch.mapsUrl)}" target="_blank" rel="noopener">(${esc(I18N.t('mapsLink'))})</a>` : ''} · ${esc(I18N.localizedName(req.category))}${req.equipmentType ? ` · ${esc(eqLabel(req.categoryId, req.equipmentType))}${req.equipmentCode ? ` (${esc(req.equipmentCode)})` : ''}` : ''}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('user', 16)} ${esc(getOpenedByLabel(req))}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('wrench', 16)} ${esc(techsText)}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('clock', 16)} ${req.hoursInStage} ${esc(I18N.t('hoursUnit'))} ${esc(RV.inStage)}${req.isOverdue ? ` · <span style="color:var(--danger);font-weight:700">${esc(RV.late)}</span>` : ''}</div>
      </div>
      ${window.FLARE_LOOK.skel('rest')}
    `;
    document.getElementById('btn-back-list').onclick = backFromDetail;
  }

  function renderDetail() {
    const root = document.getElementById('app-root');
    if (!state.currentDetail) {
      root.innerHTML = window.FLARE_LOOK.skel('detail'); // v91
      return;
    }

    const detail = state.currentDetail;
    if (detail.partial) { renderDetailPartial(detail.request); return; } // v79
    const req = detail.request;
    const quotes = detail.quotations || [];
    const timeline = detail.timeline || [];
    const role = state.session.role;
    // The engineer follows and runs the workflow like the GS manager (assign, review, hold...).
    const isGS = role === 'GS Manager' || role === 'Engineer';
    // Technician supervisors work exactly like technicians; the title is only a label.
    const isSup = false;
    const isAssignedTech = (role === 'Technician' || role === 'Technician Supervisor') && (req.assignedTechIds || []).includes(state.session.userId);
    const isBranchResp = role === 'Branch Responsible' && (state.session.branchIds || []).includes(req.branchId);
    const isOwner = (role === 'Owner' || role === 'Engineer');
    // Finance acts only on requests the owner approved or that have a payment (v59: finance can read the rest from the dashboard).
    const isFinance = role === 'Finance' && (req.ownerDecision === 'Approved' || ['Pending', 'Paid'].includes(req.paymentStatus));

    const isChef = !!req.chefPath; // v63: the chef repairs and closes kitchen requests himself
    const techsText = isChef ? (req.chefTechName || I18N.t('chefTechPending')) : (req.assignedTechs && req.assignedTechs.length)
      ? req.assignedTechs.map((t) => getUserDisplayName(t)).join(', ')
      : I18N.t('notAssigned');

    // Build Role & State Action Buttons
    const actions = [];
    if (isGS && req.status === 'New') {
      actions.push(`<button class="btn btn-navy" data-act="startReview">${esc(I18N.t('startReviewBtn'))}</button>`);
    }
    if ((isGS || isSup) && ['New', 'Under Review', 'Assigned'].includes(req.status)) {
      actions.push(`<button class="btn btn-primary" data-act="assignTechs">${esc(I18N.t('assignTechsBtn'))}</button>`);
    }
    const payLocked = req.ownerDecision === 'Approved' || ['Pending', 'Paid'].includes(req.paymentStatus); // v68
    if ((isAssignedTech || isGS || isSup) && ['Assigned', 'Inspection'].includes(req.status) && !payLocked) {
      actions.push(`<button class="btn btn-success" data-act="internalRepair">${esc(I18N.t('internalRepairBtn'))}</button>`);
    }
    if ((isAssignedTech || isGS || isSup) && ['Assigned', 'Inspection'].includes(req.status)) {
      actions.push(`<button class="btn btn-outline" data-act="saveInspection">${esc(I18N.t('saveInspectionBtn'))}</button>`);
    }
    if ((((isAssignedTech || isGS || isSup) && ['Assigned', 'Inspection', 'Quotation Submitted'].includes(req.status)) || ((isGS || isAssignedTech) && ['New', 'Under Review'].includes(req.status))) && quotes.length < 5) {
      actions.push(`<button class="btn btn-navy" data-act="addQuotation">${esc(I18N.t('addQuotationBtn'))}</button>`);
    }
    if ((isAssignedTech || isSup) && req.status === 'Quotation Submitted' && quotes.length > 0) { // v80: not for the GS manager and the engineer
      actions.push(`<button class="btn btn-primary" data-act="sendToGsReview">${esc(I18N.t('sendToGsReviewBtn'))}</button>`);
    }
    if (isGS && ['Quotation Submitted', 'GS Review'].includes(req.status) && quotes.length < 5 && (req.assignedTechIds || []).length > 0) {
      actions.push(`<button class="btn btn-warning" data-act="requestMoreQuotes">${esc(I18N.t('requestMoreQuotesBtn'))}</button>`);
    }
    if (isOwner && req.status === 'Owner Approval') {
      actions.push(`<button class="btn btn-success" data-act="ownerApprove">${esc(I18N.t('ownerApproveBtn'))}</button>`);
      actions.push(`<button class="btn btn-warning" data-act="ownerRevision">${esc(I18N.t('ownerRevisionBtn'))}</button>`);
      actions.push(`<button class="btn btn-danger" data-act="ownerReject">${esc(I18N.t('ownerRejectBtn'))}</button>`);
      if ((req.assignedTechIds || []).length > 0 && !payLocked) actions.push(`<button class="btn btn-navy" data-act="requestMoreQuotes">${esc(I18N.lang === 'en' ? 'Ask for another quote' : 'طلب عرض سعر آخر')}</button>`); // v110
    }
    const pd = req.priceDiff || null;
    const pdPending = !!(pd && pd.status === 'Pending');
    if (isOwner && pdPending) {
      actions.push(`<button class="btn btn-success btn-big-cta" data-act="pdApprove">${esc(I18N.t('pdApproveBtn'))}</button>`);
      actions.push(`<button class="btn btn-danger" data-act="pdReject">${esc(I18N.t('pdRejectBtn'))}</button>`);
    }
    if (isGS && req.ownerDecision === 'Approved' && !pdPending && !req.walletUserId && ['Completed', 'Confirmed', 'Closed'].includes(req.status)) { // v111: correction only; closing uses the invoices total
      actions.push(`<button class="btn btn-outline" data-act="actualCost">${esc(I18N.lang === 'en' ? 'Correct the actual cost' : 'تصحيح التكلفة الفعلية')}</button>`);
    }
    if (isChef && (isBranchResp || isGS) && req.status === 'In Progress') {
      actions.push(`<button class="btn btn-success btn-big-cta" data-act="chefClose">${esc(I18N.t('chefCloseBtn'))}</button>`);
    }
    if (!isChef && (isAssignedTech || isGS || isSup) && (req.status === 'In Progress' || (['Assigned', 'Inspection'].includes(req.status) && req.ownerDecision === 'Approved')) && !pdPending) {
      actions.push(`<button class="btn btn-success btn-big-cta" data-act="completeWork">${esc(I18N.t('completeWorkBtn'))}</button>`);
    }
    if ((isBranchResp || isGS) && req.status === 'Completed' && !pdPending) {
      actions.push(`<button class="btn btn-success btn-big-cta" data-act="confirmWork">${esc(I18N.t('confirmCompletionBtn'))}</button>`);
    }
    if (isFinance && (req.ownerDecision === 'Approved' || (isChef && req.closedAt)) && req.paymentStatus === 'Pending' && !pdPending) {
      actions.push(`<button class="btn btn-primary btn-big-cta" data-act="logPayment">${esc(I18N.t('logPaymentBtn'))}</button>`);
    }
    const workDone = ['Completed', 'Confirmed', 'Closed'].includes(req.status);
    const invoiceMissing = req.ownerDecision === 'Approved' && workDone && !req.invoiceUrl;
    if ((isAssignedTech || isGS || isFinance) && !['Cancelled', 'Rejected'].includes(req.status) &&
        (req.ownerDecision === 'Approved' || workDone || (req.status === 'In Progress' && !isChef) || req.invoiceUrl)) {
      actions.push(`<button class="btn ${invoiceMissing ? 'btn-warning btn-big-cta' : 'btn-outline'}" data-act="addInvoice">${esc(I18N.t(req.invoiceUrl ? 'changeInvoiceBtn' : 'addInvoiceBtn'))}</button>`);
    }
    if (isGS && req.status === 'On Hold') {
      actions.push(`<button class="btn btn-primary" data-act="resume">${esc(I18N.t('resumeBtn'))}</button>`);
    }
    if (isGS && !['Closed', 'Cancelled', 'Rejected', 'On Hold'].includes(req.status)) {
      actions.push(`<button class="btn btn-outline" data-act="hold">${esc(I18N.t('holdBtn'))}</button>`);
    }
    if (isGS && WORKFLOW_ORDER.indexOf(req.status) > 0) {
      actions.push(`<button class="btn btn-outline" data-act="rollback">${esc(I18N.t('rollbackBtn'))}</button>`);
    }
    // The same quote can go back for approval without a new quote (v54), e.g. after it was turned down.
    const rsIdx = WORKFLOW_ORDER.indexOf(req.status);
    if ((isGS || isOwner) && rsIdx >= 0 && rsIdx < WORKFLOW_ORDER.indexOf('Owner Approval') &&
        !(isGS && ['Quotation Submitted', 'GS Review'].includes(req.status)) &&
        !['Pending', 'Paid'].includes(req.paymentStatus) && quotes.some((q) => q.status !== 'Rejected')) {
      actions.push(`<button class="btn btn-success" data-act="resubmitQuote">🔁 ${esc(I18N.t('resubmitQuoteBtn'))}</button>`);
    }
    // A rejected request can be opened again (v53), back to the stage it was rejected from or earlier.
    if (isGS && req.status === 'Rejected') {
      actions.push(`<button class="btn btn-warning" data-act="rollback">↩️ ${esc(I18N.t('reopenBtn'))}</button>`);
    }
    // The server says when the sender may edit (v52); an older server only sends canSelfCancel.
    if (req.canSenderEdit === true || (req.canSenderEdit === undefined && req.canSelfCancel === true && ['New', 'Assigned'].includes(req.status))) {
      actions.push(`<button class="btn btn-outline" data-act="editRequest">✏️ ${esc(I18N.t('editReqBtn'))}</button>`);
    }
    if ((isGS || (isBranchResp && req.status === 'New') || req.canSelfCancel === true) && !['Closed', 'Cancelled'].includes(req.status)) {
      actions.push(`<button class="btn btn-danger" data-act="cancel">${esc(I18N.t('cancelReqBtn'))}</button>`);
    }
    if (isGS && !['Closed', 'Cancelled', 'Rejected'].includes(req.status)) {
      actions.push(`<button class="btn btn-danger" data-act="reject">${esc(I18N.t('rejectReqBtn'))}</button>`);
    }
    /* v108: the permanent delete button is removed (Ahmed, Jan 2); cancel and reject stay */

    // v68: the next step first; rarely used buttons folded under "more options"
    const RV = I18N.lang === 'ar'
      ? { next: 'الخطوة التالية', more: 'خيارات أخرى', inStage: 'في هذه المرحلة', late: 'متأخر', photos: 'صور العطل' }
      : { next: 'Next step', more: 'More options', inStage: 'in this stage', late: 'Late', photos: 'Photos of the problem' };
    const RARE = ['actualCost', 'hold', 'rollback', 'cancel', 'reject', 'deletePermanent', 'editRequest', 'saveInspection']; // v80: more quotes shown
    const actOf = (h) => (h.match(/data-act="([a-zA-Z]+)"/) || [])[1];
    const mainActs = actions.filter((h) => !RARE.includes(actOf(h)));
    const moreActs = actions.filter((h) => RARE.includes(actOf(h)));
    root.innerHTML = `
      <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
        <button id="btn-back-list" class="btn btn-outline btn-sm rv-back" type="button">${window.FLARE_LOOK.icon('chev', 18)} ${esc(I18N.t('back'))}</button>
        <span style="font-size:12.5px;color:var(--text-muted);">${esc(formatDateShort(req.createdAt))}</span>
      </div>

      <div class="card rv-head">
        <div class="rv-top">
          ${window.FLARE_LOOK.catIcon(req, 26)}
          <div class="rv-top-t">
            <div class="rv-cat">${esc(I18N.localizedName(req.category))}</div>
            <div class="req-id rv-id">${esc(req.requestId)}</div>
          </div>
        </div>
        <div class="rc-pills rv-pills">
            <span class="badge ${statusClass(req.status)}">${esc(I18N.tMap('statuses', req.status))}</span>
            <span class="badge ${prioClass(req.priority)}">${esc(I18N.tMap('priorities', req.priority))}</span>
            ${req.autoConfirmed ? `<span class="badge badge-confirmed">${esc(I18N.t('autoConfirmedBadge'))}</span>` : ''}
        </div>
        ${req.holdOrCancelReason ? `<div class="alert alert-warning" style="margin-top:8px;">${esc(req.holdOrCancelReason)}</div>` : ''}
        ${moreQuotesOf(req) ? `<div class="alert alert-info" style="margin-top:8px;">🔁 ${esc(moreQuotesLabel())} · ${esc(I18N.lang === 'en' ? 'with the technician' : 'عند الفني')}<div class="muted-sm">${esc(I18N.lang === 'en' ? (moreQuotesOf(req).byEn || moreQuotesOf(req).byAr) : (moreQuotesOf(req).byAr || moreQuotesOf(req).byEn))} · ${esc(formatDateShort(moreQuotesOf(req).at))}</div></div>` : ''}
        <p class="rv-desc">${esc(req.description)}</p>

        <div class="rv-meta">${window.FLARE_LOOK.icon('pin', 16)} ${esc(I18N.localizedName(req.branch))}${req.branch && req.branch.mapsUrl ? ` <a href="${esc(req.branch.mapsUrl)}" target="_blank" rel="noopener">(${esc(I18N.t('mapsLink'))})</a>` : ''} · ${esc(I18N.localizedName(req.category))}${req.equipmentType ? ` · ${esc(eqLabel(req.categoryId, req.equipmentType))}${req.equipmentCode ? ` (${esc(req.equipmentCode)})` : ''}` : ''}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('user', 16)} ${esc(getOpenedByLabel(req))}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('wrench', 16)} ${esc(techsText)}</div>
        <div class="rv-meta">${window.FLARE_LOOK.icon('clock', 16)} ${req.hoursInStage} ${esc(I18N.t('hoursUnit'))} ${esc(RV.inStage)}${req.isOverdue ? ` · <span style="color:var(--danger);font-weight:700">${esc(RV.late)}</span>` : ''}</div>
      </div>

      ${(mainActs.length || moreActs.length) ? `
        <div class="card rv-next">
          ${mainActs.length ? `<h3 class="card-title">${esc(RV.next)}</h3><div style="display:flex;flex-direction:column;gap:8px;">${mainActs.join('')}</div>` : ''}
          ${moreActs.length ? `<details class="rv-more"><summary>${esc(RV.more)} (${moreActs.length})</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">${moreActs.join('')}</div></details>` : ''}
        </div>
      ` : ''}

      <div class="card">
        <h3 class="card-title">${esc(RV.photos)}</h3>
        <div class="photo-grid">
          ${(req.beforePhotos || []).map((p) => `
            <div class="photo-thumb-wrap">
              <img src="${esc(smallThumb(p.thumbUrl || p.viewUrl))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-lightbox="${esc(p.thumbUrl || p.viewUrl)}" alt="before" />
            </div>
          `).join('')}
        </div>
        ${req.inspectionNotes ? `<div class="alert alert-info" style="margin-top:12px;margin-bottom:0;"><strong>${esc(I18N.t('inspectionNotes'))}:</strong> ${esc(req.inspectionNotes)}</div>` : ''}
        ${isChef ? `<div class="alert alert-info" style="margin-top:12px;margin-bottom:0;">🧑‍🍳 ${req.closedAt ? `<strong>${esc(I18N.t('chefDoneTitle'))}</strong> · ${esc(I18N.t('chefTechLabel'))}: ${esc(req.chefTechName || '-')} · ${esc(I18N.t('chefAmountLabel'))}: ${esc(formatKwd(req.financeApprovedAmount || 0))}` : esc(I18N.t('chefPathNote'))}</div>` : ''}
      </div>

      ${quotes.length > 0 || (['Assigned', 'Inspection', 'Quotation Submitted', 'GS Review'].includes(req.status) && (isAssignedTech || isGS || isSup)) ? `
        <div class="card">
          <h3 class="card-title">
            <span>${esc(I18N.t('quotationsTitle'))}</span>
          </h3>
          <div class="quotes-compare">
            ${quotes.map((q) => `
              <div class="quote-card ${q.status === 'Accepted' ? 'accepted' : (q.status === 'Rejected' ? 'rejected' : (q.gsRecommended ? 'recommended' : ''))}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong>${esc(q.vendorName)}</strong>
                  <span class="badge ${q.status === 'Accepted' ? 'badge-closed' : (q.status === 'Rejected' ? 'badge-rejected' : 'badge-gs-review')}">${esc(I18N.tMap('quotationStatuses', q.status))}</span>
                </div>
                ${q.gsRecommended ? `<span class="badge badge-owner-approval" style="align-self:flex-start;">⭐ ${esc(I18N.t('gsRecommendedBadge'))}</span>` : ''}
                ${q.vendorPhone ? `<div style="font-size:13px;">📞 <a href="tel:${esc(q.vendorPhone)}" dir="ltr">${esc(q.vendorPhone)}</a></div>` : ''}
                <div class="quote-amount">${esc(formatKwd(q.amountKwd))}</div>
                <div style="font-size:13px;">${esc(q.itemsSummary)}</div>
                <div style="font-size:12px;color:var(--text-muted);">${esc(I18N.t('executionDuration'))}: ${esc(q.executionDuration || '—')} · ${esc(I18N.t('warrantyPeriod'))}: ${esc(q.warrantyPeriod || '—')}</div>
                ${q.attachmentUrl ? `<a href="${esc(q.attachmentUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${esc(I18N.t('viewAttachment'))}</a>` : ''}
                ${q.rejectionReason ? `<div class="alert alert-danger" style="margin:4px 0 0;padding:6px 8px;font-size:12px;">${esc(I18N.t('rejectionReason'))}: ${esc(q.rejectionReason)}</div>` : ''}
                ${['Quotation Submitted', 'GS Review'].includes(req.status) && q.status === 'Pending' && String(q.uploadedByUserId || '') === String(state.session.userId) ? `<button class="btn btn-outline btn-sm" style="align-self:flex-start;" data-edit-quote="${esc(q.quotationId)}">✏️ ${esc(I18N.t('editQuoteBtn'))}</button>` : ''}
                ${isGS && ['Quotation Submitted', 'GS Review'].includes(req.status) && q.status === 'Pending' ? `
                  <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" data-rec-quote="${esc(q.quotationId)}">${esc(I18N.t('recommendQuoteBtn'))}</button>
                    <button class="btn btn-danger btn-sm" data-rej-quote="${esc(q.quotationId)}">${esc(I18N.t('rejectQuoteBtn'))}</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${pd ? `
        <div class="card">
          <h3 class="card-title">${esc(I18N.t('pdTitle'))}</h3>
          ${pdPending ? `<div class="alert alert-warning" style="margin-bottom:8px;">⏳ ${esc(I18N.t('pdPendingNote'))}</div>` : ''}
          <div class="kv-grid">
            <div class="kv-item"><div class="kv-label">${esc(I18N.t('pdQuoted'))}</div><div class="kv-value">${esc(formatKwd(pd.quotedAmount))}</div></div>
            <div class="kv-item"><div class="kv-label">${esc(I18N.t('pdActual'))}</div><div class="kv-value">${esc(formatKwd(pd.actualCost))}</div></div>
            <div class="kv-item"><div class="kv-label">${esc(I18N.t('pdDiff'))}</div><div class="kv-value" style="color:${pd.diff > 0 ? 'var(--danger)' : 'inherit'};font-weight:700;">${pd.diff > 0 ? '+' : ''}${esc(formatKwd(pd.diff))}</div></div>
            <div class="kv-item"><div class="kv-label">${esc(I18N.t('pdStatus'))}</div><div class="kv-value">${esc(I18N.t(pd.status === 'Pending' ? 'pdStPending' : pd.status === 'Approved' ? 'pdStApproved' : pd.status === 'Rejected' ? 'pdStRejected' : 'pdStNone'))}</div></div>
            ${(pd.byAr || pd.byEn) ? `<div class="kv-item"><div class="kv-label">${esc(I18N.t('pdBy'))}</div><div class="kv-value">${esc(I18N.lang === 'ar' ? (pd.byAr || pd.byEn) : (pd.byEn || pd.byAr))}</div></div>` : ''}
          </div>
          ${pd.reason ? `<div style="margin-top:8px;font-size:13.5px;"><strong>${esc(I18N.t('pdReason'))}:</strong> ${esc(pd.reason)}</div>` : ''}
          ${pd.note ? `<div style="margin-top:4px;font-size:13.5px;"><strong>${esc(I18N.t('pdNote'))}:</strong> ${esc(pd.note)}</div>` : ''}
          ${pd.fileUrl ? `<div style="margin-top:10px;"><a href="${esc(pd.fileUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">🧾 ${esc(I18N.t('pdViewPhoto'))}</a></div>` : ''}
        </div>
      ` : ''}

      ${req.ownerDecision || req.paymentStatus !== 'Not Required' || req.invoiceUrl ? `
        <div class="card">
          <h3 class="card-title">${esc(I18N.t('paymentSection'))}</h3>
          ${(req.ownerDecision === 'Approved' && ['Completed', 'Confirmed', 'Closed'].includes(req.status) && !req.invoiceUrl) ? `<div style="color:var(--danger);font-weight:700;margin-bottom:8px;">⚠️ ${esc(I18N.t('invoiceMissingWarn'))}</div>` : ''}
          <div class="kv-grid">
            ${req.ownerDecision ? `
              <div class="kv-item">
                <div class="kv-label">${esc(I18N.t('ownerDecisionLabel'))}</div>
                <div class="kv-value">${esc(req.ownerDecision)} ${req.ownerNote ? '— ' + esc(req.ownerNote) : ''}</div>
              </div>
              ${(req.ownerDecisionByNameAr || req.ownerDecisionByNameEn) ? `
                <div class="kv-item">
                  <div class="kv-label">${esc(I18N.t('approvedByLabel'))}</div>
                  <div class="kv-value">${esc(I18N.lang === 'ar' ? (req.ownerDecisionByNameAr || req.ownerDecisionByNameEn) : (req.ownerDecisionByNameEn || req.ownerDecisionByNameAr))}</div>
                </div>
              ` : ''}
            ` : ''}
            <div class="kv-item">
              <div class="kv-label">${esc(I18N.t('paymentStatus'))}</div>
              <div class="kv-value"><span class="badge ${payClass(req.paymentStatus)}">${esc(I18N.tMap('paymentStatuses', req.paymentStatus))}</span></div>
            </div>
            <div class="kv-item">
              <div class="kv-label">${esc(I18N.t('approvedAmount'))}</div>
              <div class="kv-value">${esc(formatKwd(req.financeApprovedAmount))}</div>
            </div>
            ${req.paymentDate ? `
              <div class="kv-item">
                <div class="kv-label">${esc(I18N.t('paymentDate'))}</div>
                <div class="kv-value">${esc(req.paymentDate)}</div>
              </div>
            ` : ''}
          </div>
          ${(() => { const iv = req.invoices || [], L = invText(), rich = iv.length > 1 || iv.some((x) => x.desc || x.amount !== null); const canAdd = (isAssignedTech || isGS || isFinance) && !['Cancelled', 'Rejected'].includes(req.status) && iv.length >= 1 && iv.length < INV_MAX; invCss();
            const addBtn = canAdd ? `<button type="button" class="btn btn-outline btn-sm" data-act="appendInvoice" style="margin-top:8px;">＋ ${esc(L.appendTitle)}</button>` : '';
            if (!rich) return req.invoiceUrl ? `<div style="margin-top:10px;"><a href="${esc(req.invoiceUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">📄 ${esc(I18N.t('viewInvoice'))}</a>${addBtn ? ' ' + addBtn : ''}</div>` : '';
            const tot = iv.reduce((t, x) => t + (x.amount ? Number(x.amount) : 0), 0);
            return `<div style="margin-top:12px;"><div style="font-weight:800;margin-bottom:4px;">📄 ${esc(L.list)} (${iv.length})</div>${iv.map((x, i) => `<div class="inv-row"><span>${esc(x.desc || (L.inv + ' ' + (i + 1)))}${x.amount !== null ? ` · <b>${esc(Number(x.amount).toFixed(3))}</b> ${esc(L.kwd)}` : ''}</span><a href="${esc(x.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${esc(L.open)}</a></div>`).join('')}${tot > 0 ? `<div class="inv-row" style="border:0;"><b>${esc(L.total)}</b><b>${esc(tot.toFixed(3))} ${esc(L.kwd)}</b></div>` : ''}${addBtn}</div>`; })()}
        </div>
      ` : ''}

      ${(req.afterPhotos && req.afterPhotos.length > 0) ? `
        <div class="card">
          <h3 class="card-title">${esc(I18N.t('afterPhotos'))}</h3>
          <div class="photo-grid">
            ${req.afterPhotos.map((p) => `
              <div class="photo-thumb-wrap">
                <img src="${esc(smallThumb(p.thumbUrl || p.viewUrl))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-lightbox="${esc(p.thumbUrl || p.viewUrl)}" alt="after" />
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div id="parts-slot"></div>


      <div class="card">
        <h3 class="card-title">${esc(I18N.t('timelineTitle'))}</h3>
        <div class="timeline-list">
          ${timeline.filter((ev) => ev.actionType !== 'REMINDER_SENT').map((ev) => {
            const actorName = I18N.lang === 'ar' ? (ev.actorNameAr || ev.actorNameEn) : (ev.actorNameEn || ev.actorNameAr);
            const title = ev.actorRole === 'Accountant' ? ` (${I18N.tMap('roles', 'Accountant')})` : '';
            return `
              <div class="timeline-item">
                <div style="font-weight:700;font-size:13.5px;">
                  ${esc(actorName + title)} · <span style="color:var(--primary);">${esc(rvEventTitle(ev))}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted);">${esc(formatDateShort(ev.timestamp))}${ev.durationInPrevStageHours ? ` · ${ev.durationInPrevStageHours} ${esc(I18N.t('hoursUnit'))}` : ''}</div>
                ${rvNote(ev.note) ? `<div style="font-size:13px;margin-top:3px;">${esc(rvNote(ev.note))}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-back-list').onclick = backFromDetail;
    root.querySelectorAll('[data-lightbox]').forEach((img) => {
      img.onclick = () => openLightbox(img.dataset.lightbox);
    });

    if (window.FLARE_STORE) window.FLARE_STORE.renderParts(document.getElementById('parts-slot'), detail, () => loadDetail(req.requestId));

    // Quotation card buttons
    root.querySelectorAll('[data-rec-quote]').forEach((b) => {
      b.onclick = () => execTransition({ action: 'RECOMMEND_TO_OWNER', quotationId: b.dataset.recQuote });
    });
    root.querySelectorAll('[data-edit-quote]').forEach((b) => {
      b.onclick = () => openEditQuoteModal(quotes.find((x) => x.quotationId === b.dataset.editQuote));
    });
    root.querySelectorAll('[data-rej-quote]').forEach((b) => {
      b.onclick = () => openReasonModal(I18N.t('rejectQuoteBtn'), true, (reason) => {
        execTransition({ action: 'REJECT_QUOTATION', quotationId: b.dataset.rejQuote, rejectionReason: reason });
      });
    });

    // Action Bar bindings
    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.onclick = () => handleDetailAction(btn.dataset.act, detail);
    });
  }

  function openEditRequestModal(req) {
    const categories = categoriesForBranch((state.meta && state.meta.categories) || [], req.branchId);
    const er = {
      categoryId: req.categoryId,
      equipmentType: req.equipmentType || '',
      equipmentCode: req.equipmentCode || '',
      priority: req.priority,
      description: req.description || '',
      kept: (req.beforePhotos || []).slice(),
      added: []
    };
    const cats = categories.some((c) => c.categoryId === req.categoryId) ? categories : categories.concat([req.category || { categoryId: req.categoryId, nameAr: req.categoryId, nameEn: req.categoryId }]);
    const draw = () => {
      const selCat = cats.find((c) => c.categoryId === er.categoryId);
      const count = er.kept.length + er.added.length;
      openModal(`
        <h3 class="card-title">✏️ ${esc(I18N.t('editReqTitle'))}</h3>
        <div class="alert alert-info" style="margin-bottom:10px;font-size:13px;">${esc(I18N.t(req.editAsTech ? 'editReqHintTech' : 'editReqHint'))}</div>
        ${(state.currentDetail && (state.currentDetail.quotations || []).length) ? `<div class="alert alert-warning" style="margin-bottom:10px;font-size:13px;">${esc(I18N.t(req.editAsTech ? 'editReqQuotesNoteTech' : 'editReqQuotesNote'))}</div>` : ''}
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('category'))}</label>
          <select id="er-category" class="form-control">
            ${cats.map((c) => `<option value="${esc(c.categoryId)}" ${er.categoryId === c.categoryId ? 'selected' : ''}>${esc(I18N.localizedName(c))}</option>`).join('')}
          </select>
        </div>
        ${selCat && selCat.hasEquipmentSubfields ? `
          <div class="form-group">
            <label class="form-label">${esc(I18N.t('equipmentType'))}</label>
            <div class="pill-group">
              ${equipmentTypesFor(selCat.categoryId).map((eq) => `<button type="button" class="pill-option ${er.equipmentType === eq ? 'selected' : ''}" data-er-eq="${eq}">${esc(eqLabel(selCat.categoryId, eq))}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">${esc(I18N.t(selCat.categoryId === KITCHEN_CAT ? 'equipmentCodeOptional' : 'equipmentCode'))}</label>
            <input id="er-eq-code" class="form-control" value="${esc(er.equipmentCode)}" />
          </div>
        ` : ''}
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('priority'))}</label>
          <div class="pill-group">
            ${['Low', 'Normal', 'Urgent', 'Safety'].map((pr) => `<button type="button" class="pill-option ${er.priority === pr ? 'selected' : ''}" data-er-prio="${pr}">${esc(I18N.tMap('priorities', pr))}</button>`).join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('description'))}</label>
          <textarea id="er-desc" class="form-control">${esc(er.description)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('beforePhotos'))} (${count}/${MAX_REQUEST_PHOTOS})</label>
          <div class="photo-grid">
            ${er.kept.map((p, i) => `<div class="photo-thumb-wrap"><img src="${esc(smallThumb(p.thumbUrl || p.viewUrl))}" referrerpolicy="no-referrer" alt="photo" /><button type="button" class="photo-remove-btn" data-er-rm-kept="${i}">×</button></div>`).join('')}
            ${er.added.map((p, i) => `<div class="photo-thumb-wrap"><img src="${esc(p.previewUrl)}" alt="photo" /><button type="button" class="photo-remove-btn" data-er-rm-new="${i}">×</button></div>`).join('')}
          </div>
          <label class="btn btn-outline btn-block" style="cursor:pointer;margin-top:8px;">
            ${esc(I18N.t('pickCameraGallery'))}
            <input id="er-photos-input" type="file" accept="image/*" multiple style="display:none;" />
          </label>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="er-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('editReqSave'))}</button>
          <button id="er-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      const root = document.getElementById('modal-root');
      document.getElementById('er-cancel').onclick = closeModal;
      document.getElementById('er-category').onchange = (e) => { er.categoryId = e.target.value; er.equipmentType = ''; draw(); };
      document.getElementById('er-desc').oninput = (e) => { er.description = e.target.value; };
      const eqc = document.getElementById('er-eq-code');
      if (eqc) eqc.oninput = (e) => { er.equipmentCode = e.target.value; };
      root.querySelectorAll('[data-er-eq]').forEach((b) => { b.onclick = () => { er.equipmentType = b.dataset.erEq; draw(); }; });
      root.querySelectorAll('[data-er-prio]').forEach((b) => { b.onclick = () => { er.priority = b.dataset.erPrio; draw(); }; });
      root.querySelectorAll('[data-er-rm-kept]').forEach((b) => { b.onclick = () => { er.kept.splice(Number(b.dataset.erRmKept), 1); draw(); }; });
      root.querySelectorAll('[data-er-rm-new]').forEach((b) => { b.onclick = () => { er.added.splice(Number(b.dataset.erRmNew), 1); draw(); }; });
      document.getElementById('er-photos-input').onchange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        showToast(I18N.t('compressingImg'));
        for (const f of files) {
          if (er.kept.length + er.added.length >= MAX_REQUEST_PHOTOS) { showToast(I18N.t('photosLimitReached')); break; }
          er.added.push(await FILES.compressImage(f));
        }
        draw();
      };
      document.getElementById('er-ok').onclick = () => {
        if (er.kept.length + er.added.length < 1) { showToast(I18N.t('editReqNeedPhoto')); return; }
        execTransition({
          action: 'EDIT_REQUEST',
          categoryId: er.categoryId,
          equipmentType: er.equipmentType,
          equipmentCode: er.equipmentCode,
          priority: er.priority,
          description: er.description.trim(),
          keepPhotoIds: er.kept.map((p) => String(p.fileId)),
          newPhotos: er.added.map((p) => ({ fileName: p.fileName, mimeType: p.mimeType, base64Data: p.base64Data }))
        });
      };
    };
    draw();
  }

  function openEditQuoteModal(q) {
    if (!q) return;
    let quoteAtt = null;
    const phone = String(q.vendorPhone || '').replace(/^'/, '');
    openModal(`
      <h3 class="card-title">✏️ ${esc(I18N.t('editQuoteTitle'))}</h3>
      <div class="alert alert-info" style="margin-bottom:10px;font-size:13px;">${esc(I18N.t('editQuoteHint'))}</div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('vendorName'))}</label><input id="eq-vendor" class="form-control" value="${esc(q.vendorName || '')}" /></div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('vendorPhone'))}</label><input id="eq-phone" type="tel" inputmode="tel" dir="ltr" autocomplete="off" class="form-control" value="${esc(phone)}" /></div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('amountKwd'))}</label><input id="eq-amount" type="number" step="0.001" min="0" class="form-control" value="${esc(String(q.amountKwd))}" /></div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('itemsSummary'))}</label><textarea id="eq-items" class="form-control">${esc(q.itemsSummary || '')}</textarea></div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('executionDuration'))}</label><input id="eq-dur" class="form-control" value="${esc(q.executionDuration || '')}" /></div>
      <div class="form-group"><label class="form-label">${esc(I18N.t('warrantyPeriod'))}</label><input id="eq-war" class="form-control" value="${esc(q.warrantyPeriod || '')}" /></div>
      <div class="form-group">
        <label class="form-label">${esc(I18N.t('editQuoteNewFile'))}</label>
        <input id="eq-file" type="file" accept="image/*,application/pdf" class="form-control" />
      </div>
      <div style="display:flex;gap:8px;">
        <button id="eq-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('editQuoteSave'))}</button>
        <button id="eq-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
      </div>
    `);
    document.getElementById('eq-cancel').onclick = closeModal;
    document.getElementById('eq-file').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      quoteAtt = f ? await FILES.readAttachment(f) : null;
    };
    document.getElementById('eq-ok').onclick = () => {
      execTransition({
        action: 'EDIT_QUOTATION',
        quotationId: q.quotationId,
        vendorName: document.getElementById('eq-vendor').value.trim(),
        vendorPhone: document.getElementById('eq-phone').value.trim(),
        amountKwd: document.getElementById('eq-amount').value.trim(),
        itemsSummary: document.getElementById('eq-items').value.trim(),
        executionDuration: document.getElementById('eq-dur').value.trim(),
        warrantyPeriod: document.getElementById('eq-war').value.trim(),
        attachment: quoteAtt
      });
    };
  }

  function openReasonModal(title, required, onConfirm) {
    openModal(`
      <h3 class="card-title">${esc(title)}</h3>
      <div class="form-group">
        <label class="form-label">${esc(required ? I18N.t('reasonRequiredLabel') : I18N.t('noteOptionalLabel'))}</label>
        <textarea id="mdl-reason" class="form-control"></textarea>
      </div>
      <div style="display:flex;gap:8px;">
        <button id="mdl-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
        <button id="mdl-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
      </div>
    `);
    document.getElementById('mdl-cancel').onclick = closeModal;
    document.getElementById('mdl-ok').onclick = () => {
      const val = document.getElementById('mdl-reason').value.trim();
      if (required && !val) {
        showToast(I18N.formatError('REASON_REQUIRED'));
        return;
      }
      onConfirm(val);
    };
  }

  function handleDetailAction(act, detail) {
    const req = detail.request;
    if (act === 'startReview') {
      execTransition({ action: 'START_REVIEW' });
    } else if (act === 'assignTechs') {
      const techs = detail.technicians || [];
      openModal(`
        <h3 class="card-title">${esc(I18N.t('assignTechsBtn'))}</h3>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('selectTechsPrompt'))}</label>
          ${techs.map((t) => `
            <label style="display:flex;align-items:center;gap:8px;padding:8px 0;font-weight:600;">
              <input type="checkbox" class="chk-tech" value="${esc(t.userId)}" ${(req.assignedTechIds || []).includes(t.userId) ? 'checked' : ''} style="width:20px;height:20px;" />
              <span>${esc(getUserDisplayName(t))}</span>
            </label>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;">
          <button id="mdl-assign-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="mdl-assign-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('mdl-assign-cancel').onclick = closeModal;
      document.getElementById('mdl-assign-ok').onclick = () => {
        const selected = Array.from(document.querySelectorAll('.chk-tech:checked')).map((el) => el.value);
        if (!selected.length) { showToast(I18N.t('selectTechsPrompt')); return; }
        execTransition({ action: 'ASSIGN_TECHS', techIds: selected });
      };
    } else if (act === 'internalRepair') {
      openReasonModal(I18N.t('internalRepairBtn'), false, (note) => {
        execTransition({ action: 'INSPECTION_INTERNAL', inspectionNotes: note, note });
      });
    } else if (act === 'saveInspection') {
      openModal(`
        <h3 class="card-title">${esc(I18N.t('saveInspectionBtn'))}</h3>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('inspectionNotes'))}</label>
          <textarea id="mdl-insp-notes" class="form-control">${esc(req.inspectionNotes || '')}</textarea>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="mdl-insp-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="mdl-insp-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('mdl-insp-cancel').onclick = closeModal;
      document.getElementById('mdl-insp-ok').onclick = () => {
        execTransition({ action: 'SAVE_INSPECTION_NOTES', inspectionNotes: document.getElementById('mdl-insp-notes').value.trim(), needsPurchase: true });
      };
    } else if (act === 'editRequest') {
      openEditRequestModal(req);
    } else if (act === 'addQuotation') {
      let quoteAtt = null;
      openModal(`
        <h3 class="card-title">${esc(I18N.t('addQuotationBtn'))}</h3>
        <div class="form-group"><label class="form-label">${esc(I18N.t('vendorName'))}</label><input id="qt-vendor" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('vendorPhone'))}</label><input id="qt-phone" type="tel" inputmode="tel" dir="ltr" autocomplete="off" class="form-control" placeholder="+965" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('amountKwd'))}</label><input id="qt-amount" type="number" step="0.001" min="0" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('itemsSummary'))}</label><textarea id="qt-items" class="form-control"></textarea></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('executionDuration'))}</label><input id="qt-dur" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('warrantyPeriod'))}</label><input id="qt-war" class="form-control" /></div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('quoteAttachment'))}</label>
          <input id="qt-file" type="file" accept="image/*,application/pdf" class="form-control" />
        </div>
        <div style="display:flex;gap:8px;">
          <button id="qt-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="qt-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('qt-cancel').onclick = closeModal;
      document.getElementById('qt-file').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) quoteAtt = await FILES.readAttachment(f);
      };
      document.getElementById('qt-ok').onclick = () => {
        execTransition({
          action: 'ADD_QUOTATION',
          vendorName: document.getElementById('qt-vendor').value.trim(),
          vendorPhone: document.getElementById('qt-phone').value.trim(),
          amountKwd: Number(document.getElementById('qt-amount').value),
          itemsSummary: document.getElementById('qt-items').value.trim(),
          executionDuration: document.getElementById('qt-dur').value.trim(),
          warrantyPeriod: document.getElementById('qt-war').value.trim(),
          attachment: quoteAtt
        });
      };
    } else if (act === 'requestMoreQuotes') {
      openReasonModal(I18N.t('requestMoreQuotesBtn'), false, (note) => execTransition({ action: 'REQUEST_MORE_QUOTES', note }));
    } else if (act === 'sendToGsReview') {
      execTransition({ action: 'SEND_TO_GS_REVIEW' });
    } else if (act === 'ownerApprove') {
      openReasonModal(I18N.t('ownerApproveBtn'), false, (note) => execTransition({ action: 'OWNER_DECISION', decision: 'Approved', note }));
    } else if (act === 'ownerRevision') {
      openReasonModal(I18N.t('ownerRevisionBtn'), true, (note) => execTransition({ action: 'OWNER_DECISION', decision: 'Revision Requested', note }));
    } else if (act === 'ownerReject') {
      openReasonModal(I18N.t('ownerRejectBtn'), true, (note) => execTransition({ action: 'OWNER_DECISION', decision: 'Rejected', note }));
    } else if (act === 'chefClose') {
      const ccPhotos = [];
      let ccInvoice = null;
      openModal(`
        <h3 class="card-title">${esc(I18N.t('chefCloseBtn'))}</h3>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('afterPhotos'))}</label>
          ${invCss() || ''}<label class="inv-pick"><span class="inv-ic">📷</span><span>${esc(invText().photos)}</span><input id="cc-photos" type="file" accept="image/*" multiple /></label>
          <div id="cc-preview" class="photo-grid"></div>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('chefTechLabel'))}</label>
          <input id="cc-tech" class="form-control" />
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('chefAmountLabel'))}</label>
          <input id="cc-amount" type="number" inputmode="decimal" min="0" step="0.001" class="form-control" dir="ltr" />
        </div>
        <div id="cc-wallet"></div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('chefInvoiceLabel'))}</label>
          <div id="cc-invs"></div>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="cc-ok" class="btn btn-success" style="flex:1;" type="button">${esc(I18N.t('chefCloseOk'))}</button>
          <button id="cc-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('cc-cancel').onclick = closeModal;
      walletNote('cc-wallet', () => Number(document.getElementById('cc-amount').value || 0), document.getElementById('cc-amount'));
      document.getElementById('cc-photos').onchange = async (e) => {
        showToast(I18N.t('compressingImg'));
        for (const f of Array.from(e.target.files || [])) {
          if (ccPhotos.length >= MAX_REQUEST_PHOTOS) { showToast(I18N.t('photosLimitReached')); break; }
          ccPhotos.push(await FILES.compressImage(f));
        }
        document.getElementById('cc-preview').innerHTML = ccPhotos.map((p) => `<div class="photo-thumb-wrap"><img src="${esc(p.previewUrl)}" /></div>`).join('');
      };
      const ccAmt = document.getElementById('cc-amount');
      const ccBlock = invoiceBlock('cc-invs', { approved: null, onChange: (t) => { ccAmt.readOnly = t > 0; if (t > 0) ccAmt.value = t.toFixed(3); ccAmt.dispatchEvent(new Event('input')); } }); // v111: with invoices, the amount is their total
      document.getElementById('cc-ok').onclick = () => {
        const tech = document.getElementById('cc-tech').value.trim();
        const rawAmt = document.getElementById('cc-amount').value.trim();
        const amount = Number(rawAmt);
        if (!ccPhotos.length) { showToast(I18N.formatError('AFTER_PHOTO_REQUIRED')); return; }
        if (!tech) { showToast(I18N.formatError('CHEF_TECH_NAME_REQUIRED')); return; }
        if (rawAmt === '' || isNaN(amount) || amount < 0) { showToast(I18N.formatError('CHEF_AMOUNT_REQUIRED')); return; }
        const ccHas = ccBlock && ccBlock.count() > 0;
        if (ccHas) { const bad = ccBlock.check(); if (bad) { showToast(I18N.formatError(bad)); return; } }
        if (amount > 0 && !ccHas) { showToast(I18N.formatError('INVOICE_REQUIRED_TO_COMPLETE')); return; }
        execTransition({
          action: 'CHEF_CLOSE', invoices: ccHas ? ccBlock.payload() : undefined,
          photos: ccPhotos.map((p) => ({ fileName: p.fileName, mimeType: p.mimeType, base64Data: p.base64Data })),
          techName: tech,
          amount,
          invoiceFile: ccInvoice ? { fileName: ccInvoice.fileName, mimeType: ccInvoice.mimeType, base64Data: ccInvoice.base64Data } : undefined
        });
      };
    } else if (act === 'completeWork') {
      const afterPhotos = [];
      const cwNeedsInvoice = req.ownerDecision === 'Approved' && !req.invoiceUrl;
      let cwInvoice = null;
      openModal(`
        <h3 class="card-title">${esc(I18N.t('completeWorkBtn'))}</h3>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('afterPhotos'))}</label>
          ${invCss() || ''}<label class="inv-pick"><span class="inv-ic">📷</span><span>${esc(invText().photos)}</span><input id="cw-photos" type="file" accept="image/*" multiple /></label>
          <div id="cw-preview" class="photo-grid"></div>
        </div>
        ${cwNeedsInvoice ? `
        <div class="form-group">
          <label class="form-label">${esc(invText().label)}</label>
          <div id="cw-invs"></div>
        </div>` : ''}
        <div id="cw-wallet"></div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('noteOptionalLabel'))}</label>
          <textarea id="cw-note" class="form-control"></textarea>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="cw-ok" class="btn btn-success" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="cw-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('cw-cancel').onclick = closeModal;
      const cwApproved = req.financeApprovedAmount !== null && req.financeApprovedAmount !== undefined && req.financeApprovedAmount !== '' ? Number(req.financeApprovedAmount) : null;
      const cwBlock = cwNeedsInvoice ? invoiceBlock('cw-invs', { approved: cwApproved }) : null; // v111
      if (req.paymentStatus === 'Pending' && !req.walletUserId) walletNote('cw-wallet', () => { const a = Number(req.financeApprovedAmount || 0), t = cwBlock ? cwBlock.total() : 0; return (t > 0 ? Math.min(t, a) : a) - Number((req.priceDiff && req.priceDiff.paidBefore) || 0); }, document.getElementById('cw-invs'));
      document.getElementById('cw-photos').onchange = async (e) => {
        showToast(I18N.t('compressingImg'));
        for (const f of Array.from(e.target.files || [])) {
          if (afterPhotos.length >= MAX_REQUEST_PHOTOS) { showToast(I18N.t('photosLimitReached')); break; }
          afterPhotos.push(await FILES.compressImage(f));
        }
        document.getElementById('cw-preview').innerHTML = afterPhotos.map((p) => `<div class="photo-thumb-wrap"><img src="${esc(p.previewUrl)}" /></div>`).join('');
      };
      document.getElementById('cw-ok').onclick = () => {
        if (!afterPhotos.length) { showToast(I18N.formatError('AFTER_PHOTO_REQUIRED')); return; }
        if (cwBlock) { const bad = cwBlock.check(); if (bad) { showToast(I18N.formatError(bad)); return; } }
        execTransition({
          action: 'COMPLETE_WORK', invoices: cwBlock ? cwBlock.payload() : undefined, diffReason: cwBlock ? cwBlock.reason() : undefined,
          photos: afterPhotos.map((p) => ({ fileName: p.fileName, mimeType: p.mimeType, base64Data: p.base64Data })),
          invoiceFile: cwInvoice ? { fileName: cwInvoice.fileName, mimeType: cwInvoice.mimeType, base64Data: cwInvoice.base64Data } : undefined,
          note: document.getElementById('cw-note').value.trim()
        });
      };
    } else if (act === 'appendInvoice') {
      const L = invText();
      openModal(`<h3 class="card-title">${esc(L.appendTitle)}</h3><div id="ap-inv"></div><div style="display:flex;gap:8px;"><button id="ap-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button><button id="ap-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button></div>`);
      document.getElementById('ap-cancel').onclick = closeModal;
      const apBlock = invoiceBlock('ap-inv', { amounts: false, max: 1 });
      document.getElementById('ap-ok').onclick = () => {
        const bad = apBlock.check(); if (bad) { showToast(I18N.formatError(bad)); return; }
        const p = apBlock.payload()[0];
        execTransition({ action: 'ADD_INVOICE', append: true, invoiceFile: p.file, desc: p.desc });
      };
    } else if (act === 'addInvoice') {
      let addInv = null;
      openModal(`
        <h3 class="card-title">${esc(I18N.t(req.invoiceUrl ? 'changeInvoiceBtn' : 'addInvoiceBtn'))}</h3>
        <div class="form-group"><label class="form-label">${esc(I18N.t('invoicePhotoLabel'))}</label><input id="ai-file" type="file" accept="image/*,application/pdf" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('noteOptionalLabel'))}</label><input id="ai-note" class="form-control" /></div>
        <div style="display:flex;gap:8px;">
          <button id="ai-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="ai-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('ai-cancel').onclick = closeModal;
      document.getElementById('ai-file').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        addInv = f ? await FILES.readAttachment(f) : null;
      };
      document.getElementById('ai-ok').onclick = () => {
        if (!addInv) { showToast(I18N.formatError('INVOICE_ATTACHMENT_REQUIRED')); return; }
        execTransition({
          action: 'ADD_INVOICE',
          invoiceFile: { fileName: addInv.fileName, mimeType: addInv.mimeType, base64Data: addInv.base64Data },
          note: document.getElementById('ai-note').value.trim()
        });
      };
    } else if (act === 'actualCost') {
      let pdFile = null;
      const cur = req.financeApprovedAmount !== null && req.financeApprovedAmount !== undefined ? req.financeApprovedAmount : '';
      openModal(`
        <h3 class="card-title">${esc(I18N.t('actualCostBtn'))}</h3>
        <div class="alert alert-info" style="margin-bottom:10px;">${esc(I18N.t('pdCurrentApproved'))}: <strong>${esc(formatKwd(cur))}</strong><br>${esc(I18N.t('pdModalHint'))}</div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('pdActualLabel'))}</label><input id="pd-amt" type="number" step="0.001" min="0" inputmode="decimal" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('pdReasonLabel'))}</label><textarea id="pd-reason" class="form-control"></textarea></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('pdPhotoLabel'))}</label><input id="pd-file" type="file" accept="image/*,application/pdf" class="form-control" /></div>
        <div style="display:flex;gap:8px;">
          <button id="pd-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="pd-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('pd-cancel').onclick = closeModal;
      document.getElementById('pd-file').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        pdFile = f ? await FILES.readAttachment(f) : null;
      };
      document.getElementById('pd-ok').onclick = () => {
        const amt = document.getElementById('pd-amt').value.trim();
        const reason = document.getElementById('pd-reason').value.trim();
        if (!amt || !(Number(amt) > 0)) { showToast(I18N.formatError('ACTUAL_COST_REQUIRED')); return; }
        if (cur !== '' && Number(amt) > Number(cur) && !reason) { showToast(I18N.formatError('PRICE_DIFF_REASON_REQUIRED')); return; }
        execTransition({
          action: 'REPORT_ACTUAL_COST',
          actualAmount: amt,
          reason,
          priceFile: pdFile ? { fileName: pdFile.fileName, mimeType: pdFile.mimeType, base64Data: pdFile.base64Data } : undefined
        });
      };
    } else if (act === 'pdApprove') {
      openReasonModal(I18N.t('pdApproveBtn'), false, (note) => execTransition({ action: 'PRICE_DIFF_DECISION', decision: 'Approved', note }));
    } else if (act === 'pdReject') {
      openReasonModal(I18N.t('pdRejectBtn'), true, (note) => execTransition({ action: 'PRICE_DIFF_DECISION', decision: 'Rejected', note }));
    } else if (act === 'confirmWork') {
      openReasonModal(I18N.t('confirmCompletionBtn'), false, (note) => execTransition({ action: 'CONFIRM_COMPLETION', note }));
    } else if (act === 'logPayment') {
      let invFile = null;
      const today = new Date().toISOString().substring(0, 10);
      openModal(`
        <h3 class="card-title">${esc(I18N.t('logPaymentBtn'))}</h3>
        ${req.priceDiff && req.priceDiff.paidBefore !== null && req.priceDiff.paidBefore !== undefined ? `<div class="alert alert-info" style="margin-bottom:10px;">${esc(I18N.t('pdPaidBefore'))}: <strong>${esc(formatKwd(req.priceDiff.paidBefore))}</strong> · ${esc(I18N.t('pdRemaining'))}: <strong>${esc(formatKwd(Math.max(0, Number(req.financeApprovedAmount || 0) - Number(req.priceDiff.paidBefore))))}</strong><br>${esc(I18N.t('pdTotalHint'))}</div>` : ''}
        <div class="form-group"><label class="form-label">${esc(I18N.t('approvedAmount'))}</label><input id="pay-amt" type="number" step="0.001" value="${esc(req.financeApprovedAmount || '')}" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('paymentDate'))}</label><input id="pay-date" type="date" value="${today}" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('invoiceAttachment'))}</label><input id="pay-file" type="file" accept="image/*,application/pdf" class="form-control" /></div>
        <div class="form-group"><label class="form-label">${esc(I18N.t('noteOptionalLabel'))}</label><input id="pay-note" class="form-control" /></div>
        <div style="display:flex;gap:8px;">
          <button id="pay-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="pay-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('pay-cancel').onclick = closeModal;
      document.getElementById('pay-file').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) invFile = await FILES.readAttachment(f);
      };
      document.getElementById('pay-ok').onclick = () => {
        execTransition({
          action: 'LOG_PAYMENT',
          approvedAmount: Number(document.getElementById('pay-amt').value),
          paymentDate: document.getElementById('pay-date').value,
          invoiceFile: invFile || undefined,
          note: document.getElementById('pay-note').value.trim()
        });
      };
    } else if (act === 'hold') {
      openReasonModal(I18N.t('holdBtn'), true, (note) => execTransition({ action: 'HOLD_REQUEST', note }));
    } else if (act === 'resume') {
      execTransition({ action: 'RESUME_REQUEST' });
    } else if (act === 'cancel') {
      openReasonModal(I18N.t('cancelReqBtn'), true, (note) => execTransition({ action: 'CANCEL_REQUEST', note }));
    } else if (act === 'reject') {
      openReasonModal(I18N.t('rejectReqBtn'), true, (note) => execTransition({ action: 'REJECT_REQUEST', note }));
    } else if (act === 'resubmitQuote') {
      const open = (detail.quotations || []).filter((q) => q.status !== 'Rejected');
      const pre = (open.find((q) => q.quotationId === req.selectedQuotationId) || open.find((q) => q.gsRecommended === true || String(q.gsRecommended) === 'true') || open[0] || {}).quotationId;
      openModal(`
        <h3 class="card-title">🔁 ${esc(I18N.t('resubmitQuoteBtn'))}</h3>
        <div class="alert alert-info" style="margin-bottom:10px;font-size:13px;">${esc(I18N.t('resubmitQuoteHint'))}</div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('resubmitQuotePick'))}</label>
          <select id="rs-quote" class="form-control">
            ${open.map((q) => `<option value="${esc(q.quotationId)}"${q.quotationId === pre ? ' selected' : ''}>${esc(q.vendorName || '')} - ${esc(formatKwd(q.amountKwd))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('reasonRequiredLabel'))}</label>
          <textarea id="rs-note" class="form-control" placeholder="${esc(I18N.t('resubmitQuotePlaceholder'))}"></textarea>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="rs-ok" class="btn btn-success" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="rs-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('rs-cancel').onclick = closeModal;
      document.getElementById('rs-ok').onclick = () => {
        const note = document.getElementById('rs-note').value.trim();
        if (!note) { showToast(I18N.formatError('REASON_REQUIRED')); return; }
        execTransition({ action: 'RESUBMIT_QUOTE', quotationId: document.getElementById('rs-quote').value, note });
      };
    } else if (act === 'rollback') {
      const curIdx = WORKFLOW_ORDER.indexOf(req.status);
      const reopening = req.status === 'Rejected';
      const prevIdx = WORKFLOW_ORDER.indexOf(req.previousStatus || '');
      const earlier = reopening
        ? WORKFLOW_ORDER.slice(0, prevIdx >= 0 ? prevIdx + 1 : 2)
        : WORKFLOW_ORDER.slice(0, curIdx > 0 ? curIdx : 1);
      openModal(`
        <h3 class="card-title">${esc(I18N.t(reopening ? 'reopenBtn' : 'rollbackBtn'))}</h3>
        ${reopening ? `<div class="alert alert-info" style="margin-bottom:10px;font-size:13px;">${esc(I18N.t('reopenHint'))}</div>` : ''}
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('targetStage'))}</label>
          <select id="rb-stage" class="form-control">
            ${earlier.map((st) => `<option value="${esc(st)}">${esc(I18N.tMap('statuses', st))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(I18N.t('reasonRequiredLabel'))}</label>
          <textarea id="rb-reason" class="form-control"></textarea>
        </div>
        <div style="display:flex;gap:8px;">
          <button id="rb-ok" class="btn btn-warning" style="flex:1;" type="button">${esc(I18N.t('submitAction'))}</button>
          <button id="rb-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
        </div>
      `);
      document.getElementById('rb-cancel').onclick = closeModal;
      document.getElementById('rb-ok').onclick = () => {
        const note = document.getElementById('rb-reason').value.trim();
        if (!note) { showToast(I18N.formatError('REASON_REQUIRED')); return; }
        execTransition({ action: 'ROLLBACK_STAGE', targetStatus: document.getElementById('rb-stage').value, note });
      };
    }
  }

  // --- Main Render ---
  function render() {
    I18N.applyDirection();
    renderChrome();
    if (!state.session) {
      renderLogin();
      return;
    }
    if (isCleaner() && !(isBuyer() && state.route === 'store')) state.route = 'cleaning';
    if (state.route === 'cleaning' && !canClean()) state.route = 'home';
    if (state.route === 'store' && noStore()) { state.route = 'requests'; setHash('#/requests', true); } // v72
    if (state.route === 'reports' && noReports()) { state.route = 'requests'; setHash('#/requests', true); } // v77
    if (state.route === 'home' && !finHome()) { // v70: the merged page, also when the app opens
      state.route = 'requests';
      const h = window.location.hash || '';
      if (h === '' || h === '#' || h === '#/' || h === '#/home') setHash('#/requests', true);
    }
    if (state.route === 'new') renderNewRequest();
    else if (state.route === 'detail') renderDetail();
    else if (state.route === 'requests') renderRequestsList();
    else if (state.route === 'store' && window.FLARE_STORE) window.FLARE_STORE.render();
    else if (state.route === 'cleaning' && window.FLARE_CLEANING) window.FLARE_CLEANING.render();
    else if (state.route === 'wallet' && window.FLARE_WALLET) window.FLARE_WALLET.render();
    else if (['dashboard', 'reports', 'admin'].includes(state.route) && window.FLARE_EXT) window.FLARE_EXT.render(state.route);
    else renderHome();
  }

  // v71: the GS manager sees the app as another user sees it, to look only. The server refuses every action
  // in that mode; the phone keeps nothing of that user's, and a reload brings the manager back.
  function clearUserData() {
    state.requests = [];
    state.listFetchedAt = 0;
    state.listIsFiltered = false;
    state.currentDetail = null;
    state.selectedRequestId = null;
    state.actionRequiredCount = 0;
    state.storeActionCount = 0;
    state.cleaningActionCount = 0;
    state.cleaningToo = false;
    state.filters = { search: '', branchId: '', status: '', categoryId: '', techId: '', priority: '', paymentStatus: '', dateFrom: '', dateTo: '' };
    state.filtersOpen = false;
    state.closedTech = {};
    state.homeTab = 'inbox';
    state.meta = { branches: [], categories: [], technicians: [] };
    Object.keys(detailCache).forEach((k) => { delete detailCache[k]; });
    backPlace = null; restorePlace = null; detailPushed = false;
    if (window.FLARE_STORE) window.FLARE_STORE.reset();
    if (window.FLARE_CLEANING) window.FLARE_CLEANING.reset();
    if (window.FLARE_WALLET) window.FLARE_WALLET.reset();
    if (window.FLARE_EXT && window.FLARE_EXT.resetData) window.FLARE_EXT.resetData();
  }
  async function startViewAs(userId) {
    if (state.busy || !state.session || state.session.role !== 'GS Manager' || state.viewAs) return;
    state.busy = true;
    const real = state.session;
    try {
      API.setViewAs(userId);
      const data = await API.call('me', {});
      if (!data || !data.session || data.session.userId !== userId) throw new Error('USER_NOT_FOUND');
      clearUserData();
      state.viewAs = { real };
      state.session = data.session;
      state.cleaningToo = !!data.session.cleaningToo;
      state.busy = false;
      navigate('home');
    } catch (e) {
      API.setViewAs('');
      state.session = real;
      showToast(I18N.formatError(e.message), 4000);
    } finally {
      state.busy = false;
    }
  }
  function endViewAs() {
    if (!state.viewAs) return;
    const real = state.viewAs.real;
    API.setViewAs('');
    state.viewAs = null;
    closeModal();
    clearUserData();
    state.session = real;
    navigate('admin');
  }

  // Shared helpers for the Dashboard / Reports / Admin module (ext.js)
  window.FLARE_APP = {
    reqRowHtml, renderRequestCard, whoIcon,
    startViewAs, endViewAs,
    state, esc, showToast, openModal, closeModal, navigate, render,
    formatKwd, formatDateShort, statusClass, refreshRequests, listReady, renderChrome, smallThumb, openLightbox, openReasonModal,
    renderPayBox, bindPayBox, renderRequestCard, bindRequestCards, renderPaidBox, payCountWord, payMoney, lookSheetHtml
  };

  // --- Global Events & Boot ---
  document.getElementById('btn-lang-toggle').onclick = async () => {
    const nextLang = I18N.lang === 'ar' ? 'en' : 'ar';
    I18N.setLanguage(nextLang);
    render();
    if (state.session && API.isConfigured() && !state.viewAs) {
      try {
        await API.call('setLanguage', { lang: nextLang });
        state.session.preferredLang = nextLang;
        API.setSession(state.session);
      } catch (ignored) {}
    }
  };

  document.getElementById('btn-change-pin').onclick = () => {
    if (!state.session) return;
    const pinInput = (id, label) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label><input id="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" class="form-control" /></div>`;
    openModal(`
      <h3 class="card-title">${esc(I18N.t('changePin'))}</h3>
      ${pinInput('cp-cur', I18N.t('currentPinLabel'))}
      ${pinInput('cp-new', I18N.t('newPinLabel'))}
      ${pinInput('cp-new2', I18N.t('confirmNewPinLabel'))}
      <div style="display:flex;gap:8px;">
        <button id="cp-ok" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('save'))}</button>
        <button id="cp-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button>
      </div>
    `);
    document.getElementById('cp-cancel').onclick = closeModal;
    const okBtn = document.getElementById('cp-ok');
    okBtn.onclick = async () => {
      const cur = document.getElementById('cp-cur').value.trim();
      const np = document.getElementById('cp-new').value.trim();
      const np2 = document.getElementById('cp-new2').value.trim();
      if (!cur || !np || !np2) { showToast(I18N.t('pinFieldsRequired')); return; }
      if (!/^\d{4,8}$/.test(np)) { showToast(I18N.formatError('PIN_INVALID_FORMAT')); return; }
      if (np !== np2) { showToast(I18N.t('pinMismatch')); return; }
      if (np === cur) { showToast(I18N.formatError('PIN_SAME_AS_OLD')); return; }
      okBtn.disabled = true;
      try {
        await API.call('changeOwnPin', { currentPin: cur, newPin: np });
        closeModal();
        showToast(I18N.t('pinChangedOk'));
      } catch (err) {
        okBtn.disabled = false;
        showToast(I18N.formatError(err.message));
      }
    };
  };

  // --- Phone notifications (Web Push) ---
  function urlB64ToBytes(s) {
    const pad = '='.repeat((4 - (s.length % 4)) % 4);
    const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
  }
  function pushSupported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }
  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function deviceLabel() {
    const ua = navigator.userAgent;
    if (/iphone/i.test(ua)) return 'iPhone';
    if (/ipad/i.test(ua) || isIos()) return 'iPad';
    if (/android/i.test(ua)) return 'Android';
    if (/mac/i.test(ua)) return 'Mac';
    if (/windows/i.test(ua)) return 'Windows';
    return 'Browser';
  }
  async function currentPushSub() {
    if (!pushSupported()) return null;
    const reg = await navigator.serviceWorker.ready;
    return reg.pushManager.getSubscription();
  }
  async function subscribePush() {
    const reg = await navigator.serviceWorker.ready;
    const keyRes = await API.call('getPushKey', {});
    const appKey = urlB64ToBytes(keyRes.key);
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey) {
      const cur = new Uint8Array(sub.options.applicationServerKey);
      if (cur.length !== appKey.length || cur.some((b, i) => b !== appKey[i])) { await sub.unsubscribe(); sub = null; }
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
    await API.call('savePushSub', { sub: sub.toJSON(), device: deviceLabel() });
    return sub;
  }
  async function syncPushSilently() {
    try {
      if (!state.session || state.viewAs || !pushSupported() || Notification.permission !== 'granted') return;
      if (!(await currentPushSub())) return;
      await subscribePush();
    } catch (ignored) {}
  }
  async function dropPushOnLogout() {
    try {
      const sub = await currentPushSub();
      if (!sub) return;
      try { await API.call('deletePushSub', { endpoint: sub.endpoint }); } catch (ignored) {}
      await sub.unsubscribe();
    } catch (ignored) {}
  }
  async function openNotifyModal() {
    if (!state.session) return;
    let html = `<h3 class="card-title">🔔 ${esc(I18N.t('notifyTitle'))}</h3>`;
    let sub = null;
    if (!pushSupported()) {
      html += `<p class="muted-sm">${esc(isIos() && !isStandalone() ? I18N.t('notifyIosHint') : I18N.t('notifyUnsupported'))}</p>`;
    } else {
      try { sub = await currentPushSub(); } catch (ignored) {}
      const blocked = Notification.permission === 'denied';
      const on = !!sub && Notification.permission === 'granted';
      html += `<p class="muted-sm">${esc(blocked ? I18N.t('notifyBlocked') : (on ? I18N.t('notifyOn') : I18N.t('notifyOff')))}</p>`;
      if (isIos() && !isStandalone()) html += `<p class="muted-sm">${esc(I18N.t('notifyIosHint'))}</p>`;
      html += `<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">`;
      if (on) {
        html += `<button id="nt-test" class="btn btn-primary" type="button">${esc(I18N.t('notifyTest'))}</button>`;
        html += `<button id="nt-off" class="btn btn-outline" type="button">${esc(I18N.t('notifyDisable'))}</button>`;
      } else if (!blocked) {
        html += `<button id="nt-on" class="btn btn-primary" type="button">${esc(I18N.t('notifyEnable'))}</button>`;
      }
      html += `</div>`;
    }
    html += `<button id="nt-close" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">${esc(I18N.t('cancel'))}</button>`;
    openModal(html);
    document.getElementById('nt-close').onclick = closeModal;
    const onBtn = document.getElementById('nt-on');
    if (onBtn) onBtn.onclick = async () => {
      onBtn.disabled = true;
      try {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') { showToast(I18N.t('notifyBlocked'), 6000); closeModal(); return; }
        await subscribePush();
        showToast(I18N.t('notifyEnabledOk'), 4000);
        openNotifyModal();
      } catch (err) {
        onBtn.disabled = false;
        showToast(err && /^[A-Z_]+$/.test(err.message || '') ? I18N.formatError(err.message) : I18N.t('notifyFailed'), 5000);
      }
    };
    const offBtn = document.getElementById('nt-off');
    if (offBtn) offBtn.onclick = async () => {
      offBtn.disabled = true;
      await dropPushOnLogout();
      showToast(I18N.t('notifyDisabledOk'));
      openNotifyModal();
    };
    const testBtn = document.getElementById('nt-test');
    if (testBtn) testBtn.onclick = async () => {
      testBtn.disabled = true;
      try {
        await subscribePush();
        const r = await API.call('pushTest', {});
        showToast(r && r.sent ? I18N.t('notifyTestSent') : I18N.t('notifyTestNone'), 5000);
      } catch (err) {
        showToast(I18N.formatError(err.message), 5000);
      }
      testBtn.disabled = false;
    };
  }
  document.getElementById('btn-notify').onclick = openNotifyModal;

  // Keeping the place in a list: the phone's back button, the tapped card, the late refresh, and the person taking over.
  window.addEventListener('hashchange', onHashChange);
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest(REQ_ATTRS.map((a) => '[' + a + ']').join(',')) : null;
    if (t) lastTapped = t;
  }, true);
  ['touchstart', 'wheel', 'mousedown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { restorePlace = null; }, { capture: true, passive: true }));
  if (window.MutationObserver) {
    const placeRoot = document.getElementById('app-root');
    if (placeRoot) new window.MutationObserver(queuePlace).observe(placeRoot, { childList: true, subtree: true });
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (ev) => {
      const d = ev.data || {};
      if (d.type === 'flare-open' && state.session) {
        const m = String(d.url || '').match(/#\/request\/(.+)$/);
        if (m) navigate('detail', { requestId: decodeURIComponent(m[1]) });
        else if (d.url === '#/store') navigate('store');
        else if (d.url === '#/cleaning' || isCleaner()) openCleaning();
        else { refreshRequests().then(render); }
      }
    });
  }

  document.getElementById('btn-logout').onclick = async () => {
    await dropPushOnLogout();
    try { await API.call('logout', {}); } catch (ignored) {}
    API.clearSession();
    state.session = null;
    state.requests = [];
    state.listFetchedAt = 0;
    state.currentDetail = null;
    state.storeActionCount = 0;
    state.cleaningActionCount = 0;
    state.cleaningToo = false;
    state.route = 'home';
    if (window.FLARE_STORE) window.FLARE_STORE.reset();
    if (window.FLARE_CLEANING) window.FLARE_CLEANING.reset();
    loadLoginUsers().then(render);
  };

  // Keyboard support for PIN entry on desktop
  window.addEventListener('keydown', (e) => {
    if (state.session || document.activeElement.tagName === 'SELECT') return;
    if (/^\d$/.test(e.key) && state.pinBuffer.length < 8) {
      state.pinBuffer += e.key;
      renderLogin();
    } else if (e.key === 'Backspace' && state.pinBuffer.length > 0) {
      state.pinBuffer = state.pinBuffer.slice(0, -1);
      renderLogin();
    } else if (e.key === 'Enter' && state.pinBuffer.length >= 4) {
      submitLogin();
    }
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    // v78: when the app comes back to the screen, look for a new version in the background; it shows at the next opening
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  // Boot
  // v85: the loading screen goes as soon as the first screen is ready (or after 12 seconds at most)
  // v101: while the opening film plays, the start-up screen waits for the film to end (never longer than the film)
  function bootDone() { const s = document.getElementById('boot-splash'); if (!s || s.classList.contains('gone')) return;
    const hide = () => { s.classList.add('gone'); setTimeout(() => s.remove(), 400); };
    try { if (window.FLARE_OPENING && window.FLARE_OPENING.hold(hide)) return; } catch (e) {}
    hide(); }
  setTimeout(bootDone, 12000);
  (async function boot() {
    I18N.applyDirection();
    render();
    // The store, cleaning and reports screens are in files that load after this one. Wait for them, or a reload there shows an empty page.
    if (document.readyState === 'loading') await new Promise((done) => document.addEventListener('DOMContentLoaded', done, { once: true }));
    if (!state.session) {
      await loadLoginUsers();
      render();
      bootDone();
    } else {
      const hash = window.location.hash || '';
      state.cleaningToo = !!state.session.cleaningToo;
      if ((isCleaner() && !(isBuyer() && hash === '#/store')) || hash === '#/cleaning') {
        await openCleaning();
        if (!isCleaner()) refreshRequests();
        syncPushSilently();
        return;
      }
      if (hash.startsWith('#/request/')) {
        const rid = hash.replace('#/request/', '').trim();
        if (rid) {
          navigate('detail', { requestId: rid });
          return;
        }
      }
      if (hash === '#/wallet' && window.FLARE_WALLET && window.FLARE_WALLET.canSee(state.session)) {
        navigate('wallet');
        refreshRequests();
        syncPushSilently();
        return;
      }
      if (hash === '#/store') {
        navigate('store');
        refreshRequests();
        syncPushSilently();
        return;
      }
      hydrateRequestsFromCache();
      render();
      if ((state.requests || []).length) bootDone();
      await refreshRequests();
      render();
      syncPushSilently();
    }
  })().finally(bootDone);
})();
