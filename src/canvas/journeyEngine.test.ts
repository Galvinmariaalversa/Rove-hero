import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createJourneyEngine } from './journeyEngine';

interface MockMediaQueryList {
  matches: boolean;
  media: string;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
  dispatchChange: (nextMatches: boolean) => void;
}

function createMockMediaQuery(query: string, initialMatches: boolean): MockMediaQueryList {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  const mql: MockMediaQueryList = {
    matches: initialMatches,
    media: query,
    addEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.delete(cb);
    }),
    dispatchChange: (nextMatches: boolean) => {
      mql.matches = nextMatches;
      const evt = { matches: nextMatches, media: query } as MediaQueryListEvent;
      listeners.forEach((cb) => cb(evt));
    },
  };
  return mql;
}

describe('createJourneyEngine', () => {
  let reducedMql: MockMediaQueryList;
  let tallMql: MockMediaQueryList;
  let resizeDisconnect: ReturnType<typeof vi.fn>;
  let intersectionDisconnect: ReturnType<typeof vi.fn>;
  let rafId = 0;
  let cancelRafSpy: ReturnType<typeof vi.fn>;
  let rafSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    reducedMql = createMockMediaQuery('(prefers-reduced-motion: reduce)', false);
    tallMql = createMockMediaQuery('(max-aspect-ratio:9/10)', false);

    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => (query.includes('prefers-reduced-motion') ? reducedMql : tallMql)),
    );

    resizeDisconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: resizeDisconnect,
      })),
    );

    intersectionDisconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: intersectionDisconnect,
      })),
    );

    vi.stubGlobal(
      'Path2D',
      vi.fn(() => ({})),
    );

    // Stub Image so load() never hangs or throws in jsdom
    vi.stubGlobal(
      'Image',
      vi.fn(() => ({
        src: '',
        width: 1920,
        height: 1080,
        decode: vi.fn(() => new Promise(() => {})),
      })),
    );

    rafId = 0;
    rafSpy = vi.fn(() => ++rafId);
    cancelRafSpy = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafSpy);
    vi.stubGlobal('cancelAnimationFrame', cancelRafSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function createElements() {
    const hero = document.createElement('div');
    hero.id = 'hero';
    const canvas = document.createElement('canvas');
    canvas.id = 'scene';
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    hero.appendChild(canvas);
    return { hero, canvas };
  }

  it('initializes unpaused when prefers-reduced-motion does not match', () => {
    const { hero, canvas } = createElements();
    const engine = createJourneyEngine({ canvas, hero });

    expect(engine.isReducedMotion()).toBe(false);
    expect(engine.isPaused()).toBe(false);

    engine.destroy();
  });

  it('initializes paused when prefers-reduced-motion matches', () => {
    reducedMql.matches = true;
    const { hero, canvas } = createElements();
    const engine = createJourneyEngine({ canvas, hero });

    expect(engine.isReducedMotion()).toBe(true);
    expect(engine.isPaused()).toBe(true);

    engine.destroy();
  });

  it('syncs pause state when prefers-reduced-motion media query changes', () => {
    const { hero, canvas } = createElements();
    const onPausedChange = vi.fn();
    const onReducedMotionChange = vi.fn();

    const engine = createJourneyEngine({
      canvas,
      hero,
      onPausedChange,
      onReducedMotionChange,
    });

    expect(engine.isPaused()).toBe(false);

    reducedMql.dispatchChange(true);
    expect(engine.isPaused()).toBe(true);
    expect(onReducedMotionChange).toHaveBeenCalledWith(true);
    expect(onPausedChange).toHaveBeenCalledWith(true);

    reducedMql.dispatchChange(false);
    expect(engine.isPaused()).toBe(false);
    expect(onReducedMotionChange).toHaveBeenCalledWith(false);
    expect(onPausedChange).toHaveBeenCalledWith(false);

    engine.destroy();
  });

  it('toggles pause/resume state and notifies callback', () => {
    const { hero, canvas } = createElements();
    const onPausedChange = vi.fn();
    const engine = createJourneyEngine({ canvas, hero, onPausedChange });

    expect(engine.isPaused()).toBe(false);
    expect(engine.togglePaused()).toBe(true);
    expect(engine.isPaused()).toBe(true);
    expect(onPausedChange).toHaveBeenCalledWith(true);

    expect(engine.togglePaused()).toBe(false);
    expect(engine.isPaused()).toBe(false);
    expect(onPausedChange).toHaveBeenCalledWith(false);

    // Setting the same state is a no-op
    onPausedChange.mockClear();
    engine.setPaused(false);
    expect(onPausedChange).not.toHaveBeenCalled();

    engine.destroy();
  });

  it('cleans up all listeners, observers, and animation frames on destroy', () => {
    const { hero, canvas } = createElements();
    const removeHeroSpy = vi.spyOn(hero, 'removeEventListener');
    const removeDocSpy = vi.spyOn(document, 'removeEventListener');

    const engine = createJourneyEngine({ canvas, hero });
    engine.destroy();

    expect(reducedMql.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(tallMql.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(removeDocSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(removeHeroSpy).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(removeHeroSpy).toHaveBeenCalledWith('pointerleave', expect.any(Function));
    expect(resizeDisconnect).toHaveBeenCalledTimes(1);
    expect(intersectionDisconnect).toHaveBeenCalledTimes(1);

    // Calling destroy again should be idempotent
    engine.destroy();
    expect(resizeDisconnect).toHaveBeenCalledTimes(1);
  });
});
