import { useEffect, useRef } from "react";
import { LEAFY, kitty } from "./kitty";
import { DRAWN, branch, house, lake, rain, taps, wool } from "./moments";

type Rgb = string;
export type FlowId = "marble" | "relief" | "rays" | "moon" | "steam" | "page" | "knot" | "lake" | "rain" | "house" | "wool" | "branch" | "kitty";

/** Pictures with water in them, where a touch falls like a drop. */
export const WATER: readonly FlowId[] = ["lake", "rain"];
/** The moment to show when movement is off. */
const STILL: Partial<Record<FlowId, number>> = { lake: 3.4, rain: 6, house: 14, wool: 1.6, branch: 9, kitty: LEAFY };

/** Where the finger or pointer is, and how strongly it is pressing (0 to 1). Shared so the art and the cat react together. */
export const touch = { x: 0.5, y: 0.5, press: 0, held: false };

/** How far the knot has loosened, from 0 (tangled) to 1 (one calm line). It eases towards `to`. */
export const knot = { now: 0, to: 0 };

const TAU = Math.PI * 2;
/** Smooth, never-repeating drift built from a few slow waves. */
const drift = (a: number, b: number, t: number) =>
  Math.sin(a * 1.7 + t * 0.42) * 0.5 + Math.sin(b * 2.3 - t * 0.31 + a) * 0.3 + Math.sin((a + b) * 3.1 + t * 0.55) * 0.2;

export interface Frame { g: CanvasRenderingContext2D; w: number; h: number; t: number; /** Seconds since this picture appeared. */ s: number; css: (name: string) => Rgb }

/** Pushes a point outwards around the finger, so lines part and ripple under it. */
function part(x: number, y: number, w: number, h: number, t: number): [number, number] {
  if (touch.press < 0.01) return [x, y];
  const dx = x - touch.x * w, dy = y - touch.y * h;
  const d = Math.hypot(dx, dy) || 1;
  const reach = Math.min(w, h) * 0.55;
  const k = touch.press * Math.exp(-((d / reach) ** 2)) * (20 + 9 * Math.sin(d / 15 - t * 5));
  return [x + (dx / d) * k, y + (dy / d) * k];
}

function line(f: Frame, n: number, at: (u: number) => [number, number]) {
  f.g.beginPath();
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    const [px, py] = part(x, y, f.w, f.h, f.t);
    if (i) f.g.lineTo(px, py);
    else f.g.moveTo(px, py);
  }
}

export const painters: Record<FlowId, (f: Frame) => void> = {
  lake: (f) => lake(f),
  rain: (f) => rain(f),
  house: (f) => { painters.relief(f); house(f); },
  wool: (f) => { painters.rays(f); wool(f); },
  branch: (f) => { painters.steam(f); branch(f); },
  /** Green marble: broad ribbons that slide past each other like slow water. */
  marble(f) {
    const { g, w, h, t, css } = f;
    const n = 12, step = (w * 1.5) / n;
    const edge = (i: number, v: number) => -w * 0.25 + i * step + drift(i * 0.9, v * 2.2, t * 1.15) * step * 1.25 + Math.sin(v * 5 + t * 0.5 + i) * step * 0.22;
    for (let i = 0; i < n; i++) {
      line(f, 26, (v) => [edge(i, v), v * h]);
      g.lineTo(w * 1.3, h);
      g.lineTo(w * 1.3, 0);
      g.fillStyle = css(["--marble-1", "--marble-2", "--marble", "--marble-3"][i % 4]);
      g.fill();
      g.strokeStyle = css("--vein");
      g.lineWidth = 1.4;
      for (const inset of [0, 0.3, 0.52]) {
        line(f, 26, (v) => [edge(i, v) + step * inset * (0.6 + 0.4 * Math.sin(v * 4 + t * 0.6 + i * 2)), v * h]);
        g.globalAlpha = inset ? 0.4 : 0.95;
        g.stroke();
      }
      g.globalAlpha = 1;
    }
  },
  /** Olive hills in contour lines, travelling steadily sideways. */
  relief(f) {
    const { g, w, h, t, css } = f;
    const tones = [0, 0.13, 0.26, 0.4];
    tones.forEach((dark, k) => {
      const base = h * (0.34 + k * 0.18), tall = h * (0.13 - k * 0.012);
      const y = (u: number, d: number) => base + d + (Math.sin(u * (4.4 + k) + t * (0.42 + k * 0.12) + k * 2) * 0.65 + drift(u * 3, k, t * 1.2) * 0.6) * tall * (1 - d / (h * 0.7));
      line(f, 48, (u) => [u * w, y(u, 0)]);
      g.lineTo(w + 40, h + 40);
      g.lineTo(-40, h + 40);
      g.fillStyle = css("--olive");
      g.fill();
      g.fillStyle = `rgba(36, 44, 12, ${dark})`;
      g.fill();
      g.strokeStyle = "rgba(29, 23, 20, 0.42)";
      g.lineWidth = 1.1;
      for (let j = 1; j < 9; j++) {
        line(f, 48, (u) => [u * w, y(u, j * h * 0.024)]);
        g.stroke();
      }
    });
  },
  /** Rays that breathe outwards in a travelling wave. */
  rays(f) {
    const { g, w, h, t } = f;
    const cx = w / 2, cy = h * 0.52, r = Math.min(w, h) * 0.37, far = Math.hypot(w, h) * 0.6;
    g.strokeStyle = "#1d1714";
    g.lineWidth = 1.2;
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU + t * 0.035;
      const swell = 0.5 + 0.5 * Math.sin(a * 5 - t * 0.9);
      const from = r * (1.06 + swell * 0.2), to = r * 1.35 + (far - r) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a * 3 + t * 0.7)));
      g.globalAlpha = 0.25 + swell * 0.4;
      line(f, 8, (u) => {
        const d = from + (to - from) * u, b = a + Math.sin(d / 60 - t * 0.8) * 0.035;
        return [cx + Math.cos(b) * d, cy + Math.sin(b) * d];
      });
      g.stroke();
    }
    g.globalAlpha = 0.5;
    for (let k = 0; k < 4; k++) {
      line(f, 90, (u) => {
        const a = u * TAU, d = r * (1 - k * 0.035) + Math.sin(a * 6 + t * 0.9 + k * 0.7) * r * 0.018 * (k + 1);
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
      });
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  /** A moon with rings travelling out over dark water. */
  moon(f) {
    const { g, w, h, t, css } = f;
    const s = Math.min(w, h), cx = w * 0.72, cy = h * 0.36, r = s * 0.21;
    g.strokeStyle = "#e9d3a3";
    g.lineWidth = 1;
    for (let k = 0; k < 11; k++) {
      const p = (k + ((t * 0.11) % 1)) / 11;
      g.globalAlpha = 0.6 * Math.sin(p * Math.PI);
      line(f, 80, (u) => {
        const a = u * TAU, d = r * 1.1 + p * s * 0.95 + Math.sin(a * 4 + t * 0.5 + k) * s * 0.012 * (1 + p * 2);
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
      });
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = "#e9d3a3";
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = css("--oxblood");
    g.lineWidth = 1.5;
    for (let y = -r; y < r; y += r / 8) {
      const shade = Math.sin(t * 0.12) * 0.35;
      line(f, 24, (u) => [cx + r * (shade + (y / r) * -0.5) + u * r * 2, cy + y + Math.sin(u * 7 + t * 0.9 + y) * 1.6]);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = "#e9d3a3";
    for (let k = 0; k < 9; k++) {
      g.globalAlpha = 0.12 + k * 0.045;
      line(f, 50, (u) => [u * w, h * (0.72 + k * 0.036) + Math.sin(u * 9 + t * (0.6 + k * 0.05) + k) * s * 0.012 + drift(u * 4, k, t) * s * 0.02]);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  /** Strands of steam that rise, braid and thin out. */
  steam(f) {
    const { g, w, h, t } = f;
    g.strokeStyle = "rgba(29, 23, 20, 0.36)";
    g.lineWidth = 1.1;
    for (let y = 8; y < h + 12; y += 16) {
      line(f, 40, (u) => [u * w, y + Math.sin(u * 5 + t * 0.5 + y * 0.02) * 4.5]);
      g.stroke();
    }
    g.strokeStyle = "#f4ecda";
    g.lineWidth = 1.7;
    [0.2, 0.52, 0.82].forEach((x, k) => {
      for (let i = 0; i < 9; i++) {
        g.globalAlpha = 0.4 + 0.45 * Math.abs(Math.sin(i * 0.8 + k + t * 0.25));
        line(f, 44, (v) => {
          const rise = v * 5.2 + t * 0.75 + k * 2;
          const wide = 0.25 + (1 - v) * 0.9;
          return [w * x + Math.sin(rise) * w * 0.055 * wide + (i - 4) * w * 0.013 * wide * Math.cos(rise * 0.7 + k), v * h];
        });
        g.stroke();
      }
    });
    g.globalAlpha = 1;
  },
  /** A tangled thread that loosens as things become clearer. */
  kitty,
  knot(f) {
    const { g, w, h, t, css } = f;
    knot.now = deviceStill() ? knot.to : knot.now + (knot.to - knot.now) * 0.025;
    const k = knot.now, turns = 10, R = h * 0.36;
    g.strokeStyle = css("--accent");
    g.lineWidth = 2;
    g.lineJoin = "round";
    g.beginPath();
    for (let i = 0; i <= 900; i++) {
      const u = i / 900, a = u * TAU * turns;
      const r = R * (0.95 + 0.3 * Math.sin(a * 0.31 + t * 0.4));
      const kx = w / 2 + Math.cos(a + Math.sin(a * 0.43 + t * 0.3) * 1.6) * r * 1.25;
      const ky = h / 2 + Math.sin(a * 0.83 + Math.cos(a * 0.29 - t * 0.25) * 1.4) * r;
      const x = kx + (u * w - kx) * k ** 1.5, y = ky + (h / 2 + Math.sin(u * 7 - t * 1.1) * h * 0.13 - ky) * k ** 0.8;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  },
  /** Faint currents behind the page. */
  page(f) {
    const { g, w, h, t, css } = f;
    g.strokeStyle = css("--line");
    g.lineWidth = 1.5;
    for (let i = 0; i < 15; i++) {
      g.globalAlpha = 0.18 + 0.24 * (i / 15);
      line(f, 46, (u) => [u * w * 1.02, h * (0.42 + i * 0.043) + Math.sin(u * 4 + t * 0.4 + i * 0.2) * h * 0.045 + drift(u * 2.5, i * 0.16, t) * h * 0.1]);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
};

const deviceStill = () => document.documentElement.dataset.motion === "still";

/** `rest` shows the finished picture and leaves it be. */
export function Flow({ id, className, rest = false }: { id: FlowId; className?: string; rest?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, still = () => rest || deviceStill();
    const g = canvas.getContext("2d")!;
    let styles = getComputedStyle(canvas);
    const cache = new Map<string, string>();
    const css = (name: string) => {
      if (!cache.has(name)) cache.set(name, styles.getPropertyValue(name).trim());
      return cache.get(name)!;
    };
    const born = performance.now();
    let w = 0, h = 0, frame = 0, last = -1, seen = true;

    const draw = (now: number) => {
      if (!w) return;
      if (id !== "page" && id !== "knot" && id !== "kitty") touch.press += ((touch.held ? 1 : 0) - touch.press) * 0.07;
      g.clearRect(0, 0, w, h);
      while (taps.length && now / 1000 + 20 - taps[0].at > 4) taps.shift();
      painters[id]({ g, w, h, t: now / 1000 + 20, s: still() ? STILL[id] ?? 0 : (now - born) / 1000, css });
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // The page behind the words only needs half the frames.
      if (!seen || ((id === "page" || id === "kitty") && now - last < (id === "page" ? 30 : 14))) return;
      last = now;
      draw(now);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      cache.clear();
      styles = getComputedStyle(canvas);
      if (still()) {
        touch.press = 0;
        draw(0);
      } else frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, id === "page" ? 1.5 : 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      g.setTransform(scale, 0, 0, scale, 0, 0);
      draw(still() ? 0 : performance.now());
    });
    size.observe(canvas);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    view.observe(canvas);
    const look = new MutationObserver(start);
    look.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion", "data-look"] });
    const arrived = () => { if (still()) draw(0); };
    addEventListener(DRAWN, arrived);
    start();
    return () => {
      removeEventListener(DRAWN, arrived);
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      look.disconnect();
    };
  }, [id, rest]);
  return <canvas ref={ref} className={className ?? "flow"} aria-hidden="true" />;
}
