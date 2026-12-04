/* sheet.js (3 Dec 2026): the quote, onboarding and Astrology Report intake forms as the Find Your Fit sheet.
   Her 2 Dec ~11:10pm call: "The request a quote intake thing, it should be similar to the quiz. Like, it should just be
   a quick little pop-up fill out their thing, and then they get the little whatever."
   So every form is the quiz's own sheet (fit-quiz.css classes: black panel with the big blush numeral and the step
   index, cream panel with the answer, Back / Next at the foot), one short question a screen, and only the questions
   the work needs. On the services page it opens as a pop-up over the page ([data-form-open] or a link to /quote/...);
   at its own address (/quote/build/ etc.) the same sheet sits between the site header and footer.
   Sending is unchanged: the business forms post { kind, service, serviceName, name, business, email, answers[{q,a}],
   website, page, _t } to /.netlify/functions/intake (as intake/intake.js did) and the astrology intake posts its named
   fields to /.netlify/functions/astro-intake (as astro-intake.js did).
   3 Dec 2026 (her calls on the quote forms): the business forms open on a welcome screen that is a cover, not a list
   (no "What I'll ask"); the questions use the quiz's own lines untouched; a sent quote or intake ends on a finish screen
   inside the sheet (built like the quiz's result), in the pop-up and at the form's own address. The astrology intake is
   unchanged for now: its intro list, and its landing on thank-you-astrology.html.
   Checking without sending: ?preview=done on a form's address shows the finish; services.html?form=quote/clarity opens
   that pop-up (add &preview=done for its finish); ?step=N opens a given screen at a form's address. */
(function () {
  'use strict';

  var ARROW = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M3 10h13M11 5l5 5-5 5"/></svg>';
  var BACK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M17 10H4M9 5l-5 5 5 5"/></svg>';
  var TICK = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M2.5 7.5l3 3 6-7"/></svg>';
  var CROSS = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13"/></svg>';
  var WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  // ---------- The questions ----------
  // Step: { name (index), title (the question, set large on the black panel), kicker (one line above the answer), fields }
  // Field types: text, email, long, date, time, door (one tap answers and moves on), rows (mark every line that fits),
  // radio (one line of a few), tick (a box to confirm). q = the question text sent with the answer (business forms).
  var WHERE = { t: 'door', name: 'where', q: 'Where is the business right now?', opts: [
    ['An idea: not launched', 'Still an idea, not launched yet'],
    ['Launched: first clients came from people I know', 'Launched, and my first clients came from people I know'],
    ['Running and busy but it all runs through me', 'Running and busy, but it all runs through me'],
    ['Established and rebuilding', 'Established and rebuilding']] };
  var WHEN = { t: 'door', name: 'when', q: 'When do you want to start?', opts: ['As soon as I can', 'In the next month or two', 'Later this year', 'Just pricing it out for now'] };
  var HUB = { t: 'rows', name: 'hub', q: 'Which of these do you need in one place?', opts: [
    'Clients and leads', 'Projects and tasks', 'Content and social calendar', ['Money: income / expenses / invoices', 'Money: income, expenses and invoices'],
    'Team or contractors', 'Products and inventory', ['Something else: tell me below', 'Something else']] };
  var PRIVACY = 'Your answers come only to me. They’re stored in my private Notion workspace and email, used only for your quote or project, and kept up to two years after the work ends. <a href="/privacy.html">Privacy policy</a>';

  var S_WHERE = { name: 'Where it stands', title: 'Where’s the business right now?', kicker: 'Pick the closest one.', fields: [WHERE] };
  var S_WHEN = { name: 'Timing', title: 'When do you want to start?', kicker: 'Pick the closest one.', fields: [WHEN] };
  var S_HUB = { name: 'The hub', title: 'Which of these do you need in one place?', kicker: 'Mark everything that fits.', fields: [HUB] };
  var S_ELSE = { name: 'Anything else', title: 'Anything else I should know?', kicker: 'Both optional. Skip ahead if that’s everything.', fields: [
    { t: 'long', name: 'else', q: 'Anything else I should know?', label: 'Anything else', rows: 4 },
    { t: 'text', name: 'heard', q: 'How did you hear about this?', label: 'How did you hear about me?' }] };
  var CONTACT = function (title, fine) {
    return { name: 'Your details', title: title, kicker: 'Your name, your business and the email you check.', fine: fine, fields: [
      { t: 'text', name: 'name', label: 'Your name', req: true, auto: 'name', msg: 'Enter your name.' },
      { t: 'text', name: 'business', label: 'Business name', req: true, auto: 'organization', msg: 'Enter your business name.' },
      { t: 'email', name: 'email', label: 'Email', req: true, auto: 'email', msg: 'Enter an email address I can reply to, like name@example.com.' }] };
  };
  var about = function (title, q, help) {
    return { name: 'The business', title: title, kicker: help, fields: [{ t: 'long', name: 'about', q: q, label: title, sr: true, req: true, msg: 'Tell me a little about the business so I can quote it.' }] };
  };
  var Q_FINE = [PRIVACY, 'Sending this commits you to nothing, and any price comes to you in writing.'];

  // Onboarding (after the quote is accepted): the questions the first call starts from.
  var O_ABOUT = { name: 'The business', title: 'Tell me about the business in your own words.', kicker: 'What you do, who it’s for, how long you’ve been at it, and where you’re based.',
    fields: [{ t: 'long', name: 'about', q: 'Your business in your own words', label: 'Your business in your own words', sr: true }] };
  var O_ONLINE = { name: 'Online', title: 'Where does the business live online?', kicker: 'Website, socials, booking page, Google listing, marketplace shops. Paste the links.',
    fields: [{ t: 'long', name: 'online', q: 'Where the business lives online', label: 'Where the business lives online', sr: true, rows: 3 }] };
  var O_WORKING = { name: 'Working and stalled', title: 'What’s working, and what’s stalled?', kicker: 'Both halves matter.',
    fields: [{ t: 'long', name: 'working', q: 'What is working and what is stalled', label: 'What’s working, and what’s stalled', sr: true }] };
  var O_CALL = { name: 'The call', title: 'What’s the one thing you want our call to settle?', kicker: 'One thing. We start there.',
    fields: [{ t: 'long', name: 'call', q: 'The one thing you want this call to settle', label: 'The one thing you want our call to settle', sr: true, rows: 4 }] };
  var O_FILES = { t: 'text', name: 'files', q: 'Share your files', label: 'A link to your files', help: 'A folder with anything useful: pricing, forms, photos, logos. Google Drive, Dropbox, iCloud, whatever you use.' };
  var O_ELSE = { t: 'long', name: 'else', q: 'Anything I should know', label: 'Anything else', rows: 4 };
  var O_FINE = [PRIVACY];

  // Welcome photos (3 Dec 2026): one desk still a service, from her own photo set, so the welcome screen is a cover page
  // and never the quiz's first screen again. imgLabel is the photo's text for screen readers.
  var PHOTO = {
    audit: ['/images/pages/form-audit.webp', 'A stack of books, a pen cup and a stone lamp on a desk in soft light'],
    build: ['/images/pages/form-build.webp', 'A laptop, a notebook with a pen and a vase of leaves on a desk'],
    operations: ['/images/pages/form-hub.webp', 'Books, a business card holder and an open laptop on a tidy desk']
  };
  // The finish (3 Dec 2026, her call "what does the page refresh to? Do they just close this and it's over?"): a sent
  // quote or intake ends inside the sheet on a confirmation screen built like the quiz's result screen, in the pop-up
  // and at the form's own address alike. Words from thank-you-quote.html and thank-you-intake.html where they exist.
  var FINISH = {
    quote: { label: 'Request received', title: 'Your quote is in the works.', steps: [
      function (m) { return m ? 'A confirmation email is on its way to <b>' + esc(m) + '</b>.' : 'A confirmation email is on its way to you.'; },
      function () { return 'I’ll review your answers and email your quote.'; },
      function () { return 'If you have anything to add in the meantime, reply to the confirmation email.'; }] },
    onboarding: { label: 'Intake received', title: 'Your intake is in.', steps: [
      function (m) { return m ? 'Check your inbox at <b>' + esc(m) + '</b>. The next email has the link to book your call.' : 'Check your inbox. The next email has the link to book your call.'; },
      function () { return 'If you have anything to add before the call, reply to that email.'; }] }
  };

  var FORMS = {
    'quote/build': { kind: 'quote', service: 'build', serviceName: 'Full Business Build', label: 'Request a quote', title: 'Full Business Build',
      send: 'Send my request', steps: [S_WHERE,
        about('Tell me about the business and what you want built.', 'Tell me about the business and what you want built.', 'What you sell, who it’s for, and what you want set up. A few lines is plenty.'),
        S_WHEN, S_ELSE, CONTACT('Where do I send your quote?', Q_FINE)] },
    'quote/clarity': { kind: 'quote', service: 'audit', serviceName: 'Business Audit', label: 'Request a quote', title: 'Business Audit',
      send: 'Send my request', steps: [S_WHERE,
        about('Tell me about the business and what made you reach out now.', 'Tell me about the business and what made you reach out now.', 'What you do, who it’s for, and what isn’t working. A few lines is plenty.'),
        S_WHEN, S_ELSE, CONTACT('Where do I send your quote?', Q_FINE)] },
    'quote/operations': { kind: 'quote', service: 'operations', serviceName: 'Custom Operations & Systems Hub', label: 'Request a quote', title: 'Custom Operations & Systems Hub',
      send: 'Send my request', steps: [S_WHERE,
        about('Tell me about the business and how it runs right now.', 'Tell me about the business and how it runs right now.', 'What you sell, who it’s for, and where things live today. A few lines is plenty.'),
        S_HUB, S_WHEN, S_ELSE, CONTACT('Where do I send your quote?', Q_FINE)] },
    'onboarding/build': { kind: 'onboarding', service: 'build', serviceName: 'Full Business Build', label: 'Your intake', title: 'Full Business Build',
      send: 'Send my intake', steps: [O_ABOUT, O_ONLINE, O_WORKING,
        { name: 'Tools', title: 'Which tools do you touch in a normal week?', kicker: 'Payments, scheduling, notes, spreadsheets, design, messaging. Even the ones you dislike.',
          fields: [{ t: 'text', name: 'tools', q: 'Every tool you touch in a normal week', label: 'Every tool you touch in a normal week', sr: true }] },
        { name: 'Website', title: 'Is a website part of this?', kicker: 'Pick one.', fields: [{ t: 'door', name: 'site', q: 'Is a website part of this', opts: [
          ['Yes we agreed on the add-on', 'Yes, we agreed on the add-on'], ['Not now', 'Not now'], ['Not sure yet: let us talk about it', 'Not sure yet, let’s talk about it']] }] },
        O_CALL,
        { name: 'Files and the rest', title: 'Anything else I should know?', kicker: 'Both optional.', fields: [O_FILES, O_ELSE] },
        CONTACT('Who’s this from?', O_FINE)] },
    'onboarding/clarity': { kind: 'onboarding', service: 'audit', serviceName: 'Business Audit', label: 'Your intake', title: 'Business Audit',
      send: 'Send my intake', steps: [O_ABOUT, O_ONLINE, O_WORKING,
        { name: 'Offers and prices', title: 'What do you offer, and what does each thing cost?', kicker: 'List everything, including the informal stuff you do for people without a name or a price.',
          fields: [{ t: 'long', name: 'offers', q: 'What do you offer, and what does each thing cost right now?', label: 'What you offer and what each thing costs', sr: true }] },
        O_CALL,
        { name: 'Files and the rest', title: 'Anything else I should know?', kicker: 'Both optional.', fields: [O_FILES, O_ELSE] },
        CONTACT('Who’s this from?', O_FINE)] },
    'onboarding/operations': { kind: 'onboarding', service: 'operations', serviceName: 'Custom Operations & Systems Hub', label: 'Your intake', title: 'Custom Operations & Systems Hub',
      send: 'Send my intake', steps: [O_ONLINE,
        { name: 'Notion', title: 'Have you used Notion before?', kicker: 'Pick one.', fields: [{ t: 'door', name: 'notion', q: 'Have you used Notion before?', opts: ['Never', 'A little', 'Daily'] }] },
        S_HUB,
        { name: 'What hurts', title: 'Walk me through the part that hurts most.', kicker: 'Step by step, the way it happens now.',
          fields: [{ t: 'long', name: 'hurts', q: 'Walk me through the part that hurts most, step by step', label: 'The part that hurts most, step by step', sr: true }] },
        { name: 'Tools and lists', title: 'What should the hub hold or connect to?', kicker: 'The tools you use every week, and the lists that live in them now.',
          fields: [{ t: 'long', name: 'tools', q: 'Tools and lists the hub should hold or connect to', label: 'What the hub should hold or connect to', sr: true }] },
        { name: 'Done', title: 'What does done look like for you?', kicker: 'The week after the hub is finished. What’s different?',
          fields: [{ t: 'long', name: 'done', q: 'What does done look like for you?', label: 'What done looks like for you', sr: true, rows: 4 }] },
        { name: 'Files and the rest', title: 'Anything else I should know?', kicker: 'All optional.', fields: [O_FILES,
          { t: 'text', name: 'access', q: 'Who else needs access, and what should they see?', label: 'Who else needs access, and what should they see?' }, O_ELSE] },
        CONTACT('Who’s this from?', O_FINE)] },
    'intake/astrology': { astro: true, label: 'Astrology Report intake', title: 'The Intentional Astrology Report',
      sub: 'Your birth details and a few honest questions, so the report is written for you. Your report arrives as a PDF within 5 to 7 business days.',
      send: 'Send my intake', steps: [
        { name: 'Birth date and time', title: 'When were you born?', kicker: 'As exact as you can. Your birth certificate has the time, if you have it.', fields: [
          { t: 'date', name: 'dob', label: 'Birth date', req: true, msg: 'Add your birth date.' },
          { t: 'time', name: 'tob', label: 'Birth time, if you know it' },
          { t: 'radio', name: 'timeConfidence', label: 'How sure are you of that time?', req: true, msg: 'Choose how sure you are of your birth time.',
            opts: ['Exact', 'Approximate', ['I don\'t know it', 'I don’t know it']] }] },
        { name: 'Birth place', title: 'Where were you born?', kicker: 'City and state, or city and country.', fields: [
          { t: 'text', name: 'pob', label: 'Birth place', sr: true, req: true, auto: 'off', msg: 'Add the city you were born in.' }] },
        { name: 'Focus', title: 'What should the report focus on?', kicker: 'Pick one, or up to two.', fields: [
          { t: 'rows', name: 'focus', label: 'Focus areas', req: true, max: 2, msg: 'Choose at least one area for the report to focus on.', maxMsg: 'Choose up to two, so the report can go deep.', opts: [
            'Career & Purpose', 'Relationships & Love', 'Money & Abundance', 'Home & Family', 'Health & Body', 'Creativity & Expression', 'Spiritual Growth',
            ['I\'m not sure — give me the general picture', 'I’m not sure, give me the general picture']] }] },
        { name: 'Your season', title: 'What season of life are you in right now?', kicker: 'A sentence or two is plenty.', fields: [
          { t: 'long', name: 'season', label: 'The season of life you’re in', sr: true, req: true, rows: 4, msg: 'Tell me a little about the season you’re in.' }] },
        { name: 'Your question', title: 'What’s the one question you keep circling back to?', kicker: 'The one you want this report to help you answer.', fields: [
          { t: 'long', name: 'question', label: 'The question you keep circling back to', sr: true, req: true, rows: 4, msg: 'Add the question you keep circling back to.' }] },
        { name: 'A pattern', title: 'What pattern are you tired of repeating?', kicker: 'Say it plainly. Nobody reads this but me.', fields: [
          { t: 'long', name: 'pattern', label: 'A pattern you’re tired of repeating', sr: true, req: true, rows: 4, msg: 'Add a pattern you’re tired of repeating.' }] },
        { name: 'A decision', title: 'Is there a decision you’ve been sitting on?', kicker: 'What is it? If there isn’t one right now, say so.', fields: [
          { t: 'long', name: 'decision', label: 'A decision you’ve been sitting on', sr: true, req: true, rows: 4, msg: 'Add the decision you’ve been sitting on, or “none right now”.' }] },
        { name: 'How direct', title: 'How direct do you want the report to be?', kicker: 'Pick one.', fields: [
          { t: 'door', name: 'tone', req: true, msg: 'Choose how direct you want the report to be.', opts: [
            ['Gentle & encouraging', 'Gentle and encouraging'], 'Balanced', ['Tell me the truth — no cushioning', 'Tell me the truth, no cushioning']] }] },
        { name: 'Anything else', title: 'Anything else before I start?', kicker: 'Both optional.', fields: [
          { t: 'long', name: 'hd', label: 'Your Human Design, if you know it', rows: 3, help: 'Type, Strategy, Authority and Profile. If you don’t know it, leave this blank and I’ll pull it.' },
          { t: 'long', name: 'extra', label: 'Anything else you want me to know', rows: 3 }] },
        { name: 'Your details', title: 'Where should your report go?', kicker: 'Your full name and the email your report goes to.',
          fine: ['Your birth details and answers are used only to write your report. They’re stored in my private Notion workspace and email, handled by the services listed in the <a href="/privacy.html">privacy policy</a>, kept for 12 months after delivery and then deleted, and never sold or used for marketing. Ask for a copy or for deletion any time at hello@theintentionaltea.com.',
            'You’ll get a confirmation email right away. Your report arrives within 5 to 7 business days.'],
          fields: [
            { t: 'text', name: 'name', label: 'Full name', req: true, auto: 'name', msg: 'Add your full name.' },
            { t: 'email', name: 'email', label: 'Email', req: true, auto: 'email', msg: 'Add the email your report should go to.' },
            { t: 'tick', name: 'accurate', label: 'My birth details are accurate to the best of my knowledge.', req: true, msg: 'Tick both boxes so I can start.' },
            { t: 'tick', name: 'disclaimer', label: 'I understand this report is for self-reflection and personal growth, not medical, legal or financial advice.', req: true, msg: 'Tick both boxes so I can start.' }] }] }
  };
  var DONE = { quote: '/thank-you-quote.html', onboarding: '/thank-you-intake.html', astro: '/thank-you-astrology.html' };
  var KEY_RE = /^\/(quote\/(?:build|clarity|operations)|onboarding\/(?:build|clarity|operations)|intake\/astrology)\/?(?:index\.html)?$/;

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function opt(o) { return Array.isArray(o) ? { v: o[0], t: o[1] } : { v: o, t: o }; }
  function donePage(cfg) { return cfg.astro ? DONE.astro : DONE[cfg.kind]; }
  /* Bind small words to the next word so no line ends on "the", "to", "your" (her type rule; the quiz does the same). */
  var GLUE = /\b(the|a|an|to|of|for|in|on|at|my|your|I|and|or|with|if)\s+(?=\S)/gi;
  function glue(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (!n.parentNode.closest('input, textarea, label.ff-l, .ff-fine')) list.push(n); }
    list.forEach(function (t) { var v = t.nodeValue, o; do { o = v; v = v.replace(GLUE, '$1 '); } while (v !== o); if (v !== t.nodeValue) t.nodeValue = v; });
  }

  // ---------- one sheet ----------
  function Sheet(key, host, inline) {
    var cfg = FORMS[key], self = this, uid = 'ff-' + key.replace(/\W/g, '-');
    this.key = key; this.cfg = cfg; this.inline = inline;
    // 3 Dec 2026, her call ("why did you add this extra little page to the beginning"): business forms open straight on question 1; only astrology keeps its intro.
    var steps = cfg.steps, n = steps.length, first = cfg.astro ? -1 : 0, cur = first; // -1 = the intro screen

    // fields html
    function fieldHtml(f, si, fi) {
      var id = uid + '-' + f.name, err = '<p class="ff-ferr" id="' + id + '-err" hidden></p>';
      var help = f.help ? '<p class="ff-help" id="' + id + '-h">' + esc(f.help) + '</p>' : '';
      var desc = (f.help ? id + '-h ' : '') + id + '-err';
      var lab = '<label class="ff-l' + (f.sr ? ' sr-only' : '') + '" for="' + id + '">' + esc(f.label || f.q) + (f.req && !f.sr ? '<span class="sr-only"> (required)</span>' : '') + '</label>';
      var req = f.req ? ' aria-required="true"' : '';
      if (f.t === 'long') return '<div class="ff-f">' + lab + help + '<textarea class="ff-in ff-in--long" id="' + id + '" name="' + f.name + '" rows="' + (f.rows || 6) + '"' + req + ' aria-describedby="' + desc + '"></textarea>' + err + '</div>';
      if (f.t === 'text' || f.t === 'email' || f.t === 'date' || f.t === 'time')
        return '<div class="ff-f">' + lab + help + '<input class="ff-in" type="' + f.t + '" id="' + id + '" name="' + f.name + '"' + req +
          (f.auto ? ' autocomplete="' + f.auto + '"' : '') + (f.t === 'email' ? ' inputmode="email" spellcheck="false"' : '') +
          (f.t === 'date' ? ' max="' + new Date().toISOString().slice(0, 10) + '" min="1900-01-01"' : '') + ' aria-describedby="' + desc + '">' + err + '</div>';
      if (f.t === 'door') {
        return '<div class="ff-f ff-doors fq-doors" role="group" aria-labelledby="' + uid + '-t">' +
          '<input type="hidden" name="' + f.name + '" id="' + id + '">' +
          f.opts.map(function (o, k) { o = opt(o);
            // The quiz's doors carry no number; the business forms match it (keys 1-9 still pick). Astrology keeps its numbers.
            return '<button type="button" class="fq-door" data-door="' + f.name + '" data-v="' + esc(o.v) + '" aria-pressed="false">' + (cfg.astro ? '<span class="ff-door__k" aria-hidden="true">' + (k + 1) + '</span>' : '') + '<span class="fq-door__t">' + esc(o.t) + '</span><span class="ff-door__m">' + ARROW + '<span class="ff-door__dot">' + TICK + '</span></span></button>';
          }).join('') + err + '</div>';
      }
      if (f.t === 'rows' || f.t === 'radio') {
        var type = f.t === 'rows' ? 'checkbox' : 'radio';
        return '<fieldset class="ff-f fq-list ff-rows' + (f.t === 'radio' ? ' ff-rows--sm' : '') + '" aria-describedby="' + id + '-err"><legend class="' + (f.t === 'radio' ? 'ff-l' : 'sr-only') + '">' + esc(f.label || f.q) + '</legend>' +
          f.opts.map(function (o, k) { o = opt(o);
            return '<label class="fq-row"><input type="' + type + '" name="' + f.name + '" value="' + esc(o.v) + '"' + (k === 0 ? ' id="' + id + '"' : '') + '>' +
              '<span class="fq-row__k" aria-hidden="true">' + (k + 1) + '</span><span class="fq-row__t">' + esc(o.t) + '</span>' +
              '<span class="fq-row__m" aria-hidden="true"><span class="fq-row__dot">' + TICK + '</span></span></label>';
          }).join('') + err + '</fieldset>';
      }
      if (f.t === 'tick') {
        return '<div class="ff-f ff-tick"><label class="fq-row"><input type="checkbox" name="' + f.name + '" id="' + id + '" aria-describedby="' + id + '-err"' + req + '>' +
          '<span class="fq-row__t">' + esc(f.label) + '</span><span class="fq-row__m" aria-hidden="true"><span class="fq-row__dot">' + TICK + '</span></span></label>' + err + '</div>';
      }
      return '';
    }
    function stepHtml(s, si) {
      var last = si === n - 1;
      return '<section class="ff-step" data-i="' + si + '" hidden>' +
        (s.kicker ? '<p class="fq-kicker">' + esc(s.kicker) + '</p>' : '') +
        '<div class="ff-fields' + (last ? ' ff-fields--contact' : '') + '">' + s.fields.map(function (f, fi) { return fieldHtml(f, si, fi); }).join('') + '</div>' +
        (s.fields.length === 1 && ((s.fields[0].t === 'door' && cfg.astro) || s.fields[0].t === 'rows') ? '<p class="fq-keys" aria-hidden="true">Keys 1 to ' + s.fields[0].opts.length + (s.fields[0].t === 'door' ? ' pick a line.' : ' mark a line. Enter goes on.') + '</p>' : '') +
        (s.fine ? s.fine.map(function (t) { return '<p class="ff-fine">' + t + '</p>'; }).join('') : '') +
        '</section>';
    }

    var formId = uid + '-form';
    var dialogAttrs = inline ? 'role="region" aria-labelledby="' + uid + '-t"' : 'role="dialog" aria-modal="true" aria-labelledby="' + uid + '-t"';
    host.innerHTML =
      '<div class="fq-dialog ff-dialog ' + (cfg.astro ? 'ff-astro' : 'ff-biz') + (n >= 7 ? ' ff-many' : '') + '" ' + dialogAttrs + ' data-screen="' + (cfg.astro ? 'intro' : 'welcome') + '">' +
        '<div class="fq-scroll">' +
          '<div class="fq-side"></div>' +
          '<div class="fq-panel"><div class="fq-main">' +
            '<div class="ff-intro"></div>' +
            '<form class="ff-form" id="' + formId + '" novalidate data-guard' +
              (cfg.astro ? '' : ' data-kind="' + cfg.kind + '" data-service="' + cfg.service + '" data-service-name="' + esc(cfg.serviceName) + '"') + '>' +
              steps.map(stepHtml).join('') +
              '<div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
            '</form>' +
            '<p class="ff-err" role="alert"></p>' +
          '</div></div>' +
        '</div>' +
        '<div class="fq-foot"></div>' +
        (inline ? '' : '<button type="button" class="fq-close" aria-label="Close the form"><span>Close</span>' + CROSS + '</button>') +
      '</div>';
    var dialog = host.querySelector('.ff-dialog'), side = host.querySelector('.fq-side'), main = host.querySelector('.fq-main'),
      intro = host.querySelector('.ff-intro'), form = host.querySelector('form'), foot = host.querySelector('.fq-foot'),
      gerr = host.querySelector('.ff-err'), panel = host.querySelector('.fq-panel'), sections = [].slice.call(form.querySelectorAll('.ff-step'));
    this.dialog = dialog;

    function index(now) {
      return '<ol class="fq-index" aria-hidden="true">' + steps.map(function (s, i) {
        return '<li class="' + (i < now ? 'is-done' : i === now ? 'is-now' : '') + '"><span class="fq-index__n">' + two(i + 1) + '</span><span class="fq-index__t">' + esc(s.name) + '</span>' +
          (i < now ? '<span class="fq-index__c">' + TICK + '</span>' : '') + '</li>';
      }).join('') + '</ol>';
    }
    function segs(now) {
      return '<div class="fq-segs" aria-hidden="true" style="grid-template-columns:repeat(' + n + ',1fr)">' + steps.map(function (_, i) {
        return '<i class="' + (i < now ? 'is-done' : i === now ? 'is-now' : '') + '"></i>';
      }).join('') + '</div>';
    }

    function render(focus) {
      var sd, f;
      gerr.textContent = '';
      dialog.classList.remove('ff-has-keys');
      if (cur >= n) {
        // The finish: the request is in. Built like the quiz's result screen (black panel = the outcome, cream panel = the steps).
        var fin = FINISH[cfg.kind], mail = val('email');
        dialog.setAttribute('data-screen', 'done');
        sd = '<p class="fq-side__label">' + esc(fin.label) + '</p>' +
          '<h2 id="' + uid + '-t" class="fq-display" tabindex="-1">' + esc(fin.title) + '</h2>' +
          '<div class="fq-side__lines"><p>' + esc(cfg.serviceName) + '</p></div>';
        intro.hidden = false;
        intro.innerHTML = '<h3 class="fq-h3">What happens next</h3><ol class="fq-steps">' + fin.steps.map(function (t, i) {
          return '<li><span class="fq-steps__n" aria-hidden="true">' + two(i + 1) + '</span><span>' + t(mail) + '</span></li>';
        }).join('') + '</ol>';
        f = '<span></span>' + (inline ? '<a class="fq-btn" href="/services.html">Back to services ' + ARROW + '</a>'
                                      : '<button type="button" class="fq-btn" data-ff="close">Back to services ' + ARROW + '</button>');
      } else if (cur < 0 && !cfg.astro) {
        // The welcome (3 Dec 2026, her call: "we don't need to say what I'll ask" … "this intro page … looks exactly like
        // question 1"). A cover page, not a question: the whole sheet black, the offer name, one line, the Start button in
        // blush, and the service's own photo. No list, no numbers, no Back / Next bar.
        dialog.setAttribute('data-screen', 'welcome');
        var ph = PHOTO[cfg.service] || PHOTO.build;
        sd = '<p class="fq-side__label">' + esc(cfg.label) + '</p>' +
          '<h2 id="' + uid + '-t" class="fq-display" tabindex="-1">' + esc(cfg.title) + '</h2>' +
          '<p class="fq-side__sub">' + esc(WORDS[n] + ' quick questions. ' + (cfg.kind === 'quote' ? 'Your quote comes to you by email, in writing.' : 'Nothing has to be polished, and the more you give me, the more we get done on the call.')) + '</p>' +
          '<button type="button" class="ff-start" data-ff="next">' + (cfg.kind === 'quote' ? 'Start my request' : 'Start my intake') + ' ' + ARROW + '</button>';
        intro.hidden = false;
        intro.innerHTML = '<div class="ff-cover" role="img" aria-label="' + esc(ph[1]) + '" style="background-image:url(\'' + ph[0] + '\')"></div>';
        f = '';
      } else if (cur < 0) {
        dialog.setAttribute('data-screen', 'intro');
        var sub = cfg.sub || (WORDS[n] + ' quick questions. ' + (cfg.kind === 'quote' ? 'Your quote comes to you by email, in writing.' : 'Nothing has to be polished, and the more you give me, the more we get done on the call.'));
        sd = '<div class="fq-side__img"' + (cfg.img ? ' style="background-image:url(\'' + cfg.img + '\')"' : '') + ' role="img" aria-label="' + esc(cfg.imgLabel || 'A vase, an open journal and a laptop on a desk in soft light') + '"></div>' +
          '<p class="fq-side__label">' + esc(cfg.label) + '</p>' +
          '<h2 id="' + uid + '-t" class="fq-display" tabindex="-1">' + esc(cfg.title) + '</h2>' +
          '<p class="fq-side__sub">' + esc(sub) + '</p>';
        intro.hidden = false;
        intro.innerHTML = '<p class="fq-kicker">What I’ll ask</p><ol class="fq-toc">' + steps.map(function (s, i) {
          return '<li><span class="fq-toc__n" aria-hidden="true">' + two(i + 1) + '</span><span class="fq-toc__t">' + esc(s.name) + '</span><span class="fq-toc__q">' + esc(s.title) + '</span></li>';
        }).join('') + '</ol>';
        f = '<span></span><button type="button" class="fq-btn" data-ff="next">' + (cfg.kind === 'quote' ? 'Start my request' : 'Start my intake') + ' ' + ARROW + '</button>';
      } else {
        var s = steps[cur], last = cur === n - 1;
        dialog.setAttribute('data-screen', last ? 'contact' : 'step');
        sd = '<p class="fq-num" aria-hidden="true">' + two(cur + 1) + '<span>/' + two(n) + '</span></p>' +
          '<h2 id="' + uid + '-t" class="fq-display fq-display--sm" tabindex="-1"><span class="sr-only">' + (cur + 1) + ' of ' + n + ': </span>' + esc(s.title) + '</h2>' +
          index(cur) + segs(cur);
        intro.hidden = true;
        var hasKeys = s.fields.length === 1 && (s.fields[0].t === 'door' || s.fields[0].t === 'rows');
        f = (cur > first ? '<button type="button" class="fq-btn fq-btn--ghost" data-ff="back">' + BACK + 'Back</button>' : '<span></span>') +
          (last ? '<button type="submit" form="' + formId + '" class="fq-btn" data-ff="send"><span data-label>' + esc(cfg.send) + '</span> ' + ARROW + '</button>'
                : '<button type="button" class="fq-btn" data-ff="next">Next ' + ARROW + '</button>');
        dialog.classList.toggle('ff-has-keys', hasKeys);
      }
      sections.forEach(function (sec, i) { sec.hidden = i !== cur; });
      form.hidden = cur >= n;
      side.innerHTML = sd;
      foot.innerHTML = f;
      glue(side); glue(main);
      [side, main].forEach(function (el) { el.classList.remove('is-swapping'); void el.offsetWidth; el.classList.add('is-swapping'); });
      panel.scrollTop = 0; side.scrollTop = 0;
      var sc = dialog.querySelector('.fq-scroll'); if (sc) sc.scrollTop = 0;
      if (inline && focus !== false && window.matchMedia('(max-width: 820px)').matches) {
        var top = host.getBoundingClientRect().top + window.scrollY - ((document.querySelector('body > header') || {}).offsetHeight || 0);
        if (window.scrollY > top) window.scrollTo(0, Math.max(0, top));
      }
      if (focus !== false) {
        var first = cur >= 0 && cur < n && sections[cur].querySelector('input:not([type=hidden]), textarea, .fq-door');
        // A step that is typed into takes focus straight in its field; door and line steps announce their question first.
        var typed = first && (first.tagName === 'TEXTAREA' || (first.tagName === 'INPUT' && /^(text|email)$/.test(first.type)));
        var tgt = typed && !window.matchMedia('(max-width: 820px)').matches ? first : dialog.querySelector('#' + uid + '-t');
        if (tgt) tgt.focus({ preventScroll: true });
      }
    }

    // ---------- reading and checking ----------
    function el(name) { return form.elements[name]; }
    function val(name) { var e = el(name); return e && e.value ? String(e.value).trim() : ''; }
    function picked(name) { return [].map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (c) { return c.value; }); }
    function errEl(f) { return host.querySelector('#' + uid + '-' + f.name + '-err'); }
    function mark(f, msg) {
      var e = errEl(f), input = host.querySelector('#' + uid + '-' + f.name);
      if (e) { e.textContent = msg || ''; e.hidden = !msg; }
      var targets = f.t === 'rows' || f.t === 'radio' ? [] : f.t === 'door' ? [] : [input];
      targets.forEach(function (t) { if (!t) return; if (msg) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); });
      var box = e && e.closest('.ff-f'); if (box) box.classList.toggle('is-bad', !!msg);
    }
    function problem(f) {
      var v;
      if (f.t === 'tick') return f.req && !el(f.name).checked ? f.msg : '';
      if (f.t === 'rows' || f.t === 'radio') {
        var p = picked(f.name);
        if (f.req && !p.length) return f.msg;
        if (f.max && p.length > f.max) return f.maxMsg;
        return '';
      }
      v = val(f.name);
      if (f.req && !v) return f.msg;
      if (f.t === 'email' && v && !EMAIL_RE.test(v)) return cfg.astro ? 'That email doesn’t look right. Check it once more.' : f.msg;
      if (f.t === 'date' && v) {
        var d = new Date(v + 'T00:00:00Z');
        if (isNaN(d) || d.getUTCFullYear() < 1900 || d.getTime() > Date.now()) return 'Check your birth date once more.';
      }
      return '';
    }
    function check(i) {
      var bad = null;
      steps[i].fields.forEach(function (f) { var m = problem(f); mark(f, m); if (m && !bad) bad = f; });
      return bad;
    }
    function focusField(f) {
      var t = f.t === 'door' ? host.querySelector('[data-door="' + f.name + '"]') : f.t === 'rows' || f.t === 'radio' ? form.querySelector('input[name="' + f.name + '"]') : host.querySelector('#' + uid + '-' + f.name);
      if (t) t.focus();
    }
    function go(i, focus) { cur = Math.max(first, Math.min(n - 1, i)); render(focus); }
    function finish(focus) { cur = n; self.done = true; render(focus); }
    function next() {
      if (cur >= 0) { var bad = check(cur); if (bad) { focusField(bad); return; } }
      go(cur + 1);
    }
    this.go = go;
    this.finish = finish;

    // ---------- sending ----------
    function collect() {
      var out = [];
      steps.forEach(function (s) {
        s.fields.forEach(function (f) {
          if (!f.q) return;
          var a = f.t === 'rows' || f.t === 'radio' ? picked(f.name).join('; ') : val(f.name);
          out.push({ q: f.q, a: a });
        });
      });
      return out;
    }
    function payload() {
      if (cfg.astro) {
        return { name: val('name'), email: val('email'), dob: val('dob'), tob: val('tob'), pob: val('pob'),
          timeConfidence: picked('timeConfidence')[0], hd: val('hd'), focus: picked('focus'),
          season: val('season'), question: val('question'), pattern: val('pattern'), decision: val('decision'),
          tone: val('tone'), extra: val('extra'), accurate: true, disclaimer: true,
          website: val('website'), page: location.pathname };
      }
      return { kind: cfg.kind, service: cfg.service, serviceName: cfg.serviceName,
        name: val('name'), business: val('business'), email: val('email'),
        answers: collect(), website: val('website'), page: location.pathname };
    }
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      if (cur < n - 1) { next(); return; } // Enter on an earlier screen goes on, as Next does
      for (var i = 0; i < n; i++) { var bad = check(i); if (bad) { if (i !== cur) { go(i, false); check(i); } focusField(bad); return; } }
      var body = payload(), btn = foot.querySelector('[data-ff="send"]'), label = btn && btn.querySelector('[data-label]'), old = label ? label.textContent : '';
      sending = true; if (btn) btn.disabled = true; if (label) label.textContent = 'Sending';
      gerr.textContent = '';
      (window.titGuard ? window.titGuard.token() : Promise.reject(new Error('no guard')))
        .then(function (t) {
          body._t = t;
          return fetch(cfg.astro ? '/.netlify/functions/astro-intake' : '/.netlify/functions/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (!res.ok || !res.body || !res.body.success) {
            var x = new Error((res.body && res.body.error) || 'send failed');
            x.fix = !!(res.body && res.body.fix); // a message the sender can act on (too many links, a missing field)
            throw x;
          }
          sending = false;
          // Astrology still lands on its thank-you page (untouched in the 3 Dec forms job). A quote or intake ends on the
          // confirmation screen inside the sheet, so the visitor is never left at a closed box.
          // 3 Dec 2026, her call: the in-sheet finish "looks like shit"; every form lands on its own thank-you page (the ones she approved).
          setTimeout(function () { location.href = donePage(cfg); }, 300); // the pause lets the lead event go first
        })
        .catch(function (x) {
          sending = false; if (btn) btn.disabled = false; if (label) label.textContent = old;
          gerr.textContent = x && x.fix ? x.message : 'That didn’t go through. Try once more, or email your answers to hello@theintentionaltea.com and I’ll take it from there.';
        });
    });

    // ---------- controls ----------
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ff]');
      if (b) {
        var a = b.getAttribute('data-ff');
        if (a === 'next') { e.preventDefault(); next(); }
        else if (a === 'back') { e.preventDefault(); go(cur - 1); }
        else if (a === 'close') { e.preventDefault(); closeSheet(); }
        return;
      }
      var d = e.target.closest('[data-door]');
      if (d) {
        var name = d.getAttribute('data-door');
        el(name).value = d.getAttribute('data-v');
        [].forEach.call(host.querySelectorAll('[data-door="' + name + '"]'), function (x) { x.setAttribute('aria-pressed', x === d ? 'true' : 'false'); });
        var f = steps[cur].fields.filter(function (x) { return x.name === name; })[0]; if (f) mark(f, '');
        setTimeout(function () { if (cur < n - 1) next(); }, 180); // one tap answers and moves on, like the quiz
      }
    });
    host.addEventListener('change', function (e) {
      var t = e.target; if (!t.name || cur < 0 || cur >= n) return;
      var f = steps[cur].fields.filter(function (x) { return x.name === t.name; })[0];
      if (f && (f.t === 'rows' || f.t === 'radio' || f.t === 'tick') && host.querySelector('#' + uid + '-' + f.name + '-err:not([hidden])')) mark(f, problem(f));
    });
    host.addEventListener('input', function (e) {
      var t = e.target; if (!t.name || cur < 0 || cur >= n || t.getAttribute('aria-invalid') !== 'true') return;
      var f = steps[cur].fields.filter(function (x) { return x.name === t.name; })[0]; if (f && !problem(f)) mark(f, '');
    });
    host.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target, typing = t.matches && t.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea');
      if (e.key === 'Enter' && t.matches && t.matches('input:not([type=checkbox]):not([type=radio])') && cur < n - 1) { e.preventDefault(); next(); return; }
      if (cur < 0 && e.key === 'Enter' && !t.closest('button, a')) { e.preventDefault(); next(); return; }
      if (typing || cur < 0 || cur >= n || !/^[1-9]$/.test(e.key)) return;
      var only = steps[cur].fields.length === 1 ? steps[cur].fields[0] : null;
      if (!only) return;
      var k = +e.key - 1;
      if (only.t === 'door') { var ds = host.querySelectorAll('[data-door="' + only.name + '"]'); if (ds[k]) { e.preventDefault(); ds[k].focus(); ds[k].click(); } }
      else if (only.t === 'rows') { var bx = form.querySelectorAll('input[name="' + only.name + '"]'); if (bx[k]) { e.preventDefault(); bx[k].checked = !bx[k].checked; bx[k].dispatchEvent(new Event('change', { bubbles: true })); bx[k].focus(); } }
    });

    var m = /[?&]step=(\d+)/.exec(location.search);
    this.reset = function () { go(first, false); };
    go(m && inline ? +m[1] - 1 : -1, false);
    // The spam guard watches forms present at page load; this one is built later, so it asks for its token here.
    form.addEventListener('focusin', function () { if (window.titGuard) window.titGuard.prime(); });
    form.addEventListener('pointerdown', function () { if (window.titGuard) window.titGuard.prime(); });
  }

  // ---------- page mode: the sheet at its own address ----------
  function fit(host) {
    // The sheet fills the window between the site header and footer (desktop); on a phone it runs down the page.
    var dlg = host.querySelector('.fq-dialog'); if (!dlg) return;
    if (window.matchMedia('(max-width: 820px)').matches) { dlg.style.height = ''; return; }
    var hd = document.querySelector('body > header'), ft = document.querySelector('body > footer');
    var h = window.innerHeight - (hd ? hd.offsetHeight : 0) - (ft ? ft.offsetHeight : 0) - 56;
    dlg.style.height = Math.max(600, Math.min(860, h)) + 'px';
  }

  // ---------- pop-up mode: over the services page ----------
  var overlay = null, sheet = null, closing = 0;
  function openSheet(key) {
    if (!FORMS[key]) return false;
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'fq-overlay ff';
      overlay.hidden = true;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay || e.target.closest('.fq-close')) closeSheet();
      });
    }
    if (!sheet || sheet.key !== key) sheet = new Sheet(key, overlay, false); // the same form reopens where it was left
    clearTimeout(closing);
    overlay.classList.remove('is-closing');
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    document.documentElement.classList.add('fq-lock');
    if (window.titGuard) window.titGuard.prime();
    var h = overlay.querySelector('.fq-display');
    if (window.titDialog) window.titDialog.open(overlay, { initial: h, onClose: closeSheet });
    else if (h) h.focus();
    return true;
  }
  function closeSheet() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.classList.add('is-closing');
    document.documentElement.classList.remove('fq-lock');
    if (window.titDialog) window.titDialog.close(overlay);
    closing = setTimeout(function () { overlay.hidden = true; overlay.classList.remove('is-closing'); }, 200);
    if (sheet && sheet.done) sheet = null; // a sent request opens on a fresh welcome next time
  }

  function start() {
    var host = document.querySelector('[data-form-sheet]');
    if (host) {
      var key = host.getAttribute('data-form-sheet'), cfg = FORMS[key];
      if (!cfg) return;
      if (/[?&]preview=done(&|$)/.test(location.search)) { location.replace(donePage(cfg)); return; }
      host.classList.add('fq-overlay', 'ff', 'ff-inline', 'is-open');
      var one = new Sheet(key, host, true);
      if (/[?&]preview=done(&|$)/.test(location.search)) one.finish(false); // shows the finish without sending anything
      fit(host);
      window.addEventListener('resize', function () { fit(host); });
      return;
    }
    // Pop-up: any [data-form-open="quote/build"] or a plain link to a form's address opens the sheet in place.
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var t = e.target.closest('[data-form-open], a[href]');
      if (!t || (overlay && overlay.contains(t)) || t.target === '_blank') return;
      var key = t.getAttribute('data-form-open');
      if (!key && t.tagName === 'A') { var mm = KEY_RE.exec(t.pathname || ''); if (mm && t.host === location.host) key = mm[1]; }
      if (!key || !FORMS[key]) return;
      e.preventDefault();
      openSheet(key);
    });
    var q = /[?&]form=([a-z]+\/[a-z]+)/.exec(location.search);
    if (q && FORMS[q[1]] && /[?&]preview=done(&|$)/.test(location.search)) { location.replace(donePage(FORMS[q[1]])); return; }
    if (q && FORMS[q[1]] && !FORMS[q[1]].astro) openSheet(q[1]);
  }
  window.titForms = { open: openSheet, close: closeSheet, go: function (i) { if (sheet) sheet.go(i); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
