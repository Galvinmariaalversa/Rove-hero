import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { CITIES } from '../data/roveData';
import type { CityField, RouteSelection } from '../types/booking';
import { Icon } from './Icons';

interface CityPickerProps {
  field: CityField;
  routes: RouteSelection;
  onSelect: (field: CityField, index: number) => void;
}

export function CityPicker({ field, routes, onSelect }: CityPickerProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const otherField: CityField = field === 'from' ? 'to' : 'from';

  useEffect(() => {
    setQuery('');
    inputRef.current?.focus({ preventScroll: true });
  }, [field]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [query]);

  const normalized = query.trim().toLowerCase();
  const filtered = CITIES.map((city, index) => ({ city, index })).filter(
    ({ city, index }) =>
      routes[otherField] !== index &&
      `${city.name} ${city.state} ${city.aliases}`
        .toLowerCase()
        .includes(normalized),
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      listRef.current?.querySelector('button')?.click();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      listRef.current?.querySelector('button')?.focus();
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="search"
        id="city-query"
        aria-label="Search for a city"
        placeholder="Search for a city"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div id="city-list" ref={listRef}>
        {filtered.length > 0 ? (
          filtered.map(({ city, index }) => {
            const chosen = index === routes[field];
            return (
              <button
                key={city.name}
                type="button"
                className={`locate${chosen ? ' chosen' : ''}`}
                onClick={() => onSelect(field, index)}
              >
                <Icon name="pin" />
                <span>
                  <b>{city.name}</b>
                  <small>{city.state}</small>
                </span>
                {chosen && <Icon name="check" />}
              </button>
            );
          })
        ) : (
          <p>No matching city. Try another city in South India.</p>
        )}
      </div>
    </>
  );
}
