# v110 (Jan 2, Ahmed): at owner approval the owner and the engineer (Damiri) get "ask for another quote" beside approve, change request and reject
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
p = os.path.join(root, 'app.js'); s = open(p, encoding='utf-8').read()
old = "      actions.push(`<button class=\"btn btn-danger\" data-act=\"ownerReject\">${esc(I18N.t('ownerRejectBtn'))}</button>`);\n    }\n"
new = "      actions.push(`<button class=\"btn btn-danger\" data-act=\"ownerReject\">${esc(I18N.t('ownerRejectBtn'))}</button>`);\n      if ((req.assignedTechIds || []).length > 0 && !payLocked) actions.push(`<button class=\"btn btn-navy\" data-act=\"requestMoreQuotes\">${esc(I18N.lang === 'en' ? 'Ask for another quote' : 'طلب عرض سعر آخر')}</button>`); // v110\n    }\n"
assert s.count(old) == 1; s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s); print('ok')
