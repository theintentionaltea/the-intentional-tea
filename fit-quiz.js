// Find Your Fit: the services quiz as a pop-up over the services page (redesign 14 Nov 2026; first build 8 Nov, redo 10 Nov).
// Words are her Business Diagnostic checks and the approved quiz copy (IntentionalTeaHQ
// PROJECT-STATE/artifacts/business-quiz/copy.md), kept word for word. Opens from any [data-fit-open] element and
// from a #find-your-fit link. Uses a11y.js titDialog for focus in, Tab kept inside, Escape, inert page, focus back.
(function () {
  'use strict';

  var CHECKS = [
    { name: 'Your offer', items: [
      'You explain what you do differently depending on who’s asking.',
      'You’ve changed your offer or niche more than once in the last year without much changing about the results.',
      'You struggle to say who this is for without listing three different types of people.',
      'Pricing feels like a guess every time, not a number you’re confident in.'] },
    { name: 'Getting to paid', items: [
      'You’ve had an offer “ready” for longer than you’d like to admit without a real launch date.',
      'You don’t have a clear path mapped from someone hearing about you to paying you.',
      'Your last few sales came from luck or a direct ask, not a repeatable process.',
      'Nothing you’ve built has ever gone out with a date on it.'] },
    { name: 'How the work gets done', items: [
      'There’s at least one part of your business that only works because you personally remember how to do it.',
      'You’ve never written an SOP for anything you do regularly.',
      'Taking real time off feels risky because something would fall through.',
      'You’ve said “it’s faster if I do it myself” about a task you do every week.'] },
    { name: 'Your numbers', items: [
      'You couldn’t say your income and expenses for last month without digging through statements.',
      'You don’t have a system for knowing which of your offers makes money versus which takes time.',
      'You’re paying for at least one tool you’re not sure you’re still using.',
      'You’ve never done a real review of a quarter, and every one has rolled straight into the next.'] },
    { name: 'Being found', items: [
      'Most of your clients came from referrals or people who already knew you.',
      'You go quiet online for weeks at a time and nothing changes either way.',
      'Someone would struggle to find you if they didn’t already have your name.',
      'You’ve never had a month where inquiries came from a source you could name.'] },
    { name: 'Fixing it alone', items: [
      'You’ve bought a course, template, or planner to fix this before and it didn’t change much.',
      'You know something’s off but can’t pinpoint what, even after working through all of this.',
      'You’re tired in a way that more hustle isn’t going to fix.',
      'Part of you is reading this hoping someone else will tell you what to do next.'] }
  ];

  var SVC = {
    audit: { name: 'Business Audit', href: '#audit' },
    build: { name: 'Full Business Build', href: '#foundation' },
    hub: { name: 'Custom Operations & Systems Hub', href: '#operations' }
  };
  var BOOK = {
    iti: { name: 'Idea to Income', href: '/shop#idea-to-income', img: '/images/shop/idea-to-income.webp', desc: 'A guided workbook that takes an idea to a tested plan on one page and a brand direction.' },
    ofb: { name: 'Open For Business', href: '/shop#open-for-business', img: '/images/shop/open-for-business.webp', desc: 'A business build workbook with the pricing math, legal checklist and launch plan.' },
    btr: { name: 'Built to Run', href: '/shop#built-to-run', img: '/images/shop/built-to-run.webp', desc: 'An operations workbook that gets the business off your memory and onto documented systems.' }
  };

  var RESULTS = [
    { name: 'The Undefined Offer', lines: ['You can’t land on one sentence for what you sell.', 'You need language before anything else.'],
      steps: ['Write the one-sentence version of your offer, no qualifiers, and say it out loud. If it doesn’t sound like you, it’s not done yet.',
        'Pick one client type to write toward for the next 90 days, even if you technically serve more than one.',
        'Look at your last five sales and find what they had in common. That’s closer to your real offer than whatever’s on your website right now.'],
      dwy: ['build', 'We build your offers and positioning together, then the path a customer takes from finding you to paying you.'],
      diy: ['iti', 'It fixes the sentence, and everything downstream of it.'] },
    { name: 'The Never-Launched Launch', lines: ['Things get built, then sit. No path from ready to paid.', 'You need a launch date and a path to sell.'],
      steps: ['Pick a date in the next two weeks and tell one person outside your own head, because a date someone else knows about is harder to move.',
        'Write down the three touchpoints between someone finding you and paying you. If you can’t name all three, that’s the gap costing you sales right now.',
        'Write the sentence you’d send to announce it. If you can’t write the sentence, the date isn’t real yet.'],
      dwy: ['build', 'We map and build the path from someone hearing about you to paying you, and the hub that runs it.'],
      diy: ['ofb', ''] },
    { name: 'The One‑Person Pipeline', lines: ['Nothing’s written down, so nothing can be handed off.', 'Your business needs to stop living in your head.'],
      steps: ['Pick the one task you’d be most panicked to lose if you got sick this week. Write down the steps, even roughly, today.',
        'Next time you do that task, take screenshots or notes as you go instead of trying to remember and document it later.',
        'Ask yourself honestly whether it’s undocumented because you haven’t had time, or because part of you likes being the only one who knows how. Both are fixable, but they’re different problems.'],
      dwy: ['hub', 'One Notion hub built around how your business runs, with a recorded walkthrough, so the steps live somewhere other than your head.'],
      diy: ['btr', ''] },
    { name: 'The Silent Spreadsheet', lines: ['No numbers, so every decision is a guess.', 'You need to see your numbers before you can act on them.'],
      steps: ['Pull last month’s income and expenses this week, even roughly, so you’re looking at real numbers before you try to make them precise.',
        'List every tool you’re paying for and what it costs. You’ll find at least one thing worth cutting before you finish the list.',
        'Put one date on your calendar, ninety days out, for a real look at what happened, and keep it even if nothing else is set up by then.'],
      dwy: ['hub', 'Your money sits in the same hub as your clients and projects, so you see it every week without digging.'],
      diy: ['btr', ''] },
    { name: 'The Invisible Business', lines: ['The work is good and nobody outside your circle knows.', 'You need a channel you control alongside word of mouth.'],
      steps: ['Write down where your last ten clients came from. If eight of them are referrals, that’s your only channel, and it isn’t one you control.',
        'Pick the one place your client already spends time and show up there twice a week for a month, before you add a second place.',
        'Ask three past clients how they’d describe what you do. Their words travel further than yours, because they’re the words being used when someone recommends you.'],
      dwy: ['build', 'Your positioning and the path from finding you to paying you, built together, so new clients can reach you without a referral.'],
      diy: ['ofb', ''] },
    { name: 'The Solo Ceiling', lines: ['You’ve tried to fix it alone, more than once, and it hasn’t stuck.', 'Three or more here means start here, whatever your other totals say.'],
      steps: ['If this is your highest pattern, start with a second set of eyes on the whole business at once, someone who can see the pattern you’re too close to name. You’ve already tried the DIY route, so another template won’t move it.'],
      dwy: ['audit', 'One recorded call through the whole business, then a written audit you keep.'],
      diy: [null, 'None on purpose, because another template won’t move this one.'] }
  ];

  // The Full Business Build in the services page's own words, for a result that starts from an idea.
  var BUILD_FROM_IDEA = 'We start with the plan, so you know what gets built and in what order. Then we build it together: your offers, your positioning, the path a customer takes from finding you to paying you, and the Notion hub that runs it.';

  var READING = {
    2: ['A soft spot', 'worth watching this quarter, without reorganizing around it.'],
    3: ['Costing you weekly', 'this is taking time or money from you every week, whether or not you can see it.'],
    4: ['The constraint', 'whatever else you scored, this is the thing everything else is working around.']
  };



  // ---------- View (redesign 14 Nov 2026) ----------
  // A two-panel sheet over the services page: a black panel that carries where you are (the check number set large,
  // its name, the six checks as a running index) and a cream panel that carries the statements. Statements are
  // full-width lines you mark true, not boxes. upright Lora for the large type, Instrument Sans for everything else.
  // Keys: 1-4 mark a statement, Enter goes on, Escape closes (a11y.js titDialog). Words and scoring above unchanged.

  // The last word of a name and its arrow never part (no arrow alone on a line).
  function named(n) { var i = n.lastIndexOf(' '); return esc(n.slice(0, i + 1)) + '<span class="fq-nw">' + esc(n.slice(i + 1)) + ARROW + '</span>'; }
  var ARROW = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M3 10h13M11 5l5 5-5 5"/></svg>';
  var BACK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M17 10H4M9 5l-5 5 5 5"/></svg>';
  var TICK = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M2.5 7.5l3 3 6-7"/></svg>';

  // stage: which door she chose on the first question ('idea' or 'running'). It never ends the quiz; it only shapes the result.
  var state = { screen: 'intro', stage: null, ticks: [[], [], [], [], [], []] };
  var overlay, dialog, side, main, foot;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function count(i) { return state.ticks[i].filter(Boolean).length; }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  function score() {
    var counts = CHECKS.map(function (_, i) { return count(i); });
    var max = Math.max.apply(null, counts);
    if (counts[5] >= 3) return { idx: 5, counts: counts };
    if (max <= 1) return { idx: -1, counts: counts };
    return { idx: counts.indexOf(max), counts: counts }; // ties: the lower number wins
  }

  /* Bind small words to the next word so no line ends on "the", "to", "your" (her type rule). */
  var GLUE = /\b(the|a|an|to|of|for|in|on|at|my|your|I|and|or|with|if)\s+(?=\S)/gi;
  function glue(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue, o;
      do { o = v; v = v.replace(GLUE, '$1 '); } while (v !== o);
      if (v !== t.nodeValue) t.nodeValue = v;
    });
  }

  /* The running index of the six checks, in the black panel. now: -1 none current, 6 all done. */
  function index(now) {
    return '<ol class="fq-index" aria-hidden="true">' + CHECKS.map(function (c, i) {
      var cls = i < now ? 'is-done' : i === now ? 'is-now' : '';
      var note = i < now ? (count(i) ? count(i) + ' true' : 'none') : '';
      return '<li class="' + cls + '"><span class="fq-index__n">' + two(i + 1) + '</span><span class="fq-index__t">' + esc(c.name) + '</span>' +
        (note ? '<span class="fq-index__c">' + note + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function steps(now) {
    return '<div class="fq-segs" aria-hidden="true">' + CHECKS.map(function (_, i) {
      return '<i class="' + (i < now ? 'is-done' : i === now ? 'is-now' : '') + '"></i>';
    }).join('') + '</div>';
  }

  function cover(b, desc) {
    return '<div class="fq-pick fq-pick--book"><a class="fq-pick__cover" href="' + b.href + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + b.img + '" alt="" width="380" height="492" loading="lazy"></a>' +
      '<div><p class="fq-pick__kind">On your own</p><a class="fq-pick__name" href="' + b.href + '">' + named(b.name) + '</a>' +
      ((desc || b.desc) ? '<p class="fq-pick__desc">' + esc(desc || b.desc) + '</p>' : '') + '</div></div>';
  }
  function service(dwy) {
    var sv = SVC[dwy[0]];
    return '<div class="fq-pick"><p class="fq-pick__kind">Done with you</p><a class="fq-pick__name" href="' + sv.href + '" data-close>' + named(sv.name) + '</a>' +
      (dwy[1] ? '<p class="fq-pick__desc">' + esc(dwy[1]) + '</p>' : '') + '</div>';
  }
  function fit(dwy, diy) {
    var left = service(dwy);
    var right = diy[0] ? cover(BOOK[diy[0]], diy[1])
      : '<div class="fq-pick"><p class="fq-pick__kind">On your own</p><p class="fq-pick__desc">' + esc(diy[1]) + '</p></div>';
    return '<h3 class="fq-h3">The right fit</h3><div class="fq-picks">' + left + right + '</div>';
  }

  function render(focus) {
    var s = state.screen, sd = '', m = '', f = '', mode = '';
    if (s === 'intro') {
      mode = 'intro';
      sd = '<div class="fq-side__img" role="img" aria-label="A vase, an open journal and a laptop on a desk in soft light"></div>' +
        '<h2 id="fit-title" class="fq-display" tabindex="-1">What does your business need?</h2>' +
        '<p class="fq-side__sub">Six quick checks, about three minutes. Your result names the pattern showing up most in your business and the right next step, done with you or on your own.</p>';
      m = '<p class="fq-kicker">The six checks</p>' +
        '<ol class="fq-toc">' + CHECKS.map(function (c, i) {
          return '<li><span class="fq-toc__n" aria-hidden="true">' + two(i + 1) + '</span><span class="fq-toc__t">' + esc(c.name) + '</span><span class="fq-toc__q">' + esc(c.items[0]) + '</span></li>';
        }).join('') + '</ol>';
      f = '<span></span><button type="button" class="fq-btn" data-go="where">Start the check ' + ARROW + '</button>';
    } else if (s === 'where') {
      mode = 'where';
      sd = '<p class="fq-num" aria-hidden="true">00</p><h2 id="fit-title" class="fq-display fq-display--sm" tabindex="-1">First, where’s your business right now?</h2>' + index(-1);
      m = '<div class="fq-doors">' +
        '<button type="button" class="fq-door" data-go="0" data-stage="idea"><span class="fq-door__t">Still an idea, or I’m still in corporate and planning my way out</span>' + ARROW + '</button>' +
        '<button type="button" class="fq-door" data-go="0" data-stage="running"><span class="fq-door__t">Up and running, with clients or sales coming in</span>' + ARROW + '</button></div>';
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="intro">' + BACK + 'Back</button><span></span>';
    } else if (typeof s === 'number') {
      var c = CHECKS[s];
      mode = 'check';
      sd = '<p class="fq-num" aria-hidden="true">' + two(s + 1) + '<span>/06</span></p>' +
        '<h2 id="fit-title" class="fq-display fq-display--sm" tabindex="-1"><span class="sr-only">Check ' + (s + 1) + ' of 6: </span>' + esc(c.name) + '</h2>' +
        index(s) + steps(s);
      m = '<p class="fq-kicker">Mark everything that’s true. If none of them are, go on.</p>' +
        '<fieldset class="fq-list"><legend class="sr-only">' + esc(c.name) + ': mark everything that’s true</legend>' +
        c.items.map(function (t, j) {
          return '<label class="fq-row"><input type="checkbox" data-c="' + s + '" data-i="' + j + '"' + (state.ticks[s][j] ? ' checked' : '') + '>' +
            '<span class="fq-row__k" aria-hidden="true">' + (j + 1) + '</span>' +
            '<span class="fq-row__t">' + esc(t) + '</span>' +
            '<span class="fq-row__m" aria-hidden="true"><span class="fq-row__true">True</span><span class="fq-row__dot">' + TICK + '</span></span></label>';
        }).join('') + '</fieldset>' +
        '<p class="fq-keys" aria-hidden="true">Keys 1 to 4 mark a line. Enter goes on.</p>';
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="' + (s === 0 ? 'where' : s - 1) + '">' + BACK + 'Back</button>' +
        (s < 5 ? '<button type="button" class="fq-btn" data-go="' + (s + 1) + '">Next ' + ARROW + '</button>'
               : '<button type="button" class="fq-btn" data-go="result">See my result ' + ARROW + '</button>');
    } else if (s === 'result') {
      var sc = score(), idea = state.stage === 'idea';
      mode = 'result';
      if (sc.idx < 0 && idea) {
        // Still an idea and nothing scored above 1: the lighter touch. The workbook first, the Full Business Build under it.
        sd = '<p class="fq-side__label">Your result</p><h2 id="fit-title" class="fq-display" tabindex="-1">Start with one page</h2>';
        m = '<div class="fq-lines"><p>Nothing in the six checks is loud yet, which fits a business that’s still taking shape. Get everything you want to build onto one page first, the someday parts included, and build it in order from there.</p></div>' +
          // [THIN - "Your Whole Business on One Page" (free) is not on the site yet, so its "Get the free page" line waits for it.]
          '<div class="fq-picks">' + cover(BOOK.iti, 'The first workbook. It fixes the one sentence for what you sell, and everything downstream of it.') +
          service(['build', 'If you’d rather have the whole business set up with you from the start, this is the one.']) + '</div>';
      } else if (sc.idx < 0) {
        sd = '<p class="fq-side__label">Your result</p><h2 id="fit-title" class="fq-display" tabindex="-1">Nothing’s loud right now</h2>';
        m = '<div class="fq-lines"><p>No check got more than one tick, so nothing is costing you much right now. Note it and move on. If you want it to stay that way as the business grows, Built to Run is the workbook for the systems side, and the Systems Hub is the done-with-you version.</p></div>' +
          fit(['hub', ''], ['btr', '']);
      } else {
        var res = RESULTS[sc.idx], n = Math.min(4, sc.counts[sc.idx]), rd = READING[Math.max(2, n)];
        var meter = '<span class="fq-meter" aria-hidden="true">' + [0, 1, 2, 3].map(function (k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join('') + '</span>';
        var second = -1;
        sc.counts.forEach(function (v, i) { if (i !== sc.idx && v >= 2 && (second < 0 || v > sc.counts[second])) second = i; });
        sd = '<p class="fq-side__label">Your result, from check ' + (sc.idx + 1) + ': ' + esc(CHECKS[sc.idx].name) + '</p>' +
          '<h2 id="fit-title" class="fq-display" tabindex="-1">' + esc(res.name) + '</h2>' +
          '<div class="fq-side__lines">' + res.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' +
          '<p class="fq-reading">' + meter + '<span><b>' + rd[0] + ':</b> ' + rd[1] + '</span></p>';
        // Still an idea: the done-with-you pick is the Full Business Build for every pattern except The Solo Ceiling (the Business Audit).
        var dwy = idea && sc.idx !== 5 ? ['build', BUILD_FROM_IDEA] : res.dwy;
        m = fit(dwy, res.diy) +
          '<h3 class="fq-h3">Where to start</h3><ol class="fq-steps' + (res.steps.length === 1 ? ' is-single' : '') + '">' +
          res.steps.map(function (t, i) { return '<li><span class="fq-steps__n" aria-hidden="true">' + two(i + 1) + '</span><span>' + esc(t) + '</span></li>'; }).join('') + '</ol>' +
          (second >= 0 ? '<p class="fq-also">Also showing up: <b>' + esc(RESULTS[second].name) + '</b>. Fixing the loudest one usually makes the next one easier to see.</p>' : '');
      }
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="restart">Take the check again</button><span></span>';
    }
    dialog.setAttribute('data-screen', mode);
    side.innerHTML = sd;
    main.innerHTML = m;
    foot.innerHTML = f;
    glue(side); glue(main); glue(foot);
    [side, main].forEach(function (el) { el.classList.remove('is-swapping'); void el.offsetWidth; el.classList.add('is-swapping'); });
    main.scrollTop = 0; side.scrollTop = 0; dialog.querySelector('.fq-scroll').scrollTop = 0;
    if (focus !== false) { var h = dialog.querySelector('#fit-title'); if (h) h.focus(); }
  }

  function go(to) {
    if (to === 'restart') { state.ticks = [[], [], [], [], [], []]; state.stage = null; to = 'where'; }
    state.screen = /^\d$/.test(to) ? +to : to;
    render();
  }

  var closing = 0;
  function open() {
    clearTimeout(closing);
    overlay.classList.remove('is-closing');
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    document.documentElement.classList.add('fq-lock');
    render(false);
    if (window.titDialog) window.titDialog.open(overlay, { initial: '#fit-title', onClose: close });
    else { var h = dialog.querySelector('#fit-title'); if (h) h.focus(); }
  }
  function close() {
    overlay.classList.remove('is-open');
    overlay.classList.add('is-closing');
    document.documentElement.classList.remove('fq-lock');
    if (window.titDialog) window.titDialog.close(overlay);
    closing = setTimeout(function () { overlay.hidden = true; overlay.classList.remove('is-closing'); }, 200);
    if (location.hash === '#find-your-fit') history.replaceState(null, '', location.pathname + location.search);
  }

  function build() {
    if (document.getElementById('fit-quiz')) return; // never build twice, even if the script is on the page twice
    overlay = document.createElement('div');
    overlay.className = 'fq-overlay';
    overlay.id = 'fit-quiz';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="fq-dialog" role="dialog" aria-modal="true" aria-labelledby="fit-title">' +
        '<div class="fq-scroll">' +
          '<div class="fq-side"></div>' +
          '<div class="fq-panel"><div class="fq-main"></div></div>' +
        '</div>' +
        '<div class="fq-foot"></div>' +
        '<button type="button" class="fq-close" aria-label="Close the Find Your Fit quiz"><span>Close</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13"/></svg></button>' +
      '</div>';
    document.body.appendChild(overlay);
    dialog = overlay.querySelector('.fq-dialog');
    side = overlay.querySelector('.fq-side');
    main = overlay.querySelector('.fq-main');
    foot = overlay.querySelector('.fq-foot');

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) { close(); return; }
      if (e.target.closest('.fq-close')) { close(); return; }
      var g = e.target.closest('[data-go]');
      if (g) { if (g.hasAttribute('data-stage')) state.stage = g.getAttribute('data-stage'); go(g.getAttribute('data-go')); return; }
      var a = e.target.closest('a[data-close]');
      if (a) {
        e.preventDefault();
        close();
        var t = document.querySelector(a.getAttribute('href'));
        if (t) { t.setAttribute('tabindex', '-1'); t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true }); }
      }
    });
    overlay.addEventListener('change', function (e) {
      var i = e.target;
      if (i.matches('input[data-c]')) state.ticks[+i.dataset.c][+i.dataset.i] = i.checked;
    });
    // Keys on a check screen: 1-4 mark a line, Enter goes on (not while a button or link has focus: they take Enter).
    overlay.addEventListener('keydown', function (e) {
      if (typeof state.screen !== 'number' || e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key;
      if (/^[1-4]$/.test(k)) {
        var box = main.querySelectorAll('input[data-c]')[+k - 1];
        if (box) { e.preventDefault(); box.checked = !box.checked; box.dispatchEvent(new Event('change', { bubbles: true })); box.focus(); }
      } else if (k === 'Enter' && !e.target.closest('button, a')) {
        e.preventDefault();
        var nx = foot.querySelector('.fq-btn:not(.fq-btn--ghost)');
        if (nx) nx.click();
      }
    });

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-fit-open], a[href="#find-your-fit"]');
      if (!t || overlay.contains(t)) return;
      e.preventDefault();
      open();
    });
    if (location.hash === '#find-your-fit') open();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
