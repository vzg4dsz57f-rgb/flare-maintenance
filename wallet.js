/**
 * Flare Maintenance App — wallets (v65). Every technician and the kitchen chef has a wallet.
 * Only finance adds money. The cost of a finished request comes off the wallet of whoever did it.
 * The server (Wallet.gs) checks every rule again; this file only shows what is allowed.
 */
(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const APP = window.FLARE_APP;
  const esc = APP.esc;

  const TX = {
    ar: {
      titleAll: 'المحافظ', titleMine: 'محفظتي', refresh: 'تحديث', balance: 'الرصيد', add: 'إضافة مبلغ', addTitle: 'إضافة مبلغ إلى محفظة', amount: 'المبلغ (د.ك)',
      note: 'ملاحظة (اختياري)', save: 'إضافة', cancel: 'إلغاء', close: 'إغلاق', added: 'تمت إضافة المبلغ', moves: 'الحركات', noMoves: 'لا توجد حركات بعد.',
      kADD: 'إضافة من المالية', kCOST: 'تكلفة طلب', kADD_CANCEL: 'إلغاء إضافة', kCOST_CANCEL: 'إرجاع تكلفة طلب إلى المالية', by: 'بواسطة', undo: 'إلغاء هذه الإضافة', undoTitle: 'إلغاء هذه الإضافة؟',
      undoHint: 'يُخصم المبلغ من المحفظة، ويبقى السطران في الحركات.', undoGo: 'تأكيد الإلغاء', undone: 'تم إلغاء الإضافة', wasUndone: 'أُلغيت',
      minus: 'صرف أكثر مما استلم', how: 'المالية تضيف المبالغ. عند إنهاء أي طلب صيانة يُخصم من المحفظة ما كلّفه فعلاً.', chef: 'الشيف', kwd: 'د.ك', total: 'إجمالي الأرصدة',
      errors: { WALLET_AMOUNT_INVALID: 'اكتب مبلغاً أكبر من صفر.', WALLET_NOT_FOUND: 'لا توجد محفظة لهذا المستخدم.', WALLET_TX_NOT_FOUND: 'هذه الحركة غير موجودة.', WALLET_ALREADY_CANCELLED: 'أُلغيت هذه الإضافة من قبل.', WALLET_ALREADY_CHARGED: 'خُصمت تكلفة هذا الطلب من المحفظة عند إنهائه، فلا يمكن تغييرها الآن.' }
    },
    en: {
      titleAll: 'Wallets', titleMine: 'My wallet', refresh: 'Refresh', balance: 'Balance', add: 'Add money', addTitle: 'Add money to a wallet', amount: 'Amount (KWD)',
      note: 'Note (optional)', save: 'Add', cancel: 'Cancel', close: 'Close', added: 'Money added', moves: 'Movements', noMoves: 'No movements yet.',
      kADD: 'Added by finance', kCOST: 'Request cost', kADD_CANCEL: 'Addition cancelled', kCOST_CANCEL: 'Request cost back to finance', by: 'By', undo: 'Cancel this addition', undoTitle: 'Cancel this addition?',
      undoHint: 'The amount comes off the wallet, and both lines stay in the movements.', undoGo: 'Confirm', undone: 'Addition cancelled', wasUndone: 'cancelled',
      minus: 'spent more than received', how: 'Finance adds the money. When a maintenance request is finished, what it really cost comes off the wallet.', chef: 'Chef', kwd: 'KWD', total: 'Total of all balances',
      errors: { WALLET_AMOUNT_INVALID: 'Enter an amount above zero.', WALLET_NOT_FOUND: 'This user has no wallet.', WALLET_TX_NOT_FOUND: 'This movement was not found.', WALLET_ALREADY_CANCELLED: 'This addition was already cancelled.', WALLET_ALREADY_CHARGED: 'This request\'s cost came off the wallet when it was finished, so it cannot change now.' }
    }
  };
  ['ar', 'en'].forEach((l) => {
    const errs = I18N.dict[l].errors;
    Object.keys(TX[l].errors).forEach((k) => { if (!errs[k]) errs[k] = TX[l].errors[k]; });
  });
  const T = (k) => (TX[I18N.lang] || TX.ar)[k] || TX.en[k] || k;
  const root = () => document.getElementById('app-root');
  const money = (n) => `${Number(n || 0).toFixed(3)} ${T('kwd')}`;
  const nameOf = (w) => (I18N.lang === 'ar' ? (w.nameAr || w.nameEn) : (w.nameEn || w.nameAr));
  const byOf = (m) => (I18N.lang === 'ar' ? (m.byNameAr || m.byNameEn) : (m.byNameEn || m.byNameAr));
  let st = { data: null, open: '', busy: false };

  /** Who sees the wallets screen: finance, GS manager, owner, engineer, technicians and the kitchen chef. */
  function canSee(session) {
    if (!session) return false;
    if (['Finance', 'GS Manager', 'Owner', 'Engineer', 'Technician', 'Technician Supervisor'].indexOf(session.role) !== -1) return true;
    return session.role === 'Branch Responsible' && (session.branchIds || []).indexOf('BR-07') !== -1;
  }
  function seesAll(session) { return !!session && ['Finance', 'GS Manager', 'Owner', 'Engineer'].indexOf(session.role) !== -1; }

  async function load() {
    if (!APP.state.session) return;
    render();
    try {
      st.data = await API.call('walletList', {});
      if (st.data.wallets.length === 1) st.open = st.data.wallets[0].userId;
    } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    render();
  }

  function moveLine(m, canUndo) {
    const plus = m.amountKwd >= 0;
    const what = (m.kind === 'COST' || m.kind === 'COST_CANCEL') ? `${T('k' + m.kind)} <a href="#/request/${encodeURIComponent(m.requestId)}" data-wl-req="${esc(m.requestId)}">${esc(m.requestId)}</a>` : esc(T('k' + m.kind));
    return `
      <div class="wl-move">
        <div class="wl-move-main">
          <div><strong>${what}</strong>${m.cancelled ? ` <span class="badge">${esc(T('wasUndone'))}</span>` : ''}</div>
          <div class="wl-move-sub">${esc(APP.formatDateShort(m.createdAt))}${byOf(m) ? ' · ' + esc(T('by')) + ' ' + esc(byOf(m)) : ''}${m.note ? ' · ' + esc(m.note) : ''}</div>
          ${canUndo && m.kind === 'ADD' && !m.cancelled ? `<button class="btn btn-outline btn-sm wl-undo" type="button" data-wl-undo="${esc(m.txId)}">${esc(T('undo'))}</button>` : ''}
        </div>
        <div class="wl-amt ${plus ? 'wl-plus' : 'wl-minus'}" dir="ltr">${plus ? '+' : ''}${Number(m.amountKwd).toFixed(3)}</div>
      </div>`;
  }

  function render() {
    if (APP.state.route !== 'wallet') return;
    const s = APP.state.session;
    const all = seesAll(s);
    const d = st.data;
    const head = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
        <h2 class="page-title">${esc(T(all ? 'titleAll' : 'titleMine'))}</h2>
        <button id="wl-refresh" class="btn btn-outline btn-sm" type="button">${esc(T('refresh'))}</button>
      </div>`;
    if (!d) { root().innerHTML = head + window.FLARE_LOOK.skel('list'); bindTop(); return; }
    const total = d.wallets.reduce((a, w) => a + Number(w.balance || 0), 0);
    root().innerHTML = head + `
      <div class="alert alert-info" style="font-size:13px;">💼 ${esc(T('how'))}</div>
      ${d.wallets.length > 1 ? `<div class="wl-total">${esc(T('total'))}: <strong dir="ltr">${esc(money(total))}</strong></div>` : ''}
      ${d.wallets.map((w) => {
        const open = st.open === w.userId;
        const mv = d.moves.filter((m) => m.userId === w.userId);
        const neg = Number(w.balance) < 0;
        return `
          <div class="card wl-card" data-wl="${esc(w.userId)}">
            <div class="wl-row" data-wl-toggle="${esc(w.userId)}">
              <div>
                <div class="wl-name">${w.chef ? '🧑‍🍳 ' : '🔧 '}${esc(nameOf(w))}</div>
                ${neg ? `<div class="wl-move-sub" style="color:var(--danger);">${esc(T('minus'))}</div>` : ''}
              </div>
              <div class="wl-bal ${neg ? 'wl-minus' : 'wl-plus'}" dir="ltr">${esc(money(w.balance))}</div>
            </div>
            ${d.canAdd ? `<button class="btn btn-primary btn-sm" type="button" data-wl-add="${esc(w.userId)}" style="margin-top:8px;">+ ${esc(T('add'))}</button>` : ''}
            ${open ? `<div class="wl-moves"><div class="wl-moves-title">${esc(T('moves'))}</div>${mv.length ? mv.map((m) => moveLine(m, d.canAdd)).join('') : `<div class="wl-move-sub">${esc(T('noMoves'))}</div>`}</div>` : ''}
          </div>`;
      }).join('')}`;
    bindTop();
    root().querySelectorAll('[data-wl-toggle]').forEach((el) => { el.onclick = () => { st.open = st.open === el.dataset.wlToggle ? '' : el.dataset.wlToggle; render(); }; });
    root().querySelectorAll('[data-wl-add]').forEach((b) => { b.onclick = () => openAdd(b.dataset.wlAdd); });
    root().querySelectorAll('[data-wl-undo]').forEach((b) => { b.onclick = () => openUndo(b.dataset.wlUndo); });
    root().querySelectorAll('[data-wl-req]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); APP.navigate('detail', { requestId: a.dataset.wlReq }); }; });
  }
  function bindTop() { const r = document.getElementById('wl-refresh'); if (r) r.onclick = load; }

  function openAdd(userId) {
    const w = st.data.wallets.find((x) => x.userId === userId);
    APP.openModal(`
      <h3 style="margin-top:0;">${esc(T('addTitle'))}</h3>
      <div style="font-weight:700;margin-bottom:10px;">${esc(nameOf(w))} · ${esc(T('balance'))}: <span dir="ltr">${esc(money(w.balance))}</span></div>
      <label class="form-label">${esc(T('amount'))}</label>
      <input id="wl-amt" class="form-control" type="number" inputmode="decimal" min="0" step="0.001" dir="ltr" />
      <label class="form-label" style="margin-top:10px;">${esc(T('note'))}</label>
      <input id="wl-note" class="form-control" type="text" maxlength="200" />
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button id="wl-go" class="btn btn-success" type="button" style="flex:1;">${esc(T('save'))}</button>
        <button id="wl-x" class="btn btn-outline" type="button" style="flex:1;">${esc(T('cancel'))}</button>
      </div>`);
    document.getElementById('wl-x').onclick = APP.closeModal;
    document.getElementById('wl-go').onclick = async (e) => {
      if (st.busy) return;
      const amount = document.getElementById('wl-amt').value;
      if (!(Number(amount) > 0)) { APP.showToast(T('errors').WALLET_AMOUNT_INVALID); return; }
      st.busy = true; e.target.disabled = true;
      try {
        st.data = await API.call('walletAdd', { userId, amount, note: document.getElementById('wl-note').value });
        st.open = userId; APP.closeModal(); APP.showToast(T('added')); render();
      } catch (err) { APP.showToast(I18N.formatError(err.message)); e.target.disabled = false; }
      st.busy = false;
    };
  }

  function openUndo(txId) {
    APP.openModal(`
      <h3 style="margin-top:0;">${esc(T('undoTitle'))}</h3>
      <p style="font-size:14px;">${esc(T('undoHint'))}</p>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button id="wl-go" class="btn btn-danger" type="button" style="flex:1;">${esc(T('undoGo'))}</button>
        <button id="wl-x" class="btn btn-outline" type="button" style="flex:1;">${esc(T('close'))}</button>
      </div>`);
    document.getElementById('wl-x').onclick = APP.closeModal;
    document.getElementById('wl-go').onclick = async (e) => {
      if (st.busy) return;
      st.busy = true; e.target.disabled = true;
      try { st.data = await API.call('walletCancelAdd', { txId }); APP.closeModal(); APP.showToast(T('undone')); render(); }
      catch (err) { APP.showToast(I18N.formatError(err.message)); e.target.disabled = false; }
      st.busy = false;
    };
  }

  window.FLARE_WALLET = { load, render, canSee, seesAll, label: (s) => T(seesAll(s) ? 'titleAll' : 'titleMine'), reset() { st = { data: null, open: '', busy: false }; } };
})();
