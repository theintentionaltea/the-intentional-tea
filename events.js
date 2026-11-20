// Conversion events for GA4 and the Pinterest tag. Every call is a no-op until the visitor has clicked Accept
// (consent.js sets window.__titTagsLoaded only then, and only then defines gtag and pintrk). Nothing here
// edits a form, a button or the quiz: it watches them from outside, so a page redesign cannot break it.
//   sign_up          GA4 sign_up (+ Pinterest signup on the download form, which does not leave the page; the
//                    newsletter forms land on thank-you-newsletter.html, which sends the Pinterest signup)
//   quiz_complete    Find Your Fit shows a result (fit-quiz.js sets data-screen="result" on its dialog)
//   begin_checkout   click on a Gumroad "Get It" link (+ Pinterest checkout, the intent signal)
//   generate_lead    a quote or onboarding form is accepted by the intake function (+ Pinterest lead);
//                    the booking thank-you page also counts as a lead
// No names, emails or answers are ever sent: only the page, the form type, the service key and the result name.
(function () {
  'use strict';
  function live() { return window.__titTagsLoaded === true; }
  function ga(name, params) {
    if (!live() || typeof window.gtag !== 'function') return;
    try { var p = { transport_type: 'beacon', page_path: location.pathname }; for (var k in params) p[k] = params[k]; window.gtag('event', name, p); } catch (e) {}
  }
  function pin(name, params) {
    if (!live() || typeof window.pintrk !== 'function') return;
    try { window.pintrk('track', name, params || {}); } catch (e) {}
  }

  // The form that was last submitted, so a fetch response can be tied to its form.
  var lastForm = null;
  document.addEventListener('submit', function (e) { lastForm = e.target; }, true);

  // Sign-ups and quote/onboarding submits: watch the site's own fetch calls, change nothing about them.
  if (typeof window.fetch === 'function') {
    var realFetch = window.fetch;
    window.fetch = function (input) {
      var req = realFetch.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var isSub = url.indexOf('/.netlify/functions/subscribe') > -1;
        var isLead = url.indexOf('/.netlify/functions/intake') > -1;
        if (isSub || isLead) {
          var form = lastForm;
          req.then(function (res) {
            if (!res || !res.ok) return;
            if (isSub) {
              var handler = (form && form.getAttribute && form.getAttribute('onsubmit')) || '';
              var download = /handleDownloadSubmit/.test(handler);
              ga('sign_up', { method: download ? 'free_download' : 'newsletter' });
              if (download) pin('signup');
            } else {
              res.clone().json().then(function (j) {
                if (!j || !j.success) return;
                var f = form && form.getAttribute ? form : null;
                var kind = (f && f.getAttribute('data-kind')) || 'form';
                var svc = (f && f.getAttribute('data-service')) || 'unknown';
                ga('generate_lead', { lead_type: kind, service: svc });
                pin('lead', { lead_type: kind });
              }).catch(function () {});
            }
          }).catch(function () {});
        }
      } catch (e) {}
      return req;
    };
  }

  // Find Your Fit: fires each time a result screen is shown.
  if (typeof MutationObserver === 'function') {
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target;
        if (!el.getAttribute) return;
        var now = el.getAttribute('data-screen');
        var was = el.__titScreen; el.__titScreen = now;
        if (now === 'result' && was !== 'result') {
          setTimeout(function () {
            var t = document.getElementById('fit-title');
            ga('quiz_complete', { quiz: 'find_your_fit', result_name: t ? t.textContent.trim().slice(0, 60) : '' });
          }, 0);
        }
      });
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-screen'] });
  }

  // Gumroad "Get It" links (the cart icon at gumroad.com/checkout is not a product click).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="gumroad.com/l/"]') : null;
    if (!a) return;
    var m = a.getAttribute('href').match(/gumroad\.com\/l\/([A-Za-z0-9_-]+)/);
    if (!m) return;
    var card = a.closest('article, li, [data-section], .card') || document;
    var h = card.querySelector && card.querySelector('h1, h2, h3');
    var name = (h && h.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)) || document.title;
    ga('begin_checkout', { currency: 'USD', items: [{ item_id: m[1], item_name: name }] });
    pin('checkout', { product_id: m[1], currency: 'USD' });
  }, true);

  // The booking thank-you page is the end of a booking: a lead. (Its Pinterest lead is set in the page itself.)
  if (/thank-you-booking/.test(location.pathname)) ga('generate_lead', { lead_type: 'booking' });
})();
