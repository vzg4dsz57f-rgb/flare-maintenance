# v108 (Jan 2, Ahmed): deleting requests removed. Cancel and reject stay. No data is touched.
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
def sub(fn, old, new):
    p = os.path.join(root, fn); s = open(p, encoding='utf-8').read()
    assert s.count(old) == 1, (fn, old[:60], s.count(old))
    open(p, 'w', encoding='utf-8').write(s.replace(old, new))
# request page: no permanent delete button under "more options"
sub('app.js', "    if (role === 'GS Manager' && window.FLARE_EXT && window.FLARE_EXT.deleteRequests) {\n      actions.push(`<button class=\"btn btn-danger\" data-act=\"deletePermanent\">🗑 ${esc(I18N.t('delThisBtn'))}</button>`);\n    }\n",
    "    /* v108: the permanent delete button is removed (Ahmed, Jan 2); cancel and reject stay */\n")
sub('app.js', "    } else if (act === 'deletePermanent') {\n      window.FLARE_EXT.deleteRequests([req.requestId], () => navigate('requests'));\n      return;\n", "")
# admin: the Requests tab (it only deleted requests) is removed
sub('ext.js', "        <button class=\"tab-btn ${ext.adminTab === 'requests' ? 'active' : ''}\" data-atab=\"requests\">${esc(I18N.t('admRequests'))} (${(a.requests || []).length})</button>\n", "")
sub('ext.js', "    } else if (ext.adminTab === 'requests') {", "    } else if (ext.adminTab === 'requests-removed-v108') {")
sub('ext.js', "  function openDeleteRequests(ids, all, onDone) {\n    if (!ids.length) return;", "  function openDeleteRequests(ids, all, onDone) {\n    return; /* v108: deleting requests is removed */\n    if (!ids.length) return;")
sub('ext.js', "    deleteRequests(ids, onDone) { if (role() === 'GS Manager') openDeleteRequests(ids, false, onDone); },", "    deleteRequests() { /* v108: removed */ },")
print('ok')
# settings: the "price difference allowed without approval" box is removed (it was the only one, so the tab goes too)
sub('ext.js', "        <button class=\"tab-btn ${ext.adminTab === 'settings' ? 'active' : ''}\" data-atab=\"settings\">⚙️ ${esc(I18N.t('admSettings'))}</button>\n", "")
sub('ext.js', "    } else if (ext.adminTab === 'settings') {", "    } else if (ext.adminTab === 'settings-removed-v108') {")
print('ok2')
