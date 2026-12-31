import type { Frame } from "./Flow";

// Small scenes that play out in the picture. Each is drawn from `s`, the seconds since it began, so the film can use them too.

/** Where the drawings are, and any that have been asked for so far. */
export const art = { base: "cats/", loaded: new Map<string, HTMLImageElement>() };
/** Sent when a drawing arrives, so a picture that isn't moving can be drawn again. */
export const DRAWN = "haven-drawn";
export function drawing(name: string): HTMLImageElement {
  let image = art.loaded.get(name);
  if (!image) {
    image = new Image();
    image.onload = () => dispatchEvent(new Event(DRAWN));
    image.src = `${art.base}${name}.webp`;
    art.loaded.set(name, image);
  }
  return image;
}
const LAYERS = { climb: 6, play: 4, ball: 1, bird: 3, branch: 1, house: 2, back: 2 };
export const allDrawings = () => Object.entries(LAYERS).flatMap(([name, n]) => Array.from({ length: n }, (_, i) => drawing(`${name}-${i}`)));

/** Fingertip drops on the water, newest last. `at` is on the same clock as Frame.t. */
export const taps: Array<{ x: number; y: number; at: number }> = [];

/** Optional placing, for when a scene shares the frame with something else. */
export interface Place { x?: number; size?: number; pace?: number; amount?: number; ground?: number; sun?: number; /** Keeps drops this far down the water, clear of any words. */ near?: number }

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const INK = "#0e0d0c", CREAM = "#f1e6cf";

type G = CanvasRenderingContext2D;
/** Runs `draw` in the 1024-unit space of a drawing, with (ax, ay) placed at (x, y). */
function sprite(g: G, x: number, y: number, k: number, ax: number, ay: number, draw: () => void, turn = 0, flip = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k * flip, k);
  g.translate(-ax, -ay);
  draw();
  g.restore();
}
/** One layer, turned about its own joint. */
function layer(g: G, name: string, turn = 0, px = 512, py = 512, dx = 0, dy = 0, stretch = 1) {
  const image = drawing(name);
  if (!image.complete || !image.naturalWidth) return;
  g.save();
  g.translate(px + dx, py + dy);
  g.rotate(turn);
  g.scale(1, stretch);
  g.drawImage(image, -px, -py, 1024, 1024);
  g.restore();
}

function ring(g: G, x: number, y: number, age: number, reach: number, life = 2.6) {
  for (let j = 0; j < 4; j++) {
    const a = age - j * 0.26;
    if (a <= 0 || a > life) continue;
    g.globalAlpha = 0.95 * (1 - a / life) ** 1.4;
    const r = reach * (1 - (1 - a / life) ** 2);
    g.beginPath();
    g.ellipse(x, y, r, r * 0.27, 0, 0, 7);
    g.stroke();
  }
  if (age < 0.36) { // the splash
    const up = Math.sin((age / 0.36) * Math.PI) * reach * 0.34;
    g.globalAlpha = 1;
    for (const k of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(x + k * reach * 0.06, y);
      g.lineTo(x + k * reach * (0.1 + age * 0.4), y - up * (k ? 0.65 : 1));
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

/** When and where the k-th drop lands, in shares of the width and of the water's depth. */
export const DROP_EVERY = 1.05;
export const dropAt = (k: number) => k * DROP_EVERY + hash(k) * 0.4;

/** Single drops falling into still water. */
function drops(f: Frame, top: number, near = 0) {
  const { g, w, h, s } = f, unit = Math.min(w, h);
  g.strokeStyle = g.fillStyle = CREAM;
  g.lineWidth = Math.max(1.4, unit / 300);
  g.lineCap = "round";
  const now = s;
  for (let k = Math.max(0, Math.floor(now / DROP_EVERY) - 4); k <= now / DROP_EVERY + 1; k++) {
    const age = now - dropAt(k), depth = 0.1 + near + hash(k + 50) * (0.7 - near);
    const x = w * (0.06 + 0.88 * ((hash(k + 9) + k * 0.41) % 1)), y = top + depth * (h - top);
    if (age < 0 && age > -0.5) {
      const fy = y - (1 - (1 + age / 0.5) ** 2) * (y + 30), r = unit * 0.011;
      g.beginPath();
      g.moveTo(x, fy - r * 3.6);
      g.quadraticCurveTo(x + r * 1.5, fy, x, fy + r);
      g.quadraticCurveTo(x - r * 1.5, fy, x, fy - r * 3.6);
      g.fill();
    } else if (age >= 0) ring(g, x, y, age, unit * (0.1 + depth * 0.22));
  }
  for (const tap of taps) ring(g, tap.x * w, Math.max(top + 6, tap.y * h), f.t - tap.at, unit * 0.34);
}

/** A cat at the end of a jetty, looking out over a lake. */
export function lake(f: Frame, place: Place = {}) {
  const { g, w, h, t, css } = f, unit = Math.min(w, h), top = h * 0.47;
  g.fillStyle = css("--marble-3");
  g.fillRect(0, 0, w, top);
  const sun = { x: w * (place.sun ?? 0.3), y: top - unit * 0.17, r: unit * 0.12 };
  g.fillStyle = "#e9d3a3";
  g.beginPath(); g.arc(sun.x, sun.y, sun.r, 0, 7); g.fill();
  // Hills, far to near
  (["--marble-2", "--marble", "--marble-1"] as const).forEach((colour, k) => {
    const y = (u: number) => top - unit * (0.13 - k * 0.035) * (1 + 0.8 * Math.sin(u * (4 + k * 1.7) + k * 2.1 + 0.4) + 0.3 * Math.sin(u * 11 + k));
    g.fillStyle = css(colour);
    g.beginPath(); g.moveTo(0, top + 2);
    for (let i = 0; i <= 60; i++) g.lineTo((i / 60) * w, Math.min(top, y(i / 60)));
    g.lineTo(w, top + 2); g.fill();
    g.strokeStyle = css("--vein"); g.globalAlpha = 0.35; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const u = hash(i + k * 60), x = u * w, yy = Math.min(top, y(u)) + 4 + hash(i + 7) * unit * 0.03; if (yy < top - 3) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + unit * 0.02, yy + unit * 0.012); g.stroke(); } }
    g.globalAlpha = 1;
  });
  g.fillStyle = css("--marble-1");
  g.fillRect(0, top, w, h - top);
  // The water: slow lines, with the light broken up in them
  g.strokeStyle = css("--vein");
  for (let k = 0; k < 17; k++) {
    const d = ((k + 0.5) / 17) ** 1.5, y = top + d * (h - top);
    g.globalAlpha = 0.2 + d * 0.2; g.lineWidth = 0.8 + d;
    g.beginPath();
    for (let i = 0; i <= 50; i++) { const u = i / 50, yy = y + Math.sin(u * (16 - d * 8) + t * 0.9 + k * 1.9) * (1 + d * 5); if (i) g.lineTo(u * w, yy); else g.moveTo(0, yy); }
    g.stroke();
  }
  g.strokeStyle = "#e9d3a3"; g.lineCap = "round";
  for (let k = 0; k < 11; k++) {
    const d = (k + 0.6) / 11, y = top + d * d * (h - top) * 0.8 + 3, half = sun.r * (0.95 - d * 0.55) * (0.75 + 0.25 * Math.sin(t * 1.4 + k * 2.3));
    g.globalAlpha = 0.85 - d * 0.55; g.lineWidth = 2 + d * 3;
    const x = sun.x + Math.sin(t * 0.8 + k * 1.7) * unit * 0.012;
    g.beginPath(); g.moveTo(x - half, y); g.lineTo(x + half, y); g.stroke();
  }
  g.globalAlpha = 1;
  drops(f, top, place.near);
  // Jetty and cat
  const cx = w * (place.x ?? 0.68), k = (unit * (place.size ?? 0.66)) / 1024, end = h * (place.ground ?? 0.9), half = k * 330;
  g.fillStyle = css("--tile"); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, k * 7);
  g.beginPath(); g.moveTo(cx - half, end - k * 46); g.lineTo(cx + half, end - k * 46); g.lineTo(cx + half * 1.5, h + 4); g.lineTo(cx - half * 1.5, h + 4); g.closePath(); g.fill(); g.stroke();
  for (let y = end - k * 10, step = k * 44; y < h; y += step, step *= 1.16) { const p = (y - end + k * 46) / (h + 4 - end + k * 46), x = half * (1 + 0.5 * p); g.beginPath(); g.moveTo(cx - x, y); g.lineTo(cx + x, y); g.stroke(); }
  sprite(g, cx, end, k, 512, 1010, () => {
    layer(g, "back-0", Math.sin(t * 0.7) * 0.012, 512, 1000);
    layer(g, "back-1", 0.05 + Math.sin(t * 1.1) * 0.15, 676, 952);
  });
}

/** Rain into a puddle. `amount` runs from 1 (steady) to 0 (it stops). */
export function rain(f: Frame, place: Place = {}) {
  const { g, w, h, s, t } = f, unit = Math.min(w, h), amount = place.amount ?? 1, top = h * (place.ground ?? 0.72);
  // Clouds, in cut paper
  for (let c = 0; c < 3; c++) {
    const x = ((c * 0.42 + t * 0.012) % 1.35 - 0.18) * w, y = h * (0.1 + 0.07 * (c % 2)), r = unit * (0.12 + 0.03 * c);
    g.fillStyle = INK; g.globalAlpha = 1;
    g.beginPath(); g.moveTo(x - r * 2, y + r * 0.6);
    for (const [dx, dy] of [[-1.7, 0.1], [-1.1, 0], [-0.8, -0.6], [0, -0.8], [0.6, -0.3], [1.2, -0.3], [1.6, 0.2], [2, 0.6]]) g.lineTo(x + dx * r, y + dy * r);
    g.closePath(); g.fill();
    g.strokeStyle = CREAM; g.lineWidth = 1; g.globalAlpha = 0.5;
    for (let i = 0; i < 26; i++) { const u = hash(i + c * 40) * 2.6 - 1.5, v = hash(i + 90) * 0.5 - 0.05; g.beginPath(); g.moveTo(x + u * r, y + v * r); g.lineTo(x + u * r + r * 0.18, y + v * r + r * 0.02); g.stroke(); }
  }
  g.fillStyle = INK; g.globalAlpha = 0.24;
  g.fillRect(0, top, w, h - top);
  g.strokeStyle = CREAM; g.lineCap = "round"; g.lineWidth = Math.max(1.3, unit / 340);
  const COUNT = 64;
  for (let k = 0; k < COUNT; k++) {
    if (hash(k + 300) > amount) continue;
    const life = 1.9, run = s / life + hash(k), turn = Math.floor(run), age = (run - turn) * life;
    const x = hash(k * 3.1 + turn * 7.7) * w * 1.1, y = top + hash(k * 5.3 + turn * 2.9) * (h - top) * 0.96;
    if (age < 0.6) {
      const p = age / 0.6, fy = -20 + p * (y + 20), fx = x - (1 - p) * h * 0.09;
      g.globalAlpha = 0.72;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - unit * 0.0075, fy - unit * 0.06); g.stroke();
    } else ring(g, x, y, (age - 0.6) * 1.5, unit * 0.085, 1.9);
  }
  for (const tap of taps) ring(g, tap.x * w, Math.max(top + 6, tap.y * h), f.t - tap.at, unit * 0.3);
  g.globalAlpha = 1;
}

/** The climbing cat, `gone` being how far it has climbed. */
function climber(g: G, x: number, y: number, k: number, gone: number, turn: number) {
  const step = Math.sin(gone / 34), reach = step * 62;
  sprite(g, x, y, k, 512, 600, () => {
    layer(g, "climb-0", Math.sin(gone / 50) * 0.34, 512, 850);
    layer(g, "climb-1", step * 0.12, 440, 780, 0, reach * 0.8);
    layer(g, "climb-2", step * 0.12, 584, 780, 0, -reach * 0.8);
    layer(g, "climb-3", 0, 440, 520, 0, -reach);
    layer(g, "climb-4", 0, 584, 520, 0, reach);
    layer(g, "climb-5", 0, 512, 640);
  }, turn + step * 0.055);
}

const HOUSE_LOOP = 36;
/** A cat climbs the drainpipe, crosses the tiles and sits by the chimney, while a vine grows up the wall. */
export function house(f: Frame, place: Place = {}) {
  const { g, w, h, t } = f, unit = Math.min(w, h), k = (unit * (place.size ?? 0.74)) / 1024;
  const s = (f.s * (place.pace ?? 1)) % HOUSE_LOOP;
  const CAT = 0.4, up = 700, across = 330, climbed = ease(s / 8.2) * 0.35 * (up + across) + clamp(s / 8.2) * 0.65 * (up + across);
  const landed = 8.2, sitting = s > landed, going = ease((s - HOUSE_LOOP + 2) / 1.6);
  const seat = (g2: G) => {
    const hop = s < landed + 0.4 ? Math.sin(((s - landed) / 0.4) * Math.PI) * 26 : 0;
    sprite(g2, 566, 208 - hop + going * 420, CAT, 512, 1010, () => {
      layer(g2, "back-0", Math.sin(t * 0.7) * 0.014, 512, 1000);
      layer(g2, "back-1", 0.05 + Math.sin(t * 1.3) * 0.16, 676, 952);
    });
  };
  sprite(g, w * (place.x ?? 0.5), h, k, 512, 1020, () => {
    layer(g, "house-0");
    // The vine
    const grown = ease(f.s * (place.pace ?? 1) / 9.5);
    const at = (u: number): [number, number] => u < 0.68 ? [238 + Math.sin(u * 22) * 15, 1030 - (u / 0.68) * 560] : [238 + ((u - 0.68) / 0.32) * 420, 470 + Math.sin(u * 40) * 11];
    g.strokeStyle = g.fillStyle = "#47561a"; g.lineWidth = 9; g.lineCap = g.lineJoin = "round";
    g.beginPath();
    for (let i = 0; i <= 160 * grown; i++) { const [x, y] = at(i / 160); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
    for (let i = 1; i < 26; i++) {
      const u = i / 26, open = 1 - (1 - clamp((grown - u) * 9)) ** 3;
      if (open <= 0) continue;
      const [x, y] = at(u), side = i % 2 ? 1 : -1, a = u < 0.68 ? -Math.PI / 2 : 0;
      g.save(); g.translate(x, y); g.rotate(a + side * (0.9 + Math.sin(t * 1.2 + i) * 0.08)); g.scale(open * 1.5, open * 1.5 * side);
      g.fill(new Path2D("M0 0C10-14 30-13 46 0C30 8 12 9 0 0Z")); g.restore();
    }
    if (going > 0) seat(g);
    // Chimney smoke
    g.strokeStyle = CREAM; g.lineWidth = 5;
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, x = 352 + j * 28 + Math.sin(u * 5 - t * 1.4 + j) * 26 * u - u * 50, y = 92 - u * 150; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.globalAlpha = 0.55; g.stroke();
    }
    g.globalAlpha = 1;
    layer(g, "house-1");
    if (!sitting) {
      if (climbed < up) climber(g, 772, 1190 - climbed, CAT, climbed, 0);
      else {
        const p = (climbed - up) / across, bend = ease(p * 4);
        climber(g, 772 - p * 200, 490 - p * 330 + Math.sin(p * Math.PI) * 20, CAT, climbed, -0.55 * bend * (1 - ease((p - 0.75) * 4)));
      }
    } else if (going === 0) seat(g);
  });
}

export const BAT_EVERY = 4.4, BAT_AT = 0.5;
/** A cat batting a cotton ball, which rolls away and comes back. */
export function wool(f: Frame, place: Place = {}) {
  const { g, w, h, t } = f, unit = Math.min(w, h), k = place.size ? (unit * place.size) / 1024 : Math.min((w * 0.92) / 1400, (h * 0.8) / 1000), ground = h * (place.ground ?? 0.95);
  const p = f.s % BAT_EVERY, since = p - BAT_AT, R = 92, FAR = 380;
  const away = since < 0 ? 0 : since < 1.7 ? 1 - (1 - since / 1.7) ** 2.6 : since < 2 ? 1 : 1 - ease((since - 2) / 1.75);
  const x = 24 - away * FAR, bounce = since > 0 && since < 1.1 ? Math.abs(Math.sin(since * 6.4)) * 120 * (1 - since / 1.1) : 0;
  const wind = ease((p - BAT_EVERY + 0.55) / 0.5) + (since < 0 ? 1 : 0), slam = since < 0 ? ease(p / BAT_AT) ** 3 : 1;
  const lift = Math.min(1, wind) * (since < 0 ? 1 - slam : 1), eager = ease((since - 2.2) / 0.8) * (since > 0 ? 1 : 0);
  sprite(g, w * (place.x ?? 0.5), ground, k, place.x === undefined ? 330 : 512, 936, () => {
    const middle = 936 - R - bounce;
    // A loose strand trails from the ball and under the cat
    g.strokeStyle = CREAM; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, middle + R * 0.7);
    for (let i = 1; i <= 40; i++) { const u = i / 40; g.lineTo(x + u * (1120 - x), 934 - Math.abs(Math.sin(u * 9 + away * 3)) * 26 * (1 - u) + (1 - u) ** 8 * (middle + R * 0.7 - 934)); }
    g.stroke();
    const wiggle = Math.sin(t * 15) * 0.012 * eager;
    layer(g, "play-0", 0.05 + Math.sin(t * 2.4) * 0.17 + wiggle * 3, 872, 600);
    layer(g, "play-1", wiggle, 512, 936, 0, 0, 1 + Math.sin(t * 1.6) * 0.008);
    layer(g, "play-3", lift * 0.62, 510, 800);
    sprite(g, x, middle, R / 450, 512, 512, () => layer(g, "ball-0"), (x - 24) / R);
    layer(g, "play-2", 0.1 * away - 0.16 * lift + wiggle, 380, 700, -away * 26, away * 16 - lift * 26);
    // Bits of fluff knocked loose
    if (since > 0 && since < 2.4) for (let i = 0; i < 7; i++) {
      const a = since * (0.5 + hash(i) * 0.4), px = 0 - (60 + hash(i + 4) * 260) * (1 - Math.exp(-a * 2)), py = 800 - 150 * hash(i + 8) * (1 - Math.exp(-a * 3)) - 60 + a * 60 + Math.sin(a * 5 + i) * 10;
      g.globalAlpha = 1 - since / 2.4; g.fillStyle = CREAM; g.beginPath(); g.ellipse(px, py, 9 + hash(i) * 7, 7 + hash(i + 2) * 5, i, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  });
}

export const LANDS = 2.6;
const BRANCH_LOOP = 27, LEAVES = 21;
/** A bird flies in and settles on a branch, which dips under it. */
export function branch(f: Frame, place: Place = {}) {
  const { g, w, h, t } = f, unit = Math.min(w, h), k = (unit * (place.size ?? 1.05)) / 1024, s = f.s % BRANCH_LOOP;
  const since = s - LANDS, gone = s - LEAVES;
  const dip = (a: number, by: number) => (a > 0 ? Math.exp(-a * 1.5) * Math.sin(a * 7.5) * by : 0);
  const bend = -0.008 * Math.sin(t * 0.9) - (since > 0 && gone < 0 ? 0.025 * ease(since * 2) : 0) - dip(since, 0.055) + dip(gone, 0.04);
  sprite(g, w + 4, h * (place.ground ?? 0.52), k, 1024, 500, () => {
    layer(g, "branch-0");
    if (gone > 3) return;
    const flying = since < 0 || gone > 0;
    let x = 520, y = 508, turn = 0, wing = 1, flip = 1;
    if (since < 0) {
      const p = clamp(s / LANDS), q = 1 - (1 - p) ** 1.8;
      x += (1 - q) * 1050; y -= (1 - q) * 620 - Math.sin(q * Math.PI) * 60 + Math.sin(s * 5) * 26 * (1 - q);
      turn = -0.24 * (1 - q) + 0.34 * ease((p - 0.72) / 0.18) * (1 - ease((p - 0.92) / 0.08));
    } else if (gone > 0) {
      const q = (gone / 3) ** 1.5;
      x -= q * 1500; y -= q * 900 + Math.sin(gone * 5) * 14; turn = 0.25;
    } else { // little hops, looking one way and then the other
      const beat = Math.floor(since / 3.1), into = since - beat * 3.1;
      if (beat && into < 0.26) y -= Math.sin((into / 0.26) * Math.PI) * 34;
      flip = beat % 2 ? -1 : 1;
      turn = Math.sin(since * 2.1) * 0.035 + (into > 1.2 && into < 2 ? 0.1 * Math.sin(((into - 1.2) / 0.8) * Math.PI) : 0);
    }
    if (flying) wing = Math.sin(s * 25) * 1.25 - 0.3;
    sprite(g, x, y, 0.34, 466, 822, () => {
      if (!flying || (since < 0 && since > -0.4)) layer(g, "bird-0");
      layer(g, "bird-1", 0, 512, 560);
      layer(g, "bird-2", flying ? -0.1 : 0, 430, 540, 0, 0, wing);
    }, turn, flip);
    if (since > 0 && since < 5) { // a leaf shaken loose
      g.save(); g.translate(300 + Math.sin(since * 2.4) * 60, 540 + since * 130); g.rotate(Math.sin(since * 2.4) * 0.8); g.scale(1.2, 1.2);
      g.fillStyle = "#9ca653"; g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(50, -46, 100, -10); g.quadraticCurveTo(70, 34, 0, 0); g.fill(); g.stroke(); g.restore();
    }
  }, bend);
}
