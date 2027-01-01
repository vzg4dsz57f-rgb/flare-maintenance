import sys, shutil
d = sys.argv[1]
shutil.copy('/home/claude/work/logo-src/flare-mark.svg', d + '/flare-mark.svg')
p = d + '/look.css'; s = open(p).read()
s += '''
/* v100: the company's own vector logo (Flare Fitness .ai, 2015) in the money card: straight letters and clean edges at any size */
.mh-logo { aspect-ratio: 386.5 / 339.6; -webkit-mask-image: url(flare-mark.svg); mask-image: url(flare-mark.svg); width: min(272px, 100%); }
'''
open(p, 'w').write(s)
p = d + '/sw.js'; s = open(p).read()
old = "'flare-mark.png', "
assert old in s
s = s.replace(old, "'flare-mark.png', 'flare-mark.svg', ")
open(p, 'w').write(s); print('ok', d)
