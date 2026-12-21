import type { City, FaqItem, SavedTrip, ScheduleItem } from '../types/booking';

export const CITIES: City[] = [
  { name: 'Chennai', state: 'Tamil Nadu', aliases: 'madras mas' },
  { name: 'Bengaluru', state: 'Karnataka', aliases: 'bangalore blr' },
  { name: 'Coimbatore', state: 'Tamil Nadu', aliases: 'kovai cbe' },
  { name: 'Hyderabad', state: 'Telangana', aliases: 'hyd' },
  { name: 'Madurai', state: 'Tamil Nadu', aliases: 'mdu' },
  { name: 'Kochi', state: 'Kerala', aliases: 'cochin ernakulam' },
  { name: 'Mysuru', state: 'Karnataka', aliases: 'mysore' },
  { name: 'Kozhikode', state: 'Kerala', aliases: 'calicut' },
  { name: 'Puducherry', state: 'Puducherry', aliases: 'pondicherry pondy' },
  { name: 'Salem', state: 'Tamil Nadu', aliases: '' },
  { name: 'Mangaluru', state: 'Karnataka', aliases: 'mangalore' },
  { name: 'Trichy', state: 'Tamil Nadu', aliases: 'tiruchirappalli' },
  { name: 'Tirupati', state: 'Andhra Pradesh', aliases: 'tirupathi' },
  { name: 'Tirunelveli', state: 'Tamil Nadu', aliases: 'nellai' },
  { name: 'Vijayawada', state: 'Andhra Pradesh', aliases: '' },
  { name: 'Vellore', state: 'Tamil Nadu', aliases: '' },
];

export const SCHEDULE: ScheduleItem[] = [
  { start: '21:30', end: '05:00', kind: 'AC sleeper', fare: 849 },
  { start: '22:45', end: '06:30', kind: 'Premium AC sleeper', fare: 1099 },
  { start: '23:15', end: '07:15', kind: 'AC sleeper', fare: 929 },
];

export const FEATURED_ROUTES: Array<{ from: number; to: number }> = [
  { from: 0, to: 1 },
  { from: 1, to: 5 },
  { from: 0, to: 3 },
];

export const FAQS: FaqItem[] = [
  {
    question: 'How do I choose a route?',
    answer:
      'Select From and To, search by city, then pick your departure date. Use the swap button to reverse the journey.',
  },
  {
    question: 'Can I buy a ticket?',
    answer:
      'This is a booking demo. The schedules and prices are examples. You can try a search and save a trip without making a payment.',
  },
  {
    question: 'Where are my trips saved?',
    answer:
      'My trips shows journeys you saved in this browser. Clearing site data removes them.',
  },
  {
    question: 'How do I pause the background?',
    answer:
      'Use the circular pause button near the booking form. The scene starts still if your device has reduced motion enabled.',
  },
];

export function dayLabel(d: Date): string {
  return (
    d.toLocaleDateString('en-GB', { weekday: 'short' }) +
    ', ' +
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  );
}

export function moveDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function todayInIndia(): Date {
  const [day, month, year] = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
  })
    .format(new Date())
    .split('/')
    .map(Number);
  return new Date(year, month - 1, day);
}

export function defaultDeparture(today: Date): Date {
  return moveDays(today, (5 - today.getDay() + 7) % 7);
}

export function isSameTrip(t: SavedTrip, s: SavedTrip): boolean {
  return t.a === s.a && t.b === s.b && t.trip === s.trip && t.date === s.date;
}

export function tripName(fromIndex: number, toIndex: number): string {
  return `${CITIES[fromIndex].name} to ${CITIES[toIndex].name}`;
}
