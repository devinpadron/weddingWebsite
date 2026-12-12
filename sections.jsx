const { useState, useEffect, useRef } = React;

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

const weddingLinks = [
  { href: '/', label: 'Home' },
  { href: '/schedule/', label: 'Schedule' },
  { href: '/travel/', label: 'Travel' },
  { href: '/stay/', label: 'Stay' },
  { href: '/faq/', label: 'Q&A' },
];

function Nav({ onRSVP }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);
  const pathname = window.location.pathname.replace(/index\.html$/, '');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the full-screen mobile menu is open, stop the page behind it from scrolling.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    const closeOnDesktop = () => { if (window.innerWidth > 650) setOpen(false); };
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('resize', closeOnDesktop);
    };
  }, [open]);

  return (
    <header
      className="wedding-header"
      data-solid={scrolled || open}
      data-menu-open={open}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          menuButton.current.focus();
        }
      }}
    >
      <div className="wedding-frame nav-row">
        <a href="/" className="nav-home" aria-label="Samantha and Devin, home">
          <Monogram size={44} />
        </a>
        <button
          ref={menuButton}
          type="button"
          className="nav-menu"
          aria-expanded={open}
          aria-controls="wedding-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close menu' : 'Menu'}
        </button>
        <nav id="wedding-nav" aria-label="Wedding" data-open={open}>
          {weddingLinks.map(({ href, label }) => (
            <a key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="nav-reply">
          <button
            type="button"
            className="nav-rsvp"
            onClick={() => { setOpen(false); onRSVP(); }}
          >
            RSVP
          </button>
          <span className="nav-rsvp-by">
            <span className="long">by January 15, 2027</span>
            <span className="short" aria-hidden="true">by Jan 15, 2027</span>
          </span>
        </div>
      </div>
    </header>
  );
}
