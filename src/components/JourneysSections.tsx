import { CITIES, FAQS, FEATURED_ROUTES, dayLabel } from '../data/roveData';
import { Icon } from './Icons';

interface JourneysSectionsProps {
  departure: Date;
  promo: boolean;
  onOpenDate: () => void;
  onSelectFeaturedRoute: (from: number, to: number) => void;
  onTogglePromo: () => void;
}

export function JourneysSections({
  departure,
  promo,
  onOpenDate,
  onSelectFeaturedRoute,
  onTogglePromo,
}: JourneysSectionsProps) {
  return (
    <div className="journeys">
      <section id="routes" className="wrap">
        <div className="tag">Explore South India</div>
        <div className="spread">
          <h2>
            Wake up in <em>a new city.</em>
          </h2>
          <button type="button" className="choose" onClick={onOpenDate}>
            <Icon name="calendar" />
            <span id="when">{dayLabel(departure)}</span>
          </button>
        </div>
        <div className="destinations">
          {FEATURED_ROUTES.map(({ from, to }) => (
            <button
              key={`${from}-${to}`}
              type="button"
              onClick={() => onSelectFeaturedRoute(from, to)}
            >
              <i />
              <span>
                From {CITIES[from].name}
                <strong>{CITIES[to].name}</strong>
              </span>
              <b>View buses</b>
            </button>
          ))}
        </div>
        <div className="spread note">
          <span>Sample routes and departures</span>
          <a href="#hero">Search another route</a>
        </div>
      </section>

      <section className="dark" id="cabin">
        <div className="wrap split">
          <div
            className="berth"
            role="img"
            aria-label="A sleeper berth with a reading light and a view of the mountains"
          />
          <div>
            <div className="tag">On board Rove</div>
            <h2>
              A little space
              <br />
              <em>of your own.</em>
            </h2>
            <p>
              Draw the curtain, switch on your reading light and settle in for
              the night.
            </p>
            <div className="feature">
              <Icon name="moon" />
              <div>
                <h3>Lie-flat sleeper</h3>
                <p>Stretch out with a pillow and blanket.</p>
              </div>
            </div>
            <div className="feature">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M2 3h20M4 4v17h5L7 14q4-5 4-10m9 0v17h-5l2-7q-4-5-4-10M4 14h3m10 0h3" />
              </svg>
              <div>
                <h3>Personal curtains</h3>
                <p>Close off the aisle when you’re ready to sleep.</p>
              </div>
            </div>
            <div className="feature">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M8 17h8v-2a7 7 0 1 0-8 0zM10 21h4" />
              </svg>
              <div>
                <h3>Bedside lighting</h3>
                <p>Read a few more pages without lighting up the cabin.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="offers">
        <div className="ticket">
          <div>
            <div className="tag">Sample offer</div>
            <h2>Save 10% on your next ride.</h2>
            <p>
              Apply ROVE10 to see discounted fares for your selected route.
            </p>
          </div>
          <button type="button" id="deal" onClick={onTogglePromo}>
            {promo ? 'Remove offer' : 'Apply offer'}
          </button>
        </div>
      </section>

      <section className="wrap split questions" id="faq">
        <div>
          <div className="tag">Travel help</div>
          <h2>
            Before you <em>go.</em>
          </h2>
        </div>
        <div id="answers">
          {FAQS.map((item) => (
            <details key={item.question}>
              <summary>
                {item.question}
                <Icon name="down" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
