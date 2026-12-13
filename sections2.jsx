// Wedding homepage — additional sections (schedule, travel, RSVP, footer)

const { useState: useState2, useEffect: useEffect2, useRef: useRef2 } = React;

function ScheduleSection() {
  const days = [
    {
      date: '2027-06-01',
      title: 'Benvenuti',
      subtitle: 'Arrival & welcome party in La Piazza',
      note: 'Drop your bags, get settled, and meet us for drinks, food, and an evening together.',
      time: 'Villa check-in from 2 to 5 PM',
      attire: 'Italian summer whites. Think white cocktail dresses, matching sets, white button-downs, light fabrics and linens.',
    },
    {
      date: '2027-06-02',
      title: 'The wedding',
      subtitle: 'Ceremony, drinks, dinner & dancing',
      attire: 'Black tie. Women are encouraged to wear colorful dresses.',
    },
    {
      date: '2027-06-03',
      title: 'Un giorno in più',
      subtitle: 'A late BBQ lunch and drinks by the pool',
      attire: 'Italian disco. A photographer will be there.',
    },
    {
      date: '2027-06-04',
      title: 'Arrivederci',
      subtitle: 'Goodbye breakfast, for guests staying on site at SPAO only',
      time: 'Check-out by 11 AM',
      attire: 'Casual.',
    },
  ];

  return (
    <section id="schedule" className="wedding-frame schedule-page">
      <header className="schedule-intro">
        <p className="wedding-eyebrow">Umbria, Italia / June 1–4, 2027</p>
        <h1 className="wedding-display">The<br /> celebrations.</h1>
        <p className="wedding-subtitle">Four days. Together.</p>
      </header>
      <div className="schedule-days">
        {days.map((day, index) => (
          <article className="schedule-day" id={'june-' + (index + 1)} key={day.date}>
            <time className="wedding-eyebrow" dateTime={day.date} lang="it">{day.date.slice(-2)} giugno</time>
            <div>
              <h2>{day.title}</h2>
              <p>{day.subtitle}</p>
              {day.time && <p>{day.time}</p>}
              {day.note && <p>{day.note}</p>}
              <p className="schedule-attire">{day.attire}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="schedule-venue">
        <p>Event times are still being finalized.</p>
        <p className="wedding-eyebrow">SPAO Borgo San Pietro Aquaeortus</p>
        <div className="wedding-link-row">
          <a href="/travel/" className="ink-link">Travel</a>
          <a href="/stay/" className="ink-link">Stay</a>
          <a href="/faq/#wedding-packing" className="ink-link">Packing &amp; attire</a>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────
   TravelSection — how to reach the villa
─────────────────────────────────────────────────────────────────*/
const SB_URL = 'https://yiuglondgjbgyqfoqunz.supabase.co';
const SB_KEY = 'sb_publishable_ot6gkuv71siQwCe6dd4A0A_1ANgCQi2';
const sbHeaders = { 'Content-Type': 'application/json', 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY };

const AIRPORT = 'Rome Fiumicino Airport (FCO)';

function TravelSection() {
  const ref = useReveal();
  const [from, setFrom] = useState2('Rome');
  const [stay, setStay] = useState2('onsite');

  const B = ({ children }) => <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>{children}</strong>;
  // Airport to the station is the same for everyone; only the station and the last leg differ.
  // SPAO guests get off at Fabro-Ficulle; Fonteverde guests ride on to Chiusi-Chianciano Terme
  // (the hotel's recommendation), a little further up the same line.
  const toStation = (station, getOff) => [
    <>Fly into <B>{AIRPORT}</B>. Aim to land on Tuesday, June 1st or, better, a day or two before.</>,
    <>Follow the signs to the <B>train station</B> inside the airport.</>,
    <>Buy <B>one ticket</B>, directly from <B>Fiumicino Aeroporto</B> to <B>{station}</B>. Use the Trenitalia app, trenitalia.com, or the machines in the station (they have an English option).</>,
    <>You might have to <B>change trains in Rome</B>, at either <B>Roma Termini</B> or <B>Roma Tiburtina</B>. Your ticket tells you which one.</>,
    <>Look for the <B>train number</B> on your ticket, then find that number on the departures board to see exactly which track (<em>binario</em>) it leaves from.</>,
    getOff,
  ];
  const stays = {
    onsite: {
      tab: 'On site · SPAO',
      name: 'SPAO Borgo San Pietro Aquaeortus',
      hours: 'Check-in Tuesday, June 1st, 2–5 PM · check-out Friday, June 4th, by 11 AM',
      steps: [...toStation('Fabro-Ficulle', <>Get off at <B>Fabro-Ficulle</B>. Most apps will send you to Orvieto. Ignore them: Fabro-Ficulle is closer to the villa.</>),
        <>Take your <B>pre-booked taxi</B> from the station to SPAO, a 20 to 25 minute drive. Taxis don&rsquo;t wait at the station, so book one of the drivers below in advance.</>,
      ],
    },
    offsite: {
      tab: 'Off site · Fonteverde',
      name: 'Fonteverde',
      hours: 'Check-in from 3 PM · check-out by 12 PM',
      steps: [...toStation('Chiusi-Chianciano Terme', <>Get off at <B>Chiusi-Chianciano Terme</B>. It&rsquo;s the best station for Fonteverde, a little further along the line than Fabro-Ficulle.</>),
        <>Take a <B>taxi</B> from the station to <B>Fonteverde</B> (Località Terme 1, San Casciano dei Bagni). Taxis are easy to find at Chiusi-Chianciano Terme.</>,
      ],
      // Fonteverde's own directions for guests renting a car in Rome.
      drive: <>Renting a car in Rome? Take the <B>A1</B> highway (your GPS will know the way) and exit at <B>Fabro</B>. At the end of the exit, <B>turn left, even if your GPS says right</B>. Once you&rsquo;ve turned left, your GPS will recalculate the quickest route to Fonteverde.</>,
    },
  };
  const steps = stays[stay].steps;

  const tabStyle = (active) => ({
    padding: '12px 22px',
    background: active ? 'var(--espresso)' : 'transparent',
    color: active ? 'var(--parchment)' : 'var(--espresso)',
    border: '0.5px solid ' + (active ? 'var(--espresso)' : 'var(--hairline)'),
    letterSpacing: '0.2em',
    transition: 'all 0.2s',
  });

  // Routes to Fabro-Ficulle by origin. Times are approximate; check Trenitalia before you book.
  const origins = {
    Rome: [
      ['From the airport', 'From ' + AIRPORT + ', buy one ticket from Fiumicino Aeroporto to Fabro-Ficulle. Depending on the train, you change in Rome at either Roma Termini or Roma Tiburtina. Allow about 2 hours from Fiumicino Aeroporto to Fabro-Ficulle.'],
      ['Rome to Fabro-Ficulle', 'From Roma Termini, a Regionale or Regionale Veloce toward Firenze or Chiusi gets you from Roma Termini to Fabro-Ficulle in about 1 hour 10, roughly €11 to €13. Only 5 to 7 a day run direct and they’re unevenly spaced, so check the schedule before you plan the connection.'],
      ['By car', 'From central Rome to SPAO: about 155 km and 1 hour 15. From ' + AIRPORT + ' to SPAO: about 1 hour 30. A1 north, exit Fabro.'],
    ],
    Naples: [
      ['Naples to Rome', 'Frecciarossa or Italo from Napoli Centrale to Roma Termini: about 40 minutes. Book ahead for the best fares.'],
      ['Rome to Fabro-Ficulle', 'From Roma Termini, a Regionale toward Firenze or Chiusi gets you from Roma Termini to Fabro-Ficulle in about 1 hour 10. Allow 3 to 3.5 hours from Napoli Centrale to SPAO, door to door.'],
      ['By car', 'From Naples to SPAO: about 350 km and 3 hours on the A1 north, exit Fabro.'],
    ],
    Florence: [
      ['Florence to Fabro-Ficulle', 'A direct Regionale from Firenze Santa Maria Novella to Fabro-Ficulle takes about 1 hour 20, with no change needed. They run roughly every 2 hours.'],
      ['By car', 'From Florence to SPAO: about 150 km and 1 hour 15 on the A1 south, exit Fabro.'],
    ],
  };

  const drivers = [
    ['Sandra Cassinadri', '+39 377 085 4964'],
    ['Taxi Orvieto NCC', '+39 370 318 1469'],
    ['Taxi Orvieto', '+39 349 729 2550'],
    ['Anelio Gennari', '+39 338 847 7349'],
    ['Giorgi', '+39 338 122 7823'],
  ];

  // Drive times from the villa (routing estimates; adjust if Google Maps disagrees).
  const nearby = [
    { name: 'Orvieto', drive: 'About a 35 to 40 minute drive from SPAO to Orvieto', note: 'A cathedral town on a volcanic cliff. Gothic façade, caves underneath, and a crisp Orvieto Classico.' },
    { name: 'Perugia', drive: 'About a 45 minute drive from SPAO to Perugia', note: 'Umbria’s capital. Medieval streets, a grand piazza, and very good chocolate.' },
    { name: 'Assisi', drive: 'About a 1 hour drive from SPAO to Assisi', note: 'The hill town of St. Francis, all frescoes and valley views.' },
  ];

  // YouTube video IDs (the part after v= in the URL). Leave empty to hide the section.
  const videos = [];

  const h2 = { fontSize: 'clamp(30px, 3.6vw, 44px)', margin: 0, fontWeight: 300, fontStyle: 'italic' };

  return (
    <section id="travel" ref={ref}>
      <header className="wedding-intro wedding-frame">
        <p className="wedding-eyebrow">Samantha &amp; Devin · June 1–4, 2027</p>
        <h1 className="wedding-display">The journey to Umbria.</h1>
      </header>
      <div className="travel-overview">
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
          <defs>
            <filter id="map-sharpen" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="soft" />
              <feComposite in="SourceGraphic" in2="soft" operator="arithmetic" k2="1.85" k3="-0.85" />
            </filter>
          </defs>
        </svg>
        <img className="travel-map" style={{ filter: 'url(#map-sharpen)' }} src="/palazzo/travel-map.png" width="1024" height="609" alt="Illustrated map of central Italy showing Rome and Fabro-Ficulle in Umbria" />
        <div className="travel-stages wedding-frame">
          <section>
            <p className="wedding-eyebrow">Arrive</p>
            <h2>Rome Fiumicino</h2>
            <p>Fly into Rome Fiumicino Airport (FCO).</p>
          </section>
          <section>
            <p className="wedding-eyebrow">Continue</p>
            <h2>By train</h2>
            <p>Take the train to Fabro-Ficulle for SPAO, or Chiusi-Chianciano Terme for Fonteverde, then a taxi.</p>
            <a className="ink-link" href="#travel-directions">Train &amp; taxi details</a>
          </section>
          <section>
            <p className="wedding-eyebrow">Check in</p>
            <h2>Your stay in Umbria</h2>
            <p>SPAO Borgo San Pietro Aquaeortus on site, or Fonteverde off site.</p>
            <a className="ink-link" href="/stay/">Explore your stay</a>
          </section>
        </div>
      </div>

      {/* Finding the villa */}
      <div id="travel-directions" className="container-narrow travel-details">
        <div style={{ marginBottom: 12 }}>
          <p className="micro reveal" style={{ marginBottom: 16 }}>The Journey</p>
          <h2 className="serif reveal reveal-delay-1" style={h2}>Getting there</h2>
          <p className="reveal reveal-delay-2" style={{ marginTop: 20, fontSize: 16, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 600 }}>
            Given the limited number of guests that we can accommodate on site, we will be splitting the guests between on site and off site. Here are directions to both:
          </p>
          <p className="reveal reveal-delay-2" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.8, color: 'var(--umber)' }}>
            Not sure where you&rsquo;re staying? Enter your invitation code on the <a href="/stay/" style={{ borderBottom: '0.5px solid var(--travertine)' }}>Stay page</a>.
          </p>
        </div>
        <div className="reveal" role="tablist" aria-label="Where you're staying" style={{ display: 'flex', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
          {Object.entries(stays).map(([key, s]) => (
            <button key={key} type="button" role="tab" aria-selected={stay === key} onClick={() => setStay(key)} className="small-caps" style={tabStyle(stay === key)}>
              {s.tab}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 24 }}>
          <h3 className="serif-italic" style={{ fontSize: 26, margin: 0, fontWeight: 400, color: 'var(--espresso)' }}>{stays[stay].name}</h3>
          <p className="small-caps" style={{ margin: '8px 0 18px', fontSize: 12, color: 'var(--umber)', letterSpacing: '0.14em', lineHeight: 1.7 }}>{stays[stay].hours}</p>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {steps.map((step, i) => (
              <li
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '44px 1fr',
                  gap: 12,
                  alignItems: 'baseline',
                  padding: '20px 0',
                  borderTop: '0.5px solid var(--hairline)',
                  borderBottom: i === steps.length - 1 ? '0.5px solid var(--hairline)' : 'none',
                }}
              >
                <span className="serif-italic" style={{ fontSize: 30, lineHeight: 1, color: 'var(--travertine)' }}>{i + 1}</span>
                <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: 'var(--umber)' }}>{step}</p>
              </li>
            ))}
          </ol>
          {stays[stay].drive && (
            <div style={{ marginTop: 28, padding: '20px 24px', border: '0.5px solid var(--hairline)', background: 'var(--parchment)' }}>
              <p className="micro" style={{ marginBottom: 10 }}>By car · to Fonteverde</p>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: 'var(--umber)' }}>{stays[stay].drive}</p>
            </div>
          )}

          {/* Taxis & drivers */}
          <div className="reveal" style={{ marginTop: 40 }}>
            <p className="micro" style={{ marginBottom: 14 }}>Taxis &amp; drivers · from Fabro-Ficulle</p>
            <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.8, color: 'var(--umber)' }}>
              Taxis don&rsquo;t wait at Fabro-Ficulle, so book one in advance. Any of these can take you to SPAO:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {drivers.map(([n, tel]) => (
                <li key={tel} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderTop: '0.5px solid var(--hairline-soft)', fontSize: 15 }}>
                  <span style={{ color: 'var(--espresso)' }}>{n}</span>
                  <a href={'tel:' + tel.replace(/\s+/g, '')} className="small-caps" style={{ color: 'var(--umber)', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}>{tel}</a>
                </li>
              ))}
            </ul>
            <p style={{ margin: '16px 0 0', fontSize: 14, lineHeight: 1.8, color: 'var(--umber)' }}>
              Prefer to drive? Hertz, Avis, Europcar, Sixt and Budget all have desks at {AIRPORT}. An <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>International Driving Permit</strong> (an international driver&rsquo;s license) is required to drive in Italy, so get one from AAA before you leave. Book an automatic early; most rentals in Italy are manual.
            </p>
          </div>
        </div>
      </div>

      {/* Traveling from */}
      <div className="container-narrow" style={{ padding: '90px 32px 20px' }}>
        <p className="micro reveal" style={{ marginBottom: 16 }}>Traveling from</p>
        <h2 className="serif reveal reveal-delay-1" style={h2}>Rome, Naples or Florence</h2>
        <p className="reveal reveal-delay-2" style={{ marginTop: 20, fontSize: 15, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 580 }}>
          Whichever city you start in, head for Fabro-Ficulle station (or Chiusi-Chianciano Terme, on the same line, if you&rsquo;re staying at Fonteverde). Times are approximate, so check Trenitalia before you book.
        </p>
        <div className="reveal" role="tablist" style={{ display: 'flex', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
          {Object.keys(origins).map((o) => (
            <button
              key={o}
              type="button"
              role="tab"
              aria-selected={from === o}
              onClick={() => setFrom(o)}
              className="small-caps"
              style={tabStyle(from === o)}
            >
              {o}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 8, background: 'var(--parchment)', border: '0.5px solid var(--hairline)', padding: 'clamp(28px, 4vw, 44px)' }}>
          {origins[from].map(([h, d]) => (
            <div key={h} className="mode-row" style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 32, padding: '20px 0', borderTop: '0.5px solid var(--hairline-soft)' }}>
              <p className="serif-italic mode-head" style={{ fontSize: 20, margin: 0, color: 'var(--espresso)', lineHeight: 1.25 }}>{h}</p>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: 'var(--umber)' }}>{d}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Videos */}
      {videos.length > 0 && (
        <div className="container-narrow" style={{ padding: '90px 32px 20px' }}>
          <p className="micro reveal" style={{ marginBottom: 16 }}>Watch</p>
          <h2 className="serif reveal reveal-delay-1" style={h2}>A few videos worth your time</h2>
          <div className="nearby-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginTop: 30 }}>
            {videos.map((id) => (
              <iframe key={id} src={'https://www.youtube-nocookie.com/embed/' + id} title="Travel video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen style={{ width: '100%', aspectRatio: '16 / 9', border: '0.5px solid var(--hairline)', background: 'var(--parchment)' }}></iframe>
            ))}
          </div>
        </div>
      )}

      {/* Worth a detour */}
      <div className="container-narrow" style={{ padding: '90px 32px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p className="micro reveal" style={{ marginBottom: 16 }}>While You&rsquo;re Here</p>
          <h2 className="serif reveal reveal-delay-1" style={{ ...h2, fontStyle: 'normal' }}>
            Worth a <em style={{ fontWeight: 300 }}>detour</em>
          </h2>
          <p className="reveal reveal-delay-2" style={{ maxWidth: 520, margin: '20px auto 0', fontSize: 15, lineHeight: 1.75, color: 'var(--umber)' }}>
            Umbria and neighboring Tuscany are worth a longer stay. A few favorites you can drive to:
          </p>
        </div>
        <div className="nearby-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {nearby.map((n) => (
            <div key={n.name} className="reveal" style={{ background: 'var(--parchment)', border: '0.5px solid var(--hairline)', padding: '0 0 24px', overflow: 'hidden' }}>
              <div style={{ padding: '28px 32px 0' }}>
                <h3 className="serif" style={{ fontSize: 28, margin: 0, fontWeight: 300, fontStyle: 'italic' }}>{n.name}</h3>
                <p className="small-caps" style={{ marginTop: 10, fontSize: 15, color: 'var(--espresso)', letterSpacing: '0.14em', fontVariantNumeric: 'lining-nums' }}>{n.drive}</p>
                <p style={{ marginTop: 14, fontSize: 14, lineHeight: 1.75, color: 'var(--umber)' }}>{n.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Travel questions (moved here from the FAQ) */}
      <div className="container-narrow" style={{ padding: '50px 32px 100px' }}>
        <div className="faq-section reveal">
          <p className="micro" style={{ marginBottom: 16 }}>Good to know</p>
          <h2>Travel questions</h2>

          <details className="qa">
            <summary>Which airport should I fly into?</summary>
            <div className="answer">
              <p><strong>{AIRPORT}</strong>. It&rsquo;s the closest large international airport: about 1&frac12; hours from {AIRPORT} to SPAO by car, or 2 hours from {AIRPORT} to Fabro-Ficulle station by train. <strong>Florence Airport (FLR)</strong> also works if you&rsquo;d like to start your trip there; it&rsquo;s about 2 to 2&frac12; hours from Florence Airport to Fabro-Ficulle station, by tram into Florence and then a direct train.</p>
            </div>
          </details>

          <details className="qa">
            <summary>Do I need to rent a car?</summary>
            <div className="answer">
              <p>A car is the easiest way to come and go. If you do rent, an <strong>International Driving Permit</strong> is required; get one from AAA before you leave. It&rsquo;s super easy, costs about $20, and takes less than 30 minutes at a branch. Bring your driver&rsquo;s license and they&rsquo;ll take your photo there. Book an automatic early, as most rentals in Italy are manual.</p>
              <p>If you don&rsquo;t rent a car, book a taxi from Fabro-Ficulle in advance. The numbers are above.</p>
            </div>
          </details>

          <details className="qa">
            <summary>Can I take the train?</summary>
            <div className="answer">
              <p>Yes, and we recommend it. Take the train to <strong>Fabro-Ficulle</strong> station, not Orvieto. Most apps will route you to Orvieto, but Fabro-Ficulle is closer to the villa and on the direct line from Rome and Florence.</p>
              <p>Staying at <strong>Fonteverde</strong>? Go to <strong>Chiusi-Chianciano Terme</strong> instead. It&rsquo;s the best station for the hotel, and taxis are easy to find there.</p>
              <p>Trains in Italy are easy to understand once you know the basics. See <em>How do trains work in Italy?</em> below for best practices, and schedule a taxi from the station in advance.</p>
            </div>
          </details>

          <details className="qa">
            <summary>How far is the venue from Rome, Naples, Florence and Milan?</summary>
            <div className="answer">
              <p>Times are approximate. Train times are from each city to Fabro-Ficulle station, plus a 20 to 25 minute drive from Fabro-Ficulle station to SPAO. Car times are from each city straight to SPAO.</p>
              <table className="dist">
                <tbody>
                  <tr><th>From</th><th>By train</th><th>By car</th></tr>
                  <tr><td>{AIRPORT}</td><td>2 hours, change at Roma Termini or Roma Tiburtina</td><td>About 1&frac12; hours (185 km)</td></tr>
                  <tr><td>Rome (Termini)</td><td>About 1 hour 10, direct Regionale</td><td>About 1 hour 15 (155 km)</td></tr>
                  <tr><td>Naples</td><td>2.5 to 3 hours, change at Roma Termini</td><td>About 3 hours (350 km)</td></tr>
                  <tr><td>Florence</td><td>About 1 hour 20, direct Regionale</td><td>About 1 hour 15 (150 km)</td></tr>
                  <tr><td>Milan</td><td>3.5 to 4.5 hours, change at Florence</td><td>About 4 hours (445 km)</td></tr>
                </tbody>
              </table>
            </div>
          </details>

          <details className="qa">
            <summary>How do trains work in Italy?</summary>
            <div className="answer">
              <p><strong>Types of train.</strong> <span className="phrase">Frecciarossa</span> and <span className="phrase">Frecciargento</span> are Trenitalia&rsquo;s high-speed trains between big cities, and <span className="phrase">Italo</span> is a private company running similar ones. <span className="phrase">Intercity</span> trains are slower and cheaper. <span className="phrase">Regionale</span> and <span className="phrase">Regionale Veloce</span> are the local trains, and these are the ones that stop at Fabro-Ficulle.</p>
              <p><strong>Buying tickets.</strong> Use <span className="phrase">trenitalia.com</span> or the Trenitalia app, or the machines at any station (they have an English option). Italo sells its own tickets at <span className="phrase">italotreno.com</span>. High-speed tickets come with a reserved seat and get cheaper the earlier you book. Regional tickets are a fixed price, so you can buy them the same day.</p>
              <p><strong>Validating.</strong> If you buy a regional ticket in the app, it&rsquo;s tied to the train you chose and validates itself at departure. If the app shows a check-in prompt, tap it before you board. If you buy a <strong>paper</strong> regional ticket, you must stamp it in the small green and white machine on the platform before boarding, or you&rsquo;ll be fined.</p>
              <p><strong>At the station.</strong> Your platform (<span className="phrase">binario</span>) appears on the departures board, usually 10 to 15 minutes before the train leaves. Match the train number on your ticket to the board. On high-speed trains, find your carriage (<span className="phrase">carrozza</span>) number on the ticket. Keep your ticket handy; the conductor checks it on board.</p>
              <p><strong>Strikes.</strong> Train strikes (<span className="phrase">sciopero</span>) happen and are announced in advance. If you&rsquo;re traveling on a strike day, check Trenitalia for which trains still run.</p>
            </div>
          </details>
        </div>
      </div>

      <div className="travel-close wedding-frame">
        <p className="wedding-subtitle">We can&rsquo;t wait to meet you here.</p>
        <Monogram size={50} />
        <a href="/faq/" className="ink-link">Read the guest Q&amp;A</a>
      </div>

      <style>{`
        @media (max-width: 760px) {
          .mode-head { margin-bottom: 4px; }
          .mode-row { grid-template-columns: 1fr !important; gap: 12px !important; }
          .nearby-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────
   StaySection — invitation-code lookup: villa room, or Fonteverde
─────────────────────────────────────────────────────────────────*/
const ordinal = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
// "2027-06-01" → "Tuesday, June 1st"
const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-US', { weekday: 'long' }) + ', ' + d.toLocaleDateString('en-US', { month: 'long' }) + ' ' + ordinal(d.getDate());
};

const CONTACT_EMAIL = 'samanthaanddevin2027@gmail.com';
// The Fonteverde discount code is NOT stored here (this repo and its JS are public). The lookup
// returns it as data.discount_code, only for off-site guests; it lives in public.private_settings.
const FONTEVERDE_URL = 'https://www.fonteverdespa.com/en/';

/* Top-of-result checklist so on-site guests can't miss the two required steps. */
function RequiredSteps({ data, passports }) {
  const paid = !!data.paid;
  const hasPassports = passports.length > 0;
  const status = (done, text) => (
    <span className="micro" style={{ display: 'inline-block', padding: '5px 10px', border: '0.5px solid var(--espresso)', background: done ? 'transparent' : 'var(--espresso)', color: done ? 'var(--espresso)' : 'var(--parchment)', whiteSpace: 'nowrap', fontVariantNumeric: 'lining-nums' }}>
      {text}
    </span>
  );
  // done: hides the link and switches the badge to outlined. badge: the badge text.
  const item = (n, title, body, done, badge, href, cta) => (
    <li style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 16px', padding: '20px 0', borderTop: n === 1 ? 'none' : '0.5px solid var(--hairline)' }}>
      <span className="serif-italic" style={{ fontSize: 30, lineHeight: 1, color: 'var(--espresso)', gridRow: 'span 2' }}>{n}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px' }}>
        <span className="serif-italic" style={{ fontSize: 24, color: 'var(--espresso)', lineHeight: 1.2 }}>{title}</span>
        {status(done, badge)}
      </div>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--umber)' }}>
        {body}{' '}
        {!done && <a href={href} style={{ color: 'var(--espresso)', borderBottom: '0.5px solid var(--travertine)', whiteSpace: 'nowrap' }}>{cta} &darr;</a>}
      </p>
    </li>
  );
  return (
    <div style={{ marginTop: 32, padding: 'clamp(22px, 4vw, 32px)', border: '1px solid var(--espresso)', background: 'rgb(255 252 245 / 55%)', maxWidth: 640 }}>
      <p className="micro" style={{ marginBottom: 8 }}>Before you arrive</p>
      <h3 className="serif-italic" style={{ fontSize: 30, margin: 0, color: 'var(--espresso)', lineHeight: 1.15 }}>Two things are required to hold your room</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(16px, 3vw, 24px)', marginTop: 20, paddingTop: 20, borderTop: '0.5px solid var(--hairline)' }}>
        <div aria-hidden="true" style={{ flex: 'none', width: 78, textAlign: 'center', border: '0.5px solid var(--espresso)', padding: '8px 0 9px', fontVariantNumeric: 'lining-nums' }}>
          <span className="micro" style={{ display: 'block', color: 'var(--espresso)' }}>March</span>
          <span className="serif-italic" style={{ display: 'block', fontSize: 40, lineHeight: 1, color: 'var(--espresso)', margin: '2px 0' }}>1</span>
          <span className="micro" style={{ display: 'block' }}>2027</span>
        </div>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'var(--umber)' }}>
          <span style={{ color: 'var(--espresso)' }}>Please complete both by March 1st, 2027.</span>{' '}
          Rooms still missing a payment or a passport after that date are forfeited.
        </p>
      </div>
      <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
        {item(1, 'Pay for your room', paid ? 'Thank you, your payment is in.' : 'Your room at the villa is confirmed once it\u2019s paid.', paid, paid ? 'Paid' : 'Due March 1', '#stay-payment', 'Pay now')}
        {item(2, 'Upload a passport for each guest', 'The villa\u2019s front desk requires passport information for everyone staying on site.' + (hasPassports ? ' Received so far: ' + passports.join(', ') + '. Add anyone still missing.' : ''), false, hasPassports ? passports.length + ' received' : 'Due March 1', '#stay-passport', hasPassports ? 'Add another' : 'Upload passports')}
      </ol>
    </div>
  );
}

/* Room payment for on-site guests. The link is a PayPal invoice link pasted in Admin, used as is. */
function RoomPayment({ data }) {
  if (!data.room_price && !data.payment_url) return null;
  const href = data.payment_url || null;
  return (
    <div id="stay-payment" style={{ marginTop: 36, padding: 'clamp(24px, 4vw, 36px)', border: '0.5px solid var(--hairline)', background: 'rgba(200, 184, 154, 0.16)', scrollMarginTop: 24 }}>
      <p className="micro" style={{ marginBottom: 10 }}>Step 1 · Due March 1st · Your room</p>
      {data.room_price && (
        <p className="serif-italic" style={{ fontSize: 34, margin: 0, color: 'var(--espresso)', lineHeight: 1.1 }}>{data.room_price}</p>
      )}
      {data.paid ? (
        <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.7, color: 'var(--espresso)', fontWeight: 500 }}>Paid. Thank you!</p>
      ) : href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="small-caps" style={{ display: 'inline-block', marginTop: 20, background: 'var(--espresso)', color: 'var(--parchment)', padding: '14px 32px', letterSpacing: '0.28em' }}>
          Pay for your room &rarr;
        </a>
      ) : (
        <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.7, color: 'var(--umber)' }}>Payment details are coming soon.</p>
      )}
      <p style={{ margin: '16px 0 0', fontSize: 13, lineHeight: 1.7, color: 'var(--umber)', maxWidth: 520 }}>
        This covers your stay for the wedding nights. Payment is non-refundable.
      </p>
    </div>
  );
}

/* Passport photo upload for on-site guests: one file per person, sent to a private bucket. */
function PassportUpload({ code, names, setNames }) {
  const [name, setName] = useState2('');
  const [file, setFile] = useState2(null);
  const [state, setState] = useState2('idle'); // idle | sending | done | error
  const [msg, setMsg] = useState2('');
  const fileRef = useRef2(null);

  const send = async () => {
    if (!name.trim() || !file) return;
    if (file.size > 10 * 1024 * 1024) { setState('error'); setMsg('That file is over 10 MB. Please choose a smaller photo.'); return; }
    setState('sending'); setMsg('');
    try {
      const body = new FormData();
      body.append('code', code);
      body.append('guest_name', name.trim());
      body.append('file', file);
      const res = await fetch(SB_URL + '/functions/v1/upload-passport', {
        method: 'POST', headers: { apikey: SB_KEY }, body,
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'Something went wrong, please try again.');
      setNames((n) => [...n, name.trim()]);
      setName(''); setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setState('done');
    } catch (e) { setState('error'); setMsg(e.message || 'Something went wrong, please try again.'); }
  };

  const busy = state === 'sending';
  const ready = name.trim() && file && !busy;
  return (
    <div id="stay-passport" style={{ marginTop: 36, paddingTop: 32, borderTop: '0.5px solid var(--hairline)', scrollMarginTop: 24 }}>
      <p className="micro" style={{ marginBottom: 10 }}>Step 2 · Due March 1st · For the front desk</p>
      <h3 className="serif-italic" style={{ fontSize: 28, margin: 0, color: 'var(--espresso)', lineHeight: 1.15 }}>Passport information</h3>
      <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 560 }}>
        The villa&rsquo;s front desk <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>requires</strong> passport information for every guest staying on site. Please upload a clear photo of the
        photo page of each person&rsquo;s passport, <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>one upload per person</strong>.
        It is stored privately and only shared with the front desk.
      </p>

      {names.length > 0 && (
        <p style={{ marginTop: 16, fontSize: 15, lineHeight: 1.7, color: 'var(--espresso)' }}>
          <strong style={{ fontWeight: 500 }}>Received: </strong>{names.join(', ')}
        </p>
      )}

      <div style={{ marginTop: 22, display: 'grid', gap: 20, maxWidth: 460 }}>
        <label style={{ display: 'block' }}>
          <span className="micro" style={{ display: 'block', marginBottom: 8 }}>Name on the passport</span>
          <input type="text" value={name} onChange={(e) => { setName(e.target.value); setState('idle'); }} placeholder="Full name" style={inputStyle} />
        </label>
        <label style={{ display: 'block' }}>
          <span className="micro" style={{ display: 'block', marginBottom: 8 }}>Photo of the passport photo page</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/heif,application/pdf"
            onChange={(e) => { setFile(e.target.files[0] || null); setState('idle'); }}
            style={{ fontFamily: 'EB Garamond, serif', fontSize: 14, color: 'var(--espresso)', maxWidth: '100%' }}
          />
        </label>
      </div>
      {state === 'error' && <p style={{ marginTop: 12, fontSize: 13, lineHeight: 1.6, color: '#9B3A3A' }}>{msg}</p>}
      {state === 'done' && <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.6, color: 'var(--espresso)' }}>Got it, thank you. Add the next person, if there is one.</p>}
      <button
        onClick={send}
        disabled={!ready}
        className="small-caps"
        style={{
          marginTop: 22, background: 'var(--espresso)', color: 'var(--parchment)', border: 'none',
          padding: '14px 32px', letterSpacing: '0.28em',
          opacity: ready ? 1 : 0.5, cursor: ready ? 'pointer' : 'not-allowed',
        }}
      >
        {busy ? 'Uploading…' : 'Upload passport →'}
      </button>
    </div>
  );
}

/* Shown on the Stay page and the RSVP form: guests without a passport need to apply early. */
function PassportNotice({ newTab }) {
  // In the RSVP form the link opens a new tab, so a half-filled reply isn't lost.
  const tab = newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <aside className="passport-notice">
      <p className="wedding-eyebrow">Passport required</p>
      <p>A passport is required to enter Italy. If you plan on joining us and don&rsquo;t have one yet, please apply as soon as possible, as it can take at least three months to arrive.</p>
      <p><a className="ink-link" href="/faq/#passport" {...tab}>How to get a passport</a></p>
    </aside>
  );
}

function StaySection({ lookupOpen }) {
  return (
    <section id="stay" className="stay-page wedding-frame">
      <header className="wedding-intro">
        <p className="wedding-eyebrow">Umbria, Italia / June 1–4, 2027</p>
        <h1 className="wedding-display">Make yourself at home.</h1>
        <p className="wedding-subtitle">A little place in the Italian countryside.</p>
      </header>

      {lookupOpen ? (
        <StayLookup />
      ) : (
        <div className="stay-envelope-closed">
          <img src="/palazzo/stay-envelope-closed.jpg" alt="" width="1542" height="888" />
          <p>Coming Soon</p>
        </div>
      )}

      <div className="stay-dates">
        <div>
          <span className="wedding-eyebrow">SPAO · on site</span>
          <em>Check-in June 1 · 2–5 PM</em>
          <em>Check-out June 4 · by 11 AM</em>
        </div>
        <div>
          <span className="wedding-eyebrow">Fonteverde · off site</span>
          <em>Check-in from 3 PM</em>
          <em>Check-out by 12 PM</em>
        </div>
      </div>

      <PassportNotice />
    </section>
  );
}

/* RSVPs aren't tied to invitation codes, so "already replied" is remembered per browser:
   set when an RSVP is sent from here, or when the guest says they replied on another device. */
const RSVP_SENT_KEY = 'wedding_rsvp_sent';
const RSVP_NUDGE_SNOOZE_KEY = 'wedding_rsvp_nudge_snoozed'; // "Not now": quiet for the rest of the visit
const hasReplied = () => { try { return localStorage.getItem(RSVP_SENT_KEY) === '1'; } catch (e) { return false; } };
const markReplied = () => { try { localStorage.setItem(RSVP_SENT_KEY, '1'); } catch (e) {} };

/* Small pop-up after a stay lookup, for guests who haven't replied yet. */
function RSVPNudge({ show }) {
  const openRSVP = useRSVP();
  const dialog = useRef2(null);

  useEffect2(() => {
    if (!show || hasReplied()) return;
    try { if (sessionStorage.getItem(RSVP_NUDGE_SNOOZE_KEY) === '1') return; } catch (e) {}
    // A moment after the result appears, so the guest sees their stay first.
    const timer = setTimeout(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal(); }, 900);
    return () => clearTimeout(timer);
  }, [show]);

  const close = (snooze) => {
    if (snooze) { try { sessionStorage.setItem(RSVP_NUDGE_SNOOZE_KEY, '1'); } catch (e) {} }
    dialog.current.close();
  };

  return (
    <dialog
      ref={dialog}
      className="reply-dialog rsvp-nudge"
      aria-labelledby="rsvp-nudge-title"
      onCancel={() => close(true)}
      onClick={(event) => { if (event.target === event.currentTarget) close(true); }}
    >
      <div className="rsvp-nudge-paper">
        <button type="button" aria-label="Close" className="reply-close" onClick={() => close(true)}>×</button>
        <h2 id="rsvp-nudge-title">Have you replied yet?</h2>
        <p>Please RSVP by <strong>January 15, 2027</strong> so we can plan for you.</p>
        <div className="rsvp-nudge-actions">
          <button type="button" className="ink-link" onClick={() => { close(true); openRSVP(); }}>RSVP now</button>
          <button type="button" className="ink-link" onClick={() => { markReplied(); close(false); }}>I&rsquo;ve already replied</button>
        </div>
      </div>
    </dialog>
  );
}

function StayLookup() {
  const [code, setCode] = useState2('');
  const [state, setState] = useState2('idle'); // idle | loading | found | not_found | error
  const [data, setData] = useState2(null);
  const [passports, setPassports] = useState2([]);
  const result = useRef2(null);

  useEffect2(() => {
    if (state === 'found') result.current.focus();
  }, [state]);

  const lookup = async () => {
    const trimmed = code.trim();
    if (!trimmed || state === 'loading') return;
    setState('loading');
    try {
      // Send along the name typed at the site gate so Admin can see who looked up which code.
      let visitor = '';
      try { visitor = localStorage.getItem('wedding_visitor_name') || ''; } catch (e) {}
      const call = (args) => fetch(SB_URL + '/rest/v1/rpc/lookup_accommodation', {
        method: 'POST', headers: sbHeaders, body: JSON.stringify(args),
      });
      let res = await call({ guest_code: trimmed, visitor_name: visitor });
      if (res.status === 404) res = await call({ guest_code: trimmed }); // database not yet updated to accept the name
      if (!res.ok) throw new Error('Accommodation lookup failed');
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) { setData(rows[0]); setPassports(rows[0].passports || []); setState('found'); }
      else setState('not_found');
    } catch (e) { setState('error'); }
  };

  const onSite = data && data.accommodation_type === 'villa';
  const label = { display: 'block', marginBottom: 6 };
  const row = { marginTop: 22 };

  return (
    <>
      {state !== 'found' && (
        <>
          <div className="stay-envelope">
            <form className="stay-letter" onSubmit={(event) => { event.preventDefault(); lookup(); }}>
              <h2 className="wedding-eyebrow">Your stay</h2>
              <p>Enter the code from your invitation to see your accommodation details.</p>
              <label htmlFor="stay-code" className="wedding-eyebrow">Invitation code</label>
              <input
                id="stay-code"
                type="text"
                value={code}
                onChange={(event) => { setCode(event.target.value); setState('idle'); }}
                placeholder="Enter your code"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                disabled={state === 'loading'}
                className="letter-input"
              />
              <button type="submit" className="ink-link" disabled={state === 'loading' || !code.trim()}>
                {state === 'loading' ? 'Looking up…' : 'Reveal your stay'}
              </button>
              <div className="stay-status" aria-live="polite">
                {state === 'not_found' && 'Code not found. Double-check your invitation and try again.'}
                {state === 'error' && 'Something went wrong. Please try again.'}
              </div>
            </form>
          </div>
          <p className="stay-help"><em>Can&rsquo;t find your code?</em><br />
            <a className="ink-link" href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
          </p>
        </>
      )}

      {state === 'found' && data && (
        <div className="stay-result" ref={result} tabIndex={-1}>
          <p className="micro" style={{ marginBottom: 10 }}>{data.guest_name}</p>
          {onSite ? (
            <>
              <h2 className="serif-italic" style={{ fontSize: 'clamp(30px, 4vw, 44px)', margin: 0, color: 'var(--espresso)', lineHeight: 1.1 }}>
                You&rsquo;re staying at the villa
              </h2>
              <p style={{ marginTop: 18, fontSize: 16, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 560 }}>
                We&rsquo;ve set aside a room for you at {data.property_name || 'San Pietro Aquaeortus'}. Check-in is 2–5 PM on Tuesday, June 1st; please try your best to arrive in that window.
              </p>
              <RequiredSteps data={data} passports={passports} />
              <div style={{ marginTop: 32, padding: '28px 0', borderTop: '0.5px solid var(--hairline)', borderBottom: '0.5px solid var(--hairline)', display: 'grid', gap: 18 }}>
                {data.room_detail && (
                  <div><span className="micro" style={label}>Room</span><span className="serif-italic" style={{ fontSize: 24 }}>{data.room_detail}</span></div>
                )}
                {data.sharing_with && (
                  <div><span className="micro" style={label}>Sharing with</span><span className="serif-italic" style={{ fontSize: 24 }}>{data.sharing_with}</span></div>
                )}
                {(data.check_in || data.check_out) && (
                  <div>
                    <span className="micro" style={label}>Dates</span>
                    <span className="serif-italic" style={{ fontSize: 24 }}>
                      {fmtDate(data.check_in)}{data.check_in && data.check_out ? ' to ' : ''}{fmtDate(data.check_out)}
                    </span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="serif-italic" style={{ fontSize: 'clamp(30px, 4vw, 44px)', margin: 0, color: 'var(--espresso)', lineHeight: 1.1 }}>
                We recommend Fonteverde
              </h2>
              <p style={{ marginTop: 18, fontSize: 16, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 560 }}>
                Rooms at the villa are limited, so for you we recommend <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>Fonteverde</strong>,
                a thermal spa resort in San Casciano dei Bagni, just over the Tuscan border. It&rsquo;s about 13 km from SPAO,
                roughly a 20 minute drive from SPAO to Fonteverde, set in the secluded, calm Tuscan hills.
              </p>
              {data.discount_code ? (
                <div style={{ marginTop: 24, padding: '22px 24px', border: '0.5px solid var(--hairline)', background: 'rgb(255 252 245 / 45%)', maxWidth: 560 }}>
                  <span className="micro" style={{ display: 'block', marginBottom: 8, fontVariantNumeric: 'lining-nums' }}>Your 15% discount code</span>
                  <span className="serif-italic" style={{ display: 'block', fontSize: 30, color: 'var(--espresso)', letterSpacing: '0.06em' }}>{data.discount_code}</span>
                  <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.8, color: 'var(--umber)' }}>
                    Enter it when you book at <a href={FONTEVERDE_URL} target="_blank" rel="noopener noreferrer" style={{ borderBottom: '0.5px solid var(--travertine)' }}>fonteverdespa.com</a> for
                    15% off your stay from June 1st to 4th, 2027. The discount is available until <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>April 30th, 2027</strong>, or
                    until rooms run out, so book early. You&rsquo;re also free to stay wherever you would like.
                  </p>
                </div>
              ) : (
                <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 560 }}>
                  We have a <strong style={{ fontWeight: 500, color: 'var(--espresso)' }}>15% discount code</strong> for this location, but you are free to stay wherever you would like.
                  The code is coming soon; check back here before you book.
                </p>
              )}
              <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.8, color: 'var(--umber)', maxWidth: 560 }}>
                Book directly with the hotel. Località Terme 1, 53040 San Casciano dei Bagni (SI) · <a href="tel:+39057857241" style={{ borderBottom: '0.5px solid var(--travertine)' }}>+39 0578 57241</a>
              </p>
              <a
                href={data.booking_url || FONTEVERDE_URL}
                target="_blank" rel="noopener noreferrer"
                className="small-caps"
                style={{ display: 'inline-block', marginTop: 28, background: 'var(--espresso)', color: 'var(--parchment)', padding: '14px 32px', letterSpacing: '0.28em' }}
              >
                Fonteverde &rarr;
              </a>
            </>
          )}
          {data.notes && (
            <p style={{ ...row, fontSize: 15, lineHeight: 1.75, color: 'var(--umber)', maxWidth: 560 }}>{data.notes}</p>
          )}
          {onSite && <RoomPayment data={data} />}
          {onSite && <PassportUpload code={data.code} names={passports} setNames={setPassports} />}
          {onSite && data.booking_url && (
            <a href={data.booking_url} target="_blank" rel="noopener noreferrer" className="small-caps" style={{ display: 'inline-block', marginTop: 24, borderBottom: '0.5px solid var(--travertine)', paddingBottom: 6 }}>
              Details &rarr;
            </a>
          )}
          <RSVPNudge show={state === 'found'} />
          <button
            onClick={() => { setState('idle'); setCode(''); setData(null); }}
            className="small-caps"
            style={{ display: 'block', marginTop: 28, background: 'transparent', border: 'none', color: 'var(--umber)', letterSpacing: '0.2em', padding: 0, cursor: 'pointer', fontSize: 10 }}
          >
            Use a different code
          </button>
        </div>
      )}
    </>
  );
}

function RSVPModal({ open, onClose }) {
  const blank = { name: '', email: '', attending: null, diet: '', song: '', message: '' };
  const [data, setData] = useState2(blank);
  const [step, setStep] = useState2(0);
  const [submitted, setSubmitted] = useState2(false);
  const [submitting, setSubmitting] = useState2(false);
  const [submitError, setSubmitError] = useState2(null);
  const dialog = useRef2(null);
  const heading = useRef2(null);

  useEffect2(() => {
    const panel = dialog.current;
    if (!open) {
      if (panel.open) panel.close();
      return;
    }

    if (submitted) setData(blank);
    setStep(0);
    setSubmitted(false);
    setSubmitError(null);

    const show = () => {
      if (!panel.open) panel.showModal();
    };
    if (document.documentElement.classList.contains('gate-unlocked')) show();
    else document.addEventListener('gate:unlocked', show, { once: true });
    return () => document.removeEventListener('gate:unlocked', show);
  }, [open]);

  useEffect2(() => {
    if (dialog.current.open && (step > 0 || submitted)) heading.current.focus();
  }, [step, submitted]);

  const setField = (key, value) => setData((previous) => ({ ...previous, [key]: value }));
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim());
  const canContinue = data.name.trim() && emailValid && data.attending;
  const attending = data.attending === 'yes';

  const submit = async () => {
    if (submitting || !canContinue) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      // The name typed at the site gate, so Admin can see who sent this RSVP.
      let visitor = '';
      try { visitor = (localStorage.getItem('wedding_visitor_name') || '').trim().slice(0, 80); } catch (e) {}
      const res = await fetch(SB_URL + '/rest/v1/rsvps', {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'return=minimal' },
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim(),
          attending: data.attending,
          diet: attending ? data.diet.trim() || null : null,
          song: attending ? data.song.trim() || null : null,
          message: data.message.trim() || null,
          visitor_name: visitor || null,
        }),
      });
      if (!res.ok) throw new Error('RSVP submission failed');
      markReplied();
      setSubmitted(true);
    } catch (error) {
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  function advance(event) {
    event.preventDefault();
    if (step === 0 && canContinue) setStep(attending ? 1 : 2);
    if (step === 1) setStep(2);
    if (step === 2) submit();
  }

  return (
    <dialog
      ref={dialog}
      className="reply-dialog"
      aria-labelledby="reply-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="reply-layout">
        <div className="reply-art" aria-hidden="true"></div>
        <div className="reply-paper">
          <div className="reply-tools">
            {!submitted && (
              <p>Step {step === 0 ? 1 : (attending ? step + 1 : 2)} of {data.attending === 'no' ? 2 : 3}</p>
            )}
            <button type="button" aria-label="Close RSVP" className="reply-close" onClick={onClose} disabled={submitting}>×</button>
          </div>

          {submitted ? (
            <div className="reply-success">
              <Monogram size={68} />
              <h2 id="reply-title" ref={heading} tabIndex={-1}>
                {attending ? 'We can’t wait to see you.' : 'We’ll miss you dearly.'}
              </h2>
              <p>{attending ? 'A confirmation is on its way to your inbox. See you in June.' : 'Thank you for letting us know.'}</p>
              <button type="button" className="ink-link" onClick={onClose}>Close</button>
            </div>
          ) : (
            <>
              <h2 id="reply-title" className="wedding-display" ref={heading} tabIndex={-1}>Kindly reply</h2>
              <p className="reply-deadline">by January 15, 2027</p>

              <form className="reply-form" onSubmit={advance}>
                {step === 0 && (
                  <>
                    <label className="reply-field">
                      Invited guests
                      <textarea className="letter-input" value={data.name} onChange={(event) => setField('name', event.target.value)} rows={1} required aria-describedby="reply-name-hint" />
                      <small id="reply-name-hint">As listed on your invitation.</small>
                    </label>
                    <label className="reply-field">
                      Email address
                      <input className="letter-input" type="email" value={data.email} onChange={(event) => setField('email', event.target.value)} autoComplete="email" required aria-describedby="reply-email-hint" />
                      <small id="reply-email-hint">For your confirmation.</small>
                    </label>
                    <fieldset className="reply-attendance">
                      <legend>Will you be joining us?</legend>
                      <label><input type="radio" name="attending" checked={attending} onChange={() => setField('attending', 'yes')} />Joyfully, yes</label>
                      <label><input type="radio" name="attending" checked={data.attending === 'no'} onChange={() => setField('attending', 'no')} />Regretfully, no</label>
                    </fieldset>
                    <PassportNotice newTab />
                  </>
                )}

                {step === 1 && (
                  <>
                    <label className="reply-field">
                      Dietary restrictions
                      <textarea className="letter-input" value={data.diet} onChange={(event) => setField('diet', event.target.value)} rows={3} placeholder="Maria: gluten free. John: allergic to shellfish." aria-describedby="reply-diet-hint" />
                      <small id="reply-diet-hint">Please list restrictions by guest name.</small>
                    </label>
                    <label className="reply-field">
                      A song to fill the dance floor
                      <input className="letter-input" value={data.song} onChange={(event) => setField('song', event.target.value)} placeholder="Artist, title" />
                    </label>
                  </>
                )}

                {step === 2 && (
                  <>
                    <label className="reply-field">
                      A note for the couple (optional)
                      <textarea className="letter-input" value={data.message} onChange={(event) => setField('message', event.target.value)} rows={4} placeholder="Anything you’d like us to know…" />
                    </label>
                    <div className="reply-summary">
                      <p className="wedding-eyebrow">Your reply</p>
                      <p><em>{data.name.trim()}</em> · {attending ? 'joining us' : 'unable to join'}</p>
                    </div>
                    {submitError && <p className="reply-error" role="alert">{submitError}</p>}
                  </>
                )}

                <div className="reply-actions">
                  {step > 0 && (
                    <button type="button" className="ink-link" disabled={submitting} onClick={() => setStep(step === 2 && attending ? 1 : 0)}>Back</button>
                  )}
                  <button type="submit" className="ink-link" disabled={submitting || (step === 0 && !canContinue)}>
                    {step === 2 ? (submitting ? 'Sending…' : 'Send reply') : 'Continue'}
                  </button>
                </div>
              </form>

              <p className="reply-signature">With love,<br />Samantha &amp; Devin</p>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

const inputStyle = {
  width: '100%',
  padding: '14px 0',
  background: 'transparent',
  border: 'none',
  borderBottom: '0.5px solid var(--hairline)',
  fontFamily: 'Cormorant Garamond, serif',
  fontSize: 22,
  fontStyle: 'italic',
  fontWeight: 300,
  color: 'var(--espresso)',
  outline: 'none',
};

function Footer({ onRSVP }) {
  return (
    <footer className="wedding-footer">
      <div className="wedding-frame">
        <p className="footer-signature">With love, Samantha &amp; Devin</p>
        <p className="wedding-eyebrow">June 1–4, 2027 · Umbria, Italia</p>
        <nav aria-label="Wedding footer" className="wedding-link-row">
          {weddingLinks.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          <button type="button" className="ink-link" onClick={onRSVP}>RSVP</button>
        </nav>
      </div>
    </footer>
  );
}
