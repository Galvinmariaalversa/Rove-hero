interface FooterProps {
  onOpenTrips: () => void;
  onOpenHelp: () => void;
  onOpenOffers: () => void;
  onSelectRoute: (from: number, to: number) => void;
}

export function Footer({
  onOpenTrips,
  onOpenHelp,
  onOpenOffers,
  onSelectRoute,
}: FooterProps) {
  return (
    <footer className="dark">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#hero">
              <img alt="" src="/assets/rove.svg" />
              Rove
            </a>
            <p className="footer-tagline">
              Overnight sleeper buses across South India. Lie-flat berths,
              quiet cabins, and dawn arrivals.
            </p>
          </div>

          <nav className="footer-col" aria-label="Footer routes">
            <h3>Routes</h3>
            <ul>
              <li>
                <a href="#routes">Explore routes</a>
              </li>
              <li>
                <button type="button" onClick={() => onSelectRoute(0, 1)}>
                  Chennai – Bengaluru
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectRoute(1, 5)}>
                  Bengaluru – Kochi
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectRoute(0, 3)}>
                  Chennai – Hyderabad
                </button>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Footer company">
            <h3>Company</h3>
            <ul>
              <li>
                <a href="#cabin">On board</a>
              </li>
              <li>
                <a href="#offers">Offers</a>
              </li>
              <li>
                <a href="#faq">FAQs</a>
              </li>
              <li>
                <button type="button" onClick={onOpenTrips}>
                  My trips
                </button>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Footer support">
            <h3>Support</h3>
            <ul>
              <li>
                <button type="button" onClick={onOpenHelp}>
                  Help center
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenOffers}>
                  Promo &amp; offers
                </button>
              </li>
              <li>
                <a href="#faq">Booking policy</a>
              </li>
              <li>
                <a href="#hero">Search buses</a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="spread fine">
          <span>© 2026 Rove · Overnight sleeper buses · Demo only</span>
          <a href="#hero">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
