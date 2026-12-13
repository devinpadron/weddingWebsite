(function () {
  // Password lives in Supabase (public.site_access), checked server-side via the
  // check_site_password RPC so the password is never sent to the browser. The
  // publishable key below is safe to embed in client code by design.
  const SUPABASE_URL = 'https://yiuglondgjbgyqfoqunz.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ot6gkuv71siQwCe6dd4A0A_1ANgCQi2';
  const NAME_KEY      = 'wedding_visitor_name';

  // Old unlock flag from before everyone was asked to sign in again.
  try { localStorage.removeItem('wedding_invited_v2'); } catch (e) {}

  // A random id for this browser, so the Admin visitor log can tell devices apart.
  const DEVICE_KEY = 'wedding_device_id';
  let deviceId = null;
  try {
    deviceId = localStorage.getItem(DEVICE_KEY);
    if (!deviceId) {
      deviceId = Math.random().toString(36).slice(2, 10);
      localStorage.setItem(DEVICE_KEY, deviceId);
    }
  } catch (e) {}

  // Page views for the Admin visitor log: once a visitor is in, log each page they open, then keep
  // the same entry up to date with how long they've spent reading it and how far down they've got.
  // Time only counts while the page is on screen and they've scrolled, tapped or typed in the last minute.
  let tracking = false;
  function trackPageView() {
    if (tracking) return;
    tracking = true;
    const viewId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        });
    let name = null;
    try { name = localStorage.getItem(NAME_KEY); } catch (e) {}
    let activeMs = 0, lastActive = Date.now(), seen = 0, lastSent = '';

    // How much of the page they've seen, as % of its height.
    const measure = () => {
      const h = document.documentElement.scrollHeight;
      if (h > 0) seen = Math.max(seen, Math.round(Math.min(1, (window.scrollY + window.innerHeight) / h) * 100));
    };
    const send = () => {
      const body = JSON.stringify({
        view_id: viewId, visitor_name: name, device_id: deviceId, page: location.pathname,
        referrer: document.referrer || null, user_agent: navigator.userAgent,
        seconds: Math.round(activeMs / 1000), scroll_pct: seen,
      });
      if (body === lastSent) return;
      lastSent = body;
      fetch(SUPABASE_URL + '/rest/v1/rpc/log_page_view', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY },
        body,
      }).catch(() => {});
    };

    send();
    const active = () => { lastActive = Date.now(); };
    ['scroll', 'pointerdown', 'keydown', 'touchstart', 'mousemove'].forEach((ev) =>
      window.addEventListener(ev, active, { passive: true }));
    window.addEventListener('scroll', measure, { passive: true });
    let ticks = 0;
    setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastActive < 60000) activeMs += 5000;
      if (++ticks % 4 === 0) { measure(); send(); }  // every 20 seconds, in case the browser closes without warning
    }, 5000);
    const leaving = () => { measure(); send(); };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') leaving(); else active();
    });
    window.addEventListener('pagehide', leaving);
  }

  if (document.documentElement.classList.contains('gate-unlocked')) {
    trackPageView();
    return;
  }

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
  let returning = false;
  try {
    const stored = localStorage.getItem(NAME_KEY);
    returning = !!stored;
    if (stored && nameInput) nameInput.value = stored;
  } catch (e) {}

  // Details for the Admin visitor log. Each is optional: whatever is missing or blocked is left out.
  const details = {
    page: location.pathname,
    referrer: document.referrer || null,
    language: navigator.language || null,
    languages: (navigator.languages || []).slice(0, 4).join(', ') || null,
    time_zone: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return null; } })(),
    screen: window.screen ? screen.width + '×' + screen.height : null,
    pixel_ratio: window.devicePixelRatio || null,
    viewport: window.innerWidth + '×' + window.innerHeight,
    touch_points: navigator.maxTouchPoints || 0,
    dark_mode: !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches),
    home_screen_app: !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone),
    connection: (navigator.connection && navigator.connection.effectiveType) || null,
    device_id: deviceId,
    returning: returning,
  };

  // Approximate location and internet provider, looked up from the visitor's IP (geojs.io), and on
  // Android/Chrome the phone model and OS version. Started now so they're usually ready by the time
  // the visitor signs in; if slow or blocked, they sign in without them.
  let place = null;
  const placeReady = fetch('https://get.geojs.io/v1/ip/geo.json')
    .then((r) => r.ok ? r.json() : null)
    .then((d) => {
      if (!d) return;
      place = { city: d.city || null, region: d.region || null, country: d.country || null };
      Object.assign(details, {
        isp: d.organization_name || null,
        latitude: d.latitude ? Number(d.latitude) : null,
        longitude: d.longitude ? Number(d.longitude) : null,
        accuracy_km: d.accuracy != null ? Number(d.accuracy) : null,
        ip_time_zone: d.timezone || null,
      });
    })
    .catch(() => {});
  const hintsReady = (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
    ? navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList'])
        .then((h) => {
          details.model = h.model || null;
          details.platform = h.platform || null;
          details.platform_version = h.platformVersion || null;
          const b = (h.fullVersionList || []).find((x) => !/Not.A.Brand|Chromium/i.test(x.brand));
          if (b) details.browser = b.brand + ' ' + b.version.split('.')[0];
        })
        .catch(() => {})
    : Promise.resolve();
  const waitForPlace = () => Promise.race([Promise.all([placeReady, hintsReady]), new Promise((done) => setTimeout(done, 1500))]);

  async function passwordMatches(pw, name) {
    await waitForPlace();
    const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/check_site_password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
      },
      body: JSON.stringify({ attempt: pw, visitor_name: name, user_agent: navigator.userAgent, gate: GATE, ...(place || {}), details }),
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
      trackPageView();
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
