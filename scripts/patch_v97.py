# v97: the big Flare logo with fire is gone from the start-up screen (its only place); start-up shows the plain app
# background, with the thin bar at the top that was already there, until the first screen is ready.
import sys, os, re
D = sys.argv[1]
p = os.path.join(D, 'index.html')
s = open(p, encoding='utf8').read()
m = re.search(r'<div id="boot-splash" class="boot-splash" aria-hidden="true">.*?</span></div>', s, flags=re.S)
assert m and s.count('class="bs-lf"') == 1, 'splash not found'
s = s[:m.start()] + '<div id="boot-splash" class="boot-splash" aria-hidden="true"></div>' + s[m.end():]
open(p, 'w', encoding='utf8').write(s)
c = os.path.join(D, 'look.css')
t = open(c, encoding='utf8').read()
t = t.rstrip('\n') + '\n/* v97: no logo with fire at start-up (Ahmed); the plain background stays until the first screen is ready */\n.bs-lf { display: none !important; }\n'
open(c, 'w', encoding='utf8').write(t)
print('patched', D)
