function Home() {
  return (
    <div className="wedding-home">
      <section className="home-hero wedding-frame">
        <p className="wedding-eyebrow">Umbria, Italia</p>
        <h1>Samantha &amp; Devin</h1>
        <p className="wedding-eyebrow">June 1–4, 2027</p>
        <a href="#weekend" className="home-entry">
          <img src="/palazzo/keyhole.jpg" width="384" height="598" alt="A glimpse of an Italian courtyard through a keyhole" />
          <span className="ink-link">Step inside</span>
        </a>
      </section>

      <section id="weekend" className="home-weekend wedding-frame">
        <h2>Insieme.</h2>
        <p className="home-weekend-note">Three days in Italy. All of our favorite people.</p>
        <div className="home-dates">
          <a href="/schedule/#june-1"><span className="wedding-eyebrow">June 1</span><em>Benvenuti</em></a>
          <a href="/schedule/#june-2"><span className="wedding-eyebrow">June 2</span><em>The wedding</em></a>
          <a href="/schedule/#june-3"><span className="wedding-eyebrow">June 3</span><em>Un giorno in più</em></a>
          <a href="/schedule/#june-4"><span className="wedding-eyebrow">June 4</span><em>Arrivederci</em></a>
        </div>
        <a className="ink-link" href="/schedule/">The weekend</a>
      </section>

      <section className="home-umbria">
        <div className="home-umbria-text">
          <h2>Meet us in Umbria.</h2>
          <nav aria-label="Plan your visit" className="wedding-link-row">
            <a className="ink-link" href="/travel/">Travel</a>
            <a className="ink-link" href="/stay/">Stay</a>
            <a className="ink-link" href="/faq/">A few details</a>
          </nav>
        </div>
      </section>

    </div>
  );
}

function HomeClosing() {
  const openRSVP = useRSVP();

  return (
    <footer className="home-closing">
      <div className="home-reply wedding-frame">
        <p><em>Until then,</em> we&rsquo;ll save you a seat.</p>
        <button className="ink-link" type="button" onClick={openRSVP}>Kindly RSVP</button>
      </div>
      <p className="wedding-eyebrow">Samantha &amp; Devin · June 1–4, 2027</p>
    </footer>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <WeddingPage footer={<HomeClosing />}><Home /></WeddingPage>
);
