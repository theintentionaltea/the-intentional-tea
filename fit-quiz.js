// Find Your Fit: the services quiz as a pop-up over the services page (redo 10 Nov 2026; first build 8 Nov).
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
    build: { name: 'Full Business Build', href: '#foundation' },
    hub: { name: 'Custom Operations & Systems Hub', href: '#operations' },
    // The services page still says "Business Clarity Call"; the quiz copy uses the new name (her 4 Nov call).
    clarity: { name: 'Business Clarity Consultation', href: '#clarity' }
  };
  var BOOK = {
    iti: { name: 'Idea to Income', href: 'shop/idea-to-income.html', img: 'images/Cover_Idea_to_Income.webp' },
    ofb: { name: 'Open For Business', href: 'shop/open-for-business.html', img: 'images/Cover_Open_For_Business.webp' },
    btr: { name: 'Built to Run', href: 'shop/built-to-run.html', img: 'images/Cover_Built_to_Run.webp' }
  };

  var RESULTS = [
    { name: 'The Undefined Offer', lines: ['You can’t land on one sentence for what you sell.', 'You need language before anything else.'],
      steps: ['Write the one-sentence version of your offer, no qualifiers, and say it out loud. If it doesn’t sound like you, it’s not done yet.',
        'Pick one client type to write toward for the next 90 days, even if you technically serve more than one.',
        'Look at your last five sales and find what they had in common. That’s closer to your real offer than whatever’s on your website right now.'],
      dwy: ['build', 'We build your offers and positioning together, then the path a customer takes from finding you to paying you.'],
      diy: ['iti', 'It fixes the sentence, and everything downstream of it.'] },
    { name: 'The Never-Launched Launch', lines: ['Things get built, then sit. No path from ready to paid.', 'You need a path to sell, not another idea.'],
      steps: ['Pick a date in the next two weeks and tell one person outside your own head. Without a real date, a launch stays a hope indefinitely.',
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
      steps: ['Pull last month’s numbers this week, income and expenses, even roughly. Precision comes later. The point is breaking the habit of not looking.',
        'List every tool you’re paying for and what it costs. You’ll find at least one thing worth cutting before you finish the list.',
        'Put one date on your calendar, ninety days out, for a real look at what happened. That single scheduled review is worth more than a system you never open.'],
      dwy: ['hub', 'Your money sits in the same hub as your clients and projects, so you see it every week without digging.'],
      diy: ['ofb', ''] },
    { name: 'The Invisible Business', lines: ['The work is good and nobody outside your circle knows.', 'You need a channel you control, not only word of mouth.'],
      steps: ['Write down where your last ten clients came from. If eight of them are referrals, that’s your only channel, and it isn’t one you control.',
        'Pick the one place your client already spends time and show up there twice a week for a month. One place consistently beats five places occasionally.',
        'Ask three past clients how they’d describe what you do. Their words travel further than yours, because they’re the words being used when someone recommends you.'],
      dwy: ['build', 'Your positioning and the path from finding you to paying you, built together, so new clients can reach you without a referral.'],
      diy: ['ofb', ''] },
    { name: 'The Solo Ceiling', lines: ['You’ve tried to fix it alone, more than once, and it hasn’t stuck.', 'Three or more here means start here, whatever your other totals say.'],
      steps: ['If this is your highest pattern, the honest starting point isn’t a worksheet. You’ve already tried the DIY route, so another template won’t move it. What moves it is a second set of eyes on the whole business at once, someone who can see the pattern you’re too close to name.'],
      dwy: ['clarity', 'One recorded session on your whole business and a written report: what’s working, what isn’t, and what to address first.'],
      diy: [null, 'None on purpose, because another template won’t move this one.'] }
  ];

  var READING = {
    2: ['A soft spot', 'worth watching, not worth reorganizing around this quarter.'],
    3: ['Costing you weekly', 'this is taking time or money from you every week, whether or not you can see it.'],
    4: ['The constraint', 'whatever else you scored, this is the thing everything else is working around.']
  };


  // ---------- View (redo 10 Nov 2026) ----------
  // A real pop-up in the site's own pop-up language (the Request a Quote window on this page): a white card on a dimmed
  // page, a black top strip with the blush label and Close, Lora headings, Instrument Sans text, black buttons.
  // The page behind stays exactly as it is. Words and scoring above are unchanged.

  var ARROW = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  var TICK = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M2.5 7.5l3 3 6-7"/></svg>';
  var PHOTO = 'images/Services_Inquiry_Card.webp';

  var state = { screen: 'intro', ticks: [[], [], [], [], [], []] };
  var overlay, dialog, bar, body, foot, live;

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
      do { o = v; v = v.replace(GLUE, '$1 '); } while (v !== o);
      if (v !== t.nodeValue) t.nodeValue = v;
    });
  }

  function progress(now) {
    // now: -1 hides the bar, 0-5 = the check on screen, 6 = all done
    if (now < 0) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = CHECKS.map(function (_, i) {
      return '<span class="' + (i < now ? 'is-done' : i === now ? 'is-now' : '') + '"></span>';
    }).join('');
  }

  function cover(b, desc) {
    return '<div class="fq-card fq-card--book"><a class="fq-cover" href="' + b.href + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + b.img + '" alt="" width="380" height="492" loading="lazy"></a>' +
      '<div><p class="fq-kind">On your own</p><a class="fq-name" href="' + b.href + '">' + esc(b.name) + '</a>' +
      (desc ? '<p class="fq-desc">' + esc(desc) + '</p>' : '') + '</div></div>';
  }
  function fit(dwy, diy) {
    var sv = SVC[dwy[0]];
    var left = '<div class="fq-card fq-card--svc"><p class="fq-kind">Done with you</p><a class="fq-name" href="' + sv.href + '" data-close>' + esc(sv.name) + '</a>' +
      (dwy[1] ? '<p class="fq-desc">' + esc(dwy[1]) + '</p>' : '') + '</div>';
    var right = diy[0] ? cover(BOOK[diy[0]], diy[1])
      : '<div class="fq-card"><p class="fq-kind">On your own</p><p class="fq-desc">' + esc(diy[1]) + '</p></div>';
    return '<h3 class="fq-h3">The right fit</h3><div class="fq-fit">' + left + right + '</div>';
  }

  function render(focus) {
    var s = state.screen, m = '', f = '', mode = '';
    if (s === 'intro') {
      mode = 'intro'; progress(-1);
      m = '<div class="fq-intro">' +
        '<div class="fq-photo" aria-hidden="true"><img src="' + PHOTO + '" alt="" width="768" height="512"></div>' +
        '<div class="fq-intro__text">' +
        '<span class="pill pill-blush">Find Your Fit</span>' +
        '<h2 id="fit-title" class="fq-title" tabindex="-1">What does your business need first?</h2>' +
        '<p class="fq-sub">Six quick checks, about three minutes. Your result names the pattern costing you the most and the right next step, done with you or on your own.</p>' +
        '<ol class="fq-index">' + CHECKS.map(function (c, i) { return '<li><span>' + two(i + 1) + '</span>' + esc(c.name) + '</li>'; }).join('') + '</ol>' +
        '</div></div>';
      f = '<span></span><button type="button" class="fq-btn" data-go="where">Start the check ' + ARROW + '</button>';
    } else if (s === 'where') {
      progress(-1);
      m = '<p class="fq-label">Find Your Fit</p><h2 id="fit-title" class="fq-title" tabindex="-1">First, where’s your business right now?</h2>' +
        '<div class="fq-doors">' +
        '<button type="button" class="fq-door" data-go="idea"><span class="fq-door__n">A</span><span class="fq-door__t">Still an idea, or I’m still in corporate and planning my way out</span>' + ARROW + '</button>' +
        '<button type="button" class="fq-door" data-go="0"><span class="fq-door__n">B</span><span class="fq-door__t">Up and running, with clients or sales coming in</span>' + ARROW + '</button></div>';
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="intro">Back</button><span></span>';
    } else if (typeof s === 'number') {
      var c = CHECKS[s];
      progress(s);
      m = '<p class="fq-label">Check ' + (s + 1) + ' of 6</p><h2 id="fit-title" class="fq-title" tabindex="-1">' + esc(c.name) + '</h2>' +
        '<p class="fq-sub">Tick everything that’s true. If none of them are, tap next.</p>' +
        '<fieldset class="fq-list"><legend class="sr-only">' + esc(c.name) + ': tick everything that’s true</legend>' +
        c.items.map(function (t, j) {
          return '<label class="fq-row"><input type="checkbox" data-c="' + s + '" data-i="' + j + '"' + (state.ticks[s][j] ? ' checked' : '') + '>' +
            '<span class="fq-box" aria-hidden="true">' + TICK + '</span><span class="fq-text">' + esc(t) + '</span></label>';
        }).join('') + '</fieldset>';
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="' + (s === 0 ? 'where' : s - 1) + '">Back</button>' +
        (s < 5 ? '<button type="button" class="fq-btn" data-go="' + (s + 1) + '">Next ' + ARROW + '</button>'
               : '<button type="button" class="fq-btn" data-go="result">See my result ' + ARROW + '</button>');
    } else if (s === 'idea') {
      progress(-1);
      var b = BOOK.iti;
      m = '<p class="fq-label">Your result</p><h2 id="fit-title" class="fq-title" tabindex="-1">Start with one page</h2>' +
        '<div class="fq-lines"><p>The services on this page are built for businesses that already have clients. You’re a step before that, and it’s a step worth taking slowly. Get everything you want to build onto one page first, the someday parts included, and build it in order from there.</p></div>' +
        // [THIN - "Your Whole Business on One Page" (free) is not on the site yet, so its "Get the free page" line waits for it.]
        '<div class="fq-fit fq-fit--one">' + cover(b, 'The first workbook. It fixes the one sentence for what you sell, and everything downstream of it.') + '</div>' +
        '<p class="fq-also">Come back and take the check once your first clients are in.</p>';
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="restart">Take the check again</button><span></span>';
    } else if (s === 'result') {
      var sc = score();
      progress(-1);
      if (sc.idx < 0) {
        m = '<p class="fq-label">Your result</p><h2 id="fit-title" class="fq-title" tabindex="-1">Nothing’s loud right now</h2>' +
          '<div class="fq-lines"><p>No check got more than one tick, so nothing is costing you much right now. Note it and move on. If you want it to stay that way as the business grows, Built to Run is the workbook for the systems side, and the Systems Hub is the done-with-you version.</p></div>' +
          fit(['hub', ''], ['btr', '']);
      } else {
        var res = RESULTS[sc.idx], n = Math.min(4, sc.counts[sc.idx]), rd = READING[Math.max(2, n)];
        var meter = '<span class="fq-meter" aria-hidden="true">' + [0, 1, 2, 3].map(function (k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join('') + '</span>';
        var second = -1;
        sc.counts.forEach(function (v, i) { if (i !== sc.idx && v >= 2 && (second < 0 || v > sc.counts[second])) second = i; });
        m = '<p class="fq-label">Your result · Check ' + (sc.idx + 1) + ' of 6, ' + esc(CHECKS[sc.idx].name) + '</p>' +
          '<h2 id="fit-title" class="fq-title" tabindex="-1">' + esc(res.name) + '</h2>' +
          '<div class="fq-lines">' + res.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' +
          '<p class="fq-reading">' + meter + '<span><b>' + rd[0] + ':</b> ' + rd[1] + '</span></p>' +
          fit(res.dwy, res.diy) +
          '<h3 class="fq-h3">Where to start</h3><ol class="fq-steps' + (res.steps.length === 1 ? ' is-single' : '') + '">' +
          res.steps.map(function (t, i) { return '<li><span class="fq-steps__n" aria-hidden="true">' + two(i + 1) + '</span><span>' + esc(t) + '</span></li>'; }).join('') + '</ol>' +
          (second >= 0 ? '<p class="fq-also">Also showing up: <b>' + esc(RESULTS[second].name) + '</b>. Fixing the loudest one usually makes the next one easier to see.</p>' : '');
      }
      f = '<button type="button" class="fq-btn fq-btn--ghost" data-go="restart">Take the check again</button><span></span>';
    }
    dialog.setAttribute('data-screen', mode || (typeof s === 'number' ? 'check' : s));
    body.innerHTML = m;
    foot.innerHTML = f;
    glue(body); glue(foot);
    body.classList.remove('is-swapping'); void body.offsetWidth; body.classList.add('is-swapping');
    body.scrollTop = 0;
    edge();
    if (focus !== false) { var h = body.querySelector('#fit-title'); if (h) h.focus(); }
  }

  function edge() { body.classList.toggle('is-end', body.scrollTop + body.clientHeight >= body.scrollHeight - 2); }

  function go(to) {
    if (to === 'restart') { state.ticks = [[], [], [], [], [], []]; to = 'where'; }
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
    render(false);
    if (window.titDialog) window.titDialog.open(overlay, { initial: '#fit-title', onClose: close });
    else { var h = body.querySelector('#fit-title'); if (h) h.focus(); }
  }
  function close() {
    overlay.classList.remove('is-open');
    overlay.classList.add('is-closing');
    if (window.titDialog) window.titDialog.close(overlay);
    closing = setTimeout(function () { overlay.hidden = true; overlay.classList.remove('is-closing'); }, 160);
    if (location.hash === '#find-your-fit') history.replaceState(null, '', location.pathname + location.search);
  }

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'fq-overlay';
    overlay.id = 'fit-quiz';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="fq-dialog" role="dialog" aria-modal="true" aria-labelledby="fit-title">' +
        '<div class="fq-head">' +
          '<div><p class="fq-head__brand">The Intentional Tea</p><p class="fq-head__name">Find Your Fit</p></div>' +
          '<button type="button" class="fq-close" aria-label="Close the Find Your Fit quiz">Close <span aria-hidden="true">×</span></button>' +
          '<div class="fq-bar" aria-hidden="true" hidden></div>' +
        '</div>' +
        '<div class="fq-body"></div>' +
        '<div class="fq-foot"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    dialog = overlay.querySelector('.fq-dialog');
    bar = overlay.querySelector('.fq-bar');
    body = overlay.querySelector('.fq-body');
    foot = overlay.querySelector('.fq-foot');
    body.addEventListener('scroll', edge, { passive: true });
    window.addEventListener('resize', function () { if (!overlay.hidden) edge(); });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) { close(); return; }
      if (e.target.closest('.fq-close')) { close(); return; }
      var g = e.target.closest('[data-go]');
      if (g) { go(g.getAttribute('data-go')); return; }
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
