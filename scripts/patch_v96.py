# v96: on the Requests page every row (by who has it, by technician) starts closed each time the app opens.
# A row someone opens stays open while the app is open; the bell and "View all" still open "Needs your action".
import sys, os
D = sys.argv[1]
def rd(f): return open(os.path.join(D, f), encoding='utf8').read()
def wr(f, s): open(os.path.join(D, f), 'w', encoding='utf8').write(s)
def rep(s, a, b, f=''):
    assert s.count(a) == 1, (f, s.count(a), a[:120])
    return s.replace(a, b)
s = rd('app.js')
s = rep(s, """data-tech-sec="${esc(sec.tech ? sec.tech.userId : 'none')}" ${state.closedTech[sec.tech ? sec.tech.userId : 'none'] ? '' : 'open'}>""",
           """data-tech-sec="${esc(sec.tech ? sec.tech.userId : 'none')}" ${state.closedTech[sec.tech ? sec.tech.userId : 'none'] === false ? 'open' : ''}>""", 'app.js')
s = rep(s, """      const open = searching || (id in state.closedTech ? !state.closedTech[id] : (idx === 0 && s.w.key !== 'done' && s.w.key !== 'stopped'));""",
           """      const open = searching || (id in state.closedTech ? !state.closedTech[id] : false); // v96: closed until tapped""", 'app.js')
s = rep(s, """      state.homeTab = 'inbox';
      delete state.closedTech['who:me'];
      navigate('home');""", """      state.homeTab = 'inbox';
      state.closedTech['who:me'] = false; // v96: the bell opens "Needs your action"
      navigate('home');""", 'app.js')
wr('app.js', s)
s = rd('ext.js')
s = rep(s, """APP.state.homeTab = 'inbox'; delete APP.state.closedTech['who:me']; APP.navigate('requests');""",
           """APP.state.homeTab = 'inbox'; APP.state.closedTech['who:me'] = false; APP.navigate('requests');""", 'ext.js')
wr('ext.js', s)
print('patched', D)
