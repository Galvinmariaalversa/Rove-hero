import { useCallback, useMemo, useState } from 'react';
import {
  CITIES,
  SCHEDULE,
  defaultDeparture,
  isSameTrip,
  todayInIndia,
  tripName,
} from '../data/roveData';
import type {
  CityField,
  PersistedState,
  RouteSelection,
  SavedTrip,
  SheetType,
} from '../types/booking';

const STORAGE_KEY = 'rove-preview';

function loadPersistedState(): PersistedState {
  const fallback: PersistedState = { profile: '', saved: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return fallback;

    const record = data as Record<string, unknown>;
    const profile =
      typeof record.profile === 'string' ? record.profile.slice(0, 24) : '';
    const saved = Array.isArray(record.saved)
      ? record.saved.filter((item): item is SavedTrip => {
          if (!item || typeof item !== 'object') return false;
          const t = item as Record<string, unknown>;
          return (
            typeof t.a === 'number' &&
            Number.isInteger(t.a) &&
            Boolean(CITIES[t.a]) &&
            typeof t.b === 'number' &&
            Number.isInteger(t.b) &&
            Boolean(CITIES[t.b]) &&
            typeof t.trip === 'number' &&
            Number.isInteger(t.trip) &&
            Boolean(SCHEDULE[t.trip]) &&
            typeof t.date === 'number' &&
            Number.isFinite(t.date)
          );
        })
      : [];

    return { profile, saved };
  } catch {
    return fallback;
  }
}

function persistState(profile: string, saved: SavedTrip[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, saved }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function useRoveStore() {
  const today = useMemo(() => todayInIndia(), []);
  const [initial] = useState<PersistedState>(() => loadPersistedState());

  const [routes, setRoutes] = useState<RouteSelection>({ from: 0, to: 1 });
  const [departure, setDeparture] = useState<Date>(() =>
    defaultDeparture(today),
  );
  const [promo, setPromo] = useState<boolean>(false);
  const [profile, setProfile] = useState<string>(initial.profile);
  const [saved, setSaved] = useState<SavedTrip[]>(initial.saved);
  const [activeSheet, setActiveSheet] = useState<SheetType | null>(null);
  const [swapTurn, setSwapTurn] = useState<number>(0);
  const [announcement, setAnnouncement] = useState<string>('');

  const openSheet = useCallback((sheet: SheetType) => {
    setActiveSheet(sheet);
  }, []);

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const setCity = useCallback((field: CityField, index: number) => {
    setRoutes((prev) => ({ ...prev, [field]: index }));
    setActiveSheet(null);
  }, []);

  const swapRoutes = useCallback(() => {
    setRoutes((prev) => {
      const next = { from: prev.to, to: prev.from };
      setAnnouncement(tripName(next.from, next.to));
      return next;
    });
    setSwapTurn((t) => t + 1);
  }, []);

  const setDepartureDate = useCallback((date: Date) => {
    setDeparture(date);
    setActiveSheet(null);
  }, []);

  const selectFeaturedRoute = useCallback((from: number, to: number) => {
    setRoutes({ from, to });
    setActiveSheet('results');
  }, []);

  const toggleSaveTrip = useCallback(
    (tripIndex: number) => {
      const candidate: SavedTrip = {
        a: routes.from,
        b: routes.to,
        date: Number(departure),
        trip: tripIndex,
        promo,
      };
      setSaved((prev) => {
        const exists = prev.some((t) => isSameTrip(t, candidate));
        const next = exists
          ? prev.filter((t) => !isSameTrip(t, candidate))
          : [candidate, ...prev];
        persistState(profile, next);
        return next;
      });
    },
    [routes.from, routes.to, departure, promo, profile],
  );

  const removeSavedTrip = useCallback(
    (index: number) => {
      setSaved((prev) => {
        const next = prev.filter((_, i) => i !== index);
        persistState(profile, next);
        return next;
      });
    },
    [profile],
  );

  const togglePromo = useCallback(() => {
    setPromo((prev) => !prev);
    setActiveSheet('results');
  }, []);

  const signIn = useCallback(
    (name: string) => {
      const trimmed = name.trim().slice(0, 24);
      setProfile(trimmed);
      persistState(trimmed, saved);
      setActiveSheet(null);
    },
    [saved],
  );

  const signOut = useCallback(() => {
    setProfile('');
    persistState('', saved);
    setActiveSheet(null);
  }, [saved]);

  return {
    today,
    routes,
    departure,
    promo,
    profile,
    saved,
    activeSheet,
    swapTurn,
    announcement,
    openSheet,
    closeSheet,
    setCity,
    swapRoutes,
    setDepartureDate,
    selectFeaturedRoute,
    toggleSaveTrip,
    removeSavedTrip,
    togglePromo,
    signIn,
    signOut,
  };
}
