import type { FormEvent } from 'react';
import { CITIES, dayLabel } from '../data/roveData';
import type { RouteSelection } from '../types/booking';
import { Icon } from './Icons';

interface BookingFormProps {
  routes: RouteSelection;
  departure: Date;
  swapTurn: number;
  onOpenFrom: () => void;
  onOpenTo: () => void;
  onSwap: () => void;
  onOpenDate: () => void;
  onSearch: () => void;
}

export function BookingForm({
  routes,
  departure,
  swapTurn,
  onOpenFrom,
  onOpenTo,
  onSwap,
  onOpenDate,
  onSearch,
}: BookingFormProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form
      className="booking"
      id="booking"
      aria-label="Search buses"
      onSubmit={handleSubmit}
    >
      <div className="cities">
        <button
          type="button"
          className="field from"
          aria-haspopup="dialog"
          onClick={onOpenFrom}
        >
          <Icon name="origin" />
          <span>
            <small>From</small>
            <strong id="start">{CITIES[routes.from].name}</strong>
          </span>
        </button>
        <button
          type="button"
          className="swap"
          aria-label="Swap departure and destination"
          onClick={onSwap}
        >
          <Icon
            name="swap"
            style={{ transform: `rotate(${swapTurn * 180}deg)` }}
          />
        </button>
        <button
          type="button"
          className="field to"
          aria-haspopup="dialog"
          onClick={onOpenTo}
        >
          <Icon name="pin" />
          <span>
            <small>To</small>
            <strong id="end">{CITIES[routes.to].name}</strong>
          </span>
        </button>
      </div>
      <button
        type="button"
        className="field date"
        aria-haspopup="dialog"
        onClick={onOpenDate}
      >
        <Icon name="calendar" />
        <span>
          <small>Departure</small>
          <strong id="travel-date">{dayLabel(departure)}</strong>
        </span>
        <Icon name="down" className="chev" />
      </button>
      <button type="submit" className="submit primary">
        <Icon name="magnify" />
        Search buses
      </button>
    </form>
  );
}
