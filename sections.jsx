// Wedding homepage — section components
// All components attached to window for cross-file use.

const { useState, useEffect, useRef, useCallback } = React;

/* ────────────────────────────────────────────────────────────────
   useReveal — IntersectionObserver hook for scroll-in animations
─────────────────────────────────────────────────────────────────*/
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold }
    );
    el.querySelectorAll('.reveal').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

/* ────────────────────────────────────────────────────────────────
   Monogram — the calligraphic SD mark (palazzo/monogram.png as a mask,
   so it inherits `color`). `size` is its height in px.
─────────────────────────────────────────────────────────────────*/
function Monogram({ size, color = 'var(--espresso)' }) {
  return <span role="img" aria-label="S and D" className="mono-mark" style={{ height: size, color }}></span>;
}

/* ────────────────────────────────────────────────────────────────
   Nav — links centred, RSVP at the right; clear over the hero,
   paper once scrolled. Opens a drawer on mobile.
─────────────────────────────────────────────────────────────────*/
function Nav({ monogram, onRSVP, solid = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSolid = solid || scrolled;
  const ink = isSolid ? 'var(--espresso)' : '#F6EEDD';

  const links = [
    { href: '/', label: 'Home' },
    { href: '/schedule/', label: 'Schedule' },
    { href: '/travel/', label: 'Travel' },
    { href: '/stay/', label: 'Stay' },
    { href: '/faq/', label: 'FAQ' },
  ];

  return (
    <>
    <header
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 210,
        color: ink,
        background: isSolid
          ? 'color-mix(in srgb, var(--parchment) 93%, transparent)'
          : 'linear-gradient(to bottom, rgba(34,18,8,0.42) 0%, rgba(34,18,8,0.18) 60%, rgba(34,18,8,0) 100%)',
        backdropFilter: isSolid ? 'saturate(140%) blur(14px)' : 'none',
        WebkitBackdropFilter: isSolid ? 'saturate(140%) blur(14px)' : 'none',
        boxShadow: isSolid ? '0 0.5px 0 var(--hairline)' : 'none',
        paddingBottom: isSolid ? 0 : 30,
        transition: 'background 0.4s ease, box-shadow 0.4s ease, padding 0.4s ease, color 0.4s ease',
      }}
    >
      <div
        className="container nav-row"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          padding: isSolid ? '10px 32px' : '24px 32px',
          transition: 'padding 0.4s ease',
        }}
      >
        <a href="/" aria-label="Samantha and Devin, home" className="nav-home" style={{ justifySelf: 'start', lineHeight: 0, opacity: isSolid ? 1 : 0, pointerEvents: isSolid ? 'auto' : 'none', transition: 'opacity 0.4s ease' }} tabIndex={isSolid ? 0 : -1}>
          <Monogram size={42} color="currentColor" />
        </a>

        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 'clamp(26px, 4vw, 52px)' }}>
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">{l.label}</a>
          ))}
        </nav>

        <button onClick={onRSVP} className="nav-link desktop-nav" style={{ justifySelf: 'end', color: 'inherit', letterSpacing: '0.2em' }}>
          RSVP
        </button>

        {/* Mobile burger */}
        <button
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="mobile-burger"
          style={{ display: 'none', justifySelf: 'end', gridColumn: 3, background: 'transparent', border: 'none', padding: 8, color: 'inherit' }}
        >
          <span style={{ display: 'block', width: 24, height: 1, background: 'currentColor', marginBottom: 7 }}></span>
          <span style={{ display: 'block', width: 24, height: 1, background: 'currentColor' }}></span>
        </button>
      </div>

      <style>{`
        @media (max-width: 840px) {
          .desktop-nav { display: none !important; }
          .mobile-burger { display: block !important; }
          .nav-row { padding-left: 22px !important; padding-right: 22px !important; }
        }
      `}</style>
    </header>
      {/* Mobile drawer */}
      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'var(--parchment)',
            zIndex: 260, padding: '22px 22px',
            display: 'flex', flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Monogram size={48} />
            <button
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              style={{ background: 'transparent', border: 'none', fontSize: 30, lineHeight: 1, color: 'var(--espresso)' }}
            >
              ×
            </button>
          </div>
          <nav style={{ marginTop: 52, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="serif-italic"
                style={{ fontSize: 34, color: 'var(--espresso)' }}
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => { setOpen(false); onRSVP(); }}
              className="small-caps"
              style={{
                marginTop: 24,
                background: 'var(--espresso)',
                color: 'var(--parchment)',
                border: 'none',
                padding: '16px 22px',
                letterSpacing: '0.28em',
                alignSelf: 'stretch',
              }}
            >
              RSVP
            </button>
          </nav>
        </div>
      )}
    </>
  );
}

/* ────────────────────────────────────────────────────────────────
   Hero — the palazzo doors, standing open (palazzo/hero.jpg, generated),
   with the names written across them.
─────────────────────────────────────────────────────────────────*/
function Hero({ heroCrop }) {
  const imgRef = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const el = imgRef.current;
      if (!el) return;
      el.style.transform = `translate3d(0, ${window.scrollY * 0.25}px, 0) scale(1.06)`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const heights = { tall: '100vh', standard: '78vh', wide: '64vh' };
  const heightVal = heights[heroCrop] || '100vh';

  return (
    <section id="top" className="hero" style={{ position: 'relative', height: heightVal, minHeight: 600, overflow: 'hidden', background: '#5B4636' }}>
      <div ref={imgRef} style={{ position: 'absolute', inset: '-6% -3% -6% -3%', willChange: 'transform' }}>
        <img className="hero-photo" src="palazzo/hero.jpg" alt="Tall wooden doors standing open onto a sunlit stone courtyard" />
      </div>

      {/* Scrim: warm shade behind the names so cream ink holds on both wood and stone */}
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `
            radial-gradient(75% 38% at 50% 50%, rgba(40,22,10,0.50) 0%, rgba(40,22,10,0.22) 60%, transparent 100%),
            linear-gradient(180deg, rgba(40,22,10,0.30) 0%, rgba(40,22,10,0.12) 30%, rgba(40,22,10,0.16) 70%, rgba(40,22,10,0.50) 100%)
          `,
        }}
      ></div>

      <div className="hero-stack hero-text reveal">
        <Monogram color="currentColor" />
        <h1 className="hero-names">
          <span className="first">Samantha</span>
          <span className="amp">&amp;</span>
          <span>Devin</span>
        </h1>
        <p className="hero-where">Umbria, Italia</p>
        <p className="hero-when">June 1–4, 2027</p>
      </div>

      <p className="hero-tagline hero-text reveal">Together, in Italy.</p>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────
   InvitationNote — the engraved card beneath the hero
─────────────────────────────────────────────────────────────────*/
function InvitationNote() {
  const ref = useReveal();
  return (
    <section ref={ref} className="invitation">
      <div className="invite-card reveal">
        <span className="invite-corner tl" aria-hidden="true"></span>
        <span className="invite-corner tr" aria-hidden="true"></span>
        <span className="invite-corner bl" aria-hidden="true"></span>
        <span className="invite-corner br" aria-hidden="true"></span>

        <p className="invite-caps">With our favorite people,</p>
        <p className="invite-line">in our favorite place.</p>
        <p className="invite-caps body">
          Please join us for a few days of celebration<br /> in the Umbrian countryside.
        </p>
        <p className="invite-caps date">June 1–4, 2027</p>
        <a className="invite-link" href="/schedule/">The weekend</a>

        <span className="invite-mark"><Monogram /></span>
      </div>
    </section>
  );
}

Object.assign(window, {
  useReveal,
  Monogram,
  Nav,
  Hero,
  InvitationNote,
});
