/* forms-fq.js (2 Dec 2026): the preview form in the Find Your Fit quiz's design. One part of the form on screen at a
   time (the page's own section.grp[data-step] groups), Back / Next at the foot, the questions numbered as they really
   are. Collecting and sending is intake/intake.js's logic, unchanged: the same payload to /.netlify/functions/intake,
   the same spam guard token, the same required checks and messages. ?preview=done shows the finished screen without
   sending anything; ?step=2 opens a given part (for checking the page). */
(function () {
  var sheet = document.querySelector('.fx-sheet');
  var form = document.querySelector('form[data-kind]');
  if (!sheet || !form) return;
  var done = document.querySelector('.done');
  var err = form.querySelector('.err');
  var panel = form.querySelector('.fx-scroll');
  var side = document.querySelector('.fx-side');
  var backBtn = form.querySelector('[data-back]'), nextBtn = form.querySelector('[data-next]'), sendBtn = form.querySelector('[data-send]');
  var parts = [].slice.call(form.querySelectorAll('section.grp[data-step]'));
  var qs = [].slice.call(form.querySelectorAll('.q[data-q]'));
  var total = qs.length, cur = 0;
  var TICK = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M2.5 7.5l3 3 6-7"/></svg>';

  // The questions are numbered straight through the form, 1 to the real count.
  qs.forEach(function (q, i) {
    var n = document.createElement('span'); n.className = 'fx-n'; n.setAttribute('aria-hidden', 'true'); n.textContent = i + 1;
    q.insertBefore(n, q.firstChild); q.setAttribute('data-n', i + 1);
  });
  var ranges = parts.map(function (p) {
    var a = [].slice.call(p.querySelectorAll('.q[data-q]')).map(function (q) { return +q.getAttribute('data-n'); });
    return a.length ? [a[0], a[a.length - 1]] : null;
  });
  function join(r) { return r[1] - r[0] === 1 ? ' and ' : ' to '; }
  function rangeText(r) { return !r ? '' : r[0] === r[1] ? 'Question ' + r[0] : 'Questions ' + r[0] + join(r) + r[1]; }
  function partName(i) { var nm = parts[i].getAttribute('data-step-name') || ''; return (!nm || /^Part \d+$/i.test(nm)) ? rangeText(ranges[i]) : nm; }

  // ----- the black panel: where you are -----
  var num = side.querySelector('.fx-num'), index = side.querySelector('.fx-index'), reading = side.querySelector('.fx-reading'), segs = side.querySelector('.fx-segs'), segsT = side.querySelector('.fx-segs__t');
  index.innerHTML = parts.map(function (_, i) { return '<li><span>' + partName(i) + '</span>' + TICK + '</li>'; }).join('');
  segs.innerHTML = parts.map(function () { return '<i></i>'; }).join('');
  function paintSide() {
    var r = ranges[cur];
    num.innerHTML = r ? r[0] + '<span>' + (r[0] === r[1] ? 'of ' + total : join(r).trim() + ' ' + r[1] + ' of ' + total) + '</span>' : '';
    [].forEach.call(index.children, function (li, i) { li.className = i < cur ? 'is-done' : i === cur ? 'is-now' : ''; if (i === cur) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    [].forEach.call(segs.children, function (s, i) { s.className = i < cur ? 'is-done' : i === cur ? 'is-now' : ''; });
    var where = (r ? rangeText(r) + ' of ' + total : partName(cur));
    reading.innerHTML = '<span class="fx-meter" aria-hidden="true">' + parts.map(function (_, i) { return '<i class="' + (i <= cur ? 'on' : '') + '"></i>'; }).join('') + '</span><span><b>' + (r ? rangeText(r) : partName(cur)) + '</b>' + (r ? ' of ' + total : '') + '</span>';
    segsT.textContent = where;
    return where;
  }

  function show(i, focus) {
    cur = Math.max(0, Math.min(parts.length - 1, i));
    parts.forEach(function (p, k) { p.hidden = k !== cur; });
    sheet.setAttribute('data-step', cur + 1);
    backBtn.hidden = cur === 0;
    nextBtn.hidden = cur === parts.length - 1;
    sendBtn.hidden = cur !== parts.length - 1;
    var where = paintSide();
    var h = parts[cur].querySelector('[data-part-h]'); if (h) h.textContent = where;
    clearError();
    [panel.querySelector('.fx-main'), side].forEach(function (el) { el.classList.remove('is-swapping'); void el.offsetWidth; el.classList.add('is-swapping'); });
    panel.scrollTop = 0; side.scrollTop = 0;
    if (focus !== false) {
      if (getComputedStyle(sheet).display === 'block') { var top = sheet.getBoundingClientRect().top + window.scrollY - (document.querySelector('body > header') || { offsetHeight: 0 }).offsetHeight; window.scrollTo(0, Math.max(0, top)); }
      if (h) h.focus({ preventScroll: true });
    }
  }

  function clearError() { err.textContent = ''; err.classList.remove('show'); }
  function showError(msg) { err.textContent = msg; err.classList.add('show'); }

  var msgs = { name: 'Enter your name.', business: 'Enter your business name.', email: 'Enter an email address I can reply to, like name@example.com.' };
  var name = form.querySelector('[name=name]'), business = form.querySelector('[name=business]'), email = form.querySelector('[name=email]');
  function reset(f) { var fe = document.getElementById(f.id + '-err'); f.classList.remove('invalid'); f.removeAttribute('aria-invalid'); if (fe) { fe.textContent = ''; fe.classList.remove('show'); } }
  // Checks one part the way intake.js checks the whole form. Returns { field, msg } for the first problem, or null.
  function check(i) {
    var p = parts[i], firstBad = null;
    [name, business, email].forEach(function (f) {
      if (!f || !p.contains(f)) return;
      reset(f);
      if (!f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()))) {
        var fe = document.getElementById(f.id + '-err');
        f.classList.add('invalid'); f.setAttribute('aria-invalid', 'true');
        if (fe) { fe.textContent = msgs[f.name] || 'This field is required.'; fe.classList.add('show'); }
        if (!firstBad) firstBad = f;
      }
    });
    if (firstBad) return { field: firstBad, msg: 'Add your name, business name and a working email so I can reply.' };
    // Questions the Notion form marks required (data-required on the .q)
    var empty = [].filter.call(p.querySelectorAll('.q[data-required]'), function (q) { var f = q.querySelector('textarea, input[type=text]'); return f && !f.value.trim(); });
    if (empty.length) { var f0 = empty[0].querySelector('textarea, input[type=text]'); f0.classList.add('invalid'); f0.setAttribute('aria-invalid', 'true'); return { field: f0, msg: 'Answer the questions marked required.' }; }
    return null;
  }
  function fail(i, bad) { if (i !== cur) show(i, false); showError(bad.msg); bad.field.focus(); }
  form.addEventListener('input', function (e) { var f = e.target; if (f.classList && f.classList.contains('invalid') && f.value.trim()) { reset(f); } });

  function collect() {
    var answers = [];
    form.querySelectorAll('.q[data-q]').forEach(function (q) {
      var label = q.getAttribute('data-q');
      var val = '';
      var checks = q.querySelectorAll('input[type=checkbox]:checked');
      var radio = q.querySelector('input[type=radio]:checked');
      var field = q.querySelector('textarea, input[type=text], input[type=url]');
      if (checks.length) { val = Array.prototype.map.call(checks, function (c) { return c.value; }).join('; '); }
      else if (radio) { val = radio.value; }
      else if (field) { val = field.value.trim(); }
      answers.push({ q: label, a: val });
    });
    return answers;
  }

  function finished() {
    sheet.setAttribute('data-screen', 'done');
    side.scrollTop = 0; window.scrollTo({ top: 0 });
    var dh = done.querySelector('h2'); if (dh) dh.focus(); // keyboard and screen-reader users land on the confirmation
  }

  backBtn.addEventListener('click', function () { show(cur - 1); });
  nextBtn.addEventListener('click', function () { var bad = check(cur); if (bad) return fail(cur, bad); show(cur + 1); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();
    // Enter in a field on an earlier part goes on, as Next does.
    if (cur < parts.length - 1) { nextBtn.click(); return; }
    for (var i = 0; i < parts.length; i++) { var bad = check(i); if (bad) return fail(i, bad); }

    var payload = {
      kind: form.getAttribute('data-kind'),
      service: form.getAttribute('data-service'),
      serviceName: form.getAttribute('data-service-name'),
      name: name.value.trim(),
      business: business.value.trim(),
      email: email.value.trim(),
      answers: collect(),
      website: form.querySelector('[name=website]') ? form.querySelector('[name=website]').value : '',
      page: location.pathname
    };

    sendBtn.disabled = true; var label = sendBtn.querySelector('[data-label]'), old = label.textContent; label.textContent = 'Sending';
    // The spam guard's time token (/form-guard.js). It waits out the 3-second floor if need be.
    (window.titGuard ? window.titGuard.token() : Promise.reject(new Error('no guard')))
      .then(function (t) {
        payload._t = t;
        return fetch('/.netlify/functions/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.body || !res.body.success) {
          var e2 = new Error((res.body && res.body.error) || 'send failed');
          e2.fix = !!(res.body && res.body.fix); // a message the sender can act on (too many links, a missing field)
          throw e2;
        }
        finished();
      })
      .catch(function (e3) {
        sendBtn.disabled = false; label.textContent = old;
        showError(e3 && e3.fix ? e3.message : 'That did not go through. Try once more, or email your answers to theintentionaltea@gmail.com and I will take it from there.');
      });
  });

  var m = /[?&]step=(\d+)/.exec(location.search);
  show(m ? +m[1] - 1 : 0, false);
  // ?preview=done shows the finished state without sending anything (for checking the page)
  if (done && /[?&]preview=done(&|$)/.test(location.search)) { sheet.setAttribute('data-screen', 'done'); }
})();
