/* form-guard.js: the browser half of the form spam guard (netlify/lib/form-guard.js).
   When a form marked data-guard comes near the screen, or is touched, this asks
   /.netlify/functions/form-token for a signed time token. The form's submit handler calls
   titGuard.token(), which resolves once that token is at least 3.5 seconds old (so a quick real
   visitor waits a moment instead of being dropped by the 3-second floor) and swaps a token over an
   hour old for a new one (the server refuses them after two). If no token can be had, token()
   rejects and the form shows its own "did not go through" message: nobody is dropped without
   knowing. Pages nobody scrolls to the form on never call the function. */
(function () {
  var TOKEN_URL = '/.netlify/functions/form-token';
  var MIN_MS = 3500;
  var MAX_MS = 60 * 60 * 1000;
  var tok = null, got = 0, inflight = null;

  function fresh() { var age = Date.now() - got; return !!tok && age >= 0 && age < MAX_MS; }

  function fetchToken() {
    if (inflight) return inflight;
    inflight = fetch(TOKEN_URL, { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('token ' + r.status); return r.json(); })
      .then(function (j) {
        if (!j || typeof j.token !== 'string') throw new Error('no token');
        tok = j.token; got = Date.now(); inflight = null; return tok;
      }, function (e) { inflight = null; throw e; });
    return inflight;
  }

  function prime() { if (!fresh()) fetchToken().catch(function () {}); }

  function token() {
    var p = fresh() ? Promise.resolve(tok) : fetchToken().catch(function () { return fetchToken(); });
    return p.then(function (t) {
      var wait = MIN_MS - (Date.now() - got);
      return wait > 0 ? new Promise(function (res) { setTimeout(function () { res(t); }, wait); }) : t;
    });
  }

  function watch() {
    var forms = document.querySelectorAll('form[data-guard]');
    if (!forms.length) return;
    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) { prime(); io.disconnect(); return; }
        }
      }, { rootMargin: '600px 0px' });
    }
    for (var i = 0; i < forms.length; i++) {
      if (io) io.observe(forms[i]);
      forms[i].addEventListener('focusin', prime);
      forms[i].addEventListener('pointerdown', prime);
    }
    if (!io) prime();
  }

  window.titGuard = { prime: prime, token: token };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();
