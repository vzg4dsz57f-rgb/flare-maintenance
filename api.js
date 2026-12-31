/**
 * Flare Maintenance App — JSON API Client for Google Apps Script Web App
 */

window.FLARE_API = {
  getBaseUrl() {
    return (window.FLARE_CONFIG && window.FLARE_CONFIG.APP_SCRIPT_URL || '').trim();
  },

  isConfigured() {
    return this.getBaseUrl().length > 0;
  },

  getToken() {
    return localStorage.getItem('flare_session_token') || '';
  },

  // v71: "view as a user" (GS manager only). Kept in memory only, so a reload ends it.
  _viewAs: '',
  setViewAs(userId) { this._viewAs = String(userId || ''); },
  viewingAs() { return this._viewAs; },

  setSession(session) {
    if (this._viewAs) return;
    if (session && session.token) {
      localStorage.setItem('flare_session_token', session.token);
      localStorage.setItem('flare_session_user', JSON.stringify(session));
    }
  },

  getCachedSession() {
    try {
      const raw = localStorage.getItem('flare_session_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  clearSession() {
    this._viewAs = '';
    localStorage.removeItem('flare_session_token');
    localStorage.removeItem('flare_session_user');
    this.cacheClear();
  },

  // --- Small local cache so screens appear instantly and refresh in the background ---
  cacheGet(key) {
    if (this._viewAs && key !== 'loginUsers') return null;
    try { const raw = localStorage.getItem('flare_cache_' + key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  },
  cacheSet(key, value) {
    if (this._viewAs) return;
    try { localStorage.setItem('flare_cache_' + key, JSON.stringify(value)); } catch (e) { /* storage full or blocked: ignore */ }
  },
  cacheClear() {
    try {
      Object.keys(localStorage).filter((k) => k.indexOf('flare_cache_') === 0 && k !== 'flare_cache_loginUsers').forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* ignore */ }
  },

  _pending: 0,
  _busy(delta) {
    this._pending = Math.max(0, this._pending + delta);
    const bar = document.getElementById('net-bar');
    if (bar) bar.classList.toggle('on', this._pending > 0);
  },

  // v89: calls that only refresh what is already on the screen show no loading sign
  _quiet: ['listRequests', 'loginUsers', 'me', 'getPushKey', 'savePushSub', 'deletePushSub', 'setLanguage', 'logout',
    'storeGet', 'cleaningGet', 'cleaningGetLog', 'cleaningGetBudget', 'walletList', 'adminGetAll', 'translateFixed', 'getRequestDetail'],

  async call(action, payload = {}, opts) {
    const url = this.getBaseUrl();
    if (!url) {
      throw new Error('SETUP_URL_MISSING');
    }

    const L = window.FLARE_LOOK && window.FLARE_LOOK.loader;
    const loud = !!L && (opts && opts.loader !== undefined ? !!opts.loader : this._quiet.indexOf(action) === -1);
    this._busy(1);
    if (loud) L.start();
    try {
      return await this._send(url, action, payload);
    } catch (err) {
      setTimeout(() => { if (window.FLARE_LOOK && window.FLARE_LOOK.skelFail) window.FLARE_LOOK.skelFail(); }, 60);
      throw err;
    } finally {
      this._busy(-1);
      if (loud) L.stop();
    }
  },

  async _send(url, action, payload) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        payload,
        token: this.getToken(),
        viewAs: this._viewAs || undefined
      })
    });

    if (!res.ok) {
      throw new Error('HTTP_' + res.status);
    }

    const json = await res.json();
    if (!json.ok) {
      if (json.error === 'UNAUTHORIZED' || json.error === 'SESSION_EXPIRED') {
        this.clearSession();
      }
      throw new Error(json.error || 'UNKNOWN_ERROR');
    }
    return json.data;
  }
};
