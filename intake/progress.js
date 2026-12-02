/* progress.js: the form family's stepper (2 Dec 2026). Named sections ([data-step] with data-step-name) drive the
   horizontal stepper: the section whose top has passed 40% of the screen is current, the ones above it are done.
   Forms without named sections (data-mode="questions") count the questions instead: "Question 4 of 11".
   Sticks under the site header when the page has one. Touches no field and no form behaviour. */
(function () {
  var stepper = document.querySelector('.stepper');
  if (!stepper) return;
  var byQ = stepper.getAttribute('data-mode') === 'questions';
  var marks = [].slice.call(document.querySelectorAll(byQ ? 'form .q[data-q]' : 'form [data-step]'));
  if (!marks.length) return;
  var items = [].slice.call(stepper.querySelectorAll('li'));
  var kEl = stepper.querySelector('[data-k]'), nameEl = stepper.querySelector('[data-name]'), fill = stepper.querySelector('.fill');
  var header = document.querySelector('header.site-std');
  var k = 0, ticking = false;

  function stick() {
    var h = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    document.documentElement.style.setProperty('--stick', h + 'px');
  }
  function update() {
    ticking = false;
    var line = window.innerHeight * 0.4, cur = 1;
    marks.forEach(function (g, i) { if (g.getBoundingClientRect().top < line) cur = i + 1; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = marks.length;
    if (cur === k) return; k = cur;
    items.forEach(function (li, i) {
      var n = i + 1, a = li.querySelector('a');
      li.classList.toggle('is-current', n === k); li.classList.toggle('is-done', n < k);
      if (n === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (kEl) kEl.textContent = k;
    if (nameEl) nameEl.textContent = marks[k - 1].getAttribute('data-step-name');
    if (fill) fill.style.width = (k / marks.length * 100) + '%';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { stick(); onScroll(); });
  stick(); update();
})();
