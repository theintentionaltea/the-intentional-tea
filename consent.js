// Cookie consent: Google Analytics and the Pinterest tag load ONLY after the visitor clicks Accept.
// Before this, both fired the moment a page opened, which is what the California "wiretap" pixel suits
// target (a banner alone doesn't help if the tags load first). The choice is kept in localStorage.
// A page that needs an extra Pinterest event (thank-you pages) sets window.TIT_PIN_EVENTS before this file.
// The privacy page can reopen the choice with titConsent.reset().
(function () {
  var KEY = 'tit-consent';
  var GA_ID = 'G-PMSTKNWYT7';
  var PIN_ID = '2612424572192';

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadTags() {
    if (window.__titTagsLoaded) return;
    window.__titTagsLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID);

    !function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");
    pintrk('load', PIN_ID);
    pintrk('page');
    pintrk('track', 'pagevisit');
    (window.TIT_PIN_EVENTS || []).forEach(function (ev) { pintrk('track', ev); });
  }

  function banner() {
    if (document.getElementById('tit-consent')) return;
    var box = document.createElement('div');
    box.id = 'tit-consent';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML =
      '<p>This site uses cookies to see which pages and pins bring people here. Nothing loads until you say yes. ' +
      '<a href="/privacy.html">Privacy policy</a></p>' +
      '<div class="tit-c-btns"><button type="button" data-c="no">Decline</button>' +
      '<button type="button" data-c="yes" class="tit-c-yes">Accept</button></div>';
    var css = document.createElement('style');
    css.textContent =
      '#tit-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;max-width:34rem;margin:0 auto;' +
      'background:#FAF7F2;color:#2D2826;border:1px solid #E2C0B9;border-radius:12px;padding:16px 18px;' +
      'box-shadow:0 8px 30px rgba(45,40,38,.12);font:14px/1.55 "Instrument Sans",system-ui,sans-serif;' +
      'display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center}' +
      '#tit-consent p{margin:0;flex:1 1 16rem}#tit-consent a{color:#2D2826;text-decoration:underline}' +
      '#tit-consent .tit-c-btns{display:flex;gap:8px}' +
      '#tit-consent button{font:600 12px/1 "Instrument Sans",system-ui,sans-serif;letter-spacing:.12em;' +
      'text-transform:uppercase;padding:11px 16px;border-radius:999px;border:1px solid #2D2826;' +
      'background:transparent;color:#2D2826;cursor:pointer;min-height:44px}' +
      '#tit-consent .tit-c-yes{background:#2D2826;color:#FAF7F2}' +
      '#tit-consent button:focus-visible{outline:2px solid #C99B92;outline-offset:2px}';
    document.head.appendChild(css);
    box.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      save(c);
      box.remove();
      if (c === 'yes') loadTags();
    });
    document.body.appendChild(box);
  }

  window.titConsent = { reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} banner(); } };

  var choice = read();
  if (choice === 'yes') loadTags();
  else if (choice !== 'no') {
    if (document.body) banner();
    else document.addEventListener('DOMContentLoaded', banner);
  }
})();
