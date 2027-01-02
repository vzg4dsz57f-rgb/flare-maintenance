p='ext.js'; s=open(p,encoding='utf-8').read()
a="""      ${field('u-phone', I18N.t('phoneLabel'), cur.phone, 'type="tel" dir="ltr" autocomplete="off"')}
"""
b=a+"""      ${mailTicksHtml(cur, !u)}
"""
assert s.count(a)==1; s=s.replace(a,b)
a="""    document.getElementById('u-role').onchange = syncJt;"""
b="""    const syncMail = () => { // v107: the email ticks, only for the admin roles (Ahmed)
      const w = document.getElementById('u-mail-wrap'); if (!w) return;
      w.style.display = MAIL_ROLES.indexOf(val('u-role')) !== -1 ? '' : 'none';
      document.getElementById('u-mail-none').style.display = val('u-email') ? 'none' : '';
    };
    document.getElementById('u-email').addEventListener('input', syncMail);
    document.getElementById('u-role').addEventListener('change', syncMail);
    syncMail();
    document.getElementById('u-role').onchange = syncJt;"""
assert s.count(a)==1; s=s.replace(a,b)
a="""        cleaningBranchIds: Array.from(document.querySelectorAll('[data-clean-branch]')).filter((c) => cleans() && c.checked).map((c) => c.dataset.cleanBranch)
      });"""
b="""        cleaningBranchIds: Array.from(document.querySelectorAll('[data-clean-branch]')).filter((c) => cleans() && c.checked).map((c) => c.dataset.cleanBranch),
        mail: MAIL_ROLES.indexOf(val('u-role')) !== -1 ? { n: document.getElementById('u-mail-n').checked, m: document.getElementById('u-mail-m').checked, w: document.getElementById('u-mail-w').checked } : undefined
      });"""
assert s.count(a)==1; s=s.replace(a,b)
a="""  function openUserForm(u, role) {"""
b="""  // v107 (Ahmed): what each admin user gets by email, ticked in their own form. Request notices stay inside the app
  // unless ticked; the annual report goes with the monthly one; the weekly report goes out on Saturday morning.
  const MAIL_ROLES = ['GS Manager', 'Owner', 'Engineer', 'Finance', 'Accountant'];
  function mailTicksHtml(cur, isNew) {
    const ar = I18N.lang !== 'en';
    const m = cur.mail || { n: false, m: isNew, w: false };
    const T = ar ? { h: 'ما يصله بالبريد الإلكتروني', none: 'لا يوجد بريد لهذا المستخدم بعد. اكتب بريده في الحقل أعلاه ليصله ما تختاره.', n: 'تنبيهات الطلبات', m: 'التقرير الشهري (ومعه السنوي)', w: 'التقرير الأسبوعي (كل سبت صباحًا)' }
      : { h: 'What this user gets by email', none: 'This user has no email yet. Type it above so the ticked emails reach them.', n: 'Request notifications', m: 'Monthly report (with the annual one)', w: 'Weekly report (Saturday morning)' };
    return `<div class="form-group mail-ticks" id="u-mail-wrap"><div class="form-label">✉️ ${esc(T.h)}</div>
        <div class="alert alert-warning mail-none" id="u-mail-none" style="margin:0 0 8px;padding:8px 12px;font-size:13px;">${esc(T.none)}</div>
        <label class="check-row"><input id="u-mail-n" type="checkbox" ${m.n ? 'checked' : ''} /> ${esc(T.n)}</label>
        <label class="check-row"><input id="u-mail-m" type="checkbox" ${m.m ? 'checked' : ''} /> ${esc(T.m)}</label>
        <label class="check-row"><input id="u-mail-w" type="checkbox" ${m.w ? 'checked' : ''} /> ${esc(T.w)}</label>
      </div>`;
  }
  function openUserForm(u, role) {"""
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
