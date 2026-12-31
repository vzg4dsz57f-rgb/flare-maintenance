/* v81: New Year greeting and falling snow, from the release until the end of January 2, 2027 (Kuwait time),
   then off by itself. The greeting shows at every fresh opening of the app; the snow keeps falling while the
   app is open, on every page. Taps and scrolling pass through the snow. */
(function () {
  'use strict';
  const END = Date.parse('2027-01-02T21:00:00Z'); // end of January 2, Kuwait time (UTC+3)
  const now = () => (typeof window.FLARE_NY_NOW === 'number' ? window.FLARE_NY_NOW + (Date.now() - (window.FLARE_NY_T0 || Date.now())) : Date.now());
  const active = () => now() < END;
  if (!active()) return;
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function lang() {
    try { if (window.FLARE_I18N && window.FLARE_I18N.lang) return window.FLARE_I18N.lang; } catch (e) { /* ignore */ }
    try { return localStorage.getItem('flare_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  }
  const T = {
    ar: { title: 'كل عام وأنتم بخير', l1: 'شكرًا لجهودكم طوال العام،', l2: 'ونتمنى لكم سنة جديدة سعيدة وموفقة', sign: 'مع تحيات فلير', btn: 'دخول البرنامج' },
    en: { title: 'Happy New Year', l1: 'Thank you for your efforts all year,', l2: 'and we wish you a happy and successful new year', sign: 'Best wishes from Flare', btn: 'Open the app' }
  };
  const css = `
    #ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10001;}
    #ny-greet{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(15,23,42,.55);}
    #ny-greet .ny-card{background:#fff;border-radius:22px;max-width:340px;width:100%;padding:26px 20px 20px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.3);font-family:inherit;}
    #ny-greet img{height:48px;width:auto;}
    #ny-greet .ny-year{font-size:52px;font-weight:800;color:#ea580c;line-height:1.1;margin-top:10px;}
    #ny-greet .ny-title{font-size:24px;font-weight:800;color:#0f172a;margin:4px 0 12px;}
    #ny-greet .ny-text{font-size:15.5px;color:#334155;line-height:1.7;}
    #ny-greet .ny-sign{font-size:15px;font-weight:700;color:#0f172a;margin:12px 0 16px;}
    #ny-greet button{width:100%;border:0;border-radius:12px;background:#ea580c;color:#fff;font-size:17px;font-weight:700;padding:13px;font-family:inherit;cursor:pointer;}`;
  function addStyle() { const s = document.createElement('style'); s.id = 'ny-style'; s.textContent = css; document.head.appendChild(s); }

  function greet() {
    const t = T[lang()] || T.ar;
    const g = document.createElement('div');
    g.id = 'ny-greet';
    g.setAttribute('role', 'dialog');
    g.setAttribute('aria-modal', 'true');
    g.dir = lang() === 'en' ? 'ltr' : 'rtl';
    g.innerHTML = `<div class="ny-card"><img src="logo.png" alt="Flare"><div class="ny-year">2027</div><div class="ny-title"></div>
      <div class="ny-text"><div class="ny-l1"></div><div class="ny-l2"></div></div><div class="ny-sign"></div><button type="button"></button></div>`;
    g.querySelector('.ny-title').textContent = t.title;
    g.querySelector('.ny-l1').textContent = t.l1;
    g.querySelector('.ny-l2').textContent = t.l2;
    g.querySelector('.ny-sign').textContent = t.sign;
    const b = g.querySelector('button');
    b.textContent = t.btn;
    const close = () => { g.remove(); };
    b.onclick = close;
    g.addEventListener('click', (e) => { if (e.target === g) close(); });
    document.body.appendChild(g);
  }

  // Snow: a light canvas; soft blue-grey flakes with a white core so they show on light and dark pages.
  let cv = null, ctx = null, flakes = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(top) {
    const r = 1.4 + Math.random() * 2.6;
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, vy: 18 + r * 9 + Math.random() * 12, sw: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 1.2, a: 0.55 + Math.random() * 0.35 };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      const x = f.x + Math.sin(f.sw) * 6;
      ctx.beginPath(); ctx.arc(x, f.y, f.r + 0.8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(100,116,139,' + (f.a * 0.45).toFixed(2) + ')'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(241,245,249,' + f.a.toFixed(2) + ')'; ctx.fill();
    }
  }
  function step(ts) {
    raf = 0;
    if (!active()) { stopSnow(); return; }
    const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0;
    if (last && ts - last < 32) { raf = requestAnimationFrame(step); return; } // about 30 frames a second is enough
    last = ts;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt; f.sw += f.sp * dt;
      if (f.y - f.r > H) flakes[i] = make(true);
    }
    draw();
    raf = requestAnimationFrame(step);
  }
  function startSnow() {
    if (cv || !active()) return;
    cv = document.createElement('canvas'); cv.id = 'ny-snow'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); ctx = cv.getContext('2d'); size();
    const n = Math.max(18, Math.min(42, Math.round(W * H / 11000)));
    flakes = []; for (let i = 0; i < n; i++) flakes.push(make(false));
    if (reduce) { draw(); return; } // the phone asks for less motion: still flakes, no movement
    last = 0; raf = requestAnimationFrame(step);
  }
  function stopSnow() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (cv) cv.remove(); cv = null; ctx = null; flakes = [];
  }
  window.addEventListener('resize', () => { if (cv) { size(); draw(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
    else if (cv && !reduce && !raf && active()) { last = 0; raf = requestAnimationFrame(step); }
  });
  // A phone left open past the end date stops by itself.
  setInterval(() => { if (!active()) { stopSnow(); const g = document.getElementById('ny-greet'); if (g) g.remove(); } }, 60000);

  function go() { addStyle(); greet(); startSnow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.FLARE_NY = { active, startSnow, stopSnow };
})();
