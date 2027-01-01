/* Flare opening: a figure fires a signal flare into the dusk sky; the flare bursts and its sparks draw the Flare flame,
   which turns to copper. Everything is drawn on a canvas from the company's own logo shapes (no pictures, no downloads).
   renderFilm(ctx, w, h, t, theme) draws the frame at time t (seconds). renderLoop(ctx, s, p, theme) draws the small loading loop at phase p (0..1). */
(function () {
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const S = window.FG_SHAPES;
  // the flame emblem's box in the logo's own units
  const EB = { x0: 89.0, y0: 87.9, x1: 266.8, y1: 426.5 };
  const EC = { x: (EB.x0 + EB.x1) / 2, y: (EB.y0 + EB.y1) / 2 }, EH = EB.y1 - EB.y0;
  const KBC = { x: 178.2, y: 332.5 };
  const flameP = new Path2D(S.flame), kbP = new Path2D(S.kb), markP = new Path2D(S.mark);
  // points along the flame's outline, for the sparks to land on
  const OUT = (() => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    p.setAttribute('d', S.flame); svg.appendChild(p); document.documentElement.appendChild(svg);
    const L = p.getTotalLength(), n = 120, pts = [];
    for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
    svg.remove(); return { pts, L };
  })();

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const eo5 = (x) => 1 - Math.pow(1 - x, 5);
  const back = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const lerp = (a, b, x) => a + (b - a) * x;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- timing (seconds) ----------
  const T = { raise0: .25, raise1: 1.05, shot: 1.40, burst: 2.34, end0: 3.66, end1: 4.06 }; // v103: a longer, clearer raise
  window.FG_LENGTH = T.end1; window.FG_T = T;

  // ---------- copper ----------
  function copper(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    // v101: the Flare logo's own orange (Ahmed), with only a soft light from the top left
    g.addColorStop(0, '#f57a45'); g.addColorStop(.35, '#ea5c2d'); g.addColorStop(1, '#dc5125');
    return g;
  }
  // the flame emblem at centre (cx, cy), height hh, in the logo's orange. hole: 0..1 how open the kettlebell is. fill: 0..1. sweep: -1 none, else 0..1
  function emblem(ctx, cx, cy, hh, fill, hole, sweep, glow) {
    const s = hh / EH;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-EC.x, -EC.y);
    if (glow > 0) { ctx.save(); ctx.shadowColor = 'rgba(255,140,60,' + (.55 * glow) + ')'; ctx.shadowBlur = 40 * s * 2.2; ctx.fillStyle = 'rgba(255,120,40,' + (.35 * glow * fill) + ')'; if (hole > 0) { const m = new DOMMatrix().translate(KBC.x, KBC.y).scale(hole, hole).translate(-KBC.x, -KBC.y); const gp = new Path2D(); gp.addPath(flameP); gp.addPath(kbP, m); ctx.fill(gp, 'evenodd'); } else ctx.fill(flameP); ctx.restore(); }
    // body
    ctx.save(); ctx.globalAlpha = fill;
    ctx.beginPath(); ctx.rect(EB.x0 - 20, EB.y0 - 20, 240, 380);
    if (hole > 0) { // cut the kettlebell, scaled from its centre
      const k = hole; const m = new DOMMatrix().translate(KBC.x, KBC.y).scale(k, k).translate(-KBC.x, -KBC.y);
      const p = new Path2D(); p.addPath(flameP); p.addPath(kbP, m); ctx.clip(p, 'evenodd');
    } else ctx.clip(flameP);
    ctx.fillStyle = copper(ctx, EB.x0, EB.y0, EB.x1, EB.y1); ctx.fillRect(EB.x0 - 20, EB.y0 - 20, 240, 380);
    // brushed metal: fine horizontal strokes
    ctx.globalAlpha = fill * .025; ctx.strokeStyle = '#fff'; ctx.lineWidth = .6;
    for (let y = EB.y0; y < EB.y1; y += 2.2) { ctx.beginPath(); ctx.moveTo(EB.x0 - 10, y + rnd(y) * .8); ctx.lineTo(EB.x1 + 10, y); ctx.stroke(); }
    ctx.globalAlpha = fill;
    // bevel: light edge top-left, dark edge bottom-right
    const bev = ctx.createLinearGradient(EB.x0, EB.y0, EB.x1, EB.y1);
    bev.addColorStop(0, 'rgba(255,214,180,.75)'); bev.addColorStop(.45, 'rgba(255,200,160,.15)'); bev.addColorStop(.55, 'rgba(120,35,10,.12)'); bev.addColorStop(1, 'rgba(120,35,10,.45)');
    ctx.strokeStyle = bev; ctx.lineWidth = 7; ctx.stroke(flameP);
    if (hole > 0) { const k = hole; const m = new DOMMatrix().translate(KBC.x, KBC.y).scale(k, k).translate(-KBC.x, -KBC.y); const kp = new Path2D(); kp.addPath(kbP, m);
      const bev2 = ctx.createLinearGradient(EB.x1, EB.y1, EB.x0, EB.y0); bev2.addColorStop(0, 'rgba(255,220,180,.9)'); bev2.addColorStop(.5, 'rgba(255,200,150,.1)'); bev2.addColorStop(1, 'rgba(120,35,10,.45)');
      ctx.strokeStyle = bev2; ctx.lineWidth = 6; ctx.stroke(kp); }
    // the sweep of light
    if (sweep >= 0 && sweep <= 1) {
      const x = lerp(EB.x0 - 160, EB.x1 + 60, sweep);
      const g = ctx.createLinearGradient(x, EB.y0, x + 100, EB.y0 + 60);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,248,235,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(EB.x0 - 20, EB.y0 - 20, 240, 380); ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore(); ctx.restore();
  }
  function outlineStroke(ctx, cx, cy, hh, prog, alpha, lw) {
    if (prog <= 0 || alpha <= 0) return;
    const s = hh / EH;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-EC.x, -EC.y);
    ctx.setLineDash([OUT.L * prog, OUT.L]); ctx.lineDashOffset = 0;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,170,70,' + alpha + ')'; ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(255,214,140,' + alpha + ')'; ctx.lineWidth = lw / s; ctx.stroke(flameP);
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,250,230,' + alpha + ')'; ctx.lineWidth = lw * .4 / s; ctx.stroke(flameP);
    ctx.restore();
  }
  function glowDot(ctx, x, y, r, a, core) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,248,225,' + a + ')'); g.addColorStop(.25, 'rgba(255,190,90,' + (a * .85) + ')'); g.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (core) { ctx.fillStyle = 'rgba(255,255,245,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, core, 0, 7); ctx.fill(); }
  }

  // ---------- the figure: a man in a dishdasha and ghutra, in silhouette, side view facing right ----------
  // all in reference units (the frame is 390 x 844); feet at (fx, fy)
  function figure(ctx, fx, fy, armA, lit, lean) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean);
    const body = new Path2D();
    // robe: shoulders to hem, a slight flare at the hem
    body.moveTo(-17, -128); body.bezierCurveTo(-21, -100, -25, -40, -27, -4); body.lineTo(27, -4);
    body.bezierCurveTo(25, -40, 22, -100, 17, -128); body.bezierCurveTo(10, -136, -10, -136, -17, -128); body.closePath();
    // feet
    body.ellipse(-9, -2, 10, 3.2, 0, 0, 7); body.ellipse(12, -2, 11, 3.2, 0, 0, 7);
    // head
    body.moveTo(12, -152); body.arc(3, -152, 11.5, 0, 7);
    // nose and chin, facing right
    body.moveTo(13.5, -154); body.lineTo(16.5, -149.5); body.lineTo(13.5, -148); body.closePath();
    // ghutra: over the head, falling behind to the shoulders
    const gh = new Path2D();
    gh.moveTo(-9, -158); gh.bezierCurveTo(-6, -170, 12, -171, 15, -160); gh.lineTo(14, -157);
    gh.bezierCurveTo(8, -163, -3, -163, -6, -154); gh.bezierCurveTo(-9, -146, -14, -136, -22, -124);
    gh.bezierCurveTo(-24, -120, -19, -119, -15, -122); gh.bezierCurveTo(-11, -130, -9, -140, -9, -158); gh.closePath();
    // the agal band on the head
    const ag = new Path2D(); ag.ellipse(3, -161.5, 12, 3, -.05, 0, 7);
    // raised arm: wide sleeve from the shoulder, then the hand and the flare gun
    const sh = { x: 9, y: -124 }, L1 = 58;
    const ax = Math.sin(armA), ay = -Math.cos(armA);
    const hx = sh.x + ax * L1, hy = sh.y + ay * L1;
    const arm = new Path2D(); const nx = -ay, ny = ax;
    arm.moveTo(sh.x + nx * 8, sh.y + ny * 8); arm.lineTo(hx + nx * 4.6, hy + ny * 4.6);
    arm.lineTo(hx - nx * 4.6, hy - ny * 4.6); arm.lineTo(sh.x - nx * 8, sh.y - ny * 8); arm.closePath();
    arm.moveTo(hx + 5.5, hy); arm.arc(hx, hy, 5.5, 0, 7);
    ctx.fillStyle = '#120d18';
    ctx.fill(body); ctx.fill(gh); ctx.fill(arm);
    ctx.fillStyle = '#0a070d'; ctx.fill(ag);
    // the flare gun: held up in the fist, a dark frame with its trigger guard and a wide orange barrel pointing the way the arm points
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(armA);
    ctx.fillStyle = '#1b1420';
    ctx.beginPath(); ctx.roundRect(-4.5, -13, 14, 10, 2); ctx.fill(); // frame
    ctx.beginPath(); ctx.moveTo(-4.5, -12); ctx.lineTo(-8, -14.5); ctx.lineTo(-7, -9); ctx.lineTo(-4.5, -8); ctx.fill(); // hammer
    ctx.strokeStyle = '#1b1420'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(7.5, -3.5, 3.6, -Math.PI * .45, Math.PI * .75); ctx.stroke(); // trigger guard
    ctx.fillStyle = '#e8641f'; ctx.beginPath(); ctx.roundRect(-3.5, -37, 12, 26, 2.5); ctx.fill(); // barrel (signal orange)
    ctx.fillStyle = '#b4470f'; ctx.fillRect(-3.5, -16, 12, 3); // hinge band
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(-2, -35, 1.8, 18); // a glint on the barrel
    ctx.fillStyle = '#2a1d10'; ctx.beginPath(); ctx.ellipse(2.5, -37, 6, 1.7, 0, 0, 7); ctx.fill(); // muzzle
    ctx.restore();
    ctx.fillStyle = '#120d18'; ctx.beginPath(); ctx.arc(hx, hy, 5.8, 0, 7); ctx.fill(); // the fist
    // rim light from the shot, only on the figure
    if (lit > 0) {
      ctx.save(); const all = new Path2D(); all.addPath(body); all.addPath(gh); all.addPath(arm); ctx.clip(all);
      const g = ctx.createRadialGradient(hx + 10, hy - 30, 0, hx + 10, hy - 30, 200);
      g.addColorStop(0, 'rgba(255,190,110,' + (.9 * lit) + ')'); g.addColorStop(.45, 'rgba(255,120,40,' + (.4 * lit) + ')'); g.addColorStop(1, 'rgba(255,100,30,0)');
      ctx.fillStyle = g; ctx.fillRect(-80, -260, 200, 280); ctx.restore();
    }
    ctx.restore();
    const c = Math.cos(lean), sn = Math.sin(lean);
    const mx = hx + 2.5 * Math.cos(armA) + 37 * Math.sin(armA), my = hy + 2.5 * Math.sin(armA) - 37 * Math.cos(armA); // muzzle, before the lean
    return { x: fx + mx * c - my * sn, y: fy + mx * sn + my * c };
  }

  // ---------- the figure (v103): a Gulf man in a white dishdasha, white ghutra and black agal, side view facing right ----------
  // local units, feet at (0, 0), about 186 tall; the raised arm turns at the near shoulder
  const SH = { x: 16, y: -137 }, L1 = 30, LA = 30; // upper arm, forearm
  const SKIN = '#c68a5c', SKIN_D = '#9c6640', INK = '#15111a';
  function rot(px, py, a) { return { x: px * Math.cos(a) - py * Math.sin(a), y: px * Math.sin(a) + py * Math.cos(a) }; }
  function muzzleLocal(A, B) { B = B || 0; const e = rot(0, -L1, A), m = rot(-7, -(LA + 43), A + B); return { x: SH.x + e.x + m.x, y: SH.y + e.y + m.y }; }
  function cloth(ctx, x0, x1, light) { // white cotton lit by the sunset from the right, cool shade on the left
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#a89fbd'); g.addColorStop(.3, '#ddd6d6'); g.addColorStop(.7, '#f6efe6'); g.addColorStop(1, light || '#ffd6ad');
    return g;
  }
  function figure2(ctx, A, B, lit, tilt, sway) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // shadow on the ground
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(4, 0, 34, 5, 0, 0, 7); ctx.fill();
    // sandals and a little of the feet
    ctx.fillStyle = '#4a2f1c'; ctx.beginPath(); ctx.ellipse(-9, -1.6, 11, 2.8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(14, -1.6, 12, 2.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(18, -4.2, 7, 2.4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-5, -4.2, 6, 2.2, 0, 0, 7); ctx.fill();
    // the dishdasha
    const robe = new Path2D();
    robe.moveTo(-7, -148); robe.bezierCurveTo(-14, -146, -19, -143, -20, -137);
    robe.bezierCurveTo(-22, -110, -23 - sway, -60, -26 - sway * 2, -6); robe.quadraticCurveTo(0, -3, 26 + sway * 3, -6);
    robe.bezierCurveTo(24 + sway, -50, 22, -105, 18, -135); robe.bezierCurveTo(16, -142, 12, -147, 9, -149); robe.closePath();
    ctx.fillStyle = cloth(ctx, -26, 26); ctx.fill(robe);
    ctx.save(); ctx.clip(robe);
    const dn = ctx.createLinearGradient(0, -150, 0, 0); dn.addColorStop(0, 'rgba(255,255,255,0)'); dn.addColorStop(.6, 'rgba(70,50,90,.06)'); dn.addColorStop(1, 'rgba(70,50,90,.22)');
    ctx.fillStyle = dn; ctx.fillRect(-30, -150, 60, 150);
    ctx.strokeStyle = 'rgba(105,88,125,.30)'; ctx.lineWidth = 1.1; // folds
    for (const [a, b, c, d] of [[-5, -104, -9, -6], [5, -112, 8, -6], [-14, -74, -17, -8], [15, -66, 18, -8], [-1, -60, -2, -8]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.bezierCurveTo(a - 2, (b + d) / 2, c + 1, d - 30, c, d); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(105,88,125,.38)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(10.5, -146); ctx.lineTo(12, -110); ctx.stroke(); // front placket
    ctx.fillStyle = 'rgba(105,88,125,.5)'; for (const y of [-138, -128, -118]) { ctx.beginPath(); ctx.arc(11.5, y, .9, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,75,110,.45)'; ctx.lineWidth = .8; ctx.stroke(robe);
    // the neck and the face
    ctx.fillStyle = SKIN_D; ctx.fillRect(1, -154, 8, 8);
    ctx.save(); ctx.translate(5, -150); ctx.rotate(-tilt); ctx.translate(-5, 150);
    const head = new Path2D(); head.ellipse(5.5, -163, 10.5, 12.5, 0, 0, 7);
    ctx.fillStyle = SKIN; ctx.fill(head);
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(14.6, -168); ctx.bezierCurveTo(16.5, -165, 19.6, -161.5, 18.6, -160); ctx.quadraticCurveTo(17, -158.8, 14.8, -159.2); ctx.closePath(); ctx.fill(); // nose
    ctx.strokeStyle = SKIN_D; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(16.8, -160.4); ctx.quadraticCurveTo(16, -159.7, 15.2, -160); ctx.stroke(); // nostril
    ctx.fillStyle = '#231710'; // short beard along the jaw, and the moustache
    ctx.beginPath(); ctx.moveTo(1, -161); ctx.quadraticCurveTo(2, -151, 9, -149.5); ctx.quadraticCurveTo(14.5, -149.5, 16, -153.5); ctx.lineTo(13.5, -155.5);
    ctx.quadraticCurveTo(9, -152.5, 5, -156); ctx.quadraticCurveTo(3.5, -158.5, 4, -161); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#231710'; ctx.beginPath(); ctx.moveTo(12.5, -157.2); ctx.quadraticCurveTo(15, -157.8, 16.6, -157); ctx.stroke();
    ctx.fillStyle = '#f7f1ea'; ctx.beginPath(); ctx.ellipse(11.6, -165.6, 2.3, 1.45, -.15, 0, 7); ctx.fill(); // eye, looking up
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(12.6, -166.2, 1.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(13, -166.6, .4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2416'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(9.3, -166.6); ctx.quadraticCurveTo(11.6, -167.8, 13.9, -166.4); ctx.stroke(); // upper lid
    ctx.strokeStyle = '#1c120c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(8.6, -168.6); ctx.quadraticCurveTo(11.4, -170.6, 14.6, -169.6); ctx.stroke(); // brow, set firm
    ctx.strokeStyle = '#5a2e1c'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(13.4, -154.9); ctx.quadraticCurveTo(14.8, -154, 16, -155.2); ctx.stroke(); // a small smile
    ctx.fillStyle = 'rgba(255,190,140,.35)'; ctx.beginPath(); ctx.ellipse(13, -161, 2.6, 2, 0, 0, 7); ctx.fill(); // warm light on the cheek
    // the ghutra: over the head, framing the face, falling down the back and over the near shoulder
    const gh = new Path2D();
    gh.moveTo(15.5, -171); gh.bezierCurveTo(14, -183, -2, -189, -11, -178);
    gh.bezierCurveTo(-16, -166, -18, -150, -26 - sway * 3, -128); gh.quadraticCurveTo(-21 - sway * 3, -121, -15, -124);
    gh.bezierCurveTo(-11, -134, -8, -142, -4, -148); gh.lineTo(2, -149);
    gh.bezierCurveTo(1, -156, 1, -163, 4, -168); gh.quadraticCurveTo(9, -171, 15.5, -171); gh.closePath();
    ctx.fillStyle = cloth(ctx, -26, 16, '#ffe0c0'); ctx.fill(gh);
    const flap = new Path2D(); // the front tail over the shoulder
    flap.moveTo(2, -150); flap.bezierCurveTo(6, -140, 12, -128, 15 + sway * 2, -116); flap.lineTo(8 + sway * 2, -114); flap.bezierCurveTo(5, -126, 1, -137, -3, -147); flap.closePath();
    ctx.fillStyle = cloth(ctx, -3, 16, '#ffe0c0'); ctx.fill(flap);
    ctx.strokeStyle = 'rgba(95,80,115,.42)'; ctx.lineWidth = .8; ctx.stroke(gh); ctx.stroke(flap);
    ctx.strokeStyle = 'rgba(95,80,115,.28)'; ctx.lineWidth = .9; // folds in the cloth
    for (const [a, b, c, d] of [[-8, -174, -19, -132], [-3, -166, -12, -137], [4, -145, 11, -120]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 - 2, (b + d) / 2, c, d); ctx.stroke(); }
    // the agal: two black cords round the head, with the two tails at the back
    ctx.strokeStyle = '#0c0a0e'; ctx.lineWidth = 2.7;
    ctx.beginPath(); ctx.moveTo(15.6, -174.4); ctx.quadraticCurveTo(3, -177.6, -12.4, -177); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14.6, -177.9); ctx.quadraticCurveTo(2, -181.2, -12.6, -180.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = .7; // a little shine on the cords
    ctx.beginPath(); ctx.moveTo(13, -175); ctx.quadraticCurveTo(3, -177.8, -8, -177.6); ctx.stroke();
    ctx.strokeStyle = '#0c0a0e'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-12.5, -178); ctx.quadraticCurveTo(-15, -170, -16.5, -160); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11.5, -178); ctx.quadraticCurveTo(-13, -171, -13.6, -162); ctx.stroke();
    ctx.fillStyle = '#0c0a0e'; ctx.beginPath(); ctx.ellipse(-16.5, -158.5, 1.5, 2.4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-13.6, -160.5, 1.5, 2.4, 0, 0, 7); ctx.fill();
    ctx.restore();
    // the raised arm: a rounded shoulder, the white sleeve, the hand, and the orange flare pistol pointing the way the arm points
    ctx.save(); ctx.translate(SH.x, SH.y); ctx.rotate(A);
    const cl = cloth(ctx, -10, 10);
    ctx.fillStyle = cl; ctx.beginPath(); ctx.arc(0, 0, 9.6, 0, 7); ctx.fill(); // the shoulder, round, so the sleeve grows out of it
    const up = new Path2D(); up.moveTo(-9.4, -2); up.bezierCurveTo(-8.8, -12, -7.9, -22, -7.4, -L1); up.lineTo(7.4, -L1); up.bezierCurveTo(7.9, -22, 8.8, -12, 9.4, -2); up.arc(0, -2, 9.4, 0, Math.PI); up.closePath();
    ctx.fillStyle = cl; ctx.fill(up);
    ctx.strokeStyle = 'rgba(95,80,115,.42)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(-9.4, -2); ctx.bezierCurveTo(-8.8, -12, -7.9, -22, -7.4, -L1); ctx.moveTo(9.4, -2); ctx.bezierCurveTo(8.8, -12, 7.9, -22, 7.4, -L1); ctx.stroke();
    ctx.strokeStyle = 'rgba(95,80,115,.22)'; ctx.lineWidth = .8; // the cloth pulled by the raised arm
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-2, -8, 4, -14); ctx.moveTo(-3, 5); ctx.quadraticCurveTo(1, -4, 6, -8); ctx.stroke();
    ctx.translate(0, -L1); ctx.rotate(B);
    const sl = new Path2D(); sl.moveTo(-7.4, 0); sl.bezierCurveTo(-7, -10, -6.4, -20, -6, -LA); sl.lineTo(6, -LA); sl.bezierCurveTo(6.4, -20, 7, -10, 7.4, 0); sl.arc(0, 0, 7.4, 0, Math.PI); sl.closePath();
    ctx.fillStyle = cloth(ctx, -9, 9); ctx.fill(sl);
    ctx.strokeStyle = 'rgba(95,80,115,.42)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(-7.4, 0); ctx.bezierCurveTo(-7, -10, -6.4, -20, -6, -LA); ctx.moveTo(7.4, 0); ctx.bezierCurveTo(7, -10, 6.4, -20, 6, -LA); ctx.stroke();
    ctx.strokeStyle = 'rgba(95,80,115,.26)'; ctx.lineWidth = .8;
    for (const y of [-3, -9]) { ctx.beginPath(); ctx.moveTo(-6.5, y); ctx.quadraticCurveTo(0, y - 3, 6.5, y + 1); ctx.stroke(); }
    ctx.fillStyle = '#e4dcd2'; ctx.beginPath(); ctx.roundRect(-6.2, -LA - 1, 12.4, 3.4, 1.2); ctx.fill(); // cuff
    const H0 = -LA - 3; // the wrist
    // the flare pistol, side view: wide orange barrel on top, black body with hammer and trigger guard, grip down into the hand
    ctx.fillStyle = '#1d1820';
    ctx.beginPath(); ctx.moveTo(-3, H0 - 2); ctx.lineTo(9, H0 - 4); ctx.lineTo(10, H0 - 11); ctx.lineTo(-2, H0 - 11); ctx.closePath(); ctx.fill(); // grip, held in the hand
    ctx.beginPath(); ctx.roundRect(-11, H0 - 17, 12, 9, 2); ctx.fill(); // body
    ctx.beginPath(); ctx.moveTo(-11, H0 - 9); ctx.quadraticCurveTo(-15, H0 - 8, -15.5, H0 - 4.5); ctx.lineTo(-12.5, H0 - 5); ctx.quadraticCurveTo(-12, H0 - 7, -10, H0 - 8); ctx.closePath(); ctx.fill(); // hammer
    const bar = ctx.createLinearGradient(-13, 0, -1, 0); bar.addColorStop(0, '#ff8d4d'); bar.addColorStop(.45, '#ee6a25'); bar.addColorStop(1, '#c9521a');
    ctx.fillStyle = bar; ctx.beginPath(); ctx.roundRect(-13, H0 - 44, 12, 29, 2.5); ctx.fill(); // barrel
    ctx.fillStyle = '#b4470f'; ctx.fillRect(-13, H0 - 19, 12, 3); // breech band
    ctx.fillStyle = '#c9521a'; ctx.fillRect(-13.6, H0 - 44.5, 13.2, 3.4); // muzzle ring
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-11.6, H0 - 40, 1.7, 18); // shine
    ctx.fillStyle = '#2a1d10'; ctx.beginPath(); ctx.ellipse(-7, H0 - 44.6, 5.2, 1.4, 0, 0, 7); ctx.fill(); // bore
    // the hand round the grip: fingers wrapped from the far side, index finger in the guard, thumb over the top
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(-3.5, H0 - 12.5, 12.5, 12, 4); ctx.fill();
    ctx.strokeStyle = SKIN_D; ctx.lineWidth = .75;
    for (const y of [H0 - 10, H0 - 7, H0 - 4]) { ctx.beginPath(); ctx.moveTo(4.5, y); ctx.quadraticCurveTo(7.5, y - .4, 9, y + .8); ctx.stroke(); } // finger creases
    ctx.beginPath(); ctx.moveTo(9, H0 - 12); ctx.bezierCurveTo(10.5, H0 - 9, 10.5, H0 - 3, 8.6, H0 - 1); ctx.stroke(); // knuckles
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(-5.2, H0 - 11.5, 2.2, 4.6, -.3, 0, 7); ctx.fill(); // thumb over the body
    ctx.stroke();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(1.5, H0 - 18.5, 3, 7, 1.5); ctx.fill(); // index finger on the trigger
    ctx.strokeStyle = '#1d1820'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(1, H0 - 17); ctx.quadraticCurveTo(7.5, H0 - 18.5, 7, H0 - 12); ctx.stroke(); // trigger guard
    ctx.restore();
    // the light of the shot
    if (lit > 0) {
      const m = muzzleLocal(A, B);
      ctx.save(); ctx.globalCompositeOperation = 'source-atop';
      const g = ctx.createRadialGradient(m.x, m.y + 10, 0, m.x, m.y + 10, 190);
      g.addColorStop(0, 'rgba(255,196,120,' + (.85 * lit) + ')'); g.addColorStop(.4, 'rgba(255,130,50,' + (.38 * lit) + ')'); g.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = g; ctx.fillRect(-80, -260, 180, 270); ctx.restore();
    }
  }
  let FC = null;
  function drawFigure(ctx, fx, fy, S, A, B, lit, tilt, sway) { // drawn on its own layer, so the light of the shot touches only the man
    const w = Math.ceil(230 * S), h = Math.ceil(275 * S);
    if (!FC) FC = document.createElement('canvas');
    if (FC.width !== w || FC.height !== h) { FC.width = w; FC.height = h; }
    const c = FC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.setTransform(S, 0, 0, S, 80 * S, 262 * S); figure2(c, A, B, lit, tilt, sway);
    ctx.drawImage(FC, fx - 80 * S, fy - 262 * S);
  }

  // ---------- the scene ----------
  function sky(ctx, W, H, camY, u, t) {
    const g = ctx.createLinearGradient(0, -1.2 * H + camY, 0, H + camY);
    g.addColorStop(0, '#050816'); g.addColorStop(.38, '#0d1433'); g.addColorStop(.62, '#2b2050');
    g.addColorStop(.80, '#8a3b4a'); g.addColorStop(.90, '#e0743d'); g.addColorStop(1, '#f6b36c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // stars, fading in as the camera climbs
    for (let i = 0; i < 70; i++) {
      const x = rnd(i) * W, y = (rnd(i + 99) * 1.55 - 1.2) * H + camY; if (y < -4 || y > H) continue;
      const depth = clamp(1 - (y - camY + 1.2 * H) / (1.9 * H), 0, 1);
      const tw = .6 + .4 * Math.sin(t * 6 + i * 2.1);
      ctx.fillStyle = 'rgba(255,240,225,' + (.75 * depth * tw) + ')';
      ctx.beginPath(); ctx.arc(x, y, (rnd(i + 7) * .9 + .45) * u, 0, 7); ctx.fill();
    }
  }
  function ground(ctx, W, H, camY, u, lit) {
    const gy = .80 * H + camY; if (gy > H + 10) return;
    // far dunes
    ctx.fillStyle = '#3a1f33'; ctx.beginPath(); ctx.moveTo(0, gy - 26 * u);
    ctx.bezierCurveTo(W * .25, gy - 48 * u, W * .45, gy - 12 * u, W * .65, gy - 30 * u); ctx.bezierCurveTo(W * .82, gy - 44 * u, W * .92, gy - 22 * u, W, gy - 30 * u);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    // two far palms
    for (const [px, ph] of [[.80, 70], [.88, 52]]) palm(ctx, W * px, gy - 18 * u, ph * u, '#2a1628');
    // near ground
    ctx.fillStyle = '#140d16'; ctx.beginPath(); ctx.moveTo(0, gy - 6 * u);
    ctx.bezierCurveTo(W * .3, gy - 14 * u, W * .6, gy + 4 * u, W, gy - 8 * u); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    if (lit > 0) { const g = ctx.createRadialGradient(W * .36, gy, 0, W * .36, gy, 160 * u); g.addColorStop(0, 'rgba(255,140,60,' + (.35 * lit) + ')'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, gy - 160 * u, W, 320 * u); }
  }
  function palm(ctx, x, y, h, col) {
    ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
    ctx.lineWidth = h * .07; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + h * .08, y - h * .5, x + h * .02, y - h); ctx.stroke();
    const tx = x + h * .02, ty = y - h;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * .48; const l = h * (.42 + (i % 2) * .08);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * l * .6, ty + Math.sin(a) * l * .6 - h * .06, tx + Math.cos(a) * l, ty + Math.sin(a) * l + h * .12);
      ctx.lineWidth = h * .05; ctx.stroke();
    }
    ctx.restore();
  }

  // the app's first screen, drawn plainly (no real data), that the film clears into
  function appScreen(ctx, W, H, u, theme, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const dark = theme === 'dark';
    ctx.fillStyle = dark ? '#0b0d12' : '#e6eef9'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W, 0, 0, W, 0, W * 1.1); g.addColorStop(0, dark ? 'rgba(234,88,12,.16)' : 'rgba(147,197,253,.55)'); g.addColorStop(1, 'rgba(147,197,253,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // header: the logo at the right, the app name beside it
    const lw = 64 * u; markAt(ctx, W - 18 * u - lw, 26 * u, lw, '#ea5c2d');
    ctx.fillStyle = dark ? '#f3f4f6' : '#0f172a'; ctx.font = '800 ' + (15 * u) + 'px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.direction = 'rtl';
    ctx.fillText('صيانة Flare Fitness', W - 92 * u, 48 * u);
    ctx.fillStyle = dark ? '#9aa3b2' : '#64748b'; ctx.font = '600 ' + (11.5 * u) + 'px system-ui, sans-serif';
    ctx.fillText('أبلغ عن العطل ونحن نتابعه حتى الإصلاح', W - 92 * u, 66 * u);
    // the sign-in card, as grey shapes
    ctx.fillStyle = dark ? '#161a22' : '#ffffff'; ctx.beginPath(); ctx.roundRect(16 * u, 110 * u, W - 32 * u, 330 * u, 20 * u); ctx.fill();
    ctx.fillStyle = dark ? '#232935' : '#e9edf3';
    for (const [y, w2] of [[140, .4], [185, .84], [240, .84], [300, .84]]) { ctx.beginPath(); ctx.roundRect(W - 32 * u - (W - 64 * u) * w2, y * u, (W - 64 * u) * w2, (y === 140 ? 18 : 40) * u, 10 * u); ctx.fill(); }
    ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.roundRect(32 * u, 372 * u, W - 64 * u, 46 * u, 14 * u); ctx.fill();
    ctx.restore();
  }
  function markAt(ctx, x, y, w, col) { // the full logo (flame, kettlebell, FLARE FITNESS) at (x, y), width w
    const s = w / 386.5; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-88.5, -87.4); ctx.fillStyle = col; ctx.fill(markP, 'evenodd'); ctx.restore();
  }

  // ---------- the film ----------
  window.renderFilm = function (ctx, W, H, t, theme, opts) {
    const live = !!(opts && opts.live);
    if (live) { ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1 - eio(seg(t, T.end0, T.end1 - .08)); }
    const u = Math.min(H / 844, W / 390 * 1.15);
    const ox = (W - 390 * u) / 2; // centre the reference frame
    // camera: climbs with the flare
    const apexY = -.50 * H;
    const FS = 1.45 * u, FX = ox + 150 * u, FY = .88 * H; // v103: the man, larger and in colour
    const a0 = .55, ml0 = muzzleLocal(a0, 0), M0 = { x: FX + ml0.x * FS, y: FY + ml0.y * FS };
    const apex = { x: W / 2, y: apexY };
    const fp = (tt) => { const p = seg(tt, T.shot, T.burst), e = eo(p); return { x: lerp(M0.x, apex.x, eio(p)) + Math.sin(p * 8) * 5 * u * (1 - p), y: lerp(M0.y, apex.y, e) }; };
    // the camera keeps the flare a third of the way down the screen, then settles with the burst a little above the middle
    const follow = (tt) => { const f = Math.max(0, .34 * H - fp(Math.min(tt, T.burst)).y); return f * f / (f + 60 * u); };
    const camEnd = .42 * H - apexY;
    const cam = t > T.shot ? follow(t) + (camEnd - follow(T.burst)) * eio(seg(t, T.burst - .45, T.burst + .2)) : 0;
    const shotK = t >= T.shot ? Math.exp(-(t - T.shot) * 9) : 0; // flash strength
    const lit = t >= T.shot ? Math.max(shotK, .25 * Math.exp(-(t - T.shot) * 2.2) * (1 - seg(t, T.burst - .2, T.burst + .3))) : 0;
    const Z = 1 + .55 * (1 - eio(seg(t, 0, T.raise1))) * (1 - eio(seg(t, T.raise1, T.shot + .35))) + .22 * eio(seg(t, 0, T.raise1)) * (1 - eio(seg(t, T.raise1, T.shot + .35)));
    // the close shot frames him from the agal to the pistol in his hand, then widens
    const zk = (Z - 1) / .55, piv = { x: ox + 160 * u, y: .88 * H - 110 * 1.45 * u };
    ctx.save(); ctx.translate(piv.x + (W * .4 - piv.x) * zk, piv.y + (H * .52 - piv.y) * zk); ctx.scale(Z, Z); ctx.translate(-piv.x, -piv.y);
    sky(ctx, W, H, cam, u, t);
    ground(ctx, W, H, cam, u, lit);
    // the figure
    const raise = eio(seg(t, T.raise0, T.raise1));
    let armA = lerp(2.85, .55, raise); // ends up and a little forward, clear of his face
    const bend = -0.95 * Math.sin(Math.PI * raise) * (1 - raise * .3); // the forearm leads as the arm comes up
    const rec = t >= T.shot ? Math.exp(-(t - T.shot) * 10) * Math.sin(Math.min((t - T.shot) * 30, Math.PI)) : 0;
    armA -= rec * .16;
        const fx = FX, fy = FY + cam;
    const tilt = .16 * eio(seg(t, T.raise0 + .3, T.raise1 + .1)) + .16 * eio(seg(t, T.shot + .05, T.shot + .6)) + .04 * rec; // he looks up at the pistol, then follows the flare
    const sway = t >= T.shot ? 2.2 * Math.exp(-(t - T.shot) * 3.2) * Math.sin((t - T.shot) * 14) : Math.sin(t * 2.2) * .25; // the cloth moves with the blast
    let muz = { x: 0, y: 0 };
    if (fy - 270 * FS < H) drawFigure(ctx, fx, fy, FS, armA, bend, lit, tilt, sway);
    { const m = muzzleLocal(armA, bend); muz = { x: fx + m.x * FS, y: fy + m.y * FS }; }
    const muzW = { x: muz.x, y: muz.y - cam }; // in world space at the moment of the shot (camera is still then)
    // the flare's path, world space
    // muzzle flash and smoke
    if (t >= T.shot && t < T.shot + .6) {
      const k = t - T.shot;
      for (let i = 0; i < 7; i++) { const a = .5 * (1 - seg(k, 0, .6)); const r = (10 + i * 5 + k * 70) * u * .5; const x = muz.x + (rnd(i) - .5) * 26 * u * k * 3, y = muz.y - i * 6 * u - k * 40 * u; const sg = ctx.createRadialGradient(x, y, 0, x, y, r); sg.addColorStop(0, 'rgba(210,180,170,' + (a * .32) + ')'); sg.addColorStop(1, 'rgba(210,180,170,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      if (k < .14) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, muz.x, muz.y - 6 * u, (30 + 80 * k) * u, 1 - k / .14, 5 * u); ctx.restore(); }
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // smoke trail and glowing trail while it climbs
    if (t >= T.shot && t < T.burst + .5) {
      for (let j = 60; j >= 0; j--) {
        const tt = t - j * .011; if (tt < T.shot || tt > T.burst) continue;
        const q = fp(tt), a = (1 - j / 61) * (t > T.burst ? 1 - seg(t, T.burst, T.burst + .3) : 1);
        glowDot(ctx, q.x, q.y + cam, (2.5 + (1 - j / 61) * 9) * u, a * .32, 0);
      }
      // falling sparks shed by the flare
      for (let i = 0; i < 46; i++) {
        const ts = T.shot + .05 + i * .02; if (ts > T.burst || t < ts || t > ts + .6) continue;
        const q = fp(ts), k = t - ts, vx = (rnd(i) - .5) * 60 * u, vy = (rnd(i + 5) * 30 - 10) * u;
        const x = q.x + vx * k, y = q.y + cam + vy * k + 160 * u * k * k;
        const a = 1 - k / .6; ctx.fillStyle = 'rgba(255,200,120,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.3 * u, 0, 7); ctx.fill();
      }
      if (t < T.burst) { const q = fp(t); glowDot(ctx, q.x, q.y + cam, 26 * u, 1, 3.6 * u); }
    }
    ctx.restore();
    ctx.restore();
    // the burst
    const cx = W / 2, cy = apexY + cam; // at the end the camera puts the apex at 0.42 H
    const eh = Math.min(.34 * H, 1.2 * W);
    const tb = T.burst, s = eh / EH;
    if (t >= tb) {
      const k = t - tb;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (k < .5) glowDot(ctx, cx, cy, (40 + 380 * eo(seg(k, 0, .25))) * u, .9 * (1 - seg(k, .05, .5)), k < .08 ? 8 * u : 0);
      // sparks fly out, then gather on the outline
      const N = OUT.pts.length;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + rnd(i) * .3, r = (70 + rnd(i + 3) * 110) * u;
        const out = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
        const P = OUT.pts[i], tgt = { x: cx + (P[0] - EC.x) * s, y: cy + (P[1] - EC.y) * s };
        const d1 = .22 + rnd(i + 9) * .06, d2 = .58 + rnd(i + 11) * .08;
        let x, y, a2 = 1;
        if (k < d1) { const e = eo5(k / d1); x = lerp(cx, out.x, e); y = lerp(cy, out.y, e) + 20 * u * k; }
        else if (k < d2) { const e = eio((k - d1) / (d2 - d1)); const mx = (out.x + tgt.x) / 2 + (cy - out.y) * .25, my = (out.y + tgt.y) / 2 + (out.x - cx) * .25;
          x = (1 - e) * (1 - e) * out.x + 2 * (1 - e) * e * mx + e * e * tgt.x; y = (1 - e) * (1 - e) * (out.y + 20 * u * d1) + 2 * (1 - e) * e * my + e * e * tgt.y; }
        else { x = tgt.x; y = tgt.y; a2 = 1 - seg(k, d2, d2 + .2); }
        if (a2 > 0) { ctx.fillStyle = 'rgba(255,220,150,' + a2 + ')'; ctx.beginPath(); ctx.arc(x, y, 1.8 * u, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,150,60,' + (a2 * .35) + ')'; ctx.beginPath(); ctx.arc(x, y, 5 * u, 0, 7); ctx.fill(); }
      }
      ctx.restore();
      const op = seg(k, .34, .66), fillA = eio(seg(k, .58, .84)), hole = seg(k, .80, 1.02), sw = seg(k, .98, 1.3);
      const endK = eio(seg(t, T.end0, T.end1));
      // the emblem travels to the logo's place in the header as the app's screen comes in
      const lw = 64 * u; let hx = W - 18 * u - lw + lw * (EC.x - 88.5) / 386.5, hy = 26 * u + lw * (EC.y - 87.4) / 386.5, hh = lw * EH / 386.5;
      if (live && opts.target) { hx = opts.target.x; hy = opts.target.y; hh = opts.target.h; }
      const ex = lerp(cx, hx, endK), ey = lerp(cy, hy, endK), ehh = lerp(eh, hh, endK);
      if (live) ctx.globalAlpha = 1; else appScreen(ctx, W, H, u, theme, eio(seg(t, T.end0, T.end1 - .1)));
      if (fillA > 0) emblem(ctx, ex, ey, ehh, fillA * (1 - seg(t, T.end1 - .1, T.end1)), hole > 0 ? back(hole) : 0, sw > 0 && sw < 1 ? sw : -1, 1 - endK);
      outlineStroke(ctx, cx, cy, eh, eio(op), 1 - seg(k, .8, 1.05), 3 * u);
    }
  };

  // ---------- the small loading loop: the same film in one second ----------
  window.renderLoop = function (ctx, S2, p, theme) {
    const cx = S2 / 2, top = S2 * .44, eh = S2 * .78, s = eh / EH;
    const rise = seg(p, 0, .34), k = p - .34;
    ctx.save(); ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
    if (p < .4) {
      const fy = (e) => lerp(S2 * .98, top, eo(e));
      for (let j = 10; j >= 0; j--) { const e = rise - j * .035; if (e < 0) continue; glowDot(ctx, cx + Math.sin(e * 6) * S2 * .02, fy(e), S2 * (.018 + (1 - j / 11) * .04), (1 - j / 11) * .7 * (1 - seg(p, .34, .4)), 0); }
      if (p < .34) glowDot(ctx, cx, fy(rise), S2 * .1, 1, S2 * .018);
    }
    if (k > 0) {
      if (k < .2) glowDot(ctx, cx, top, S2 * (.1 + .32 * eo(seg(k, 0, .12))), .8 * (1 - seg(k, .02, .2)), 0);
    }
    ctx.restore();
    if (k > 0) {
      const fade = 1 - seg(p, .9, 1);
      const op = eio(seg(k, .04, .26)), fillA = eio(seg(k, .2, .36)) * fade, hole = seg(k, .32, .44), sw = seg(k, .42, .58);
      if (fillA > 0) emblem(ctx, cx, top, eh, fillA, hole > 0 ? back(hole) : 0, sw > 0 && sw < 1 ? sw : -1, .6);
      outlineStroke(ctx, cx, top, eh, op, (1 - seg(k, .3, .45)) * fade, Math.max(1.5, S2 * .03));
    }
  };
  window.renderStill = function (ctx, S2) { emblem(ctx, S2 / 2, S2 / 2, S2 * .86, 1, 1, -1, .4); };
})();
