// Shared accessibility helpers (added Nov 2026 accessibility pass). Loaded on every page, after consent.js.
//  1. titDialog: real dialog behaviour for the site's pop-up windows. Focus moves in, Tab stays inside, Escape closes,
//     everything behind the dialog is inert, and focus goes back to the button that opened it.
//  2. A pause / play button on every scrolling banner (WCAG 2.2.2).
//  3. Links that open a new tab say so to screen readers (WCAG 3.2.5 / best practice).
(function () {
  'use strict';

  /* ---------- 1. dialogs ---------- */
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])';

  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function focusables(root) { return Array.prototype.filter.call(root.querySelectorAll(FOCUSABLE), visible); }

  function setInertAround(dlg, on) {
    var node = dlg;
    while (node && node !== document.documentElement) {
      var parent = node.parentNode;
      if (!parent) break;
      Array.prototype.forEach.call(parent.children, function (sib) {
        if (sib === node || sib.tagName === 'SCRIPT' || sib.tagName === 'STYLE') return;
        if (on) { if (!sib.hasAttribute('inert')) { sib.setAttribute('inert', ''); sib.setAttribute('data-dlg-inert', ''); } }
        else if (sib.hasAttribute('data-dlg-inert')) { sib.removeAttribute('inert'); sib.removeAttribute('data-dlg-inert'); }
      });
      node = parent;
    }
  }

  var active = null; // { el, trigger, onClose }

  function onKey(e) {
    if (!active) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); var cb = active.onClose; if (cb) cb(); else titDialog.close(active.el); return; }
    if (e.key !== 'Tab') return;
    var list = focusables(active.el);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1], cur = document.activeElement;
    if (!active.el.contains(cur)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && cur === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
  }

  var titDialog = {
    // el: the dialog element (already shown). opts.initial: element or selector to focus first. opts.onClose: called on Escape.
    open: function (el, opts) {
      opts = opts || {};
      active = { el: el, trigger: document.activeElement, onClose: opts.onClose };
      setInertAround(el, true);
      document.body.classList.add('dialog-open');
      document.addEventListener('keydown', onKey, true);
      var target = typeof opts.initial === 'string' ? el.querySelector(opts.initial) : opts.initial;
      if (!target) target = focusables(el)[0];
      if (target) target.focus();
    },
    // Call after the dialog is hidden.
    close: function (el) {
      if (!active || (el && active.el !== el)) return;
      var trigger = active.trigger;
      setInertAround(active.el, false);
      document.body.classList.remove('dialog-open');
      document.removeEventListener('keydown', onKey, true);
      active = null;
      if (trigger && trigger.focus && document.contains(trigger)) trigger.focus();
    }
  };
  window.titDialog = titDialog;

  /* ---------- 2. marquee pause ---------- */
  function addPauseButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('.marquee-wrapper, .marquee'), function (w) {
      if (w.querySelector('.marquee-pause')) return;
      // The slogans are decorative and stay hidden from screen readers, but the pause button must not be.
      if (w.getAttribute('aria-hidden') === 'true') {
        w.removeAttribute('aria-hidden');
        Array.prototype.forEach.call(w.querySelectorAll('.marquee-track, .track'), function (t) { t.setAttribute('aria-hidden', 'true'); });
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'marquee-pause';
      b.setAttribute('aria-label', 'Pause scrolling banner');
      b.innerHTML = '<svg class="i-pause" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3" height="10"/><rect x="7" y="1" width="3" height="10"/></svg>' +
        '<svg class="i-play" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 1l8 5-8 5z"/></svg>';
      b.addEventListener('click', function () {
        var paused = w.classList.toggle('is-paused');
        b.setAttribute('aria-label', paused ? 'Play scrolling banner' : 'Pause scrolling banner');
      });
      w.appendChild(b);
    });
  }

  /* ---------- 3. new-tab notice ---------- */
  function markNewTabLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a[target="_blank"]'), function (a) {
      if (a.hasAttribute('data-newtab')) return;
      a.setAttribute('data-newtab', '');
      var label = a.getAttribute('aria-label');
      if (label) {
        if (!/new tab|new window/i.test(label)) a.setAttribute('aria-label', label + ' (opens in a new tab)');
      } else if (!/new tab|new window/i.test(a.textContent)) {
        var s = document.createElement('span');
        s.className = 'sr-only';
        s.textContent = ' (opens in a new tab)';
        a.appendChild(s);
      }
    });
  }

  /* ---------- 4. mobile menu closes on Escape (2 Dec 2026) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || active) return;
    var nav = document.getElementById('mobile-nav');
    if (!nav || !nav.classList.contains('active')) return;
    nav.classList.remove('active');
    var btn = document.querySelector('[aria-controls="mobile-nav"]');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  });

  /* ---------- 5. repeated 'Get It' links name their product (WCAG 2.4.4, 2 Dec 2026) ---------- */
  function nameGetLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      if (a.hasAttribute('aria-label') || a.closest('header,footer,nav')) return;
      var t = (a.textContent || '').replace(/\s+/g, ' ').replace(/[→>]/g, '').trim();
      if (!/^(get it|get)$/i.test(t)) return;
      var n = a.parentElement, h = null, i = 0;
      while (n && i < 6 && !h) { h = n.querySelector('h1,h2,h3,h4,p.lora-italic'); n = n.parentElement; i++; }
      var name = h && h.textContent.replace(/\s+/g, ' ').trim();
      if (name && name.length < 90) a.setAttribute('aria-label', t + ': ' + name);
    });
  }

  function init() { nameGetLinks(); addPauseButtons(); markNewTabLinks(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
