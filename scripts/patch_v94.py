# v94: the glass money card on the dashboard (branches / months / types), its lists in the sheet that follows the finger,
# a finger along the daily lines, glass boxes, and the new order of the dashboard.
import sys, os
D = sys.argv[1]
def rd(f): return open(os.path.join(D, f), encoding='utf8').read()
def wr(f, s): open(os.path.join(D, f), 'w', encoding='utf8').write(s)
def rep(s, a, b, f=''):
    assert s.count(a) == 1, (f, s.count(a), a[:120])
    return s.replace(a, b)

# ---------------------------------------------------------------- app.js: a sheet with any content, same drag as More
s = rd('app.js')
s = rep(s, """  // v89: the sheet follows the finger when it is pulled down.""", """  // v94: the same sheet holding any content (the dashboard's request lists). It is pulled down the same way as More;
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
  // v89: the sheet follows the finger when it is pulled down.""", 'app.js')
s = rep(s, """    let y0 = 0, t0 = 0, dy = 0, drag = false, track = false, sh = null, pts = [];""",
           """    let y0 = 0, t0 = 0, dy = 0, drag = false, track = false, sh = null, pts = [], grab = false;""", 'app.js')
s = rep(s, """      if (track) { y0 = e.touches[0].clientY; t0 = Date.now(); pts = [[t0, 0]]; }""",
           """      grab = !!(track && e.target.closest && e.target.closest('.look-grab, .ls-head')); // v94: the handle pulls even when the list is scrolled
      if (track) { y0 = e.touches[0].clientY; t0 = Date.now(); pts = [[t0, 0]]; }""", 'app.js')
s = rep(s, """        if (dy > 0 && sh.scrollTop <= 0) { // pulling down at the top: the sheet, not the page, takes it""",
           """        if (dy > 0 && (sh.scrollTop <= 0 || grab)) { // pulling down at the top (or by the handle): the sheet, not the page, takes it""", 'app.js')
s = rep(s, """    renderPayBox, bindPayBox, renderRequestCard, bindRequestCards, renderPaidBox, payCountWord, payMoney
  };""", """    renderPayBox, bindPayBox, renderRequestCard, bindRequestCards, renderPaidBox, payCountWord, payMoney, lookSheetHtml
  };""", 'app.js')
wr('app.js', s)

# ---------------------------------------------------------------- ext.js
s = rd('ext.js')
# money per type, beside per branch and per month (same lists: paid this year and waiting)
s = rep(s, """    sets.moneyMonths = last6(d).map((m) =>""", """    // v94: the same per type; a request with no type counts under Other (CAT-OTHER), as on the requests page
    const tyOf = (r) => r.categoryId || 'CAT-OTHER';
    const tids = [];
    paidYear.concat(sets.pay).forEach((r) => { if (tids.indexOf(tyOf(r)) === -1) tids.push(tyOf(r)); });
    sets.moneyTypes = tids.map((id) => ({
      categoryId: id,
      category: (paidYear.concat(sets.pay).find((r) => tyOf(r) === id && r.category) || {}).category,
      paid: byPayDate(paidYear.filter((r) => tyOf(r) === id)),
      waiting: sets.pay.filter((r) => tyOf(r) === id)
    }));
    sets.moneyTypes.forEach((t) => { sets['pt:' + t.categoryId] = t.waiting.concat(t.paid); });
    sets.moneyMonths = last6(d).map((m) =>""", 'ext.js')
s = rep(s, """byBranch: 'المدفوع لكل فرع',""", """byBranch: 'المدفوع لكل فرع', byType: 'المدفوع لكل نوع', other: 'أخرى',""", 'ext.js')
s = rep(s, """byBranch: 'Paid per branch',""", """byBranch: 'Paid per branch', byType: 'Paid per type', other: 'Other',""", 'ext.js')
# the per-branch and per-month cards now live inside the money card at the top; the no-invoice box stays here
s = rep(s, """    return branchCard + monthCard + noInvBox;""", """    return noInvBox; // v94: branchCard and monthCard are shown by the money card at the top (moneyHero)""", 'ext.js')
# the type list opens like the branch list
s = rep(s, """    if (key.indexOf('pb:') === 0) {
      const S = dashSets(d);
      const b = S.moneyBranches.find((x) => 'pb:' + x.branchId === key);""", """    if (key.indexOf('pb:') === 0 || key.indexOf('pt:') === 0) {
      const S = dashSets(d);
      const b = key.indexOf('pb:') === 0 ? S.moneyBranches.find((x) => 'pb:' + x.branchId === key) : (S.moneyTypes || []).find((x) => 'pt:' + x.categoryId === key);""", 'ext.js')
s = rep(s, """    if (key.indexOf('pb:') === 0) { const r = dashAll().find((x) => x.branchId === key.slice(3)); return moneyT().byBranch + ' — ' + (r && r.branch ? I18N.localizedName(r.branch) : key.slice(3)); }""",
"""    if (key.indexOf('pb:') === 0) { const r = dashAll().find((x) => x.branchId === key.slice(3)); return moneyT().byBranch + ' — ' + (r && r.branch ? I18N.localizedName(r.branch) : key.slice(3)); }
    if (key.indexOf('pt:') === 0) { const r = dashAll().find((x) => (x.categoryId || 'CAT-OTHER') === key.slice(3) && x.category); return moneyT().byType + ' — ' + (r ? I18N.localizedName(r.category) : moneyT().other); } // v94""", 'ext.js')
# the list body, shared by the full-page list and the sheet
a = s.index("  function renderDashList(d) {")
b = s.index("    root().innerHTML = `\n      <div style=\"margin-bottom:12px;\"><button id=\"dash-list-back\"")
body = s[a:b]
newbody = body.replace("  function renderDashList(d) {\n    const key = ext.dashList;\n", "  // v94: the body of a dashboard list, for the full page and for the sheet the money card opens\n  function dashListBody(d, key) {\n", 1)
assert newbody != body
newbody += "    return { list, body };\n  }\n  function renderDashList(d) {\n    const key = ext.dashList;\n    const { list, body } = dashListBody(d, key);\n"
s = s[:a] + newbody + s[b:]

HERO = r"""
  // v94: the glass money card at the top of the dashboard (GS manager, owner, engineer), from the same lists as the
  // money boxes it replaces: per branch and per type, paid this year plus waiting for payment; per month, paid in the
  // last 6 months. A tap shows one bar and its numbers; a long press then a slide moves across the bars; a second tap,
  // or a tap outside, goes back to the total. "Open requests" shows the requests behind the number in a sheet.
  const MH_T = {
    ar: { money: 'الأموال', br: 'الفروع', mo: 'الأشهر', ty: 'الأنواع', allB: 'كل الفروع', allM: 'آخر 6 أشهر', allT: 'كل الأنواع', paid: 'المدفوع', wait: 'بانتظار الدفع', req: 'الطلبات', lw: 'بانتظار الدفع', hint: 'اضغط على عمود لترى قيمته', open: 'عرض الطلبات', none: 'لا توجد مبالغ في هذه الفترة', where: 'أين الطلبات', moneySec: 'الأموال', trends: 'الاتجاهات', day: 'ذلك اليوم' },
    en: { money: 'Money', br: 'Branches', mo: 'Months', ty: 'Types', allB: 'All branches', allM: 'Last 6 months', allT: 'All types', paid: 'Paid', wait: 'Waiting', req: 'Requests', lw: 'Waiting for payment', hint: 'Tap a bar to see it', open: 'Open requests', none: 'No amounts in this period', where: 'Where requests are', moneySec: 'Money', trends: 'Trends', day: 'that day' }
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
      $('mh-ttl').textContent = ext.mhMode === 'mo' ? T.money + ' · ' + T.paid : T.money + ' · ' + D.year;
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
      if (scrub) { if (e.cancelable) e.preventDefault(); const i = colAt(t.clientX, t.clientY); if (i >= 0) setSel(i); return; }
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
      let on = false, moved = false, keep = null, x0 = 0;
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
      sp.addEventListener('pointerdown', (e) => { on = true; moved = false; x0 = e.clientX; try { sp.setPointerCapture(e.pointerId); } catch (er) { /* older phones */ } show(idx(e.clientX)); });
      sp.addEventListener('pointermove', (e) => { if (!on) return; if (Math.abs(e.clientX - x0) > 4) moved = true; show(idx(e.clientX)); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => sp.addEventListener(t, end));
      sp.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); // a slide never opens the list
    });
  }
"""
s = rep(s, "  function renderDashboard() {\n", HERO + "  function renderDashboard() {\n", 'ext.js')
# the daily lines carry their values for the finger
s = rep(s, """      return `<div class="spark" dir="ltr"><svg viewBox""", """      return `<div class="spark" dir="ltr" data-vals="${vals.map(Number).join(',')}" data-days="${esc((days || []).join(','))}"><svg viewBox""", 'ext.js')
# the new order: money card, where requests are, needs your action, money, trends, then the rest as before
old_mid = s[s.index("    root().innerHTML = `\n      <div class=\"dash-hero\">"):s.index("      <div class=\"card\">\n        <h3 class=\"card-title\">${esc(I18N.t('thisMonth'))}")]
assert "${moneyRest(d, S)}" in old_mid
new_mid = """    const MT = mhT();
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

"""
s = s.replace(old_mid, new_mid)
s = rep(s, """      ${d.fin ? finSectionsHtml(d.fin, false) : ''}
    `;
    document.getElementById('dash-refresh').onclick = loadDashboard;""", """      ${d.fin ? finSectionsHtml(d.fin, false) : ''}
    </div>`;
    document.getElementById('dash-refresh').onclick = loadDashboard;
    bindMoneyHero(d); // v94
    bindSparks(root());""", 'ext.js')
wr('ext.js', s)

# ---------------------------------------------------------------- look.js: grey shapes shaped like the new top
s = rd('look.js')
s = rep(s, """      h = '<div class="dash-hero"><div class="dash-hero-top">' + S('width:46%;height:36px') + S('width:96px;height:38px;border-radius:999px') + '</div>' + S('width:170px;height:44px;margin-top:12px;border-radius:14px') + '</div>'
        + '<div class="stat-grid with-charts">'""", """      const sess = window.FLARE_APP && window.FLARE_APP.state && window.FLARE_APP.state.session; // v94: the money card for the roles that have it
      const money = !!(sess && ['GS Manager', 'Owner', 'Engineer'].indexOf(sess.role) !== -1);
      const tri = '<div class="sk-tri">' + S('height:34px') + S('height:34px') + S('height:34px') + '</div>';
      h = '<div class="dash-hero"><div class="dash-hero-top">' + S('width:46%;height:36px') + S('width:96px;height:38px;border-radius:999px') + '</div>' + S('width:170px;height:44px;margin-top:12px;border-radius:14px') + '</div>'
        + (money ? '<div class="mh mh-sk">' + ln('34%', 0) + S('height:42px;margin-top:12px;border-radius:999px') + ln('30%', 16) + S('width:58%;height:40px;margin-top:8px') + tri + '<div class="sk-band"></div>'
          + '<div class="sk-bars">' + S('height:70px') + S('height:104px') + S('height:46px') + S('height:24px') + S('height:12px') + '</div></div>' + '<div class="dg-sec">' + S('width:120px;height:12px') + '</div>' : '')
        + '<div class="stat-grid with-charts">'""", 'look.js')
wr('look.js', s)

# ---------------------------------------------------------------- sw.js: the logo layer kept on the phone too
s = rd('sw.js')
s = rep(s, "const PLAIN = ['manifest.json', 'logo.png', 'icon-192.png', 'icon-512.png'];", "const PLAIN = ['manifest.json', 'logo.png', 'flare-logo.png', 'icon-192.png', 'icon-512.png'];", 'sw.js')
wr('sw.js', s)

# ---------------------------------------------------------------- look.css
CSS = r"""
/* ---------- v94: glass on the dashboard, and the money card ---------- */
:root, html[data-theme="light"] {
  --gl-bg: rgba(255, 255, 255, .6); --gl-edge: rgba(255, 255, 255, .98); --gl-edge2: rgba(255, 255, 255, .55); --gl-refl: rgba(255, 255, 255, .55);
  --gl-line: rgba(15, 23, 42, .12); --gl-shadow: 0 14px 34px rgba(30, 41, 59, .10), 0 2px 8px rgba(30, 41, 59, .05); --mh-logo: rgba(234, 93, 38, .24);
}
html[data-theme="dark"] {
  --gl-bg: rgba(24, 28, 36, .64); --gl-edge: rgba(255, 255, 255, .18); --gl-edge2: rgba(255, 255, 255, .07); --gl-refl: rgba(255, 255, 255, .06);
  --gl-line: rgba(255, 255, 255, .14); --gl-shadow: 0 14px 34px rgba(0, 0, 0, .45); --mh-logo: rgba(249, 115, 22, .22);
}
.dg .stat, .dg .mini, .dg > .card, .dg .dash-month, .mh {
  background: linear-gradient(135deg, var(--gl-refl) 0%, rgba(255, 255, 255, 0) 38%), var(--gl-bg);
  -webkit-backdrop-filter: blur(18px) saturate(170%); backdrop-filter: blur(18px) saturate(170%);
  box-shadow: var(--gl-shadow), inset 0 1px 0 var(--gl-edge), inset 0 0 0 1px var(--gl-edge2);
}
@supports not ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .dg .stat, .dg .mini, .dg > .card, .dg .dash-month, .mh { background: var(--surface); }
}
.dg-sec { font-size: 13px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin: 22px 4px 10px; }
.mh { position: relative; overflow: hidden; border-radius: 26px; padding: 16px 16px 12px; margin: 0 0 4px; color: var(--text); }
.mh-ttl { font-size: 12.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); }
.mh-seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; padding: 3px; margin-top: 10px; border-radius: 999px; background: var(--gl-line); }
.mh-seg button { font: inherit; font-weight: 800; font-size: 14px; min-height: 42px; padding: 0 6px; border: 0; border-radius: 999px; background: transparent; color: var(--text-soft); cursor: pointer; }
.mh-seg button[aria-pressed="true"] { background: var(--navy); color: #fff; }
html[data-theme="dark"] .mh-seg button[aria-pressed="true"] { background: #f3f4f6; color: #0b0d12; }
.mh-num { margin-top: 14px; padding: 0 2px; }
.mh-who { display: flex; align-items: center; gap: 8px; min-height: 32px; font-size: 14.5px; font-weight: 800; color: var(--text-soft); }
.mh-who #mh-who { flex: 1; min-width: 0; }
.mh-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--primary); flex: none; }
.mh-open { position: relative; display: inline-flex; align-items: center; gap: 2px; height: 32px; padding: 0 8px 0 12px; border-radius: 999px; border: 1px solid var(--gl-line);
  background: var(--gl-bg); color: var(--text); font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; white-space: nowrap; animation: mh-pop .22s ease-out; }
.mh-open[hidden] { display: none; }
.mh-open::before { content: ''; position: absolute; inset: -6px -2px; }
[dir="ltr"] .mh-open .ic { transform: scaleX(-1); }
@keyframes mh-pop { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.mh-big { font-size: 44px; font-weight: 900; line-height: 1.08; letter-spacing: -.5px; font-variant-numeric: tabular-nums; margin-top: 2px; }
.mh-big small { font-size: 15px; font-weight: 800; color: var(--text-muted); margin-inline-start: 6px; letter-spacing: 0; }
.mh-facts { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 10px; }
.mh-facts div { padding: 2px 12px; min-width: 0; }
.mh-facts div:first-child { padding-inline-start: 0; }
.mh-facts div + div { border-inline-start: 1px solid var(--gl-line); }
.mh-facts span { display: block; font-size: 12.5px; font-weight: 700; color: var(--text-muted); }
.mh-facts b { display: block; font-size: 17px; font-weight: 900; font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; }
.mh-facts .mh-or { color: var(--primary-dark); }
html[data-theme="dark"] .mh-facts .mh-or { color: #fb923c; }
.mh-band { display: flex; justify-content: center; height: 108px; margin-top: 12px; pointer-events: none; }
.mh-logo { width: 142px; height: 108px; background: var(--mh-logo);
  -webkit-mask: url(flare-logo.png) center / contain no-repeat; mask: url(flare-logo.png) center / contain no-repeat; }
.mh-chart { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x; padding: 0 2px; overscroll-behavior-x: contain; }
.mh-chart::-webkit-scrollbar { display: none; }
.mh-cols { display: flex; align-items: flex-end; gap: 6px; height: 172px; min-width: 100%; }
.mh-col { flex: 1 0 62px; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; cursor: pointer; border: 0; background: none;
  padding: 0; font: inherit; color: inherit; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.mh-cols.months .mh-col { flex: 1 0 42px; }
.mh-v { font-size: 12.5px; font-weight: 900; margin-bottom: 5px; font-variant-numeric: tabular-nums; white-space: nowrap; padding: 1px 7px; border-radius: 999px;
  opacity: 0; transform: translateY(4px); transition: opacity .2s, transform .2s; }
.mh-col.on .mh-v { opacity: 1; transform: none; background: var(--navy); color: #fff; }
html[data-theme="dark"] .mh-col.on .mh-v { background: #f3f4f6; color: #0b0d12; }
.mh-bar { width: 28px; border-radius: 9px 9px 4px 4px; display: flex; flex-direction: column-reverse; overflow: hidden; height: 0;
  transition: height .55s cubic-bezier(.2, .8, .2, 1), width .2s, opacity .2s, filter .2s; }
.mh-bar i { display: block; width: 100%; flex: none; }
.mh-bar .p { background: #1e293b; } html[data-theme="dark"] .mh-bar .p { background: #e2e8f0; }
.mh-bar .w { background: #f97316; }
.mh-l { margin-top: 7px; min-height: 34px; font-size: 11.5px; font-weight: 700; line-height: 1.25; text-align: center; color: var(--text-soft); padding: 0 2px; }
.mh-cols.sel .mh-col:not(.on) .mh-bar { opacity: .32; }
.mh-cols.sel .mh-col:not(.on) .mh-l { opacity: .55; }
.mh-col.on .mh-bar { width: 36px; filter: drop-shadow(0 6px 14px rgba(234, 88, 12, .40)); }
.mh-col.on .p { background: #ea580c; } html[data-theme="dark"] .mh-col.on .p { background: #ea580c; }
.mh-col.on .w { background: #fdba74; }
.mh-col.on .mh-l { color: var(--text); font-weight: 900; }
.mh-col:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; border-radius: 12px; }
.mh-none { align-self: center; width: 100%; text-align: center; font-size: 13.5px; font-weight: 700; color: var(--text-muted); padding-bottom: 50px; }
.mh-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 6px 2px 0; min-height: 22px; }
.mh-leg { display: flex; gap: 14px; font-size: 12px; font-weight: 700; color: var(--text-soft); }
.mh-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-inline-end: 6px; vertical-align: -1px; }
.mh-leg .p { background: #1e293b; } html[data-theme="dark"] .mh-leg .p { background: #e2e8f0; }
.mh-leg .w { background: #f97316; }
.mh-hint { font-size: 12px; color: var(--text-muted); transition: opacity .3s; }
.mh-hint.gone { opacity: 0; }
/* the grey shapes while it loads */
.mh-sk .sk-tri { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 12px; }
.mh-sk .sk-band { height: 92px; }
.mh-sk .sk-bars { display: flex; align-items: flex-end; gap: 22px; height: 120px; margin-top: 18px; padding: 0 10px; }
.mh-sk .sk-bars .sk { flex: 1; border-radius: 9px 9px 4px 4px; }
/* the lists the card opens, in the sheet that follows the finger */
.look-sheet-list { padding-top: 0; }
.ls-head { position: sticky; top: 0; z-index: 2; margin: 0 -14px; padding: 8px 14px 2px; background: var(--surface); touch-action: none; }
.ls-title { margin: 0 0 8px; font-size: 17px; font-weight: 800; line-height: 1.4; }
.ls-body .card { background: transparent; box-shadow: none; padding: 0; margin: 0 0 14px; border: 0; }
/* a finger along a daily line */
.spark[data-vals] { touch-action: pan-y; cursor: crosshair; }
.sp-guide { stroke: var(--text-muted); stroke-width: 1; stroke-dasharray: 2 2; opacity: 0; }
.stat.sp-on .sp-guide { opacity: 1; }
.stat.sp-on .stat-val { color: var(--primary); }
@media (prefers-reduced-motion: reduce) { .mh-bar, .mh-v, .mh-hint { transition: none; } .mh-open { animation: none; } }
"""
s = rd('look.css')
s = s.rstrip('\n') + '\n' + CSS
wr('look.css', s)
print('patched', D)
