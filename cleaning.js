/**
 * Flare Maintenance App — Cleaning supplies: the monthly count (from the 25th), the order, budget, approval and the purchase list.
 * Loaded after store.js. The server (Cleaning*.gs) checks every rule again; prices and budgets come only from the server.
 */
(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const APP = window.FLARE_APP;
  const EXT = window.FLARE_EXT;
  const esc = APP.esc;

  // ---------------------------------------------------------------- wording
  const TX = {
    ar: {
      title: 'أدوات النظافة', refresh: 'تحديث', cancel: 'إلغاء', close: 'إغلاق', save: 'حفظ', saved: 'تم الحفظ', all: 'الكل', search: 'ابحث عن صنف', back: 'رجوع', total: 'الإجمالي', excel: 'Excel', done: 'تم', cur: 'د.ك',
      sec: { CLIENT: 'أدوات العملاء', CLEANING: 'أدوات التنظيف' }, units: { CTN: 'كرتون', PKT: 'باكيت', KG: 'كيلو', GAL: 'جالون', BTL: 'عبوة', EA: 'حبة', BAG: 'كيس' },
      st: { Pending: 'بانتظار الموافقة', Approved: 'تمت الموافقة', Returned: 'أُعيد للتعديل', Received: 'تم الاستلام' },
      orderFor: 'طلب شهر', noBranch: 'لم يُحدد لك فرع بعد. تواصل مع مدير الخدمات العامة.', stepCount: '1. جرد الموجود', stepOrder: '2. طلب الشهر الجديد',
      countHint: 'اكتب الكمية الموجودة في الفرع الآن. يمكن كتابة نصف كرتون 0.5. الصنف الذي تتركه فارغاً يُسجل صفراً.', countStart: 'ابدأ الجرد', countEdit: 'تعديل الجرد', countSave: 'حفظ الجرد', countDone: 'تم الجرد', countNone: 'لم يتم الجرد بعد',
      countConfirm: 'حفظ الجرد؟', countBlank: 'أصناف بدون كمية ستُسجل صفراً', countFilled: 'أصناف كُتبت كميتها', countSaved: 'تم حفظ الجرد. يمكنك الآن طلب الشهر الجديد.', orderAfter: 'يُفتح الطلب بعد حفظ الجرد.',
      orderStart: 'ابدأ الطلب', orderEdit: 'تعديل الطلب', orderSend: 'إرسال الطلب', orderReview: 'مراجعة وإرسال', orderSent: 'تم إرسال الطلب', orderSentOk: 'تم تسجيل الطلب واعتماده', nothing: 'اكتب كمية صنف واحد على الأقل.', whole: 'هذا الصنف يُطلب بعدد صحيح.',
      have: 'الموجود', used: 'استهلاك الشهر الماضي', usedNote: 'الاستهلاك محسوب من مشتريات الشهر الماضي ناقص الموجود الآن، لعدم وجود جرد سابق.', recheck: 'راجع الجرد: الموجود أكثر من المتوقع', price: 'السعر', budget: 'الميزانية', left: 'المتبقي', over: 'زيادة عن الميزانية', noBudget: 'لم تُحدد ميزانية',
      overNote: 'يمكنك إرسال الطلب، وستظهر الزيادة لمدير الخدمات العامة.', note: 'ملاحظة، أو صنف غير موجود في القائمة (اختياري)', noItems: 'لا توجد أصناف مطابقة.', asked: 'المطلوب', approvedQty: 'المعتمد', receivedQty: 'المستلم', items: 'صنف',
      approve: 'موافقة', ret: 'إعادة للتعديل', fixApproved: 'تعديل الكميات المعتمدة', saveApproved: 'حفظ الكميات', receive: 'تأكيد الاستلام', receiveHint: 'اكتب ما وصل فعلاً. إذا وصل كل شيء فاضغط تأكيد مباشرة.', history: 'الطلبات السابقة', by: 'بواسطة', decided: 'قرار', reason: 'السبب', receivedBy: 'استلمه', fromSheet: 'من شيت المشتريات',
      board: 'المتابعة', buy: 'كشف الشراء', budgetTab: 'الميزانية', productsTab: 'الأصناف', month: 'الشهر', branch: 'الفرع', count: 'الجرد', order: 'الطلب', yes: 'تم', no: 'لم يتم', notSent: 'لم يُرسل', allBranches: 'كل الفروع', ordered: 'قيمة الطلبات',
      buyNone: 'لا توجد طلبات معتمدة لهذا الشهر.', buyPending: 'طلبات لم تُعتمد بعد ولا تظهر في الكشف', supplier: 'المورد', product: 'الصنف', unit: 'الوحدة', pack: 'التعبئة', qty: 'الكمية', value: 'القيمة', excelFail: 'تعذر تجهيز ملف Excel. تأكد من الاتصال بالإنترنت.',
      year: 'السنة', yearTotal: 'إجمالي السنة', changeTotal: 'تغيير إجمالي السنة', changeTotalHint: 'يُوزع الإجمالي الجديد على كل الفروع والشهور بالنسب الحالية نفسها.', newTotal: 'الإجمالي الجديد (د.ك)', editBranch: 'اختر فرعاً لتعديل ميزانيته', budgetHint: 'اترك الخانة فارغة إذا لم تكن هناك ميزانية لهذا الشهر.', noYear: 'لا توجد ميزانية لهذه السنة بعد. اختر فرعاً وأدخل ميزانيته.',
      newProduct: '+ صنف جديد', editProduct: 'تعديل الصنف', nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنجليزية', section: 'القسم', visible: 'ظاهر في القائمة', hidden: 'مخفي', priceHint: 'السعر الجديد يُحسب في الطلبات القادمة فقط.', refreshed: 'تم تحديث الشاشة.',
      errors: { CLEAN_QTY_INVALID: 'إحدى الكميات غير صحيحة.', CLEAN_MONTH_INVALID: 'الشهر غير صحيح.', CLEAN_MONTH_CLOSED: 'بدأ شهر طلب جديد. تم تحديث الشاشة.', CLEAN_COUNT_EMPTY: 'اكتب كمية صنف واحد على الأقل.', CLEAN_COUNT_FIRST: 'احفظ الجرد أولاً.', CLEAN_ORDER_LOCKED: 'تم اعتماد طلب هذا الشهر، ولا يمكن تعديله الآن.', CLEAN_ORDER_EMPTY: 'اكتب كمية صنف واحد على الأقل.',
        CLEAN_ORDER_CHANGED: 'تغير هذا الطلب. تم تحديث الشاشة.', CLEAN_ORDER_NOT_FOUND: 'الطلب غير موجود.', CLEAN_PRODUCT_NOT_FOUND: 'أحد الأصناف لم يعد في القائمة. تم تحديث الشاشة.', CLEAN_PRODUCT_EXISTS: 'هذا الصنف موجود في القائمة.', CLEAN_PRICE_REQUIRED: 'اكتب السعر.', CLEAN_RECEIVED_TOO_MANY: 'الكمية المستلمة أكبر من المعتمدة.', CLEAN_NO_BUDGET: 'لا توجد ميزانية لهذه السنة بعد.' }
    },
    en: {
      title: 'Cleaning supplies', refresh: 'Refresh', cancel: 'Cancel', close: 'Close', save: 'Save', saved: 'Saved', all: 'All', search: 'Search for an item', back: 'Back', total: 'Total', excel: 'Excel', done: 'Done', cur: 'KWD',
      sec: { CLIENT: 'Client items', CLEANING: 'Cleaning tools' }, units: { CTN: 'carton', PKT: 'packet', KG: 'kg', GAL: 'gallon', BTL: 'bottle', EA: 'pc', BAG: 'bag' },
      st: { Pending: 'Waiting for approval', Approved: 'Approved', Returned: 'Returned to edit', Received: 'Received' },
      orderFor: 'Order for', noBranch: 'No branch has been set for you yet. Contact the GS Manager.', stepCount: '1. Count what you have', stepOrder: '2. Order for the new month',
      countHint: 'Enter the quantity in the branch now. Half a carton is 0.5. An item left empty is recorded as zero.', countStart: 'Start the count', countEdit: 'Edit the count', countSave: 'Save the count', countDone: 'Counted', countNone: 'Not counted yet',
      countConfirm: 'Save the count?', countBlank: 'items without a quantity, recorded as zero', countFilled: 'items with a quantity', countSaved: 'Count saved. You can now order for the new month.', orderAfter: 'The order opens once the count is saved.',
      orderStart: 'Start the order', orderEdit: 'Edit the order', orderSend: 'Send order', orderReview: 'Review and send', orderSent: 'Order sent', orderSentOk: 'Order recorded and approved', nothing: 'Enter a quantity for at least one item.', whole: 'This item is ordered in whole numbers.',
      have: 'In stock', used: 'Used last month', usedNote: 'Usage is last month\'s purchases minus what is there now, because there is no earlier count.', recheck: 'Check the count: more in stock than expected', price: 'Price', budget: 'Budget', left: 'Left', over: 'Over budget', noBudget: 'No budget set',
      overNote: 'You can still send the order. The GS Manager will see the extra amount.', note: 'Note, or an item that is not in the list (optional)', noItems: 'No matching items.', asked: 'Ordered', approvedQty: 'Approved', receivedQty: 'Received', items: 'items',
      approve: 'Approve', ret: 'Return to edit', fixApproved: 'Change approved quantities', saveApproved: 'Save quantities', receive: 'Confirm receipt', receiveHint: 'Enter what really arrived. If everything arrived, just confirm.', history: 'Earlier orders', by: 'By', decided: 'Decision by', reason: 'Reason', receivedBy: 'Received by', fromSheet: 'From the purchase sheet',
      board: 'Follow-up', buy: 'Purchase list', budgetTab: 'Budget', productsTab: 'Items', month: 'Month', branch: 'Branch', count: 'Count', order: 'Order', yes: 'Done', no: 'Not done', notSent: 'Not sent', allBranches: 'All branches', ordered: 'Value of orders',
      buyNone: 'No approved orders for this month.', buyPending: 'orders are not approved yet and are not in this list', supplier: 'Supplier', product: 'Item', unit: 'Unit', pack: 'Pack', qty: 'Quantity', value: 'Value', excelFail: 'Could not prepare the Excel file. Check the internet connection.',
      year: 'Year', yearTotal: 'Year total', changeTotal: 'Change the year total', changeTotalHint: 'The new total is spread over all branches and months in the same shares as now.', newTotal: 'New total (KWD)', editBranch: 'Choose a branch to edit its budget', budgetHint: 'Leave a box empty if there is no budget for that month.', noYear: 'No budget for this year yet. Choose a branch and enter its budget.',
      newProduct: '+ New item', editProduct: 'Edit item', nameAr: 'Name in Arabic', nameEn: 'Name in English', section: 'Section', visible: 'Shown in the list', hidden: 'Hidden', priceHint: 'A new price counts only for coming orders.', refreshed: 'The screen was refreshed.',
      errors: { CLEAN_QTY_INVALID: 'One of the quantities is not valid.', CLEAN_MONTH_INVALID: 'The month is not valid.', CLEAN_MONTH_CLOSED: 'A new order month has started. The screen was refreshed.', CLEAN_COUNT_EMPTY: 'Enter a quantity for at least one item.', CLEAN_COUNT_FIRST: 'Save the count first.', CLEAN_ORDER_LOCKED: 'This month\'s order is approved and can no longer be changed.', CLEAN_ORDER_EMPTY: 'Enter a quantity for at least one item.',
        CLEAN_ORDER_CHANGED: 'This order has changed. The screen was refreshed.', CLEAN_ORDER_NOT_FOUND: 'Order not found.', CLEAN_PRODUCT_NOT_FOUND: 'One of the items is no longer in the list. The screen was refreshed.', CLEAN_PRODUCT_EXISTS: 'This item is already in the list.', CLEAN_PRICE_REQUIRED: 'Enter the price.', CLEAN_RECEIVED_TOO_MANY: 'The received quantity is more than approved.', CLEAN_NO_BUDGET: 'No budget for this year yet.' }
    }
  };
  ['ar', 'en'].forEach((l) => { Object.keys(TX[l].errors).forEach((k) => { I18N.dict[l].errors[k] = TX[l].errors[k]; }); });
  const T = (k) => (TX[I18N.lang] || TX.ar)[k] || TX.en[k] || k;
  const TM = (g, k) => ((TX[I18N.lang] || TX.ar)[g] || {})[k] || k;
  const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  };
  const SECTIONS = ['CLIENT', 'CLEANING'];

  // ---------------------------------------------------------------- state and small helpers
  const fresh = () => ({ data: null, cycle: '', tab: 'board', branchId: '', mode: 'home', sec: 'CLIENT', search: '', draft: null, busy: false, year: 0, budget: null, budBranch: '', pSec: '', pSearch: '' });
  let st = fresh();
  const root = () => document.getElementById('app-root');
  const $ = (id) => document.getElementById(id);
  const nm = (o) => I18N.localizedName(o);
  const nmB = (o, base) => (I18N.lang === 'ar' ? (o[base + 'Ar'] || o[base + 'En']) : (o[base + 'En'] || o[base + 'Ar'])) || '';
  const uid = () => (APP.state.session ? APP.state.session.userId : '');
  const cyc = (c) => ({ y: Number(c.slice(1, 5)), m: Number(c.slice(6, 8)) });
  const cycName = (c, lang) => `${MONTHS[lang || I18N.lang][cyc(c).m - 1]} ${cyc(c).y}`;
  const r3 = (n) => Math.round(Number(n || 0) * 1000) / 1000;
  const money = (n) => `${r3(n).toLocaleString('en-US', { maximumFractionDigits: 3 })} ${T('cur')}`;
  const clean = (v) => String(v === undefined || v === null ? '' : v).replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) % 16)).replace(/[٫,،]/g, '.').replace(/[^\d.]/g, '');
  const num = (v) => { const n = Number(clean(v)); return isFinite(n) ? Math.round(n * 1000) / 1000 : 0; };
  const byId = (id) => st.data.products.find((p) => p.productId === id) || { productId: id, nameAr: id, nameEn: id, unit: 'EA', pack: '', price: 0, section: 'CLEANING', supplier: '' };
  const branch = () => st.data.branches.find((b) => b.branchId === st.branchId) || null;
  const isSplit = (p) => st.data.splitUnits.includes(p.unit);
  const stepOf = (p) => (p.unit === 'KG' ? 5 : (isSplit(p) ? 0.5 : 1));
  const unitText = (p) => `${esc(TM('units', p.unit))}${p.pack ? ` <span dir="ltr">(${esc(p.pack)})</span>` : ''}`;
  const lineQty = (it) => (it.received !== null && it.received !== undefined ? it.received : (it.approved !== null && it.approved !== undefined ? it.approved : it.qty));
  const locked = (b) => !!b.order && (b.order.status === 'Approved' || b.order.status === 'Received');
  const isNow = () => st.data.cycle === st.data.currentCycle;
  const empty = (txt) => `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(txt)}</div>`;
  const badge = (s) => `<span class="badge ${{ Pending: 'badge-under-review', Approved: 'badge-in-progress', Returned: 'prio-urgent', Received: 'badge-completed' }[s] || ''}">${esc(TM('st', s))}</span>`;
  const footer = (okId, okText, cls) => `<div style="display:flex;gap:8px;margin-top:14px;"><button id="${okId}" class="btn ${cls || 'btn-primary'}" style="flex:1;" type="button" data-busy>${esc(okText)}</button><button id="cl-x" class="btn btn-outline" type="button">${esc(T('cancel'))}</button></div>`;
  const wireClose = () => { const x = $('cl-x'); if (x) x.onclick = APP.closeModal; };

  // What is being typed stays on this phone until it is saved, so closing the app loses nothing.
  const draftKey = (mode) => `clean_${mode}_${uid()}_${st.data.cycle}_${st.branchId}`;
  const keepDraft = () => API.cacheSet(draftKey(st.mode), st.draft);
  const dropDraft = (mode) => { try { localStorage.removeItem('flare_cache_' + draftKey(mode)); } catch (e) { /* ignore */ } };

  async function run(action, payload, okMsg) {
    if (st.busy) return null;
    st.busy = true;
    document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = true; });
    try {
      const res = await API.call(action, payload);
      if (okMsg) APP.showToast(okMsg, 4000);
      return res || {};
    } catch (e) {
      APP.showToast(I18N.formatError(e.message), 5000);
      if (['CLEAN_ORDER_CHANGED', 'CLEAN_ORDER_LOCKED', 'CLEAN_MONTH_CLOSED', 'CLEAN_PRODUCT_NOT_FOUND', 'FORBIDDEN_BRANCH'].includes(e.message)) { APP.closeModal(); if (e.message === 'CLEAN_MONTH_CLOSED') st.cycle = ''; st.mode = 'home'; load(); }
      return null;
    } finally {
      st.busy = false;
      document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = false; });
    }
  }

  async function fetchData() {
    const who = uid();
    const want = st.cycle;
    const data = await API.call('cleaningGet', want ? { cycle: want } : {});
    if (who !== uid() || want !== st.cycle) return;
    st.data = data;
    if (data.cycle === data.currentCycle) API.cacheSet('clean_' + who, data);
    if (!data.isGS && !branch()) st.branchId = data.branches.length ? data.branches[0].branchId : '';
    if (data.isGS && st.branchId && !branch()) st.branchId = '';
    APP.state.cleaningActionCount = data.actionCount || 0;
    APP.renderChrome();
  }

  async function load() {
    if (!APP.state.session) return;
    if (!st.data) {
      st.data = API.cacheGet('clean_' + uid());
      if (st.data && !st.data.isGS && st.data.branches.length) st.branchId = st.data.branches[0].branchId;
    }
    render();
    try { await fetchData(); } catch (e) {
      if (e.message === 'UNAUTHORIZED' || e.message === 'SESSION_EXPIRED') { APP.state.session = null; APP.render(); }
      APP.showToast(I18N.formatError(e.message));
    }
    // Never redraw under someone who is typing quantities.
    if (st.mode === 'home') render();
    if (st.data && st.data.isGS && st.tab === 'budget' && !st.branchId) loadBudget();
  }

  // ---------------------------------------------------------------- screen
  function render() {
    if (APP.state.route !== 'cleaning') return;
    const d = st.data;
    if (!d) { root().innerHTML = empty(I18N.t('loading')); return; }
    const inBranch = !!st.branchId && !!branch();
    const tabs = d.isGS && !inBranch ? [['board', T('board')], ['buy', T('buy')], ['budget', T('budgetTab')], ['products', T('productsTab')]] : [];
    root().innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
        <h2 class="page-title">${esc(T('title'))}</h2>
        ${st.mode === 'home' && !(d.isGS && inBranch) ? `<button id="cl-refresh" class="btn btn-outline btn-sm" type="button">${esc(T('refresh'))}</button>` : `<button id="cl-back" class="btn btn-outline btn-sm" type="button">${esc(T('back'))}</button>`}
      </div>
      ${tabs.length ? `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab-btn ${st.tab === k ? 'active' : ''}" data-cl-tab="${k}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div id="cl-body"></div>`;
    if ($('cl-refresh')) $('cl-refresh').onclick = load;
    if ($('cl-back')) $('cl-back').onclick = () => { if (st.mode !== 'home') st.mode = 'home'; else st.branchId = ''; st.search = ''; render(); };
    root().querySelectorAll('[data-cl-tab]').forEach((b) => { b.onclick = () => { st.tab = b.dataset.clTab; render(); if (st.tab === 'budget') loadBudget(); }; });
    if (d.isGS && !inBranch) {
      if (st.tab === 'buy') renderBuy();
      else if (st.tab === 'budget') renderBudget();
      else if (st.tab === 'products') renderProducts();
      else renderBoard();
      return;
    }
    if (!inBranch) { $('cl-body').innerHTML = empty(T('noBranch')); return; }
    if (st.mode === 'count') renderCount();
    else if (st.mode === 'order') renderOrder();
    else if (st.mode === 'review') renderReview();
    else renderBranch();
  }

  /** Spending against the budget of one section: a bar, and the extra amount in red when it goes over. */
  function budgetBar(sec, spent, budget) {
    const has = budget !== null && budget !== undefined;
    const over = has && r3(spent - budget) > 0;
    const pct = has && budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : (spent > 0 && has ? 100 : 0);
    return `<div class="cl-bud ${over ? 'is-over' : ''}"><div class="cl-bud-top"><strong>${esc(TM('sec', sec))}</strong><span>${esc(money(spent))}${has ? ` / ${esc(money(budget))}` : ''}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${over ? 'var(--danger)' : 'var(--success)'};"></div></div>
      <div class="cl-bud-note">${!has ? esc(T('noBudget')) : (over ? `⚠️ ${esc(T('over'))}: ${esc(money(spent - budget))}` : `${esc(T('left'))}: ${esc(money(budget - spent))}`)}</div></div>`;
  }
  const bars = (totals, budget) => `<div class="cl-buds">${SECTIONS.map((s) => budgetBar(s, totals[s] || 0, budget[s])).join('')}</div>`;

  function orderLines(o) {
    const shown = o.items.slice();
    return SECTIONS.map((s) => {
      const rows = shown.filter((it) => it.section === s);
      if (!rows.length) return '';
      return `<div class="rep-section" style="margin:10px 0;"><h4>${esc(TM('sec', s))}</h4>${rows.map((it) => {
        const p = byId(it.productId);
        const extra = [];
        if (it.approved !== null && it.approved !== it.qty) extra.push(`${esc(T('asked'))} ${it.qty}`);
        if (it.received !== null && it.received !== it.approved) extra.push(`${esc(T('approvedQty'))} ${it.approved}`);
        const q = lineQty(it);
        return `<div class="list-row"><span>${esc(nm(p))}${extra.length ? `<div class="muted-sm">${extra.join(' · ')}</div>` : ''}</span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', p.unit))} · ${esc(money(q * it.price))}</span></div>`;
      }).join('')}</div>`;
    }).join('');
  }

  function orderCard(o, budget) {
    const sheet = !o.createdByUserId;
    return `<div class="st-order"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><strong>${esc(T('orderFor'))} ${esc(cycName(o.cycle))}</strong>${badge(o.status)}</div>
      <div class="muted-sm">${sheet ? esc(T('fromSheet')) : `${esc(o.orderId)} · ${esc(T('by'))} ${esc(nmB(o, 'createdByName'))} · ${esc(APP.formatDateShort(o.createdAt))}`}</div>
      ${budget ? bars(o.totals, budget) : `<div class="muted-sm">${SECTIONS.map((s) => `${esc(TM('sec', s))}: ${esc(money(o.totals[s]))}`).join(' · ')}</div>`}
      ${o.note ? `<div class="muted-sm">📝 ${esc(o.note)}</div>` : ''}
      ${o.decisionNote ? `<div class="alert ${o.status === 'Returned' ? 'alert-warning' : 'alert-info'}" style="margin:8px 0 0;">${esc(o.decisionNote)}</div>` : ''}
      <details class="rep-more" style="margin:8px 0 0;" ${budget ? 'open' : ''}><summary><span>${esc(T('order'))}</span><span class="rep-more-n">${o.items.length} ${esc(T('items'))}</span></summary><div class="rep-more-body">${orderLines(o)}</div></details>
      ${!sheet && o.receivedAt ? `<div class="muted-sm" style="margin-top:6px;">${esc(T('receivedBy'))}: ${esc(nmB(o, 'receivedBy'))} · ${esc(APP.formatDateShort(o.receivedAt))}</div>` : ''}</div>`;
  }

  // ---------------------------------------------------------------- one branch: count, order, history
  function renderBranch() {
    const d = st.data;
    const b = branch();
    const o = b.order;
    const canWork = isNow() && !locked(b);
    const hist = d.isGS ? [] : d.history.filter((h) => h.branchId === b.branchId);
    $('cl-body').innerHTML = `
      ${!d.isGS && d.branches.length > 1 ? `<div class="st-chips">${d.branches.map((x) => `<button type="button" class="pill-option ${x.branchId === b.branchId ? 'selected' : ''}" data-cl-b="${esc(x.branchId)}">${esc(nm(x))}</button>`).join('')}</div>` : ''}
      <div class="muted-sm" style="margin-bottom:10px;font-size:14px;"><strong>${esc(nm(b))}</strong> · ${esc(T('orderFor'))} ${esc(cycName(d.cycle))}</div>
      <div class="card"><h3 class="card-title">${esc(T('stepCount'))}</h3>
        ${b.count ? `<div class="muted-sm">✅ ${esc(T('countDone'))} · ${esc(nmB(b.count, 'byName'))} · ${esc(APP.formatDateShort(b.count.updatedAt))}</div>` : `<div class="muted-sm">${esc(T('countNone'))}</div>`}
        ${canWork ? `<button id="cl-count" class="btn ${b.count ? 'btn-outline' : 'btn-primary btn-big-cta'} btn-block" style="margin-top:10px;" type="button">${esc(T(b.count ? 'countEdit' : 'countStart'))}</button>` : ''}</div>
      <div class="card"><h3 class="card-title">${esc(T('stepOrder'))}</h3>
        ${o ? orderCard(o, b.budget) : (b.count ? bars({}, b.budget) : `${bars({}, b.budget)}<div class="muted-sm">🔒 ${esc(T('orderAfter'))}</div>`)}
        ${canWork && b.count && !(d.isGS && o && o.status === 'Pending') ? `<button id="cl-order" class="btn ${o && o.status === 'Pending' ? 'btn-outline' : 'btn-primary btn-big-cta'} btn-block" style="margin-top:10px;" type="button">${esc(T(o ? 'orderEdit' : 'orderStart'))}</button>` : ''}
        ${d.isGS && o && o.status === 'Pending' ? `<button id="cl-review" class="btn btn-success btn-block btn-big-cta" style="margin-top:10px;" type="button">${esc(T('approve'))}</button><button id="cl-return" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">${esc(T('ret'))}</button>` : ''}
        ${o && o.status === 'Approved' ? `<button id="cl-receive" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('receive'))}</button>${d.isGS ? `<button id="cl-review" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">${esc(T('fixApproved'))}</button>` : ''}` : ''}</div>
      ${hist.length ? `<div class="card"><h3 class="card-title">${esc(T('history'))}</h3>${hist.map((h) => orderCard(h, null)).join('')}</div>` : ''}`;
    root().querySelectorAll('[data-cl-b]').forEach((x) => { x.onclick = () => { st.branchId = x.dataset.clB; render(); }; });
    const on = (id, fn) => { if ($(id)) $(id).onclick = fn; };
    on('cl-count', () => openMode('count'));
    on('cl-order', () => openMode('order'));
    on('cl-review', () => openMode('review'));
    on('cl-return', () => APP.openReasonModal(T('ret'), true, async (note) => { const r = await run('cleaningDecide', { orderId: o.orderId, decision: 'return', seen: o.updatedAt, note }, T('done')); APP.closeModal(); if (r) load(); }));
    on('cl-receive', openReceive);
  }

  function openMode(mode) {
    const b = branch();
    st.mode = mode;
    st.search = '';
    st.sec = 'CLIENT';
    if (mode === 'review') {
      st.draft = { items: {} };
      b.order.items.forEach((it) => { st.draft.items[it.productId] = it.approved === null ? it.qty : it.approved; });
      if (!b.order.items.some((it) => it.section === 'CLIENT')) st.sec = 'CLEANING';
    } else {
      st.draft = API.cacheGet(draftKey(mode));
      if (!st.draft || !st.draft.items) {
        st.draft = { items: {}, note: '' };
        if (mode === 'count' && b.count) Object.keys(b.count.items).forEach((k) => { st.draft.items[k] = b.count.items[k]; });
        if (mode === 'order' && b.order) { b.order.items.forEach((it) => { st.draft.items[it.productId] = it.qty; }); st.draft.note = b.order.note; }
      }
    }
    render();
    window.scrollTo(0, 0);
  }

  const secTabs = (count) => `<div class="tabs">${SECTIONS.map((s) => `<button type="button" class="tab-btn ${st.sec === s ? 'active' : ''}" data-cl-sec="${s}">${esc(TM('sec', s))}${count ? ` <span class="cl-n" data-cl-n="${s}"></span>` : ''}</button>`).join('')}</div>
      <input id="cl-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(st.search)}" style="margin-bottom:6px;" />`;
  function wireSecTabs(redraw) {
    root().querySelectorAll('[data-cl-sec]').forEach((b) => { b.onclick = () => { st.sec = b.dataset.clSec; root().querySelectorAll('[data-cl-sec]').forEach((x) => x.classList.toggle('active', x === b)); redraw(); }; });
    $('cl-search').oninput = (e) => { st.search = e.target.value; redraw(); };
  }
  /** Items of the open section; while searching, both sections. */
  function visible(list) {
    const words = st.search.toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter((p) => (words.length ? words.every((w) => `${p.nameAr} ${p.nameEn}`.toLowerCase().includes(w)) : p.section === st.sec));
  }

  function renderCount() {
    const all = st.data.products.filter((p) => p.isActive);
    $('cl-body').innerHTML = `<div class="alert alert-info">${esc(T('countHint'))}</div>${secTabs(true)}<div class="card" id="cl-list" style="padding-top:4px;"></div>
      <div class="st-cartbar"><button id="cl-save" class="btn btn-primary btn-block btn-big-cta" type="button" data-busy>${esc(T('countSave'))}</button></div>`;
    const filled = (p) => clean(st.draft.items[p.productId]) !== '';
    const counts = () => SECTIONS.forEach((s) => { const l = all.filter((p) => p.section === s); root().querySelector(`[data-cl-n="${s}"]`).textContent = `${l.filter(filled).length}/${l.length}`; });
    const draw = () => {
      const list = visible(all);
      $('cl-list').innerHTML = list.length ? list.map((p) => `<div class="st-line"><label class="st-line-main" for="cn-${p.productId}"><strong>${esc(nm(p))}</strong><div class="muted-sm">${unitText(p)}</div></label>
        <input id="cn-${p.productId}" class="form-control cl-qty" inputmode="decimal" autocomplete="off" value="${esc(st.draft.items[p.productId] === undefined ? '' : st.draft.items[p.productId])}" data-cn="${p.productId}" /></div>`).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
      $('cl-list').querySelectorAll('[data-cn]').forEach((i) => {
        i.oninput = () => { st.draft.items[i.dataset.cn] = i.value; keepDraft(); counts(); };
        i.onchange = () => { i.value = clean(i.value); st.draft.items[i.dataset.cn] = i.value; keepDraft(); };
        i.onfocus = () => i.select();
      });
      counts();
    };
    wireSecTabs(draw);
    draw();
    $('cl-save').onclick = () => {
      const n = all.filter(filled).length;
      if (!n) { APP.showToast(T('nothing')); return; }
      APP.openModal(`<h3 class="card-title">${esc(T('countConfirm'))}</h3><div class="list-row"><span>${esc(T('countFilled'))}</span><strong>${n}</strong></div>${all.length - n ? `<div class="list-row"><span>${esc(T('countBlank'))}</span><strong>${all.length - n}</strong></div>` : ''}${footer('cl-ok', T('countSave'))}`);
      wireClose();
      $('cl-ok').onclick = async () => {
        const items = {};
        all.forEach((p) => { if (filled(p)) items[p.productId] = clean(st.draft.items[p.productId]); });
        const r = await run('cleaningSaveCount', { cycle: st.data.cycle, branchId: st.branchId, items }, T('countSaved'));
        if (!r) return;
        dropDraft('count');
        APP.closeModal();
        st.mode = 'home';
        load();
      };
    };
  }

  const totalsOf = (items, priceOf) => {
    const t = { CLIENT: 0, CLEANING: 0 };
    Object.keys(items).forEach((id) => { const x = priceOf(id); if (x) t[x.section] += num(items[id]) * x.price; });
    return { CLIENT: r3(t.CLIENT), CLEANING: r3(t.CLEANING) };
  };

  /** Rows with a quantity stepper, stock and last month's use. Used by the order and by the approval. */
  function drawQtyRows(list, b, priceOf, onChange, askedOf) {
    const el = $('cl-list');
    const u = b.used || {};
    el.innerHTML = list.length ? list.map((p) => {
      const id = p.productId;
      const x = u[id];
      const have = b.count && b.count.items[id] !== undefined ? b.count.items[id] : null;
      const facts = [];
      if (have !== null) facts.push(`${esc(T('have'))}: <strong>${have}</strong>`);
      if (x && x.used !== null && x.used >= 0) facts.push(`${esc(T('used'))}: <strong>${x.used}</strong>`);
      if (askedOf) facts.push(`${esc(T('asked'))}: <strong>${askedOf(id)}</strong>`);
      const q = num(st.draft.items[id]);
      return `<div class="st-line"><div class="st-line-main"><strong>${esc(nm(p))}</strong><div class="muted-sm">${unitText(p)} · ${esc(money(priceOf(id).price))}</div>${facts.length ? `<div class="muted-sm">${facts.join(' · ')}</div>` : ''}${x && x.used !== null && x.used < 0 ? `<div class="muted-sm" style="color:var(--danger);">${esc(T('recheck'))}</div>` : ''}</div>
        <div class="cl-order-qty"><div class="st-step"><button type="button" class="btn btn-outline btn-sm" data-dec="${id}" aria-label="-">−</button><input id="oq-${id}" class="form-control" inputmode="decimal" autocomplete="off" aria-label="${esc(nm(p))}" value="${q || ''}" placeholder="0" data-oq="${id}" /><button type="button" class="btn btn-outline btn-sm" data-inc="${id}" aria-label="+">+</button></div><div class="cl-line-total" data-lt="${id}">${q ? esc(money(q * priceOf(id).price)) : ''}</div></div></div>`;
    }).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
    const set = (id, v) => {
      const p = byId(id);
      let q = Math.max(0, Math.min(10000, v));
      if (!isSplit(p) && q % 1) { q = Math.ceil(q); APP.showToast(T('whole')); }
      q = Math.round(q * 100) / 100;
      st.draft.items[id] = q;
      $('oq-' + id).value = q || '';
      live(id);
    };
    const live = (id) => { const q = num(st.draft.items[id]); el.querySelector(`[data-lt="${id}"]`).textContent = q ? money(q * priceOf(id).price) : ''; onChange(); };
    el.querySelectorAll('[data-oq]').forEach((i) => {
      i.oninput = () => { st.draft.items[i.dataset.oq] = num(i.value); live(i.dataset.oq); };
      i.onchange = () => set(i.dataset.oq, num(i.value));
      i.onfocus = () => i.select();
    });
    el.querySelectorAll('[data-dec]').forEach((x) => { x.onclick = () => set(x.dataset.dec, num(st.draft.items[x.dataset.dec]) - stepOf(byId(x.dataset.dec))); });
    el.querySelectorAll('[data-inc]').forEach((x) => { x.onclick = () => set(x.dataset.inc, num(st.draft.items[x.dataset.inc]) + stepOf(byId(x.dataset.inc))); });
  }

  function renderOrder() {
    const b = branch();
    const all = st.data.products.filter((p) => p.isActive);
    const active = {};
    all.forEach((p) => { active[p.productId] = p; });
    // An item hidden since the draft was written can no longer be ordered.
    Object.keys(st.draft.items).forEach((id) => { if (!active[id]) delete st.draft.items[id]; });
    const priceOf = (id) => active[id];
    const chosen = () => all.filter((p) => num(st.draft.items[p.productId]) > 0);
    $('cl-body').innerHTML = `<div id="cl-bars" class="cl-sticky"></div>${b.usedFromPurchases ? `<div class="muted-sm" style="margin:0 0 8px;">${esc(T('usedNote'))}</div>` : ''}${secTabs(true)}<div class="card" id="cl-list" style="padding-top:4px;"></div>
      <div class="form-group"><label class="form-label" for="cl-note">${esc(T('note'))}</label><textarea id="cl-note" class="form-control" maxlength="500">${esc(st.draft.note || '')}</textarea></div>
      <div class="st-cartbar"><button id="cl-send" class="btn btn-primary btn-block btn-big-cta" type="button" data-busy></button></div>`;
    const sync = () => {
      const list = chosen();
      $('cl-bars').innerHTML = bars(totalsOf(st.draft.items, priceOf), b.budget);
      SECTIONS.forEach((s) => { const n = list.filter((p) => p.section === s).length; root().querySelector(`[data-cl-n="${s}"]`).textContent = n ? `(${n})` : ''; });
      $('cl-send').textContent = `${T('orderReview')}${list.length ? ` (${list.length} ${T('items')})` : ''}`;
      keepDraft();
    };
    const draw = () => { drawQtyRows(visible(all), b, priceOf, sync); sync(); };
    wireSecTabs(draw);
    draw();
    $('cl-note').oninput = (e) => { st.draft.note = e.target.value; keepDraft(); };
    $('cl-send').onclick = () => {
      const list = chosen();
      if (!list.length) { APP.showToast(T('nothing')); return; }
      const totals = totalsOf(st.draft.items, priceOf);
      const over = SECTIONS.some((s) => b.budget[s] !== null && r3(totals[s] - b.budget[s]) > 0);
      APP.openModal(`<h3 class="card-title">${esc(T('orderFor'))} ${esc(cycName(st.data.cycle))} · ${esc(nm(b))}</h3>${bars(totals, b.budget)}${over ? `<div class="alert alert-warning">${esc(T('overNote'))}</div>` : ''}
        <div class="st-scroll">${list.map((p) => { const q = num(st.draft.items[p.productId]); return `<div class="list-row"><span>${esc(nm(p))}</span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', p.unit))} · ${esc(money(q * p.price))}</span></div>`; }).join('')}</div>${footer('cl-ok', T('orderSend'))}`);
      wireClose();
      $('cl-ok').onclick = async () => {
        const items = {};
        list.forEach((p) => { items[p.productId] = num(st.draft.items[p.productId]); });
        const r = await run('cleaningSendOrder', { cycle: st.data.cycle, branchId: st.branchId, items, note: st.draft.note || '' });
        if (!r) return;
        APP.showToast(`${T(r.status === 'Approved' ? 'orderSentOk' : 'orderSent')} ${r.orderId}`, 4000);
        dropDraft('order');
        APP.closeModal();
        st.mode = 'home';
        load();
      };
    };
  }

  // GS manager: the quantities of an order, before or after approval.
  function renderReview() {
    const b = branch();
    const o = b.order;
    if (!o) { st.mode = 'home'; render(); return; }
    const line = {};
    o.items.forEach((it) => { line[it.productId] = it; });
    const priceOf = (id) => line[id];
    const all = o.items.map((it) => Object.assign({}, byId(it.productId), { section: it.section }));
    $('cl-body').innerHTML = `<div class="muted-sm" style="margin-bottom:6px;font-size:14px;"><strong>${esc(nm(b))}</strong> · ${esc(o.orderId)} · ${esc(nmB(o, 'createdByName'))}</div><div id="cl-bars" class="cl-sticky"></div>${b.usedFromPurchases ? `<div class="muted-sm" style="margin:0 0 8px;">${esc(T('usedNote'))}</div>` : ''}${secTabs(true)}
      <div class="card" id="cl-list" style="padding-top:4px;"></div>${o.note ? `<div class="alert alert-info">📝 ${esc(o.note)}</div>` : ''}
      <div class="st-cartbar"><button id="cl-ok2" class="btn btn-success btn-block btn-big-cta" type="button" data-busy>${esc(T(o.status === 'Pending' ? 'approve' : 'saveApproved'))}</button></div>`;
    const sync = () => {
      $('cl-bars').innerHTML = bars(totalsOf(st.draft.items, priceOf), b.budget);
      SECTIONS.forEach((s) => { root().querySelector(`[data-cl-n="${s}"]`).textContent = `(${all.filter((p) => p.section === s).length})`; });
    };
    const draw = () => { drawQtyRows(visible(all), b, priceOf, sync, (id) => line[id].qty); sync(); };
    wireSecTabs(draw);
    draw();
    $('cl-ok2').onclick = async () => {
      const approved = {};
      all.forEach((p) => { approved[p.productId] = num(st.draft.items[p.productId]); });
      const r = await run('cleaningDecide', { orderId: o.orderId, decision: 'approve', seen: o.updatedAt, approved }, T('done'));
      if (!r) return;
      st.mode = 'home';
      load();
    };
  }

  function openReceive() {
    const o = branch().order;
    const lines = o.items.filter((it) => it.approved > 0);
    APP.openModal(`<h3 class="card-title">${esc(T('receive'))} · ${esc(o.orderId)}</h3><div class="alert alert-info" style="font-size:13px;">${esc(T('receiveHint'))}</div>
      <div class="st-scroll">${lines.map((it) => { const p = byId(it.productId); return `<div class="st-line"><label class="st-line-main" for="rc-${it.productId}"><strong>${esc(nm(p))}</strong><div class="muted-sm">${esc(T('approvedQty'))}: ${it.approved} ${esc(TM('units', p.unit))}</div></label><input id="rc-${it.productId}" class="form-control cl-qty" inputmode="decimal" value="${it.approved}" /></div>`; }).join('')}</div>${footer('cl-ok', T('receive'), 'btn-success')}`);
    wireClose();
    $('cl-ok').onclick = async () => {
      const received = {};
      let bad = false;
      lines.forEach((it) => { const q = num($('rc-' + it.productId).value); if (q > it.approved) bad = true; received[it.productId] = q; });
      if (bad) { APP.showToast(I18N.formatError('CLEAN_RECEIVED_TOO_MANY'), 5000); return; }
      const r = await run('cleaningReceive', { orderId: o.orderId, received }, T('done'));
      if (!r) return;
      APP.closeModal();
      load();
    };
  }

  // ---------------------------------------------------------------- GS manager: follow-up
  const monthPicker = () => `<div class="form-group"><label class="form-label" for="cl-cycle">${esc(T('orderFor'))}</label><select id="cl-cycle" class="form-control">${st.data.cycles.map((c) => `<option value="${c}" ${c === st.data.cycle ? 'selected' : ''}>${esc(cycName(c))}</option>`).join('')}</select></div>`;
  function wireMonth() { $('cl-cycle').onchange = async (e) => { st.cycle = e.target.value === st.data.currentCycle ? '' : e.target.value; await load(); }; }

  function renderBoard() {
    const d = st.data;
    // A branch without a budget, a count or an order has nothing to follow (the kitchen, for now).
    const list = d.branches.filter((b) => b.budget.CLIENT !== null || b.budget.CLEANING !== null || b.count || b.order);
    const rank = (b) => (b.order && b.order.status === 'Pending' ? 0 : 1);
    const sum = { t: { CLIENT: 0, CLEANING: 0 }, b: { CLIENT: null, CLEANING: null } };
    list.forEach((b) => SECTIONS.forEach((s) => { if (b.order && b.order.status !== 'Returned') sum.t[s] += b.order.totals[s]; if (b.budget[s] !== null) sum.b[s] = (sum.b[s] || 0) + b.budget[s]; }));
    $('cl-body').innerHTML = `${monthPicker()}<div class="card"><h3 class="card-title">${esc(T('allBranches'))}</h3>${bars(sum.t, sum.b)}</div>
      ${list.slice().sort((a, b) => rank(a) - rank(b)).map((b) => `<button type="button" class="card cl-branch" data-cl-open="${esc(b.branchId)}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><strong>${esc(nm(b))}</strong>${b.order ? badge(b.order.status) : `<span class="muted-sm">${esc(T('order'))}: ${esc(T('notSent'))}</span>`}</div>
        <div class="muted-sm">${esc(T('count'))}: ${b.count ? `✅ ${esc(APP.formatDateShort(b.count.updatedAt))}` : esc(T('no'))}</div>${bars(b.order ? b.order.totals : {}, b.budget)}</button>`).join('')}`;
    wireMonth();
    root().querySelectorAll('[data-cl-open]').forEach((x) => { x.onclick = () => { st.branchId = x.dataset.clOpen; st.mode = 'home'; render(); window.scrollTo(0, 0); }; });
  }

  // ---------------------------------------------------------------- GS manager: one purchase list per supplier
  function purchase(d) {
    const by = {};
    const brs = [];
    d.branches.forEach((b) => {
      if (!b.order || (b.order.status !== 'Approved' && b.order.status !== 'Received')) return;
      brs.push(b);
      b.order.items.forEach((it) => {
        const q = it.approved === null ? it.qty : it.approved;
        if (!q) return;
        const sup = it.supplier || '—';
        if (!by[sup]) by[sup] = {};
        const key = it.productId + '|' + it.price;
        if (!by[sup][key]) by[sup][key] = { p: byId(it.productId), price: it.price, qty: 0, value: 0, branches: {} };
        const row = by[sup][key];
        row.qty = r3(row.qty + q);
        row.value = r3(row.value + q * it.price);
        row.branches[b.branchId] = q;
      });
    });
    const suppliers = Object.keys(by).sort().map((s) => {
      const rows = Object.keys(by[s]).map((k) => by[s][k]).sort((a, b) => (a.p.sortOrder || 0) - (b.p.sortOrder || 0));
      return { supplier: s, rows, total: r3(rows.reduce((a, r) => a + r.value, 0)) };
    });
    return { suppliers, branches: brs, total: r3(suppliers.reduce((a, s) => a + s.total, 0)) };
  }

  function renderBuy() {
    const d = st.data;
    const list = purchase(d);
    const waiting = d.branches.filter((b) => b.order && b.order.status === 'Pending');
    $('cl-body').innerHTML = `${monthPicker()}
      ${waiting.length ? `<div class="alert alert-warning">${waiting.length} ${esc(T('buyPending'))}: ${waiting.map((b) => esc(nm(b))).join('، ')}</div>` : ''}
      ${list.suppliers.length ? `<div class="card"><div class="list-row"><span>${esc(T('total'))}</span><strong>${esc(money(list.total))}</strong></div><button id="cl-excel" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('excel'))}</button></div>
      ${list.suppliers.map((s) => `<div class="card"><h3 class="card-title">${esc(s.supplier)} · ${esc(money(s.total))}</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('product'))}</th><th>${esc(T('qty'))}</th><th>${esc(T('price'))}</th><th>${esc(T('value'))}</th>${list.branches.map((b) => `<th>${esc(nm(b))}</th>`).join('')}</tr></thead><tbody>
        ${s.rows.map((r) => `<tr><td class="st-wide">${esc(nm(r.p))}<div class="muted-sm">${unitText(r.p)}</div></td><td class="st-nw"><strong>${r.qty}</strong> ${esc(TM('units', r.p.unit))}</td><td>${r.price}</td><td class="st-nw">${r.value}</td>${list.branches.map((b) => `<td>${r.branches[b.branchId] || '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`).join('')}` : empty(T('buyNone'))}`;
    wireMonth();
    if ($('cl-excel')) $('cl-excel').onclick = exportExcel;
  }

  function buildWorkbook(ExcelJS) {
    const L = I18N.lang;
    const list = purchase(st.data);
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Flare Fitness';
    const thin = { style: 'thin', color: { argb: 'FFA6B4C8' } };
    const box = { top: thin, left: thin, bottom: thin, right: thin };
    list.suppliers.forEach((s) => {
      const heads = [T('product'), T('unit'), T('pack')].concat(list.branches.map(nm), [T('qty'), T('price'), T('value')]);
      const ws = wb.addWorksheet((s.supplier === '—' ? 'Other' : s.supplier).replace(/[[\]:*?/\\]/g, ' ').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 2 }] });
      ws.addRow([`Flare Fitness — ${T('buy')} — ${s.supplier} — ${cycName(st.data.cycle)}`]);
      ws.mergeCells(1, 1, 1, heads.length);
      ws.getRow(1).height = 26;
      ws.getCell(1, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getCell(1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2B46' } };
      ws.addRow(heads).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = box; c.alignment = { wrapText: true }; });
      const nb = list.branches.length;
      const col = (i) => ws.getColumn(i).letter;
      s.rows.forEach((r) => {
        const row = ws.addRow([nm(r.p), TM('units', r.p.unit), r.p.pack].concat(list.branches.map((b) => r.branches[b.branchId] || ''), [r.qty, r.price, r.value]));
        const n = row.number;
        row.getCell(nb + 4).value = { formula: `SUM(${col(4)}${n}:${col(nb + 3)}${n})`, result: r.qty };
        row.getCell(nb + 6).value = { formula: `${col(nb + 4)}${n}*${col(nb + 5)}${n}`, result: r.value };
        row.eachCell({ includeEmpty: true }, (c) => { c.font = { name: 'Arial', size: 10 }; c.border = box; c.alignment = { wrapText: true, vertical: 'top' }; });
        row.getCell(nb + 5).numFmt = '0.000';
        row.getCell(nb + 6).numFmt = '0.000';
      });
      const tr = ws.addRow([T('total')]);
      const vc = col(nb + 6);
      tr.getCell(nb + 6).value = { formula: `SUM(${vc}3:${vc}${s.rows.length + 2})`, result: s.total };
      tr.getCell(nb + 6).numFmt = '0.000';
      tr.eachCell((c) => { c.font = { name: 'Arial', bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } }; });
      [40, 10, 16].concat(list.branches.map(() => 14), [11, 11, 13]).forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    });
    return wb;
  }
  async function exportExcel() {
    try {
      const wb = buildWorkbook(await EXT.loadExcelJs());
      const buf = await wb.xlsx.writeBuffer();
      const c = cyc(st.data.cycle);
      EXT.downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Flare_Cleaning_Purchase_${c.y}-${String(c.m).padStart(2, '0')}.xlsx`);
    } catch (e) { APP.showToast(T('excelFail'), 5000); }
  }

  // ---------------------------------------------------------------- GS manager: budget
  async function loadBudget() {
    if (!st.year) st.year = Math.max(2027, cyc(st.data.currentCycle).y);
    const y = st.year;
    try { const r = await API.call('cleaningGetBudget', { year: y }); if (y !== st.year) return; st.budget = r; } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    if (st.tab === 'budget' && !st.branchId) render();
  }

  function renderBudget() {
    const d = st.data;
    const bud = st.budget;
    if (!bud || bud.year !== st.year) { $('cl-body').innerHTML = empty(I18N.t('loading')); return; }
    const get = (b, m, s) => { const r = bud.rows.find((x) => x.branchId === b && x.month === m && x.section === s); return r ? r.amount : ''; };
    const sum = (f) => r3(bud.rows.filter(f).reduce((a, r) => a + r.amount, 0));
    const years = [];
    for (let y = 2027; y <= Math.max(2027, cyc(d.currentCycle).y) + 1; y++) years.push(y);
    const withBudget = d.branches.filter((b) => bud.rows.some((r) => r.branchId === b.branchId));
    const total = sum(() => true);
    $('cl-body').innerHTML = `<div class="form-group"><label class="form-label" for="cb-year">${esc(T('year'))}</label><select id="cb-year" class="form-control">${years.map((y) => `<option value="${y}" ${y === st.year ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
      ${withBudget.length ? `<div class="card"><h3 class="card-title">${esc(T('yearTotal'))}: ${esc(money(total))}</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('branch'))}</th>${SECTIONS.map((s) => `<th>${esc(TM('sec', s))}</th>`).join('')}<th>${esc(T('total'))}</th></tr></thead><tbody>
        ${withBudget.map((b) => `<tr><td>${esc(nm(b))}</td>${SECTIONS.map((s) => `<td>${sum((r) => r.branchId === b.branchId && r.section === s).toLocaleString('en-US')}</td>`).join('')}<td><strong>${sum((r) => r.branchId === b.branchId).toLocaleString('en-US')}</strong></td></tr>`).join('')}
        <tr><td><strong>${esc(T('total'))}</strong></td>${SECTIONS.map((s) => `<td><strong>${sum((r) => r.section === s).toLocaleString('en-US')}</strong></td>`).join('')}<td><strong>${total.toLocaleString('en-US')}</strong></td></tr></tbody></table></div>
        <button id="cb-scale" class="btn btn-outline btn-block" style="margin-top:10px;" type="button">${esc(T('changeTotal'))}</button></div>` : `<div class="alert alert-info">${esc(T('noYear'))}</div>`}
      <div class="card"><div class="form-group"><label class="form-label" for="cb-branch">${esc(T('editBranch'))}</label><select id="cb-branch" class="form-control"><option value="">—</option>${d.branches.map((b) => `<option value="${esc(b.branchId)}" ${b.branchId === st.budBranch ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
        ${st.budBranch ? `<div class="muted-sm" style="margin-bottom:8px;">${esc(T('budgetHint'))}</div><div class="cl-budgrid"><span></span>${SECTIONS.map((s) => `<strong>${esc(TM('sec', s))}</strong>`).join('')}
        ${MONTHS[I18N.lang].map((m, i) => `<span>${esc(m)}</span>${SECTIONS.map((s) => `<input class="form-control" inputmode="decimal" aria-label="${esc(m)} ${esc(TM('sec', s))}" data-bm="${i + 1}" data-bs="${s}" value="${get(st.budBranch, i + 1, s)}" />`).join('')}`).join('')}
        <strong>${esc(T('total'))}</strong>${SECTIONS.map((s) => `<strong data-bt="${s}"></strong>`).join('')}</div><button id="cb-save" class="btn btn-primary btn-block btn-big-cta" style="margin-top:12px;" type="button" data-busy>${esc(T('save'))}</button>` : ''}</div>`;
    $('cb-year').onchange = (e) => { st.year = Number(e.target.value); st.budget = null; render(); loadBudget(); };
    $('cb-branch').onchange = (e) => { st.budBranch = e.target.value; render(); };
    const inputs = [...root().querySelectorAll('[data-bm]')];
    const totals = () => SECTIONS.forEach((s) => { const el = root().querySelector(`[data-bt="${s}"]`); if (el) el.textContent = r3(inputs.filter((i) => i.dataset.bs === s).reduce((a, i) => a + num(i.value), 0)).toLocaleString('en-US'); });
    inputs.forEach((i) => { i.oninput = totals; i.onchange = () => { i.value = clean(i.value); totals(); }; i.onfocus = () => i.select(); });
    totals();
    if ($('cb-save')) $('cb-save').onclick = async () => {
      const r = await run('cleaningSaveBudget', { year: st.year, branchId: st.budBranch, values: inputs.map((i) => ({ month: Number(i.dataset.bm), section: i.dataset.bs, amount: clean(i.value) })) }, T('saved'));
      if (r) load();
    };
    if ($('cb-scale')) $('cb-scale').onclick = () => {
      APP.openModal(`<h3 class="card-title">${esc(T('changeTotal'))} ${st.year}</h3><div class="muted-sm" style="margin-bottom:10px;">${esc(T('changeTotalHint'))}</div><div class="form-group"><label class="form-label" for="cb-total">${esc(T('newTotal'))}</label><input id="cb-total" class="form-control" inputmode="numeric" value="${total}" /></div>${footer('cl-ok', T('save'))}`);
      wireClose();
      $('cl-ok').onclick = async () => { const r = await run('cleaningScaleBudget', { year: st.year, total: clean($('cb-total').value) }, T('saved')); if (r) { APP.closeModal(); load(); } };
    };
  }

  // ---------------------------------------------------------------- GS manager: items and prices
  function renderProducts() {
    const d = st.data;
    $('cl-body').innerHTML = `<button id="cp-new" class="btn btn-outline btn-block" style="margin-bottom:10px;" type="button">${esc(T('newProduct'))}</button>
      <input id="cp-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(st.pSearch)}" style="margin-bottom:10px;" />
      <div class="st-chips">${[['', T('all')]].concat(SECTIONS.map((s) => [s, TM('sec', s)])).map(([k, l]) => `<button type="button" class="pill-option ${st.pSec === k ? 'selected' : ''}" data-cp-sec="${k}">${esc(l)} (${d.products.filter((p) => !k || p.section === k).length})</button>`).join('')}</div>
      <div class="card" id="cp-list" style="padding-top:4px;"></div>`;
    const draw = () => {
      const words = st.pSearch.toLowerCase().split(/\s+/).filter(Boolean);
      const list = d.products.filter((p) => (!st.pSec || p.section === st.pSec) && words.every((w) => `${p.nameAr} ${p.nameEn} ${p.supplier}`.toLowerCase().includes(w)));
      $('cp-list').innerHTML = list.length ? list.map((p) => `<button type="button" class="cl-prod" data-cp="${p.productId}"><span class="st-line-main"><strong>${esc(nm(p))}</strong>${p.isActive ? '' : ` <span class="badge">${esc(T('hidden'))}</span>`}<span class="muted-sm" style="display:block;">${esc(TM('sec', p.section))} · ${unitText(p)} · ${esc(p.supplier)}</span></span><strong class="st-nw">${esc(money(p.price))}</strong></button>`).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
      $('cp-list').querySelectorAll('[data-cp]').forEach((b) => { b.onclick = () => openProductForm(byId(b.dataset.cp)); });
    };
    $('cp-new').onclick = () => openProductForm(null);
    $('cp-search').oninput = (e) => { st.pSearch = e.target.value; draw(); };
    root().querySelectorAll('[data-cp-sec]').forEach((b) => { b.onclick = () => { st.pSec = b.dataset.cpSec; renderProducts(); }; });
    draw();
  }

  function openProductForm(p) {
    const cur = p || { nameAr: '', nameEn: '', section: st.pSec || 'CLEANING', supplier: '', unit: 'EA', pack: '', price: '', isActive: true };
    const sups = [...new Set(st.data.products.map((x) => x.supplier).filter(Boolean))].sort();
    const fld = (id, label, v, attrs) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label><input id="${id}" class="form-control" value="${esc(v)}" ${attrs || ''} /></div>`;
    const sel = (id, label, opts, v) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label><select id="${id}" class="form-control">${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
    APP.openModal(`<h3 class="card-title">${esc(T(p ? 'editProduct' : 'newProduct'))}</h3>${fld('cp-ar', T('nameAr'), cur.nameAr, 'dir="rtl" maxlength="120"')}${fld('cp-en', T('nameEn'), cur.nameEn, 'dir="ltr" maxlength="120"')}
      ${sel('cp-section', T('section'), SECTIONS.map((s) => [s, TM('sec', s)]), cur.section)}
      <div class="st-two">${sel('cp-unit', T('unit'), st.data.units.map((u) => [u, TM('units', u)]), cur.unit)}${fld('cp-price', `${T('price')} (${T('cur')})`, cur.price, 'inputmode="decimal" dir="ltr"')}</div>
      <div class="st-two">${fld('cp-pack', T('pack'), cur.pack, 'dir="ltr" maxlength="60"')}${fld('cp-sup', T('supplier'), cur.supplier, 'list="cp-sups" dir="ltr" maxlength="60"')}</div><datalist id="cp-sups">${sups.map((s) => `<option value="${esc(s)}"></option>`).join('')}</datalist>
      <div class="muted-sm" style="margin-bottom:10px;">${esc(T('priceHint'))}</div>
      <label class="check-row"><input id="cp-active" type="checkbox" ${cur.isActive ? 'checked' : ''} /> ${esc(T('visible'))}</label>${footer('cl-ok', T('save'))}`);
    wireClose();
    const v = (id) => $(id).value.trim();
    $('cl-ok').onclick = async () => {
      const r = await run('cleaningSaveProduct', { productId: p ? p.productId : '', nameAr: v('cp-ar'), nameEn: v('cp-en'), section: v('cp-section'), unit: v('cp-unit'), price: clean(v('cp-price')), pack: v('cp-pack'), supplier: v('cp-sup'), isActive: $('cp-active').checked }, T('saved'));
      if (!r) return;
      APP.closeModal();
      const y = window.scrollY;
      await load();
      window.scrollTo(0, y);
    };
  }

  window.FLARE_CLEANING = { load, render, reset() { st = fresh(); }, _test: { state: () => st, purchase, buildWorkbook } };
})();
