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
    </RSVPContext.Provider>
  );
}
