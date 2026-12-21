export interface ArtboardSpec {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly road: number;
  readonly vanishing: number;
  readonly outline: string;
  readonly rims: ReadonlyArray<readonly [number, number, number, number]>;
  readonly lights: ReadonlyArray<readonly [number, number]>;
  readonly led: ReadonlyArray<readonly [number, number]>;
  readonly markers: ReadonlyArray<readonly [number, number]>;
  readonly glass: string;
  readonly shadow: readonly [number, number, number, number];
  readonly win: readonly [number, number, number, number];
}

export type LayoutMode = 'wide' | 'tall';

// Field coordinates are in the two original artboards, in pixels.
// The outline keeps the actual coach pixels, including mirrors and wheel arches.
const ART: Record<LayoutMode, ArtboardSpec> = {
  wide: {
    x: 1150,
    y: 652,
    w: 844,
    h: 420,
    road: 689,
    vanishing: 2210,
    outline:
      'M814 321 Q824 282 843 271 L855 265 Q861 252 891 251 L896 256 Q982 238 1080 240 L1088 241 Q1108 228 1128 236 L1160 245 L1170 254 L1241 261 L1340 293 L1351 310 L1384 319 L1431 318 L1496 339 L1506 355 L1544 364 Q1566 372 1567 397 Q1574 465 1571 551 Q1572 564 1563 566 L1538 575 L1515 582 Q1514 608 1500 607 L1473 608 Q1468 615 1453 614 L1410 614 Q1402 614 1399 599 L1316 607 L1307 615 L1233 620 L1225 617 L1222 638 L1203 641 Q1198 651 1180 650 L1159 650 Q1148 649 1142 630 L1123 629 L1115 633 L1072 635 L932 634 Q924 654 911 654 L885 654 Q871 655 862 630 L785 628 Q776 593 779 544 L781 486 Q792 397 808 343 L768 339 Q748 345 753 355 L754 394 Q754 411 745 409 L734 408 Q726 409 729 386 L730 363 L735 349 Q741 316 783 317 Z',
    rims: [
      [1192, 593, 13.8, 31.8],
      [1467, 572, 8.8, 23],
      [1500, 569, 8, 22],
    ],
    lights: [
      [797, 601],
      [1027, 599],
    ],
    led: [
      [800, 551],
      [1025, 547],
    ],
    markers: [
      [1149, 597],
      [1264, 589],
      [1347, 582],
      [1435, 574],
      [1523, 566],
      [1563, 559],
    ],
    glass:
      'M836 294 Q960 271 1068 280 L1052 485 Q920 507 785 486 Q804 346 836 294Z M1099 271 L1561 382 L1568 472 L1114 442Z',
    shadow: [1167, 637, 433, 29],
    win: [1270, 385, 120, 109],
  },
  tall: {
    x: 477,
    y: 997,
    w: 692,
    h: 345,
    road: 1030,
    vanishing: 1370,
    outline:
      'M201 726 Q208 691 229 684 L240 681 Q248 665 274 669 L276 672 Q355 657 424 661 Q440 650 455 657 L491 667 L496 672 L552 677 L634 702 L641 718 L671 725 L707 725 L760 742 L767 756 L798 762 Q817 767 818 792 L822 868 L820 928 L798 939 L775 942 Q773 962 764 962 L743 962 L733 966 L693 967 Q684 966 681 955 L611 962 L600 969 L540 973 L536 971 L535 987 L523 989 Q519 997 508 996 L486 996 Q474 995 472 982 L423 985 L299 983 Q292 1000 281 999 L257 999 Q246 999 240 981 L178 977 Q171 962 173 909 L176 859 Q184 787 197 745 L165 743 Q148 746 151 757 L151 791 Q149 802 135 797 Q128 795 131 775 L133 749 Q138 716 201 726Z',
    rims: [
      [511.5, 951, 11.9, 26.5],
      [737, 934, 7.5, 18.5],
      [764, 930, 6.6, 18],
    ],
    lights: [
      [189, 956],
      [375, 955],
    ],
    led: [
      [191, 917],
      [374, 909],
    ],
    markers: [
      [477, 950],
      [570, 946],
      [639, 940],
      [710, 933],
      [783, 928],
      [811, 922],
    ],
    glass:
      'M220 702 Q326 685 405 696 L395 851 Q270 868 178 855 Q197 738 220 702Z M439 685 L812 778 L820 852 L449 825Z',
    shadow: [458, 986, 349, 21],
    win: [572, 777, 97, 86],
  },
};

export interface JourneyEngineOptions {
  canvas: HTMLCanvasElement;
  hero: HTMLElement;
  motionButton?: HTMLElement | null;
  initialPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onReducedMotionChange?: (reduced: boolean) => void;
  onMotionTopChange?: (top: number | null) => void;
  assetBasePath?: string;
}

export interface JourneyEngine {
  isPaused: () => boolean;
  isReducedMotion: () => boolean;
  setPaused: (paused: boolean) => void;
  togglePaused: () => boolean;
  resize: () => void;
  destroy: () => void;
}

const { min, max, sin, cos, PI } = Math;

function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function loadWebp(src: string): Promise<HTMLImageElement> {
  const im = new Image();
  im.src = src;
  return im.decode().then(() => im);
}

export function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createJourneyEngine(options: JourneyEngineOptions): JourneyEngine {
  const {
    canvas,
    hero,
    motionButton = null,
    onPausedChange,
    onReducedMotionChange,
    onMotionTopChange,
    assetBasePath = '/assets/',
  } = options;

  const ctx = canvas.getContext('2d', { alpha: false });
  const tall = window.matchMedia('(max-aspect-ratio:9/10)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let w = 0;
  let h = 0;
  let scale = 1;
  let anchor = 0;
  let base = 0;
  let gx = 0;
  let gy = 0;
  let sw = 0;
  let sh = 0;
  let plate: HTMLImageElement | null = null;
  let rider: HTMLImageElement | null = null;
  let edge: Path2D | null = null;
  let glass: Path2D | null = null;
  let layout: LayoutMode | null = null;
  let A: ArtboardSpec | null = null;
  let ratio = 1;
  let trees: HTMLCanvasElement | null = null;

  let visible = true;
  let paused = options.initialPaused ?? reduced.matches;
  let time = paused ? 4 : 0;
  let last = 0;
  let frame = 0;
  let rev = 0;
  let destroyed = false;

  let px = 0;
  let py = 0;
  let dx = 0;
  let dy = 0;

  const cache: Partial<Record<LayoutMode, Promise<[HTMLImageElement, HTMLImageElement]>>> = {};
  const glows = new Map<string, HTMLCanvasElement>();

  let seed = 5324;
  const rand = (): number => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const brush: ReadonlyArray<readonly [number, number, number]> = Array.from({ length: 142 }, () => [
    rand(),
    rand(),
    rand(),
  ]);

  // A soft-edged foreground layer at the side of the road. Use the trees in
  // each plate, keeping both the ridgeline and the sunset at their original depth.
  function roadsideLayer(sourcePlate: HTMLImageElement, small: boolean): HTMLCanvasElement {
    const width = small ? 180 : 638;
    const height = small ? 300 : 605;
    const c = createOffscreenCanvas(width, height);
    const p = c.getContext('2d');
    if (!p) return c;
    p.drawImage(sourcePlate, 0, small ? 638 : 0, width, height, 0, 0, width, height);
    p.globalCompositeOperation = 'destination-in';
    const horizontal = p.createLinearGradient(0, 0, width, 0);
    horizontal.addColorStop(0, '#0000');
    horizontal.addColorStop(0.18, '#000');
    horizontal.addColorStop(0.65, '#000');
    horizontal.addColorStop(1, '#0000');
    p.fillStyle = horizontal;
    p.fillRect(0, 0, width, height);
    const fade = p.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, small ? '#0000' : '#000');
    fade.addColorStop(0.45, '#000');
    fade.addColorStop(0.89, '#000');
    fade.addColorStop(0.97, '#0000');
    p.fillStyle = fade;
    p.fillRect(0, 0, width, height);
    return c;
  }

  function roadside(c2d: CanvasRenderingContext2D, t: number, small: boolean): void {
    if (!trees) return;
    const width = trees.width;
    const period = small ? 2.35 : 3.1;
    c2d.save();
    for (let i = 0; i < 2; i++) {
      const fraction = (t / period + i * 0.5 + 0.25) % 1;
      const x = width * (1.54 * fraction - 1);
      c2d.globalAlpha = (small ? 0.54 : 0.78) * Math.pow(sin(PI * fraction), 2);
      c2d.drawImage(trees, x, small ? 640 : 0);
    }
    c2d.restore();
  }

  // A feathered light sprite keeps highlights soft on high density displays.
  function glow(
    c2d: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    opacity: number,
    tilt = 0,
  ): void {
    let sprite = glows.get(color);
    if (!sprite) {
      sprite = createOffscreenCanvas(256, 256);
      const c = sprite.getContext('2d');
      if (c) {
        const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, color);
        g.addColorStop(0.22, `${color}a1`);
        g.addColorStop(0.54, `${color}38`);
        g.addColorStop(1, `${color}00`);
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
      }
      glows.set(color, sprite);
    }
    c2d.save();
    c2d.globalAlpha = min(1, max(0, opacity));
    c2d.translate(x, y);
    if (tilt) c2d.rotate(tilt);
    c2d.drawImage(sprite, -rx, -ry, rx * 2, ry * 2);
    c2d.restore();
  }

  // A translating road in perspective. Each stripe has a fixed world-space length.
  // Camera travels along the lane with the coach, so the road recedes to the right.
  function highway(c2d: CanvasRenderingContext2D, t: number, small: boolean): void {
    if (!plate || !A) return;
    const W = plate.width;
    const H = plate.height;
    const v = A.vanishing;
    const vy = small ? 864 : 495;
    const slope = small ? 0.165 : 0.164;
    const line = small ? 1100 : 857;
    const roadY = (x: number) => (small ? 1009 : 718) - x * (small ? 0.088 : 0.082);
    c2d.save();
    c2d.beginPath();
    c2d.moveTo(0, roadY(0));
    c2d.lineTo(W, roadY(W));
    c2d.lineTo(W, H);
    c2d.lineTo(0, H);
    c2d.closePath();
    c2d.clip();
    // Shade the road, leaving a thin wet shoulder next to the guardrail.
    const wash = c2d.createLinearGradient(0, roadY(0), 29, roadY(0) + 224);
    wash.addColorStop(0, '#18284000');
    wash.addColorStop(0.19, '#1c2d468c');
    wash.addColorStop(0.38, '#243853dc');
    wash.addColorStop(0.7, '#142339ed');
    wash.addColorStop(1, '#0b16285a');
    c2d.fillStyle = wash;
    c2d.fillRect(0, 0, W, H);
    for (const [z, y, k] of brush) {
      const p = (z + t * (0.88 + 0.25 * y)) % 1;
      const depth = 1 / (0.84 + p * (small ? 2.33 : 3.45));
      const x = v - v * depth;
      const yy = vy + (line + (y - 0.42) * 401 - vy) * depth;
      if (x < -220 || x > W + 220 || yy > H) continue;
      glow(
        c2d,
        x,
        yy,
        (48 + 125 * k) * depth,
        max(0.7, k * 3.1 * depth),
        k > 0.6 ? '#adc2d7' : '#08121e',
        0.14 + k * 0.12,
        -Math.atan((yy - vy) / (v - x)),
      );
    }
    const project = (z: number) => v - v / z;
    // White road paint and reflector studs. Each strip narrows with distance.
    for (let i = 0; i < 6; i++) {
      const z = 0.36 + i * 0.74 + ((t * 0.985) % 0.74);
      const x0 = project(z);
      const x1 = project(z + 0.246);
      if (x1 < 0 || x0 > W * 0.965) continue;
      const yy = (x: number) => line - slope * x;
      const g = c2d.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#ffffff00');
      g.addColorStop(0.13, '#d4dfeb74');
      g.addColorStop(0.9, '#f4ede2b3');
      g.addColorStop(1, '#ebf2ff00');
      c2d.fillStyle = g;
      c2d.beginPath();
      c2d.moveTo(x0, yy(x0));
      c2d.lineTo(x1, yy(x1));
      c2d.lineTo(x1, yy(x1) + 8 / (z + 0.24));
      c2d.lineTo(x0, yy(x0) + 8 / z);
      c2d.fill();
      glow(c2d, x1, yy(x1) - 4, 23 / z, 3 / z, '#fff2cf', 0.78, -slope);
    }
    c2d.restore();
    // The supports and reflectors recede behind the bus along the road axis.
    const rY = small ? 949 : 604;
    for (let i = 0; i < 20; i++) {
      const z = 0.97 + i * 0.082 + ((t * 0.86) % 0.082);
      const x = project(z);
      if (x < 0 || x > W * 0.65) continue;
      const y = rY - x * (small ? 0.04 : 0.034);
      glow(c2d, x, y + 33 / z, 25 / z, 53 / z, '#040b0f', 0.73);
      glow(c2d, x - 4 / z, y + 8 / z, 60 / z, 3 / z, '#d1d3de', 0.28, -0.04);
    }
    for (let i = 0; i < 10; i++) {
      const z = 0.75 + i * 0.334 + ((t * 0.86) % 0.334);
      const x = project(z);
      if (x < 0 || x > W * 0.92) continue;
      const y = rY - x * (small ? 0.04 : 0.034);
      glow(c2d, x, y, 45 / z, 4 / z, '#ff9644', 0.52, -0.04);
      glow(c2d, x, y, 12 / z, 2 / z, '#fff3d9', 0.94, -0.04);
    }
  }

  function coach(c2d: CanvasRenderingContext2D, t: number, dolly: number, small: boolean): void {
    if (!A || !rider || !edge || !glass) return;
    const k = small ? 0.82 : 1;
    const travel = 1 - dolly;
    const ax = anchor + scale * (travel * 76 * k + sin(t * 0.71) * 13 * k + dx * 5);
    const ay = base + scale * (-travel * 10 * k - sin(t * 0.71) * 1.14 * k + dy * 1.4);
    const d = scale * (1 - 0.11 * travel + 0.012 * sin(0.56 * t));
    c2d.save();
    c2d.translate(ax, ay);
    c2d.scale(d, d);
    c2d.translate(-A.x, -A.y);
    const [sx, sy, sr, shShadow] = A.shadow;
    glow(c2d, sx, sy + 10, sr * 1.22, shShadow * 1.45, '#020407', 1, -0.113);
    glow(c2d, sx, sy + 8, sr * 1.12, shShadow, '#020306', 1, -0.113);
    glow(c2d, sx + 154 * k, sy - 10 * k, sr * 0.78, shShadow * 0.76, '#010407', 0.96, -0.136);
    glow(c2d, sx - 181 * k, sy + 18 * k, sr * 0.73, shShadow * 0.83, '#000407', 0.9, -0.08);
    A.rims.forEach(([x, y, rx, ry]) =>
      glow(c2d, x - 6, y + ry * 1.74, rx * 6, ry * 0.37, '#02040a', 1, -0.112),
    );
    glow(c2d, A.lights[0][0] + 98 * k, sy + 23 * k, 106 * k, 14 * k, '#02050b', 0.98, -0.11);
    c2d.globalCompositeOperation = 'screen';
    for (const [x, y] of A.lights) {
      const yy = y + 83 * k;
      glow(c2d, x - 7, yy + 27 * k, 88 * k, 135 * k, '#ff9951', 0.84, -0.03);
      glow(c2d, x - 9, yy + 7 * k, 41 * k, 70 * k, '#ffc683', 0.89, -0.045);
      glow(c2d, x - 11, yy, 31 * k, 13 * k, '#ffce91', 0.99, -0.12);
      for (let j = 0; j < 25; j++) {
        const yy2 = yy + ((j * 7) % 160) * k;
        const phase = sin(j * 41.2 + t * 12);
        glow(
          c2d,
          x - 12 + 17 * phase,
          yy2,
          (22 + 17 * sin(j * 12 + t * 6)) * k,
          2.45 * k,
          '#ffd495',
          (0.68 - j * 0.021) * (0.72 + 0.22 * phase),
          -0.17,
        );
      }
    }
    for (const [x, y] of A.markers) {
      glow(c2d, x, y + 91 * k, 12 * k, 70 * k, '#ff6c17', 0.52 + sin(t * 7 + x) * 0.13);
    }
    c2d.globalCompositeOperation = 'source-over';
    // Suspension compresses a few millimetres. Wheel centres stay fixed on the ground.
    const lift = k * (sin(5.7 * t) * 0.9 + sin(11 * t) * 0.29 + sin(2.08 * t) * 1.2);
    c2d.save();
    c2d.translate(0, lift);
    c2d.clip(edge);
    const left = small ? 126 : 725;
    const top = small ? 650 : 230;
    c2d.drawImage(rider, left, top, A.w + 16, A.h + 9, left, top, A.w + 16, A.h + 9);
    c2d.save();
    c2d.clip(glass);
    c2d.globalCompositeOperation = 'screen';
    const phase = (t % 4.6) / 4.6;
    const pos = left + phase * (A.w + 450) - 225;
    glow(c2d, pos, top + 188 * k, 106 * k, 331 * k, '#9fd3ee', 0.23, 0.27);
    glow(c2d, pos - 60 * k, top + 188 * k, 9 * k, 276 * k, '#c6e8ff', 0.09, 0.27);
    glow(c2d, A.win[0], A.win[1], A.win[2], A.win[3], '#ff9143', 0.15 + 0.055 * sin(2.25 * t));
    c2d.restore();
    c2d.restore();
    // Rotate each hub in its own wheel plane. The ellipse is its projection as
    // seen from the front three-quarter tracking camera. Keep the specular light fixed.
    const theta = -t * 22;
    for (const [x, y, rx, ry] of A.rims) {
      c2d.save();
      c2d.translate(x, y);
      c2d.scale(rx, ry);
      c2d.beginPath();
      c2d.arc(0, 0, 1, 0, 2 * PI);
      c2d.clip();
      c2d.rotate(theta);
      for (const opacity of [1, 0.38, 0.24]) {
        c2d.globalAlpha = opacity;
        c2d.drawImage(rider, x - rx, y - ry, rx * 2, ry * 2, -1, -1, 2, 2);
        c2d.rotate(0.135);
      }
      c2d.restore();
      glow(c2d, x - rx * 0.5, y - ry * 0.66, rx * 0.55, ry * 0.58, '#ffd4a9', 0.3, 0.25);
    }
    c2d.globalCompositeOperation = 'screen';
    for (const [x, y] of A.lights) {
      glow(c2d, x, y + lift, 65 * k, 43 * k, '#ff983f', 0.45 + 0.17 * sin(1.84 * t));
      glow(c2d, x, y + lift, 29 * k, 13 * k, '#ffddad', 0.79);
      glow(c2d, x - 13 * k, y + lift, 93 * k, 1.85 * k, '#ffce9a', 0.44, -0.02);
    }
    for (const [x, y] of A.led) {
      glow(c2d, x, y + lift, 75 * k, 20 * k, '#c5ebff', 0.18 + 0.13 * cos(1.7 * t), -0.05);
    }
    c2d.restore();
  }

  function paint(): void {
    if (!ctx || !A || !plate || w <= 0 || h <= 0) return;
    const t = time;
    const small = layout === 'tall';
    const dolly = 1 - Math.pow(1 - min(1, t / 2.55), 3.5);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#061629';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const shift = (small ? 1.5 : min(w * 0.006, 7)) * sin(t * 0.32) + dx * 1.15;
    ctx.translate(gx + shift, gy + dy * 1.5);
    ctx.scale(sw / plate.width, sh / plate.height);
    if (gy > -4) {
      ctx.drawImage(plate, 0, 0, plate.width, 1, 0, -plate.height, plate.width, plate.height + 1);
    }
    ctx.drawImage(plate, 0, 0);
    roadside(ctx, t, small);
    if (gy + sh < h + 4) {
      ctx.drawImage(plate, 0, plate.height - 1, plate.width, 1, 0, plate.height - 1, plate.width, plate.height);
    }
    highway(ctx, t, small);
    ctx.globalCompositeOperation = 'screen';
    if (small) {
      glow(ctx, 741, 596, 304, 138, '#ffa24a', 0.16 + 0.08 * sin(t * 0.73));
    } else {
      glow(ctx, 1467, 189, 350, 93, '#ff9144', 0.15 + 0.08 * sin(t * 0.73));
      glow(ctx, 801 + 90 * sin(t * 0.28), 230, 330, 52, '#b0cee6', 0.115, 0.13);
    }
    ctx.restore();
    coach(ctx, t, dolly, small);
  }

  function size(): void {
    if (destroyed || !A || !plate) return;
    w = hero.clientWidth;
    h = hero.clientHeight;
    if (w <= 0 || h <= 0) return;
    ratio = min(window.devicePixelRatio || 1, 2.5, Math.sqrt(2700000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const form = document.getElementById('booking');
    const compact = layout === 'tall';
    const f = form ? form.offsetTop : h * 0.8;
    const motionEl = motionButton ?? document.getElementById('motion');
    if (compact) {
      const copy = document.querySelector<HTMLElement>('.copy');
      const t = copy ? copy.offsetTop + copy.offsetHeight : 0;
      // Reserve road beneath the front axle and air above the bus, including short phones.
      const available = f - t;
      scale = min((w * 0.782) / A.w, (available * 0.67) / A.h);
      anchor = w * 0.528;
      base = t + (0.508 * available - min(6, max(0, (250 - available) * 0.21))) + A.h * scale * 0.5;
      const motionHeight = motionEl ? motionEl.offsetHeight : 0;
      const top = Math.round(f - motionHeight - max(8, h * 0.018));
      if (motionEl) {
        motionEl.style.top = `${top}px`;
      }
      onMotionTopChange?.(top);
      sw = w * 1.022;
      sh = plate.height * max((w / plate.width) * 0.8, min((w / plate.width) * 1.24, scale * 1.025));
      gx = (w - sw) / 2;
      gy = base - 997 * (sh / 1774);
    } else {
      scale = min((w * 0.506) / A.w, (h * 0.494) / A.h);
      anchor = w * 0.686;
      base = min(h * 0.697, f - max(19, h * 0.062));
      sw = w * 1.022;
      sh = max(h * 1.01, base / 0.692);
      gx = (w - sw) / 2;
      gy = base - sh * (652 / 941);
      if (motionEl) {
        motionEl.style.removeProperty('top');
      }
      onMotionTopChange?.(null);
    }
    paint();
  }

  function render(now: number): void {
    frame = 0;
    if (destroyed || paused || document.hidden || !A) return;
    if (!last) last = now;
    const elapsed = now - last;
    if (elapsed >= 1000 / 60 - 1) {
      time += min(elapsed * 0.001, 0.066);
      last = now;
      dx += (px - dx) * 0.055;
      dy += (py - dy) * 0.055;
      paint();
    }
    frame = requestAnimationFrame(render);
  }

  function start(): void {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (!destroyed && visible && A && !paused && !document.hidden) {
      frame = requestAnimationFrame(render);
    }
  }

  function load(): void {
    if (destroyed) return;
    const key: LayoutMode = tall.matches ? 'tall' : 'wide';
    const ticket = ++rev;
    if (key === layout) {
      size();
      return;
    }
    cache[key] ??= Promise.all([
      loadWebp(`${assetBasePath}hills-${key}.webp`),
      loadWebp(`${assetBasePath}coach-${key}.webp`),
    ]);
    cache[key]
      .then((images) => {
        if (destroyed || rev !== ticket) return;
        [plate, rider] = images;
        A = ART[key];
        layout = key;
        edge = new Path2D(A.outline);
        glass = new Path2D(A.glass);
        trees = roadsideLayer(plate, key === 'tall');
        size();
        start();
      })
      .catch(() => {
        // Ignore image decode failures during teardown or offline environments.
      });
  }

  function setPaused(nextPaused: boolean): void {
    if (destroyed || paused === nextPaused) return;
    paused = nextPaused;
    start();
    onPausedChange?.(paused);
  }

  function togglePaused(): boolean {
    setPaused(!paused);
    return paused;
  }

  const onReducedChange = (): void => {
    const nextReduced = reduced.matches;
    onReducedMotionChange?.(nextReduced);
    setPaused(nextReduced);
  };

  const onVisibilityChange = (): void => {
    start();
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' && !paused && w > 0 && h > 0) {
      px = (2 * e.clientX) / w - 1;
      py = (2 * e.clientY) / h - 1;
    }
  };

  const onPointerLeave = (): void => {
    px = 0;
    py = 0;
  };

  const onTallChange = (): void => {
    load();
  };

  reduced.addEventListener('change', onReducedChange);
  document.addEventListener('visibilitychange', onVisibilityChange);
  hero.addEventListener('pointermove', onPointerMove);
  hero.addEventListener('pointerleave', onPointerLeave);
  tall.addEventListener('change', onTallChange);

  const resizeObserver = new ResizeObserver(() => {
    size();
  });
  resizeObserver.observe(hero);

  const intersectionObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (!entry) return;
    visible = entry.isIntersecting;
    start();
  });
  intersectionObserver.observe(hero);

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!destroyed) size();
    });
  }

  start();
  load();

  return {
    isPaused: () => paused,
    isReducedMotion: () => reduced.matches,
    setPaused,
    togglePaused,
    resize: size,
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      reduced.removeEventListener('change', onReducedChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      tall.removeEventListener('change', onTallChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      glows.clear();
    },
  };
}
