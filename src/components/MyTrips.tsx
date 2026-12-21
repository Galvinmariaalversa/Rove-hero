import { SCHEDULE, dayLabel, tripName } from '../data/roveData';
import type { SavedTrip } from '../types/booking';

interface MyTripsProps {
  saved: SavedTrip[];
  onRemove: (index: number) => void;
  onFindBus: () => void;
}

export function MyTrips({ saved, onRemove, onFindBus }: MyTripsProps) {
  return (
    <>
      {saved.length > 0 ? (
        <p className="muted">
          Saved on this device. These are sample journeys. No seats have been
          booked.
        </p>
      ) : (
        <p className="empty">
          Search for a bus and save a departure to see it here.
        </p>
      )}
      {saved.map((trip, i) => {
        const { start, end, kind } = SCHEDULE[trip.trip];
        const dt = new Date(trip.date);
        return (
          <article
            key={`${trip.a}-${trip.b}-${trip.date}-${trip.trip}-${i}`}
            className="trip"
          >
            <h3>{tripName(trip.a, trip.b)}</h3>
            <p>
              {dayLabel(dt)} {dt.getFullYear()} · {start} – {end}
            </p>
            <div className="row">
              <small>{kind}</small>
              <button
                type="button"
                className="secondary"
                onClick={() => onRemove(i)}
              >
                Remove
              </button>
            </div>
          </article>
        );
      })}
      <button type="button" className="primary" onClick={onFindBus}>
        Find a bus
      </button>
    </>
  );
}
