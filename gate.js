(function () {
  // Password lives in Supabase (public.site_access), checked server-side via the
  // check_site_password RPC so the password is never sent to the browser. The
  // publishable key below is safe to embed in client code by design.
  const SUPABASE_URL = 'https://yiuglondgjbgyqfoqunz.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ot6gkuv71siQwCe6dd4A0A_1ANgCQi2';
  const NAME_KEY      = 'wedding_visitor_name';

  // Old unlock flag from before everyone was asked to sign in again.
  try { localStorage.removeItem('wedding_invited_v2'); } catch (e) {}

  if (document.documentElement.classList.contains('gate-unlocked')) return;

  const gate      = document.getElementById('passcode-gate');
  if (!gate) return;

  // <div id="passcode-gate" data-gate="savethedate"> checks the save-the-date
  // password and remembers that unlock separately from the main site.
  const GATE        = gate.dataset.gate === 'savethedate' ? 'savethedate' : 'site';
  const STORAGE_KEY = GATE === 'savethedate' ? 'wedding_savethedate_unlocked' : 'wedding_invited_v3';

  const nameInput = gate.querySelector('.name-input');
  const pwInput   = gate.querySelector('.pw-input');
  const submit    = gate.querySelector('.pw-submit');
  const errMsg    = gate.querySelector('.error-msg');

  // Pre-fill name on revisits where the unlock flag was cleared but name kept.
  try {
    const stored = localStorage.getItem(NAME_KEY);
    if (stored && nameInput) nameInput.value = stored;
  } catch (e) {}

  // Approximate location for the Admin visitor log, looked up from the visitor's IP.
  // Started now so it's usually ready by the time they sign in; if it's slow or blocked, they sign in without it.
  let place = null;
  const placeReady = fetch('https://get.geojs.io/v1/ip/geo.json')
    .then((r) => r.ok ? r.json() : null)
    .then((d) => { if (d) place = { city: d.city || null, region: d.region || null, country: d.country || null }; })
    .catch(() => {});
  const waitForPlace = () => Promise.race([placeReady, new Promise((done) => setTimeout(done, 1500))]);

  async function passwordMatches(pw, name) {
    await waitForPlace();
    const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/check_site_password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
      },
      body: JSON.stringify({ attempt: pw, visitor_name: name, user_agent: navigator.userAgent, gate: GATE, ...(place || {}) }),
    });
    if (!res.ok) throw new Error('rpc ' + res.status);
    return await res.json() === true;
  }

  function shake(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  function reject() {
    errMsg.classList.remove('invisible');
    shake(pwInput);
    pwInput.value = '';
    setTimeout(() => errMsg.classList.add('invisible'), 2000);
  }

  async function tryUnlock() {
    const name = (nameInput.value || '').trim().slice(0, 80);
    const pw   = (pwInput.value   || '').trim();

    if (!name) {
      shake(nameInput);
      nameInput.focus();
      return;
    }

    let ok = false;
    try {
      ok = await passwordMatches(pw, name);
    } catch (e) {
      reject();  // network/RPC error → treat as failed attempt
      return;
    }
    if (!ok) {
      reject();
      return;
    }

    try { localStorage.setItem(STORAGE_KEY, '1');   } catch (e) {}
    try { localStorage.setItem(NAME_KEY, name);     } catch (e) {}

    document.documentElement.classList.add('gate-unlocking');
    gate.classList.add('hidden');
    document.dispatchEvent(new CustomEvent('gate:unlocking'));
    setTimeout(() => {
      document.documentElement.classList.add('gate-unlocked');
      document.dispatchEvent(new CustomEvent('gate:unlocked'));
    }, 850);
  }

  submit.addEventListener('click', tryUnlock);
  [nameInput, pwInput].forEach(el => {
    if (!el) return;
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') tryUnlock();
    });
  });

  (nameInput && !nameInput.value ? nameInput : pwInput).focus();
})();
