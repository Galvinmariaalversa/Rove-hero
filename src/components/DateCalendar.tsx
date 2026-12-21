import { useState } from 'react';
import { moveDays } from '../data/roveData';
import { Icon } from './Icons';

interface DateCalendarProps {
  today: Date;
  departure: Date;
  onSelectDate: (date: Date) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function DateCalendar({
  today,
  departure,
  onSelectDate,
}: DateCalendarProps) {
  const [month, setMonth] = useState<Date>(
    () => new Date(departure.getFullYear(), departure.getMonth(), 1),
  );

  const year = month.getFullYear();
  const m = month.getMonth();
  const fmt = month.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
  const sameMonth = today.getFullYear() === year && today.getMonth() === m;
  const leadingBlanks = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(year, m + 1, 0).getDate();

  return (
    <>
      <div className="month">
        <button
          type="button"
          aria-label="Previous month"
          disabled={sameMonth}
          onClick={() => setMonth(new Date(year, m - 1, 1))}
        >
          <Icon name="down" />
        </button>
        <b aria-live="polite">{fmt}</b>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setMonth(new Date(year, m + 1, 1))}
        >
          <Icon name="down" />
        </button>
      </div>
      <div className="days">
        {WEEKDAYS.map((day) => (
          <small key={day}>{day}</small>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const dayNum = i + 1;
          const dt = new Date(year, m, dayNum);
          const chosen = Number(dt) === Number(departure);
          const isToday = Number(dt) === Number(today);
          const isPast = dt < today;
          return (
            <button
              key={dayNum}
              type="button"
              aria-label={`${dayNum} ${fmt}`}
              className={`${chosen ? 'chosen ' : ''}${isToday ? 'today' : ''}`.trim()}
              aria-pressed={chosen}
              disabled={isPast}
              onClick={() => onSelectDate(dt)}
            >
              {dayNum}
            </button>
          );
        })}
      </div>
      <div className="quick">
        <button type="button" onClick={() => onSelectDate(today)}>
          Today
        </button>
        <button type="button" onClick={() => onSelectDate(moveDays(today, 1))}>
          Tomorrow
        </button>
      </div>
    </>
  );
}
