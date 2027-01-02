// v84 (test copy): line icons and light/dark theme for the new look.
(function () {
  const P = {
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    clip: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    list: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    hat: '<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>',
    drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    snow: '<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
    gym: '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.66 21.49a2 2 0 1 1-2.83-2.83l-1.77 1.77a2 2 0 1 1-2.83-2.83l6.36-6.36a2 2 0 1 1 2.83 2.83l-1.77 1.77a2 2 0 1 1 2.83 2.83z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.4 12.77a2 2 0 1 1-2.83-2.83l1.77-1.77a2 2 0 1 1-2.83-2.83l2.83-2.83a2 2 0 1 1 2.83 2.83l1.77-1.77a2 2 0 1 1 2.83 2.83z"/>',
    screen: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    kitchen: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 3 2h3Zm0 0v7"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.7 4.73a2 2 0 0 0 2 0L20.7 7"/>',
    spark: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    more: '<circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="5" cy="12" r="1.4"/>',
    bell: '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chev: '<path d="m15 18-6-6 6-6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    filter: '<path d="M10 20a1 1 0 0 0 .55.9l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .52-1.34L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.74 1.67l7.22 7.99A2 2 0 0 1 10 14z"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    pause: '<circle cx="12" cy="12" r="10"/><path d="M10 15V9M14 15V9"/>',
    x: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
  };
  function icon(name, size) {
    const s = size || 22;
    return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.wrench}</svg>`;
  }
  // category -> icon and tint (the white picture's orange, red, green and blue squares)
  const CAT = {
    'CAT-ELEC': ['zap', 'or'], 'CAT-GYM': ['gym', 'or'], 'CAT-CIVIL': ['hat', 'bl'], 'CAT-PLUMB': ['drop', 'bl'],
    'CAT-AC': ['snow', 'bl'], 'CAT-IT': ['screen', 'bl'], 'CAT-KITCHEN': ['kitchen', 'gr'], 'CAT-OTHER': ['wrench', 'sl']
  };
  function catIcon(req, size) {
    const c = CAT[req && req.categoryId] || CAT['CAT-OTHER'];
    return `<span class="sq sq-${c[1]}">${icon(c[0], size || 22)}</span>`;
  }
  // v87: the type as a small plain icon beside a title (no square, no words; its name is read out and shown on hold)
  function catMini(req, name) {
    const c = CAT[req && req.categoryId] || CAT['CAT-OTHER'];
    const n = String(name || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    return `<span class="rc-cat rc-cat-${c[1]}" role="img" aria-label="${n}" title="${n}">${icon(c[0], 15)}</span>`;
  }
  function initials(name) {
    const w = String(name || '').replace(/[()]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '؟';
    // Arabic names: the first letter alone reads better than two joined letters
    // (an alif alone looks like the letter i, so a name that starts with one keeps two letters)
    if (/[\u0600-\u06FF]/.test(w[0])) return /^[\u0622\u0623\u0625\u0627]/.test(w[0]) ? w[0].slice(0, 2) : w[0].charAt(0);
    return (w[0].charAt(0) + (w[1] ? w[1].charAt(0) : '')).toUpperCase();
  }
  // theme: what the user picked, otherwise the phone's setting
  // v89: light is the default for everyone; "auto" (same as the phone) stays as a choice in the menu
  function themePick() { try { return localStorage.getItem('flare_theme') || 'light'; } catch (e) { return 'light'; } }
  function applyTheme() {
    const p = themePick();
    const dark = p === 'dark' || (p === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0b0d12' : '#eef2f8');
  }
  function setTheme(v) { try { localStorage.setItem('flare_theme', v); } catch (e) { /* private mode */ } applyTheme(); capPut(); }
  // v112: the strip behind the phone's clock takes the colour at the top of the page (see #cap in look.css):
  // the light or dark background, or the top bar's colour once the page has scrolled
  const CAP = { light: ['#d6e5f9', '#e8f0fb'], dark: ['#0d111a', '#12151c'] };
  // v113: what is at the top of the screen: the opening film's sky while it plays, otherwise the page with any
  // dimmed layer on it (greeting, window, sheet) mixed in, so the strip always looks like the screen under it
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  function capFilm() {
    const s = document.getElementById('boot-splash');
    if (!s || s.classList.contains('gone') || !s.classList.contains('fg-on')) return null;
    const cv = s.querySelector('canvas.fg-cv');
    if (!cv || !cv.width) return null;
    try { const p = cv.getContext('2d').getImageData(Math.floor(cv.width / 2), 1, 1, 1).data; return p[3] > 200 ? hex(p[0], p[1], p[2]) : null; } catch (e) { return null; }
  }
  function capWant() {
    const film = capFilm();
    if (film) return film;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const up = document.body && document.body.classList.contains('look-scrolled');
    const base = CAP[dark ? 'dark' : 'light'][up ? 1 : 0];
    let c = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16));
    const mid = window.innerWidth / 2, layers = [];
    [...document.body.children].forEach((el, i) => {
      if (el.id === 'cap' || el.classList.contains('gone')) return;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      const b = el.getBoundingClientRect();
      if (b.top > 1 || b.left > mid || b.right < mid || b.height <= 10) return;
      const m = cs.backgroundColor.match(/[\d.]+/g);
      if (!m) return;
      const a = (m.length > 3 ? Number(m[3]) : 1) * Number(cs.opacity || 1);
      if (a > 0.01) layers.push({ z: parseInt(cs.zIndex, 10) || 0, i, rgb: m.slice(0, 3).map(Number), a });
    });
    layers.sort((x, y) => x.z - y.z || x.i - y.i).forEach((l) => { c = c.map((v, k) => v * (1 - l.a) + l.rgb[k] * l.a); });
    return hex(c[0], c[1], c[2]);
  }
  // while the film plays its sky changes, so the strip follows it closely; it stops the moment the film is over
  let capFilmTimer = 0;
  function capFilmWatch() {
    clearInterval(capFilmTimer);
    capFilmTimer = setInterval(() => { if (!capFilm()) { clearInterval(capFilmTimer); capPut(true); return; } capPut(false, 2); }, 100);
  }
  // two colours a few steps apart look the same, so the strip is not replaced for them
  function capNear(x, y, d) { if (!x || !y) return false; for (let i = 1; i < 7; i += 2) { if (Math.abs(parseInt(x.slice(i, i + 2), 16) - parseInt(y.slice(i, i + 2), 16)) > (d || 6)) return false; } return true; }
  function capPut(force, near) {
    if (!document.body) return;
    const c = capWant(), k = document.getElementById('cap');
    if (k && !force && capNear(k.getAttribute('data-c'), c, near)) return;
    const n = document.createElement('div');
    n.id = 'cap'; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-c', c); n.style.backgroundColor = c;
    if (k) k.replaceWith(n); else document.body.appendChild(n);
  }
  let capTimer = 0;
  function capSoon() { clearTimeout(capTimer); capTimer = setTimeout(() => capPut(true), 80); }
  document.addEventListener('DOMContentLoaded', () => {
    capPut(true); capFilmWatch();
    // a layer on top of the page (greeting, window, sheet, loading sign, opening) opened or closed: put a fresh strip in
    const mine = (n) => n.nodeType !== 1 || n.id === 'cap';
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'childList') { if (m.target === document.body && [...m.addedNodes, ...m.removedNodes].some((n) => !mine(n))) return capSoon(); }
        else if (m.target.parentNode === document.body && m.target.id !== 'cap') return capSoon();
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  window.addEventListener('pageshow', () => capPut(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) capPut(true); });
  applyTheme();
  // the top bar gets its background, and the new-request button shrinks, once the page has scrolled
  function onScroll() { if (!document.body) return; document.body.classList.toggle('look-scrolled', (window.scrollY || 0) > 12); capPut(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('DOMContentLoaded', onScroll);
  if (window.matchMedia) { try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); capPut(); }); } catch (e) { /* old phones */ } }
  // v89: the loading sign, the Flare logo filling with colour from the bottom. It appears only when something
  // has been loading for more than a quarter of a second, and goes the moment nothing is loading any more,
  // so it never holds anything back. It never blocks a tap (the buttons keep their own guard).
  // v91: the loading signs, one at a time and never over the page.
  //  - a page that is waiting for its data shows grey shapes in its own place (skel below);
  //  - a pressed button that waits for the server shows a small Flare flame beside its words;
  //  - otherwise the thin orange bar at the top, as before.
  // Nothing shows in the first quarter of a second, so what opens at once shows nothing.
  const FLAME = '<span class="fl-flame" aria-hidden="true"><svg viewBox="20 0 76 150"><path d="M52 150 C22 128 24 88 46 56 C50 74 58 78 62 64 C70 44 64 20 58 0 C90 32 94 84 80 118 C74 136 64 148 52 150Z" fill="currentColor"/><path class="fl-core" d="M54 150 C38 138 40 116 52 100 C54 112 60 114 62 106 C68 120 66 140 54 150Z" fill="currentColor"/></svg></span>';
  const loader = (function () {
    let n = 0, timer = null, btn = null, btnId = '', lastBtn = null, lastAt = 0;
    window.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('button, .btn') : null;
      if (!b) return;
      // a second press on a button that is still waiting does nothing
      if (b.classList.contains('fl-pend')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (b.closest('.bottom-nav') || b.classList.contains('nav-item')) return;
      lastBtn = b; lastAt = Date.now();
    }, true);
    function clearBtn() {
      document.querySelectorAll('.fl-flame').forEach((f) => f.remove());
      document.querySelectorAll('.fl-busy, .fl-pend').forEach((b) => b.classList.remove('fl-busy', 'fl-pend'));
      btn = null; btnId = '';
    }
    function show() {
      timer = null;
      if (n <= 0) return;
      if (document.querySelector('.sk-wrap')) return; // the page shows its own grey shapes
      let b = btn;
      if (b && !b.isConnected && btnId) b = document.getElementById(btnId);
      if (b && b.isConnected && b.offsetParent !== null) {
        b.classList.add('fl-busy', 'fl-pend');
        if (!b.querySelector('.fl-flame')) b.insertAdjacentHTML('afterbegin', FLAME);
        btn = b;
      }
      // with no button and no grey shapes, the orange bar at the top is the sign
    }
    function start() {
      n++;
      if (n !== 1) return;
      const b = lastBtn && Date.now() - lastAt < 1000 ? lastBtn : null;
      lastBtn = null;
      btn = b; btnId = b && b.id ? b.id : '';
      if (b) b.classList.add('fl-pend');
      if (!timer) timer = setTimeout(show, 250);
    }
    function stop() {
      n = Math.max(0, n - 1);
      if (n > 0) return;
      if (timer) { clearTimeout(timer); timer = null; }
      clearBtn();
    }
    return { start, stop, busy: () => n };
  })();
  // v91: grey shapes in the place of the content while a page waits for its data, shaped like its cards
  function skel(kind) {
    const S = (st, c) => '<span class="sk' + (c ? ' ' + c : '') + '" style="' + st + '"></span>';
    const ln = (w, m) => S('width:' + w + ';height:12px;margin-top:' + (m || 10) + 'px');
    const row = () => '<div class="sk-row">' + S('width:46px;height:46px;border-radius:14px;flex:none') + '<div class="sk-col">' + ln('55%', 2) + ln('85%') + ln('35%') + '</div></div>';
    let h = '';
    if (kind === 'dash') {
      const stat = '<div class="stat">' + S('width:46px;height:46px;border-radius:14px') + ln('62%', 14) + S('width:38%;height:34px;margin-top:8px') + ln('70%', 8) + S('height:44px;margin-top:12px') + '</div>';
      const mini = '<div class="mini">' + S('width:36px;height:36px;border-radius:11px;flex:none') + '<span class="sk-col">' + ln('70%', 0) + '</span>' + S('width:24px;height:20px;flex:none') + '</div>';
      const sess = window.FLARE_APP && window.FLARE_APP.state && window.FLARE_APP.state.session; // v94: the money card for the roles that have it
      const money = !!(sess && ['GS Manager', 'Owner', 'Engineer'].indexOf(sess.role) !== -1);
      const tri = '<div class="sk-tri">' + S('height:34px') + S('height:34px') + S('height:34px') + '</div>';
      h = '<div class="dash-hero"><div class="dash-hero-top">' + S('width:46%;height:36px') + S('width:96px;height:38px;border-radius:999px') + '</div>' + S('width:170px;height:44px;margin-top:12px;border-radius:14px') + '</div>'
        + (money ? '<div class="mh mh-sk">' + ln('34%', 0) + S('height:42px;margin-top:12px;border-radius:999px') + ln('30%', 16) + S('width:58%;height:40px;margin-top:8px') + tri + '<div class="sk-band"></div>'
          + '<div class="sk-bars">' + S('height:70px') + S('height:104px') + S('height:46px') + S('height:24px') + S('height:12px') + '</div></div>' + '<div class="dg-sec">' + S('width:120px;height:12px') + '</div>' : '')
        + '<div class="stat-grid with-charts">' + stat + stat + stat + stat + '</div>' + '<div class="stat-note">' + S('width:80%;height:12px;margin:3px 0') + '</div>'
        + '<div class="stat-mini">' + mini + mini + '</div>'
        + '<div class="card">' + ln('42%', 2) + S('height:170px;margin-top:16px;border-radius:14px') + '</div>'
        + '<div class="card">' + ln('48%', 2) + row() + row() + row() + '</div>';
    } else if (kind === 'report') {
      h = ln('30%', 0) + S('width:62%;height:22px;margin-top:10px') + ln('25%')
        + '<div class="sk-tiles">' + [1, 2, 3, 4].map(() => S('height:64px;border-radius:14px')).join('') + '</div>'
        + [1, 2, 3, 4, 5].map((x) => ln(x % 2 ? '100%' : '88%', 14)).join('') + S('height:150px;margin-top:18px;border-radius:14px');
    } else if (kind === 'detail') {
      h = '<div class="sk-top">' + S('width:96px;height:38px;border-radius:999px') + ln('80px', 0) + '</div>'
        + '<div class="card"><div class="sk-row" style="border:0;padding:0">' + S('width:52px;height:52px;border-radius:16px;flex:none') + '<div class="sk-col">' + S('width:50%;height:18px;margin-top:6px') + ln('35%') + '</div></div>'
        + '<div class="sk-pills">' + S('width:96px;height:24px;border-radius:999px') + S('width:64px;height:24px;border-radius:999px') + '</div>'
        + ln('92%', 16) + ln('70%') + ln('55%', 18) + ln('48%') + ln('52%') + ln('44%') + '</div>'
        + '<div class="card">' + ln('40%', 2) + ln('90%', 14) + ln('75%') + '</div>';
    } else if (kind === 'rest') {
      h = '<div class="card">' + ln('40%', 2) + ln('90%', 14) + ln('75%') + S('height:90px;margin-top:14px;border-radius:14px') + '</div>';
    } else if (kind === 'tabs' || kind === 'atabs') {
      h = (kind === 'tabs' ? '<div class="sk-head">' + S('width:40%;height:24px') + '</div>' : '') + S('height:44px;border-radius:16px;margin-bottom:12px' + (kind === 'tabs' ? ';margin-top:10px' : ''))
        + '<div class="card">' + ln('40%', 2) + row() + row() + row() + '</div>';
    } else if (kind === 'lines') {
      h = ln('90%', 6) + ln('75%') + ln('82%') + ln('60%');
    } else {
      h = '<div class="card">' + ln('40%', 2) + row() + row() + row() + '</div>';
    }
    const lbl = document.documentElement.lang === 'en' ? 'Loading' : 'جارٍ التحميل';
    return '<div class="sk-wrap sk-' + (kind || 'list') + '" role="status" aria-busy="true" aria-label="' + lbl + '">' + h + '</div>';
  }

  // v91: after a failed call, any grey shapes still on the screen become a short message with a retry button
  function skelFail() {
    if (window.FLARE_API && window.FLARE_API._pending > 0) return;
    const en = document.documentElement.lang === 'en';
    document.querySelectorAll('.sk-wrap').forEach((w) => {
      const box = document.createElement('div');
      box.className = 'card sk-fail';
      box.setAttribute('role', 'alert');
      box.innerHTML = '<div>' + (en ? 'Could not load. Check the connection and try again.' : 'تعذّر التحميل. تحقق من الاتصال وحاول مرة أخرى.') + '</div>'
        + '<button type="button" class="btn btn-outline btn-sm">' + (en ? 'Try again' : 'إعادة المحاولة') + '</button>';
      box.querySelector('button').onclick = () => { const A = window.FLARE_APP; if (!A || !A.state) return; if (A.state.route === 'detail') A.navigate('detail', { requestId: A.state.selectedRequestId }); else A.navigate(A.state.route); };
      w.replaceWith(box);
    });
  }

  window.FLARE_LOOK = { icon, catIcon, catMini, initials, themePick, setTheme, loader, skel, skelFail };
})();
