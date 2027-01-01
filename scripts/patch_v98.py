import sys, re
d = sys.argv[1]
p = d + '/look.css'; s = open(p).read()
assert '.mh-logo { width: 200px; height: 152px;' in s
s += '''
/* v98: the Flare logo in the money card bigger and centred (Ahmed); a sharp 1000px picture; the band keeps its height,
   so the card does not grow, and the logo runs faintly behind the tops of the bars */
.mh-band { position: relative; z-index: 0; align-items: flex-start; overflow: visible; }
.mh-logo { flex: none; width: min(284px, 100%); height: auto; aspect-ratio: 1000 / 743;
  -webkit-mask-image: url(flare-mark.png); mask-image: url(flare-mark.png); }
.mh-chart, .mh-foot { position: relative; z-index: 1; }
'''
open(p, 'w').write(s)
p = d + '/sw.js'; s = open(p).read()
old = "const PLAIN = ['manifest.json', 'logo.png', 'flare-logo.png', 'icon-192.png', 'icon-512.png'];"
assert old in s
s = s.replace(old, "const PLAIN = ['manifest.json', 'logo.png', 'flare-logo.png', 'flare-mark.png', 'icon-192.png', 'icon-512.png'];")
open(p, 'w').write(s)
print('ok', d)
