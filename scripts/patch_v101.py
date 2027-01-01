import sys, shutil
d = sys.argv[1]
for f in ['shapes.js', 'film.js', 'opening.js']:
    shutil.copy('/home/user/flare-gun/' + f, d + '/' + f)
p = d + '/index.html'; s = open(p).read()
old = '<div id="boot-splash" class="boot-splash" aria-hidden="true"></div>'
assert s.count(old) == 1
import re
v = re.search(r'app\.js\?v=(\d+)', s).group(1)
s = s.replace(old, old + '\n  <!-- v101: the opening film, drawn on a canvas from the company logo\'s own shapes -->\n  <script src="shapes.js?v=%s"></script>\n  <script src="film.js?v=%s"></script>\n  <script src="opening.js?v=%s"></script>' % (v, v, v))
open(p, 'w').write(s)
p = d + '/app.js'; s = open(p).read()
old = "  function bootDone() { const s = document.getElementById('boot-splash'); if (!s || s.classList.contains('gone')) return; s.classList.add('gone'); setTimeout(() => s.remove(), 400); }"
assert s.count(old) == 1
s = s.replace(old, """  // v101: while the opening film plays, the start-up screen waits for the film to end (never longer than the film)
  function bootDone() { const s = document.getElementById('boot-splash'); if (!s || s.classList.contains('gone')) return;
    const hide = () => { s.classList.add('gone'); setTimeout(() => s.remove(), 400); };
    try { if (window.FLARE_OPENING && window.FLARE_OPENING.hold(hide)) return; } catch (e) {}
    hide(); }""")
open(p, 'w').write(s)
p = d + '/look.css'; s = open(p).read()
s += '''
/* v101: the opening film fills the start-up screen; the screen itself is see-through so the app shows as the sky fades */
.boot-splash.fg-on { background: transparent; }
.boot-splash.fg-on::before { content: none; }
.boot-splash .fg-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: manipulation; }
'''
open(p, 'w').write(s)
print('ok', d, v)
