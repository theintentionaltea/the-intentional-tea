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
