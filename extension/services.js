'use strict';
// Service-specific navigation and keepalive; credentials stay in the login flow.
globalThis.TUServices = (() => {
  const interval = 15 * 60 * 1000;
  let lastRefresh = Date.now(), refreshing = false, expired = false;
  const clicked = new WeakSet();
  let notice, noticeTimer;
  function status(message) {
    if (!document.body) return;
    if (!notice) {
      notice = document.createElement('div');
      notice.setAttribute('role', 'status');
      notice.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;padding:10px 16px;border-radius:8px;background:#14394d;color:#fff;font:14px system-ui;box-shadow:0 2px 12px #0003;pointer-events:none';
      document.body.append(notice);
    }
    notice.textContent = 'TU Wien Autologin · ' + message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice?.remove(); notice = null; }, 6000);
  }
  async function step() {
    const url = new URL(location.href);
    if (url.hostname === 'tiss.tuwien.ac.at' && document.querySelector('.loading')) return true;
    let link;
    if (url.hostname === 'tiss.tuwien.ac.at') {
      // The redesign shares the login class with guest and mobile links.
      link = document.querySelector('a.toolLogin') ||
        Array.from(document.querySelectorAll('a.js-test-user-area-login[href]'))
          .find(a => a.pathname === '/admin/authentifizierung' && a.getClientRects().length);
    }
    if (url.hostname === 'tuwel.tuwien.ac.at' && url.pathname === '/login/index.php') {
      link = Array.from(document.querySelectorAll('a[href]')).find(a => a.textContent.trim() === 'TU Wien Login');
    }
    if (link && link.getClientRects().length && !clicked.has(link) && TULogin.allowed(link.href)) {
      clicked.add(link);
      status('Opening TU Wien login…');
      link.click();
      return true;
    }
    // A logout link is evidence of a signed-in Moodle session. Never refresh login/logout pages.
    if (url.hostname !== 'tuwel.tuwien.ac.at' || url.pathname.startsWith('/login/') ||
        !document.querySelector('a[href*="/login/logout.php"]') || expired || refreshing || Date.now() - lastRefresh < interval) return false;
    lastRefresh = Date.now();
    refreshing = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://tuwel.tuwien.ac.at/my/', {
        method: 'HEAD', credentials: 'same-origin', cache: 'no-store', redirect: 'manual', signal: controller.signal
      });
      // Do not follow an expired session into SSO in the background.
      if (response.type === 'opaqueredirect' || response.status === 401 || response.status === 403) expired = true;
    } catch { /* Offline/suspended tabs retry at the next interval. */ }
    finally { clearTimeout(timeout); refreshing = false; }
    return false;
  }
  return {step, status};
})();
