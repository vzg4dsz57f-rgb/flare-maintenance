import sys
d = sys.argv[1]; p = d + '/look.css'; s = open(p).read()
s += '''
/* v99: back to the company's own logo file at the new size (the v98 sharper copy had misshapen letters) */
.mh-logo { aspect-ratio: 640 / 487; -webkit-mask-image: url(flare-logo.png); mask-image: url(flare-logo.png); }
'''
open(p, 'w').write(s); print('ok', d)
