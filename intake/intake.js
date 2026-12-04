/* intake.js — collects a Business Operations form and posts it to /.netlify/functions/intake.
   The page's <form> carries data-kind (quote | onboarding), data-service (clarity | operations | build)
   and data-service-name. Each question is a .q with data-q (the question text). */
(function () {
  var form = document.querySelector('form[data-kind]');
  if (!form) return;
  var btn = form.querySelector('button[type=submit]');
  var err = form.querySelector('.err');
  var done = document.querySelector('.done');
  // ?preview=done shows the finished state without sending anything (for checking the page)
  // After a successful send the visitor lands on the matching thank-you page (same family as the 404 and Welcome pages).
  var kind = form.getAttribute('data-kind');
  var donePage = kind === 'quote' ? '/thank-you-quote.html' : kind === 'onboarding' ? '/thank-you-intake.html' : '';
  if (/[?&]preview=done(&|$)/.test(location.search)) { if (donePage) { location.replace(donePage); return; } if (done) { form.style.display = 'none'; done.classList.add('show'); return; } }

  function showError(msg) { err.textContent = msg; err.classList.add('show'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); }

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

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.classList.remove('show');
    var name = form.querySelector('[name=name]');
    var business = form.querySelector('[name=business]');
    var email = form.querySelector('[name=email]');
    var ok = true;
    var firstBad = null;
    var msgs = { name: 'Enter your name.', business: 'Enter your business name.', email: 'Enter an email address I can reply to, like name@example.com.' };
    [name, business, email].forEach(function (f) {
      var fe = document.getElementById(f.id + '-err');
      f.classList.remove('invalid');
      f.removeAttribute('aria-invalid');
      if (fe) { fe.textContent = ''; fe.classList.remove('show'); }
      if (!f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()))) {
        f.classList.add('invalid'); f.setAttribute('aria-invalid', 'true'); ok = false;
        if (fe) { fe.textContent = msgs[f.name] || 'This field is required.'; fe.classList.add('show'); }
        if (!firstBad) firstBad = f;
      }
    });
    if (!ok) { showError('Add your name, business name and a working email so I can reply.'); firstBad.focus(); return; }
    // Questions the Notion form marks required (data-required on the .q)
    var empty = Array.prototype.filter.call(form.querySelectorAll('.q[data-required]'), function (q) { var f = q.querySelector('textarea, input[type=text]'); return f && !f.value.trim(); });
    if (empty.length) { var f0 = empty[0].querySelector('textarea, input[type=text]'); f0.classList.add('invalid'); f0.setAttribute('aria-invalid', 'true'); showError('Answer the questions marked required.'); f0.focus(); return; }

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

    btn.disabled = true; var old = btn.textContent; btn.textContent = 'Sending';
    // The spam guard's time token (/form-guard.js). It waits out the 3-second floor if need be.
    (window.titGuard ? window.titGuard.token() : Promise.reject(new Error('no guard')))
      .then(function (t) {
        payload._t = t;
        return fetch('/.netlify/functions/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.body || !res.body.success) {
          var e = new Error((res.body && res.body.error) || 'send failed');
          e.fix = !!(res.body && res.body.fix); // a message the sender can act on (too many links, a missing field)
          throw e;
        }
        if (donePage) { location.href = donePage; return; }
        form.style.display = 'none';
        done.classList.add('show');
        window.scrollTo({ top: 0 });
        var dh = done.querySelector('h2'); if (dh) dh.focus(); // keyboard and screen-reader users land on the confirmation
      })
      .catch(function (e) {
        btn.disabled = false; btn.textContent = old;
        showError(e && e.fix ? e.message : 'That did not go through. Try once more, or email your answers to hello@theintentionaltea.com and I will take it from there.');
      });
  });
})();
