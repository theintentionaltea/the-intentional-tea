/* astro-intake.js: collects the Astrology Report intake and posts it to
   /.netlify/functions/astro-intake (Notion row + Tiara's copy + the client's confirmation email). */
(function () {
  var form = document.getElementById('astro-form');
  if (!form) return;
  var btn = form.querySelector('button[type=submit]');
  var err = form.querySelector('.err');
  var done = document.querySelector('.done');
  var val = function (n) { var el = form.elements[n]; return el && el.value ? String(el.value).trim() : ''; };
  var picked = function (n) { return Array.prototype.map.call(form.querySelectorAll('input[name="' + n + '"]:checked'), function (c) { return c.value; }); };
  function fail(msg, el) {
    err.textContent = msg; err.classList.add('show');
    if (el) { el.classList.add('invalid'); el.focus(); } else { err.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.classList.remove('show');
    form.querySelectorAll('.invalid').forEach(function (el) { el.classList.remove('invalid'); });

    var need = [['name', 'Add your full name.'], ['email', 'Add the email your report should go to.'], ['dob', 'Add your birth date.'], ['pob', 'Add the city you were born in.'],
      ['season', 'Tell me a little about the season you are in.'], ['question', 'Add the question you keep circling back to.'], ['pattern', 'Add a pattern you are tired of repeating.'], ['decision', 'Add the decision you have been sitting on (or "none right now").']];
    for (var i = 0; i < need.length; i++) { if (!val(need[i][0])) return fail(need[i][1], form.elements[need[i][0]]); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email'))) return fail('That email does not look right. Check it once more.', form.elements.email);
    if (!picked('timeConfidence').length) return fail('Choose how confident you are in your birth time.');
    if (!picked('focus').length) return fail('Choose at least one area for the report to focus on.');
    if (picked('focus').length > 2) return fail('Choose up to two focus areas, so the report can go deep.');
    if (!picked('tone').length) return fail('Choose how direct you want the report to be.');
    if (!form.elements.accurate.checked || !form.elements.disclaimer.checked) return fail('Tick both boxes at the end so I can start.');

    var payload = {
      name: val('name'), email: val('email'), dob: val('dob'), tob: val('tob'), pob: val('pob'),
      timeConfidence: picked('timeConfidence')[0], hd: val('hd'), focus: picked('focus'),
      season: val('season'), question: val('question'), pattern: val('pattern'), decision: val('decision'),
      tone: picked('tone')[0], extra: val('extra'), accurate: true, disclaimer: true,
      website: val('website'), page: location.pathname
    };
    btn.disabled = true; var old = btn.textContent; btn.textContent = 'Sending';
    // The spam guard's time token (/form-guard.js). It waits out the 3-second floor if need be.
    (window.titGuard ? window.titGuard.token() : Promise.reject(new Error('no guard')))
      .then(function (t) {
        payload._t = t;
        return fetch('/.netlify/functions/astro-intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.body || !res.body.success) {
          var e = new Error((res.body && res.body.error) || 'send failed');
          e.fix = !!(res.body && res.body.fix); // a message the sender can act on
          throw e;
        }
        form.style.display = 'none'; done.classList.add('show'); done.focus(); window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(function (e) {
        btn.disabled = false; btn.textContent = old;
        fail(e && e.fix ? e.message : 'Something went wrong sending this. Your answers are still here, so try once more. If it keeps happening, email hello@theintentionaltea.com.');
      });
  });
})();
