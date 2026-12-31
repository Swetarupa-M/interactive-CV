// The film, drawn one exact frame at a time: window.show(n) paints frame n.
import { knot, painters, touch, type FlowId } from "../app/src/Flow";
import { allDrawings, art, drawing, branch, house, lake, rain, taps, wool, type Place } from "../app/src/moments";

const FPS = 30, W = 1920, H = 1080, LEAD = 0.7, WAVE = 1.15;
type Lines = Array<{ secs: number; sentences: Array<{ text: string; at: number }> }>;
type Part = "body" | "head" | "tail";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const out = (v: number) => 1 - (1 - clamp(v)) ** 4;
const div = (cls: string, into: HTMLElement) => { const d = document.createElement("div"); d.className = cls; into.append(d); return d; };

interface Spec {
  tone: "dark" | "light"; colour: string; flow?: FlowId; flowW?: number; flowX?: number; fadeLeft?: boolean;
  words: { x: number; w: number; size: number; big?: number; top?: number; each?: Array<[x: number, y: number, w?: number, size?: number]> }; phone?: { x: number; clip: string; offset?: number; then?: { at: number; clip: string } }; from: "up" | "left" | "down";
  cats?: Array<{ id: string; size: number; x: number; y: number; delay?: number; /** Comes down from above instead of up from below. */ down?: boolean }>; extra?: (g: CanvasRenderingContext2D, t: number) => void; /** Drawn over the cats. */ front?: (g: CanvasRenderingContext2D, t: number) => void;
}

const neck: Record<string, [number, number]> = { peek: [50, 98], mug: [50, 50], book: [50, 56], scarf: [50, 50], back: [66, 93], blanket: [50, 60], loaf: [30, 55], glare: [50, 70] };
const parts: Record<string, Part[]> = { glare: ["body", "head"], peek: ["body", "head"], mug: ["body", "head", "body"], book: ["body", "head", "body"], scarf: ["body", "head", "body"], back: ["body", "tail"], blanket: ["body", "head", "body"] };

/** The tiled ledge the draped cat lies on. */
function ledge(g: CanvasRenderingContext2D) {
  const top = 690;
  g.fillStyle = "#ded4c0";
  g.fillRect(0, top, W, H - top);
  g.save();
  g.beginPath(); g.rect(0, top, W, H - top); g.clip();
  g.strokeStyle = "#bfb49b"; g.lineWidth = 9;
  for (let y = 0; y < 3; y++) for (let x = -1; x < 10; x++) {
    const cx = x * 220 + 110, cy = top + 100 + y * 220;
    for (const r of [44, 66, 88]) { g.setLineDash([17, 7]); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    g.fillStyle = "#c98f2e";
    g.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 10 : 27; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.fill();
  }
  g.restore();
}

/** A whale that swims past the moon, drawn like the cats: flat black with scratched lines. */
function whale(g: CanvasRenderingContext2D, t: number) {
  if (t < 0.7) return;
  const L = 640, swim = t - 0.7, cx = 380 + swim * 270, cy = 175 + Math.sin(swim * 0.9) * 34;
  const spine = (u: number): [number, number] => [cx + (0.5 - u) * L, cy + Math.sin(u * 3.2 - swim * 2.1) * 34 * u * u + u * 8];
  const nose = (u: number) => (u < 0.2 ? Math.sqrt(1 - (1 - u / 0.2) ** 2) : 1);
  const top = (u: number) => nose(u) * (14 + 66 * Math.cos(Math.max(0, u - 0.22) * 1.95) ** 1.4);
  const low = (u: number) => nose(u) * (12 + 84 * Math.cos(Math.max(0, u - 0.2) * 1.93) ** 2.2);
  g.fillStyle = "#0d0a09"; g.strokeStyle = "#e9d3a3"; g.lineWidth = 2; g.lineJoin = g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i <= 50; i++) { const u = i / 50, [x, y] = spine(u); g.lineTo(x, y - top(u) ); }
  const [tx, ty] = spine(1), flick = Math.sin(3.2 - swim * 2.1 + 0.8) * 26;
  g.lineTo(tx - 40, ty - 12 + flick * 0.4); g.quadraticCurveTo(tx - 86, ty - 46 + flick, tx - 128, ty - 40 + flick); g.quadraticCurveTo(tx - 96, ty + flick * 0.7, tx - 84, ty + 4 + flick * 0.6);
  g.quadraticCurveTo(tx - 98, ty + 22 + flick, tx - 122, ty + 48 + flick); g.quadraticCurveTo(tx - 70, ty + 40 + flick * 0.7, tx - 34, ty + 12 + flick * 0.4);
  for (let i = 50; i >= 0; i--) { const u = i / 50, [x, y] = spine(u); g.lineTo(x, y + low(u) ); }
  g.closePath(); g.fill(); g.stroke();
  for (let k = 0; k < 9; k++) { // throat grooves
    g.globalAlpha = 0.75; g.beginPath();
    for (let i = 0; i <= 16; i++) { const u = 0.05 + (i / 16) * (0.4 - k * 0.012), [x, y] = spine(u); g.lineTo(x, y + low(u) * (0.32 + k * 0.075)); }
    g.stroke();
  }
  for (let k = 0; k < 46; k++) { // scratches along the back
    const u = 0.1 + (k * 0.618 % 1) * 0.75, [x, y] = spine(u), d = top(u) * (0.15 + (k * 0.377 % 1) * 0.7);
    g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, y - d); g.lineTo(x - 22, y - d + 4); g.stroke();
  }
  g.globalAlpha = 1;
  const [ex, ey] = spine(0.2); g.fillStyle = "#f4ecda"; g.beginPath(); g.ellipse(ex, ey + 12, 8, 4.5, -0.15, 0, 7); g.fill();
  const [fx, fy] = spine(0.33), wave = Math.sin(swim * 1.6) * 0.25;
  g.save(); g.translate(fx, fy + 52); g.rotate(0.5 + wave); g.fillStyle = "#0d0a09"; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-60, 10, -150, 74); g.quadraticCurveTo(-60, 60, 22, 14); g.closePath(); g.fill(); g.stroke(); g.restore();
}

/** The same knot as in the app, large, loosening as the guesses get closer. */
function untangle(g: CanvasRenderingContext2D, t: number) {
  const k = 0.12 + 0.2 * ease((t - 2.8) / 1) + 0.28 * ease((t - 5.2) / 1) + 0.4 * ease((t - 7.6) / 1);
  knot.now = knot.to = k;
  g.save(); g.globalAlpha = 0.5; g.translate(0, 90);
  painters.knot({ g, w: W, h: 900, t: t * 1.6 + 5, s: t, css: () => "#d2803f" });
  g.restore();
  const clear = g.createLinearGradient(0, 0, W, 0);
  clear.addColorStop(0.46, "#5b191dff"); clear.addColorStop(0.6, "#5b191d00");
  g.fillStyle = clear; g.fillRect(0, 0, W, H);
}

/** Places one of the app's living pictures in the frame. */
const colours: Record<string, string> = { "--marble": "#44521f", "--marble-1": "#2f3a16", "--marble-2": "#5f6f33", "--marble-3": "#4b5a35", "--vein": "#93a261", "--tile": "#ded4c0" };
const live = (paint: (f: Parameters<typeof lake>[0], place?: Place) => void, place: Place | ((t: number) => Place), wait = 0) =>
  (g: CanvasRenderingContext2D, t: number) => paint({ g, w: W, h: H, t: t + 20, s: Math.max(0, t - wait), css: (n) => colours[n] }, typeof place === "function" ? place(t) : place);

/** A drawing from the app, with its bottom centre at (x, y). */
const CAST: Record<string, string[]> = { loaf: ["loaf-0", "loaf-1", "loaf-2"] };
function cat(g: CanvasRenderingContext2D, id: string, x: number, y: number, size: number, t: number) {
  g.save(); g.translate(x, y); g.scale(size / 1024, size / 1024); g.translate(-512, -1024);
  CAST[id].forEach((name, k) => {
    g.save();
    if (k === 1) { const [px, py] = [312, 560]; g.translate(px, py); g.rotate(Math.sin(t * 0.9) * 0.05); g.translate(-px, -py); }
    g.drawImage(drawing(name), 0, 0, 1024, 1024);
    g.restore();
  });
  g.restore();
}
const mix = (a: number[], b: number[], p: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(" ")})`;
const DARK = "#0e0d0c", PAPER = "#f1e6cf";
const text = (g: CanvasRenderingContext2D, words: string, x: number, y: number, size: number, colour: string, weight = 700) => {
  g.fillStyle = colour; g.font = `${weight} ${size}px Fraunces`; g.textAlign = "center"; g.fillText(words, x, y);
};
const pop = (v: number) => { const p = clamp(v); return p === 1 ? 1 : 1 - Math.cos(p * 7.5) * Math.exp(-p * 4.5); };

/** One important task, and the whole day going by without it. Times match the script. */
const TEA = 4.4, PHONE = 7.2, EVENING = 9.0;
function day(g: CanvasRenderingContext2D, t: number) {
  const late = ease((t - EVENING + 0.2) / 1.6), gone = 0.55 * ease((t - TEA) / 2.6) + 0.45 * ease((t - PHONE) / 3.4);
  g.fillStyle = mix([75, 90, 36], [42, 13, 18], late); g.fillRect(0, 0, W, H);
  // The window: the sun goes down, then the moon comes up
  g.save(); g.translate(1010, 90);
  g.beginPath(); g.rect(0, 0, 400, 430); g.fillStyle = mix([233, 211, 163], [22, 24, 46], ease((gone - 0.35) / 0.6)); g.fill(); g.clip();
  const sun = gone * 1.25;
  g.fillStyle = mix([253, 201, 3], [210, 90, 50], gone); g.beginPath(); g.arc(90 + sun * 210, 110 + sun * sun * 400, 56, 0, 7); g.fill();
  g.fillStyle = PAPER; g.beginPath(); g.arc(280, 460 - 330 * ease((t - EVENING) / 1.8), 46, 0, 7); g.fill();
  g.fillStyle = mix([95, 111, 51], [18, 22, 14], late);
  g.beginPath(); g.moveTo(0, 430); for (let i = 0; i <= 40; i++) g.lineTo(i * 10, 350 - Math.sin(i / 6) * 24); g.lineTo(400, 430); g.fill();
  g.restore();
  g.strokeStyle = DARK; g.lineWidth = 18; g.strokeRect(1010, 90, 400, 430);
  g.lineWidth = 9; g.beginPath(); g.moveTo(1210, 90); g.lineTo(1210, 520); g.moveTo(1010, 305); g.lineTo(1410, 305); g.stroke();
  // The clock runs from ten in the morning to eight in the evening
  g.save(); g.translate(1650, 250); g.fillStyle = PAPER; g.beginPath(); g.arc(0, 0, 138, 0, 7); g.fill(); g.lineWidth = 14; g.stroke();
  for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * Math.PI / 6); g.lineWidth = k % 3 ? 5 : 10; g.beginPath(); g.moveTo(0, -118); g.lineTo(0, -98); g.stroke(); g.restore(); }
  const hour = 10 + gone * 10; g.lineCap = "round";
  g.save(); g.rotate(hour * Math.PI / 6); g.lineWidth = 13; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -62); g.stroke(); g.restore();
  g.save(); g.rotate(hour * Math.PI * 2); g.lineWidth = 7; g.strokeStyle = "#8a2a2c"; g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -96); g.stroke(); g.restore();
  g.restore();
  // The desk
  g.fillStyle = mix([163, 92, 44], [94, 48, 26], late); g.fillRect(860, 930, W, 150);
  g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.moveTo(860, 930); g.lineTo(W, 930); g.stroke();
  g.lineWidth = 2; g.globalAlpha = 0.4; for (let k = 0; k < 30; k++) { const x = 880 + (k * 173) % 1000, y = 950 + (k * 37) % 110; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y + 2); g.stroke(); } g.globalAlpha = 1;
}
/** The things in front of the cat: the task, and the phone. */
function desk(g: CanvasRenderingContext2D, t: number) {
  const away = ease((t - TEA + 0.5) / 0.9), k = 1.55 - 0.83 * away, x = 1390 - 390 * away, y = 620 + 190 * away;
  g.save(); g.translate(x, y + (1 - pop((t - 0.5) / 1.1)) * 700); g.rotate(-0.04 + 0.02 * Math.sin(t)); g.scale(k, k);
  g.fillStyle = PAPER; g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.moveTo(-190, -170); g.lineTo(186, -176); g.lineTo(192, 168); g.lineTo(-184, 176); g.closePath(); g.fill(); g.stroke();
  text(g, "TO DO TODAY", 0, -98, 42, "#8a2a2c");
  g.lineWidth = 6; g.strokeRect(-152, -36, 50, 50); text(g, "Finish the", 26, -6, 46, DARK, 600); text(g, "report", -16, 48, 46, DARK, 600);
  g.lineWidth = 3; g.globalAlpha = 0.35; for (const l of [96, 130]) { g.beginPath(); g.moveTo(-150, l); g.lineTo(150, l - 2); g.stroke(); } g.globalAlpha = 1;
  g.restore();
  const up = pop((t - PHONE) / 0.9);
  if (t > PHONE) {
    g.save(); g.translate(1720 + Math.sin(t * 42) * 3 * (Math.sin(t * 5) > 0.3 ? 1 : 0), 780 + (1 - up) * 600); g.rotate(0.12);
    g.fillStyle = "#fdc90333"; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill();
    g.fillStyle = DARK; g.beginPath(); g.roundRect(-92, -170, 184, 340, 26); g.fill(); g.fillStyle = "#fdc903"; g.beginPath(); g.roundRect(-78, -150, 156, 300, 14); g.fill();
    g.fillStyle = PAPER; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-64, -134 + ((i * 84 - t * 120) % 336 + 336) % 336 - 60, 128, 66, 8); if (((i * 84 - t * 120) % 336 + 336) % 336 > 58) g.fill(); }
    g.fillStyle = "#fdc903"; g.restore();
    for (let i = 0; i < 6; i++) { // messages
      const b = pop((t - PHONE - 0.35 - i * 0.32) / 0.6); if (t < PHONE + 0.35 + i * 0.32) continue;
      const bx = [1580, 1800, 1540, 1850, 1650, 1770][i], by = [660, 590, 540, 700, 470, 460][i] + Math.sin(t * 2 + i) * 6;
      g.save(); g.translate(bx, by); g.scale(b, b); g.fillStyle = ["#8a2a2c", PAPER, "#d2803f"][i % 3]; g.strokeStyle = DARK; g.lineWidth = 5;
      g.beginPath(); g.roundRect(-52, -34, 104, 62, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-12, 26); g.lineTo(2, 50); g.lineTo(18, 26); g.fill();
      g.fillStyle = i % 3 === 1 ? DARK : PAPER; for (const d of [-24, 0, 24]) { g.beginPath(); g.arc(d, -3, 7, 0, 7); g.fill(); } g.restore();
    }
  }
}

/** What is already out there: a timer, a blocker and a list. */
function tools(g: CanvasRenderingContext2D, t: number) {
  [0.8, 2.5, 3.9].forEach((when, i) => {
    const p = out((t - when + 0.35) / 0.8); if (p <= 0) return;
    const w = 576, h = 470, s = t - when;
    g.save(); g.translate(70 + i * 602, 60 - (1 - p) * 700);
    const panel = new Path2D(`M4 6L${w - 3} 0L${w} ${h - 5}L0 ${h}Z`);
    g.fillStyle = ["#d2803f", "#9ca653", "#5b191d"][i]; g.fill(panel); g.save(); g.clip(panel);
    g.strokeStyle = DARK; g.lineJoin = g.lineCap = "round";
    if (i === 0) {
      g.translate(w / 2, 246); g.rotate(Math.sin(t * 34) * 0.012);
      g.fillStyle = DARK; g.fillRect(-20, -208, 40, 46); g.fillRect(-42, -222, 84, 24);
      g.fillStyle = PAPER; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 164, 0, 7); g.fill(); g.stroke();
      const left = 1 - ((s * 0.16) % 1); g.fillStyle = "#8a2a2c"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 128, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); g.fill();
      for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * Math.PI / 6); g.lineWidth = 6; g.beginPath(); g.moveTo(0, -146); g.lineTo(0, -132); g.stroke(); g.restore(); }
      g.lineWidth = 10; g.save(); g.rotate(left * Math.PI * 2); g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -118); g.stroke(); g.restore();
    } else if (i === 1) {
      g.translate(w / 2, 240); g.save(); g.rotate(-0.06);
      g.fillStyle = DARK; g.beginPath(); g.roundRect(-104, -196, 208, 392, 28); g.fill(); g.fillStyle = "#fdc903"; g.beginPath(); g.roundRect(-88, -174, 176, 346, 14); g.fill();
      g.fillStyle = DARK; for (let k = 0; k < 12; k++) { g.beginPath(); g.roundRect(-68 + (k % 3) * 50, -148 + Math.floor(k / 3) * 78, 36, 36, 9); g.fill(); } g.restore();
      const drop = pop((s - 0.35) / 0.7);
      for (const a of [0.42, -0.42]) { g.save(); g.rotate(a); for (let k = -6; k < 7; k++) { g.lineWidth = 15; g.strokeStyle = DARK; g.beginPath(); g.ellipse(k * 52, 0, 31, k % 2 ? 7 : 17, 0, 0, 7); g.stroke(); g.lineWidth = 7; g.strokeStyle = "#dccaa2"; g.stroke(); } g.restore(); }
      g.translate(0, (1 - drop) * -420); g.strokeStyle = DARK; g.lineWidth = 24; g.beginPath(); g.arc(0, -36, 44, Math.PI, 0); g.stroke();
      g.fillStyle = "#8a2a2c"; g.lineWidth = 7; g.beginPath(); g.roundRect(-76, -34, 152, 118, 12); g.fill(); g.stroke(); g.fillStyle = DARK; g.beginPath(); g.arc(0, 14, 15, 0, 7); g.fill(); g.fillRect(-6, 18, 12, 36);
    } else {
      g.fillStyle = PAPER; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 44); g.lineTo(452, 36); g.lineTo(458, h + 20); g.lineTo(122, h + 20); g.closePath(); g.fill(); g.stroke(); g.clip();
      for (let k = 0; k < 40; k++) { const y = 96 + k * 62 - Math.max(0, s - 0.9) * 62; if (s < k * 0.13 || y < 20 || y > h + 40) continue; g.lineWidth = 5; g.strokeRect(156, y - 18, 34, 34); g.lineWidth = 6; g.beginPath(); g.moveTo(212, y); g.lineTo(212 + 100 + (k * 47) % 110, y - 2); g.stroke(); }
    }
    g.restore(); g.strokeStyle = DARK; g.lineWidth = 6; g.stroke(panel); g.restore();
  });
}

/** Strings across the whole frame that shake with the note under the finger. Times match the "hold" recording. */
const HOLD = 3.1, SLIDE = 6.2, SLIDE_SECS = 2.2, LET_GO = 9.0, FINGER = { x: 1400, y: 262 };
function strings(g: CanvasRenderingContext2D, t: number) {
  const on = ease((t - HOLD) / 0.6) * (1 - ease((t - LET_GO) / 0.9)), along = 0.12 + 0.76 * ease((t - SLIDE) / SLIDE_SECS), fx = FINGER.x + 14 + 430 * along;
  const nodes = 2 + along * 9;
  g.lineCap = "round";
  for (let k = 0; k < 24; k++) {
    const y = 24 + k * 45, near = Math.exp(-(((y - FINGER.y) / 420) ** 2)), shake = on * (12 + 40 * near);
    g.strokeStyle = k % 5 === 2 ? "#fdc903" : k % 5 === 4 ? "#d2803f" : "#e9d3a3"; g.globalAlpha = 0.24 + 0.6 * on * near; g.lineWidth = 2 + 2.6 * on * near;
    g.beginPath();
    for (let i = 0; i <= 160; i++) { const x = i * 12, u = x / W; g.lineTo(x, y + Math.sin(u * Math.PI * nodes) * Math.sin(t * (17 + along * 9) + k * 0.5) * shake + Math.sin(u * 5 + t * 0.7 + k * 0.4) * 5); }
    g.stroke();
  }
  const clear = g.createLinearGradient(0, 0, W, 0); g.globalAlpha = 1; // keeps the words easy to read
  clear.addColorStop(0.45, "#3d0f13f0"); clear.addColorStop(0.62, "#3d0f1300"); g.fillStyle = clear; g.fillRect(0, 0, W, H);
  g.strokeStyle = PAPER; g.lineWidth = 3;
  for (let k = 0; k < 16; k++) { const age = t - HOLD - k * 0.4; if (age < 0 || age > 2.4 || HOLD + k * 0.4 > LET_GO) continue; g.globalAlpha = 0.7 * (1 - age / 2.4); g.beginPath(); g.arc(fx, FINGER.y, 60 + age * 420, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
}

/** Where the finger lands on the lake: the same moments as the "water" recording. */
const DROPS: Array<[at: number, x: number, y: number]> = [[1.0, 0.13, 0.86], [1.9, 0.6, 0.7], [2.8, 0.36, 0.92], [3.5, 0.5, 0.78]];

/** A phone that keeps what is written on it, with a cat on guard. */
function kept(g: CanvasRenderingContext2D, t: number) {
  const x = 1060, y = 390, w = 640, h = 1000;
  g.fillStyle = DARK; g.beginPath(); g.roundRect(x, y, w, h, 60); g.fill(); g.fillStyle = PAPER; g.beginPath(); g.roundRect(x + 24, y + 24, w - 48, h, 40); g.fill();
  // Asked for by other apps, and sent away
  const away = (gone: number) => { const q = Math.max(0, t - gone); return [q * q * 1500, q * q * -500, q * 1.3]; };
  const card = (cx: number, cy: number, cw: number, ch: number, colour: string, arrive: number, leave: number, draw: () => void) => {
    const q = pop((t - arrive) / 0.7); if (t < arrive) return; const [dx, dy, turn] = away(leave);
    g.save(); g.translate(cx + dx, cy + dy); g.rotate(turn - 0.03); g.scale(q, q); g.fillStyle = colour; g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 16); g.fill(); g.stroke(); draw(); g.restore();
  };
  // What someone writes stays where it is
  ["Ring the dentist", "It feels too big", "Try five minutes"].forEach((line, i) => {
    const p = clamp((t - 4.0 - i * 0.5) / 0.6); if (p <= 0) return;
    g.save(); g.beginPath(); g.rect(x + 60, y + 60 + i * 130, 540 * p, 120); g.clip();
    g.fillStyle = DARK; g.font = "600 58px Fraunces"; g.textAlign = "left"; g.fillText(line, x + 74, y + 150 + i * 130);
    g.strokeStyle = "#9ca653"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 74, y + 174 + i * 130); g.lineTo(x + 560, y + 171 + i * 130); g.stroke(); g.restore();
  });
  card(x + w / 2, y + 310, 470, 330, "#dccaa2", 0.2, 1.2, () => { text(g, "Sign up", 0, -84, 60, DARK); g.lineWidth = 5; g.fillStyle = PAPER; for (const ly of [-36, 42]) { g.beginPath(); g.rect(-180, ly, 360, 58); g.fill(); g.stroke(); } });
  card(x + w / 2, y + 320, 480, 270, "#d2803f", 1.9, 2.9, () => { text(g, "BUY NOW", 0, -8, 86, PAPER); text(g, "advert", 0, 68, 50, DARK, 600); });
}

/** Twelve frames on a wall, first empty and then filled. */
const TWELVE: Array<[name: string, layers: number, size: number, dy: number]> = [["drape", 0, 1.16, 0.05], ["sit", 0, 1, 0], ["loaf", 3, 1.2, 0.36], ["curl", 3, 1.2, 0.36], ["stretch", 5, 1.12, 0.32], ["scarf", 3, 1.1, 0.05], ["mug", 3, 1.1, 0.05], ["book", 3, 1, 0], ["glare", 2, 1.05, 0.02], ["peek", 2, 1.05, 0], ["blanket", 3, 1, 0], ["back", 2, 1.1, 0]];
const twelve = () => TWELVE.flatMap(([n, k]) => (k ? Array.from({ length: k }, (_, i) => `${n}-${i}`) : [n]));
function gallery(g: CanvasRenderingContext2D, t: number) {
  TWELVE.forEach(([name, layers, size, dy], i) => {
    const w = 270, h = 350, x = 70 + (i % 6) * 302, y = 292 + Math.floor(i / 6) * 382, early = i === 1 || i === 6 || i === 8;
    const frame = pop((t - 0.1 - i * 0.05) / 0.8), full = ease((t - (early ? 1.0 + i * 0.12 : 3.3 + i * 0.13)) / 0.45);
    if (t < 0.1 + i * 0.05) return;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(Math.sin(i * 2.4) * 0.025 + Math.sin(t * 1.5 + i * 1.3) * 0.014); g.scale(frame, frame); g.translate(-w / 2, -h / 2);
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(12, 12, w - 24, h - 24); g.clip();
    g.globalAlpha = full; g.fillStyle = ["#9ca653", "#fdc903", "#d2803f", "#5b191d", "#c9b98f", "#6d7a30"][(i * 5 + Math.floor(i / 6)) % 6]; g.fillRect(0, 0, w, h);
    const px = h * size, top = h - px + dy * px + (1 - full) * 200;
    (layers ? Array.from({ length: layers }, (_, k) => `${name}-${k}`) : [name]).forEach((n) => { const im = drawing(n), iw = px * (im.naturalWidth / im.naturalHeight); g.drawImage(im, w / 2 - iw / 2 + Math.sin(t * 1.1 + i * 2) * 5, top, iw, px); });
    g.restore(); g.globalAlpha = 1; g.strokeStyle = DARK; g.lineWidth = 7; g.strokeRect(0, 0, w, h);
    if (full < 1) { g.globalAlpha = 0.4 * (1 - full); g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.ellipse(w / 2, h * 0.62, 62, 84, 0, 0, 7); g.moveTo(w / 2 - 44, h * 0.42); g.lineTo(w / 2 - 38, h * 0.26); g.lineTo(w / 2 - 6, h * 0.38); g.moveTo(w / 2 + 44, h * 0.42); g.lineTo(w / 2 + 38, h * 0.26); g.lineTo(w / 2 + 6, h * 0.38); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    g.restore();
  });
}

/** Vague words are crossed out, and clear ones take their place. */
function wording(g: CanvasRenderingContext2D, t: number) {
  ([["A calm place to begin", "An anti-procrastination app"], ["Make it yours", "How would your app look?"]] as const).forEach(([before, after], i) => {
    const x = 1310, y = 190 + i * 330, p = pop((t - 0.4 - i * 0.3) / 0.8), when = 4.6 + i * 0.75; if (t < 0.4 + i * 0.3) return;
    g.save(); g.translate(x, y + (1 - p) * 500); g.rotate((i ? 0.018 : -0.02) + Math.sin(t * 1.4 + i * 2) * 0.007);
    g.fillStyle = PAPER; g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.moveTo(-500, -130); g.lineTo(496, -136); g.lineTo(502, 130); g.lineTo(-496, 136); g.closePath(); g.fill(); g.stroke();
    const swap = ease((t - when) / 0.5);
    g.globalAlpha = 1 - 0.55 * swap; text(g, before, 0, 20 - 62 * swap, 70 - 18 * swap, DARK, 600); g.globalAlpha = 1;
    g.font = "600 52px Fraunces"; const wide = g.measureText(before).width; g.strokeStyle = "#8a2a2c"; g.lineWidth = 8; g.lineCap = "round";
    if (swap > 0) { g.beginPath(); g.moveTo(-wide / 2 - 14, -56); g.lineTo(-wide / 2 - 14 + (wide + 28) * ease((t - when - 0.2) / 0.4), -62); g.stroke(); }
    g.save(); g.beginPath(); g.rect(-480, 0, 960 * ease((t - when - 0.35) / 0.7), 130); g.clip(); text(g, after, 0, 74, 70, "#56641f"); g.restore();
    g.restore();
  });
}

/** Books, and a vine that grows a different way round each of them. */
function books(g: CanvasRenderingContext2D, t: number) {
  g.fillStyle = "#a35c2c"; g.fillRect(0, 960, W, 120); g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 960); g.lineTo(W, 960); g.stroke();
  ([["Political Science", "#d2803f", 620], ["English", "#fdc903", 540], ["Psychology", "#5b191d", 580]] as const).forEach(([name, colour, w], i) => {
    const p = pop((t - 0.5 - i * 0.35 - (i === 2 ? 1.9 : 0)) / 0.7); if (t < 0.5 + i * 0.35 + (i === 2 ? 1.9 : 0)) return;
    const y = 960 - (i + 1) * 106 - (1 - p) * 700; g.save(); g.translate(1440 + [0, 18, -14][i], y); g.rotate(Math.sin(t * 1.2 + i) * 0.002);
    g.fillStyle = colour; g.strokeStyle = DARK; g.lineWidth = 7; g.beginPath(); g.roundRect(-w / 2, 0, w, 106, 9); g.fill(); g.stroke(); g.lineWidth = 4; for (const d of [28, 44]) for (const side of [-1, 1]) { g.beginPath(); g.moveTo(side * (w / 2 - d), 4); g.lineTo(side * (w / 2 - d), 102); g.stroke(); }
    text(g, name, 0, 72, 54, colour === "#fdc903" ? DARK : PAPER); g.restore();
  });
}
/** Leaves for the people each plan was made around: no two grow alike. */
function growing(g: CanvasRenderingContext2D, t: number) {
  const grow = ease((t - 5.4) / 3.2); if (grow <= 0) return;
  for (let v = 0; v < 5; v++) {
    const x0 = [1000, 1085, 1790, 1850, 1900][v], high = [420, 640, 700, 480, 300][v], bend = 24 + v * 9; g.strokeStyle = "#1c2510"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
    const at = (u: number): [number, number] => [x0 + Math.sin(u * (3 + v * 1.4) + v + Math.sin(t * 0.8 + v) * 0.12) * bend * u, 960 - u * high];
    for (let i = 0; i <= 40; i++) g.lineTo(...at((i / 40) * grow)); g.stroke();
    for (let k = 1; k < 8; k++) { const u = k / 8, q = pop((grow - u) * 6); if (grow < u) continue; const [x, y] = at(u); g.save(); g.translate(x, y); g.rotate((k % 2 ? -0.5 : Math.PI + 0.5) + Math.sin(t * 1.4 + k + v) * 0.09); g.scale(q, q); g.fillStyle = ["#d2803f", "#fdc903", "#b6c06a", "#e9d3a3", "#8a2a2c"][(k + v) % 5]; g.strokeStyle = "#1c2510"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(28 + v * 4, -30, 66 + v * 5, 0); g.quadraticCurveTo(28, 24, 0, 0); g.fill(); g.stroke(); g.restore(); }
  }
}

const specs: Spec[] = [
  // The problem, and what is already out there
  { tone: "dark", colour: "#4b5a24", from: "up", words: { x: 110, w: 700, size: 82 }, extra: day, front: desk, cats: [{ id: "mug", size: 640, x: 1110, y: 446, delay: TEA - 0.5 }] },
  { tone: "light", colour: "#fdc903", flow: "rays", from: "up", words: { x: 110, w: 1700, size: 72, big: 150 },
    cats: [{ id: "book", size: 640, x: 640, y: 540, delay: 0.5 }, { id: "scarf", size: 600, x: 240, y: 560, delay: 2.9 }, { id: "mug", size: 640, x: 1050, y: 540, delay: 3.2 }, { id: "blanket", size: 600, x: 1440, y: 580, delay: 4.9 }, { id: "glare", size: 560, x: -190, y: 600, delay: 5.2 }] },
  { tone: "light", colour: "#f1e6cf", from: "left", words: { x: 0, w: 576, size: 64, each: [[76, 566], [678, 566], [1280, 566], [76, 730, 1240, 104]] }, extra: tools, cats: [{ id: "peek", size: 470, x: 1370, y: 645, delay: 5.2 }] },
  // What Haven does
  { tone: "dark", colour: "#313c17", flow: "marble", from: "up", words: { x: 150, w: 1050, size: 64, big: 170, top: 90 }, extra: (g, t) => { ledge(g); live(branch, { size: 0.8, ground: 0.17 }, 0.3)(g, t); }, cats: [{ id: "drape", size: 900, x: 940, y: 339 }] },
  { tone: "dark", colour: "#5b191d", from: "down", words: { x: 150, w: 860, size: 78 }, phone: { x: 1260, clip: "together" }, extra: untangle },
  { tone: "light", colour: "#fdc903", flow: "rays", flowW: 3118, fadeLeft: true, from: "left", words: { x: 150, w: 700, size: 76 }, phone: { x: 1400, clip: "together", offset: 11, then: { at: 2.8, clip: "remember" } }, extra: live(wool, { x: 0.548, size: 0.62, ground: 0.965 }, 0.7) },
  { tone: "light", colour: "#9ca653", flow: "relief", from: "left", words: { x: 150, w: 780, size: 80 }, phone: { x: 1330, clip: "begin" }, cats: [{ id: "peek", size: 640, x: 740, y: 560, delay: 5.4 }] },
  { tone: "light", colour: "#9ca653", flow: "relief", from: "up", words: { x: 110, w: 560, size: 76 }, phone: { x: 1430, clip: "vine", offset: 1.4 }, extra: live(house, { x: 0.545, size: 0.86, pace: 2.15 }) },
  { tone: "dark", colour: "#3f4c1d", from: "up", words: { x: 150, w: 760, size: 66 }, phone: { x: 1330, clip: "slipped" }, extra: live(rain, (t) => ({ ground: 0.8, amount: 1 - 0.85 * ease((t - 4.4) / 1.6) })), cats: [{ id: "scarf", size: 640, x: 790, y: 520, delay: 0.5 }] },
  // How it feels
  { tone: "dark", colour: "#3d0f13", from: "left", words: { x: 150, w: 780, size: 84 }, phone: { x: 1400, clip: "hold" }, extra: strings },
  { tone: "dark", colour: "#313c17", from: "up", words: { x: 150, w: 640, size: 100 }, phone: { x: 1400, clip: "water" }, extra: live(lake, { x: 0.585, size: 0.56, sun: 0.5, ground: 0.93, near: 0.45 }) },
  { tone: "dark", colour: "#3d0f13", flow: "moon", flowW: 2210, from: "down", words: { x: 700, w: 620, size: 70 }, phone: { x: 150, clip: "night" }, extra: whale, cats: [{ id: "back", size: 620, x: 1330, y: 500 }] },
  { tone: "light", colour: "#d2803f", flow: "steam", fadeLeft: true, from: "left", words: { x: 150, w: 700, size: 78 }, phone: { x: 1330, clip: "yours" }, cats: [{ id: "mug", size: 640, x: 780, y: 520, delay: 0.3 }] },
  { tone: "light", colour: "#c9b98f", from: "up", words: { x: 150, w: 820, size: 88 }, extra: kept, front: (g, t) => { const q = out((t - 0.3) / 1); g.save(); g.globalAlpha = q; cat(g, "loaf", 1390, 605, 560, t); g.restore(); } },
  // How it was made, and who made it
  { tone: "dark", colour: "#4b5a24", from: "left", words: { x: 0, w: 900, size: 56, each: [[70, 110, 980], [1080, 110, 800]] }, extra: gallery },
  { tone: "dark", colour: "#5b191d", from: "up", words: { x: 110, w: 620, size: 78 }, extra: wording, cats: [{ id: "scarf", size: 640, x: 1000, y: 620, delay: 0.7 }] },
  { tone: "light", colour: "#9ca653", from: "down", words: { x: 130, w: 800, size: 74 }, extra: books, front: growing, cats: [{ id: "sit", size: 560, x: 1146, y: 106, delay: 3.6, down: true }] },
  { tone: "light", colour: "#9ca653", flow: "relief", from: "up", words: { x: 150, w: 1620, size: 72, big: 170 },
    cats: [{ id: "scarf", size: 600, x: -40, y: 560, delay: 0 }, { id: "blanket", size: 600, x: 1360, y: 580, delay: 0.6 }, { id: "mug", size: 640, x: 320, y: 540, delay: 0.2 }, { id: "book", size: 640, x: 680, y: 560, delay: 0.4 }, { id: "sit", size: 820, x: 960, y: 560, delay: 0.5 }] },
];

const starts: number[] = [];
let total = 0, secs: number[] = [];

interface Built { fg?: CanvasRenderingContext2D; box: HTMLElement; root: HTMLElement; band: HTMLElement; bg: CanvasRenderingContext2D; phone?: HTMLElement; screen?: CanvasRenderingContext2D; words: Array<{ el: HTMLElement; at: number }>; cats: Array<{ el: HTMLElement; layers: HTMLElement[]; id: string; delay: number; way: number }> }
let built: Built[] = [];

function canvas(into: HTMLElement, cls: string, w: number, h: number) {
  const c = document.createElement("canvas");
  c.className = cls; c.width = w; c.height = h;
  into.append(c);
  return c.getContext("2d")!;
}

function build(spec: Spec, line: Lines[number]): Built {
  const band = div("band", document.body), root = div(`scene ${spec.tone}`, document.body);
  root.style.background = spec.colour;
  const bg = canvas(root, "bg", W, H);
  const cats = (spec.cats ?? []).map((c) => {
    const el = div("cat", root);
    Object.assign(el.style, { width: `${c.size}px`, height: `${c.size}px`, left: `${c.x}px`, top: `${c.y}px` });
    const files = parts[c.id] ? parts[c.id].map((_, i) => `${c.id}-${i}`) : [c.id];
    const layers = files.map((f) => { const l = div("", el); l.style.cssText = "position:absolute;inset:0"; const img = new Image(); img.src = `../app/public/cats/${f}.webp`; l.append(img); return l; });
    return { el, layers, id: c.id, delay: c.delay ?? 0, way: c.down ? -1 : 1 };
  });
  const fg = spec.front && canvas(root, "bg", W, H);
  const box = div("words", root);
  Object.assign(box.style, { left: `${spec.words.x}px`, width: `${spec.words.w}px`, fontSize: `${spec.words.size}px` });
  if (spec.words.big) Object.assign(box.style, { height: "auto", top: `${spec.words.top ?? 80}px`, gap: "10px" });
  const words: Built["words"] = [];
  if (spec.words.each) Object.assign(box.style, { display: "block", left: "0", width: `${W}px` });
  line.sentences.forEach((sentence, i) => {
    const p = document.createElement("p"), big = spec.words.big && i === 0, spot = spec.words.each?.[i];
    if (big) { p.style.fontSize = `${spec.words.big}px`; p.style.fontWeight = "700"; p.style.lineHeight = "1.04"; }
    if (spot) Object.assign(p.style, { position: "absolute", left: `${spot[0]}px`, top: `${spot[1]}px`, width: `${spot[2] ?? spec.words.w}px`, fontSize: `${spot[3] ?? spec.words.size}px` });
    // The whole sentence arrives together, just as she starts to say it.
    (big ? sentence.text.replace("This is ", "") : sentence.text).split(" ").forEach((word, k) => {
      const el = document.createElement("span");
      el.textContent = word;
      p.append(el);
      words.push({ el, at: sentence.at - 0.2 + k * 0.035 });
    });
    box.append(p);
  });
  let phone, screen;
  if (spec.phone) {
    phone = div("phone", root);
    phone.style.left = `${spec.phone.x}px`;
    screen = canvas(phone, "", 780, 1600);
  }
  return { fg, box, root, band, bg, phone, screen, words, cats };
}

/** A wavy edge sweeping across the frame. p runs 0 (hidden) to 1 (covering). */
function wave(p: number, from: Spec["from"], t: number, shift = 0) {
  if (p >= 1) return "none";
  const edge = 1.22 - p * 1.44 + shift, points: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, d = (edge + Math.sin(u * 7 + t * 3.2) * 0.07 + Math.sin(u * 13 - t * 2.1) * 0.035) * 100;
    const [x, y] = from === "up" ? [u * 100, d] : from === "down" ? [u * 100, 100 - d] : [d, u * 100];
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  const far = from === "down" ? ["100% -60%", "0% -60%"] : from === "up" ? ["100% 160%", "0% 160%"] : ["160% 100%", "160% 0%"];
  return `polygon(${[...points, ...far].join(",")})`;
}

const BANDS = ["#d2803f", "#5b191d", "#d2803f", "#fdc903", "#fdc903", "#5b191d", "#d2803f", "#fdc903", "#d2803f", "#fdc903", "#d2803f", "#f4ecda", "#d2803f", "#5b191d", "#d2803f", "#fdc903", "#5b191d", "#5b191d"];
const shots = new Map<string, Promise<HTMLImageElement>>();

/** Movement stops when "Off" is tapped, and starts again as the scene ends. */
const OFF = 5.3, ON = 6.3;

async function paint(i: number, real: number, filmTime: number) {
  const spec = specs[i], b = built[i], g = b.bg, yours = spec.phone?.clip === "yours";
  const held = yours ? Math.max(0, Math.min(real, ON) - OFF) : 0;
  const t = real - held, film = filmTime - held;
  let colour = spec.colour;
  if (yours) {
    for (const [at, c] of [[2.7, "#fdc903"], [2.95, "#c9b98f"], [3.2, "#9ca653"]] as const) if (real >= at) colour = c;
    b.root.style.background = colour;
    const plain = real >= 3.6;
    b.box.style.fontFamily = plain ? "Atkinson, sans-serif" : "";
    b.box.style.fontSize = plain ? "62px" : `${spec.words.size}px`;
  }
  const p = i ? out(0.02 + t / WAVE) * 0.4 + ease(t / WAVE) * 0.6 : 1;
  b.root.style.display = "block";
  b.root.style.clipPath = wave(p, spec.from, film);
  b.band.style.display = p < 1 ? "block" : "none";
  b.band.style.background = BANDS[i];
  b.band.style.clipPath = wave(clamp(p * 1.0 + 0.0), spec.from, film + 0.5, -0.09);

  touch.press = 0;
  taps.length = 0;
  if (spec.phone?.clip === "water") taps.push(...DROPS.map(([at, x, y]) => ({ x, y, at: at + 20 })));
  g.clearRect(0, 0, W, H);
  const styles = getComputedStyle(b.root);
  const css = (n: string) => styles.getPropertyValue(n).trim();
  if (spec.flow) painters[spec.flow]({ g, w: spec.flowW ?? W, h: H, t: film * 1.05 + 20, s: t, css });
  if (spec.fadeLeft) {
    const fade = g.createLinearGradient(0, 0, W, 0);
    fade.addColorStop(0.42, `${colour}f2`); fade.addColorStop(0.62, `${colour}00`);
    g.fillStyle = fade; g.fillRect(0, 0, W, H);
  }
  spec.extra?.(g, t);
  if (b.fg) { b.fg.clearRect(0, 0, W, H); spec.front!(b.fg, t); }
  const leave = i < specs.length - 1 ? ease((t - secs[i]) / 0.9) : 0;
  for (const w of b.words) {
    const q = out((real - w.at) / 0.55);
    w.el.style.opacity = String(q);
    w.el.style.transform = `translateY(${(1 - q) * 34 - leave * 50}px) rotate(${(1 - q) * 2.5}deg)`;
  }
  for (const c of b.cats) {
    const quick = c.id === "glare" ? 0.5 : 1.3, q = out((t - 0.35 - c.delay) / quick), s = Math.sin(t * 1.3 + c.delay * 3), low = c.id === "drape";
    c.el.style.transform = low ? `translateX(${(1 - q) * 500}px)` : `translateY(${(1 - q) * 1000 * c.way}px) scaleY(${1 + Math.sin(t * 1.5 + c.delay * 4) * 0.007})`;
    c.el.style.transformOrigin = "50% 100%";
    const [nx, ny] = neck[c.id] ?? [50, 80];
    c.layers.forEach((l, k) => {
      const kind = parts[c.id]?.[k];
      if (kind === "head") { l.style.transformOrigin = `${nx}% ${ny}%`; l.style.transform = `rotate(${s * 3.4}deg) translate(${Math.sin(t * 0.6 + c.delay) * 1.3}%, 0)`; }
      if (kind === "tail") { l.style.transformOrigin = "66% 93%"; l.style.transform = `rotate(${4 + Math.sin(t * 1.25) * 10}deg)`; }
      if (c.id === "sit") { l.style.transformOrigin = "50% 100%"; l.style.transform = `rotate(${s * 1.6}deg)`; }
    });
  }
  if (b.phone && b.screen) {
    const q = out((t - 0.25) / 1.2);
    b.phone.style.transform = `translateY(${(1 - q) * 900 + Math.sin(t * 0.9) * 7}px) rotate(${(1 - q) * 7 + Math.sin(t * 0.6) * 0.7}deg)`;
    const { clip, offset = 0, then } = spec.phone!;
    const shot = (name: string, at: number) => {
      const n = Math.max(0, Math.min(window.counts[name] - 1, Math.round(at * FPS)));
      const src = `${window.clips}/${name}/${String(n).padStart(4, "0")}.jpg`;
      if (!shots.has(src)) shots.set(src, (async () => { const im = new Image(); im.src = src; await im.decode(); return im; })());
      return shots.get(src)!;
    };
    const slide = then ? ease((real - then.at) / 0.55) : 0;
    if (slide < 1) b.screen.drawImage(await shot(clip, real + offset), -slide * 780, 0);
    if (then && slide > 0) b.screen.drawImage(await shot(then.clip, real - then.at), (1 - slide) * 780, 0);
    if (shots.size > 6) shots.delete(shots.keys().next().value!);
  }
}

declare global { interface Window { clips: string; counts: Record<string, number>; prepare: (l: Lines) => Promise<{ frames: number; starts: number[]; lead: number }>; show: (n: number) => Promise<void> } }

window.prepare = async (lines) => {
  secs = lines.map((l) => l.secs);
  for (const s of secs) { starts.push(total); total += s; }
  art.base = "../app/public/cats/";
  built = specs.map((s, i) => build(s, lines[i]));
  await Promise.all([document.fonts.load("600 80px Fraunces"), document.fonts.load("700 80px Atkinson")]);
  await Promise.all([...document.images, ...allDrawings(), ...twelve().map(drawing)].map((im) => im.decode()));
  return { frames: Math.round(total * FPS), starts, lead: LEAD };
};
window.show = async (n) => {
  const t = n / FPS;
  let i = starts.length - 1;
  while (starts[i] > t) i--;
  built.forEach((b) => { b.root.style.display = b.band.style.display = "none"; });
  if (i && t - starts[i] < WAVE) await paint(i - 1, t - starts[i - 1], t);
  await paint(i, t - starts[i], t);
  document.body.style.opacity = String(ease(t / 0.8) * (1 - ease((t - total + 1) / 0.9)));
};
