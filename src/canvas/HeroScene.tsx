import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { createJourneyEngine } from './journeyEngine';
import type { JourneyEngine } from './journeyEngine';

export interface HeroSceneProps {
  /** Controlled paused state. Defaults to prefers-reduced-motion on mount. */
  paused?: boolean;
  /** Called when pause state changes (e.g. from prefers-reduced-motion media query). */
  onPausedChange?: (paused: boolean) => void;
  /** Called when prefers-reduced-motion media query changes. */
  onReducedMotionChange?: (reduced: boolean) => void;
  /** Optional ref to the #hero container. Falls back to canvas.parentElement or #hero. */
  heroRef?: RefObject<HTMLElement | null>;
  /** Optional ref to the #motion button for compact-layout top positioning. */
  motionRef?: RefObject<HTMLElement | null>;
  /** Called when compact-layout top offset (px) for #motion updates (null in wide layout). */
  onMotionTopChange?: (top: number | null) => void;
  /** Optional className for the canvas element. */
  className?: string;
}

export function HeroScene({
  paused,
  onPausedChange,
  onReducedMotionChange,
  heroRef,
  motionRef,
  onMotionTopChange,
  className,
}: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<JourneyEngine | null>(null);

  const onPausedChangeRef = useRef(onPausedChange);
  const onReducedMotionChangeRef = useRef(onReducedMotionChange);
  const onMotionTopChangeRef = useRef(onMotionTopChange);

  onPausedChangeRef.current = onPausedChange;
  onReducedMotionChangeRef.current = onReducedMotionChange;
  onMotionTopChangeRef.current = onMotionTopChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hero = heroRef?.current ?? canvas.parentElement ?? document.getElementById('hero');
    if (!hero) return;

    const engine = createJourneyEngine({
      canvas,
      hero,
      motionButton: motionRef?.current ?? null,
      initialPaused: paused,
      onPausedChange: (nextPaused) => onPausedChangeRef.current?.(nextPaused),
      onReducedMotionChange: (nextReduced) => onReducedMotionChangeRef.current?.(nextReduced),
      onMotionTopChange: (top) => onMotionTopChangeRef.current?.(top),
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Mount once per canvas/hero/motionRef target; paused prop is synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroRef, motionRef]);

  useEffect(() => {
    if (paused !== undefined) {
      engineRef.current?.setPaused(paused);
    }
  }, [paused]);

  return <canvas id="scene" aria-hidden="true" ref={canvasRef} className={className} />;
}

export default HeroScene;
