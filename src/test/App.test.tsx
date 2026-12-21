import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { dayLabel, moveDays, todayInIndia } from '../data/roveData';

interface MockMediaQueryList {
  matches: boolean;
  media: string;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
}

function createMockMediaQuery(query: string, matches: boolean): MockMediaQueryList {
  return {
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

describe('App integration', () => {
  let reducedMotionMatches = false;

  beforeEach(() => {
    reducedMotionMatches = false;
    localStorage.clear();

    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) =>
        createMockMediaQuery(
          query,
          query.includes('prefers-reduced-motion') ? reducedMotionMatches : false,
        ),
      ),
    );

    vi.stubGlobal(
      'ResizeObserver',
      vi.fn(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    );

    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    );

    vi.stubGlobal(
      'Path2D',
      vi.fn(() => ({})),
    );

    vi.stubGlobal(
      'Image',
      vi.fn(() => ({
        src: '',
        width: 1920,
        height: 1080,
        decode: vi.fn(() => new Promise(() => {})),
      })),
    );

    let rafId = 0;
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => ++rafId),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('swaps departure and destination cities and announces the new route', () => {
    render(<App />);

    const start = document.getElementById('start')!;
    const end = document.getElementById('end')!;
    const announce = document.getElementById('announce')!;

    expect(start).toHaveTextContent('Chennai');
    expect(end).toHaveTextContent('Bengaluru');

    const swapBtn = screen.getByRole('button', {
      name: 'Swap departure and destination',
    });
    fireEvent.click(swapBtn);

    expect(start).toHaveTextContent('Bengaluru');
    expect(end).toHaveTextContent('Chennai');
    expect(announce).toHaveTextContent('Bengaluru to Chennai');

    fireEvent.click(swapBtn);
    expect(start).toHaveTextContent('Chennai');
    expect(end).toHaveTextContent('Bengaluru');
    expect(announce).toHaveTextContent('Chennai to Bengaluru');
  });

  it('searches cities by name or alias and selects a new origin city', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^From\s*Chennai$/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Leaving from' })).toBeInTheDocument();

    // Currently selected destination (Bengaluru) should be excluded from origin choices
    expect(within(dialog).queryByRole('button', { name: /Bengaluru/i })).not.toBeInTheDocument();

    const searchInput = within(dialog).getByLabelText('Search for a city');
    fireEvent.change(searchInput, { target: { value: 'atlantis' } });
    expect(
      within(dialog).getByText('No matching city. Try another city in South India.'),
    ).toBeInTheDocument();

    // Alias search ("cochin" -> Kochi)
    fireEvent.change(searchInput, { target: { value: 'cochin' } });
    const kochiBtn = within(dialog).getByRole('button', { name: /Kochi/i });
    fireEvent.click(kochiBtn);

    expect(document.getElementById('start')).toHaveTextContent('Kochi');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('selects a departure date using the calendar quick actions and month grid', () => {
    render(<App />);

    const today = todayInIndia();
    const tomorrow = moveDays(today, 1);

    fireEvent.click(screen.getByRole('button', { name: /^Departure/i }));
    let dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Departure date' })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Tomorrow' }));
    expect(document.getElementById('travel-date')).toHaveTextContent(dayLabel(tomorrow));
    expect(document.getElementById('when')).toHaveTextContent(dayLabel(tomorrow));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-open calendar, navigate to next month, and pick day 15
    fireEvent.click(screen.getByRole('button', { name: /^Departure/i }));
    dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next month' }));

    const nextMonthDate = new Date(
      tomorrow.getFullYear(),
      tomorrow.getMonth() + 1,
      15,
    );
    const expectedAria = `15 ${new Date(
      nextMonthDate.getFullYear(),
      nextMonthDate.getMonth(),
      1,
    ).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;

    fireEvent.click(within(dialog).getByRole('button', { name: expectedAria }));
    expect(document.getElementById('travel-date')).toHaveTextContent(dayLabel(nextMonthDate));
  });

  it('displays search results and toggles the ROVE10 10% promo discount', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Search buses' }));

    let dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Chennai to Bengaluru' }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('₹849')).toBeInTheDocument();
    expect(within(dialog).getByText('₹1,099')).toBeInTheDocument();
    expect(within(dialog).getByText('₹929')).toBeInTheDocument();
    expect(within(dialog).queryByText('10% off with ROVE10')).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    // Apply ROVE10 offer from the offers section
    fireEvent.click(document.getElementById('deal')!);

    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('10% off with ROVE10')).toBeInTheDocument();
    expect(within(dialog).getByText('₹764')).toBeInTheDocument();
    expect(within(dialog).getByText('₹989')).toBeInTheDocument();
    expect(within(dialog).getByText('₹836')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    // Remove ROVE10 offer and verify original fares return
    fireEvent.click(document.getElementById('deal')!);
    dialog = screen.getByRole('dialog');
    expect(within(dialog).queryByText('10% off with ROVE10')).not.toBeInTheDocument();
    expect(within(dialog).getByText('₹849')).toBeInTheDocument();
  });

  it('saves and removes trips with localStorage persistence across reloads', () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Search buses' }));
    let dialog = screen.getByRole('dialog');

    const saveButtons = within(dialog).getAllByRole('button', { name: 'Save trip' });
    expect(saveButtons).toHaveLength(3);

    fireEvent.click(saveButtons[0]);
    expect(within(dialog).getByRole('button', { name: 'Saved' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const persistedRaw = localStorage.getItem('rove-preview');
    expect(persistedRaw).not.toBeNull();
    const persisted = JSON.parse(persistedRaw!);
    expect(persisted.saved).toHaveLength(1);
    expect(persisted.saved[0]).toMatchObject({ a: 0, b: 1, trip: 0 });

    // Unmount and re-mount to simulate page reload
    unmount();
    render(<App />);

    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', {
        name: 'My trips',
      }),
    );
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'My trips' })).toBeInTheDocument();
    expect(within(dialog).getByText('Chennai to Bengaluru')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    expect(
      within(dialog).getByText('Search for a bus and save a departure to see it here.'),
    ).toBeInTheDocument();

    const afterRemove = JSON.parse(localStorage.getItem('rove-preview')!);
    expect(afterRemove.saved).toHaveLength(0);
  });

  it('signs in and signs out while preserving saved trips in localStorage', () => {
    const { unmount } = render(<App />);

    // Save a trip first so we can verify sign-out keeps saved trips
    fireEvent.click(screen.getByRole('button', { name: 'Search buses' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Save trip' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    let dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();

    const input = within(dialog).getByLabelText('Display name');
    fireEvent.change(input, { target: { value: '  Ananya  ' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Continue' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ananya' })).toBeInTheDocument();

    // Reload and verify profile persists
    unmount();
    render(<App />);
    const profileBtn = screen.getByRole('button', { name: 'Ananya' });
    expect(profileBtn).toBeInTheDocument();

    fireEvent.click(profileBtn);
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Your profile' })).toBeInTheDocument();
    expect(within(dialog).getByText('Ananya')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Sign out' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem('rove-preview')!);
    expect(stored.profile).toBe('');
    expect(stored.saved).toHaveLength(1);
  });

  it('toggles motion pause/resume button and respects prefers-reduced-motion', () => {
    const { unmount } = render(<App />);

    const motionBtn = document.getElementById('motion')!;
    expect(motionBtn).toHaveAttribute('aria-label', 'Pause animation');

    fireEvent.click(motionBtn);
    expect(motionBtn).toHaveAttribute('aria-label', 'Resume animation');

    fireEvent.click(motionBtn);
    expect(motionBtn).toHaveAttribute('aria-label', 'Pause animation');

    unmount();

    // With prefers-reduced-motion: reduce, button should initialize as paused ("Resume animation")
    reducedMotionMatches = true;
    render(<App />);
    expect(document.getElementById('motion')).toHaveAttribute(
      'aria-label',
      'Resume animation',
    );
  });

  it('renders multi-column footer navigation and opens routes, help, and offers', () => {
    render(<App />);

    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByRole('navigation', { name: 'Footer routes' }),
    ).toBeInTheDocument();
    expect(
      within(footer).getByRole('navigation', { name: 'Footer company' }),
    ).toBeInTheDocument();
    expect(
      within(footer).getByRole('navigation', { name: 'Footer support' }),
    ).toBeInTheDocument();
    expect(
      within(footer).getByText('© 2026 Rove · Overnight sleeper buses · Demo only'),
    ).toBeInTheDocument();

    fireEvent.click(within(footer).getByRole('button', { name: 'Bengaluru – Kochi' }));
    let dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Bengaluru to Kochi' }),
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    fireEvent.click(within(footer).getByRole('button', { name: 'Help center' }));
    dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'How can we help?' }),
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    fireEvent.click(within(footer).getByRole('button', { name: 'Promo & offers' }));
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Offers' })).toBeInTheDocument();
  });
});
