const RSVPContext = React.createContext(() => {});

function useRSVP() {
  return React.useContext(RSVPContext);
}

function useRSVPOpen() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const show = () => setOpen(true);
    const wantsReply = new URLSearchParams(window.location.search).get('rsvp') === '1'
      || window.location.hash === '#rsvp';
    if (wantsReply) show();
    window.addEventListener('open-rsvp', show);
    return () => window.removeEventListener('open-rsvp', show);
  }, []);
  return [open, setOpen];
}

function ChurchAnnouncement({ rsvpOpen }) {
  const dialog = React.useRef(null);

  React.useEffect(() => {
    if (rsvpOpen) return;
    const key = 'wedding_church_mass_2027_seen';
    const show = () => {
      try { if (localStorage.getItem(key) === '1') return; } catch (e) {}
      dialog.current.showModal();
      try { localStorage.setItem(key, '1'); } catch (e) {}
    };
    // Allow direct RSVP links to open their dialog first.
    const schedule = () => { timer = setTimeout(show, 450); };
    let timer;
    if (document.documentElement.classList.contains('gate-unlocked')) schedule();
    else document.addEventListener('gate:unlocked', schedule, { once: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('gate:unlocked', schedule);
    };
  }, [rsvpOpen]);

  return (
    <dialog ref={dialog} className="reply-dialog church-announcement" aria-labelledby="church-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <form method="dialog">
        <button className="reply-close" aria-label="Close announcement">×</button>
        <img src="/palazzo/monogram.png" alt="" />
        <h2 id="church-title">Our Marriage in the Church</h2>
        <p>On Sunday, May 2, 2027, we will be united in the Sacrament of Holy Matrimony during a traditional Catholic wedding Mass.</p>
        <p>For those who wish to join us in witnessing this meaningful moment in our lives, we would be delighted to have you there.</p>
        <p className="church-details">
          <time dateTime="2027-05-02T15:30:00-04:00">Sunday, May 2, 2027<br />3:30 PM</time>
          <br />Saint Rose of Lima Church<br />Massapequa, New York
        </p>
        <p>While attendance at the Mass is entirely optional, we would be grateful to share this sacred moment with you and look forward to celebrating our marriage together in Italy this June.</p>
        <button className="ink-link">Close</button>
      </form>
    </dialog>
  );
}

function WeddingPage({ children, footer }) {
  const [rsvpOpen, setRsvpOpen] = useRSVPOpen();
  const openRSVP = () => setRsvpOpen(true);

  React.useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const scroll = () => target.scrollIntoView();
    if (document.documentElement.classList.contains('gate-unlocked')) scroll();
    else document.addEventListener('gate:unlocked', scroll, { once: true });
    return () => document.removeEventListener('gate:unlocked', scroll);
  }, []);

  return (
    <RSVPContext.Provider value={openRSVP}>
      <Nav onRSVP={openRSVP} />
      <main>{children}</main>
      {footer ?? <Footer onRSVP={openRSVP} />}
      <RSVPModal open={rsvpOpen} onClose={() => setRsvpOpen(false)} />
      <ChurchAnnouncement rsvpOpen={rsvpOpen} />
    </RSVPContext.Provider>
  );
}
