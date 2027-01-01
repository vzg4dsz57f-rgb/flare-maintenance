import re,sys
p='app.js'; s=open(p,encoding='utf-8').read()
a="    if (st === 'Completed') return 'branch';\n"
b="    if (st === 'Completed') return r.paymentStatus === 'Pending' ? 'pay' : 'branch'; // v106: finished and unpaid go with the payment group, marked when the branch has not confirmed yet (Ahmed)\n"
assert s.count(a)==1; s=s.replace(a,b)
a="            ${req.priceDiff && req.priceDiff.status === 'Pending' ? `<span class=\"badge pay-pending\">${esc(I18N.t('pdPendingBadge'))}</span>` : ''}\n"
b=a+"            ${st0 === 'Completed' && whoKey(req) === 'pay' ? `<span class=\"badge req-noconf\">${esc(I18N.lang === 'en' ? 'Branch has not confirmed yet' : 'الفرع لم يؤكد بعد')}</span>` : ''}\n"
assert s.count(a)==1; s=s.replace(a,b)
a="    // v84: square, category · branch, the problem in words, then the pills and who has it\n"
b=a+"    const st0 = req.status;\n"
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
p='look.css'; s=open(p,encoding='utf-8').read()
s+="\n/* v106: finished and unpaid, the branch has not confirmed yet */\n.badge.req-noconf{background:rgba(59,130,246,.12);color:#2563eb;border:1px dashed rgba(37,99,235,.45);}\n[data-theme=\"dark\"] .badge.req-noconf,.dark .badge.req-noconf{color:#93c5fd;border-color:rgba(147,197,253,.5);background:rgba(59,130,246,.18);}\n"
open(p,'w',encoding='utf-8').write(s)
