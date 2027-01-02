/**
 * Flare Maintenance App — Dashboard, Reports (monthly / yearly) and Admin screens.
 * Loaded after app.js and uses the helpers it exposes on window.FLARE_APP.
 *
 * Report wording is deliberately formal in both languages (it is printed, exported and emailed),
 * independent of the playful Egyptian Arabic used in the rest of the Arabic interface.
 */
(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const APP = window.FLARE_APP;
  const esc = APP.esc;

  const kwNow = new Date(Date.now() + 3 * 3600000);
  const ext = {
    dashboard: null,
    report: null,
    repType: 'month',
    repYear: kwNow.getUTCFullYear(),
    repMonth: kwNow.getUTCMonth() + 1,
    repFrom: kwNow.toISOString().substring(0, 8) + '01',
    repTo: kwNow.toISOString().substring(0, 10),
    repBranch: '',
    repLang: I18N.lang,
    repPay: 'all',
    admin: null,
    adminTab: 'users',
    // A figure on the dashboard that was tapped (v58): its requests show as one list.
    dashList: '',
    dashY: 0,
    // v59: finance's dashboard counts every request, so it reads the whole list (read only; their own list stays as it is).
    dashReqs: null,
    loading: false
  };

  const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  };

  // Formal report vocabulary (kept in sync with REPORT_TEXT in backend/Reports.gs)
  const REP = {
    en: {
      monthly: 'Monthly Maintenance Report', yearly: 'Annual Maintenance Report',
      summary: 'Summary', opened: 'Requests opened', closed: 'Requests closed', openNow: 'Still open', overdue: 'Overdue (SLA)', cancelled: 'Cancelled / rejected',
      approvedCost: 'Approved cost (KWD)', paidCost: 'Paid (KWD)', avgClose: 'Avg. time to close (hrs)',
      quotes: 'Quotations', accepted: 'Accepted', rejected: 'Rejected', pending: 'Pending',
      byBranch: 'By Branch', branch: 'Branch', fixed: 'Completed Repairs', request: 'Request', item: 'Item', tech: 'Technician', cost: 'Cost (KWD)', date: 'Closed on',
      vendor: 'Vendor', vendorPhone: 'Vendor phone', total: 'Total', amount: 'Amount (KWD)', status: 'Status', reason: 'Rejection reason',
      byCategory: 'By Category', category: 'Category', count: 'Requests', byTech: 'By Technician', assigned: 'Assigned', recurring: 'Recurring Faults', times: 'Times',
      monthByMonth: 'Month by Month', month: 'Month', topCost: 'Highest Cost Items', topCount: 'Most Frequent Items', branchCompare: 'Branch Comparison',
      none: 'No data for this period.', generated: 'Generated', chartRequests: 'Requests opened per month', chartCost: 'Approved cost per month (KWD)',
      custom: 'Maintenance Report', allBranches: 'All branches', invoices: 'Invoices', approvedBy: 'Approved by', approvedOn: 'Approved on',
      priceDiffs: 'Price differences', pdQuoted: 'Approved price (KWD)', pdActual: 'Actual cost (KWD)', pdDiff: 'Difference (KWD)', pdStatus: 'Difference status', pdBy: 'Difference approved by', pdReason: 'Reason', pdSt: { Pending: 'Waiting for approval', Approved: 'Approved', Rejected: 'Rejected', '': 'No increase' }, pdBelow: 'Below the approved price', finNote: 'Note for finance', reasonWord: 'Reason: ',
      finSheet: 'Finance report', finSummary: 'Summary', finScope: 'paid: the chosen period; not paid: every request to date',
      finPaid: 'Paid', finReady: 'Ready to pay', finRun: 'Approved, work not finished', finUnpaid: 'Total approved, not paid', ofReady: 'of which: ready to pay', ofRun: 'of which: approved, work not finished', ofWait: 'of which: on hold until the increase is approved', finIncOut: 'Increase waiting for approval (not in the total)', finWait: 'Price difference waiting for approval', finWaitSum: 'Price difference waiting for approval (increase)',
      finState: 'Status', finCount: 'Requests', finAmount: 'Amount (KWD)', finWork: 'Work', finFirst: 'First approved amount (KWD)', finInc: 'Increase (KWD)', finTotal: 'Total (KWD)',
      finOpenInv: 'Open invoice', finNoInv: 'None', finWaitWord: '(waiting for approval)', finRejWord: '(rejected)',
      finNoteRunning: 'Work not finished yet', finNoteWait: (x) => 'Increase of ' + x + ' KWD waiting for the owner; not paid before approval', finNoteRej: (x) => 'Increase of ' + x + ' KWD was rejected',
      finNoteBefore: (b, r) => b + ' KWD was paid before; ' + r + ' KWD is left to pay', finNoteOver: (x) => 'Paid ' + x + ' KWD more than the actual cost',
      paidSheet: 'Paid requests', pendingSheet: 'Awaiting payment', waitDays: 'Days waiting', asOf: 'as of', kwdWord: 'KWD',
      paidAmount: 'Paid (KWD)', paidOn: 'Paid on', invoice: 'Invoice', open: 'Open', branchDetails: 'Branch Details — every request',
      requestedBy: 'Requested by', openedOn: 'Opened on', steps: 'Steps', when: 'Date', action: 'Step', by: 'By', note: 'Note',
      before: 'Before', after: 'After', invoicePhoto: 'Invoice', noPhotos: 'No photos', decision: 'Owner decision', notPaid: 'Not paid yet',
      noCost: 'No cost', requests: 'Requests', stepsCol: 'Steps', photos: 'Photos', details: 'Request Details',
      search: 'Search by request no., item, technician or vendor', fAll: 'All', fOpen: 'Open', fClosed: 'Closed', fStopped: 'Rejected and cancelled', expandAll: 'Open all', collapseAll: 'Close all',
      moreTables: 'More tables', noMatch: 'No requests match your search.', tapHint: 'Tap a branch to see its requests, and tap a request to see its steps and photos.',
      statuses: { 'New': 'New', 'Under Review': 'Under review', 'Assigned': 'Assigned to technician', 'Inspection': 'Inspection', 'Quotation Submitted': 'Quotation submitted',
        'GS Review': 'Quotations reviewed', 'Owner Approval': 'Sent for owner approval', 'In Progress': 'Work in progress', 'Completed': 'Work completed', 'Confirmed': 'Confirmed by branch',
        'Closed': 'Closed', 'Rejected': 'Rejected', 'Cancelled': 'Cancelled', 'On Hold': 'On hold' },
      actions: { PRICE_DIFF_REPORTED: 'Price difference sent for approval', ACTUAL_COST_RECORDED: 'Actual cost recorded', PRICE_DIFF_DECISION: 'Price difference decision', CREATED: 'Request created', ASSIGNED: 'Technician assigned', QUOTATION_ADDED: 'Quotation added', QUOTATION_EDITED: 'Quotation edited', REQUEST_EDITED: 'Request edited by sender', PAYMENT_LOGGED: 'Payment recorded', INVOICE_ADDED: 'Invoice photo added', ROLLBACK: 'Step reversed', MORE_QUOTES_REQUESTED: 'More quotes requested', QUOTE_RESUBMITTED: 'Same quote sent back for approval', PARTS_REQUESTED: 'Spare parts requested', PARTS_APPROVED: 'Spare parts prepared', PARTS_REJECTED: 'Spare parts declined', PARTS_RECEIVED: 'Spare parts received', PARTS_CANCELLED: 'Spare parts order cancelled', WALLET_PAID: 'Paid from the wallet' },
      decisions: { 'Approved': 'Approved', 'Rejected': 'Rejected', 'Revision Requested': 'Revision requested' },
      pay: { 'Not Required': 'No payment needed', 'Pending': 'Awaiting payment', 'Paid': 'Paid' }
    },
    ar: {
      monthly: 'تقرير الصيانة الشهري', yearly: 'تقرير الصيانة السنوي',
      summary: 'الملخص', opened: 'الطلبات المفتوحة خلال الفترة', closed: 'الطلبات المقفلة', openNow: 'ما زالت مفتوحة', overdue: 'متأخرة عن المدة المحددة', cancelled: 'ملغاة / مرفوضة',
      approvedCost: 'التكلفة المعتمدة (د.ك)', paidCost: 'المدفوع (د.ك)', avgClose: 'متوسط وقت الإقفال (ساعة)',
      quotes: 'عروض الأسعار', accepted: 'مقبولة', rejected: 'مرفوضة', pending: 'قيد المراجعة',
      byBranch: 'حسب الفرع', branch: 'الفرع', fixed: 'الأعمال المنجزة', request: 'الطلب', item: 'البند', tech: 'الفني', cost: 'التكلفة (د.ك)', date: 'تاريخ الإقفال',
      vendor: 'المورد', vendorPhone: 'رقم هاتف المورد', total: 'الإجمالي', amount: 'المبلغ (د.ك)', status: 'الحالة', reason: 'سبب الرفض',
      byCategory: 'حسب التصنيف', category: 'التصنيف', count: 'عدد الطلبات', byTech: 'حسب الفني', assigned: 'المعيّنة', recurring: 'الأعطال المتكررة', times: 'عدد المرات',
      monthByMonth: 'مقارنة الشهور', month: 'الشهر', topCost: 'الأعلى تكلفة', topCount: 'الأكثر تكراراً', branchCompare: 'مقارنة الفروع',
      none: 'لا توجد بيانات لهذه الفترة.', generated: 'تاريخ الإصدار', chartRequests: 'الطلبات المفتوحة لكل شهر', chartCost: 'التكلفة المعتمدة لكل شهر (د.ك)',
      custom: 'تقرير الصيانة', allBranches: 'كل الفروع', invoices: 'الفواتير', approvedBy: 'وافق عليها', approvedOn: 'تاريخ الموافقة',
      priceDiffs: 'فروق الأسعار', pdQuoted: 'السعر المعتمد (د.ك)', pdActual: 'التكلفة الفعلية (د.ك)', pdDiff: 'الفرق (د.ك)', pdStatus: 'حالة الفرق', pdBy: 'وافق على الفرق', pdReason: 'السبب', pdSt: { Pending: 'بانتظار الموافقة', Approved: 'تمت الموافقة', Rejected: 'مرفوض', '': 'لا توجد زيادة' }, pdBelow: 'أقل من المعتمد', finNote: 'ملاحظة للمالية', reasonWord: 'السبب: ',
      finSheet: 'تقرير المالية', finSummary: 'الملخص', finScope: 'المدفوع: حسب الفترة المختارة، وغير المدفوع: كل الطلبات حتى اليوم',
      finPaid: 'مدفوع', finReady: 'جاهز للدفع', finRun: 'معتمد، والعمل لم ينتهِ', finUnpaid: 'إجمالي المعتمد غير المدفوع', ofReady: 'منه: جاهز للدفع', ofRun: 'منه: معتمد، والعمل لم ينتهِ', ofWait: 'منه: موقوف حتى الموافقة على الزيادة', finIncOut: 'زيادة بانتظار الموافقة (خارج الإجمالي)', finWait: 'فرق سعر بانتظار الموافقة', finWaitSum: 'فرق سعر بانتظار الموافقة (الزيادة)',
      finState: 'الحالة', finCount: 'عدد الطلبات', finAmount: 'المبلغ (د.ك)', finWork: 'العمل', finFirst: 'المبلغ المعتمد أولًا (د.ك)', finInc: 'الزيادة (د.ك)', finTotal: 'الإجمالي (د.ك)',
      finOpenInv: 'فتح الفاتورة', finNoInv: 'لا توجد', finWaitWord: '(بانتظار الموافقة)', finRejWord: '(مرفوضة)',
      finNoteRunning: 'العمل لم ينتهِ بعد', finNoteWait: (x) => 'زيادة ' + x + ' د.ك بانتظار موافقة صاحب الشركة، ولا تُدفع قبل الموافقة', finNoteRej: (x) => 'رُفضت زيادة ' + x + ' د.ك',
      finNoteBefore: (b, r) => 'دُفع ' + b + ' د.ك من قبل، والمتبقي للدفع ' + r + ' د.ك', finNoteOver: (x) => 'دُفع أكثر من التكلفة الفعلية بـ ' + x + ' د.ك',
      paidSheet: 'الطلبات المدفوعة', pendingSheet: 'بانتظار الدفع', waitDays: 'أيام الانتظار', asOf: 'حتى', kwdWord: 'د.ك',
      paidAmount: 'المدفوع (د.ك)', paidOn: 'تاريخ الدفع', invoice: 'الفاتورة', open: 'فتح', branchDetails: 'تفاصيل الفروع — كل طلب',
      requestedBy: 'مقدم الطلب', openedOn: 'تاريخ الفتح', steps: 'خطوات الطلب', when: 'التاريخ', action: 'الخطوة', by: 'بواسطة', note: 'ملاحظة',
      before: 'قبل', after: 'بعد', invoicePhoto: 'الفاتورة', noPhotos: 'لا توجد صور', decision: 'قرار صاحب الشركة', notPaid: 'لم يُدفع بعد',
      noCost: 'بدون تكلفة', requests: 'طلبات', stepsCol: 'الخطوات', photos: 'الصور', details: 'تفاصيل الطلبات',
      search: 'ابحث برقم الطلب أو البند أو الفني أو المورد', fAll: 'الكل', fOpen: 'المفتوحة', fClosed: 'المقفلة', fStopped: 'المرفوضة والملغاة', expandAll: 'فتح الكل', collapseAll: 'إغلاق الكل',
      moreTables: 'جداول إضافية', noMatch: 'لا توجد طلبات مطابقة للبحث.', tapHint: 'اضغط على الفرع لعرض طلباته، واضغط على الطلب لعرض خطواته وصوره.',
      statuses: { 'New': 'طلب جديد', 'Under Review': 'قيد المراجعة', 'Assigned': 'تم التعيين لفني', 'Inspection': 'المعاينة', 'Quotation Submitted': 'تم تقديم عرض سعر',
        'GS Review': 'مراجعة العروض', 'Owner Approval': 'أُرسل لموافقة صاحب الشركة', 'In Progress': 'جاري التنفيذ', 'Completed': 'تم التنفيذ', 'Confirmed': 'أكده الفرع',
        'Closed': 'مقفل', 'Rejected': 'مرفوض', 'Cancelled': 'ملغي', 'On Hold': 'متوقف مؤقتاً' },
      actions: { PRICE_DIFF_REPORTED: 'إرسال فرق السعر للموافقة', ACTUAL_COST_RECORDED: 'تسجيل التكلفة الفعلية', PRICE_DIFF_DECISION: 'قرار فرق السعر', CREATED: 'إنشاء الطلب', ASSIGNED: 'تعيين الفني', QUOTATION_ADDED: 'إضافة عرض سعر', QUOTATION_EDITED: 'تعديل عرض سعر', REQUEST_EDITED: 'تعديل الطلب من صاحبه', PAYMENT_LOGGED: 'تسجيل الدفع', INVOICE_ADDED: 'إضافة صورة الفاتورة', ROLLBACK: 'إرجاع خطوة', MORE_QUOTES_REQUESTED: 'طلب عروض أسعار إضافية', QUOTE_RESUBMITTED: 'إرجاع نفس العرض للموافقة', PARTS_REQUESTED: 'طلب قطع غيار', PARTS_APPROVED: 'تجهيز قطع الغيار', PARTS_REJECTED: 'الاعتذار عن قطع الغيار', PARTS_RECEIVED: 'استلام قطع الغيار', PARTS_CANCELLED: 'إلغاء طلب قطع الغيار', WALLET_PAID: 'خصم من المحفظة' },
      decisions: { 'Approved': 'موافقة', 'Rejected': 'رفض', 'Revision Requested': 'طلب تعديل' },
      pay: { 'Not Required': 'لا يحتاج دفع', 'Pending': 'بانتظار الدفع', 'Paid': 'مدفوع' }
    }
  };

  function root() { return document.getElementById('app-root'); }
  function nm(obj, base, lang) {
    const ar = (lang || I18N.lang) === 'ar';
    return ar ? (obj[base + 'Ar'] || obj[base + 'En'] || '') : (obj[base + 'En'] || obj[base + 'Ar'] || '');
  }
  function num3(v) { return Number(v || 0).toFixed(3); }
  function loadingCard(kind) { // v91: grey shapes of the page in place of a "Loading..." card
    return window.FLARE_LOOK.skel(kind || 'list');
  }
  function role() { return APP.state.session ? APP.state.session.role : ''; }
  function finFileOk() { return ['GS Manager', 'Owner', 'Engineer', 'Finance'].indexOf(role()) !== -1; } /* v77: no finance file for technicians */

  // -------------------------------------------------------------------------
  // Dashboard
  // -------------------------------------------------------------------------
  async function loadDashboard() {
    ext.loading = true; renderDashboard();
    // The waiting-for-payment box (v58) is worked out from the full request list.
    const needList = !APP.state.requests.length || APP.state.listIsFiltered || !APP.state.listComplete || !APP.state.listFetchedAt || Date.now() - APP.state.listFetchedAt > 60000;
    const listP = role() === 'Finance'
      ? API.call('listDashRequests', {}).then((r) => { ext.dashReqs = (r && r.requests) || []; }).catch(() => {})
      : (needList ? APP.refreshRequests().catch(() => {}) : Promise.resolve()).then(() => APP.listReady && APP.listReady()).catch(() => {}); // v79: wait for the finished requests too
    try { ext.dashboard = await API.call('getDashboard', {}); }
    catch (e) { APP.showToast(I18N.formatError(e.message)); }
    await listP;
    ext.loading = false; renderDashboard();
  }

  function bar(value, max, color) {
    const pct = max > 0 && value > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
    return `<div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>`;
  }

  // Older server answer: finance's own dashboard only.
  function renderFinanceDashboard(d) {
    root().innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h2 class="page-title">${esc(I18N.t('finDashTitle'))}</h2>
        <button id="dash-refresh" class="btn btn-outline btn-sm" type="button">${esc(I18N.t('refresh'))}</button>
      </div>
      ${finSectionsHtml(d, true)}`;
    document.getElementById('dash-refresh').onclick = loadDashboard;
    root().querySelectorAll('[data-open-req]').forEach((el) => {
      el.onclick = () => APP.navigate('detail', { requestId: el.getAttribute('data-open-req') });
    });
  }

  // Finance's own parts. Since v59 they also sit under the shared dashboard, without the pending count and
  // amount tiles, because the waiting-for-payment box at the top already shows those.
  function finSectionsHtml(d, withPending) {
    const L = I18N.lang;
    const k = d.kpi;
    const monthName = MONTHS[L][d.month - 1] + ' ' + d.year;
    const maxMonth = Math.max(1, ...d.months.map((m) => m.paid));
    const maxBranch = Math.max(1, ...d.branches.map((b) => Math.max(b.pending, b.paidYear)));
    const reqRow = (it, right) => `
      <div class="list-row" data-open-req="${esc(it.requestId)}" style="cursor:pointer;">
        <div style="min-width:0;">
          <strong>${esc(it.requestId)}</strong> · ${esc(nm(it, 'branchName'))}
          <div class="muted-sm">${esc(it.equipment || it.description || '')}</div>
          ${it.vendorName ? `<div class="muted-sm">${esc(it.vendorName)}${it.vendorPhone ? ` · <a href="tel:${esc(it.vendorPhone)}" dir="ltr" onclick="event.stopPropagation()">${esc(it.vendorPhone)}</a>` : ''}</div>` : ''}
        </div>
        <div style="text-align:end;white-space:nowrap;">${right}</div>
      </div>`;
    return `
      ${withPending ? '' : `<h2 class="page-title" style="margin-top:6px;">${esc(I18N.t('finDashTitle'))}</h2>`}
      <div class="kpi-grid">
        ${withPending ? `<div class="kpi-box"><div class="kpi-val" style="color:var(--warning);">${k.pendingCount}</div><div class="kpi-lbl">${esc(I18N.t('finPendingCount'))}</div></div>
        <div class="kpi-box"><div class="kpi-val" style="color:var(--warning);">${num3(k.pendingAmount)}</div><div class="kpi-lbl">${esc(I18N.t('finPendingAmount'))}</div></div>` : ''}
        <div class="kpi-box"><div class="kpi-val" style="color:var(--success);">${num3(k.paidMonthAmount)}</div><div class="kpi-lbl">${esc(I18N.t('finPaidMonth'))} (${k.paidMonthCount})</div></div>
        <div class="kpi-box"><div class="kpi-val">${num3(k.paidYearAmount)}</div><div class="kpi-lbl">${esc(I18N.t('finPaidYear'))} ${d.year} (${k.paidYearCount})</div></div>
        <div class="kpi-box"><div class="kpi-val">${k.noInvoiceYearCount}</div><div class="kpi-lbl">${esc(I18N.t('finNoInvoice'))} ${d.year}</div></div>
      </div>

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('finPendingList'))}</h3>
        ${d.pending.length ? d.pending.map((it) => reqRow(it, `<strong>${num3(it.amount)}</strong><div class="muted-sm" ${it.daysWaiting >= 7 ? 'style="color:var(--danger);"' : ''}>${esc(I18N.t('finWaiting'))} ${it.daysWaiting} ${esc(I18N.t('finDays'))}</div>`)).join('')
          : `<div class="muted-sm">${esc(I18N.t('finNothingPending'))}</div>`}
      </div>

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('finByMonth'))}</h3>
        ${d.months.map((m) => `
          <div class="bar-row">
            <div class="bar-label">${esc(MONTHS[L][m.month - 1])} ${m.year}</div>
            ${bar(m.paid, maxMonth, 'var(--success)')}
            <div class="bar-num">${num3(m.paid)}</div>
          </div>`).join('')}
      </div>

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('finByBranch'))} ${d.year}</h3>
        ${d.branches.length ? d.branches.map((b) => `
          <div class="bar-row">
            <div class="bar-label">${esc(nm(b, 'name'))}</div>
            ${bar(b.paidYear, maxBranch, 'var(--success)')}
            <div class="bar-num">${num3(b.paidYear)}${b.pending ? ` <span style="color:var(--warning);">(${num3(b.pending)})</span>` : ''}</div>
          </div>`).join('') + `<div class="muted-sm">${esc(I18N.t('finByBranchHint'))}</div>`
          : `<div class="muted-sm">${esc(I18N.t('noData'))}</div>`}
      </div>

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('finRecent'))}</h3>
        ${d.recent.length ? d.recent.map((it) => reqRow(it, `<strong>${num3(it.amount)}</strong><div class="muted-sm">${esc(it.paymentDate)}</div><div class="muted-sm">${it.hasInvoice ? (it.invoiceUrl ? `<a href="${esc(it.invoiceUrl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${esc(I18N.t('finInvoice'))}</a>` : esc(I18N.t('finInvoice'))) : esc(I18N.t('finNoInvoiceShort'))}</div>`)).join('')
          : `<div class="muted-sm">${esc(I18N.t('noData'))}</div>`}
      </div>
      <div class="muted-sm">${esc(I18N.t('thisMonth'))}: ${esc(monthName)}</div>
    `;
  }

  // Tapping a figure on the dashboard (v58) opens the requests it counts, by the same rules as the server's count.
  // v59: every role with this dashboard. Technicians count only their own requests (the server counts the same set);
  // finance counts every request from a read-only list.
  const DASH_ACTIVE = ['New', 'Under Review', 'Assigned', 'Inspection', 'Quotation Submitted', 'GS Review', 'Owner Approval', 'In Progress', 'Completed', 'On Hold'];
  function dashCanOpen() { return ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Technician', 'Technician Supervisor'].indexOf(role()) !== -1; }
  function dashAll() { return role() === 'Finance' ? (ext.dashReqs || []) : (APP.state.requests || []); }
  function paidAmt(r) { return (r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && r.financeApprovedAmount !== null && r.financeApprovedAmount !== undefined && !isNaN(Number(r.financeApprovedAmount)) ? Number(r.financeApprovedAmount) : 0; }
  // v67: the cost difference box (GS manager and finance). The difference is the actual cost minus the approved price,
  // the same figure as the price differences table in the report; cancelled and rejected requests are left out.
  function costDiffOf(r) {
    const p = r && r.priceDiff;
    if (!p || p.actualCost === null || p.actualCost === undefined || ['Cancelled', 'Rejected'].includes(r.status)) return 0;
    const v = Number(p.diff) || 0;
    return Math.abs(v) > 0.0005 ? v : 0;
  }
  const DIFF_T = { ar: { title: 'فرق التكلفة', low: 'أقل من المعتمد', high: 'أعلى من المعتمد', approved: 'المعتمد', actual: 'الفعلية' },
    en: { title: 'Cost difference', low: 'Below the approved price', high: 'Above the approved price', approved: 'Approved', actual: 'Actual' } };
  function costDiffBox(S) {
    if (!S) return '';
    const fin = ['GS Manager', 'Finance', 'Owner', 'Engineer'].indexOf(role()) !== -1; // v80: the owner and the engineer too
    const tech = ['Technician', 'Technician Supervisor'].indexOf(role()) !== -1; // v69: their own requests only, and only when they have a difference
    const T = DIFF_T[I18N.lang === 'en' ? 'en' : 'ar'];
    const sum = (l) => l.reduce((t, r) => t + Math.abs(costDiffOf(r)), 0);
    const n = S.diffLow.length + S.diffHigh.length;
    if (!fin && !(tech && n > 0)) return '';
    const tile = (k, label, l, sign) => `<button type="button" class="pay-tile" data-dash="${k}"><span>${esc(label)} · ${l.length}</span><strong>${l.length ? sign : ''}${APP.payMoney(sum(l))}</strong></button>`;
    return `<div class="card pay-box diff-box">
        <div class="pay-head"><span>${esc(T.title)} · ${esc(APP.payCountWord(n))}</span></div>
        <div class="pay-tiles">${tile('diffLow', T.low, S.diffLow, '−')}${tile('diffHigh', T.high, S.diffHigh, '+')}</div>
      </div>`;
  }

  // v80: money boxes for the GS manager, the owner and the engineer, worked out from the same list as the other boxes,
  // so a tap opens exactly the requests counted. The chosen quotes' amounts come from the server (getDashboard.ownerQuotes).
  function moneyRole() { return ['GS Manager', 'Owner', 'Engineer', 'Finance'].indexOf(role()) !== -1; } // v105: finance sees the same money card (Ahmed)
  const MONEY_T = {
    ar: { ownerTitle: 'بانتظار موافقة صاحب الشركة', quotes: 'عروض أسعار', inc: 'زيادة على المعتمد', byBranch: 'المدفوع لكل فرع', byType: 'المدفوع لكل نوع', other: 'أخرى', waits: 'ينتظر', six: 'المدفوع آخر 6 شهور', noInv: 'دفعات بدون فاتورة', waitPay: 'بانتظار الدفع', paid: 'مدفوع', total: 'المجموع', comma: '، ' },
    en: { ownerTitle: 'Awaiting the owner\u2019s approval', quotes: 'Quotations', inc: 'Increase over approved', byBranch: 'Paid per branch', byType: 'Paid per type', other: 'Other', waits: 'waiting', six: 'Paid in the last 6 months', noInv: 'Payments without an invoice', waitPay: 'Waiting for payment', paid: 'Paid', total: 'Total', comma: ', ' }
  };
  function moneyT() { return MONEY_T[I18N.lang === 'en' ? 'en' : 'ar']; }
  function quoteMap(d) { const m = {}; (d.ownerQuotes || []).forEach((q) => { m[q.requestId] = q.amount; }); return m; }
  function quoteAmt(d, r) { const v = quoteMap(d)[r.requestId]; return v === null || v === undefined || isNaN(Number(v)) ? 0 : Number(v); }
  function incAmt(r) { return r && r.priceDiff ? Number(r.priceDiff.diff) || 0 : 0; }
  function signMoney(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + APP.payMoney(Math.abs(v)); }
  function last6(d) {
    const out = [];
    for (let i = 5; i >= 0; i--) {
      let m = d.month.month - i; let y = d.month.year;
      while (m < 1) { m += 12; y--; }
      out.push({ year: y, month: m, ym: y + '-' + String(m).padStart(2, '0') });
    }
    return out;
  }
  function moneySets(d, all, sets) {
    sets.ownerQ = all.filter((r) => r.status === 'Owner Approval');
    sets.ownerInc = all.filter((r) => pdWait(r));
    sets.noinv = byPayDate(all.filter((r) => r.paymentStatus === 'Paid' && !r.invoiceUrl));
    // v95: branches and types cover the same 6 months as the month view (paid), plus everything waiting for payment now
    const six = last6(d).map((m) => m.ym);
    const paidSix = all.filter((r) => r.paymentStatus === 'Paid' && six.indexOf(kwMonthOf(r.paymentDate)) !== -1);
    const ids = [];
    paidSix.concat(sets.pay).forEach((r) => { if (ids.indexOf(r.branchId) === -1) ids.push(r.branchId); });
    sets.moneyBranches = ids.map((id) => ({
      branchId: id,
      branch: (all.find((r) => r.branchId === id) || {}).branch,
      paid: byPayDate(paidSix.filter((r) => r.branchId === id)),
      waiting: sets.pay.filter((r) => r.branchId === id)
    }));
    sets.moneyBranches.forEach((b) => { sets['pb:' + b.branchId] = b.waiting.concat(b.paid); });
    // v94: the same per type; a request with no type counts under Other (CAT-OTHER), as on the requests page
    const tyOf = (r) => r.categoryId || 'CAT-OTHER';
    const tids = [];
    paidSix.concat(sets.pay).forEach((r) => { if (tids.indexOf(tyOf(r)) === -1) tids.push(tyOf(r)); });
    sets.moneyTypes = tids.map((id) => ({
      categoryId: id,
      category: (paidSix.concat(sets.pay).find((r) => tyOf(r) === id && r.category) || {}).category,
      paid: byPayDate(paidSix.filter((r) => tyOf(r) === id)),
      waiting: sets.pay.filter((r) => tyOf(r) === id)
    }));
    sets.moneyTypes.forEach((t) => { sets['pt:' + t.categoryId] = t.waiting.concat(t.paid); });
    sets.moneyMonths = last6(d).map((m) => Object.assign(m, { list: byPayDate(all.filter((r) => r.paymentStatus === 'Paid' && kwMonthOf(r.paymentDate) === m.ym)) }));
    sets.moneyMonths.forEach((m) => { sets['pm:' + m.ym] = m.list; });
  }
  // The owner box sits under the payment boxes; the rest under the cost difference box.
  function moneyOwnerBox(d, S) {
    if (!S || !moneyRole() || !S.owner.length) return '';
    const T = moneyT();
    const hasQ = Array.isArray(d.ownerQuotes);
    const qSum = S.ownerQ.reduce((t, r) => t + quoteAmt(d, r), 0);
    const qTxt = hasQ ? APP.payMoney(qSum) : '—';
    const head = (amt) => `<div class="pay-head" data-dash="${S.ownerInc.length ? 'owner' : 'ownerQ'}" role="button" tabindex="0"><span>${esc(T.ownerTitle)} · ${esc(APP.payCountWord(S.owner.length))}</span>${amt ? `<strong>${amt}</strong>` : ''}</div>`;
    if (!S.ownerInc.length) return `<div class="card pay-box money-owner">${head(qTxt + (hasQ ? ' ' + esc(I18N.t('kwd')) : ''))}</div>`;
    const incSum = S.ownerInc.reduce((t, r) => t + incAmt(r), 0);
    const tile = (k, label, n, amt) => `<button type="button" class="pay-tile" data-dash="${k}"><span>${esc(label)} · ${n}</span><strong>${amt}</strong></button>`;
    return `<div class="card pay-box money-owner">${head('')}
        <div class="pay-tiles">${tile('ownerQ', T.quotes, S.ownerQ.length, qTxt)}${tile('ownerInc', T.inc, S.ownerInc.length, signMoney(incSum))}</div>
      </div>`;
  }
  function moneyRest(d, S) {
    if (!S || !moneyRole()) return '';
    const T = moneyT();
    const sum = (l) => l.reduce((t, r) => t + paidAmt(r), 0);
    const waitSum = (l) => l.reduce((t, r) => t + (Number(r.financeApprovedAmount) || 0), 0);
    const brs = S.moneyBranches.map((b) => ({ b, paid: sum(b.paid), wait: waitSum(b.waiting) })).sort((x, y) => (y.paid - x.paid) || (y.wait - x.wait));
    const maxB = Math.max(1, ...brs.map((x) => x.paid));
    const totalB = brs.reduce((t, x) => t + x.paid, 0);
    const branchCard = `<div class="card money-branches">
        <h3 class="card-title">${esc(T.byBranch)}${esc(T.comma)}${d.month.year}</h3>
        ${brs.length ? brs.map((x) => `
          <div class="bar-row" data-dash="pb:${esc(x.b.branchId)}" role="button" tabindex="0">
            <div class="bar-label">${esc(x.b.branch ? I18N.localizedName(x.b.branch) : x.b.branchId)}</div>
            ${bar(x.paid, maxB, 'var(--success)')}
            <div class="bar-num">${APP.payMoney(x.paid)}${x.wait ? `<div class="money-wait">${esc(T.waits)} ${APP.payMoney(x.wait)}</div>` : ''}</div>
          </div>`).join('') + `<div class="muted-sm">${esc(T.total)}: ${APP.payMoney(totalB)} ${esc(I18N.t('kwd'))}</div>`
          : `<div class="muted-sm">${esc(I18N.t('noData'))}</div>`}
      </div>`;
    const ms = S.moneyMonths.map((m) => ({ m, paid: sum(m.list) }));
    const maxM = Math.max(1, ...ms.map((x) => x.paid));
    const totalM = ms.reduce((t, x) => t + x.paid, 0);
    const monthCard = `<div class="card money-months">
        <h3 class="card-title">${esc(T.six)} · ${APP.payMoney(totalM)} ${esc(I18N.t('kwd'))}</h3>
        ${ms.map((x) => `
          <div class="bar-row"${x.m.list.length ? ` data-dash="pm:${x.m.ym}" role="button" tabindex="0"` : ''}>
            <div class="bar-label">${esc(MONTHS[I18N.lang][x.m.month - 1])} ${x.m.year}</div>
            ${bar(x.paid, maxM, 'var(--success)')}
            <div class="bar-num">${APP.payMoney(x.paid)}</div>
          </div>`).join('')}
      </div>`;
    const ni = S.noinv;
    const noInvBox = ni.length ? `<div class="card pay-box money-noinv"><div class="pay-head" data-dash="noinv" role="button" tabindex="0"><span>${esc(T.noInv)} · ${esc(APP.payCountWord(ni.length))}</span><strong>${APP.payMoney(sum(ni))} ${esc(I18N.t('kwd'))}</strong></div></div>` : '';
    return noInvBox; // v94: branchCard and monthCard are shown by the money card at the top (moneyHero)
  }
  // The lists these boxes open, one line each with its amount, like the paid list.
  function moneyListBody(d, key, list) {
    const T = moneyT();
    const kwd = esc(I18N.t('kwd'));
    const row = (r, amt, meta, color) => `<div class="pay-row" data-req-id="${esc(r.requestId)}" role="button" tabindex="0">
        <div class="pay-row-main"><div class="pay-desc">${esc(r.description || r.requestId)}</div><div class="muted-sm">${esc(r.requestId)} · ${esc(r.branch ? I18N.localizedName(r.branch) : '')}${meta ? ' · ' + esc(meta) : ''}</div></div>
        <strong class="pay-amt"${color ? ` style="color:${color};"` : ''}>${amt}</strong></div>`;
    const card = (title, n, total, rows) => `<div class="card pay-box"><div class="pay-head"><span>${esc(title ? title + ' · ' : '')}${esc(APP.payCountWord(n))}</span><strong>${total}</strong></div><div class="pay-list">${rows}</div></div>`;
    if (key === 'ownerQ') {
      const hasQ = Array.isArray(d.ownerQuotes);
      const l = list.slice().sort((a, b) => quoteAmt(d, b) - quoteAmt(d, a));
      return card('', l.length, hasQ ? APP.payMoney(l.reduce((t, r) => t + quoteAmt(d, r), 0)) + ' ' + kwd : '', l.map((r) => row(r, hasQ ? APP.payMoney(quoteAmt(d, r)) : '', '')).join(''));
    }
    if (key === 'ownerInc') {
      const l = list.slice().sort((a, b) => incAmt(b) - incAmt(a));
      const DT = DIFF_T[I18N.lang === 'en' ? 'en' : 'ar'];
      return card('', l.length, signMoney(l.reduce((t, r) => t + incAmt(r), 0)) + ' ' + kwd, l.map((r) => row(r, signMoney(incAmt(r)), DT.approved + ' ' + APP.payMoney(r.priceDiff.quotedAmount) + ' · ' + DT.actual + ' ' + APP.payMoney(r.priceDiff.actualCost), 'var(--danger)')).join(''));
    }
    if (key.indexOf('pb:') === 0 || key.indexOf('pt:') === 0) {
      const S = dashSets(d);
      const b = key.indexOf('pb:') === 0 ? S.moneyBranches.find((x) => 'pb:' + x.branchId === key) : (S.moneyTypes || []).find((x) => 'pt:' + x.categoryId === key);
      if (!b) return '';
      const w = b.waiting.slice().sort((x, y) => (Number(y.financeApprovedAmount) || 0) - (Number(x.financeApprovedAmount) || 0));
      return (w.length ? card(T.waitPay, w.length, APP.payMoney(w.reduce((t, r) => t + (Number(r.financeApprovedAmount) || 0), 0)) + ' ' + kwd, w.map((r) => row(r, APP.payMoney(Number(r.financeApprovedAmount) || 0), '', 'var(--warning)')).join('')) : '')
        + (b.paid.length ? card(T.paid, b.paid.length, APP.payMoney(b.paid.reduce((t, r) => t + paidAmt(r), 0)) + ' ' + kwd, b.paid.map((r) => row(r, APP.payMoney(paidAmt(r)), String(r.paymentDate || '').substring(0, 10))).join('')) : '');
    }
    return null;
  }
  function byPayDate(l) { return l.slice().sort((a, b) => String(b.paymentDate || '').localeCompare(String(a.paymentDate || ''))); }
  function kwMonthOf(v) {
    const s = String(v || '');
    if (!s) return '';
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return s.substring(0, 7);
    return new Date(dt.getTime() + 3 * 3600000).toISOString().substring(0, 7);
  }
  function pdWait(r) { return !!(r && r.priceDiff && r.priceDiff.status === 'Pending') && !['Cancelled', 'Rejected'].includes(r.status); } // v74: same as the requests page
  function dashSets(d) {
    const all = dashAll();
    const ym = d.month.year + '-' + String(d.month.month).padStart(2, '0');
    const sets = {
      open: all.filter((r) => DASH_ACTIVE.includes(r.status)),
      overdue: all.filter((r) => DASH_ACTIVE.includes(r.status) && r.isOverdue),
      owner: all.filter((r) => r.status === 'Owner Approval' || pdWait(r)),
      confirm: all.filter((r) => r.status === 'Completed' && !pdWait(r)),
      unassigned: all.filter((r) => r.status === 'New' || r.status === 'Under Review'),
      pay: all.filter((r) => r.paymentStatus === 'Pending' && (r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && !['Cancelled', 'Rejected'].includes(r.status)),
      opened: all.filter((r) => kwMonthOf(r.createdAt) === ym),
      closed: all.filter((r) => r.status === 'Closed' && kwMonthOf(r.closedAt) === ym),
      closed7: (() => { const k0 = Math.floor((Date.now() + 3 * 3600000) / 86400000) * 86400000 - 3 * 3600000 - 6 * 86400000; return all.filter((r) => { const t = Date.parse(r.closedAt || ''); return !isNaN(t) && t >= k0; }); })(), // v84: the closed card counts the last 7 days
      paid: byPayDate(all.filter((r) => r.paymentStatus === 'Paid')),
      paidMonth: byPayDate(all.filter((r) => r.paymentStatus === 'Paid' && kwMonthOf(r.paymentDate) === ym)),
      diffLow: all.filter((r) => costDiffOf(r) < 0),
      diffHigh: all.filter((r) => costDiffOf(r) > 0)
    };
    if (moneyRole()) moneySets(d, all, sets); // v80
    (d.openByBranch || []).forEach((b) => {
      sets['br:' + b.branchId] = all.filter((r) => r.branchId === b.branchId && DASH_ACTIVE.includes(r.status));
      sets['bo:' + b.branchId] = all.filter((r) => r.branchId === b.branchId && DASH_ACTIVE.includes(r.status) && r.isOverdue);
    });
    return sets;
  }
  function dashTitle(d, key) {
    const t = { open: 'kpiOpen', overdue: 'kpiOverdue', owner: 'kpiAwaitOwner', confirm: 'kpiAwaitConfirm', unassigned: 'kpiUnassigned', pay: 'payBoxTitle', paid: 'paidBoxTitle' }[key];
    if (t) return I18N.t(t);
    if (key === 'opened' || key === 'closed') return REP[I18N.lang][key];
    if (key === 'closed7') return I18N.lang === 'ar' ? 'مقفلة آخر 7 أيام' : 'Closed, last 7 days'; // v84
    if (key === 'paidMonth') return I18N.t('paidBoxTitle') + ' — ' + MONTHS[I18N.lang][d.month.month - 1] + ' ' + d.month.year;
    if (key === 'ownerQ' || key === 'ownerInc') return moneyT().ownerTitle + ' — ' + (key === 'ownerQ' ? moneyT().quotes : moneyT().inc); // v80
    if (key === 'noinv') return moneyT().noInv;
    if (key.indexOf('pm:') === 0) { const p = key.slice(3).split('-'); return I18N.t('paidBoxTitle') + ' — ' + MONTHS[I18N.lang][Number(p[1]) - 1] + ' ' + p[0]; }
    if (key.indexOf('pb:') === 0) { const r = dashAll().find((x) => x.branchId === key.slice(3)); return moneyT().byBranch + ' — ' + (r && r.branch ? I18N.localizedName(r.branch) : key.slice(3)); }
    if (key.indexOf('pt:') === 0) { const r = dashAll().find((x) => (x.categoryId || 'CAT-OTHER') === key.slice(3) && x.category); return moneyT().byType + ' — ' + (r ? I18N.localizedName(r.category) : moneyT().other); } // v94
    if (key === 'diffLow' || key === 'diffHigh') { const T = DIFF_T[I18N.lang === 'en' ? 'en' : 'ar']; return T.title + ' — ' + (key === 'diffLow' ? T.low : T.high); }
    const b = (d.openByBranch || []).find((x) => key.slice(3) === x.branchId);
    return b ? nm(b, 'name') : '';
  }
  function openDashList(key) {
    ext.dashY = window.pageYOffset || 0;
    ext.dashList = key;
    if (window.history && window.history.pushState) window.history.pushState({ dashList: key }, '', window.location.hash || '#/dashboard');
    renderDashboard();
    window.scrollTo(0, 0);
  }
  function closeDashList() {
    if (!ext.dashList) return;
    ext.dashList = '';
    renderDashboard();
    window.scrollTo(0, ext.dashY || 0);
  }
  // The phone's back button on a list opened from the dashboard returns to the dashboard.
  window.addEventListener('popstate', () => {
    if (APP.state.route === 'dashboard' && ext.dashList && !(window.history.state && window.history.state.dashList)) closeDashList();
  });
  // v94: the body of a dashboard list, for the full page and for the sheet the money card opens
  function dashListBody(d, key) {
    let list = dashSets(d)[key] || [];
    if (key === 'pay') list = list.slice().sort((a, b) => Number(b.financeApprovedAmount || 0) - Number(a.financeApprovedAmount || 0));
    // Paid requests (v59): one line each with branch, payment date and amount, newest payment first.
    const paidList = key === 'paid' || key === 'paidMonth' || key === 'noinv' || key.indexOf('pm:') === 0; // v80: the month and no-invoice lists too
    const diffList = key === 'diffLow' || key === 'diffHigh';
    if (diffList) list = list.slice().sort((a, b) => Math.abs(costDiffOf(b)) - Math.abs(costDiffOf(a)));
    const DT = DIFF_T[I18N.lang === 'en' ? 'en' : 'ar'];
    const moneyBody = list.length ? moneyListBody(d, key, list) : null; // v80
    const body = !list.length ? `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(I18N.t('noRequests'))}</div>`
      : moneyBody !== null ? moneyBody
      : diffList ? `<div class="card pay-box"><div class="pay-head"><span>${esc(APP.payCountWord(list.length))}</span><strong>${key === 'diffLow' ? '−' : '+'}${APP.payMoney(list.reduce((t, r) => t + Math.abs(costDiffOf(r)), 0))} ${esc(I18N.t('kwd'))}</strong></div><div class="pay-list">${list.map((r) => {
          const cn = r.costNote || {};
          const finSee = ['GS Manager', 'Finance'].indexOf(role()) !== -1;
          const note = finSee ? (I18N.lang === 'en' ? cn.finEn : cn.finAr) : (I18N.lang === 'en' ? cn.en : cn.ar);
          return `<div class="pay-row" data-req-id="${esc(r.requestId)}" role="button" tabindex="0">
            <div class="pay-row-main"><div class="pay-desc">${esc(r.description || r.requestId)}</div><div class="muted-sm">${esc(r.requestId)} · ${esc(r.branch ? I18N.localizedName(r.branch) : '')}</div>
            <div class="muted-sm">${esc(DT.approved)} ${APP.payMoney(r.priceDiff.quotedAmount)} · ${esc(DT.actual)} ${APP.payMoney(r.priceDiff.actualCost)}</div>${note ? `<div class="diff-note">${esc(note)}</div>` : ''}</div>
            <strong class="pay-amt" style="color:${costDiffOf(r) < 0 ? 'var(--success)' : 'var(--danger)'};">${costDiffOf(r) < 0 ? '−' : '+'}${APP.payMoney(Math.abs(costDiffOf(r)))}</strong></div>`; }).join('')}</div></div>`
      : paidList ? `<div class="card pay-box"><div class="pay-head"><span>${esc(APP.payCountWord(list.length))}</span><strong>${APP.payMoney(list.reduce((t, r) => t + paidAmt(r), 0))} ${esc(I18N.t('kwd'))}</strong></div><div class="pay-list">${list.map((r) => `<div class="pay-row" data-req-id="${esc(r.requestId)}" role="button" tabindex="0">
            <div class="pay-row-main"><div class="pay-desc">${esc(r.description || r.requestId)}</div><div class="muted-sm">${esc(r.requestId)} · ${esc(r.branch ? I18N.localizedName(r.branch) : '')} · ${esc(String(r.paymentDate || '').substring(0, 10))}</div></div>
            <strong class="pay-amt">${APP.payMoney(paidAmt(r))}</strong></div>`).join('')}</div></div>`
      : list.map(APP.renderRequestCard).join('');
    return { list, body };
  }
  function renderDashList(d) {
    const key = ext.dashList;
    const { list, body } = dashListBody(d, key);
    root().innerHTML = `
      <div style="margin-bottom:12px;"><button id="dash-list-back" class="btn btn-outline btn-sm" type="button">← ${esc(I18N.t('back'))}</button></div>
      <h2 class="page-title">${esc(dashTitle(d, key))} (${list.length})</h2>
      <div id="dash-list">${body}</div>`;
    root().querySelectorAll('#dash-list .pay-row[data-req-id]').forEach((row) => {
      row.onclick = () => APP.navigate('detail', { requestId: row.dataset.reqId });
      row.onkeydown = (e) => { if (e.key === 'Enter') row.onclick(); };
    });
    document.getElementById('dash-list-back').onclick = () => {
      if (window.history.state && window.history.state.dashList) window.history.back();
      else closeDashList();
    };
    APP.bindRequestCards(root());
  }


  // v94: the glass money card at the top of the dashboard (GS manager, owner, engineer), from the same lists as the
  // money boxes it replaces: per branch and per type, paid this year plus waiting for payment; per month, paid in the
  // last 6 months. A tap shows one bar and its numbers; a long press then a slide moves across the bars; a second tap,
  // or a tap outside, goes back to the total. "Open requests" shows the requests behind the number in a sheet.
  const MH_T = {
    ar: { money: 'الأموال', six: 'آخر 6 أشهر', br: 'الفروع', mo: 'الأشهر', ty: 'الأنواع', allB: 'كل الفروع', allM: 'كل الأشهر', allT: 'كل الأنواع', paid: 'المدفوع', wait: 'بانتظار الدفع', req: 'الطلبات', lw: 'بانتظار الدفع', hint: 'اضغط على عمود لترى قيمته', open: 'عرض الطلبات', none: 'لا توجد مبالغ في هذه الفترة', where: 'أين الطلبات', moneySec: 'الأموال', trends: 'الاتجاهات', day: 'ذلك اليوم' },
    en: { money: 'Money', six: 'last 6 months', br: 'Branches', mo: 'Months', ty: 'Types', allB: 'All branches', allM: 'All months', allT: 'All types', paid: 'Paid', wait: 'Waiting', req: 'Requests', lw: 'Waiting for payment', hint: 'Tap a bar to see it', open: 'Open requests', none: 'No amounts in this period', where: 'Where requests are', moneySec: 'Money', trends: 'Trends', day: 'that day' }
  };
  function mhT() { return MH_T[I18N.lang === 'en' ? 'en' : 'ar']; }
  function mhData(d, S) {
    const sum = (l) => l.reduce((t, r) => t + paidAmt(r), 0);
    const waitSum = (l) => l.reduce((t, r) => t + (Number(r.financeApprovedAmount) || 0), 0);
    const order = (x, y) => (y.paid - x.paid) || (y.wait - x.wait); // the order the per-branch card used
    const br = S.moneyBranches.map((b) => ({ key: 'pb:' + b.branchId, name: b.branch ? I18N.localizedName(b.branch) : b.branchId, paid: sum(b.paid), wait: waitSum(b.waiting), n: b.paid.length + b.waiting.length })).sort(order);
    const ty = (S.moneyTypes || []).map((t) => ({ key: 'pt:' + t.categoryId, name: t.category ? I18N.localizedName(t.category) : moneyT().other, paid: sum(t.paid), wait: waitSum(t.waiting), n: t.paid.length + t.waiting.length })).sort(order);
    const mo = S.moneyMonths.map((m) => ({ key: 'pm:' + m.ym, name: I18N.lang === 'en' ? MONTHS.en[m.month - 1].substring(0, 3) : MONTHS.ar[m.month - 1], full: MONTHS[I18N.lang][m.month - 1] + ' ' + m.year, paid: sum(m.list), wait: 0, n: m.list.length }));
    return { br, mo, ty, year: d.month.year };
  }
  function moneyHero(d, S) {
    if (!S || !moneyRole() || !S.moneyBranches) return '';
    const T = mhT();
    const L = window.FLARE_LOOK;
    ext.mhData = mhData(d, S);
    if (['br', 'mo', 'ty'].indexOf(ext.mhMode) === -1) ext.mhMode = 'br';
    return `<section class="mh" id="mh" aria-label="${esc(T.money)}">
        <div class="mh-ttl" id="mh-ttl"></div>
        <div class="mh-seg" role="group" aria-label="${esc(T.money)}">${['br', 'mo', 'ty'].map((k) => `<button type="button" data-mh="${k}" aria-pressed="${ext.mhMode === k}">${esc(T[k])}</button>`).join('')}</div>
        <div class="mh-num">
          <div class="mh-who"><span class="mh-dot"></span><span id="mh-who"></span><button type="button" class="mh-open" id="mh-open" hidden>${esc(T.open)}${L ? L.icon('chev', 15) : ''}</button></div>
          <div class="mh-big"><span id="mh-big" aria-live="polite"></span><small>${esc(I18N.t('kwd'))}</small></div>
          <div class="mh-facts"><div><span>${esc(T.paid)}</span><b id="mh-paid"></b></div><div><span>${esc(T.wait)}</span><b class="mh-or" id="mh-wait"></b></div><div><span>${esc(T.req)}</span><b id="mh-n"></b></div></div>
        </div>
        <div class="mh-band" aria-hidden="true"><span class="mh-logo"></span></div>
        <div class="mh-chart" id="mh-chart"><div class="mh-cols" id="mh-cols"></div></div>
        <div class="mh-foot"><div class="mh-leg" id="mh-leg"><span><i class="p"></i>${esc(T.paid)}</span><span><i class="w"></i>${esc(T.lw)}</span></div><div class="mh-hint" id="mh-hint">${esc(T.hint)}</div></div>
      </section>`;
  }
  function openMhList(d, key) {
    const r = dashListBody(d, key);
    APP.lookSheetHtml(`<div class="ls-head"><div class="look-grab"></div><h3 class="ls-title">${esc(dashTitle(d, key))} (${r.list.length})</h3></div><div class="ls-body">${r.body}</div>`, (sh, close, dragged) => {
      sh.querySelectorAll('[data-req-id]').forEach((row) => {
        row.onclick = (e) => { e.stopPropagation(); if (dragged()) return; close(); APP.navigate('detail', { requestId: row.dataset.reqId }); };
        row.onkeydown = (e) => { if (e.key === 'Enter') row.onclick(e); };
      });
    });
  }
  function bindMoneyHero(d) {
    const box = document.getElementById('mh');
    if (!box) return;
    const T = mhT(), D = ext.mhData, $ = (id) => document.getElementById(id);
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const MAXH = 104;
    let sel = -1, shown = 0, anim = null;
    const items = () => D[ext.mhMode] || [];
    const money = (v) => APP.payMoney(v);
    const lab = (nm) => { const s0 = String(nm || ''); const i = s0.indexOf(' - '); if (i > 0) return esc(s0.slice(0, i)) + '<br>' + esc(s0.slice(i + 3)); const j = s0.indexOf(' '); return j > 0 && s0.length > 9 ? esc(s0.slice(0, j)) + '<br>' + esc(s0.slice(j + 1)) : esc(s0); };
    function countTo(v) {
      const from = shown; shown = v;
      if (anim) cancelAnimationFrame(anim);
      if (reduce || !box.isConnected) { $('mh-big').textContent = money(v); return; }
      const t0 = performance.now(), dur = 380;
      const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); if (!box.isConnected) return; $('mh-big').textContent = money(from + (v - from) * e); if (k < 1) anim = requestAnimationFrame(step); else $('mh-big').textContent = money(v); };
      anim = requestAnimationFrame(step);
    }
    function head() {
      const L = items(); let p, w, n, who;
      if (sel < 0) { p = L.reduce((t, x) => t + x.paid, 0); w = L.reduce((t, x) => t + x.wait, 0); n = L.reduce((t, x) => t + x.n, 0); who = T[{ br: 'allB', mo: 'allM', ty: 'allT' }[ext.mhMode]]; }
      else { const x = L[sel]; p = x.paid; w = x.wait; n = x.n; who = x.full || x.name; }
      $('mh-ttl').textContent = T.money + ' · ' + T.six; // v95: one period in all three views
      $('mh-who').textContent = who;
      $('mh-paid').textContent = money(p);
      $('mh-wait').textContent = ext.mhMode === 'mo' ? '—' : money(w);
      $('mh-n').textContent = String(n);
      $('mh-open').hidden = !(sel >= 0 && L[sel].n > 0);
      countTo(ext.mhMode === 'mo' ? p : p + w);
    }
    function draw(first) {
      const L = items(), c = $('mh-cols');
      const max = Math.max(0, ...L.map((x) => x.paid + x.wait));
      c.className = 'mh-cols' + (ext.mhMode === 'mo' ? ' months' : '') + (sel >= 0 ? ' sel' : '');
      $('mh-leg').style.visibility = ext.mhMode === 'mo' ? 'hidden' : '';
      if (!L.length || max <= 0) { c.innerHTML = `<div class="mh-none">${esc(T.none)}</div>`; return; }
      c.innerHTML = L.map((x, i) => {
        const tot = x.paid + x.wait;
        const h = tot > 0 ? Math.max(4, Math.round(MAXH * tot / max)) : 2;
        return `<button type="button" class="mh-col${i === sel ? ' on' : ''}" data-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(x.full || x.name)}: ${money(tot)} ${esc(I18N.t('kwd'))}">`
          + `<span class="mh-v">${money(tot).replace(/\.000$/, '')}</span>`
          + `<span class="mh-bar" data-h="${h}" style="height:${first && !reduce ? 0 : h}px"><i class="p" style="height:${tot ? (100 * x.paid / tot).toFixed(1) : 0}%"></i><i class="w" style="height:${tot ? (100 * x.wait / tot).toFixed(1) : 0}%"></i></span>`
          + `<span class="mh-l">${lab(x.name)}</span></button>`;
      }).join('');
      if (first && !reduce) requestAnimationFrame(() => requestAnimationFrame(() => c.querySelectorAll('.mh-bar').forEach((b) => { b.style.height = b.dataset.h + 'px'; })));
    }
    // selection changes only classes, so a finger still on a bar keeps its touch
    function mark() {
      const c = $('mh-cols'); c.classList.toggle('sel', sel >= 0);
      c.querySelectorAll('.mh-col').forEach((el) => { const on = Number(el.dataset.i) === sel; el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); });
    }
    const pick = (i) => { sel = i === sel ? -1 : i; mark(); head(); $('mh-hint').classList.add('gone'); };
    const setSel = (i) => { if (i === sel) return; sel = i; mark(); head(); $('mh-hint').classList.add('gone'); };
    ext.mhReset = () => { if (sel < 0 || !box.isConnected) return; sel = -1; mark(); head(); };
    box.querySelectorAll('[data-mh]').forEach((b) => {
      b.onclick = () => {
        if (ext.mhMode === b.dataset.mh) return;
        ext.mhMode = b.dataset.mh; sel = -1;
        box.querySelectorAll('[data-mh]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        $('mh-chart').scrollLeft = 0; draw(true); head();
      };
    });
    const chart = $('mh-chart');
    let hold = null, scrub = false, sx = 0, sy = 0, moved = false;
    const colAt = (x, y) => { const el = document.elementFromPoint(x, y); const c = el && el.closest && el.closest('.mh-col'); return c && chart.contains(c) ? Number(c.dataset.i) : -1; };
    chart.addEventListener('touchstart', (e) => {
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY; moved = false; scrub = false; clearTimeout(hold);
      hold = setTimeout(() => { scrub = true; const i = colAt(sx, sy); if (i >= 0) setSel(i); if (navigator.vibrate) navigator.vibrate(8); }, 240);
    }, { passive: true });
    chart.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (scrub) {
        if (!e.cancelable) { scrub = false; return; } // the phone is already scrolling: never hold the page
        e.preventDefault(); const i = colAt(t.clientX, t.clientY); if (i >= 0) setSel(i); return;
      }
      if (Math.abs(t.clientX - sx) > 6 || Math.abs(t.clientY - sy) > 6) { moved = true; clearTimeout(hold); }
    }, { passive: false });
    chart.addEventListener('touchend', (e) => {
      clearTimeout(hold);
      if (scrub) { scrub = false; if (e.cancelable) e.preventDefault(); return; }
      if (!moved) { const t = e.changedTouches[0]; const i = colAt(t.clientX, t.clientY); if (i >= 0) { if (e.cancelable) e.preventDefault(); pick(i); } }
    }, { passive: false });
    chart.addEventListener('touchcancel', () => { clearTimeout(hold); scrub = false; });
    let down = false;
    chart.addEventListener('mousedown', (e) => { down = true; const i = colAt(e.clientX, e.clientY); if (i >= 0) pick(i); });
    chart.addEventListener('mousemove', (e) => { if (!down) return; const i = colAt(e.clientX, e.clientY); if (i >= 0) setSel(i); });
    window.addEventListener('mouseup', () => { down = false; });
    chart.addEventListener('keydown', (e) => {
      const c = e.target.closest && e.target.closest('.mh-col'); if (!c) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(Number(c.dataset.i)); }
    });
    $('mh-open').onclick = (e) => { e.stopPropagation(); const x = items()[sel]; if (x) openMhList(d, x.key); };
    if (!ext.mhDoc) {
      ext.mhDoc = true;
      document.addEventListener('click', (e) => {
        if (!ext.mhReset || !e.target.closest) return;
        if (e.target.closest('#mh-chart') || e.target.closest('.mh-seg') || e.target.closest('#mh-open') || e.target.closest('#look-sheet')) return;
        ext.mhReset();
      });
    }
    draw(true); head();
  }
  // v94: a finger along the daily line of "Closed, last 7 days" and "Awaiting owner" shows that day; lifting it brings
  // the number back. Up and down still scroll the page (the line only takes sideways moves).
  function bindSparks(rootEl) {
    const ar = I18N.lang === 'ar';
    const dname = (iso) => { const p = String(iso || '').split('-'); if (p.length < 3) return iso; const mm = Number(p[1]); return Number(p[2]) + '\u00a0' + (ar ? MONTHS.ar[mm - 1] : MONTHS.en[mm - 1].substring(0, 3)); };
    rootEl.querySelectorAll('.spark[data-vals]').forEach((sp) => {
      const vals = sp.dataset.vals.split(',').map(Number), days = sp.dataset.days.split(',');
      if (vals.length < 2) return;
      const st = sp.closest('.stat'), svg = sp.querySelector('svg'), dot = sp.querySelector('.sp-dot');
      const val = st && st.querySelector('.stat-val'), dl = st && st.querySelector('.stat-delta');
      if (!st || !svg || !val) return;
      const W = 140, H = 40, pad = 3, mx = Math.max(1, ...vals);
      const X = (i) => pad + (i * (W - 2 * pad)) / (vals.length - 1);
      const Y = (v) => H - pad - (v / mx) * (H - 2 * pad - 4);
      const guide = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      guide.setAttribute('class', 'sp-guide'); guide.setAttribute('y1', '0'); guide.setAttribute('y2', String(H)); guide.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(guide);
      const dot0 = dot ? dot.getAttribute('style') : '';
      let on = false, moved = false, keep = null, x0 = 0, y0 = 0, side = false;
      const idx = (cx) => { const r = svg.getBoundingClientRect(); const u = (cx - r.left) / Math.max(1, r.width) * W; return Math.max(0, Math.min(vals.length - 1, Math.round((u - pad) / (W - 2 * pad) * (vals.length - 1)))); };
      const show = (i) => {
        if (!keep) keep = { v: val.innerHTML, d: dl ? dl.innerHTML : null, dc: dl ? dl.className : '' };
        st.classList.add('sp-on');
        guide.setAttribute('x1', String(X(i))); guide.setAttribute('x2', String(X(i)));
        if (dot) dot.setAttribute('style', `left:calc(${(X(i) / W * 100).toFixed(2)}% - 4px);top:calc(${(Y(vals[i]) / H * 100).toFixed(2)}% - 4px)`);
        val.textContent = String(vals[i]);
        if (dl) { dl.className = 'stat-delta flat'; dl.textContent = dname(days[i]) + (st.dataset.dash === 'closed7' ? ' · ' + mhT().day : ''); }
      };
      const end = () => {
        on = false;
        if (!keep) return;
        st.classList.remove('sp-on'); val.innerHTML = keep.v; if (dl) { dl.innerHTML = keep.d; dl.className = keep.dc; }
        if (dot) dot.setAttribute('style', dot0); keep = null;
      };
      sp.addEventListener('pointerdown', (e) => { on = true; moved = false; side = e.pointerType === 'mouse'; x0 = e.clientX; y0 = e.clientY; if (side) show(idx(e.clientX)); });
      sp.addEventListener('pointermove', (e) => {
        if (!on) return;
        const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
        if (!side) { if (dy > 8 && dy > dx) { on = false; return; } if (dx > 6 && dx > dy) side = true; else return; }
        moved = true; show(idx(e.clientX));
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => sp.addEventListener(t, end));
      sp.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); // a slide never opens the list
    });
  }
  function renderDashboard() {
    if (APP.state.route !== 'dashboard') return;
    const d = ext.dashboard;
    if (!d) { root().innerHTML = loadingCard('dash'); return; }
    if (d.finance) { renderFinanceDashboard(d); return; }
    if (role() === 'Finance' && !ext.dashReqs) { root().innerHTML = loadingCard('dash'); return; }
    if (ext.dashList && dashCanOpen()) { renderDashList(d); return; }
    const S = dashCanOpen() ? dashSets(d) : null;
    const tap = (key) => (S ? ` data-dash="${esc(key)}" role="button" tabindex="0"` : '');
    const k = S ? Object.assign({}, d.kpi, { open: S.open.length, overdue: S.overdue.length, awaitingOwner: S.owner.length, awaitingBranchConfirm: S.confirm.length, unassigned: S.unassigned.length }) : d.kpi;
    const maxOpen = Math.max(1, ...d.openByBranch.map((b) => (S ? S['br:' + b.branchId].length : b.open)));
    const monthName = MONTHS[I18N.lang][d.month.month - 1] + ' ' + d.month.year;
    const payBox = APP.renderPayBox(dashAll(), !!S) + APP.renderPaidBox(dashAll(), !!S);

    // v84: the new look. Four big figures with tinted squares, the late share as a ring, then what needs me.
    const L = window.FLARE_LOOK;
    const ar = I18N.lang === 'ar';
    const closedN = S ? S.closed.length : d.month.closed;
    const latePct = k.open ? Math.round((k.overdue / k.open) * 100) : 0;
    const ring = (pct) => `<span class="ring" aria-hidden="true"><svg viewBox="0 0 48 48"><circle class="ring-bg" cx="24" cy="24" r="20"/><circle class="ring-fg" cx="24" cy="24" r="20" stroke-dasharray="${(125.66 * pct / 100).toFixed(1)} 125.66"/></svg><b>${pct}%</b></span>`;
    const stat = (key, ic, tone, val, lbl, extra, sub) => `<div class="stat stat-${tone}"${key ? tap(key) : ''}>
        <span class="sq sq-${tone}">${L.icon(ic, 22)}</span>
        <div class="stat-t"><div class="stat-lbl">${esc(lbl)}</div><div class="stat-val">${val}</div>${sub ? `<div class="stat-sub">${esc(sub)}</div>` : ''}</div>
        ${extra || ''}
      </div>`;
    // v84 test: charts from the day-by-day figures the server reads from the requests and their history
    const tr = d.trend || null;
    const variant = (() => { try { return localStorage.getItem('flare_dash_v') || 'b'; } catch (e) { return 'b'; } })();
    const MON = ar ? 'ديسمبر' : 'Dec';
    const dshort = (iso) => { const p = String(iso || '').split('-'); if (p.length < 3) return iso; const mm = Number(p[1]); return Number(p[2]) + '\u00a0' + (ar ? MONTHS.ar[mm - 1] : MONTHS.en[mm - 1].substring(0, 3)); };
    const delta = (diff, goodWhenDown, vs) => {
      if (diff === null || diff === undefined || isNaN(diff)) return '';
      if (diff === 0) return `<div class="stat-delta flat">${esc(ar ? 'بدون تغيير' : 'no change')} ${esc(vs)}</div>`;
      const good = goodWhenDown ? diff < 0 : diff > 0;
      return `<div class="stat-delta ${good ? 'good' : 'bad'}"><span class="dl-ar">${diff > 0 ? '▲' : '▼'}</span> ${Math.abs(diff)} ${esc(vs)}</div>`;
    };
    const spark = (vals, tone, days) => {
      if (!vals || !vals.length) return '';
      const W = 140, H = 40, pad = 3, mx = Math.max(1, ...vals);
      const x = (i) => pad + (i * (W - 2 * pad)) / (vals.length - 1);
      const y = (v) => H - pad - (v / mx) * (H - 2 * pad - 4);
      const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      const gid = 'sg' + tone + Math.random().toString(36).slice(2, 7);
      return `<div class="spark" dir="ltr" data-vals="${vals.map(Number).join(',')}" data-days="${esc((days || []).join(','))}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sp-s0 sp-${tone}"/><stop offset="1" class="sp-s1 sp-${tone}"/></linearGradient></defs>
          <polygon points="${pad},${H} ${pts} ${x(vals.length - 1).toFixed(1)},${H}" fill="url(#${gid})"/>
          <polyline points="${pts}" class="sp-line sp-${tone}" vector-effect="non-scaling-stroke"/>
        </svg><span class="sp-dot sp-${tone}" style="left:calc(${(x(vals.length - 1) / W * 100).toFixed(2)}% - 4px);top:calc(${(y(vals[vals.length - 1]) / H * 100).toFixed(2)}% - 4px)"></span>
        <div class="sp-ax"><span>${esc(dshort(days[0]))}</span><span>${esc(ar ? 'اليوم' : 'today')}</span></div></div>`;
    };
    const closedN7 = tr ? tr.closedLast7 : null;
    const openPct = tr && tr.total ? Math.round((k.open / tr.total) * 100) : 0;
    const vs24 = tr ? (ar ? 'عن نهاية ' + dshort(tr.day7) : 'vs end of ' + dshort(tr.day7)) : '';
    const statCards = tr ? `
        ${stat('open', 'wrench', 'or', k.open, I18N.t('kpiOpen'), ring(openPct), ar ? 'من كل الطلبات منذ ' + dshort(tr.firstDay) : 'of all requests since ' + dshort(tr.firstDay)).replace('</div>\n        ', delta(k.open - tr.open7, true, vs24) + '</div>\n        ')}
        ${stat('overdue', 'alert', 'rd', k.overdue, I18N.t('kpiOverdue'), ring(latePct), ar ? 'من الطلبات المفتوحة' : 'of open requests')}
        ${stat('closed7', 'check', 'gr', closedN7, ar ? 'مقفلة آخر 7 أيام' : 'Closed, last 7 days', spark(tr.closed, 'gr', tr.days), '').replace('<div class="stat-t">', '<div class="stat-t">').replace('</div>\n        ', delta(tr.closedLast7 - tr.closedPrev7, false, ar ? 'عن الأيام السبعة قبلها' : 'vs the 7 days before') + '</div>\n        ')}
        ${stat('owner', 'clip', 'bl', k.awaitingOwner, I18N.t('kpiAwaitOwner'), spark(tr.owner, 'bl', tr.days), '').replace('</div>\n        ', delta(k.awaitingOwner - tr.owner7, true, vs24) + '</div>\n        ')}` : '';
    const wkLabel = (w) => { const a = w.from.split('-'), b = w.to.split('-'); return '\u2066' + Number(a[2]) + '–' + Number(b[2]) + '\u2069 ' + (ar ? MONTHS.ar[Number(b[1]) - 1] : MONTHS.en[Number(b[1]) - 1].substring(0, 3)); };
    const weekChart = () => {
      const ws = (tr && tr.weeks) || []; if (!ws.length) return '';
      const W = 340, H = 190, top = 26, base = 150, mx = Math.max(1, ...ws.map((w) => Math.max(w.opened, w.closed)));
      const gw = W / ws.length, bw = 30, gap = 4;
      const bar = (v, cx, cls) => { const h = Math.max(2, (v / mx) * (base - top)); const x0 = cx; return `<path class="${cls}" d="M${x0},${base} V${(base - h + 4).toFixed(1)} q0,-4 4,-4 h${bw - 8} q4,0 4,4 V${base} Z"/><text x="${x0 + bw / 2}" y="${(base - h - 6).toFixed(1)}" class="ch-val">${v}</text>`; };
      const groups = ws.map((w, i) => { const cx = i * gw + gw / 2; return bar(w.opened, cx - bw - gap / 2, 'c1') + bar(w.closed, cx + gap / 2, 'c2') + `<text x="${cx}" y="${base + 22}" class="ch-x" direction="${ar ? 'rtl' : 'ltr'}">${esc(wkLabel(w))}</text>`; }).join('');
      return `<div class="card chart-card">
          <h3 class="card-title">${esc(ar ? 'الطلبات الجديدة والمقفلة كل أسبوع' : 'New and closed requests per week')}</h3>
          <div class="muted-sm">${esc(ar ? 'الأسبوع يبدأ الأحد · البيانات من ' + dshort(tr.firstDay) + ' · الأسبوع الأخير حتى اليوم' : 'Weeks start on Sunday · data from ' + dshort(tr.firstDay) + ' · last week up to today')}</div>
          <div class="ch-legend"><span><i class="c1"></i>${esc(ar ? 'جديدة' : 'New')}</span><span><i class="c2"></i>${esc(ar ? 'مقفلة' : 'Closed')}</span></div>
          <svg class="ch" dir="ltr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ws.map((w) => wkLabel(w) + ': ' + w.opened + '/' + w.closed).join(', '))}">
            <line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ch-base"/>${groups}
          </svg>
        </div>`;
    };
    const catChart = () => {
      const cs = (tr && tr.byCat) || []; if (!cs.length) return '';
      const mx = Math.max(1, ...cs.map((c) => c.n));
      return `<div class="card chart-card">
          <h3 class="card-title">${esc(ar ? 'الطلبات المفتوحة حسب النوع' : 'Open requests by type')}</h3>
          <div class="muted-sm">${esc(ar ? 'الآن · ' + k.open + ' طلبًا مفتوحًا' : 'Now · ' + k.open + ' open requests')}</div>
          <div class="hb">${cs.map((c) => `<div class="hb-row"><span class="hb-l">${esc(ar ? c.nameAr : c.nameEn)}</span><span class="hb-t"><span class="hb-f" style="width:${Math.max(3, (c.n / mx) * 100).toFixed(1)}%"></span></span><b class="hb-n">${c.n}</b></div>`).join('')}</div>
        </div>`;
    };
    const charts = tr && variant === 'b' ? weekChart() + catChart() : '';
    const mine = (APP.state.requests || []).filter((r) => r.needsMyAction)
      .sort((a, b) => ((b.isOverdue ? 1 : 0) - (a.isOverdue ? 1 : 0)) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    const attn = `<div class="card attn">
        <div class="attn-h"><h3 class="card-title">${esc(ar ? 'بحاجة إلى إجراء منك' : 'Needs your action')}</h3>
          ${mine.length ? `<button type="button" class="attn-all" id="attn-all">${esc(ar ? 'عرض الكل' : 'View all')} (${mine.length}) ${L.icon('chev', 16)}</button>` : ''}</div>
        ${mine.length ? mine.slice(0, 3).map((r) => `<div class="attn-row" data-open-req="${esc(r.requestId)}" role="button" tabindex="0">${APP.reqRowHtml(r, { pills: `<div class="rc-pills"><span class="badge ${APP.statusClass(r.status)}">${esc(I18N.tMap('statuses', r.status))}</span>${r.priority ? `<span class="badge prio-${String(r.priority).toLowerCase()}">${esc(I18N.tMap('priorities', r.priority))}</span>` : ''}${r.isOverdue ? `<span class="badge od-late">${esc(I18N.t('overdueBadge'))}</span>` : ''}</div>` })}</div>`).join('')
          : `<div class="muted-sm attn-none">${esc(ar ? 'لا يوجد ما يحتاج إجراء منك الآن.' : 'Nothing needs you right now.')}</div>`}
      </div>`;
    const MT = mhT();
    const moneyPart = payBox + moneyOwnerBox(d, S) + costDiffBox(S) + moneyRest(d, S);
    root().innerHTML = `<div class="dg">
      <div class="dash-hero">
        <div class="dash-hero-top">
          <h2 class="page-title dash-title">${esc(I18N.t('dashTitle'))}</h2>
          <button id="dash-refresh" class="btn btn-outline btn-sm dash-ref" type="button">${L.icon('refresh', 16)} ${esc(I18N.t('refresh'))}</button>
        </div>
        <div class="dash-month">${L.icon('cal', 18)} ${esc(monthName)}</div>
      </div>
      ${moneyHero(d, S)}
      <div class="dg-sec">${esc(MT.where)}</div>
      <div class="stat-grid ${tr ? 'with-charts' : ''}">
        ${tr ? statCards : `
        ${stat('open', 'wrench', 'or', k.open, I18N.t('kpiOpen'))}
        ${stat('overdue', 'alert', 'rd', k.overdue, I18N.t('kpiOverdue'), ring(latePct), ar ? 'من الطلبات المفتوحة' : 'of open requests')}
        ${stat('closed', 'check', 'gr', closedN, ar ? 'مقفلة هذا الشهر' : 'Closed this month')}
        ${stat('owner', 'clip', 'bl', k.awaitingOwner, I18N.t('kpiAwaitOwner'))}`}
      </div>
      ${tr ? `<div class="stat-note">${esc(ar ? 'الخطوط: آخر 14 يومًا، يومًا بيوم. البيانات تبدأ من ' + dshort(tr.firstDay) + '.' : 'Lines: the last 14 days, day by day. Data starts on ' + dshort(tr.firstDay) + '.')}</div>` : ''}
      <div class="stat-mini">
        <div class="mini"${tap('confirm')}><span class="sq sq-sm sq-bl">${L.icon('building', 18)}</span><span class="mini-l">${esc(I18N.t('kpiAwaitConfirm'))}</span><b>${k.awaitingBranchConfirm}</b></div>
        <div class="mini"${tap('unassigned')}><span class="sq sq-sm sq-sl">${L.icon('user', 18)}</span><span class="mini-l">${esc(I18N.t('kpiUnassigned'))}</span><b>${k.unassigned}</b></div>
        ${payBox ? '' : `<div class="mini"><span class="sq sq-sm sq-or">${L.icon('cash', 18)}</span><span class="mini-l">${esc(I18N.t('kpiPendingPay'))}</span><b>${k.pendingPayment}</b></div>`}
      </div>
      ${attn}
      ${moneyPart.trim() ? `<div class="dg-sec">${esc(MT.moneySec)}</div>` + moneyPart : ''}
      ${charts ? `<div class="dg-sec">${esc(MT.trends)}</div>` + charts : ''}

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('thisMonth'))} — ${esc(monthName)}</h3>
        <div class="kv-grid">
          <div class="kv-item"${tap('opened')}><div class="kv-label">${esc(REP[I18N.lang].opened)}</div><div class="kv-value">${S ? S.opened.length : d.month.opened}</div></div>
          <div class="kv-item"${tap('closed')}><div class="kv-label">${esc(REP[I18N.lang].closed)}</div><div class="kv-value">${S ? S.closed.length : d.month.closed}</div></div>
          <div class="kv-item"><div class="kv-label">${esc(REP[I18N.lang].approvedCost)}</div><div class="kv-value">${num3(d.month.approvedCost)}</div></div>
          <div class="kv-item"${tap('paidMonth')}><div class="kv-label">${esc(REP[I18N.lang].paidCost)}</div><div class="kv-value">${num3(S ? S.paidMonth.reduce((t, r) => t + paidAmt(r), 0) : d.month.paidCost)}</div></div>
          <div class="kv-item"><div class="kv-label">${esc(REP[I18N.lang].avgClose)}</div><div class="kv-value">${d.month.avgCloseHours}</div></div>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('openByBranchTitle'))}</h3>
        ${d.openByBranch.map((b) => `
          <div class="bar-row"${tap('br:' + b.branchId)}>
            <div class="bar-label">${esc(nm(b, 'name'))}</div>
            ${bar(S ? S['br:' + b.branchId].length : b.open, maxOpen, 'var(--primary)')}
            <div class="bar-num">${S ? S['br:' + b.branchId].length : b.open}${(S ? S['bo:' + b.branchId].length : b.overdue) ? ` <span style="color:var(--danger);">(${S ? S['bo:' + b.branchId].length : b.overdue}⏰)</span>` : ''}</div>
          </div>`).join('')}
      </div>

      ${(d.missingInvoices && d.missingInvoices.length) ? `
      <div class="card" style="border:1px solid var(--danger);">
        <h3 class="card-title" style="color:var(--danger);">⚠️ ${esc(I18N.t('missingInvTitle'))} (${d.missingInvoices.length})</h3>
        ${d.missingInvoices.map((m) => `
          <div class="list-row" data-open-req="${esc(m.requestId)}" style="cursor:pointer;">
            <div style="min-width:0;"><strong>${esc(m.requestId)}</strong> · ${esc(nm(m, 'branchName'))}
              <div class="muted-sm">${esc(m.equipment || m.description || '')}</div>
              <div class="muted-sm">${esc(I18N.lang === 'ar' ? m.techNamesAr : m.techNamesEn)}</div></div>
            <div style="text-align:end;white-space:nowrap;"><strong>${num3(m.amount)}</strong><div class="muted-sm">${esc(String(m.completedAt || '').substring(0, 10))}</div></div>
          </div>`).join('')}
        <div class="muted-sm">${esc(I18N.t('missingInvHint'))}</div>
      </div>` : ''}

      <div class="card">
        <h3 class="card-title">${esc(I18N.t('recurringTitle'))}</h3>
        ${d.recurring.length ? d.recurring.map((r) => `
          <div class="list-row"><div><strong>${esc(r.label)}</strong><div class="muted-sm">${esc(nm(r, 'branchName'))}</div></div><span class="badge prio-urgent">× ${r.count}</span></div>`).join('')
          : `<div class="muted-sm">${esc(I18N.t('noData'))}</div>`}
      </div>
      ${d.fin ? finSectionsHtml(d.fin, false) : ''}
    </div>`;
    document.getElementById('dash-refresh').onclick = loadDashboard;
    bindMoneyHero(d); // v94
    bindSparks(root());
    const attnAll = document.getElementById('attn-all'); // v84
    if (attnAll) attnAll.onclick = () => { APP.state.homeTab = 'inbox'; APP.state.closedTech['who:me'] = false; APP.navigate('requests'); };
    APP.bindPayBox(root(), renderDashboard);
    root().querySelectorAll('[data-dash]').forEach((el) => {
      el.onclick = () => openDashList(el.dataset.dash);
      el.onkeydown = (e) => { if (e.key === 'Enter') openDashList(el.dataset.dash); };
    });
    root().querySelectorAll('[data-open-req]').forEach((el) => {
      el.onclick = () => APP.navigate('detail', { requestId: el.getAttribute('data-open-req') });
    });
  }

  // -------------------------------------------------------------------------
  // Reports
  // -------------------------------------------------------------------------
  async function loadReport() {
    ext.loading = true; renderReports();
    try {
      ext.report = await API.call('getReport', reportPayload());
    } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    ext.loading = false; renderReports();
  }

  function reportPayload() {
    return { type: ext.repType, year: ext.repYear, month: ext.repMonth, from: ext.repFrom, to: ext.repTo, branchId: ext.repBranch };
  }

  function branchTitle(rep, lang) {
    if (!rep.period.branchId) return '';
    const b = (rep.branches || []).find((x) => x.branchId === rep.period.branchId);
    return b ? ' — ' + nm(b, 'name', lang) : '';
  }

  function periodTitle(rep, lang) {
    const T = REP[lang];
    if (rep.period.type === 'range') return `${T.custom} — ${rep.period.from} → ${rep.period.to}${branchTitle(rep, lang)}`;
    if (rep.period.type === 'year') return `${T.yearly} — ${rep.period.year}${branchTitle(rep, lang)}`;
    return `${T.monthly} — ${MONTHS[lang][rep.period.month - 1]} ${rep.period.year}${branchTitle(rep, lang)}`;
  }

  function day(v) { return String(v || '').substring(0, 10); }
  function stepLabel(st, T) {
    if (st.actionType === 'OWNER_DECISION') {
      const d = /^(Approved|موافقة)/.test(st.note || '') ? 'Approved' : (/^(Revision|طلب تعديل)/.test(st.note || '') ? 'Revision Requested' : 'Rejected');
      return `${T.decision}: ${T.decisions[d]}`;
    }
    if (T.actions[st.actionType]) return T.actions[st.actionType];
    return T.statuses[st.toStatus] || st.toStatus || st.actionType;
  }
  function link(href, text) { return href ? { href, text } : ''; }
  // v66: the actual cost and a note written by the server, shown beside what was paid.
  function actualOf(d) { return d && d.actualCost !== '' && d.actualCost !== null && d.actualCost !== undefined ? d.actualCost : ''; }
  function costNote(d, lang) { const n = d ? (lang === 'ar' ? d.costNoteAr : d.costNoteEn) : ''; return n ? n + (d.reason ? ' ' + REP[lang].reasonWord + d.reason : '') : ''; }

  /** Report as plain tables in one language — shared by the screen, the PDF print and the Excel export. */
  function reportTables(rep, lang, forExport) {
    const T = REP[lang];
    const t = rep.totals;
    const tables = [];
    tables.push({ title: T.summary, headers: [T.summary, ''], rows: [
      [T.opened, t.opened], [T.closed, t.closed], [T.openNow, t.openNow], [T.overdue, t.overdue], [T.cancelled, t.cancelled],
      [T.approvedCost, t.approvedCost], [T.paidCost, t.paidCost], [T.avgClose, t.avgCloseHours],
      [`${T.quotes} — ${T.accepted}`, t.quotesAccepted], [`${T.quotes} — ${T.rejected}`, t.quotesRejected], [`${T.quotes} — ${T.pending}`, t.quotesPending]
    ] });
    tables.push({ title: rep.period.type === 'year' ? T.branchCompare : T.byBranch,
      headers: [T.branch, T.opened, T.closed, T.openNow, T.overdue, T.cancelled, T.approvedCost, T.paidCost, T.avgClose],
      rows: rep.branches.map((b) => [nm(b, 'name', lang), b.opened, b.closed, b.openNow, b.overdue, b.cancelled, b.approvedCost, b.paidCost, b.avgCloseHours]) });
    if (rep.monthly && rep.monthly.length) {
      tables.push({ title: T.monthByMonth, headers: [T.month, T.opened, T.closed, T.approvedCost, T.paidCost],
        rows: rep.monthly.map((m) => [MONTHS[lang][m.month - 1], m.opened, m.closed, m.approvedCost, m.paidCost]) });
    }
    tables.push({ title: T.fixed, headers: [T.request, T.branch, T.category, T.item, T.date, T.tech, T.cost],
      rows: rep.fixedItems.map((f) => [f.requestId, nm(f, 'branchName', lang), nm(f, 'categoryName', lang),
        (f.equipment ? f.equipment + ' — ' : '') + f.description, String(f.closedAt || '').substring(0, 10),
        lang === 'ar' ? f.techNamesAr : f.techNamesEn, f.cost]) });
    tables.push({ title: T.invoices, headers: [T.request, T.branch, T.item, T.vendor, T.vendorPhone, T.amount, T.approvedBy, T.approvedOn, T.paidAmount, T.pdActual, T.note, T.paidOn, T.invoice],
      rows: (rep.invoices || []).map((v) => [v.requestId, nm(v, 'branchName', lang), (v.equipment ? v.equipment + ' — ' : '') + v.description, v.vendorName, v.vendorPhone || '', v.amount,
        nm(v, 'approvedBy', lang), day(v.approvedAt), v.paymentStatus === 'Paid' ? v.paidAmount : T.notPaid, actualOf(v), costNote(v, lang), day(v.paymentDate), link(v.invoiceUrl, T.open)]) });
    if ((rep.priceDiffs || []).length) {
      tables.push({ title: T.priceDiffs, headers: [T.request, T.branch, T.item, T.pdQuoted, T.pdActual, T.pdDiff, T.pdStatus, T.pdBy, T.pdReason, T.finNote],
        rows: rep.priceDiffs.map((p) => [p.requestId, nm(p, 'branchName', lang), (p.equipment ? p.equipment + ' — ' : '') + p.description, p.quotedAmount, p.actualCost, p.diff,
          !p.status && Number(p.diff) < 0 ? T.pdBelow : (T.pdSt[p.status] || p.status), nm(p, 'by', lang), p.reason || '', (lang === 'ar' ? p.financeNoteAr : p.financeNoteEn) || '']) });
    }
    tables.push({ title: T.quotes, headers: [T.request, T.branch, T.vendor, T.vendorPhone, T.amount, T.status, T.reason],
      rows: rep.quotations.map((q) => [q.requestId, nm(q, 'branchName', lang), q.vendorName, q.vendorPhone || '', q.amountKwd,
        q.status === 'Accepted' ? T.accepted : (q.status === 'Rejected' ? T.rejected : T.pending), q.rejectionReason]) });
    tables.push({ title: T.byCategory, headers: [T.category, T.count, T.approvedCost],
      rows: rep.byCategory.map((c) => [nm(c, 'name', lang), c.count, c.cost]) });
    tables.push({ title: T.byTech, headers: [T.tech, T.assigned, T.closed],
      rows: rep.byTechnician.map((x) => [nm(x, 'name', lang), x.assigned, x.closed]) });
    tables.push({ title: T.recurring, headers: [T.item, T.branch, T.times, T.approvedCost],
      rows: rep.recurring.map((r) => [r.label, nm(r, 'branchName', lang), r.count, r.cost]) });
    if (forExport) {
      tables.push({ title: T.details, headers: [T.request, T.branch, T.item, T.requestedBy, T.openedOn, T.status, T.vendor, T.vendorPhone, T.approvedBy, T.amount, T.paidAmount, T.pdActual, T.note, T.stepsCol, T.before, T.after, T.invoice],
        rows: (rep.details || []).map((d) => [d.requestId, nm(d, 'branchName', lang), (d.equipment ? d.equipment + ' — ' : '') + d.description, nm(d, 'createdBy', lang), day(d.createdAt),
          T.statuses[d.status] || d.status, d.vendorName || '', d.vendorPhone || '', nm(d, 'approvedBy', lang), d.approvedAmount || '', d.paymentStatus === 'Paid' ? d.paidAmount : (T.pay[d.paymentStatus] || ''), actualOf(d), costNote(d, lang),
          (d.steps || []).map((st) => `${day(st.at)} ${stepLabel(st, T)} (${nm(st, 'by', lang)})`).join(' | '),
          (d.beforePhotos || []).map((p) => p.viewUrl).join(' '), (d.afterPhotos || []).map((p) => p.viewUrl).join(' '), d.invoice ? d.invoice.viewUrl : '']) });
    }
    if (rep.period.type === 'year') {
      tables.push({ title: T.topCost, headers: [T.item, T.branch, T.approvedCost, T.times],
        rows: rep.topByCost.map((r) => [r.label, nm(r, 'branchName', lang), r.cost, r.count]) });
      tables.push({ title: T.topCount, headers: [T.item, T.branch, T.times, T.approvedCost],
        rows: rep.topByCount.map((r) => [r.label, nm(r, 'branchName', lang), r.count, r.cost]) });
    }
    return tables;
  }

  function cellHtml(c) {
    if (c && typeof c === 'object' && c.href) return `<a href="${esc(c.href)}" target="_blank" rel="noopener">📄 ${esc(c.text)}</a>`;
    return esc(c === 0 ? '0' : c);
  }

  function thumbs(list, label, T) {
    const items = (list || []).filter((p) => p && (p.thumbUrl || p.viewUrl));
    return `<div class="rd-photos"><div class="rd-ph-label">${esc(label)}</div>${items.length ? items.map((p) => `
      <a href="${esc(p.viewUrl || p.thumbUrl)}" target="_blank" rel="noopener" class="rd-ph">${p.thumbUrl
        ? `<img src="${esc(String(p.thumbUrl).replace(/([?&]sz=w)\d+/, '$1' + '400'))}" loading="lazy" referrerpolicy="no-referrer" alt="${esc(label)}" />`
        : `<span>📄 ${esc(T.open)}</span>`}</a>`).join('') : `<span class="muted-sm">${esc(T.noPhotos)}</span>`}</div>`;
  }

  const CLOSED_STATUSES = ['Closed', 'Confirmed', 'Rejected', 'Cancelled'];
  function rdKind(st) { return ['Rejected', 'Cancelled'].indexOf(st) >= 0 ? 'stopped' : (CLOSED_STATUSES.indexOf(st) >= 0 ? 'closed' : 'open'); } // v74

  /** Full detail of one request: who, steps, approval, amounts and photos (shown when the row is opened). */
  function requestBodyHtml(d, lang) {
    const T = REP[lang];
    return `<table class="rep-table rd-kv"><tbody>
            <tr><th>${esc(T.category)}</th><td>${esc(nm(d, 'categoryName', lang))}</td><th>${esc(T.requestedBy)}</th><td>${esc(nm(d, 'createdBy', lang))} · ${esc(day(d.createdAt))}</td></tr>
            <tr><th>${esc(T.tech)}</th><td>${esc(lang === 'ar' ? d.techNamesAr : d.techNamesEn)}</td><th>${esc(T.vendor)}</th><td>${esc(d.vendorName)}${d.vendorPhone ? ` · <a href="tel:${esc(d.vendorPhone)}" dir="ltr">${esc(d.vendorPhone)}</a>` : ''}</td></tr>
            <tr><th>${esc(T.approvedBy)}</th><td>${d.ownerDecision ? `${esc(nm(d, 'approvedBy', lang))} · ${esc(T.decisions[d.ownerDecision] || d.ownerDecision)} · ${esc(day(d.approvedAt))}` : '—'}</td>
              <th>${esc(T.amount)}</th><td>${d.approvedAmount ? num3(d.approvedAmount) : '—'}</td></tr>
            <tr><th>${esc(T.paidAmount)}</th><td>${d.paymentStatus === 'Paid' ? num3(d.paidAmount) + ' · ' + esc(day(d.paymentDate)) : esc(T.pay[d.paymentStatus] || '')}</td>
              <th>${esc(T.invoice)}</th><td>${d.invoice ? cellHtml(link(d.invoice.viewUrl, T.open)) : '—'}</td></tr>
            ${actualOf(d) !== '' ? `<tr><th>${esc(T.pdActual)}</th><td>${num3(actualOf(d))}</td><th>${esc(T.note)}</th><td>${esc(costNote(d, lang) || '—')}</td></tr>` : ''}
          </tbody></table>
          <div class="table-wrap"><table class="rep-table rd-steps"><thead><tr><th>${esc(T.when)}</th><th>${esc(T.action)}</th><th>${esc(T.by)}</th><th>${esc(T.note)}</th></tr></thead><tbody>
            ${(d.steps || []).map((st) => `<tr><td>${esc(day(st.at))}</td><td>${esc(stepLabel(st, T))}</td><td>${esc(nm(st, 'by', lang))}</td><td>${esc(st.note)}</td></tr>`).join('')}
          </tbody></table></div>
          <div class="rd-photo-row">${thumbs(d.beforePhotos, T.before, T)}${thumbs(d.afterPhotos, T.after, T)}${d.invoice ? thumbs([d.invoice], T.invoicePhoto, T) : ''}</div>`;
  }

  /** On screen: one folded block per branch, one folded line per request. Search and open/closed filter on top. */
  function branchDetailsHtml(rep, lang) {
    const T = REP[lang];
    const details = rep.details || [];
    if (!details.length) return `<div class="rep-section"><h4>${esc(T.branchDetails)}</h4><p class="muted-sm">${esc(T.none)}</p></div>`;
    const groups = [];
    const byId = {};
    details.forEach((d) => {
      if (!byId[d.branchId]) { byId[d.branchId] = { info: d, items: [] }; groups.push(byId[d.branchId]); }
      byId[d.branchId].items.push(d);
    });
    const openNow = details.filter((d) => CLOSED_STATUSES.indexOf(d.status) < 0).length;
    let html = `<div class="rep-section rd-section"><h4>${esc(T.branchDetails)}</h4>
      <div class="rd-tools no-print">
        <input id="rd-search" class="form-control" type="search" placeholder="${esc(T.search)}" autocomplete="off" />
        <div class="rd-chips">
          <button type="button" class="rd-chip active" data-rdf="all">${esc(T.fAll)} (${details.length})</button>
          <button type="button" class="rd-chip" data-rdf="open">${esc(T.fOpen)} (${openNow})</button>
          <button type="button" class="rd-chip" data-rdf="closed">${esc(T.fClosed)} (${details.filter((d) => rdKind(d.status) === 'closed').length})</button>
          <button type="button" class="rd-chip" data-rdf="stopped">${esc(T.fStopped)} (${details.filter((d) => rdKind(d.status) === 'stopped').length})</button>
          <button type="button" class="rd-chip rd-chip-ghost" data-rdx="open">${esc(T.expandAll)}</button>
          <button type="button" class="rd-chip rd-chip-ghost" data-rdx="close">${esc(T.collapseAll)}</button>
        </div>
        <div class="muted-sm">${esc(T.tapHint)}</div>
      </div>
      <p id="rd-nomatch" class="muted-sm" style="display:none;">${esc(T.noMatch)}</p>`;
    groups.forEach((g) => {
      const b = (rep.branches || []).find((x) => x.branchId === g.info.branchId) || {};
      const bOpen = g.items.filter((d) => CLOSED_STATUSES.indexOf(d.status) < 0).length;
      html += `<details class="rd-branch"${groups.length === 1 ? ' open' : ''}>
        <summary class="rd-branch-head"><strong>${esc(nm(g.info, 'branchName', lang))}</strong>
          <span class="rd-bstats"><span>${g.items.length} ${esc(T.requests)}</span><span>${esc(T.fOpen)}: ${bOpen}</span><span>${esc(T.approvedCost)}: ${num3(b.approvedCost)}</span><span>${esc(T.paidCost)}: ${num3(b.paidCost)}</span></span></summary>`;
      g.items.forEach((d) => {
        const closed = CLOSED_STATUSES.indexOf(d.status) >= 0;
        const item = (d.equipment ? d.equipment + ' — ' : '') + (d.description || '');
        const hay = [d.requestId, item, d.techNamesAr, d.techNamesEn, d.vendorName, d.vendorPhone, nm(d, 'createdBy', lang), nm(d, 'approvedBy', lang), T.statuses[d.status] || d.status]
          .join(' ').toLowerCase();
        html += `<details class="rd-req" data-st="${rdKind(d.status)}" data-s="${esc(hay)}">
          <summary class="rd-req-head"><span class="rd-id">${esc(d.requestId)}</span>
            <span class="rd-item">${esc(item)}</span>
            <span class="rd-status ${closed ? 'rd-st-closed' : 'rd-st-open'}">${esc(T.statuses[d.status] || d.status)}</span>
            <span class="rd-amt">${d.approvedAmount ? num3(d.approvedAmount) : ''}</span></summary>
          <div class="rd-body">${requestBodyHtml(d, lang)}</div>
        </details>`;
      });
      html += `</details>`;
    });
    return html + `</div>`;
  }

  function tableHtml(tb, lang) {
    if (!tb.rows.length) return `<p class="muted-sm">${esc(REP[lang].none)}</p>`;
    return `<div class="table-wrap"><table class="rep-table">
      <thead><tr>${tb.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${tb.rows.map((r) => `<tr>${r.map((c) => `<td>${cellHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }

  function monthlyChart(rep, lang, field, title, color) {
    const max = Math.max(0, ...rep.monthly.map((m) => Number(m[field]) || 0));
    return `<div class="rep-section"><h4>${esc(title)}</h4><div class="col-chart">
      ${rep.monthly.map((m) => {
        const v = Number(m[field]) || 0;
        const h = max > 0 ? Math.round((v / max) * 100) : 0;
        return `<div class="col-item"><div class="col-val">${field === 'opened' ? v : (v ? v.toFixed(0) : '')}</div>
          <div class="col-bar-wrap"><div class="col-bar" style="height:${h}%;background:${color};"></div></div>
          <div class="col-lbl">${esc(MONTHS[lang][m.month - 1].substring(0, 3))}</div></div>`;
      }).join('')}
    </div></div>`;
  }

  function kpiTiles(rep, lang) {
    const T = REP[lang];
    const t = rep.totals || {};
    const tile = (label, val, cls) => `<div class="rep-kpi ${cls || ''}"><div class="rep-kpi-v">${esc(val)}</div><div class="rep-kpi-l">${esc(label)}</div></div>`;
    return `<div class="rep-kpis">
      ${tile(T.opened, t.opened || 0)}${tile(T.closed, t.closed || 0)}${tile(T.openNow, t.openNow || 0)}
      ${tile(T.overdue, t.overdue || 0, Number(t.overdue) > 0 ? 'rep-kpi-warn' : '')}
      ${tile(T.approvedCost, num3(t.approvedCost))}${tile(T.paidCost, num3(t.paidCost))}
    </div>`;
  }

  /** Screen (and PDF) view: totals on top, branch table, folded details, extra tables folded at the bottom. Excel uses reportTables as before. */
  function reportBodyHtml(rep, lang) {
    const T = REP[lang];
    const tables = reportTables(rep, lang);
    let html = `<div class="rep-doc" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang}">
      <div class="rep-head"><div class="rep-brand">Flare Fitness</div><h2>${esc(periodTitle(rep, lang))}</h2>
      <div class="muted-sm">${esc(T.generated)}: ${esc(String(rep.generatedAt).substring(0, 10))}</div></div>`;
    html += kpiTiles(rep, lang);
    html += `<div class="rep-section"><h4>${esc(tables[1].title)}</h4>${tableHtml(tables[1], lang)}</div>`;
    if (rep.monthly && rep.monthly.length) {
      html += monthlyChart(rep, lang, 'opened', T.chartRequests, '#ea580c');
      html += monthlyChart(rep, lang, 'approvedCost', T.chartCost, '#0f172a');
    }
    html += branchDetailsHtml(rep, lang);
    html += `<div class="rep-section"><h4>${esc(T.moreTables)}</h4>`;
    tables.forEach((tb, idx) => {
      if (idx === 1) return;
      html += `<details class="rep-more"><summary><span>${esc(tb.title)}</span><span class="rep-more-n">${idx === 0 ? '' : tb.rows.length}</span></summary>
        <div class="rep-more-body">${tableHtml(tb, lang)}</div></details>`;
    });
    return html + '</div></div>';
  }

  /** Search, open/closed filter and open-all / close-all for the folded report. */
  function wireReportTools() {
    const out = document.getElementById('rep-out');
    if (!out) return;
    const search = document.getElementById('rd-search');
    let filter = 'all';
    const apply = () => {
      const q = search ? search.value.trim().toLowerCase() : '';
      let shown = 0;
      out.querySelectorAll('.rd-branch').forEach((br) => {
        let n = 0;
        br.querySelectorAll('.rd-req').forEach((r) => {
          const ok = (filter === 'all' || r.dataset.st === filter) && (!q || String(r.dataset.s || '').indexOf(q) >= 0);
          r.style.display = ok ? '' : 'none';
          if (ok) n++;
        });
        br.style.display = n ? '' : 'none';
        if (q && n) br.open = true;
        shown += n;
      });
      const noMatch = document.getElementById('rd-nomatch');
      if (noMatch) noMatch.style.display = shown ? 'none' : '';
    };
    if (search) search.oninput = apply;
    out.querySelectorAll('[data-rdf]').forEach((btn) => {
      btn.onclick = () => {
        filter = btn.dataset.rdf;
        out.querySelectorAll('[data-rdf]').forEach((x) => x.classList.toggle('active', x === btn));
        apply();
      };
    });
    out.querySelectorAll('[data-rdx]').forEach((btn) => {
      btn.onclick = () => {
        const open = btn.dataset.rdx === 'open';
        out.querySelectorAll('.rd-branch, .rd-req').forEach((d) => { if (d.style.display !== 'none') d.open = open; });
      };
    });
  }

  /** PDF keeps everything: open all folded parts and clear the filter while printing, then put them back. */
  function printReport() {
    const out = document.getElementById('rep-out');
    if (!out) { window.print(); return; }
    const saved = [];
    out.querySelectorAll('details').forEach((d) => { saved.push([d, d.open]); d.open = true; });
    const hidden = [];
    out.querySelectorAll('.rd-branch, .rd-req').forEach((el) => { if (el.style.display === 'none') { hidden.push(el); el.style.display = ''; } });
    const restore = () => {
      saved.forEach(([d, o]) => { d.open = o; });
      hidden.forEach((el) => { el.style.display = 'none'; });
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  }

  function renderReports() {
    if (APP.state.route !== 'reports') return;
    const years = [];
    for (let y = kwNow.getUTCFullYear(); y >= 2025; y--) years.push(y);
    const canEmail = role() === 'GS Manager';

    root().innerHTML = `
      <div class="card no-print">
        <div class="tabs" style="margin-bottom:10px;">
          <button class="tab-btn ${ext.repType === 'month' ? 'active' : ''}" data-rtype="month">${esc(I18N.t('repMonthly'))}</button>
          <button class="tab-btn ${ext.repType === 'year' ? 'active' : ''}" data-rtype="year">${esc(I18N.t('repYearly'))}</button>
          <button class="tab-btn ${ext.repType === 'range' ? 'active' : ''}" data-rtype="range">${esc(I18N.t('repRange'))}</button>
        </div>
        <div class="filters-grid">
          ${ext.repType === 'range' ? `
            <label class="rep-date"><span>${esc(I18N.t('repFrom'))}</span><input id="rep-from" type="date" class="form-control" value="${esc(ext.repFrom)}" /></label>
            <label class="rep-date"><span>${esc(I18N.t('repTo'))}</span><input id="rep-to" type="date" class="form-control" value="${esc(ext.repTo)}" /></label>
          ` : `<select id="rep-year" class="form-control">${years.map((y) => `<option value="${y}" ${y === ext.repYear ? 'selected' : ''}>${y}</option>`).join('')}</select>`}
          <select id="rep-branch" class="form-control">
            <option value="">${esc(I18N.t('repAllBranches'))}</option>
            ${(APP.state.meta.branches || []).map((b) => `<option value="${esc(b.branchId)}" ${ext.repBranch === b.branchId ? 'selected' : ''}>${esc(I18N.localizedName(b))}</option>`).join('')}
          </select>
          ${ext.repType === 'month' ? `<select id="rep-month" class="form-control">${MONTHS[I18N.lang].map((n, i) => `<option value="${i + 1}" ${i + 1 === ext.repMonth ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}
          <select id="rep-lang" class="form-control">
            <option value="ar" ${ext.repLang === 'ar' ? 'selected' : ''}>${esc(I18N.t('repLangAr'))}</option>
            <option value="en" ${ext.repLang === 'en' ? 'selected' : ''}>${esc(I18N.t('repLangEn'))}</option>
          </select>
          ${finFileOk() ? `<select id="rep-pay" class="form-control" style="grid-column:1 / -1;">
            <option value="all" ${ext.repPay === 'all' ? 'selected' : ''}>${esc(I18N.t('repPayAll'))}</option>
            <option value="fin" ${ext.repPay === 'fin' ? 'selected' : ''}>${esc(I18N.t('repPayFin'))}</option>
          </select>` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button id="rep-excel" class="btn btn-success btn-sm" type="button" ${ext.report ? '' : 'disabled'}>${esc(I18N.t('exportExcel'))}</button>
          <button id="rep-pdf" class="btn btn-navy btn-sm" type="button" ${ext.report ? '' : 'disabled'}>${esc(I18N.t('exportPdf'))}</button>
          ${canEmail ? `<button id="rep-email" class="btn btn-outline btn-sm" type="button" ${ext.report ? '' : 'disabled'}>${esc(I18N.t('emailReport'))}</button>` : ''}
        </div>
        <div class="muted-sm" style="margin-top:8px;">${esc(I18N.t('repHint'))}</div>
      </div>
      <div id="rep-out" class="card rep-card">${ext.report && !ext.loading ? reportBodyHtml(ext.report, ext.repLang) : loadingCard('report')}</div>
    `;

    root().querySelectorAll('[data-rtype]').forEach((b) => {
      b.onclick = () => { ext.repType = b.dataset.rtype; ext.report = null; loadReport(); };
    });
    const ySel = document.getElementById('rep-year');
    if (ySel) ySel.onchange = (e) => { ext.repYear = Number(e.target.value); ext.report = null; loadReport(); };
    const fIn = document.getElementById('rep-from');
    const tIn = document.getElementById('rep-to');
    const onRange = () => {
      if (!fIn.value || !tIn.value) return;
      ext.repFrom = fIn.value; ext.repTo = tIn.value; ext.report = null; loadReport();
    };
    if (fIn) fIn.onchange = onRange;
    if (tIn) tIn.onchange = onRange;
    document.getElementById('rep-branch').onchange = (e) => { ext.repBranch = e.target.value; ext.report = null; loadReport(); };
    const mSel = document.getElementById('rep-month');
    if (mSel) mSel.onchange = (e) => { ext.repMonth = Number(e.target.value); ext.report = null; loadReport(); };
    document.getElementById('rep-lang').onchange = (e) => { ext.repLang = e.target.value; renderReports(); };
    const repPayEl = document.getElementById('rep-pay'); if (repPayEl) repPayEl.onchange = (e) => { ext.repPay = e.target.value; };
    document.getElementById('rep-pdf').onclick = printReport;
    wireReportTools();
    document.getElementById('rep-excel').onclick = exportExcel;
    const em = document.getElementById('rep-email');
    if (em) em.onclick = emailReport;
  }

  function reportFileName(rep) {
    const p = rep.period;
    const label = p.type === 'range' ? `${p.from}_to_${p.to}` : (p.type === 'year' ? String(p.year) : `${p.year}-${String(p.month).padStart(2, '0')}`);
    const kind = p.type === 'year' ? 'Annual' : (p.type === 'range' ? 'Custom' : 'Monthly');
    return `Flare_Maintenance_${kind}_Report_${label}${p.branchId ? '_' + p.branchId : ''}`;
  }

  function loadSheetJs() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error('XLSX_LOAD_FAILED')));
      s.onerror = () => reject(new Error('XLSX_LOAD_FAILED'));
      document.head.appendChild(s);
    });
  }

  function tablesToAoa(rep, lang) {
    const aoa = [['Flare Fitness'], [periodTitle(rep, lang)], []];
    reportTables(rep, lang, true).forEach((tb) => {
      aoa.push([tb.title]);
      aoa.push(tb.headers);
      tb.rows.forEach((r) => aoa.push(r.map((c) => (c && typeof c === 'object' && c.href ? c.href : c))));
      aoa.push([]);
    });
    return aoa;
  }

  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function loadExcelJs() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
      s.onload = () => (window.ExcelJS ? resolve(window.ExcelJS) : reject(new Error('EXCELJS_LOAD_FAILED')));
      s.onerror = () => reject(new Error('EXCELJS_LOAD_FAILED'));
      document.head.appendChild(s);
    });
  }

  function xlSheetName(name, used) {
    const base = String(name || 'Sheet').replace(/[[\]:*?/\\]/g, ' ').replace(/^'+|'+$/g, '').trim().substring(0, 31) || 'Sheet';
    let n = base;
    let i = 2;
    while (used[n.toLowerCase()]) { const suf = ` (${i++})`; n = base.substring(0, 31 - suf.length) + suf; }
    used[n.toLowerCase()] = true;
    return n;
  }

  /**
   * Formatted Excel workbook (ExcelJS) in one language: a summary sheet with all the overview tables,
   * then one sheet per branch with its requests (totals row) and its quotations.
   */
  function buildWorkbook(ExcelJS, rep, lang, pay) {
    const T = REP[lang];
    const rtl = lang === 'ar';
    const FONT = 'Arial';
    const C = { band: '0F2B46', head: '1F4E79', title: 'DCE6F1', zebra: 'F5F8FC', total: 'E2E8F0', border: 'A6B4C8', link: '1155CC', muted: '6B7280' };
    const fill = (c) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + c } });
    const thin = { style: 'thin', color: { argb: 'FF' + C.border } };
    const box = { top: thin, left: thin, bottom: thin, right: thin };
    const hAlign = rtl ? 'right' : 'left';
    const MONEY = [T.approvedCost, T.paidCost, T.amount, T.cost, T.paidAmount, T.pdQuoted, T.pdActual, T.pdDiff];
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Flare Fitness';
    wb.created = new Date();
    const used = {};

    function newSheet(name) {
      const ws = wb.addWorksheet(xlSheetName(name, used), {
        views: [{ rightToLeft: rtl }],
        pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });
      ws._fw = { widths: [], fixed: [], dataRows: [], maxCols: 1 };
      return ws;
    }
    function track(ws, col, v, fixed) {
      const lines = String(v === undefined || v === null ? '' : v).split('\n');
      const len = Math.max(...lines.map((l) => l.length));
      ws._fw.widths[col] = Math.max(ws._fw.widths[col] || 0, len);
      if (fixed) ws._fw.fixed[col] = Math.max(ws._fw.fixed[col] || 0, fixed);
      ws._fw.maxCols = Math.max(ws._fw.maxCols, col);
    }
    function band(ws, r, text, cols, kind) {
      ws.mergeCells(r, 1, r, Math.max(cols, 1));
      const c = ws.getCell(r, 1);
      c.value = text;
      if (kind === 'band') { c.font = { name: FONT, size: 15, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill(C.band); ws.getRow(r).height = 28; }
      else if (kind === 'sub') { c.font = { name: FONT, size: 12, bold: true, color: { argb: 'FF' + C.band } }; ws.getRow(r).height = 20; }
      else { c.font = { name: FONT, size: 10, color: { argb: 'FF' + C.muted } }; }
      c.alignment = { vertical: 'middle', horizontal: hAlign, readingOrder: rtl ? 'rtl' : 'ltr' };
    }
    function isNum(v) { return typeof v === 'number' && isFinite(v); }
    function asNum(v) {
      if (isNum(v)) return v;
      if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return Number(v);
      return null;
    }
    /** cols: [{ h, money, dec1, wrap (fixed width), num }]; rows: arrays of values or {href, text}. */
    function writeTable(ws, r, title, cols, rows, totals) {
      const n = cols.length;
      ws.mergeCells(r, 1, r, n);
      const tc = ws.getCell(r, 1);
      tc.value = title;
      tc.font = { name: FONT, size: 12, bold: true, color: { argb: 'FF' + C.band } };
      tc.fill = fill(C.title);
      tc.border = box;
      tc.alignment = { vertical: 'middle', horizontal: hAlign, readingOrder: rtl ? 'rtl' : 'ltr' };
      ws.getRow(r).height = 22;
      r++;
      const headRow = r;
      cols.forEach((col, i) => {
        const c = ws.getCell(r, i + 1);
        c.value = col.h;
        c.font = { name: FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        c.fill = fill(C.head);
        c.border = box;
        c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true, readingOrder: rtl ? 'rtl' : 'ltr' };
        track(ws, i + 1, String(col.h).length > 22 ? String(col.h).substring(0, 22) : col.h, col.wrap);
      });
      ws.getRow(r).height = 32;
      r++;
      if (!rows.length) {
        ws.mergeCells(r, 1, r, n);
        const e = ws.getCell(r, 1);
        e.value = T.none;
        e.font = { name: FONT, size: 10, italic: true, color: { argb: 'FF' + C.muted } };
        e.border = box;
        e.alignment = { horizontal: hAlign, readingOrder: rtl ? 'rtl' : 'ltr' };
        r++;
      }
      const firstData = r;
      rows.forEach((row, ri) => {
        cols.forEach((col, i) => {
          const v = row[i];
          const c = ws.getCell(r, i + 1);
          const font = { name: FONT, size: 10 };
          if (v && typeof v === 'object' && v.href) {
            c.value = { text: String(v.text || v.href), hyperlink: String(v.href) };
            font.color = { argb: 'FF' + C.link };
            font.underline = true;
            track(ws, i + 1, v.text || v.href, col.wrap);
          } else {
            const nv = (col.money || col.dec1 || col.num) ? asNum(v) : null;
            if (nv !== null) {
              c.value = nv;
              c.numFmt = col.money ? '#,##0.000' : (col.dec1 ? '0.0' : '0');
              track(ws, i + 1, col.money ? nv.toFixed(3) : String(nv), col.wrap);
            } else {
              c.value = v === undefined || v === null ? '' : v;
              track(ws, i + 1, c.value, col.wrap);
            }
          }
          c.font = font;
          c.border = box;
          if (ri % 2 === 1) c.fill = fill(C.zebra);
          c.alignment = { vertical: 'top', horizontal: isNum(c.value) || col.ltr ? 'center' : hAlign, wrapText: true, readingOrder: rtl && !col.ltr ? 'rtl' : 'ltr' };
        });
        ws._fw.dataRows.push(r);
        r++;
      });
      const lastData = r - 1;
      if (totals && rows.length) {
        cols.forEach((col, i) => {
          const c = ws.getCell(r, i + 1);
          let v = '';
          if (i === 0) v = totals.label;
          else if (totals.sum && totals.sum.indexOf(i) !== -1) {
            v = rows.reduce((a, row) => a + (asNum(row[i]) || 0), 0);
            c.numFmt = col.money ? '#,##0.000' : '0';
          }
          c.value = v;
          c.font = { name: FONT, size: 10, bold: true };
          c.fill = fill(C.total);
          c.border = { top: { style: 'medium', color: { argb: 'FF' + C.head } }, left: thin, right: thin, bottom: { style: 'medium', color: { argb: 'FF' + C.head } } };
          c.alignment = { vertical: 'middle', horizontal: isNum(v) ? 'center' : hAlign, readingOrder: rtl ? 'rtl' : 'ltr' };
        });
        ws.getRow(r).height = 20;
        r++;
      }
      return { next: r + 1, headRow, firstData, lastData };
    }
    function finish(ws) {
      const fw = ws._fw;
      for (let c = 1; c <= fw.maxCols; c++) {
        ws.getColumn(c).width = fw.fixed[c] ? fw.fixed[c] : Math.min(42, Math.max(10, (fw.widths[c] || 0) + 3));
      }
      fw.dataRows.forEach((r) => {
        let lines = 1;
        ws.getRow(r).eachCell((cell, col) => {
          const v = cell.value && typeof cell.value === 'object' && cell.value.text !== undefined ? cell.value.text : cell.value;
          const w = Math.max(4, (ws.getColumn(col).width || 10) - 1);
          const l = String(v === undefined || v === null ? '' : v).split('\n').reduce((a, s) => a + Math.max(1, Math.ceil(s.length / w)), 0);
          lines = Math.max(lines, l);
        });
        if (lines > 1) ws.getRow(r).height = Math.min(409, lines * 14 + 4);
      });
    }

    // ---- v76: the finance report, one sheet: a summary of three lines, then every request with its status
    if (pay && pay.kind === 'fin') {
      const ws = newSheet(T.finSheet);
      const NC = 11;
      band(ws, 1, 'Flare Fitness', NC, 'band');
      band(ws, 2, pay.title, NC, 'sub');
      band(ws, 3, `${T.asOf} ${pay.today} · ${T.finScope}`, NC, 'muted');
      const SF = { paid: 'DCFCE7', ready: 'DBEAFE', wait: 'FEF3C7', run: 'E5E7EB', tot: 'CFE0F0' };
      const SC = { paid: '166534', ready: '1E40AF', wait: '92400E', run: '374151', tot: '0F2B46' };
      const sRes = writeTable(ws, 5, T.finSummary, [{ h: T.finState }, { h: T.finCount, num: true }, { h: T.finAmount, money: true }], finSummary(pay.rows, lang));
      ['paid', 'tot', 'ready', 'run', 'wait', 'wait'].forEach((k, i) => {
        const c = ws.getCell(sRes.firstData + i, 1); c.fill = fill(SF[k]); c.font = { name: FONT, size: 10, bold: true, color: { argb: 'FF' + SC[k] } };
        if (i >= 2 && i <= 4) c.alignment = Object.assign({}, c.alignment || {}, { indent: 2 });
        if (k === 'tot') [2, 3].forEach((cc) => { const x = ws.getCell(sRes.firstData + i, cc); x.fill = fill(SF.tot); x.font = { name: FONT, size: 11, bold: true, color: { argb: 'FF' + SC.tot } }; });
      });
      const cols = [{ h: T.request, ltr: true }, { h: T.branch }, { h: T.finWork, wrap: 34 }, { h: T.vendor }, { h: T.finFirst, money: true }, { h: T.finInc, money: true }, { h: T.finTotal, money: true },
        { h: T.finState }, { h: T.paidOn, ltr: true }, { h: T.invoice }, { h: T.note, wrap: 40 }];
      const rows = pay.rows.map((r) => [r.requestId, r.branch, r.description, r.vendorName, r.first, r.incCell, r.total, r.stateLabel, r.paidOn, r.inv || T.finNoInv, r.finNote]);
      const res = writeTable(ws, sRes.next, T.finSheet, cols, rows);
      pay.rows.forEach((r, i) => {
        const c = ws.getCell(res.firstData + i, 8);
        c.fill = fill(SF[r.state]);
        c.font = { name: FONT, size: 10, bold: true, color: { argb: 'FF' + SC[r.state] } };
        if (r.finNote) ws.getCell(res.firstData + i, 11).font = { name: FONT, size: 10, color: { argb: 'FFB91C1C' } };
      });
      if (rows.length) {
        ws.views = [{ rightToLeft: rtl, state: 'frozen', ySplit: res.headRow, xSplit: 1 }];
        ws.autoFilter = { from: { row: res.headRow, column: 1 }, to: { row: res.lastData, column: cols.length } };
      }
      finish(ws);
      return wb;
    }
    // ---- v60: paid or awaiting payment only, one sheet with status, technician and amount
    if (pay) {
      const pTitle = pay.kind === 'paid' ? T.paidSheet : T.pendingSheet;
      const ws = newSheet(pTitle);
      const total = pay.rows.reduce((a, row) => a + (Number(row.amount) || 0), 0);
      band(ws, 1, 'Flare Fitness', 9, 'band');
      band(ws, 2, pay.title, 9, 'sub');
      band(ws, 3, `${T.requests}: ${pay.rows.length}    |    ${T.total}: ${num3(total)} ${T.kwdWord}    |    ${T.generated}: ${pay.today}`, 9, 'muted');
      const pCols = [{ h: T.request }, { h: T.branch }, { h: T.item, wrap: 40 }, { h: T.category }, { h: T.tech }, { h: T.status }, { h: T.amount, money: true }, { h: T.pdActual, money: true }, { h: T.note, wrap: 40 }, { h: T.approvedOn },
        pay.kind === 'paid' ? { h: T.paidOn } : { h: T.waitDays, num: true }];
      const pRows = pay.rows.map((row) => [row.requestId, row.branch, row.description, row.category, row.tech, row.status, row.amount, actualOf(row), costNote(row, lang), row.approvedOn,
        pay.kind === 'paid' ? row.paidOn : row.waitDays]);
      const res = writeTable(ws, 5, pTitle, pCols, pRows, { label: `${T.total} (${pRows.length})`, sum: [6] });
      if (pRows.length) {
        ws.views = [{ rightToLeft: rtl, state: 'frozen', ySplit: res.headRow, xSplit: 1 }];
        ws.autoFilter = { from: { row: res.headRow, column: 1 }, to: { row: res.lastData, column: pCols.length } };
      }
      finish(ws);
      return wb;
    }

    // ---- Summary sheet: the overview tables
    const sum = newSheet(T.summary);
    band(sum, 1, 'Flare Fitness', 8, 'band');
    band(sum, 2, periodTitle(rep, lang), 8, 'sub');
    band(sum, 3, `${T.generated}: ${day(rep.generatedAt)}`, 8, 'muted');
    let r = 5;
    const totalTitles = [T.byBranch, T.branchCompare, T.monthByMonth, T.fixed, T.invoices, T.byCategory];
    reportTables(rep, lang, false).forEach((tb, ti) => {
      const cols = tb.headers.map((h) => ({ h: h || (ti === 0 ? '' : h), money: MONEY.indexOf(h) !== -1, dec1: h === T.avgClose, num: h !== T.vendorPhone && h !== T.request, ltr: h === T.vendorPhone }));
      if (ti === 0) { cols[0].h = T.summary; cols[1].h = ''; cols[1].money = false; }
      const rows = ti === 0
        ? tb.rows.map((row) => [row[0], MONEY.indexOf(row[0]) !== -1 ? { money: true, v: row[1] } : row[1]])
        : tb.rows;
      let totals = null;
      if (totalTitles.indexOf(tb.title) !== -1) {
        const sumCols = [];
        tb.headers.forEach((h, i) => { if (i > 0 && h !== T.avgClose && tb.rows.some((row) => asNum(row[i]) !== null) && (MONEY.indexOf(h) !== -1 || tb.title !== T.invoices)) sumCols.push(i); });
        totals = { label: T.total, sum: sumCols };
      }
      if (ti === 0) {
        // two-column key/value block; money values get 3 decimals
        const res = writeTable(sum, r, tb.title, [{ h: T.summary }, { h: '', num: true }], rows.map((row) => [row[0], row[1] && row[1].money ? row[1].v : row[1]]));
        rows.forEach((row, i) => { if (row[1] && row[1].money) { const c = sum.getCell(res.firstData + i, 2); if (isNum(c.value)) c.numFmt = '#,##0.000'; } });
        r = res.next;
        return;
      }
      r = writeTable(sum, r, tb.title, cols, rows, totals).next;
    });
    finish(sum);

    // ---- One sheet per branch: its requests (with totals) and its quotations
    const details = rep.details || [];
    const order = [];
    const groups = {};
    (rep.branches || []).forEach((b) => { groups[b.branchId] = { info: b, items: [], quotes: [] }; order.push(b.branchId); });
    details.forEach((d) => {
      if (!groups[d.branchId]) { groups[d.branchId] = { info: { branchId: d.branchId, nameAr: d.branchNameAr, nameEn: d.branchNameEn }, items: [], quotes: [] }; order.push(d.branchId); }
      groups[d.branchId].items.push(d);
    });
    (rep.quotations || []).forEach((q) => {
      let id = q.branchId;
      if (!id || !groups[id]) id = order.find((k) => nm(groups[k].info, 'name', lang) === nm(q, 'branchName', lang));
      if (id && groups[id]) groups[id].quotes.push(q);
    });
    const reqCols = [
      { h: T.request }, { h: T.openedOn }, { h: T.item, wrap: 34 }, { h: T.category }, { h: T.requestedBy }, { h: T.tech }, { h: T.status },
      { h: T.vendor }, { h: T.vendorPhone, ltr: true }, { h: T.approvedBy }, { h: T.approvedOn }, { h: T.amount, money: true }, { h: T.paidAmount, money: true },
      { h: T.pdActual, money: true }, { h: T.note, wrap: 40 }, { h: T.paidOn }, { h: T.invoice }, { h: T.before, wrap: 40 }, { h: T.after, wrap: 40 }, { h: T.stepsCol, wrap: 55 }
    ];
    const photos = (list) => {
      const urls = (list || []).map((p) => p && (p.viewUrl || p.thumbUrl)).filter(Boolean);
      return urls.length ? { href: urls[0], text: urls.join('\n') } : '';
    };
    order.forEach((id) => {
      const g = groups[id];
      if (!g.items.length && !g.quotes.length) return;
      if (rep.period.branchId && id !== rep.period.branchId) return;
      const bName = nm(g.info, 'name', lang) || id;
      const ws = newSheet(bName);
      const open = g.items.filter((d) => CLOSED_STATUSES.indexOf(d.status) < 0).length;
      band(ws, 1, `Flare Fitness — ${bName}`, 10, 'band');
      band(ws, 2, periodTitle(rep, lang), 10, 'sub');
      band(ws, 3, `${T.requests}: ${g.items.length}    |    ${T.fOpen}: ${open}    |    ${T.approvedCost}: ${num3(g.info.approvedCost)}    |    ${T.paidCost}: ${num3(g.info.paidCost)}`, 10, 'muted');
      const rows = g.items.map((d) => [
        d.requestId, day(d.createdAt), (d.equipment ? d.equipment + ' — ' : '') + (d.description || ''), nm(d, 'categoryName', lang),
        nm(d, 'createdBy', lang), lang === 'ar' ? d.techNamesAr : d.techNamesEn, T.statuses[d.status] || d.status,
        d.vendorName || '', d.vendorPhone || '', nm(d, 'approvedBy', lang), day(d.approvedAt), d.approvedAmount || '',
        d.paymentStatus === 'Paid' ? d.paidAmount : (T.pay[d.paymentStatus] || ''), actualOf(d), costNote(d, lang), day(d.paymentDate),
        d.invoice && d.invoice.viewUrl ? { href: d.invoice.viewUrl, text: T.open } : '',
        photos(d.beforePhotos), photos(d.afterPhotos),
        (d.steps || []).map((st) => `${day(st.at)} — ${stepLabel(st, T)} (${nm(st, 'by', lang)})${st.note ? ': ' + st.note : ''}`).join('\n')
      ]);
      const res = writeTable(ws, 5, T.details, reqCols, rows, { label: `${T.total} (${g.items.length})`, sum: [11, 12] });
      if (rows.length) {
        ws.views = [{ rightToLeft: rtl, state: 'frozen', ySplit: res.headRow, xSplit: 1 }];
        ws.autoFilter = { from: { row: res.headRow, column: 1 }, to: { row: res.lastData, column: reqCols.length } };
      }
      if (g.quotes.length) {
        writeTable(ws, res.next, T.quotes, [{ h: T.request }, { h: T.vendor }, { h: T.vendorPhone, ltr: true }, { h: T.amount, money: true }, { h: T.status }, { h: T.reason, wrap: 34 }, { h: T.when }],
          g.quotes.map((q) => [q.requestId, q.vendorName, q.vendorPhone || '', q.amountKwd,
            q.status === 'Accepted' ? T.accepted : (q.status === 'Rejected' ? T.rejected : T.pending), q.rejectionReason || '', day(q.createdAt)]));
      }
      finish(ws);
    });
    return wb;
  }

  // ---- v60: the whole Excel in the picked language, typed text included (the server translates it and keeps it for 6 hours).
  const TR_BI = /^(Assigned automatically[^/]*|Invoice photo added|Invoice photo replaced|Actual cost [^/]*|More quotations requested|Price difference [^/]*|Paid from [^/]*) \/ (.+)$/s;
  const TR_AR = [
    [/^SLA reminder sent after (\d+)h \(limit (\d+)h\)\.?$/, 'تذكير بالتأخير بعد $1 ساعة (الحد $2 ساعة)'],
    [/^Recommended: (.+) \(([\d.]+) (?:KWD|د\.ك)\)$/, 'ترشيح: $1 ($2 د.ك)'],
    [/^Assigned (\d+) technician\(s\)$/, 'تكليف $1 فني'],
    [/^Inspection started$/, 'بدأت المعاينة'],
    [/^Inspection notes saved$/, 'حُفظت ملاحظات المعاينة'],
    [/^Note saved$/, 'حُفظت ملاحظة'],
    [/^Approved \(([\d.]+) (?:KWD|د\.ك)\)\s*(.*)$/s, 'موافقة ($1 د.ك) $2'],
    [/^Rejected: (.*)$/s, 'رفض: $1'],
    [/^Revision Requested: (.*)$/s, 'طلب تعديل: $1'],
    [/^Payment logged: ([\d.]+) (?:KWD|د\.ك) on (.+)$/, 'تسجيل دفع $1 د.ك بتاريخ $2'],
    [/^Automatically closed after auto-confirmation\.?$/, 'أُغلق تلقائياً بعد التأكيد التلقائي'],
    [/^Auto-confirmed after (\d+) days without branch action\.?$/, 'تأكيد تلقائي بعد $1 أيام دون رد الفرع'],
    [/^Auto-confirmed after (\d+) hours without branch action\.?$/, 'تأكيد تلقائي بعد $1 ساعة دون رد الفرع'], // v82
    [/^Internal repair \(no purchase required\)$/, 'إصلاح داخلي بدون تكلفة'],
    [/^Work completed with after photo\(s\)$/, 'انتهى العمل مع صورة بعد الإصلاح'],
    [/^Sent to GS Review$/, 'أُرسل لمراجعة الخدمات العامة'],
    [/^New quote$/, 'عرض سعر جديد'],
    [/^Branch confirmed completion$/, 'أكد الفرع انتهاء العمل'],
    [/^Request closed$/, 'أُغلق الطلب']
  ];
  const TR_PAIRS = [['Same quote sent back for approval', 'نفس عرض السعر رجع للموافقة'], ['Request edited by the sender', 'عدّل صاحب الطلب الطلب'], ['Price difference rejected', 'تم رفض فرق السعر'],
    ['No changes', 'بدون تغيير'], ['Items', 'البنود'], ['Vendor', 'المورد'], ['Attachment', 'المرفق'], ['Photos', 'الصور'], ['Amount', 'المبلغ'], ['Description', 'الوصف'],
    ['Warranty', 'الضمان'], ['Phone', 'الهاتف'], ['Priority', 'الأولوية'], ['Status', 'الحالة'], ['was', 'كان']];
  function trLocal(s, lang) {
    s = String(s === undefined || s === null ? '' : s);
    TR_PAIRS.forEach(([en, ar]) => { s = s.split(`${en} / ${ar}`).join(lang === 'ar' ? ar : en); });
    s = lang === 'ar' ? s.replace(/(\d) KWD\b/g, '$1 د.ك') : s.replace(/(\d) د\.ك/g, '$1 KWD');
    const bi = s.match(TR_BI);
    if (bi) {
      if (lang === 'ar') return bi[2];
      const dash = bi[2].indexOf(' — ');
      return bi[1] + (dash !== -1 ? bi[2].substring(dash) : '');
    }
    if (lang === 'ar') { for (const [re, to] of TR_AR) if (re.test(s)) return s.replace(re, to); }
    return s;
  }
  function needsTr(s, lang) { return lang === 'ar' ? /[A-Za-z]{2,}/.test(s) : /[\u0600-\u06FF]/.test(s); }
  const TR_FIELDS = ['description', 'equipment', 'vendorName', 'ownerNote', 'itemsSummary', 'rejectionReason', 'reason', 'note', 'label'];
  // v62: names stay names, system words stay apart from typed text, and hand-checked translations kept on the server come first.
  const trRe = (l) => l.map(([p, r]) => [new RegExp(p, 'g'), r]);
  const TR_PRE = { en: trRe([["(?<![\\u0600-\\u06FF])(ال)?لكر(?![\\u0600-\\u06FF])", "اللوكر"], ["نيلون", "نيون"], ["برفايل", "بروفايل"], ["الكروس فت", "الكروسفت"]]), ar: trRe([["\\bTails\\b", "Tiles"], ["\\bSteem\\b", "Steam"]]) };
  const TR_POST = { en: trRe([["\\blacquer\\b", "locker"], ["\\bLacquer\\b", "Locker"], ["\\b[Mm]acro (logo|menu|acrylic)", "Macro $1"], ["\\b[Ll]ate?x? pull[- ]down\\b", "lat pull-down"], ["\\bcross[- ]?(pitched|section|fit)\\b", "CrossFit"], ["\\bPravel\\b", "profile"], ["\\b[Rr]ocket\\b", "grinder"], ["\\bparchment\\b", "rack"], ["\\b[Nn]ylon (light|sign|ad)", "neon $1"]]), ar: trRe([["مصراع الكاميرا", "الشتر"], ["مصراع", "شتر"], ["سحب متأخر", "Lat Pull Down"], ["آلة صيد الذباب الصدري", "جهاز Chest Fly"], ["صيد الذباب", "Chest Fly"]]) };
  const TR_WORDS_AR = { Other: 'أخرى', Vendor: 'المورد', Amount: 'المبلغ', Items: 'البنود', Phone: 'الهاتف', Attachment: 'المرفق', Warranty: 'الضمان', Description: 'الوصف' };
  const TR_HEAD = {
    en: /^(Rejected: |Revision Requested: |Approved \([\d.]+ KWD\)\.? ?|Rejected quotation \([^)]*\): |More quotations requested — |Actual cost [^—]+ — |Description \(was: )([\s\S]*?)(\)?)$/,
    ar: /^(رفض: |طلب تعديل: |موافقة \([\d.]+ د\.ك\)\.? ?|عرض سعر مرفوض \([^)]*\): |مطلوب عروض أسعار إضافية — |تمت إضافة صورة الفاتورة — |التكلفة الفعلية [^—]+ — |الوصف \(كان: )([\s\S]*?)(\)?)$/
  };
  const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** Pieces of one text: { t } is final, { n } is a name, { m } may need the machine. */
  function trPieces(s, lang, nameRe, names) {
    if (names.has(s.trim())) return [{ n: s.trim() }];
    if (lang === 'ar' && /^ST-\d{4}-\d{4}( — |$)/.test(s)) return [{ t: s }];
    const head = s.match(TR_HEAD[lang]);
    if (head && head[2]) {
      const tail = /\((was|كان): $/.test(head[1]) ? head[3] : '';
      const body = tail ? head[2] : head[2] + head[3];
      return [{ t: head[1] }].concat(trPieces(body, lang, nameRe, names), tail ? [{ t: tail }] : []);
    }
    const out = [];
    const plain = (seg) => {
      seg.split(/( — )/).forEach((part) => {
        if (!part) return;
        let g = part;
        if (lang === 'ar') g = g.replace(/\b(Other|Vendor|Amount|Items|Phone|Attachment|Warranty|Description)\b/g, (w) => TR_WORDS_AR[w]);
        if (!needsTr(g, lang)) { out.push({ t: g }); return; }
        const lead = (part.match(/^\s*/) || [''])[0];
        const trail = (part.match(/\s*$/) || [''])[0];
        if (lead) out.push({ t: lead });
        out.push({ m: part.trim() });
        if (trail) out.push({ t: trail });
      });
    };
    let last = 0;
    if (nameRe) {
      nameRe.lastIndex = 0;
      let m;
      while ((m = nameRe.exec(s))) {
        const at = m.index + m[1].length;
        plain(s.slice(last, at));
        out.push({ n: m[2] });
        last = at + m[2].length;
        if (m[0].length === 0) nameRe.lastIndex++;
      }
    }
    plain(s.slice(last));
    return out;
  }
  function trPre(x, lang) { TR_PRE[lang].forEach(([re, to]) => { x = x.replace(re, to); }); return x; }
  function trPost(x, lang) { TR_POST[lang].forEach(([re, to]) => { x = x.replace(re, to); }); return x; }
  /** A copy of the report (or of the payment rows) with every typed text in the picked language. */
  async function translateForExport(obj, lang) {
    const copy = JSON.parse(JSON.stringify(obj));
    const slots = [];
    const names = new Set();
    (function walk(o) {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach((k) => {
        const v = o[k];
        if (typeof v === 'string') {
          if (k === 'vendorName' && v.trim()) names.add(v.trim());
          if (TR_FIELDS.indexOf(k) !== -1 && v.trim()) { o[k] = trLocal(v, lang); slots.push([o, k]); }
        } else if (v && typeof v === 'object') walk(v);
      });
    })(copy);
    const nm = [...names].sort((a, b) => b.length - a.length).map(escRe).join('|');
    const nameRe = nm ? new RegExp(`(^|: |\\(|→ )(${nm})(?=$| — | \\(|\\)| →| -)`, 'g') : null;
    const pieced = slots.map(([o, k]) => trPieces(o[k], lang, nameRe, names));
    // 1) the hand-checked list on the server (whole texts, parts and names)
    let fixed = {};
    let nameMap = {};
    const ask = [...new Set(slots.map(([o, k]) => o[k]).concat(...pieced.map((ps) => ps.filter((p) => p.m).map((p) => p.m))))];
    try {
      const fx = await API.call('translateFixed', { target: lang, texts: ask, names: [...names] });
      fixed = (fx && fx.fixed) || {};
      nameMap = (fx && fx.names) || {};
    } catch (e) { /* older server: machine only */ }
    // 2) the machine for the rest
    const want = [...new Set([].concat(...slots.map(([o, k], i) => (fixed[o[k]] !== undefined ? [] : pieced[i].filter((p) => p.m && fixed[p.m] === undefined).map((p) => trPre(p.m, lang))))))];
    const map = {};
    let failed = 0;
    for (let i = 0; i < want.length; i += 300) {
      const part = want.slice(i, i + 300);
      try {
        const res = await API.call('translateTexts', { target: lang, texts: part });
        Object.assign(map, (res && res.map) || {});
        failed += Number((res && res.failed) || 0);
      } catch (e) { failed += part.length; }
    }
    slots.forEach(([o, k], i) => {
      if (fixed[o[k]] !== undefined) { o[k] = fixed[o[k]]; return; }
      o[k] = pieced[i].map((p) => {
        if (p.n !== undefined) return lang === 'en' && nameMap[p.n] ? nameMap[p.n] : p.n;
        if (p.m === undefined) return p.t;
        if (fixed[p.m] !== undefined) return fixed[p.m];
        const src = trPre(p.m, lang);
        return map[src] ? trPost(map[src], lang) : p.m;
      }).join('');
    });
    return { data: copy, failed };
  }
  function kwDayOf(v) {
    const s = String(v || '');
    if (!s) return '';
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return s.substring(0, 10);
    return new Date(dt.getTime() + 3 * 3600000).toISOString().substring(0, 10);
  }
  /** The same requests as the dashboard's paid and awaiting-payment boxes; paid ones by payment day inside the report's period. */
  function payRowsFor(kind, rep, lang) {
    const T = REP[lang];
    const p = rep.period;
    const ym = p.type === 'month' ? `${p.year}-${String(p.month).padStart(2, '0')}` : '';
    const inPeriod = (v) => {
      const d = kwDayOf(v);
      if (!d) return false;
      if (p.type === 'range') return d >= p.from && d <= p.to;
      if (p.type === 'year') return d.substring(0, 4) === String(p.year);
      return d.substring(0, 7) === ym;
    };
    let list = dashAll().filter((r) => !p.branchId || r.branchId === p.branchId);
    if (kind === 'paid') list = byPayDate(list.filter((r) => r.paymentStatus === 'Paid' && inPeriod(r.paymentDate)));
    else list = list.filter((r) => r.paymentStatus === 'Pending' && (r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && !['Cancelled', 'Rejected'].includes(r.status))
      .sort((a, b) => String(a.ownerDecisionAt || '').localeCompare(String(b.ownerDecisionAt || '')));
    const today = kwDayOf(new Date().toISOString());
    const det = {};
    (rep.details || []).forEach((d) => { det[d.requestId] = d; });
    return list.map((r) => {
      const ok = kwDayOf(r.ownerDecisionAt);
      const dd = det[r.requestId] || {};
      return {
        actualCost: actualOf(dd), costNoteAr: dd.costNoteAr || '', costNoteEn: dd.costNoteEn || '', reason: dd.costNoteAr ? (dd.reason || '') : '',
        requestId: r.requestId,
        branch: r.branch ? nm(r.branch, 'name', lang) : '',
        description: r.description || '',
        category: r.category ? nm(r.category, 'name', lang) : '',
        tech: r.chefPath && r.chefTechName ? r.chefTechName : (r.assignedTechs || []).map((t) => nm(t, 'name', lang)).join(lang === 'ar' ? '، ' : ', '),
        status: T.statuses[r.status] || r.status,
        amount: kind === 'paid' ? paidAmt(r) : (r.financeApprovedAmount !== null && r.financeApprovedAmount !== undefined && !isNaN(Number(r.financeApprovedAmount)) ? Number(r.financeApprovedAmount) : 0),
        approvedOn: ok,
        paidOn: kwDayOf(r.paymentDate),
        waitDays: ok ? Math.max(0, Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(ok + 'T00:00:00Z')) / 86400000)) : ''
      };
    });
  }
  /** v76: one finance file. Not paid: every approved request to date; paid: inside the report's period. */
  function finRowsFor(rep, lang) {
    const T = REP[lang];
    const p = rep.period;
    const ym = p.type === 'month' ? `${p.year}-${String(p.month).padStart(2, '0')}` : '';
    const inPeriod = (v) => {
      const d = kwDayOf(v);
      if (!d) return false;
      if (p.type === 'range') return d >= p.from && d <= p.to;
      if (p.type === 'year') return d.substring(0, 4) === String(p.year);
      return d.substring(0, 7) === ym;
    };
    const e = 0.0005;
    const f3 = (n) => Number(n || 0).toFixed(3);
    const numv = (v) => (v !== null && v !== undefined && v !== '' && !isNaN(Number(v)) ? Number(v) : null);
    const list = dashAll().filter((r) => !p.branchId || r.branchId === p.branchId)
      .filter((r) => (r.ownerDecision === 'Approved' || (r.chefPath && r.closedAt)) && !['Cancelled', 'Rejected'].includes(r.status))
      .filter((r) => r.paymentStatus === 'Pending' || (r.paymentStatus === 'Paid' && inPeriod(r.paymentDate)));
    const ORDER = { wait: 0, ready: 1, run: 2, paid: 3 };
    const rows = list.map((r) => {
      const pd = r.priceDiff || null;
      const amt = numv(r.financeApprovedAmount) || 0;
      const quoted = pd && numv(pd.quotedAmount) !== null ? numv(pd.quotedAmount) : amt;
      const actual = pd ? numv(pd.actualCost) : null;
      const pdSt = pd ? String(pd.status || '') : '';
      const inc = actual !== null && actual - quoted > e ? actual - quoted : 0;
      const paid = r.paymentStatus === 'Paid';
      const done = ['Completed', 'Closed', 'Confirmed'].includes(r.status) || !!r.chefPath;
      const state = paid ? 'paid' : (pdSt === 'Pending' ? 'wait' : (done ? 'ready' : 'run')); /* v77 */
      const before = pd && numv(pd.paidBefore) ? numv(pd.paidBefore) : 0;
      const notes = [];
      if (!['Completed', 'Closed', 'Confirmed'].includes(r.status) && !r.chefPath) notes.push(T.finNoteRunning);
      if (pdSt === 'Pending' && inc) notes.push(T.finNoteWait(f3(inc)));
      if (pdSt === 'Rejected' && inc) notes.push(T.finNoteRej(f3(inc)));
      if (!paid && pdSt !== 'Pending' && before > e && amt - before > e) notes.push(T.finNoteBefore(f3(before), f3(amt - before)));
      if (paid && actual !== null && amt - actual > e) notes.push(T.finNoteOver(f3(amt - actual)));
      return {
        state, ord: ORDER[state], sortDay: paid ? kwDayOf(r.paymentDate) : String(r.ownerDecisionAt || ''),
        requestId: r.requestId,
        branch: r.branch ? nm(r.branch, 'name', lang) : '',
        description: r.description || '',
        vendorName: r.vendorName || '',
        first: quoted,
        incCell: !inc ? '—' : (pdSt === 'Pending' ? `${f3(inc)} ${T.finWaitWord}` : (pdSt === 'Rejected' ? `${f3(inc)} ${T.finRejWord}` : inc)),
        incNum: inc,
        total: amt,
        toPay: state !== 'paid' ? Math.max(0, amt - before) : 0,
        stateLabel: state === 'paid' ? T.finPaid : (state === 'ready' ? T.finReady : (state === 'run' ? T.finRun : T.finWait)),
        paidOn: paid ? kwDayOf(r.paymentDate) : '',
        inv: r.invoiceUrl ? { href: r.invoiceUrl, text: T.finOpenInv } : '',
        finNote: notes.join(lang === 'ar' ? '، ' : '; ')
      };
    });
    rows.sort((a, b) => (a.ord - b.ord) || String(a.sortDay).localeCompare(String(b.sortDay)) || String(a.requestId).localeCompare(String(b.requestId)));
    return rows;
  }
  function finSummary(rows, lang) {
    const T = REP[lang];
    const pick = (s) => rows.filter((r) => r.state === s);
    const sum = (l, k) => l.reduce((a, r) => a + (Number(r[k]) || 0), 0);
    const pd = pick('paid'), rd = pick('ready'), rn = pick('run'), wt = pick('wait');
    const un = rd.concat(rn, wt);
    return [[T.finPaid, pd.length, sum(pd, 'total')], [T.finUnpaid, un.length, sum(un, 'toPay')], [T.ofReady, rd.length, sum(rd, 'toPay')],
      [T.ofRun, rn.length, sum(rn, 'toPay')], [T.ofWait, wt.length, sum(wt, 'toPay')], [T.finIncOut, wt.length, sum(wt, 'incNum')]];
  }
  function finAoa(pay, lang) {
    const T = REP[lang];
    const aoa = [['Flare Fitness'], [pay.title], [`${T.asOf} ${pay.today} · ${T.finScope}`], [], [T.finState, T.finCount, T.finAmount]];
    finSummary(pay.rows, lang).forEach((r) => aoa.push(r));
    aoa.push([], [T.request, T.branch, T.finWork, T.vendor, T.finFirst, T.finInc, T.finTotal, T.finState, T.paidOn, T.invoice, T.note]);
    pay.rows.forEach((r) => aoa.push([r.requestId, r.branch, r.description, r.vendorName, r.first, r.incCell, r.total, r.stateLabel, r.paidOn, r.inv ? r.inv.href : T.finNoInv, r.finNote]));
    return aoa;
  }
  function payTitle(kind, rep, lang, today) {
    const T = REP[lang];
    if (kind === 'paid') return `${T.paidSheet} — ${periodTitle(rep, lang)}`;
    return `${T.pendingSheet} — ${T.asOf} ${today}${branchTitle(rep, lang)}`;
  }
  function payAoa(pay, lang) {
    const T = REP[lang];
    const aoa = [['Flare Fitness'], [pay.title], [], [T.request, T.branch, T.item, T.category, T.tech, T.status, T.amount, T.pdActual, T.note, T.approvedOn, pay.kind === 'paid' ? T.paidOn : T.waitDays]];
    pay.rows.forEach((r) => aoa.push([r.requestId, r.branch, r.description, r.category, r.tech, r.status, r.amount, actualOf(r), costNote(r, lang), r.approvedOn, pay.kind === 'paid' ? r.paidOn : r.waitDays]));
    return aoa;
  }

  async function exportExcel() {
    const rep0 = ext.report;
    if (!rep0) return;
    const lang = ext.repLang === 'en' ? 'en' : 'ar';
    const kind = finFileOk() && (ext.repPay === 'fin' || ext.repPay === 'paid' || ext.repPay === 'pending') ? 'fin' : ''; // v76: one finance file; v77: not for technicians
    if (kind && role() !== 'Finance' && APP.listReady) { if (!APP.state.listComplete || APP.state.listIsFiltered) await APP.refreshRequests().catch(() => {}); await APP.listReady(); } // v79: the finance file counts from the whole list
    const btn = document.getElementById('rep-excel');
    const btnText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = I18N.t('excelPreparing'); }
    const LD = window.FLARE_LOOK && window.FLARE_LOOK.loader; // v89
    if (LD) LD.start();
    try {
      if (kind && role() === 'Finance' && !ext.dashReqs) {
        try { const r = await API.call('listDashRequests', {}); ext.dashReqs = (r && r.requests) || []; } catch (e) { /* the list below stays empty */ }
      }
      const today = kwDayOf(new Date().toISOString());
      const tr = await translateForExport(kind ? finRowsFor(rep0, lang) : rep0, lang);
      const rep = kind ? rep0 : tr.data;
      const pay = kind ? { kind, rows: tr.data, today, title: `${REP[lang].finSheet} — ${periodTitle(rep0, lang)}` } : null;
      const base = reportFileName(rep0) + (kind ? '_Finance' : '') + (lang === 'ar' ? '_AR' : '_EN');
      let done = false;
      try {
        const ExcelJS = await loadExcelJs();
        const wb = buildWorkbook(ExcelJS, rep, lang, pay);
        const buf = await wb.xlsx.writeBuffer();
        downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), base + '.xlsx');
        done = true;
      } catch (e) { /* fall through to the plain workbook */ }
      const aoa = () => (pay ? finAoa(pay, lang) : tablesToAoa(rep, lang));
      if (!done) {
        try {
          const XLSX = await loadSheetJs();
          const wb = XLSX.utils.book_new();
          const ws = XLSX.utils.aoa_to_sheet(aoa());
          ws['!cols'] = [{ wch: 30 }, { wch: 22 }, { wch: 22 }, { wch: 40 }, { wch: 16 }, { wch: 24 }, { wch: 16 }, { wch: 14 }, { wch: 14 }];
          if (lang === 'ar') ws['!views'] = [{ rightToLeft: true }];
          XLSX.utils.book_append_sheet(wb, ws, lang === 'ar' ? 'التقرير' : 'Report');
          wb.Workbook = { Views: [{ RTL: lang === 'ar' }] };
          XLSX.writeFile(wb, base + '.xlsx');
          done = true;
        } catch (e) { /* fall through to CSV */ }
      }
      if (!done) {
        // No internet for the Excel library -> a CSV that Excel opens (UTF-8 with BOM for Arabic).
        const csv = aoa().map((r) => r.map((c) => `"${String(c === undefined || c === null ? '' : (c && typeof c === 'object' && c.href ? c.href : c)).replace(/"/g, '""')}"`).join(',')).join('\r\n');
        downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), base + '.csv');
        APP.showToast(I18N.t('excelFallback'), 5000);
      }
      if (tr.failed) APP.showToast(I18N.t('trSomeFailed'), 6000);
    } finally {
      if (LD) LD.stop();
      const b = document.getElementById('rep-excel');
      if (b) { b.disabled = false; b.textContent = btnText; }
    }
  }

  async function emailReport() {
    const btn = document.getElementById('rep-email');
    btn.disabled = true;
    try {
      const res = await API.call('emailReportNow', reportPayload());
      APP.showToast(res.sent ? I18N.t('emailSent') : I18N.t(res.reason === 'NO_RECIPIENTS' ? 'emailNoRecipients' : 'emailFailed'), 5000);
    } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    btn.disabled = false;
  }

  // -------------------------------------------------------------------------
  // Admin (GS Manager)
  // -------------------------------------------------------------------------
  async function loadAdmin() {
    ext.loading = true; renderAdmin();
    try {
      const [all, list] = await Promise.all([API.call('adminGetAll', {}), API.call('listRequests', { filters: {} })]);
      all.requests = (list && list.requests) || [];
      ext.admin = all;
      ext.delPick = {};
    }
    catch (e) { APP.showToast(I18N.formatError(e.message)); }
    ext.loading = false; renderAdmin();
  }

  function userName(id) {
    const u = (ext.admin.users || []).find((x) => x.userId === id);
    return u ? nm(u, 'name') : id;
  }

  function renderAdmin() {
    if (APP.state.route !== 'admin') return;
    const a = ext.admin;
    if (!a) { root().innerHTML = loadingCard('atabs'); return; }

    let body = '';
    if (ext.adminTab === 'users' && ext.userOrder) {
      body = renderUserOrder(a);
    } else if (ext.adminTab === 'users') {
      const order = ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Technician Supervisor', 'Technician', 'Cleaning Supervisor', 'Purchasing Officer', 'Branch Responsible'];
      const users = a.customUserOrder ? a.users.slice() : a.users.slice().sort((x, y) => order.indexOf(x.role) - order.indexOf(y.role));
      body = `<button id="adm-add" class="btn btn-primary btn-block" style="margin-bottom:12px;" type="button">${esc(I18N.t('addUser'))}</button>
        <div class="st-two" style="margin-bottom:12px;"><button class="btn btn-outline" data-add-role="Cleaning Supervisor" type="button">${esc(I18N.t('addCleaner'))}</button><button class="btn btn-outline" data-add-role="Purchasing Officer" type="button">${esc(I18N.t('addBuyer'))}</button></div>
        <button id="uo-start" class="btn btn-outline btn-block" style="margin-bottom:12px;" type="button">↕️ ${esc(I18N.t('uoStart'))}</button>` +
        users.map((u) => `
          <div class="card list-card ${u.isActive ? '' : 'is-inactive'}">
            <div>
              <strong>${esc(nm(u, 'name'))}</strong>
              <div class="muted-sm">${esc(I18N.roleOf(u))}${isTechRole(u.role) && (u.cleaningBranchIds || []).length ? ' + ' + esc(I18N.tMap('roles', 'Cleaning Supervisor')) : ''}${u.jobTitle && u.role !== 'Finance' ? ' · ' + esc(I18N.tMap('jobTitles', u.jobTitle)) : ''}${(u.cleaningBranchIds || []).length ? ' · ' + a.branches.filter((b) => u.cleaningBranchIds.includes(b.branchId)).map((b) => esc(nm(b, 'name'))).join('، ') : ''}</div>
              <div class="muted-sm">${u.email ? esc(u.email) : ''}${u.email && u.phone ? ' · ' : ''}${u.phone ? esc(u.phone) : ''}</div>
              <div class="muted-sm adm-seen">🕒 ${esc(I18N.lang === 'ar' ? 'آخر دخول: ' : 'Last opened: ')}${u.lastSeenAt ? esc(APP.formatDateShort(u.lastSeenAt)) : esc(I18N.lang === 'ar' ? 'لم يُسجَّل بعد' : 'Not recorded yet')}</div>
              <div style="margin-top:4px;">
                <span class="badge ${u.hasPin ? 'pay-paid' : 'pay-pending'}">${esc(I18N.t(u.hasPin ? 'hasPin' : 'noPin'))}</span>
                ${u.isActive ? '' : `<span class="badge prio-low">${esc(I18N.t('inactive'))}</span>`}
              </div>
            </div>
            <div class="adm-u-btns">
              <button class="btn btn-outline btn-sm" data-edit-user="${esc(u.userId)}" type="button">${esc(I18N.t('edit'))}</button>
              ${u.isActive && u.userId !== (APP.state.session || {}).userId ? `<button class="btn btn-outline btn-sm" data-view-as="${esc(u.userId)}" type="button">👁 ${esc(I18N.lang === 'ar' ? 'عرض كمستخدم' : 'View as user')}</button>` : ''}
            </div>
          </div>`).join('');
    } else if (ext.adminTab === 'branches') {
      body = `<button id="adm-add" class="btn btn-primary btn-block" style="margin-bottom:12px;" type="button">${esc(I18N.t('addBranch'))}</button>` +
        a.branches.map((b) => `
          <div class="card ${b.status === 'Active' ? '' : 'is-inactive'}">
            <div class="list-row" style="border:none;padding:0;">
              <div>
                <strong>${esc(nm(b, 'name'))}</strong>
                ${b.status === 'Active' ? '' : ` <span class="badge prio-low">${esc(I18N.t('inactive'))}</span>`}
                <div class="muted-sm">📍 ${esc(b.locationText || '—')}</div>
                ${b.mapsUrl ? `<a class="muted-sm" href="${esc(b.mapsUrl)}" target="_blank" rel="noopener noreferrer">${esc(I18N.t('mapsLink'))}</a>` : ''}
              </div>
              <button class="btn btn-outline btn-sm" data-edit-branch="${esc(b.branchId)}" type="button">${esc(I18N.t('edit'))}</button>
            </div>
            <div class="resp-box">
              <div class="muted-sm" style="margin-bottom:4px;">${esc(I18N.t('responsiblesTitle'))} (${b.responsibles.length})</div>
              ${b.responsibles.length ? b.responsibles.map((r) => `
                <div class="person-row">
                  <div><strong>${esc(userName(r.userId))}</strong> <span class="badge badge-in-progress">${esc(I18N.tMap('jobTitles', r.jobTitle))}</span></div>
                  <button class="btn btn-outline btn-sm" data-remove-person="${esc(b.branchId)}|${esc(r.userId)}" type="button" title="${esc(I18N.t('removeFromBranch'))}">✕</button>
                </div>`).join('')
                : `<div class="muted-sm">${esc(I18N.t('branchPeopleNone'))}</div>`}
              <button class="btn btn-primary btn-sm btn-block" style="margin-top:10px;" data-add-person="${esc(b.branchId)}" type="button">${esc(I18N.t('addBranchPerson'))}</button>
              <button class="btn btn-outline btn-sm btn-block" style="margin-top:6px;" data-resp-branch="${esc(b.branchId)}" type="button">${esc(I18N.t('manageResponsibles'))}</button>
            </div>
          </div>`).join('');
    } else if (ext.adminTab === 'requests') {
      const reqs = a.requests || [];
      const picked = Object.keys(ext.delPick || {}).filter((k) => ext.delPick[k]);
      body = reqs.length ? `
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <button id="del-sel" class="btn btn-outline" style="flex:1;" type="button" ${picked.length ? '' : 'disabled'}>${esc(I18N.t('delSelected'))} (${picked.length})</button>
          <button id="del-all" class="btn btn-danger" style="flex:1;" type="button">${esc(I18N.t('delAll'))} (${reqs.length})</button>
        </div>` + reqs.map((r) => `
          <label class="card list-card" style="cursor:pointer;">
            <div style="display:flex;gap:10px;align-items:flex-start;">
              <input type="checkbox" data-del-pick="${esc(r.requestId)}" ${ext.delPick && ext.delPick[r.requestId] ? 'checked' : ''} style="margin-top:4px;" />
              <div>
                <strong>${esc(r.requestId)}</strong> <span class="badge">${esc(I18N.tMap('statuses', r.status))}</span>
                <div class="muted-sm">${esc(I18N.localizedName(r.branch) || '')} · ${esc(String(r.createdAt || '').substring(0, 10))}</div>
                <div class="muted-sm">${esc(String(r.description || '').substring(0, 80))}</div>
              </div>
            </div>
          </label>`).join('')
        : `<div class="card muted-sm">${esc(I18N.t('delNone'))}</div>`;
    } else if (ext.adminTab === 'settings') {
      const tol = a.settings && a.settings.priceDiffToleranceKwd !== undefined ? a.settings.priceDiffToleranceKwd : 0;
      body = `
        <div class="card">
          <h3 class="card-title">${esc(I18N.t('pdTolTitle'))}</h3>
          <div class="muted-sm" style="margin-bottom:10px;">${esc(I18N.t('pdTolHint'))}</div>
          <div class="form-group"><label class="form-label">${esc(I18N.t('pdTolLabel'))}</label><input id="tol-amt" type="number" step="0.001" min="0" inputmode="decimal" class="form-control" value="${esc(tol)}" /></div>
          <button id="tol-save" class="btn btn-primary btn-block" type="button">${esc(I18N.t('saveBtn'))}</button>
        </div>`;
    } else {
      body = `<button id="adm-add" class="btn btn-primary btn-block" style="margin-bottom:12px;" type="button">${esc(I18N.t('addCategory'))}</button>` +
        a.categories.map((c) => `
          <div class="card list-card ${c.isActive ? '' : 'is-inactive'}">
            <div><strong>${esc(nm(c, 'name'))}</strong>
              <div class="muted-sm">${esc(c.nameEn)} · ${esc(c.nameAr)}${c.isActive ? '' : ' · ' + esc(I18N.t('inactive'))}</div></div>
            <button class="btn btn-outline btn-sm" data-edit-cat="${esc(c.categoryId)}" type="button">${esc(I18N.t('edit'))}</button>
          </div>`).join('');
    }

    root().innerHTML = `
      <div class="tabs">
        <button class="tab-btn ${ext.adminTab === 'users' ? 'active' : ''}" data-atab="users">${esc(I18N.t('admUsers'))} (${a.users.length})</button>
        <button class="tab-btn ${ext.adminTab === 'branches' ? 'active' : ''}" data-atab="branches">${esc(I18N.t('admBranches'))} (${a.branches.length})</button>
        <button class="tab-btn ${ext.adminTab === 'categories' ? 'active' : ''}" data-atab="categories">${esc(I18N.t('admCategories'))} (${a.categories.length})</button>
        <button class="tab-btn ${ext.adminTab === 'requests' ? 'active' : ''}" data-atab="requests">${esc(I18N.t('admRequests'))} (${(a.requests || []).length})</button>
        <button class="tab-btn ${ext.adminTab === 'settings' ? 'active' : ''}" data-atab="settings">⚙️ ${esc(I18N.t('admSettings'))}</button>
      </div>
      ${body}
    `;

    root().querySelectorAll('[data-atab]').forEach((b) => { b.onclick = () => { ext.adminTab = b.dataset.atab; ext.userOrder = null; renderAdmin(); }; });
    const uoStart = document.getElementById('uo-start');
    if (uoStart) uoStart.onclick = () => { ext.userOrder = uoCurrentIds(a); renderAdmin(); };
    if (ext.adminTab === 'users' && ext.userOrder) bindUserOrder(a);
    const add = document.getElementById('adm-add');
    if (add) add.onclick = () => (ext.adminTab === 'users' ? openUserForm(null) : ext.adminTab === 'branches' ? openBranchForm(null) : openCategoryForm(null));
    root().querySelectorAll('[data-add-role]').forEach((b) => { b.onclick = () => openUserForm(null, b.dataset.addRole); });
    root().querySelectorAll('[data-edit-user]').forEach((b) => { b.onclick = () => openUserForm(a.users.find((u) => u.userId === b.dataset.editUser)); });
    root().querySelectorAll('[data-view-as]').forEach((b) => { b.onclick = () => APP.startViewAs(b.dataset.viewAs); });
    root().querySelectorAll('[data-edit-branch]').forEach((b) => { b.onclick = () => openBranchForm(a.branches.find((x) => x.branchId === b.dataset.editBranch)); });
    root().querySelectorAll('[data-resp-branch]').forEach((b) => { b.onclick = () => openResponsiblesForm(a.branches.find((x) => x.branchId === b.dataset.respBranch)); });
    root().querySelectorAll('[data-add-person]').forEach((b) => { b.onclick = () => openBranchPersonForm(a.branches.find((x) => x.branchId === b.dataset.addPerson)); });
    root().querySelectorAll('[data-remove-person]').forEach((b) => {
      b.onclick = () => {
        const [branchId, userId] = b.dataset.removePerson.split('|');
        const br = a.branches.find((x) => x.branchId === branchId);
        if (!window.confirm(I18N.t('removeFromBranch') + ': ' + userName(userId) + ' ؟')) return;
        submitAdmin('adminSetBranchResponsibles', { branchId, responsibles: br.responsibles.filter((r) => r.userId !== userId) });
      };
    });
    root().querySelectorAll('[data-edit-cat]').forEach((b) => { b.onclick = () => openCategoryForm(a.categories.find((x) => x.categoryId === b.dataset.editCat)); });
    root().querySelectorAll('[data-del-pick]').forEach((cb) => {
      cb.onchange = () => { ext.delPick = ext.delPick || {}; ext.delPick[cb.dataset.delPick] = cb.checked; renderAdmin(); };
    });
    const delSel = document.getElementById('del-sel');
    if (delSel) delSel.onclick = () => openDeleteRequests(Object.keys(ext.delPick || {}).filter((k) => ext.delPick[k]), false);
    const delAll = document.getElementById('del-all');
    if (delAll) delAll.onclick = () => openDeleteRequests((a.requests || []).map((r) => r.requestId), true);
    const tolSave = document.getElementById('tol-save');
    if (tolSave) tolSave.onclick = () => submitAdmin('adminSaveSettings', { priceDiffToleranceKwd: document.getElementById('tol-amt').value.trim() });
  }

  function openDeleteRequests(ids, all, onDone) {
    if (!ids.length) return;
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t('delConfirmTitle'))} (${ids.length})</h3>
      <p class="muted-sm">${esc(I18N.t('delConfirmText'))}</p>
      <div class="muted-sm" dir="ltr" style="margin:8px 0;">${ids.map(esc).join(', ')}</div>
      ${field('del-type', I18N.t('delTypeHint'), '', 'dir="ltr" autocomplete="off"')}
      <div style="display:flex;gap:8px;margin-top:6px;">
        <button id="frm-save" class="btn btn-danger" style="flex:1;" type="button" disabled>${esc(I18N.t('delConfirmBtn'))}</button>
        <button id="frm-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button></div>
    `);
    const input = document.getElementById('del-type');
    const go = document.getElementById('frm-save');
    input.oninput = () => { go.disabled = input.value.trim().toUpperCase() !== 'DELETE'; };
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    go.onclick = async () => {
      go.disabled = true;
      try {
        await API.call('adminDeleteRequests', all ? { all: true, confirmText: input.value.trim() } : { requestIds: ids, confirmText: input.value.trim() });
        APP.closeModal();
        APP.showToast(I18N.t('delDone'));
        if (onDone) onDone();
        else await loadAdmin();
        APP.refreshRequests();
      } catch (e) {
        APP.showToast(I18N.formatError(e.message), 4500);
        go.disabled = false;
      }
    };
  }

  function field(id, label, value, attrs) {
    return `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label>
      <input id="${id}" class="form-control" value="${esc(value === undefined || value === null ? '' : value)}" ${attrs || ''} /></div>`;
  }
  function formButtons() {
    return `<div style="display:flex;gap:8px;margin-top:6px;">
      <button id="frm-save" class="btn btn-primary" style="flex:1;" type="button">${esc(I18N.t('save'))}</button>
      <button id="frm-cancel" class="btn btn-outline" type="button">${esc(I18N.t('cancel'))}</button></div>`;
  }
  function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }

  // ---- user order (GS Manager): drag by the handle or use the arrows, then save
  const UO_ROLE_ORDER = ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Technician Supervisor', 'Technician', 'Cleaning Supervisor', 'Purchasing Officer', 'Branch Responsible'];
  function uoCurrentIds(a) {
    const list = a.customUserOrder ? a.users.slice() : a.users.slice().sort((x, y) => UO_ROLE_ORDER.indexOf(x.role) - UO_ROLE_ORDER.indexOf(y.role));
    return list.map((u) => u.userId);
  }
  function renderUserOrder(a) {
    const byId = {};
    a.users.forEach((u) => { byId[u.userId] = u; });
    const ids = ext.userOrder.filter((id) => byId[id]);
    a.users.forEach((u) => { if (ids.indexOf(u.userId) === -1) ids.push(u.userId); });
    ext.userOrder = ids;
    const n = ids.length;
    const rows = ids.map((id, i) => {
      const u = byId[id];
      return `<div class="card uo-row ${u.isActive ? '' : 'is-inactive'}" data-uo="${esc(id)}">
          <span class="uo-handle" data-uo-handle="${esc(id)}" title="${esc(I18N.t('uoDrag'))}" aria-label="${esc(I18N.t('uoDrag'))}">☰</span>
          <span class="uo-num">${i + 1}</span>
          <div class="uo-name"><strong>${esc(nm(u, 'name'))}</strong><div class="muted-sm">${esc(I18N.tMap('roles', u.role))}${u.isActive ? '' : ' · ' + esc(I18N.t('inactive'))}</div></div>
          <button class="btn btn-outline btn-sm uo-btn" data-uo-up="${esc(id)}" type="button" aria-label="${esc(I18N.t('uoUp'))}" ${i === 0 ? 'disabled' : ''}>▲</button>
          <button class="btn btn-outline btn-sm uo-btn" data-uo-down="${esc(id)}" type="button" aria-label="${esc(I18N.t('uoDown'))}" ${i === n - 1 ? 'disabled' : ''}>▼</button>
        </div>`;
    }).join('');
    return `<div class="card muted-sm" style="margin-bottom:12px;">${esc(I18N.t('uoHint'))}</div>
      <div id="uo-list">${rows}</div>
      <div class="uo-bar st-two"><button id="uo-save" class="btn btn-primary" type="button">${esc(I18N.t('uoSave'))}</button><button id="uo-cancel" class="btn btn-outline" type="button">${esc(I18N.t('uoCancel'))}</button></div>`;
  }
  function uoMove(id, step) {
    const ids = ext.userOrder;
    const i = ids.indexOf(id);
    const j = i + step;
    if (i < 0 || j < 0 || j >= ids.length) return;
    ids.splice(i, 1);
    ids.splice(j, 0, id);
    renderAdmin();
    const row = Array.prototype.slice.call(root().querySelectorAll('[data-uo]')).find((r) => r.dataset.uo === id);
    if (row) {
      row.classList.add('uo-moved');
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    }
  }
  function uoDrag(handle, ev) {
    const row = handle.closest('[data-uo]');
    const list = document.getElementById('uo-list');
    if (!row || !list) return;
    if (ev.button !== undefined && ev.button > 0) return;
    ev.preventDefault();
    row.classList.add('uo-drag');
    try { handle.setPointerCapture(ev.pointerId); } catch (e) { /* older browsers */ }
    let lastY = ev.clientY;
    const place = (y) => {
      const rows = Array.prototype.slice.call(list.querySelectorAll('[data-uo]'));
      const others = rows.filter((r) => r !== row);
      if (!others.length) return;
      if (y < others[0].getBoundingClientRect().top) { list.insertBefore(row, others[0]); return; }
      const lastB = others[others.length - 1].getBoundingClientRect();
      if (y > lastB.bottom) { list.appendChild(row); return; }
      for (const r of rows) {
        if (r === row) continue;
        const b = r.getBoundingClientRect();
        if (y >= b.top && y <= b.bottom) {
          if (y < b.top + b.height / 2) list.insertBefore(row, r);
          else list.insertBefore(row, r.nextSibling);
          break;
        }
      }
    };
    const timer = setInterval(() => {
      const h = window.innerHeight || 700;
      if (lastY < 90) window.scrollBy(0, -14);
      else if (lastY > h - 150) window.scrollBy(0, 14);
      else return;
      place(lastY);
    }, 30);
    const move = (e) => { lastY = e.clientY; place(lastY); };
    const end = () => {
      clearInterval(timer);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      row.classList.remove('uo-drag');
      ext.userOrder = Array.prototype.slice.call(list.querySelectorAll('[data-uo]')).map((r) => r.dataset.uo);
      renderAdmin();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }
  function bindUserOrder(a) {
    root().querySelectorAll('[data-uo-up]').forEach((b) => { b.onclick = () => uoMove(b.dataset.uoUp, -1); });
    root().querySelectorAll('[data-uo-down]').forEach((b) => { b.onclick = () => uoMove(b.dataset.uoDown, 1); });
    root().querySelectorAll('[data-uo-handle]').forEach((h) => { h.onpointerdown = (ev) => uoDrag(h, ev); });
    const cancel = document.getElementById('uo-cancel');
    if (cancel) cancel.onclick = () => { ext.userOrder = null; renderAdmin(); };
    const save = document.getElementById('uo-save');
    if (save) save.onclick = async () => {
      save.disabled = true;
      try {
        await API.call('adminSaveUserOrder', { userIds: ext.userOrder.slice() });
        ext.userOrder = null;
        APP.showToast(I18N.t('uoSaved'));
        await loadAdmin();
      } catch (e) {
        APP.showToast(I18N.formatError(e.message), 4500);
        save.disabled = false;
      }
    };
  }

  async function submitAdmin(action, payload) {
    const btn = document.getElementById('frm-save');
    if (btn) btn.disabled = true;
    try {
      await API.call(action, payload);
      APP.closeModal();
      APP.showToast(I18N.t('saved'));
      await loadAdmin();
      APP.refreshRequests();
    } catch (e) {
      APP.showToast(I18N.formatError(e.message), 4500);
      if (btn) btn.disabled = false;
    }
  }

  const isTechRole = (r) => r === 'Technician' || r === 'Technician Supervisor';
  // v107 (Ahmed): what each admin user gets by email, ticked in their own form. Request notices stay inside the app
  // unless ticked; the annual report goes with the monthly one; the weekly report goes out on Saturday morning.
  const MAIL_ROLES = ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Accountant'];
  function mailTicksHtml(cur, isNew) {
    const ar = I18N.lang !== 'en';
    const m = cur.mail || { n: false, m: isNew, w: false };
    const T = ar ? { h: 'ما يصله بالبريد الإلكتروني', none: 'لا يوجد بريد لهذا المستخدم بعد. اكتب بريده في الحقل أعلاه ليصله ما تختاره.', n: 'تنبيهات الطلبات', m: 'التقرير الشهري (ومعه السنوي)', w: 'التقرير الأسبوعي (كل سبت صباحًا)' }
      : { h: 'What this user gets by email', none: 'This user has no email yet. Type it above so the ticked emails reach them.', n: 'Request notifications', m: 'Monthly report (with the annual one)', w: 'Weekly report (Saturday morning)' };
    return `<div class="form-group mail-ticks" id="u-mail-wrap"><div class="form-label">✉️ ${esc(T.h)}</div>
        <div class="alert alert-warning mail-none" id="u-mail-none" style="margin:0 0 8px;padding:8px 12px;font-size:13px;">${esc(T.none)}</div>
        <label class="check-row"><input id="u-mail-n" type="checkbox" ${m.n ? 'checked' : ''} /> ${esc(T.n)}</label>
        <label class="check-row"><input id="u-mail-m" type="checkbox" ${m.m ? 'checked' : ''} /> ${esc(T.m)}</label>
        <label class="check-row"><input id="u-mail-w" type="checkbox" ${m.w ? 'checked' : ''} /> ${esc(T.w)}</label>
      </div>`;
  }
  function openUserForm(u, role) {
    const a = ext.admin;
    const cur = u || { role: role || 'Branch Responsible', jobTitle: 'Branch Manager', isActive: true };
    // An accountant is saved as Finance with the title Accountant: the same rights, another name for the job.
    const isAcc = (x) => x.role === 'Finance' && x.jobTitle === 'Accountant';
    const roles = a.roles.flatMap((r) => (r === 'Finance' ? [r, 'Accountant'] : [r]));
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t(u ? 'edit' : 'addUser'))}</h3>
      ${field('u-nameAr', I18N.t('nameAr'), cur.nameAr, 'dir="rtl"')}
      ${field('u-nameEn', I18N.t('nameEn'), cur.nameEn, 'dir="ltr"')}
      <div class="form-group"><label class="form-label" for="u-role">${esc(I18N.t('roleLabel'))}</label>
        <select id="u-role" class="form-control">${roles.map((r) => `<option value="${esc(r)}" ${r === (isAcc(cur) ? 'Accountant' : cur.role) ? 'selected' : ''}>${esc(I18N.tMap('roles', r))}</option>`).join('')}</select></div>
      <div class="form-group" id="u-jt-wrap"><label class="form-label" for="u-jobTitle">${esc(I18N.t('jobTitleLabel'))}</label>
        <select id="u-jobTitle" class="form-control">${a.jobTitles.map((j) => `<option value="${esc(j)}" ${j === cur.jobTitle ? 'selected' : ''}>${esc(I18N.tMap('jobTitles', j))}</option>`).join('')}</select></div>
      <label class="check-row" id="u-too-wrap"><input id="u-too" type="checkbox" ${isTechRole(cur.role) && (cur.cleaningBranchIds || []).length ? 'checked' : ''} /> ${esc(I18N.t('cleanerToo'))}</label>
      <div class="form-group" id="u-cb-wrap"><div class="form-label">${esc(I18N.t('cleaningBranches'))}</div>
        ${a.branches.filter((b) => b.status === 'Active').map((b) => `<label class="check-row"><input type="checkbox" data-clean-branch="${esc(b.branchId)}" ${(cur.cleaningBranchIds || []).indexOf(b.branchId) !== -1 ? 'checked' : ''} /> ${esc(nm(b, 'name'))}</label>`).join('')}</div>
      ${field('u-email', I18N.t('emailLabel'), cur.email, 'type="email" dir="ltr" autocomplete="off"')}
      ${field('u-phone', I18N.t('phoneLabel'), cur.phone, 'type="tel" dir="ltr" autocomplete="off"')}
      ${mailTicksHtml(cur, !u)}
      ${field('u-pin', I18N.t(u && u.hasPin ? 'pinChange' : 'pinNew'), '', 'type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" dir="ltr"')}
      <div class="muted-sm" style="margin:-6px 0 10px;">${esc(I18N.t('pinHint'))}</div>
      <label class="check-row"><input id="u-active" type="checkbox" ${cur.isActive ? 'checked' : ''} /> ${esc(I18N.t('active'))}</label>
      ${formButtons()}
      ${u && u.userId !== (APP.state.session || {}).userId ? `<button id="frm-delete" class="btn btn-danger btn-block" style="margin-top:10px;" type="button">${esc(I18N.t('deleteUser'))}</button>` : ''}
    `);
    const delBtn = document.getElementById('frm-delete');
    if (delBtn) {
      delBtn.onclick = () => {
        // two-step confirm inside the form: first tap arms, second tap deletes
        if (delBtn.dataset.armed !== '1') {
          delBtn.dataset.armed = '1';
          delBtn.textContent = I18N.t('deleteUserConfirm') + ' ' + I18N.localizedName(u);
          return;
        }
        delBtn.disabled = true;
        submitAdmin('adminDeleteUser', { userId: u.userId }).then(() => { delBtn.disabled = false; });
      };
    }
    const cleans = () => val('u-role') === 'Cleaning Supervisor' || (isTechRole(val('u-role')) && document.getElementById('u-too').checked);
    const syncJt = () => {
      document.getElementById('u-jt-wrap').style.display = val('u-role') === 'Branch Responsible' ? '' : 'none';
      document.getElementById('u-too-wrap').style.display = isTechRole(val('u-role')) ? '' : 'none';
      document.getElementById('u-cb-wrap').style.display = cleans() ? '' : 'none';
    };
    const syncMail = () => { // v107: the email ticks, only for the admin roles (Ahmed)
      const w = document.getElementById('u-mail-wrap'); if (!w) return;
      w.style.display = MAIL_ROLES.indexOf(val('u-role')) !== -1 ? '' : 'none';
      document.getElementById('u-mail-none').style.display = val('u-email') ? 'none' : '';
    };
    document.getElementById('u-email').addEventListener('input', syncMail);
    document.getElementById('u-role').addEventListener('change', syncMail);
    syncMail();
    document.getElementById('u-role').onchange = syncJt;
    document.getElementById('u-too').onchange = syncJt;
    syncJt();
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    document.getElementById('frm-save').onclick = () => {
      const pin = val('u-pin');
      if (pin && !/^\d{4,8}$/.test(pin)) { APP.showToast(I18N.formatError('PIN_INVALID_FORMAT')); return; }
      if (cleans() && !document.querySelector('[data-clean-branch]:checked')) { APP.showToast(I18N.t('pickCleaningBranch')); return; }
      submitAdmin('adminSaveUser', {
        userId: u ? u.userId : '', nameAr: val('u-nameAr'), nameEn: val('u-nameEn'), role: val('u-role') === 'Accountant' ? 'Finance' : val('u-role'), jobTitle: val('u-role') === 'Accountant' ? 'Accountant' : val('u-jobTitle'),
        email: val('u-email'), phone: val('u-phone'), isActive: document.getElementById('u-active').checked, pin,
        cleaningBranchIds: Array.from(document.querySelectorAll('[data-clean-branch]')).filter((c) => cleans() && c.checked).map((c) => c.dataset.cleanBranch),
        mail: MAIL_ROLES.indexOf(val('u-role')) !== -1 ? { n: document.getElementById('u-mail-n').checked, m: document.getElementById('u-mail-m').checked, w: document.getElementById('u-mail-w').checked } : undefined
      });
    };
  }

  function openBranchForm(b) {
    const cur = b || { status: 'Active' };
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t(b ? 'edit' : 'addBranch'))}</h3>
      ${field('b-nameAr', I18N.t('nameAr'), cur.nameAr, 'dir="rtl"')}
      ${field('b-nameEn', I18N.t('nameEn'), cur.nameEn, 'dir="ltr"')}
      ${field('b-loc', I18N.t('locationLabel'), cur.locationText)}
      ${field('b-maps', I18N.t('mapsUrlLabel'), cur.mapsUrl, 'type="url" dir="ltr" placeholder="https://maps.app.goo.gl/..."')}
      ${field('b-budget', I18N.t('budgetLabel'), cur.monthlyBudgetKwd, 'type="number" min="0" step="0.001" dir="ltr"')}
      <label class="check-row"><input id="b-active" type="checkbox" ${cur.status === 'Active' ? 'checked' : ''} /> ${esc(I18N.t('active'))}</label>
      ${formButtons()}
    `);
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    document.getElementById('frm-save').onclick = () => submitAdmin('adminSaveBranch', {
      branchId: b ? b.branchId : '', nameAr: val('b-nameAr'), nameEn: val('b-nameEn'), locationText: val('b-loc'), mapsUrl: val('b-maps'),
      monthlyBudgetKwd: val('b-budget'), status: document.getElementById('b-active').checked ? 'Active' : 'Inactive'
    });
  }

  function openResponsiblesForm(b) {
    const a = ext.admin;
    const candidates = a.users.filter((u) => u.role === 'Branch Responsible' && u.isActive);
    const current = {};
    b.responsibles.forEach((r) => { current[r.userId] = r.jobTitle; });
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t('responsiblesTitle'))} — ${esc(nm(b, 'name'))}</h3>
      <div class="muted-sm" style="margin-bottom:10px;">${esc(I18N.t('responsiblesHint'))}</div>
      ${candidates.length ? candidates.map((u) => `
        <div class="resp-row">
          <label class="check-row" style="flex:1;margin:0;"><input type="checkbox" data-resp-user="${esc(u.userId)}" ${current[u.userId] !== undefined ? 'checked' : ''} /> ${esc(nm(u, 'name'))}</label>
          <select class="form-control" style="max-width:150px;" data-resp-title="${esc(u.userId)}">
            ${a.jobTitles.map((j) => `<option value="${esc(j)}" ${(current[u.userId] || u.jobTitle) === j ? 'selected' : ''}>${esc(I18N.tMap('jobTitles', j))}</option>`).join('')}
          </select>
        </div>`).join('') : `<div class="alert alert-warning">${esc(I18N.t('noBranchUsers'))}</div>`}
      <div class="muted-sm" style="margin:10px 0;">${esc(I18N.t('reloginNote'))}</div>
      ${formButtons()}
    `);
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    document.getElementById('frm-save').onclick = () => {
      const list = [];
      document.querySelectorAll('[data-resp-user]').forEach((cb) => {
        if (cb.checked) {
          const sel = document.querySelector(`[data-resp-title="${cb.dataset.respUser}"]`);
          list.push({ userId: cb.dataset.respUser, jobTitle: sel ? sel.value : '' });
        }
      });
      submitAdmin('adminSetBranchResponsibles', { branchId: b.branchId, responsibles: list });
    };
  }

  /** Add a new manager / assistant manager (or coach / supervisor) straight into one branch. */
  function openBranchPersonForm(b) {
    const a = ext.admin;
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t('addBranchPersonTitle'))} ${esc(nm(b, 'name'))}</h3>
      ${field('p-nameAr', I18N.t('nameAr'), '', 'dir="rtl"')}
      ${field('p-nameEn', I18N.t('nameEn'), '', 'dir="ltr"')}
      <div class="form-group"><label class="form-label" for="p-jobTitle">${esc(I18N.t('jobTitleLabel'))}</label>
        <select id="p-jobTitle" class="form-control">${a.jobTitles.map((j) => `<option value="${esc(j)}">${esc(I18N.tMap('jobTitles', j))}</option>`).join('')}</select></div>
      ${field('p-phone', I18N.t('phoneLabel'), '', 'type="tel" dir="ltr" autocomplete="off"')}
      ${field('p-email', I18N.t('emailLabel'), '', 'type="email" dir="ltr" autocomplete="off"')}
      ${field('p-pin', I18N.t('pinRequiredNew'), '', 'type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" dir="ltr"')}
      <div class="muted-sm" style="margin:-6px 0 10px;">${esc(I18N.t('pinHint'))}</div>
      ${formButtons()}
    `);
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    document.getElementById('frm-save').onclick = async () => {
      const pin = val('p-pin');
      if (!val('p-nameAr') || !val('p-nameEn')) { APP.showToast(I18N.formatError('NAME_REQUIRED')); return; }
      if (!/^\d{4,8}$/.test(pin)) { APP.showToast(I18N.formatError('PIN_INVALID_FORMAT')); return; }
      const btn = document.getElementById('frm-save');
      btn.disabled = true;
      try {
        const jobTitle = val('p-jobTitle');
        const created = await API.call('adminSaveUser', {
          nameAr: val('p-nameAr'), nameEn: val('p-nameEn'), role: 'Branch Responsible', jobTitle,
          phone: val('p-phone'), email: val('p-email'), isActive: true, pin
        });
        await API.call('adminSetBranchResponsibles', {
          branchId: b.branchId,
          responsibles: b.responsibles.concat([{ userId: created.userId, jobTitle }])
        });
        APP.closeModal();
        APP.showToast(I18N.t('saved'));
        await loadAdmin();
      } catch (e) {
        APP.showToast(I18N.formatError(e.message), 4500);
        btn.disabled = false;
      }
    };
  }

  function openCategoryForm(c) {
    const cur = c || { isActive: true, hasEquipmentSubfields: false, sortOrder: (ext.admin.categories.length + 1) };
    APP.openModal(`
      <h3 class="card-title">${esc(I18N.t(c ? 'edit' : 'addCategory'))}</h3>
      ${field('c-nameAr', I18N.t('nameAr'), cur.nameAr, 'dir="rtl"')}
      ${field('c-nameEn', I18N.t('nameEn'), cur.nameEn, 'dir="ltr"')}
      ${field('c-sort', I18N.t('sortOrderLabel'), cur.sortOrder, 'type="number" min="1" dir="ltr"')}
      <label class="check-row"><input id="c-equip" type="checkbox" ${cur.hasEquipmentSubfields ? 'checked' : ''} /> ${esc(I18N.t('hasEquipLabel'))}</label>
      <label class="check-row"><input id="c-active" type="checkbox" ${cur.isActive ? 'checked' : ''} /> ${esc(I18N.t('active'))}</label>
      ${formButtons()}
    `);
    document.getElementById('frm-cancel').onclick = APP.closeModal;
    document.getElementById('frm-save').onclick = () => submitAdmin('adminSaveCategory', {
      categoryId: c ? c.categoryId : '', nameAr: val('c-nameAr'), nameEn: val('c-nameEn'), sortOrder: val('c-sort'),
      hasEquipmentSubfields: document.getElementById('c-equip').checked, isActive: document.getElementById('c-active').checked
    });
  }

  // -------------------------------------------------------------------------
  // Public API used by app.js
  // -------------------------------------------------------------------------
  window.FLARE_EXT = {
    resetView(route) { if (route === 'dashboard') ext.dashList = ''; },
    resetData() { ext.dashboard = null; ext.report = null; ext.dashReqs = null; ext.dashList = ''; ext.dashY = 0; },
    deleteRequests(ids, onDone) { if (role() === 'GS Manager') openDeleteRequests(ids, false, onDone); },
    loadExcelJs, downloadBlob,
    load(route) {
      if (route === 'dashboard') loadDashboard();
      else if (route === 'reports') loadReport();
      else if (route === 'admin') loadAdmin();
    },
    render(route) {
      const r = role();
      const sees = ['GS Manager', 'Owner', 'Engineer', 'Technician Supervisor', 'Technician'].indexOf(r) !== -1;
      const allowed = (route === 'dashboard' && (sees || r === 'Finance')) ||
        (route === 'reports' && (sees || r === 'Finance') && r !== 'Technician' && r !== 'Technician Supervisor') || /* v77 */
        (route === 'admin' && r === 'GS Manager');
      if (!allowed) { APP.navigate('home'); return; }
      if (route === 'dashboard') renderDashboard();
      else if (route === 'reports') renderReports();
      else renderAdmin();
    },
    _test: { reportTables, reportBodyHtml, tablesToAoa, periodTitle, wireReportTools, printReport, buildWorkbook, requestBodyHtml }
  };
})();
