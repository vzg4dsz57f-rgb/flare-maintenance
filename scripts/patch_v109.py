# v109 (Jan 2, Ahmed, choice 1): shorter names on the login list only. Stored names, roles and PINs unchanged.
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
p = os.path.join(root, 'app.js'); s = open(p, encoding='utf-8').read()
old = """      const suffix = branchNames ? ` — ${roleLabel} (${branchNames})` : ` — ${roleLabel}`;
      return `<option value="${esc(u.userId)}" ${u.userId === state.selectedLoginUserId ? 'selected' : ''}>${esc(getUserDisplayName(u) + suffix)}</option>`;"""
new = """      const suffix = branchNames ? ` — ${roleLabel} (${branchNames})` : ` — ${roleLabel}`;
      // v109 (Ahmed, choice 1): branch staff by name only, the kitchen person with "كتشن"; owner, engineer and finance manager by name only (their name already says it); GS manager as "أحمد — مدير الخدمات العامة"
      let shown = getUserDisplayName(u) + suffix;
      const kitchen = (u.branches || []).some((b) => String(b.branchId) === 'BR-07' || /kitchen/i.test(String(b.nameEn || '')));
      if (u.role === 'Branch Responsible') shown = getUserDisplayName(u) + (kitchen ? (I18N.lang === 'ar' ? ' — كتشن' : ' — Kitchen') : '');
      else if (u.role === 'Owner' || u.role === 'Engineer' || (u.role === 'Finance' && u.jobTitle !== 'Accountant')) shown = getUserDisplayName(u);
      else if (u.role === 'GS Manager') shown = getUserDisplayName(u).replace(/\\s*\\([^)]*\\)\\s*/g, ' ').trim() + ` — ${roleLabel}`;
      return `<option value="${esc(u.userId)}" ${u.userId === state.selectedLoginUserId ? 'selected' : ''}>${esc(shown)}</option>`;"""
assert s.count(old) == 1; open(p, 'w', encoding='utf-8').write(s.replace(old, new)); print('ok')
