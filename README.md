# Rove — Overnight Sleeper Buses

Interactive overnight sleeper bus booking concept for South India, built with **Vite**, **React 19**, **TypeScript**, and **Canvas 2D**.

Repository: [`https://github.com/Galvinmariaalversa/Rove-hero.git`](https://github.com/Galvinmariaalversa/Rove-hero.git)

## Features

- **Animated Hero Scene:** Custom Canvas 2D night highway coach animation with parallax hills, rotating wheels, lighting effects, DPR scaling, `prefers-reduced-motion` detection, and a pause/resume toggle.
- **Interactive Route Search:** Searchable South India city picker (with state names and city aliases), one-click route swap with screen-reader announcements, and an IST (`Asia/Kolkata`) departure date calendar.
- **Sample Schedules & Offers:** View overnight sleeper departures, apply/remove the `ROVE10` 10% discount, and save or remove trips.
- **Browser Persistence:** Saved trips and demo profile name are stored locally under `localStorage` (`rove-preview`).
- **Accessible UI:** Native `<dialog>` modal sheets with keyboard navigation, `Escape` / backdrop close, and focus management.

## Tech Stack

- **Framework:** React 19 (`react`, `react-dom`)
- **Language:** TypeScript (strict mode)
- **Build Tool:** Vite (`@vitejs/plugin-react`)
- **Testing:** Vitest + React Testing Library + `@testing-library/jest-dom` + `jsdom`
- **Linting:** ESLint 9 (`typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

## Project Structure

```text
public/
  assets/              # Static images and SVG brand mark (/assets/...)
  fonts/               # Self-hosted WOFF fonts (/fonts/...)
src/
  canvas/              # Canvas 2D highway coach animation engine & HeroScene component
  components/          # UI components (Header, BookingForm, Footer, SheetModal, etc.)
  data/                # South India cities, sample schedules, FAQs, and IST date helpers
  state/               # Application state & localStorage persistence ('rove-preview')
  styles/              # Global stylesheet (rove.css)
  types/               # TypeScript domain models
  test/                # Integration tests
  App.tsx              # Root application component
  main.tsx             # React 19 entry point
```

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev
```

## Scripts

```bash
# Typecheck and build for production (outputs to dist/)
npm run build

# Preview production build locally
npm run preview

# Run unit and integration tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint TypeScript/TSX sources
npm run lint
```

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Rove React + TypeScript app"
git branch -M main
git remote add origin https://github.com/Galvinmariaalversa/Rove-hero.git
git push -u origin main
```

### 2. Import in Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import `Galvinmariaalversa/Rove-hero`.
2. Vercel will auto-detect **Vite** with the following settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. Click **Deploy**.

Alternatively, deploy directly from the terminal with the Vercel CLI:

```bash
npm i -g vercel
vercel --prod
```
