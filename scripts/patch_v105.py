import sys
D = sys.argv[1]
def rd(n): return open(f'{D}/{n}').read()
def wr(n, s): open(f'{D}/{n}', 'w').write(s)
def rep(s, old, new, n=1):
    assert s.count(old) == n, (old[:60], s.count(old))
    return s.replace(old, new)
# wallet.js: the reversing row
s = rd('wallet.js')
s = rep(s, "kADD_CANCEL: 'إلغاء إضافة',", "kADD_CANCEL: 'إلغاء إضافة', kCOST_CANCEL: 'إرجاع تكلفة طلب إلى المالية',")
s = rep(s, "kADD_CANCEL: 'Addition cancelled',", "kADD_CANCEL: 'Addition cancelled', kCOST_CANCEL: 'Request cost back to finance',")
s = rep(s, "const what = m.kind === 'COST' ? `${T('kCOST')} <a", "const what = (m.kind === 'COST' || m.kind === 'COST_CANCEL') ? `${T('k' + m.kind)} <a")
wr('wallet.js', s)
# ext.js: finance sees the money card
s = rd('ext.js')
s = rep(s, "function moneyRole() { return ['GS Manager', 'Owner', 'Engineer'].indexOf(role()) !== -1; }",
        "function moneyRole() { return ['GS Manager', 'Owner', 'Engineer', 'Finance'].indexOf(role()) !== -1; } // v105: finance sees the same money card (Ahmed)")
wr('ext.js', s)
# app.js
s = rd('app.js')
s = rep(s, "WALLET_PAID: 'دفع من المحفظة' }", "WALLET_PAID: 'دفع من المحفظة', WALLET_SHORT: 'الرصيد لا يكفي', WALLET_BACK: 'رجع إلى المالية' }")
s = rep(s, "WALLET_PAID: 'Paid from wallet' }", "WALLET_PAID: 'Paid from wallet', WALLET_SHORT: 'Balance too low', WALLET_BACK: 'Back to finance' }")
old = """        <div class="form-group">
          <label class="form-label">${esc(I18N.t('noteOptionalLabel'))}</label>
          <textarea id="cw-note" class="form-control"></textarea>
        </div>"""
s = rep(s, old, '        <div id="cw-wallet"></div>\n' + old)
old = "      document.getElementById('cw-cancel').onclick = closeModal;"
s = rep(s, old, old + "\n      if (req.paymentStatus === 'Pending' && !req.walletUserId) walletNote('cw-wallet', () => Number(req.financeApprovedAmount || 0) - Number((req.priceDiff && req.priceDiff.paidBefore) || 0));")
old = """          <input id="cc-amount" type="number" inputmode="decimal" min="0" step="0.001" class="form-control" dir="ltr" />
        </div>"""
s = rep(s, old, old + '\n        <div id="cc-wallet"></div>')
old = "      document.getElementById('cc-cancel').onclick = closeModal;"
s = rep(s, old, old + "\n      walletNote('cc-wallet', () => Number(document.getElementById('cc-amount').value || 0), document.getElementById('cc-amount'));")
helper = """  // v105: before a technician or the chef closes a request with a cost, say whether the wallet covers it.
  // Enough: the cost comes off the wallet, as before. Not enough: the work closes as usual, nothing comes off the
  // wallet, and the request waits for finance to pay it (the server decides the same way when it closes).
  function walletNote(boxId, dueFn, input) {
    if (!state.session || !window.FLARE_WALLET) return;
    API.call('walletList', {}).then((w) => {
      const me = (w.wallets || []).find((x) => x.userId === state.session.userId);
      const box = document.getElementById(boxId);
      if (!me || !box) return;
      const ar = I18N.lang === 'ar';
      const f = (n) => Number(n || 0).toFixed(3) + (ar ? ' د.ك' : ' KD');
      const draw = () => {
        const due = Math.round(Number(dueFn() || 0) * 1000) / 1000;
        if (!(due > 0)) { box.innerHTML = ''; return; }
        box.innerHTML = me.balance + 0.0005 >= due
          ? `<div class="alert alert-info">${esc(ar ? 'سيُخصم ' + f(due) + ' من محفظتك، والرصيد الآن ' + f(me.balance) + '.' : f(due) + ' comes off your wallet; the balance now is ' + f(me.balance) + '.')}</div>`
          : `<div class="alert alert-warning"><strong>${esc(ar ? 'رصيد محفظتك لا يكفي' : 'Your wallet balance is too low')}</strong><br>${esc(ar ? 'الرصيد ' + f(me.balance) + ' والتكلفة ' + f(due) + '. يمكنك إنهاء العمل كالمعتاد، ويذهب الطلب إلى المالية بانتظار الدفع، ولا يُخصم شيء من محفظتك.' : 'The balance is ' + f(me.balance) + ' and the cost is ' + f(due) + '. You can finish the work as usual; the request goes to finance to pay, and nothing comes off your wallet.')}</div>`;
      };
      draw();
      if (input) input.addEventListener('input', draw);
    }).catch(() => {});
  }
"""
s = rep(s, "  async function execTransition(payload) {", helper + "  async function execTransition(payload) {")
wr('app.js', s)
print('patched', D)
