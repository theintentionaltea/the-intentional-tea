/* SITE CHROME (3 Dec 2026): nav bar state, the phone menu, and the scroll reveal that replays both ways.
   Published (.eleventy.js passthrough); was preview-chrome.js. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav bar: a soft glass edge once the page moves under it */
  var header = document.querySelector('[data-pvc-header]');
  if (header) {
    var ticking = false;
    var setScrolled = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(setScrolled); } }, { passive: true });
    setScrolled();
  }

  /* phone menu: toggle, Escape closes and returns focus, closes past the desktop breakpoint */
  var btn = document.querySelector('.pvc-menu');
  var panel = document.getElementById('mobile-nav');
  if (btn && panel) {
    var setOpen = function (open) {
      panel.classList.toggle('active', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('active')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('active')) { setOpen(false); btn.focus(); }
    });
    addEventListener('resize', function () { if (window.innerWidth >= 1280 && panel.classList.contains('active')) setOpen(false); });
  }

  /* scroll reveal: in on enter, reset once fully off screen, so it plays again scrolling down AND back up.
     A block that left through the top waits above its place and slides down into view on the way back. */
  var els = document.querySelectorAll('.reveal, .fade-up, .pvc-news-photo');
  if (!els.length) return;
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('visible'); }); return; }
  var enter = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.remove('pv-above');
      e.target.classList.add('visible');
      e.target.querySelectorAll('.stagger-child').forEach(function (c, i) { setTimeout(function () { c.classList.add('visible'); }, i * 130); });
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  var leave = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) return;
      var t = e.target;
      t.classList.remove('visible');
      t.querySelectorAll('.stagger-child').forEach(function (c) { c.classList.remove('visible'); });
      t.classList.toggle('pv-above', e.boundingClientRect.bottom <= 0);
    });
  }, { threshold: 0 });
  els.forEach(function (el) { enter.observe(el); leave.observe(el); });
})();

/* BACK TO TOP (her note, 3 Dec night): appears after about one screen of scrolling, fades in, smooth-scrolls up
   (jumps under reduced motion), then puts keyboard focus back on the logo. Never sits over the cookie choice,
   the sign-up box, a form field or an open dialog: it steps out of the way while any of them is under its corner. */
(function () {
  if (!document.querySelector('[data-pvc-header]') || document.querySelector('.pvc-top')) return;
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pvc-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  var AVOID = '#tit-consent, .pvc-news, dialog[open], [role="dialog"], [aria-modal="true"], form input, form select, form textarea, form button, .pvc-footer a';
  var PAD = 8, SIZE = 44, INSET = 24;
  var covers = function () {
    var w = document.documentElement.clientWidth, h = window.innerHeight;
    var L = w - INSET - SIZE - PAD, R = w - INSET + PAD, T = h - INSET - SIZE - PAD, B = h - INSET + PAD;
    var els = document.querySelectorAll(AVOID);
    for (var i = 0; i < els.length; i++) {
      var q = els[i].getBoundingClientRect();
      if (!q.width || !q.height || !(q.left < R && q.right > L && q.top < B && q.bottom > T)) continue;
      var cs = getComputedStyle(els[i]);
      if (cs.visibility !== 'hidden' && cs.opacity !== '0') return true;
    }
    return false;
  };
  var ticking = false;
  var update = function () {
    ticking = false;
    btn.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.9 && !covers());
  };
  var queue = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  if ('MutationObserver' in window) new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class'] });
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
    var home = document.querySelector('.pvc-logo');
    if (home) home.focus({ preventScroll: true });
  });
  update();
})();
