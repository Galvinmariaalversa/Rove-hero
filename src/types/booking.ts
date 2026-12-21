export interface City {
  name: string;
  state: string;
  aliases: string;
}

export interface ScheduleItem {
  start: string;
  end: string;
  kind: string;
  fare: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RouteSelection {
  from: number;
  to: number;
}

export interface SavedTrip {
  a: number;
  b: number;
  date: number;
  trip: number;
  promo: boolean;
}

export interface PersistedState {
  profile: string;
  saved: SavedTrip[];
}

export type SheetType =
  | 'from'
  | 'to'
  | 'date'
  | 'results'
  | 'trips'
  | 'profile'
  | 'offers'
  | 'help'
  | 'menu';

export type CityField = 'from' | 'to';
