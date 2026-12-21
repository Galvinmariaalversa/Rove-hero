import { SCHEDULE, dayLabel, isSameTrip } from '../data/roveData';
import type { RouteSelection, SavedTrip } from '../types/booking';

interface TripResultsProps {
  routes: RouteSelection;
  departure: Date;
  promo: boolean;
  saved: SavedTrip[];
  onToggleSave: (tripIndex: number) => void;
  onOpenTrips: () => void;
}

export function TripResults({
  routes,
  departure,
  promo,
  saved,
  onToggleSave,
  onOpenTrips,
}: TripResultsProps) {
  return (
    <>
      <p className="muted">
        {dayLabel(departure)} {departure.getFullYear()} · Sample departures and
        fares only
      </p>
      {promo && <p className="muted">10% off with ROVE10</p>}
      {SCHEDULE.map(({ start, end, kind, fare }, i) => {
        const candidate: SavedTrip = {
          a: routes.from,
          b: routes.to,
          date: Number(departure),
          trip: i,
          promo,
        };
        const chosen = saved.some((t) => isSameTrip(t, candidate));
        const price = promo ? Math.round(fare * 0.9) : fare;
        return (
          <article key={`${start}-${end}`} className="trip">
            <h3>
              {start} – {end} <small>next day</small>
            </h3>
            <p>{kind}</p>
            <div className="row">
              <b className="price">₹{price.toLocaleString('en-IN')}</b>
              <button
                type="button"
                className={`secondary${chosen ? ' selected' : ''}`}
                aria-pressed={chosen}
                onClick={() => onToggleSave(i)}
              >
                {chosen ? 'Saved' : 'Save trip'}
              </button>
            </div>
          </article>
        );
      })}
      <button type="button" className="primary" onClick={onOpenTrips}>
        View my trips
      </button>
    </>
  );
}
