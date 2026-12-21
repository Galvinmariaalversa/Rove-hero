import type { CSSProperties } from 'react';

export type IconName =
  | 'person'
  | 'support'
  | 'menu'
  | 'moon'
  | 'origin'
  | 'pin'
  | 'calendar'
  | 'swap'
  | 'down'
  | 'magnify'
  | 'pause'
  | 'play'
  | 'close'
  | 'check';

export function IconSprite() {
  return (
    <svg
      aria-hidden="true"
      style={{ display: 'none' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <symbol id="person" viewBox="0 0 24 24">
        <circle cx="12" cy="7" r="4.1" />
        <path d="M3.4 20.7q0-7.2 8.6-7.2t8.6 7.2z" />
      </symbol>
      <symbol id="support" viewBox="0 0 24 24">
        <path d="M3 13v-2a9 9 0 1 1 18 0v4q0 7-7 7h-2" />
        <rect width="4.5" height="8" x="1.3" y="10.5" rx="1.6" />
        <rect width="4.5" height="8" x="18.2" y="10.5" rx="1.6" />
      </symbol>
      <symbol id="menu" viewBox="0 0 24 24">
        <path d="M2 7.5h20m-20 9h20" />
      </symbol>
      <symbol id="moon" viewBox="0 0 32 32">
        <path
          fill="currentColor"
          stroke="none"
          d="M11 .9a15.5 15.5 0 1 0 19.9 20A16 16 0 0 1 11 .9ZM25 1l1.4 3.2 3.4.4-2.5 2.3.6 3.5L25 8.6l-3 1.8.6-3.5-2.5-2.3 3.4-.4Z"
        />
      </symbol>
      <symbol id="origin" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="7.4" strokeWidth="2.35" />
      </symbol>
      <symbol id="pin" viewBox="0 0 24 24">
        <path d="M21 10c0 5-6.8 11.2-8.5 12.7a.82.82 0 0 1-1 0C9.8 21.2 3 15 3 10a9 9 0 0 1 18 0Z" />
        <circle cx="12" cy="10" r="3" />
      </symbol>
      <symbol id="calendar" viewBox="0 0 24 24">
        <rect x="2.5" y="4" width="19" height="18" rx="2.5" />
        <path d="M7 2v4m10-4v4M3 9.5h18" />
      </symbol>
      <symbol id="swap" viewBox="0 0 24 24">
        <path d="M2 7h19m-4.5-4.5L21 7l-4.5 4.5M22 17H3m4.5-4.5L3 17l4.5 4.5" />
      </symbol>
      <symbol id="down" viewBox="0 0 24 24">
        <path d="m4 8 8 8 8-8" strokeWidth="2.55" />
      </symbol>
      <symbol id="magnify" viewBox="0 0 24 24">
        <circle cx="10.5" cy="10.5" r="8.5" />
        <path d="m17 17 5 5" />
      </symbol>
      <symbol id="pause" viewBox="0 0 24 24">
        <path d="M8 5v14m8-14v14" strokeWidth="3.4" />
      </symbol>
      <symbol id="play" viewBox="0 0 24 24">
        <path d="M6 4v16l14-8Z" fill="currentColor" />
      </symbol>
      <symbol id="close" viewBox="0 0 24 24">
        <path d="M6 6l12 12M18 6 6 18" />
      </symbol>
      <symbol id="check" viewBox="0 0 24 24">
        <path d="m4 13 5 5L20 6" strokeWidth="2.3" />
      </symbol>
    </svg>
  );
}

interface IconProps {
  name: IconName;
  className?: string;
  style?: CSSProperties;
}

export function Icon({ name, className, style }: IconProps) {
  return (
    <svg aria-hidden="true" className={className} style={style}>
      <use href={`#${name}`} />
    </svg>
  );
}
