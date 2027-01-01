# v95: the page scrolls from anywhere on the money card; the logo bigger and centred; branches and types over the last 6 months.
import sys, os
D = sys.argv[1]
def rd(f): return open(os.path.join(D, f), encoding='utf8').read()
def wr(f, s): open(os.path.join(D, f), 'w', encoding='utf8').write(s)
def rep(s, a, b, f=''):
    assert s.count(a) == 1, (f, s.count(a), a[:120])
    return s.replace(a, b)

s = rd('ext.js')
# 1. the period: paid in the last 6 months (the month view's months), plus everything waiting for payment now
a = s.index("    const yr = String(d.month.year);\n    const paidYear = ")
b = s.index("\n", s.index("const paidYear = ", a)) + 1
s = s[:a] + """    // v95: branches and types cover the same 6 months as the month view (paid), plus everything waiting for payment now
    const six = last6(d).map((m) => m.ym);
    const paidSix = all.filter((r) => r.paymentStatus === 'Paid' && six.indexOf(kwMonthOf(r.paymentDate)) !== -1);
""" + s[b:]
m0 = s.index("  function moneySets(d, all, sets) {"); m1 = s.index("  // The owner box sits under the payment boxes")
s = s[:m0] + s[m0:m1].replace('paidYear', 'paidSix') + s[m1:]
assert 'paidYear' not in s[s.index('  function moneySets('):s.index('  // The owner box sits under the payment boxes')]
s = rep(s, "ar: { money: 'الأموال', br: 'الفروع', mo: 'الأشهر', ty: 'الأنواع', allB: 'كل الفروع', allM: 'آخر 6 أشهر',", "ar: { money: 'الأموال', six: 'آخر 6 أشهر', br: 'الفروع', mo: 'الأشهر', ty: 'الأنواع', allB: 'كل الفروع', allM: 'كل الأشهر',", 'ext.js')
s = rep(s, "en: { money: 'Money', br: 'Branches', mo: 'Months', ty: 'Types', allB: 'All branches', allM: 'Last 6 months',", "en: { money: 'Money', six: 'last 6 months', br: 'Branches', mo: 'Months', ty: 'Types', allB: 'All branches', allM: 'All months',", 'ext.js')
s = rep(s, "      $('mh-ttl').textContent = ext.mhMode === 'mo' ? T.money + ' · ' + T.paid : T.money + ' · ' + D.year;", "      $('mh-ttl').textContent = T.money + ' · ' + T.six; // v95: one period in all three views", 'ext.js')
# 2. touch: an up or down swipe anywhere on the card scrolls the page; a hold then a slide picks bars only while the
#    phone still lets the page be held (a touch the phone has already given to scrolling is left alone)
s = rep(s, """      if (scrub) { if (e.cancelable) e.preventDefault(); const i = colAt(t.clientX, t.clientY); if (i >= 0) setSel(i); return; }""",
"""      if (scrub) {
        if (!e.cancelable) { scrub = false; return; } // the phone is already scrolling: never hold the page
        e.preventDefault(); const i = colAt(t.clientX, t.clientY); if (i >= 0) setSel(i); return;
      }""", 'ext.js')
# the daily lines: the finger shows a day only once it clearly moves sideways; up and down stays the page's
s = rep(s, """      let on = false, moved = false, keep = null, x0 = 0;""", """      let on = false, moved = false, keep = null, x0 = 0, y0 = 0, side = false;""", 'ext.js')
s = rep(s, """      sp.addEventListener('pointerdown', (e) => { on = true; moved = false; x0 = e.clientX; try { sp.setPointerCapture(e.pointerId); } catch (er) { /* older phones */ } show(idx(e.clientX)); });
      sp.addEventListener('pointermove', (e) => { if (!on) return; if (Math.abs(e.clientX - x0) > 4) moved = true; show(idx(e.clientX)); });""",
"""      sp.addEventListener('pointerdown', (e) => { on = true; moved = false; side = e.pointerType === 'mouse'; x0 = e.clientX; y0 = e.clientY; if (side) show(idx(e.clientX)); });
      sp.addEventListener('pointermove', (e) => {
        if (!on) return;
        const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
        if (!side) { if (dy > 8 && dy > dx) { on = false; return; } if (dx > 6 && dx > dy) side = true; else return; }
        moved = true; show(idx(e.clientX));
      });""", 'ext.js')
wr('ext.js', s)

s = rd('look.css')
s = rep(s, ".mh-band { display: flex; justify-content: center; height: 108px; margin-top: 12px; pointer-events: none; }",
           ".mh-band { display: flex; justify-content: center; align-items: center; height: 152px; margin-top: 10px; pointer-events: none; }", 'look.css')
s = rep(s, ".mh-logo { width: 142px; height: 108px;", ".mh-logo { width: 200px; height: 152px;", 'look.css')
# pan-x alone stopped the page from scrolling when the finger started on the bars; both directions now
s = rep(s, ".mh-chart { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x; padding: 0 2px; overscroll-behavior-x: contain; }",
           ".mh-chart { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; padding: 0 2px; overscroll-behavior-x: contain; }", 'look.css')
s = rep(s, ".mh-sk .sk-band { height: 92px; }", ".mh-sk .sk-band { height: 136px; }", 'look.css')
wr('look.css', s)
print('patched', D)
