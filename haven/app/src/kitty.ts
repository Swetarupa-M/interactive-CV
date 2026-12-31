import type { Frame } from "./Flow";

// The kitty on top of the word Haven. She walks a tangled ball of thread along until it lies straight, then walks home
// with leaves opening behind her, and sits down on the word again.

/** A moment on the word, out with the ball, a hop to turn round, the walk home, and a hop to sit. */
const WAIT = 0.7, OUT = 6.9, HOP = 0.4, BACK = 4.6, HOME = OUT + HOP + BACK;
/** Any time after this shows the finished picture. */
export const LEAFY = 60;
const INK = "#0e0d0c", CREAM = "#f1e6cf";
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

type G = CanvasRenderingContext2D;
const shape = (g: G, points: number[]) => {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath();
};
const strokes = (g: G, lines: number[][], width: number) => {
  g.strokeStyle = CREAM; g.lineWidth = width; g.beginPath();
  for (const [a, b, c, d] of lines) { g.moveTo(a, b); g.lineTo(c, d); }
  g.stroke();
};
/** Black with a pale edge when the page is dark, so she can still be seen. */
function solid(g: G, edge: boolean) {
  if (edge) { g.strokeStyle = CREAM; g.lineWidth = 5; g.stroke(); }
  g.fillStyle = INK; g.fill();
}

function head(g: G, x: number, y: number, tilt: number, edge: boolean, blink: boolean) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  shape(g, [-23, -6, -21, -50, -5, -24, 9, -25, 24, -51, 27, -5, 17, 13, 3, 19, -13, 13]); solid(g, edge);
  strokes(g, [[-17, -40, -13, -24], [21, -41, 17, -24]], 1.6);
  if (blink) strokes(g, [[-14, -3, -3, -1], [9, -1, 20, -3]], 2.4);
  else {
    g.fillStyle = CREAM; shape(g, [-16, -8, -2, -3, -7, 3, -14, 1]); g.fill(); shape(g, [22, -8, 8, -3, 13, 3, 20, 1]); g.fill();
    g.fillStyle = INK; g.fillRect(-9, -6, 3, 8); g.fillRect(14, -6, 3, 8);
  }
  strokes(g, [[1, 7, 6, 7], [-12, 8, -31, 5], [-12, 11, -29, 14], [17, 8, 37, 4], [17, 11, 35, 14]], 1.5);
  g.restore();
}

function walking(g: G, step: number, t: number, edge: boolean) {
  const bob = Math.sin(step * Math.PI * 4) * 1.5;
  // Each foot stays put on the line while the body passes over it, so she never skates.
  const leg = (hip: number, top: number, offset: number) => {
    const u = (((step + offset) % 1) + 1) % 1, down = u < 0.6;
    const foot = hip + (down ? 20 - (u / 0.6) * 40 : -20 + ((u - 0.6) / 0.4) * 40), lift = down ? 0 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 11;
    g.beginPath(); g.moveTo(hip, top + bob); g.quadraticCurveTo(hip + (hip < 0 ? -9 : 6), top * 0.45, foot, -4 - lift); g.lineTo(foot + 7, -4 - lift);
    g.lineJoin = "round"; g.lineCap = "round";
    if (edge) { g.strokeStyle = CREAM; g.lineWidth = 15; g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 10.5; g.stroke();
  };
  leg(-38, -34, 0.5); leg(26, -34, 0);
  g.beginPath(); g.moveTo(-48, -52 + bob); g.bezierCurveTo(-78, -58, -66 + Math.sin(t * 3) * 7, -92, -84 + Math.sin(t * 3) * 10, -104);
  if (edge) { g.strokeStyle = CREAM; g.lineWidth = 13; g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 8.5; g.stroke();
  g.save(); g.translate(0, bob);
  shape(g, [-55, -50, -46, -69, -20, -66, 8, -62, 34, -70, 48, -52, 40, -28, 12, -24, -22, -23, -47, -27]); solid(g, edge);
  strokes(g, [[-40, -60, -30, -54], [-30, -61, -19, -55], [-14, -58, -3, -53], [2, -56, 13, -51], [-26, -47, -14, -43], [-6, -44, 6, -40], [-44, -45, -35, -39], [16, -47, 24, -40]], 1.7);
  g.restore();
  leg(-32, -34, 0); leg(32, -34, 0.5);
  head(g, 50, -58 + bob * 1.4, 0.12 + Math.sin(step * Math.PI * 2) * 0.05, edge, false);
}

function sitting(g: G, t: number, edge: boolean) {
  const sway = Math.sin(t * 1.3);
  g.lineCap = "round";
  g.beginPath(); g.moveTo(-24, -8); g.bezierCurveTo(-58, 0, -70, -18, -60 + sway * 4, -36 - sway * 6);
  if (edge) { g.strokeStyle = CREAM; g.lineWidth = 13; g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 8.5; g.stroke();
  shape(g, [-34, 0, -36, -22, -24, -48, -10, -66, 18, -66, 26, -40, 24, -18, 32, -5, 32, 0]); solid(g, edge);
  strokes(g, [[-24, -36, -17, -26], [-16, -48, -9, -38], [-26, -20, -18, -11], [-8, -32, -1, -21], [6, -46, 11, -35], [14, -28, 15, -10], [-6, -14, 1, -6]], 1.7);
  head(g, 8, -79 + Math.sin(t * 1.7), 0.05 + sway * 0.03, edge, t % 5.3 < 0.16);
}

export function kitty(f: Frame) {
  const { g, w, h, s, t, css } = f, k = 0.31, line = h - 4, left = 20, start = 92, end = w - 22, seat = 54;
  const dark = document.documentElement.dataset.look === "warmDark";
  const walked = clamp((s - WAIT) / (OUT - WAIT)), p = mix(walked, ease(walked), 0.55);
  const ball = mix(start, end, p), R = mix(15, 0, p ** 1.7), turned = s - OUT - HOP, green = ease(turned / 2.5);
  const far = end - 24, back = clamp(turned / BACK), homeward = mix(far, seat, back);
  const twang = s > OUT - 0.3 ? Math.exp(-(s - OUT + 0.3) * 3) * Math.sin((s - OUT + 0.3) * 24) * 4 : 0;

  // The thread: snarled where it leaves the ball, straight by the time she has walked over it.
  const at = (x: number) => {
    const mess = 6 * (1 - ease((ball - x - 28) / 62)) * (1 - ease((s - OUT + 0.7) / 0.6)), u = (x - left) / (end - left);
    const bend = Math.sin(u * 7 + t * 0.7) * 1.8 * green + twang * Math.sin(Math.PI * u);
    return [x + Math.sin(x * 0.52) * mess * 1.25, line - 1 - green * 1.5 + bend - mess * (0.75 + 0.75 * Math.cos(x * 0.43))];
  };
  g.lineCap = "round"; g.lineJoin = "round";
  const stem = () => { g.beginPath(); for (let x = left; x <= ball; x += 1.5) g.lineTo(...(at(x) as [number, number])); g.stroke(); };
  g.lineWidth = 2.4; g.strokeStyle = css("--terracotta"); g.globalAlpha = 1 - green; stem();
  if (green) { g.strokeStyle = css("--vine"); g.globalAlpha = green; stem(); }
  g.globalAlpha = 1;

  // Leaves open one after another, each just after she has passed.
  if (turned > 0) {
    const from = seat + 30, n = Math.floor((end - from) / 13), colours = ["--vine", "--olive", "--vine", "--marigold", "--olive", "--terracotta"];
    for (let i = 0; i < n; i++) {
      const x0 = from + i * 13, passed = (BACK * (far - x0 + 22)) / (far - seat);
      const age = turned - Math.max(0.1, passed), open = age <= 0 ? 0 : 1 - Math.exp(-age * 4) * Math.cos(age * 7);
      if (open <= 0) continue;
      const [x, y] = at(x0), long = ((i % 2 ? 14 : 19) + hash(i) * 6) * open, wide = long * 0.24, lean = (i % 2 ? 1.02 : 0.2) + (hash(i + 30) - 0.5) * 0.3 + Math.sin(t * 1.1 + i) * 0.05;
      g.save(); g.translate(x, y); g.rotate(lean);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-wide * 1.5, -long * 0.35, -wide, -long * 0.8, 0, -long); g.bezierCurveTo(wide, -long * 0.8, wide * 1.5, -long * 0.35, 0, 0);
      g.fillStyle = css(colours[Math.floor(hash(i + 7) * 6)]); g.fill();
      g.strokeStyle = css("--bg"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -long * 0.74); g.stroke();
      g.restore();
    }
  }

  // The ball turns exactly as far as it travels.
  if (R > 1.5) {
    g.save(); g.translate(ball, line - R); g.rotate((ball - start) / Math.max(7, R));
    g.fillStyle = css("--bg"); g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.fill();
    g.strokeStyle = css("--terracotta"); g.lineWidth = 1.7; g.beginPath();
    for (let i = 0; i <= 190; i++) {
      const a = i * 0.21, r = R * (0.72 + 0.34 * Math.sin(a * 2.37) * Math.cos(a * 0.71));
      g.lineTo(Math.cos(a + Math.sin(a * 0.63) * 1.7) * r, Math.sin(a * 1.13) * r);
    }
    g.stroke(); g.restore();
  }

  const place = (x: number, y: number, flip: number, squash = 1) => { g.translate(x, line - y); g.scale((k * flip) / squash, k * squash); };
  const jump = (since: number) => Math.sin(clamp(since / HOP) * Math.PI) * 9;
  g.save();
  if (s < HOME + HOP / 2) {
    const home = s > OUT + HOP / 2, x = home ? homeward : Math.min(far, ball - R - 24);
    place(x, jump(s - OUT) + jump(s - HOME), home ? -1 : 1);
    walking(g, (home ? far - x : x) / (67 * k), t, dark);
  } else {
    const land = s - HOME - HOP;
    place(seat, jump(s - HOME), 1, land > 0 ? 1 - Math.exp(-land * 7) * Math.cos(land * 16) * 0.12 : 1.05);
    sitting(g, t, dark);
  }
  g.restore();
}
