/* v101: the opening film (Ahmed): a signal flare fired into the dusk sky bursts and draws the Flare flame in the logo's orange.
   It plays each time the app opens. A tap skips to the end. If the app is ready before the film ends, the film just ends;
   if the film ends first, the flame stays until the app is ready. Reduced motion: the still flame until the app is ready.
   app.js calls FLARE_OPENING.hold(fn) in place of removing the start-up screen; fn removes it once the film is over. */
(function () {
  var s = document.getElementById('boot-splash');
  if (!s || !window.renderFilm || !window.FG_T) return;
  var T = window.FG_T, HOLD = T.end0 - 0.01;
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'fg-cv'; s.appendChild(cv); s.classList.add('fg-on');
  var W = 0, H = 0, clock = 0, last = null, offset = 0, ready = false, done = null, endStart = null, over = false, failed = false, raf = 0, tgt = null;
  function size() { var d = Math.min(window.devicePixelRatio || 1, 2); W = cv.width = Math.round(innerWidth * d); H = cv.height = Math.round(innerHeight * d); }
  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function target() { // where the logo sits in the real header, so the flame lands on it
    var l = document.querySelector('.topbar-logo'); if (!l) return null;
    var r = l.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var d = W / innerWidth; return { x: (r.left + r.width * 0.231) * d, y: (r.top + r.height * 0.5) * d, h: r.height * 0.95 * d };
  }
  function fail() { failed = true; cancelAnimationFrame(raf); try { cv.remove(); } catch (e) {} s.classList.remove('fg-on'); if (done) { var f = done; done = null; f(); } }
  function finish() { if (over) return; over = true; cancelAnimationFrame(raf); if (done) done(); }
  function draw(t) { ctx.setTransform(1, 0, 0, 1, 0, 0); window.renderFilm(ctx, W, H, t, theme(), { live: true, target: tgt }); }
  function frame(now) {
    try {
      // the film's clock moves at most 1/10 s per frame, so a phone busy loading the app still shows every part of it
      clock += last == null ? 0 : Math.min((now - last) / 1000, 0.1); last = now;
      var t = clock + offset;
      if (endStart == null && t >= HOLD) { t = HOLD; if (ready) { endStart = clock; tgt = target(); } }
      if (endStart != null) { t = T.end0 + (clock - endStart); if (t >= T.end1) { finish(); return; } }
      draw(t);
      raf = requestAnimationFrame(frame);
    } catch (e) { fail(); }
  }
  s.addEventListener('pointerdown', function () { // a tap skips to the end
    if (over || failed || endStart != null || reduce) return;
    var t = clock + offset; if (t < HOLD) offset += HOLD - t;
  });
  window.FLARE_OPENING = {
    hold: function (fn) { if (failed || over) return false; done = fn; ready = true; if (reduce) finish(); return true; }
  };
  try {
    size(); addEventListener('resize', function () { size(); if (reduce && !over) draw(HOLD); });
    if (reduce) draw(HOLD); else { draw(0); raf = requestAnimationFrame(frame); }
  } catch (e) { fail(); }
})();
