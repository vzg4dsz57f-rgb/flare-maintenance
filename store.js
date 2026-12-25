/**
 * Flare Maintenance App — Store (warehouse): products with photos, branch orders, spare parts, stock and the store report.
 * Loaded after app.js and ext.js. The server (Store.gs) checks every rule again; this file only shows what is allowed.
 */
(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const APP = window.FLARE_APP;
  const FILES = window.FLARE_FILES;
  const EXT = window.FLARE_EXT;
  const esc = APP.esc;

  // ---------------------------------------------------------------- wording
  const TX = {
    ar: {
      products: 'المنتجات', orders: 'الطلبات', report: 'التقرير', search: 'ابحث عن منتج', all: 'الكل', available: 'المتاح', inStore: 'في المخزن', held: 'محجوز لطلبات',
      out: 'غير متوفر', add: 'أضف إلى الطلب', qty: 'العدد', fromStore: 'من أي مخزن؟', cart: 'الطلب', cartItems: 'صنف', review: 'مراجعة وإرسال', send: 'إرسال الطلب',
      branch: 'الفرع', chooseBranch: 'اختر الفرع', note: 'ملاحظة (اختياري)', remove: 'حذف', cartTitle: 'مراجعة الطلب', sent: 'تم إرسال الطلب', sentReady: 'تم تسجيل الطلب وتجهيزه',
      noProducts: 'لا توجد منتجات مطابقة.', noOrders: 'لا توجد طلبات.', emptyStore: 'لم تتم إضافة منتجات إلى المخزن بعد.', newProduct: '+ منتج جديد', addStock: 'إضافة كمية للمخزن', adjust: 'تصحيح الرصيد بعد الجرد', edit: 'تعديل المنتج',
      nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنجليزية', category: 'القسم', unit: 'الوحدة', brand: 'الماركة', condition: 'الحالة', photo: 'صورة المنتج', takePhoto: 'التقاط صورة', fromFiles: 'اختيار من الملفات', snap: 'التقاط', camTitle: 'تصوير المنتج', camWait: 'جارٍ فتح الكاميرا...', camDenied: 'الكاميرا غير مسموح بها. اسمح للمتصفح باستخدام الكاميرا لهذا الموقع ثم حاول مرة أخرى.', camNone: 'لا توجد كاميرا متصلة بهذا الجهاز. اختر صورة من الملفات.', camFail: 'تعذر فتح الكاميرا. أغلق أي برنامج يستخدمها ثم حاول مرة أخرى.', store: 'المخزن', openingQty: 'العدد الموجود الآن',
      visible: 'ظاهر في القائمة', hidden: 'مخفي', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', newQty: 'العدد الصحيح الآن', reason: 'السبب', saved: 'تم الحفظ', noteAdd: 'ملاحظة، مثل رقم الفاتورة (اختياري)',
      prepare: 'تم التجهيز', decline: 'اعتذار عن الطلب', receive: 'تأكيد الاستلام', cancelOrder: 'إلغاء الطلب', openOrders: 'المفتوحة', closedOrders: 'المنتهية', by: 'مقدم الطلب', preparedBy: 'جهّزه', declinedBy: 'اعتذر عنه', receivedBy: 'استلمه', forRequest: 'لطلب الصيانة',
      receiveTitle: 'تأكيد الاستلام', receiveHint: 'اكتب العدد الذي وصل فعلاً. هذا العدد يُخصم من رصيد المخزن.', asked: 'المطلوب', receivedQty: 'المستلم', done: 'تم', confirmPrepare: 'هل تم تجهيز هذا الطلب؟', prepareHint: 'يصل تنبيه إلى مقدم الطلب بأن طلبه جاهز. الرصيد يُخصم عند تأكيد الاستلام.', declineTitle: 'سبب الاعتذار عن الطلب',
      partsTitle: 'قطع غيار من المخزن', partsBtn: 'طلب قطعة غيار من المخزن', partsPick: 'اختر قطع الغيار', partsNone: 'لم تُطلب قطع غيار لهذا الطلب.', partsHint: 'اختر العدد أمام كل قطعة ثم أرسل. تُخصم من المخزن عند تأكيد الاستلام.', partsEmpty: 'اختر قطعة واحدة على الأقل.',
      repTitle: 'تقرير المخزن', month: 'الشهر', year: 'السنة', wholeYear: 'السنة كاملة', now: 'الموجود الآن', withdrawn: 'المسحوب', changes: 'الإضافات والتعديلات والحذف', perMonth: 'المسحوب كل شهر', nothingOut: 'لم يُسحب شيء في هذه الفترة.', nothingChanged: 'لا توجد إضافات أو تعديلات في هذه الفترة.',
      kProducts: 'منتج في القائمة', kOutOfStock: 'رصيده صفر', kUnits: 'وحدة مسحوبة', kOrders: 'عملية سحب', excel: 'Excel', product: 'المنتج', date: 'التاريخ', order: 'رقم الطلب', total: 'الإجمالي', type: 'النوع', person: 'بواسطة', change: 'التغيير', maintenance: 'طلب الصيانة',
      tAdd: 'إضافة', tAdjust: 'تصحيح', showAll: 'عرض الكل', byBranch: 'المسحوب لكل فرع', noPhoto: 'بدون صورة', addPhoto: 'إضافة صورة', changePhoto: 'تغيير الصورة', savePhoto: 'حفظ الصورة', photoSaved: 'تم حفظ الصورة', photoBad: 'تعذر فتح هذه الصورة. جرّب صورة أخرى.',
      delTitle: 'حذف منتج من المخزن', delPick: 'من أي مخزن؟', delHint: 'يختفي المنتج من القائمة ومن الموجود الآن. تبقى الحركات السابقة في التقارير، ويُسجَّل اسمك ووقت الحذف.', delGo: 'تأكيد الحذف', delNote: 'ملاحظة، مثل: غير موجود فعلياً (اختياري)', delDone: 'تم حذف المنتج من المخزن', delNone: 'اختر مخزناً واحداً على الأقل.', delHeld: 'محجوز لطلب مفتوح. أنهِ الطلب أو ألغِه أولاً:', balance: 'الرصيد',
      deleted: 'المحذوفة', deletedBy: 'حذفه', restore: 'إرجاع إلى المخزن', restoreTitle: 'إرجاع المنتج؟', restoreHint: 'يعود المنتج إلى القائمة بالرصيد الذي كان عليه عند الحذف.', restored: 'تم إرجاع المنتج', tDelete: 'حذف', tEdit: 'تعديل', editBtn: 'تعديل', delBtn: 'حذف', details: 'التفاصيل', counted: 'العدد الموجود فعلياً', countWhy: 'سبب تغيير العدد', editHint: 'يُسجَّل كل تعديل بالقيمة القديمة والجديدة واسمك ووقته.', photoWas: 'القديمة', photoNow: 'الجديدة', photoDiff: 'تغيرت الصورة', empty: 'فارغ', tRestore: 'إرجاع', zeroHidden: 'رصيد صفر', refresh: 'تحديث', excelFail: 'تعذر تجهيز ملف Excel. تأكد من الاتصال بالإنترنت.', piece: 'وحدة',
      cats: { 'Accessories': 'إكسسوارات', 'Free Weights': 'أوزان حرة', 'Strength': 'أجهزة قوة', 'Cardio': 'أجهزة كارديو', 'Pool': 'المسبح', 'Spare Parts': 'قطع غيار', 'Other': 'أخرى' },
      units: { EA: 'حبة', PAIR: 'زوج', SET: 'طقم', FT: 'قدم' }, conds: { New: 'جديد', Used: 'مستعمل' },
      st: { Pending: 'بانتظار التجهيز', Approved: 'تم التجهيز، بانتظار الاستلام', Received: 'تم الاستلام', Rejected: 'تم الاعتذار عنه', Cancelled: 'ملغي' },
      errors: { STORE_QTY_INVALID: 'اكتب عدداً صحيحاً.', STORE_NOT_ENOUGH: 'العدد المطلوب أكبر من المتاح في المخزن. تم تحديث الأرصدة.', STORE_ITEMS_REQUIRED: 'أضف منتجاً واحداً على الأقل.', STORE_TOO_MANY_ITEMS: 'الحد الأقصى 40 صنفاً في الطلب الواحد.', STORE_PRODUCT_NOT_FOUND: 'هذا المنتج لم يعد في القائمة.', STORE_LOCATION_REQUIRED: 'اختر المخزن.',
        STORE_ORDER_NOT_FOUND: 'الطلب غير موجود.', STORE_ORDER_CHANGED: 'تغيرت حالة هذا الطلب. تم تحديث الشاشة.', STORE_RECEIVED_TOO_MANY: 'العدد المستلم أكبر من المطلوب.', STORE_RECEIVED_NOTHING: 'اكتب عدد ما وصل. إذا لم يصل شيء فألغِ الطلب.', STORE_REQUEST_FINISHED: 'لا يمكن طلب قطع غيار لطلب صيانة منتهٍ.',
        STORE_BELOW_RESERVED: 'توجد طلبات مفتوحة على هذا المنتج أكبر من هذا الرصيد. أنهِها أو ألغِها أولاً.', STORE_NAME_REQUIRED: 'اكتب اسم المنتج.', STORE_PHOTO_REQUIRED: 'أضف صورة المنتج.', STORE_PRODUCT_EXISTS: 'هذا المنتج موجود في القائمة. استخدم زر إضافة كمية للمخزن.', BRANCH_REQUIRED: 'اختر الفرع.', NO_CHANGES: 'لم يتغير شيء.', STORE_DELETE_HELD: 'المنتج محجوز لطلب مفتوح. أنهِ الطلب أو ألغِه أولاً.', STORE_BALANCE_CHANGED: 'تغير رصيد المنتج منذ فتح الشاشة. تم تحديثها، راجع الرصيد ثم أعد المحاولة.', INVALID_VALUE: 'إحدى القيم غير صحيحة.' }
    },
    en: {
      products: 'Products', orders: 'Orders', report: 'Report', search: 'Search for a product', all: 'All', available: 'Available', inStore: 'In the store', held: 'Held for orders',
      out: 'Out of stock', add: 'Add to order', qty: 'Quantity', fromStore: 'From which store?', cart: 'Order', cartItems: 'items', review: 'Review and send', send: 'Send order',
      branch: 'Branch', chooseBranch: 'Choose the branch', note: 'Note (optional)', remove: 'Remove', cartTitle: 'Review the order', sent: 'Order sent', sentReady: 'Order recorded as prepared',
      noProducts: 'No matching products.', noOrders: 'No orders.', emptyStore: 'No products have been added to the store yet.', newProduct: '+ New product', addStock: 'Add quantity to the store', adjust: 'Correct the balance after a count', edit: 'Edit product',
      nameAr: 'Name in Arabic', nameEn: 'Name in English', category: 'Category', unit: 'Unit', brand: 'Brand', condition: 'Condition', photo: 'Product photo', takePhoto: 'Take photo', fromFiles: 'Choose from files', snap: 'Capture', camTitle: 'Product photo', camWait: 'Opening the camera...', camDenied: 'The camera is not allowed. Allow this site to use the camera in your browser, then try again.', camNone: 'No camera is connected to this device. Choose a photo from files.', camFail: 'The camera could not be opened. Close any program that is using it, then try again.', store: 'Store', openingQty: 'Quantity there now',
      visible: 'Shown in the list', hidden: 'Hidden', save: 'Save', cancel: 'Cancel', close: 'Close', newQty: 'Correct quantity now', reason: 'Reason', saved: 'Saved', noteAdd: 'Note, such as the invoice number (optional)',
      prepare: 'Prepared', decline: 'Decline', receive: 'Confirm receipt', cancelOrder: 'Cancel order', openOrders: 'Open', closedOrders: 'Finished', by: 'Ordered by', preparedBy: 'Prepared by', declinedBy: 'Declined by', receivedBy: 'Received by', forRequest: 'For maintenance request',
      receiveTitle: 'Confirm receipt', receiveHint: 'Enter the quantity that really arrived. That quantity is taken off the store balance.', asked: 'Ordered', receivedQty: 'Received', done: 'Done', confirmPrepare: 'Is this order prepared?', prepareHint: 'Whoever ordered is told that it is ready. The balance goes down when receipt is confirmed.', declineTitle: 'Reason for declining the order',
      partsTitle: 'Spare parts from the store', partsBtn: 'Request a spare part from the store', partsPick: 'Choose spare parts', partsNone: 'No spare parts have been requested for this request.', partsHint: 'Set the quantity next to each part, then send. They are taken off the stock when receipt is confirmed.', partsEmpty: 'Choose at least one part.',
      repTitle: 'Store report', month: 'Month', year: 'Year', wholeYear: 'Whole year', now: 'In the store now', withdrawn: 'Withdrawn', changes: 'Additions, edits, deletions', perMonth: 'Withdrawn each month', nothingOut: 'Nothing was withdrawn in this period.', nothingChanged: 'No additions or edits in this period.',
      kProducts: 'products listed', kOutOfStock: 'at zero balance', kUnits: 'units withdrawn', kOrders: 'withdrawals', excel: 'Excel', product: 'Product', date: 'Date', order: 'Order no.', total: 'Total', type: 'Type', person: 'By', change: 'Change', maintenance: 'Maintenance request',
      tAdd: 'Added', tAdjust: 'Correction', showAll: 'Show all', byBranch: 'Withdrawn per branch', noPhoto: 'No photo', addPhoto: 'Add photo', changePhoto: 'Change photo', savePhoto: 'Save photo', photoSaved: 'Photo saved', photoBad: 'This photo could not be opened. Try another one.',
      delTitle: 'Delete a product from the store', delPick: 'From which store?', delHint: 'The product leaves the list and the current stock. Past movements stay in the reports, and your name and the time are recorded.', delGo: 'Confirm deletion', delNote: 'Note, such as: not really there (optional)', delDone: 'Product deleted from the store', delNone: 'Choose at least one store.', delHeld: 'Held for an open order. Finish or cancel it first:', balance: 'Balance',
      deleted: 'Deleted', deletedBy: 'Deleted by', restore: 'Bring back to the store', restoreTitle: 'Bring this product back?', restoreHint: 'The product returns to the list with the balance it had when it was deleted.', restored: 'Product is back', tDelete: 'Deleted', tEdit: 'Edited', editBtn: 'Edit', delBtn: 'Delete', details: 'Details', counted: 'Quantity really there', countWhy: 'Reason for the new quantity', editHint: 'Every edit is recorded with the old and new value, your name and the time.', photoWas: 'Old', photoNow: 'New', photoDiff: 'Photo changed', empty: 'empty', tRestore: 'Brought back', zeroHidden: 'Zero balance', refresh: 'Refresh', excelFail: 'Could not prepare the Excel file. Check the internet connection.', piece: 'units',
      cats: {}, units: { EA: 'pc', PAIR: 'pair', SET: 'set', FT: 'ft' }, conds: {},
      st: { Pending: 'Waiting to be prepared', Approved: 'Prepared, waiting for receipt', Received: 'Received', Rejected: 'Declined', Cancelled: 'Cancelled' },
      errors: { STORE_QTY_INVALID: 'Enter a whole number.', STORE_NOT_ENOUGH: 'The quantity is more than what is available in the store. Balances were refreshed.', STORE_ITEMS_REQUIRED: 'Add at least one product.', STORE_TOO_MANY_ITEMS: 'Maximum 40 items per order.', STORE_PRODUCT_NOT_FOUND: 'This product is no longer in the list.', STORE_LOCATION_REQUIRED: 'Choose the store.',
        STORE_ORDER_NOT_FOUND: 'Order not found.', STORE_ORDER_CHANGED: 'This order has changed. The screen was refreshed.', STORE_RECEIVED_TOO_MANY: 'The received quantity is more than ordered.', STORE_RECEIVED_NOTHING: 'Enter what arrived. If nothing arrived, cancel the order.', STORE_REQUEST_FINISHED: 'Spare parts cannot be requested for a finished maintenance request.',
        STORE_BELOW_RESERVED: 'Open orders on this product need more than this balance. Finish or cancel them first.', STORE_NAME_REQUIRED: 'Enter the product name.', STORE_PHOTO_REQUIRED: 'Add a product photo.', STORE_PRODUCT_EXISTS: 'This product is already in the list. Use Add quantity to the store.', BRANCH_REQUIRED: 'Choose the branch.', NO_CHANGES: 'Nothing changed.', STORE_DELETE_HELD: 'The product is held for an open order. Finish or cancel the order first.', STORE_BALANCE_CHANGED: 'The balance changed since the screen was opened. It was refreshed, so check the balance and try again.', INVALID_VALUE: 'One of the values is not valid.' }
    }
  };
  ['ar', 'en'].forEach((l) => {
    const errs = I18N.dict[l].errors;
    Object.keys(TX[l].errors).forEach((k) => { if (!errs[k]) errs[k] = TX[l].errors[k]; });
  });
  const T = (k) => (TX[I18N.lang] || TX.ar)[k] || TX.en[k] || k;
  const TM = (g, k, lang) => { const d = (TX[lang || I18N.lang] || TX.ar)[g]; return (d && d[k]) || k; };
  const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  };

  // ---------------------------------------------------------------- state
  const NO_PHOTO = '__nophoto';
  const DELETED = '__deleted';
  const moveType = (t) => T({ ADJUST: 'tAdjust', DELETE: 'tDelete', RESTORE: 'tRestore', EDIT: 'tEdit' }[t] || 'tAdd');
  const kw = new Date(Date.now() + 3 * 3600000);
  const fresh = () => ({ data: null, tab: 'products', search: '', cat: '', cart: [], branchId: '', note: '', ref: '', ordTab: 'open', rep: null, repYear: kw.getUTCFullYear(), repMonth: kw.getUTCMonth() + 1, repAll: false, busy: false });
  let st = fresh();

  const root = () => document.getElementById('app-root');
  const nm = (o) => I18N.localizedName(o);
  const nmB = (o, base) => (I18N.lang === 'ar' ? (o[base + 'Ar'] || o[base + 'En']) : (o[base + 'En'] || o[base + 'Ar'])) || '';
  const uid = () => (APP.state.session ? APP.state.session.userId : '');
  const newRef = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const storeName = (id) => { const s = ((st.data || st.rep || {}).stores || []).find((x) => x.storeId === id); return s ? nm(s) : id; };
  const digits = (v) => String(v || '').replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) % 16)).replace(/[^\d]/g, '');
  const num = (v) => { const d = digits(v); return d ? parseInt(d, 10) : 0; };
  const avail = (p, storeId) => (p.stock[storeId] ? p.stock[storeId].available : 0);
  const inCart = (pid, sid) => { const l = st.cart.find((c) => c.productId === pid && c.storeId === sid); return l ? l.qty : 0; };
  const byId = (id) => (st.data ? st.data.products.find((p) => p.productId === id) : null);
  const unit = (u) => TM('units', u);

  function img(url, cls) {
    return url ? `<img class="${cls}" src="${esc(APP.smallThumb(url))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" />` : `<div class="${cls} st-nophoto">${esc(T('noPhoto'))}</div>`;
  }

  async function run(action, payload, okMsg) {
    if (st.busy) return null;
    st.busy = true;
    document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = true; });
    try {
      const res = await API.call(action, payload);
      if (okMsg) APP.showToast(okMsg, 3500);
      return res || {};
    } catch (e) {
      APP.showToast(I18N.formatError(e.message), 5000);
      if (['STORE_NOT_ENOUGH', 'STORE_ORDER_CHANGED', 'STORE_PRODUCT_NOT_FOUND', 'STORE_DELETE_HELD', 'STORE_BALANCE_CHANGED'].includes(e.message)) load();
      return null;
    } finally {
      st.busy = false;
      document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = false; });
    }
  }

  async function fetchStore() {
    const who = uid();
    const data = await API.call('storeGet', {});
    if (who !== uid()) return;
    st.data = data;
    API.cacheSet('store_' + who, data);
    APP.state.storeActionCount = data.actionCount || 0;
    APP.renderChrome();
  }

  async function load() {
    if (!APP.state.session) return;
    if (!st.data) st.data = API.cacheGet('store_' + uid());
    render();
    try { await fetchStore(); } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    // Never redraw under someone who is typing in the search box.
    if (!(document.activeElement && document.activeElement.id === 'st-search')) render(); else drawGrid();
    if (st.tab === 'report') loadReport();
  }

  // ---------------------------------------------------------------- screen
  function render() {
    if (APP.state.route !== 'store') return;
    const d = st.data;
    if (!d) { root().innerHTML = `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('loading'))}</div>`; return; }
    const openN = d.orders.filter(isOpen).length;
    const tabs = [['products', T('products')], ['orders', `${T('orders')} (${openN})`]];
    if (d.perms.canReport) tabs.push(['report', T('report')]);
    root().innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
        <h2 class="page-title">${esc(I18N.t('store'))}</h2>
        <button id="st-refresh" class="btn btn-outline btn-sm" type="button">${esc(T('refresh'))}</button>
      </div>
      <div class="tabs">${tabs.map(([k, l]) => `<button class="tab-btn ${st.tab === k ? 'active' : ''}" data-st-tab="${k}">${esc(l)}</button>`).join('')}</div>
      <div id="st-body"></div>`;
    document.getElementById('st-refresh').onclick = load;
    root().querySelectorAll('[data-st-tab]').forEach((b) => { b.onclick = () => { st.tab = b.dataset.stTab; render(); if (st.tab === 'report') loadReport(); }; });
    if (st.tab === 'orders') renderOrders();
    else if (st.tab === 'report' && d.perms.canReport) renderReport();
    else renderProducts();
  }

  function filterProducts(list, search, cat) {
    const words = String(search || '').toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter((p) => {
      if (cat === NO_PHOTO ? p.photoUrl : (cat && p.category !== cat)) return false;
      const hay = `${p.nameAr} ${p.nameEn} ${p.brand}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }

  function stockLines(p) {
    const ids = Object.keys(p.stock);
    const total = ids.reduce((a, s) => a + p.stock[s].available, 0);
    if (!total) return `<span class="badge prio-safety">${esc(T('out'))}</span>`;
    return ids.filter((s) => p.stock[s].available > 0).map((s) => `<div class="st-stock"><span>${esc(storeName(s))}</span><strong>${p.stock[s].available}</strong></div>`).join('');
  }

  function renderProducts() {
    const d = st.data;
    const cats = d.categories.filter((c) => d.products.some((p) => p.category === c));
    const bare = d.perms.canEditProduct ? d.products.filter((p) => !p.photoUrl).length : 0;
    if (st.cat === NO_PHOTO && !bare) st.cat = '';
    const gone = (d.deleted || []).length;
    if (st.cat === DELETED && !gone) st.cat = '';
    const body = document.getElementById('st-body');
    body.innerHTML = `
      ${d.perms.canAdd ? `<button id="st-new" class="btn btn-outline btn-block" style="margin-bottom:10px;" type="button">${esc(T('newProduct'))}</button>` : ''}
      <input id="st-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(st.search)}" style="margin-bottom:10px;" />
      <div class="st-chips">
        <button type="button" class="pill-option ${st.cat ? '' : 'selected'}" data-st-cat="">${esc(T('all'))}</button>
        ${bare ? `<button type="button" class="pill-option ${st.cat === NO_PHOTO ? 'selected' : ''}" data-st-cat="${NO_PHOTO}">📷 ${esc(T('noPhoto'))} (${bare})</button>` : ''}
        ${gone ? `<button type="button" class="pill-option ${st.cat === DELETED ? 'selected' : ''}" data-st-cat="${DELETED}">🗑️ ${esc(T('deleted'))} (${gone})</button>` : ''}
        ${cats.map((c) => `<button type="button" class="pill-option ${st.cat === c ? 'selected' : ''}" data-st-cat="${esc(c)}">${esc(TM('cats', c))}</button>`).join('')}
      </div>
      <div id="st-grid"></div>
      <div id="st-cartbar"></div>`;
    const nb = document.getElementById('st-new');
    if (nb) nb.onclick = () => openProductForm(null);
    document.getElementById('st-search').oninput = (e) => { st.search = e.target.value; drawGrid(); };
    body.querySelectorAll('[data-st-cat]').forEach((b) => { b.onclick = () => { st.cat = b.dataset.stCat; renderProducts(); }; });
    drawGrid();
    drawCartBar();
  }

  function drawGrid() {
    const g = document.getElementById('st-grid');
    if (!g || !st.data) return;
    if (st.cat === DELETED) { drawDeleted(g); return; }
    const list = filterProducts(st.data.products, st.search, st.cat);
    // Products that can be ordered now come first.
    const has = (p) => Object.keys(p.stock).some((s) => p.stock[s].available > 0) ? 0 : 1;
    list.sort((a, b) => has(a) - has(b));
    g.innerHTML = list.length ? `<div class="st-grid">${list.map((p) => {
      const c = st.cart.filter((x) => x.productId === p.productId).reduce((a, x) => a + x.qty, 0);
      return `<button type="button" class="st-card ${p.isActive ? '' : 'is-inactive'}" data-st-p="${esc(p.productId)}">
        ${c ? `<span class="st-incart">${c}</span>` : ''}
        ${img(p.photoUrl, 'st-photo')}
        <span class="st-name">${esc(nm(p))}</span>
        <span class="muted-sm">${esc(unit(p.unit))} · ${esc(TM('conds', p.condition))}${p.isActive ? '' : ' · ' + esc(T('hidden'))}</span>
        ${stockLines(p)}
      </button>`;
    }).join('')}</div>` : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(T(st.data.products.length ? 'noProducts' : 'emptyStore'))}</div>`;
    g.querySelectorAll('[data-st-p]').forEach((b) => { b.onclick = () => openProduct(byId(b.dataset.stP)); });
  }

  /** What was deleted, by whom and when. Only the GS manager gets this list from the server. */
  function drawDeleted(g) {
    const list = filterProducts(st.data.deleted || [], st.search, '');
    g.innerHTML = list.length ? list.map((x, i) => `<div class="card st-del-card"><div class="st-line">${img(x.photoUrl, 'st-thumb')}
        <div class="st-line-main"><strong>${esc(nm(x))}</strong><div class="muted-sm">${esc(storeName(x.storeId))} · ${esc(T('balance'))} ${x.qty} ${esc(unit(x.unit))}</div>
        <div class="muted-sm">${esc(T('deletedBy'))}: ${esc(nmB(x, 'byName'))} · ${esc(APP.formatDateShort(x.at))}</div>${x.note ? `<div class="muted-sm">💬 ${esc(x.note)}</div>` : ''}</div></div>
        <button type="button" class="btn btn-outline btn-block" style="margin-top:8px;" data-back="${i}">${esc(T('restore'))}</button></div>`).join('') : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(T('noProducts'))}</div>`;
    g.querySelectorAll('[data-back]').forEach((b) => { b.onclick = () => openRestore(list[Number(b.dataset.back)]); });
  }

  function openRestore(x) {
    APP.openModal(`<h3 class="card-title">${esc(T('restoreTitle'))}</h3>
      <div class="st-line">${img(x.photoUrl, 'st-thumb')}<div class="st-line-main"><strong>${esc(nm(x))}</strong><div class="muted-sm">${esc(storeName(x.storeId))} · ${esc(T('balance'))} ${x.qty} ${esc(unit(x.unit))}</div></div></div>
      <div class="muted-sm" style="margin-top:8px;">${esc(T('restoreHint'))}</div>${footer('st-go', T('restore'))}`);
    wireClose();
    document.getElementById('st-go').onclick = async () => {
      const r = await run('storeRestoreProduct', { productId: x.productId, storeId: x.storeId, moveId: x.moveId }, T('restored'));
      APP.closeModal();
      if (r) load();
    };
  }

  /** Deletes a product from the stores that are ticked. A store where an open order holds it cannot be ticked. */
  function openDelete(p) {
    const ids = Object.keys(p.stock);
    const held = (s) => p.stock[s].reserved > 0;
    const free = ids.filter((s) => !held(s));
    APP.openModal(`<h3 class="card-title">${esc(T('delTitle'))}</h3>
      <div style="text-align:center;">${img(p.photoUrl, 'st-photo-big')}</div>
      <div style="font-weight:700;margin:8px 0;">${esc(nm(p))}</div>
      ${ids.length > 1 ? `<div class="form-label">${esc(T('delPick'))}</div>` : ''}
      ${ids.map((s) => `<label class="check-row"><input type="checkbox" data-del-s="${esc(s)}" ${held(s) ? 'disabled' : (ids.length === 1 ? 'checked' : '')} /> <span>${esc(storeName(s))} · ${esc(T('balance'))}: <strong>${p.stock[s].qty}</strong> ${esc(unit(p.unit))}</span></label>
        ${held(s) ? `<div class="alert alert-warning" style="margin:4px 0 8px;font-size:12.5px;">${esc(T('delHeld'))} ${(p.stock[s].heldBy || []).map((o) => `<bdi style="white-space:nowrap;">${esc(o)}</bdi>`).join('، ')}</div>` : ''}`).join('')}
      ${free.length ? `<div class="muted-sm" style="margin:8px 0;">${esc(T('delHint'))}</div>
        <div class="form-group"><input id="sd-note" class="form-control" maxlength="300" aria-label="${esc(T('delNote'))}" placeholder="${esc(T('delNote'))}" /></div>
        ${footer('sd-ok', T('delGo'), 'btn-danger')}` : `<button id="st-x" class="btn btn-outline btn-block" style="margin-top:10px;" type="button">${esc(T('close'))}</button>`}`);
    wireClose();
    const ok = document.getElementById('sd-ok');
    if (ok) ok.onclick = async () => {
      const items = [...modal().querySelectorAll('[data-del-s]')].filter((c) => c.checked && !c.disabled).map((c) => ({ storeId: c.dataset.delS, qty: p.stock[c.dataset.delS].qty }));
      if (!items.length) { APP.showToast(T('delNone')); return; }
      const r = await run('storeDeleteProduct', { productId: p.productId, items, note: document.getElementById('sd-note').value.trim() }, T('delDone'));
      APP.closeModal();
      if (!r) return;
      // Stay at the same place in the list.
      st.cart = st.cart.filter((c) => !(c.productId === p.productId && items.some((x) => x.storeId === c.storeId)));
      st.ref = newRef();
      try { await fetchStore(); } catch (e) { APP.showToast(I18N.formatError(e.message)); }
      if (APP.state.route === 'store' && st.tab === 'products') renderProducts();
    };
  }

  function drawCartBar() {
    const el = document.getElementById('st-cartbar');
    if (!el) return;
    el.innerHTML = st.cart.length ? `<div class="st-cartbar"><button id="st-review" class="btn btn-primary btn-block btn-big-cta" type="button">🛒 ${esc(T('review'))} (${st.cart.length} ${esc(T('cartItems'))})</button></div>` : '';
    const b = document.getElementById('st-review');
    if (b) b.onclick = openCart;
  }

  const stepper = (id, v, max) => `<div class="st-step"><button type="button" class="btn btn-outline btn-sm" data-dec="${id}" aria-label="-">−</button><input id="${id}" class="form-control" inputmode="numeric" value="${v}" data-max="${max}" /><button type="button" class="btn btn-outline btn-sm" data-inc="${id}" aria-label="+">+</button></div>`;
  function wireSteppers(scope, min, onChange) {
    const set = (inp, v) => { const m = Number(inp.dataset.max); inp.value = Math.max(min, Math.min(m, v)); if (onChange) onChange(inp); };
    scope.querySelectorAll('[data-dec]').forEach((b) => { b.onclick = () => { const i = document.getElementById(b.dataset.dec); set(i, num(i.value) - 1); }; });
    scope.querySelectorAll('[data-inc]').forEach((b) => { b.onclick = () => { const i = document.getElementById(b.dataset.inc); set(i, num(i.value) + 1); }; });
    scope.querySelectorAll('.st-step input').forEach((i) => { i.onchange = () => set(i, num(i.value)); i.onfocus = () => i.select(); });
  }
  const modal = () => document.getElementById('modal-root');
  const footer = (okId, okText, cls) => `<div style="display:flex;gap:8px;margin-top:14px;"><button id="${okId}" class="btn ${cls || 'btn-primary'}" style="flex:1;" type="button" data-busy>${esc(okText)}</button><button id="st-x" class="btn btn-outline" type="button">${esc(T('cancel'))}</button></div>`;
  function wireClose() { const x = document.getElementById('st-x'); if (x) x.onclick = APP.closeModal; }

  function openProduct(p) {
    if (!p) return;
    const perms = st.data.perms;
    const ids = Object.keys(p.stock);
    const can = ids.filter((s) => p.stock[s].available - inCart(p.productId, s) > 0);
    let sel = can[0] || '';
    const draw = () => {
      const max = sel ? avail(p, sel) - inCart(p.productId, sel) : 0;
      APP.openModal(`
        <div id="sp-prev" style="text-align:center;">${img(p.photoUrl, 'st-photo-big')}</div>
        ${perms.canEditProduct ? `<div id="sp-act" style="margin-top:8px;"><div class="form-label">${esc(T(p.photoUrl ? 'changePhoto' : 'addPhoto'))}</div>${photoButtons('sp-photo')}</div>` : ''}
        <h3 class="card-title" style="margin:10px 0 2px;">${esc(nm(p))}</h3>
        ${p.nameAr !== p.nameEn ? `<div class="muted-sm" dir="${I18N.lang === 'ar' ? 'ltr' : 'rtl'}" style="text-align:start;">${esc(I18N.lang === 'ar' ? p.nameEn : p.nameAr)}</div>` : ''}
        <div class="muted-sm">${esc(TM('cats', p.category))} · ${esc(unit(p.unit))} · ${esc(TM('conds', p.condition))}${p.brand ? ' · ' + esc(p.brand) : ''}</div>
        <div class="st-table">${ids.map((s) => `<div class="list-row"><span>${esc(storeName(s))}</span><span>${esc(T('available'))}: <strong>${p.stock[s].available}</strong>${p.stock[s].reserved ? ` <span class="muted-sm">(${esc(T('inStore'))} ${p.stock[s].qty} · ${esc(T('held'))} ${p.stock[s].reserved})</span>` : ''}</span></div>`).join('')}</div>
        ${perms.canEditProduct || perms.canDelete ? `<div class="st-two" style="margin:12px 0;">
          ${perms.canEditProduct ? `<button id="st-edit" class="btn btn-primary" type="button">✏️ ${esc(T('editBtn'))}</button>` : ''}
          ${perms.canDelete && ids.length ? `<button id="st-del" class="btn btn-outline st-del" type="button">🗑️ ${esc(T('delBtn'))}</button>` : ''}</div>` : ''}
        ${perms.canOrder && p.isActive ? (can.length ? `
          ${can.length > 1 ? `<div class="form-group"><label class="form-label">${esc(T('fromStore'))}</label><div class="pill-group">${can.map((s) => `<button type="button" class="pill-option ${sel === s ? 'selected' : ''}" data-sel="${s}">${esc(storeName(s))}</button>`).join('')}</div></div>` : ''}
          <div class="form-group"><label class="form-label">${esc(T('qty'))} (${esc(unit(p.unit))})</label>${stepper('st-q', 1, max)}</div>
          <button id="st-add" class="btn btn-primary btn-block btn-big-cta" type="button">${esc(T('add'))}</button>` : `<div class="alert alert-warning">${esc(T('out'))}</div>`) : ''}
        ${perms.canAdd ? `<div class="st-admin">
          <button id="st-stock" class="btn btn-outline btn-block" type="button">${esc(T('addStock'))}</button>
          ${perms.canAdjust ? `<button id="st-adjust" class="btn btn-outline btn-block" type="button">${esc(T('adjust'))}</button>` : ''}</div>` : ''}
        <button id="st-x" class="btn btn-outline btn-block" style="margin-top:10px;" type="button">${esc(T('close'))}</button>`);
      wireClose();
      wirePhoto(p, draw);
      wireSteppers(modal(), 1);
      modal().querySelectorAll('[data-sel]').forEach((b) => { b.onclick = () => { sel = b.dataset.sel; draw(); }; });
      const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
      on('st-add', () => {
        const q = Math.min(max, num(document.getElementById('st-q').value));
        if (q < 1) { APP.showToast(I18N.formatError('STORE_QTY_INVALID')); return; }
        const line = st.cart.find((c) => c.productId === p.productId && c.storeId === sel);
        if (line) line.qty += q; else st.cart.push({ productId: p.productId, storeId: sel, qty: q });
        st.ref = newRef();
        APP.closeModal(); drawGrid(); drawCartBar();
      });
      on('st-stock', () => openStockForm(p, false));
      on('st-adjust', () => openStockForm(p, true));
      on('st-edit', () => openProductForm(p));
      on('st-del', () => openDelete(p));
    };
    draw();
  }

  // ---------------------------------------------------------------- product photo: camera or files
  // A phone or tablet opens its own camera app from a file input with "capture".
  // A computer ignores "capture" and shows the file window, so there the webcam is opened inside the app.
  const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const hasWebcam = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  function photoButtons(id) {
    const cam = isMobile()
      ? `<label class="btn btn-primary" style="cursor:pointer;">📷 ${esc(T('takePhoto'))}<input id="${id}-cam" type="file" accept="image/*" capture="environment" style="display:none;" /></label>`
      : hasWebcam() ? `<button id="${id}-cam" class="btn btn-primary" type="button">📷 ${esc(T('takePhoto'))}</button>` : '';
    return `<div class="${cam ? 'st-two' : ''}">${cam}<label class="btn btn-outline ${cam ? '' : 'btn-block'}" style="cursor:pointer;text-align:center;">🖼️ ${esc(T('fromFiles'))}<input id="${id}" type="file" accept="image/*" style="display:none;" /></label></div>`;
  }

  function wirePhotoButtons(id, onFile) {
    const wire = (input) => {
      input.onchange = () => {
        const file = (input.files || [])[0];
        input.value = ''; // the same picture can be chosen again
        if (file) onFile(file);
      };
    };
    wire(document.getElementById(id));
    const cam = document.getElementById(id + '-cam');
    if (cam && cam.tagName === 'INPUT') wire(cam);
    else if (cam) cam.onclick = () => openWebcam(onFile);
  }

  /** The computer's camera with a live picture, over the open window, so nothing typed in the form is lost. */
  async function openWebcam(onFile) {
    if (document.getElementById('st-cam')) return;
    const box = document.createElement('div');
    box.id = 'st-cam'; box.className = 'st-cam';
    box.innerHTML = `<div class="st-cam-box"><h3 class="card-title">${esc(T('camTitle'))}</h3>
      <video id="st-cam-v" playsinline muted autoplay></video><div id="st-cam-msg" class="muted-sm">${esc(T('camWait'))}</div>
      <div style="display:flex;gap:8px;margin-top:12px;"><button id="st-cam-ok" class="btn btn-primary" style="flex:1;" type="button" disabled>📷 ${esc(T('snap'))}</button><button id="st-cam-x" class="btn btn-outline" type="button">${esc(T('cancel'))}</button></div></div>`;
    document.body.appendChild(box);
    const $ = (x) => document.getElementById(x);
    let stream = null, closed = false;
    const stop = (s) => s && s.getTracks().forEach((t) => t.stop());
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const close = () => { closed = true; stop(stream); document.removeEventListener('keydown', onKey, true); window.removeEventListener('hashchange', close); box.remove(); };
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('hashchange', close);
    $('st-cam-x').onclick = close;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (closed) { stop(s); return; }
      stream = s;
      const v = $('st-cam-v');
      v.srcObject = s;
      await v.play();
      if (closed) return;
      $('st-cam-msg').textContent = '';
      $('st-cam-ok').disabled = false;
      $('st-cam-ok').onclick = () => {
        if (!v.videoWidth) return;
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        c.toBlob((blob) => { close(); if (blob) onFile(new File([blob], 'photo.jpg', { type: 'image/jpeg' })); else APP.showToast(T('photoBad'), 5000); }, 'image/jpeg', 0.92);
      };
    } catch (err) {
      if (closed) return;
      stop(stream);
      const n = (err && err.name) || '';
      $('st-cam-msg').textContent = T(n === 'NotAllowedError' || n === 'SecurityError' ? 'camDenied' : n === 'NotFoundError' ? 'camNone' : 'camFail');
      $('st-cam-msg').className = 'alert alert-warning';
      $('st-cam-v').style.display = 'none';
      $('st-cam-ok').style.display = 'none';
    }
  }

  /** Changes only the photo of a product: pick, look at it, save. Everything else about the product is sent back as it is. */
  function wirePhoto(p, back) {
    if (!document.getElementById('sp-photo')) return;
    const ref = newRef();
    wirePhotoButtons('sp-photo', async (file) => {
      let photo;
      try { photo = await FILES.compressImage(file); } catch (err) { APP.showToast(T('photoBad'), 5000); return; }
      const act = document.getElementById('sp-act');
      if (!act) return;
      document.getElementById('sp-prev').innerHTML = `<img class="st-photo-big" src="${esc(photo.previewUrl)}" alt="" />`;
      act.innerHTML = `<div style="display:flex;gap:8px;"><button id="sp-ok" class="btn btn-primary" style="flex:1;" type="button" data-busy>${esc(T('savePhoto'))}</button><button id="sp-no" class="btn btn-outline" type="button" data-busy>${esc(T('cancel'))}</button></div>`;
      document.getElementById('sp-no').onclick = back;
      document.getElementById('sp-ok').onclick = async () => {
        const now = byId(p.productId) || p;
        const res = await run('storeSaveProduct', { productId: now.productId, nameAr: now.nameAr, nameEn: now.nameEn, category: now.category, unit: now.unit, condition: now.condition, brand: now.brand, clientRef: ref,
          photo: { fileName: photo.fileName, mimeType: photo.mimeType, base64Data: photo.base64Data } }, T('photoSaved'));
        if (!res) return;
        APP.closeModal();
        // Stay at the same place in the list, so the next product without a photo is right there.
        try { await fetchStore(); } catch (e) { APP.showToast(I18N.formatError(e.message)); }
        if (APP.state.route === 'store' && st.tab === 'products') renderProducts();
      };
    });
  }

  function openCart() {
    const d = st.data;
    if (d.branches.length === 1) st.branchId = d.branches[0].branchId;
    st.cart = st.cart.filter((c) => byId(c.productId) && avail(byId(c.productId), c.storeId) > 0);
    st.cart.forEach((c) => { c.qty = Math.min(c.qty, avail(byId(c.productId), c.storeId)); });
    if (!st.cart.length) { APP.closeModal(); drawGrid(); drawCartBar(); return; }
    APP.openModal(`
      <h3 class="card-title">${esc(T('cartTitle'))}</h3>
      <div class="form-group"><label class="form-label" for="st-br">${esc(T('branch'))}</label>
        <select id="st-br" class="form-control" ${d.branches.length === 1 ? 'disabled' : ''}><option value="">${esc(T('chooseBranch'))}</option>${d.branches.map((b) => `<option value="${esc(b.branchId)}" ${st.branchId === b.branchId ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
      ${st.cart.map((c, i) => { const p = byId(c.productId); return `<div class="st-line">${img(p.photoUrl, 'st-thumb')}
        <div class="st-line-main"><strong>${esc(nm(p))}</strong><div class="muted-sm">${esc(storeName(c.storeId))} · ${esc(unit(p.unit))}</div>${stepper('st-c' + i, c.qty, avail(p, c.storeId))}</div>
        <button type="button" class="btn btn-outline btn-sm" data-rm="${i}">${esc(T('remove'))}</button></div>`; }).join('')}
      <div class="form-group" style="margin-top:10px;"><label class="form-label" for="st-note">${esc(T('note'))}</label><textarea id="st-note" class="form-control" maxlength="500">${esc(st.note)}</textarea></div>
      ${footer('st-send', T('send'))}`);
    wireClose();
    wireSteppers(modal(), 1, (inp) => { st.cart[Number(inp.id.slice(4))].qty = num(inp.value); st.ref = newRef(); });
    document.getElementById('st-br').onchange = (e) => { st.branchId = e.target.value; st.ref = newRef(); };
    document.getElementById('st-note').oninput = (e) => { st.note = e.target.value; };
    modal().querySelectorAll('[data-rm]').forEach((b) => { b.onclick = () => { st.cart.splice(Number(b.dataset.rm), 1); st.ref = newRef(); openCart(); drawGrid(); drawCartBar(); }; });
    document.getElementById('st-send').onclick = async () => {
      if (!st.branchId) { APP.showToast(I18N.formatError('BRANCH_REQUIRED')); return; }
      if (!st.ref) st.ref = newRef();
      const res = await run('storeCreateOrder', { branchId: st.branchId, items: st.cart, note: st.note, clientRef: st.ref });
      if (!res) return;
      APP.showToast(`${T(res.status === 'Approved' ? 'sentReady' : 'sent')} ${res.orderId}`, 4000);
      st.cart = []; st.note = ''; st.ref = ''; st.tab = 'orders'; st.ordTab = 'open';
      APP.closeModal();
      load();
    };
  }

  // ---------------------------------------------------------------- stock and product forms
  const storeOptions = (sel) => st.data.stores.map((s) => `<option value="${esc(s.storeId)}" ${sel === s.storeId ? 'selected' : ''}>${esc(nm(s))}</option>`).join('');

  function openStockForm(p, adjust) {
    const first = Object.keys(p.stock)[0] || st.data.stores[0].storeId;
    const cur = (s) => (p.stock[s] ? p.stock[s].qty : 0);
    const ref = newRef();
    APP.openModal(`
      <h3 class="card-title">${esc(T(adjust ? 'adjust' : 'addStock'))}</h3>
      <div class="st-line">${img(p.photoUrl, 'st-thumb')}<div class="st-line-main"><strong>${esc(nm(p))}</strong><div class="muted-sm">${esc(unit(p.unit))}</div></div></div>
      <div class="form-group"><label class="form-label" for="sf-store">${esc(T('store'))}</label><select id="sf-store" class="form-control">${storeOptions(first)}</select><div class="muted-sm" id="sf-cur"></div></div>
      <div class="form-group"><label class="form-label" for="sf-qty">${esc(T(adjust ? 'newQty' : 'qty'))}</label><input id="sf-qty" class="form-control" inputmode="numeric" /></div>
      <div class="form-group"><label class="form-label" for="sf-note">${esc(T(adjust ? 'reason' : 'noteAdd'))}</label><input id="sf-note" class="form-control" maxlength="300" /></div>
      ${footer('sf-ok', T('save'))}`);
    wireClose();
    const sel = document.getElementById('sf-store');
    const showCur = () => { document.getElementById('sf-cur').textContent = `${T('inStore')}: ${cur(sel.value)}`; };
    sel.onchange = showCur; showCur();
    document.getElementById('sf-ok').onclick = async () => {
      const raw = digits(document.getElementById('sf-qty').value);
      const note = document.getElementById('sf-note').value.trim();
      if (raw === '' || (!adjust && num(raw) < 1)) { APP.showToast(I18N.formatError('STORE_QTY_INVALID')); return; }
      if (adjust && !note) { APP.showToast(I18N.formatError('REASON_REQUIRED')); return; }
      const res = adjust
        ? await run('storeAdjust', { productId: p.productId, storeId: sel.value, newQty: raw, note }, T('saved'))
        : await run('storeAddStock', { productId: p.productId, storeId: sel.value, qty: raw, note, clientRef: ref }, T('saved'));
      if (res) { APP.closeModal(); load(); }
    };
  }

  function openProductForm(p) {
    const d = st.data;
    const f = p ? { nameAr: p.nameAr, nameEn: p.nameEn, category: p.category, unit: p.unit, condition: p.condition, brand: p.brand } : { nameAr: '', nameEn: '', category: st.cat && st.cat !== NO_PHOTO && st.cat !== DELETED ? st.cat : 'Spare Parts', unit: 'EA', condition: 'New', brand: '' };
    const ref = newRef();
    let photo = null;
    const sel = (id, list, g, v) => `<select id="${id}" class="form-control">${list.map((x) => `<option value="${esc(x)}" ${v === x ? 'selected' : ''}>${esc(TM(g, x))}</option>`).join('')}</select>`;
    const row = (id, label, inner) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label>${inner}</div>`;
    APP.openModal(`
      <h3 class="card-title">${esc(p ? T('edit') : T('newProduct').replace('+ ', ''))}</h3>
      <div class="form-group"><label class="form-label">${esc(T('photo'))}</label><div id="pf-prev" style="margin-bottom:8px;">${p ? img(p.photoUrl, 'st-photo-big') : ''}</div>
        ${photoButtons('pf-photo')}</div>
      ${row('pf-ar', T('nameAr'), `<input id="pf-ar" class="form-control" dir="rtl" maxlength="160" value="${esc(f.nameAr)}" />`)}
      ${row('pf-en', T('nameEn'), `<input id="pf-en" class="form-control" dir="ltr" maxlength="160" value="${esc(f.nameEn)}" />`)}
      ${row('pf-cat', T('category'), sel('pf-cat', d.categories, 'cats', f.category))}
      <div class="st-two">${row('pf-unit', T('unit'), sel('pf-unit', d.units, 'units', f.unit))}${row('pf-cond', T('condition'), sel('pf-cond', d.conditions, 'conds', f.condition))}</div>
      ${row('pf-brand', T('brand'), `<input id="pf-brand" class="form-control" maxlength="60" value="${esc(f.brand)}" />`)}
      ${p ? `<div class="form-label">${esc(T('counted'))}</div><div class="st-two">${d.stores.map((s) => row('pf-c-' + s.storeId, nm(s), `<input id="pf-c-${esc(s.storeId)}" class="form-control" inputmode="numeric" data-count="${esc(s.storeId)}" placeholder="—" value="${p.stock[s.storeId] ? p.stock[s.storeId].qty : ''}" />`)).join('')}</div>
          <div id="pf-why-box" style="display:none;">${row('pf-why', T('countWhy'), '<input id="pf-why" class="form-control" maxlength="300" />')}</div>
          <label class="check-row"><input id="pf-act" type="checkbox" ${p.isActive ? 'checked' : ''} /> ${esc(T('visible'))}</label><div class="muted-sm" style="margin-top:8px;">${esc(T('editHint'))}</div>`
        : `<div class="st-two">${row('pf-store', T('store'), `<select id="pf-store" class="form-control">${storeOptions('')}</select>`)}${row('pf-qty', T('openingQty'), '<input id="pf-qty" class="form-control" inputmode="numeric" />')}</div>`}
      ${footer('pf-ok', T('save'))}`);
    wireClose();
    wirePhotoButtons('pf-photo', async (file) => {
      let next;
      try { next = await FILES.compressImage(file); } catch (err) { APP.showToast(T('photoBad'), 5000); return; }
      const prev = document.getElementById('pf-prev');
      if (!prev) return;
      photo = next;
      prev.innerHTML = `<img class="st-photo-big" src="${esc(photo.previewUrl)}" alt="" />`;
    });
    const v = (id) => document.getElementById(id).value.trim();
    // Only the quantities that were really changed are sent. An empty box means the product is not in that store.
    const counts = () => [...modal().querySelectorAll('[data-count]')].map((i) => ({ storeId: i.dataset.count, seen: p.stock[i.dataset.count] ? p.stock[i.dataset.count].qty : 0, listed: !!p.stock[i.dataset.count], qty: digits(i.value) }))
      .filter((c) => (c.listed ? c.qty === '' || num(c.qty) !== c.seen : num(c.qty) > 0));
    modal().querySelectorAll('[data-count]').forEach((i) => { i.oninput = () => { document.getElementById('pf-why-box').style.display = counts().length ? '' : 'none'; }; });
    document.getElementById('pf-ok').onclick = async () => {
      if (!v('pf-ar') && !v('pf-en')) { APP.showToast(I18N.formatError('STORE_NAME_REQUIRED')); return; }
      if (!p && !photo) { APP.showToast(I18N.formatError('STORE_PHOTO_REQUIRED')); return; }
      if (!p && digits(v('pf-qty')) === '') { APP.showToast(I18N.formatError('STORE_QTY_INVALID')); return; }
      const body = { nameAr: v('pf-ar'), nameEn: v('pf-en'), category: v('pf-cat'), unit: v('pf-unit'), condition: v('pf-cond'), brand: v('pf-brand'), clientRef: ref };
      if (photo) body.photo = { fileName: photo.fileName, mimeType: photo.mimeType, base64Data: photo.base64Data };
      if (p) {
        const cs = counts();
        if (cs.some((c) => c.qty === '')) { APP.showToast(I18N.formatError('STORE_QTY_INVALID')); return; }
        if (cs.length && !v('pf-why')) { APP.showToast(I18N.formatError('REASON_REQUIRED')); document.getElementById('pf-why').focus(); return; }
        body.productId = p.productId; body.isActive = document.getElementById('pf-act').checked;
        body.counts = cs.map((c) => ({ storeId: c.storeId, seen: c.seen, qty: c.qty })); body.reason = v('pf-why');
      } else { body.storeId = v('pf-store'); body.qty = digits(v('pf-qty')); }
      if (!await run('storeSaveProduct', body, T('saved'))) return;
      APP.closeModal();
      if (!p) { load(); return; }
      // Stay at the same place in the list.
      try { await fetchStore(); } catch (e) { APP.showToast(I18N.formatError(e.message)); }
      if (APP.state.route === 'store' && st.tab === 'products') renderProducts();
    };
  }

  // ---------------------------------------------------------------- orders
  const isOpen = (o) => o.status === 'Pending' || o.status === 'Approved';
  const badge = { Pending: 'badge-assigned', Approved: 'badge-in-progress', Received: 'badge-closed', Rejected: 'badge-rejected', Cancelled: 'badge-on-hold' };

  function orderCard(o, inRequest) {
    const acts = [];
    // The store keeper gets the full-colour buttons. The GS manager can step in, with quieter ones.
    if (o.canDecide) acts.push(`<button class="btn ${o.forMe ? 'btn-success' : 'btn-outline'} btn-sm" data-busy data-o-ok="${esc(o.orderId)}">${esc(T('prepare'))}</button>`);
    if (o.canDecide && o.forMe) acts.push(`<button class="btn btn-danger btn-sm" data-busy data-o-no="${esc(o.orderId)}">${esc(T('decline'))}</button>`);
    if (o.canReceive) acts.push(`<button class="btn ${o.forMe ? 'btn-success' : 'btn-outline'} btn-sm" data-busy data-o-rc="${esc(o.orderId)}">${esc(T('receive'))}</button>`);
    if (o.canCancel && !(o.canDecide && o.forMe)) acts.push(`<button class="btn btn-outline btn-sm" data-busy data-o-cx="${esc(o.orderId)}">${esc(T('cancelOrder'))}</button>`);
    return `<div class="${inRequest ? 'st-order' : 'card'}" data-order="${esc(o.orderId)}">
      <div class="req-card-top"><span class="req-id">${esc(o.orderId)}</span><span class="badge ${badge[o.status] || ''}">${esc(TM('st', o.status))}</span></div>
      ${inRequest ? '' : `<div style="font-weight:700;">${esc(nmB(o, 'branchName'))}${o.requestId ? ` · ${o.canOpenRequest ? `<a href="#/request/${esc(o.requestId)}" data-o-req="${esc(o.requestId)}">` : ''}${esc(T('forRequest'))} ${esc(o.requestId)}${o.canOpenRequest ? '</a>' : ''}` : ''}</div>`}
      <div class="muted-sm">${esc(T('by'))}: ${esc(nmB(o, 'createdByName'))} · ${esc(APP.formatDateShort(o.createdAt))}</div>
      ${o.items.map((it) => `<div class="st-line">${img(it.photoUrl, 'st-thumb')}<div class="st-line-main"><strong>${esc(nm(it))}</strong><div class="muted-sm">${esc(storeName2(it.storeId))}</div></div>
        <div style="text-align:end;white-space:nowrap;"><strong>${it.received === null ? it.qty : it.received}</strong> ${esc(unit(it.unit))}${it.received !== null && it.received !== it.qty ? `<div class="muted-sm">${esc(T('asked'))} ${it.qty}</div>` : ''}</div></div>`).join('')}
      ${o.note ? `<div class="muted-sm" style="margin-top:6px;">💬 ${esc(o.note)}</div>` : ''}
      ${o.decidedByEn || o.decidedByAr ? `<div class="muted-sm">${esc(T(o.status === 'Rejected' ? 'declinedBy' : 'preparedBy'))}: ${esc(nmB(o, 'decidedBy'))} · ${esc(APP.formatDateShort(o.decidedAt))}</div>` : ''}
      ${o.decisionNote ? `<div class="alert alert-warning" style="margin:6px 0 0;padding:6px 8px;font-size:12.5px;">${esc(o.decisionNote)}</div>` : ''}
      ${o.receivedAt ? `<div class="muted-sm">${esc(T('receivedBy'))}: ${esc(nmB(o, 'receivedBy'))} · ${esc(APP.formatDateShort(o.receivedAt))}</div>` : ''}
      ${acts.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">${acts.join('')}</div>` : ''}
    </div>`;
  }
  // Store names are needed on the request page too, where the store itself was not loaded.
  const NAMES = { 'ST-SS': { nameAr: 'مخزن صباح السالم', nameEn: 'Sabah Al Salem Store' }, 'ST-JB': { nameAr: 'مخزن الجابرية', nameEn: 'Jabriya Store' } };
  const storeName2 = (id) => (NAMES[id] ? nm(NAMES[id]) : storeName(id));

  function wireOrders(scope, orders, after) {
    const find = (id) => orders.find((o) => o.orderId === id);
    const each = (attr, key, fn) => scope.querySelectorAll(`[data-${attr}]`).forEach((b) => { b.onclick = (e) => { e.preventDefault(); fn(b.dataset[key]); }; });
    each('o-req', 'oReq', (id) => APP.navigate('detail', { requestId: id }));
    each('o-ok', 'oOk', (id) => {
      APP.openModal(`<h3 class="card-title">${esc(T('confirmPrepare'))}</h3><div class="muted-sm">${esc(id)} · ${esc(nmB(find(id), 'branchName'))}</div>${find(id).items.map((it) => `<div class="list-row"><span>${esc(nm(it))}</span><strong>${it.qty} ${esc(unit(it.unit))}</strong></div>`).join('')}<div class="muted-sm" style="margin-top:8px;">${esc(T('prepareHint'))}</div>${footer('st-go', T('prepare'), 'btn-success')}`);
      wireClose();
      document.getElementById('st-go').onclick = async () => { const r = await run('storeDecide', { orderId: id, decision: 'approve' }, T('done')); APP.closeModal(); if (r) after(); };
    });
    each('o-no', 'oNo', (id) => APP.openReasonModal(T('declineTitle'), true, async (note) => { const r = await run('storeDecide', { orderId: id, decision: 'reject', note }, T('done')); APP.closeModal(); if (r) after(); }));
    each('o-cx', 'oCx', (id) => APP.openReasonModal(T('cancelOrder'), true, async (note) => { const r = await run('storeCancel', { orderId: id, note }, T('done')); APP.closeModal(); if (r) after(); }));
    each('o-rc', 'oRc', (id) => {
      const o = find(id);
      APP.openModal(`<h3 class="card-title">${esc(T('receiveTitle'))} · ${esc(id)}</h3><div class="alert alert-info" style="font-size:13px;">${esc(T('receiveHint'))}</div>
        ${o.items.map((it, i) => `<div class="st-line">${img(it.photoUrl, 'st-thumb')}<div class="st-line-main"><strong>${esc(nm(it))}</strong><div class="muted-sm">${esc(T('asked'))}: ${it.qty} ${esc(unit(it.unit))}</div>${stepper('st-r' + i, it.qty, it.qty)}</div></div>`).join('')}
        ${footer('st-go', T('receive'), 'btn-success')}`);
      wireClose();
      wireSteppers(modal(), 0);
      document.getElementById('st-go').onclick = async () => {
        const received = o.items.map((it, i) => Math.min(it.qty, num(document.getElementById('st-r' + i).value)));
        if (!received.some((x) => x > 0)) { APP.showToast(I18N.formatError('STORE_RECEIVED_NOTHING'), 5000); return; }
        const r = await run('storeReceive', { orderId: id, received }, T('done'));
        APP.closeModal();
        if (r) after();
      };
    });
  }

  function renderOrders() {
    const body = document.getElementById('st-body');
    const open = st.data.orders.filter(isOpen);
    const closed = st.data.orders.filter((o) => !isOpen(o));
    // What waits for this person comes first.
    const mine = (o) => (o.forMe ? 0 : 1);
    open.sort((a, b) => mine(a) - mine(b));
    const list = st.ordTab === 'closed' ? closed : open;
    body.innerHTML = `
      <div class="st-chips"><button type="button" class="pill-option ${st.ordTab === 'open' ? 'selected' : ''}" data-ot="open">${esc(T('openOrders'))} (${open.length})</button><button type="button" class="pill-option ${st.ordTab === 'closed' ? 'selected' : ''}" data-ot="closed">${esc(T('closedOrders'))} (${closed.length})</button></div>
      ${list.length ? list.map((o) => orderCard(o, false)).join('') : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(T('noOrders'))}</div>`}`;
    body.querySelectorAll('[data-ot]').forEach((b) => { b.onclick = () => { st.ordTab = b.dataset.ot; renderOrders(); }; });
    wireOrders(body, st.data.orders, load);
  }

  // ---------------------------------------------------------------- spare parts inside a maintenance request
  function renderParts(slot, detail, reload) {
    const parts = detail && detail.parts;
    if (!slot || !parts || (!parts.canRequest && !parts.orders.length)) return;
    slot.innerHTML = `<div class="card"><h3 class="card-title">🔩 ${esc(T('partsTitle'))}</h3>
      ${parts.orders.length ? parts.orders.map((o) => orderCard(o, true)).join('') : `<div class="muted-sm" style="margin-bottom:8px;">${esc(T('partsNone'))}</div>`}
      ${parts.canRequest ? `<button id="st-parts" class="btn btn-navy btn-block" type="button">${esc(T('partsBtn'))}</button>` : ''}</div>`;
    wireOrders(slot, parts.orders, () => { reload(); APP.refreshRequests(); });
    const b = document.getElementById('st-parts');
    if (b) b.onclick = () => openPartsPicker(detail.request.requestId, reload);
  }

  async function openPartsPicker(requestId, reload) {
    const picked = {};
    let search = '';
    let cat = 'Spare Parts';
    let note = '';
    let ref = newRef();
    const wait = `<h3 class="card-title">${esc(T('partsPick'))}</h3><div class="muted-sm">${esc(I18N.t('loading'))}</div>`;
    if (!st.data) st.data = API.cacheGet('store_' + uid());
    if (!st.data) APP.openModal(wait);
    const drawList = () => {
      const el = document.getElementById('pp-list');
      if (!el) return;
      const lines = [];
      filterProducts(st.data.products.filter((p) => p.isActive), search, cat).forEach((p) => {
        const ids = Object.keys(p.stock).filter((s) => p.stock[s].available > 0);
        if (!ids.length) lines.push({ p, s: '', max: 0 });
        ids.forEach((s) => lines.push({ p, s, max: p.stock[s].available }));
      });
      lines.sort((a, b) => (a.max ? 0 : 1) - (b.max ? 0 : 1));
      el.innerHTML = lines.length ? lines.map((l, i) => `<div class="st-line">${img(l.p.photoUrl, 'st-thumb')}<div class="st-line-main"><strong>${esc(nm(l.p))}</strong>
        <div class="muted-sm">${l.max ? `${esc(storeName2(l.s))} · ${esc(T('available'))} ${l.max} ${esc(unit(l.p.unit))}` : esc(T('out'))}</div>${l.max ? stepper('pp-' + i, picked[l.p.productId + '|' + l.s] || 0, l.max) : ''}</div></div>`).join('') : `<div class="muted-sm">${esc(T('noProducts'))}</div>`;
      wireSteppers(el, 0, (inp) => { const l = lines[Number(inp.id.slice(3))]; picked[l.p.productId + '|' + l.s] = num(inp.value); ref = newRef(); count(); });
    };
    const chosen = () => Object.keys(picked).filter((k) => picked[k] > 0).map((k) => ({ productId: k.split('|')[0], storeId: k.split('|')[1], qty: picked[k] }));
    const count = () => { const b = document.getElementById('pp-ok'); if (b) b.textContent = `${T('send')}${chosen().length ? ` (${chosen().length})` : ''}`; };
    const draw = () => {
      const cats = st.data.categories.filter((c) => st.data.products.some((p) => p.isActive && p.category === c));
      if (cat && !cats.includes(cat)) cat = '';
      APP.openModal(`<h3 class="card-title">${esc(T('partsPick'))}</h3><div class="muted-sm" style="margin-bottom:8px;">${esc(T('partsHint'))}</div>
        <div class="st-two"><input id="pp-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(search)}" />
        <select id="pp-cat" class="form-control"><option value="">${esc(T('all'))}</option>${cats.map((c) => `<option value="${esc(c)}" ${c === cat ? 'selected' : ''}>${esc(TM('cats', c))}</option>`).join('')}</select></div>
        <div id="pp-list" class="st-scroll"></div>
        <div class="form-group" style="margin-top:10px;"><label class="form-label" for="pp-note">${esc(T('note'))}</label><input id="pp-note" class="form-control" maxlength="500" value="${esc(note)}" /></div>
        ${footer('pp-ok', T('send'))}`);
      wireClose();
      document.getElementById('pp-search').oninput = (e) => { search = e.target.value; drawList(); };
      document.getElementById('pp-cat').onchange = (e) => { cat = e.target.value; drawList(); };
      document.getElementById('pp-note').oninput = (e) => { note = e.target.value; };
      document.getElementById('pp-ok').onclick = async () => {
        const items = chosen();
        if (!items.length) { APP.showToast(T('partsEmpty')); return; }
        const res = await run('storeCreateOrder', { requestId, items, note, clientRef: ref });
        if (!res) { refreshPicker(); return; }
        APP.showToast(`${T(res.status === 'Approved' ? 'sentReady' : 'sent')} ${res.orderId}`, 4000);
        APP.closeModal();
        reload();
      };
      drawList(); count();
    };
    const refreshPicker = async () => {
      try { await fetchStore(); } catch (e) { APP.showToast(I18N.formatError(e.message)); if (!st.data) { APP.closeModal(); return; } }
      Object.keys(picked).forEach((k) => { const p = byId(k.split('|')[0]); picked[k] = Math.min(picked[k], p ? avail(p, k.split('|')[1]) : 0); });
      if (document.getElementById('pp-list')) { drawList(); count(); } else if (!modal().classList.contains('hidden')) draw();
    };
    if (st.data) draw();
    refreshPicker();
  }

  // ---------------------------------------------------------------- report
  async function loadReport() {
    const want = { type: st.repMonth ? 'month' : 'year', year: st.repYear, month: st.repMonth || 1 };
    st.rep = st.rep || null;
    renderReport(true);
    try {
      const rep = await API.call('storeReport', want);
      if (want.year !== st.repYear || (st.repMonth || 1) !== want.month) return;
      st.rep = rep;
    } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    renderReport();
  }

  function periodLabel(rep, lang) { return rep.period.type === 'year' ? String(rep.period.year) : `${MONTHS[lang][rep.period.month - 1]} ${rep.period.year}`; }

  /** One line per product and branch, from the withdrawals of the period. */
  function groupOut(rep) {
    const m = {};
    rep.out.forEach((x) => {
      if (!m[x.branchId]) m[x.branchId] = { branchId: x.branchId, branchNameAr: x.branchNameAr, branchNameEn: x.branchNameEn, qty: 0, items: {} };
      const b = m[x.branchId];
      b.qty += x.qty;
      if (!b.items[x.productId]) b.items[x.productId] = { nameAr: x.nameAr, nameEn: x.nameEn, unit: x.unit, photoUrl: x.photoUrl, qty: 0 };
      b.items[x.productId].qty += x.qty;
    });
    return Object.keys(m).map((k) => m[k]).sort((a, b) => b.qty - a.qty);
  }

  /** The changed details of an EDIT line: label, old value, new value. Photos come as links. */
  function editLines(x) {
    const show = (f, v) => {
      if (f === 'isActive') return T(v ? 'visible' : 'hidden');
      if (v === '' || v === undefined || v === null) return T('empty');
      return f === 'category' ? TM('cats', v) : f === 'unit' ? unit(v) : f === 'condition' ? TM('conds', v) : String(v);
    };
    const label = { nameAr: 'nameAr', nameEn: 'nameEn', category: 'category', brand: 'brand', unit: 'unit', condition: 'condition', photoUrl: 'photo', isActive: 'visible' };
    return (x.edits || []).map((e) => ({ field: e[0], label: e[0] === 'isActive' ? '' : T(label[e[0]] || e[0]), was: e[0] === 'photoUrl' ? e[1] : show(e[0], e[1]), now: e[0] === 'photoUrl' ? e[2] : show(e[0], e[2]) }));
  }
  const editHtml = (x) => editLines(x).map((e) => (e.field === 'photoUrl'
    ? `<div>${esc(T('photoDiff'))}:</div><div class="st-diff"><span>${img(e.was, 'st-thumb')}<span class="muted-sm">${esc(T('photoWas'))}</span></span><span>${img(e.now, 'st-thumb')}<span class="muted-sm">${esc(T('photoNow'))}</span></span></div>`
    : `<div>${e.label ? esc(e.label) + ': ' : ''}<bdi><s class="muted-sm">${esc(e.was)}</s></bdi> ${I18N.lang === 'ar' ? '←' : '→'} <bdi><strong>${esc(e.now)}</strong></bdi></div>`)).join('');
  const editText = (x) => editLines(x).map((e) => (e.field === 'photoUrl' ? T('photoDiff') : `${e.label ? e.label + ': ' : ''}${e.was} ${I18N.lang === 'ar' ? '←' : '→'} ${e.now}`)).join('\n');

  function renderReport(loading) {
    if (APP.state.route !== 'store' || st.tab !== 'report') return;
    const body = document.getElementById('st-body');
    if (!body) return;
    const rep = st.rep;
    const L = I18N.lang;
    const years = [];
    for (let y = kw.getUTCFullYear(); y >= 2026; y--) years.push(y);
    let html = `<div class="card"><div class="st-two">
        <select id="sr-month" class="form-control" aria-label="${esc(T('month'))}"><option value="0" ${st.repMonth ? '' : 'selected'}>${esc(T('wholeYear'))}</option>${MONTHS[L].map((m, i) => `<option value="${i + 1}" ${st.repMonth === i + 1 ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
        <select id="sr-year" class="form-control" aria-label="${esc(T('year'))}">${years.map((y) => `<option value="${y}" ${st.repYear === y ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
        <button id="sr-excel" class="btn btn-success btn-sm" style="margin-top:10px;" type="button" ${rep && !loading ? '' : 'disabled'}>${esc(T('excel'))}</button></div>`;
    if (!rep) html += `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('loading'))}</div>`;
    else {
      const groups = groupOut(rep);
      const units = rep.out.reduce((a, x) => a + x.qty, 0);
      const zero = rep.stock.filter((p) => !p.total).length;
      const maxM = Math.max(1, ...rep.months.map((m) => m.qty));
      const stock = rep.stock.slice().sort((a, b) => (a.total ? 0 : 1) - (b.total ? 0 : 1) || a.category.localeCompare(b.category));
      const shown = st.repAll ? stock : stock.slice(0, 20);
      html += `<div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-val">${rep.stock.length}</div><div class="kpi-lbl">${esc(T('kProducts'))}</div></div>
          <div class="kpi-box"><div class="kpi-val" style="color:var(--danger);">${zero}</div><div class="kpi-lbl">${esc(T('kOutOfStock'))}</div></div>
          <div class="kpi-box"><div class="kpi-val">${units}</div><div class="kpi-lbl">${esc(T('kUnits'))}</div></div></div>
        <div class="card"><h3 class="card-title">${esc(T('withdrawn'))} — ${esc(periodLabel(rep, L))}</h3>
          ${groups.length ? groups.map((g) => `<div class="rep-section"><h4>${esc(nmB(g, 'branchName'))} (${g.qty})</h4>${Object.keys(g.items).map((k) => { const it = g.items[k]; return `<div class="st-line">${img(it.photoUrl, 'st-thumb')}<div class="st-line-main">${esc(nm(it))}</div><strong style="white-space:nowrap;">${it.qty} ${esc(unit(it.unit))}</strong></div>`; }).join('')}</div>`).join('') : `<div class="muted-sm">${esc(T('nothingOut'))}</div>`}
          ${rep.out.length ? `<div class="table-wrap"><table class="rep-table"><thead><tr>${[T('date'), T('order'), T('branch'), T('product'), T('qty'), T('receivedBy'), T('maintenance')].map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
            ${rep.out.map((x) => `<tr><td class="st-nw">${esc(APP.formatDateShort(x.at))}</td><td class="st-nw">${esc(x.orderId)}</td><td class="st-nw">${esc(nmB(x, 'branchName'))}</td><td class="st-wide">${esc(nm(x))}</td><td class="st-nw">${x.qty} ${esc(unit(x.unit))}</td><td>${esc(nmB(x, 'byName'))}</td><td class="st-nw">${esc(x.requestId || '—')}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>
        <div class="card"><h3 class="card-title">${esc(T('perMonth'))} — ${rep.period.year}</h3>${rep.months.map((m) => `<div class="bar-row"><div class="bar-label">${esc(MONTHS[L][m.month - 1])}</div><div class="bar-track"><div class="bar-fill" style="width:${m.qty ? Math.max(4, Math.round((m.qty / maxM) * 100)) : 0}%;background:var(--primary);"></div></div><div class="bar-num">${m.qty}</div></div>`).join('')}</div>
        <div class="card"><h3 class="card-title">${esc(T('now'))} (${rep.stock.length})</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('photo'))}</th><th>${esc(T('product'))}</th>${rep.stores.map((s) => `<th>${esc(nm(s))}</th>`).join('')}<th>${esc(T('total'))}</th><th>${esc(T('held'))}</th></tr></thead><tbody>
            ${shown.map((p) => `<tr><td>${img(p.photoUrl, 'st-thumb')}</td><td class="st-wide">${esc(nm(p))}<div class="muted-sm">${esc(TM('cats', p.category))} · ${esc(unit(p.unit))} · ${esc(TM('conds', p.condition))}</div></td>${rep.stores.map((s) => `<td>${p.stock[s.storeId] === undefined ? '—' : p.stock[s.storeId]}</td>`).join('')}<td><strong${p.total ? '' : ' style="color:var(--danger);"'}>${p.total}</strong></td><td>${p.reserved || '—'}</td></tr>`).join('')}</tbody></table></div>
          ${shown.length < stock.length ? `<button id="sr-all" class="btn btn-outline btn-block" style="margin-top:10px;" type="button">${esc(T('showAll'))} (${stock.length})</button>` : ''}</div>
        <div class="card"><h3 class="card-title">${esc(T('changes'))} — ${esc(periodLabel(rep, L))}</h3>
          ${rep.changes.length ? `<div class="table-wrap"><table class="rep-table"><thead><tr>${[T('date'), T('type'), T('product'), T('store'), T('change'), T('person'), T('details')].map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
            ${rep.changes.map((x) => `<tr><td class="st-nw">${esc(APP.formatDateShort(x.at))}</td><td>${esc(moveType(x.type))}</td><td class="st-wide">${esc(nm(x))}</td><td class="st-nw">${esc(x.storeId ? storeName2(x.storeId) : '—')}</td><td dir="ltr">${x.type === 'EDIT' ? '—' : (x.qty > 0 ? '+' : '') + x.qty}</td><td>${esc(nmB(x, 'byName'))}</td><td class="st-wide">${x.type === 'EDIT' ? editHtml(x) : esc(x.note)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="muted-sm">${esc(T('nothingChanged'))}</div>`}</div>`;
    }
    body.innerHTML = html;
    document.getElementById('sr-month').onchange = (e) => { st.repMonth = Number(e.target.value); loadReport(); };
    document.getElementById('sr-year').onchange = (e) => { st.repYear = Number(e.target.value); loadReport(); };
    document.getElementById('sr-excel').onclick = exportExcel;
    const all = document.getElementById('sr-all');
    if (all) all.onclick = () => { st.repAll = true; renderReport(); };
  }

  function buildWorkbook(ExcelJS, rep) {
    const L = I18N.lang;
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Flare Fitness';
    const thin = { style: 'thin', color: { argb: 'FFA6B4C8' } };
    const sheet = (name, title, heads, rows, widths, totalCol) => {
      const ws = wb.addWorksheet(name.replace(/[[\]:*?/\\]/g, ' ').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 2 }] });
      ws.addRow([title]);
      ws.mergeCells(1, 1, 1, heads.length);
      ws.getRow(1).height = 26;
      ws.getCell(1, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getCell(1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2B46' } };
      ws.addRow(heads).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = { top: thin, left: thin, bottom: thin, right: thin }; });
      rows.forEach((r) => ws.addRow(r).eachCell({ includeEmpty: true }, (c) => { c.font = { name: 'Arial', size: 10 }; c.alignment = { wrapText: true, vertical: 'top' }; c.border = { top: thin, left: thin, bottom: thin, right: thin }; }));
      if (totalCol && rows.length) {
        const col = ws.getColumn(totalCol).letter;
        const tr = ws.addRow([T('total')]);
        tr.getCell(totalCol).value = { formula: `SUM(${col}3:${col}${rows.length + 2})`, result: rows.reduce((a, r) => a + (Number(r[totalCol - 1]) || 0), 0) };
        tr.eachCell((c) => { c.font = { name: 'Arial', bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } }; });
      }
      widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
      if (rows.length) ws.autoFilter = { from: { row: 2, column: 1 }, to: { row: rows.length + 2, column: heads.length } };
    };
    const day = (v) => { const d = new Date(new Date(v).getTime() + 3 * 3600000); return d.toISOString().substring(0, 10); };
    const P = periodLabel(rep, L);
    sheet(T('now'), `Flare Fitness — ${T('now')} — ${day(rep.generatedAt)}`, [T('product'), T('category'), T('unit'), T('condition')].concat(rep.stores.map(nm), [T('total'), T('held')]),
      rep.stock.map((p) => [nm(p), TM('cats', p.category), unit(p.unit), TM('conds', p.condition)].concat(rep.stores.map((s) => (p.stock[s.storeId] === undefined ? '' : p.stock[s.storeId])), [p.total, p.reserved])), [46, 16, 10, 12, 20, 20, 12, 16]);
    sheet(T('withdrawn'), `Flare Fitness — ${T('withdrawn')} — ${P}`, [T('date'), T('order'), T('branch'), T('product'), T('unit'), T('qty'), T('store'), T('receivedBy'), T('maintenance')],
      rep.out.map((x) => [day(x.at), x.orderId, nmB(x, 'branchName'), nm(x), unit(x.unit), x.qty, storeName2(x.storeId), nmB(x, 'byName'), x.requestId || '']), [13, 16, 20, 46, 10, 10, 22, 20, 18], 6);
    const groups = groupOut(rep);
    const rows = [];
    groups.forEach((g) => Object.keys(g.items).forEach((k) => rows.push([nmB(g, 'branchName'), nm(g.items[k]), unit(g.items[k].unit), g.items[k].qty])));
    sheet(T('byBranch'), `Flare Fitness — ${T('byBranch')} — ${P}`, [T('branch'), T('product'), T('unit'), T('qty')], rows, [24, 50, 10, 12], 4);
    const brs = rep.branches.filter((b) => rep.months.some((m) => m.byBranch[b.branchId]));
    sheet(T('perMonth'), `Flare Fitness — ${T('perMonth')} — ${rep.period.year}`, [T('month')].concat(brs.map(nm), [T('total')]), rep.months.map((m) => [MONTHS[L][m.month - 1]].concat(brs.map((b) => m.byBranch[b.branchId] || 0), [m.qty])), [14].concat(brs.map(() => 18), [12]), brs.length + 2);
    sheet(T('changes'), `Flare Fitness — ${T('changes')} — ${P}`, [T('date'), T('type'), T('product'), T('store'), T('change'), T('person'), T('details')],
      rep.changes.map((x) => [day(x.at), moveType(x.type), nm(x), x.storeId ? storeName2(x.storeId) : '', x.type === 'EDIT' ? '' : x.qty, nmB(x, 'byName'), x.type === 'EDIT' ? editText(x) : x.note]), [13, 12, 46, 22, 10, 20, 46]);
    return wb;
  }

  async function exportExcel() {
    const rep = st.rep;
    if (!rep) return;
    try {
      const wb = buildWorkbook(await EXT.loadExcelJs(), rep);
      const buf = await wb.xlsx.writeBuffer();
      const p = rep.period;
      EXT.downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Flare_Store_${p.year}${p.type === 'month' ? '-' + String(p.month).padStart(2, '0') : ''}.xlsx`);
    } catch (e) { APP.showToast(T('excelFail'), 5000); }
  }

  window.FLARE_STORE = { load, render, renderParts, reset() { st = fresh(); }, _test: { buildWorkbook, state: () => st } };
})();
