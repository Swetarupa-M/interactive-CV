// The film, drawn one exact frame at a time: window.show(n) paints frame n.
import { knot, painters, touch, type FlowId } from "../app/src/Flow";
import { allDrawings, art, branch, house, lake, rain, wool, type Place } from "../app/src/moments";

const FPS = 30, W = 1920, H = 1080, LEAD = 0.7, WAVE = 1.15;
type Word = { text: string; at: number };
type Lines = Array<{ sentences: Word[][] }>;
type Part = "body" | "head" | "tail";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const out = (v: number) => 1 - (1 - clamp(v)) ** 4;
const div = (cls: string, into: HTMLElement) => { const d = document.createElement("div"); d.className = cls; into.append(d); return d; };

interface Spec {
  secs: number; tone: "dark" | "light"; colour: string; flow?: FlowId; flowW?: number; flowX?: number; fadeLeft?: boolean;
  words: { x: number; w: number; size: number; big?: number }; phone?: { x: number; clip: string; offset?: number; then?: { at: number; clip: string } }; from: "up" | "left" | "down";
  cats?: Array<{ id: string; size: number; x: number; y: number; delay?: number; behind?: boolean }>; extra?: (g: CanvasRenderingContext2D, t: number) => void;
}

const neck: Record<string, [number, number]> = { peek: [50, 98], mug: [50, 50], book: [50, 56], scarf: [50, 50], back: [66, 93], blanket: [50, 60], loaf: [30, 55], glare: [50, 70] };
const parts: Record<string, Part[]> = { glare: ["body", "head"], peek: ["body", "head"], mug: ["body", "head", "body"], book: ["body", "head", "body"], scarf: ["body", "head", "body"], back: ["body", "tail"], blanket: ["body", "head", "body"] };

/** A thread tied in knots that finally lets go into one calm wave. */
function thread(g: CanvasRenderingContext2D, t: number) {
  const drawn = ease(t / 2.4), lift = 0, loose = 0, time = t * 1.3;
  g.strokeStyle = "#e9d3a3";
  g.lineWidth = 3;
  g.lineJoin = g.lineCap = "round";
  g.beginPath();
  const N = 1400;
  for (let i = 0; i <= N * drawn; i++) {
    const u = i / N, a = u * Math.PI * 2 * 11;
    const r = 215 + 70 * Math.sin(a * 0.31 + time * 0.5);
    const kx = 1390 + Math.cos(a + Math.sin(a * 0.43 + time * 0.35) * 1.6) * r;
    const ky = 400 + Math.sin(a * 0.83 + Math.cos(a * 0.29 - time * 0.3) * 1.4) * r * 0.9;
    const cx = -60 + u * (W + 120), cy = 150 + Math.sin(u * 9 - time * 1.6) * 60;
    const x = kx + (cx - kx) * loose, y = ky + (cy - ky) * lift;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.stroke();
}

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
  const k = 0.12 + 0.2 * ease((t - 2.6) / 1) + 0.28 * ease((t - 4.7) / 1) + 0.4 * ease((t - 7.8) / 1.4);
  knot.now = knot.to = k;
  g.save(); g.globalAlpha = 0.5; g.translate(0, 90);
  painters.knot({ g, w: W, h: 900, t: t * 1.6 + 5, css: () => "#d2803f" });
  g.restore();
  const clear = g.createLinearGradient(0, 0, W, 0);
  clear.addColorStop(0.46, "#5b191dff"); clear.addColorStop(0.6, "#5b191d00");
  g.fillStyle = clear; g.fillRect(0, 0, W, H);
}

/** Places one of the app's living pictures in the frame. */
const colours: Record<string, string> = { "--marble": "#44521f", "--marble-1": "#2f3a16", "--marble-2": "#5f6f33", "--marble-3": "#4b5a35", "--vein": "#93a261", "--tile": "#ded4c0" };
const live = (paint: (f: Parameters<typeof lake>[0], place?: Place) => void, place: Place | ((t: number) => Place), wait = 0) =>
  (g: CanvasRenderingContext2D, t: number) => paint({ g, w: W, h: H, t: t + 20, s: Math.max(0, t - wait), css: (n) => colours[n] }, typeof place === "function" ? place(t) : place);

const specs: Spec[] = [
  // Each scene lasts as long as its line plus a short breath, so nobody waits for the next one.
  { secs: 7.05, tone: "dark", colour: "#5b191d", from: "up", words: { x: 130, w: 690, size: 78 }, extra: thread, cats: [{ id: "back", size: 620, x: 1130, y: 500 }, { id: "glare", size: 1060, x: 910, y: 110, delay: 2.6 }] },
  { secs: 5.35, tone: "dark", colour: "#313c17", flow: "marble", from: "up", words: { x: 150, w: 1000, size: 66, big: 190 }, extra: (g, t) => { ledge(g); live(branch, { size: 0.86, ground: 0.2 }, 0.1)(g, t); }, cats: [{ id: "drape", size: 900, x: 860, y: 339 }] },
  { secs: 4.95, tone: "light", colour: "#9ca653", flow: "relief", from: "left", words: { x: 150, w: 760, size: 88 }, phone: { x: 1330, clip: "begin" }, cats: [{ id: "peek", size: 700, x: 700, y: 440, delay: 2.4 }] },
  { secs: 4.8, tone: "light", colour: "#9ca653", flow: "relief", from: "up", words: { x: 110, w: 560, size: 78 }, phone: { x: 1430, clip: "vine", offset: 1.4 }, extra: live(house, { x: 0.545, size: 0.86, pace: 2.35 }) },
  { secs: 8.5, tone: "dark", colour: "#5b191d", from: "down", words: { x: 150, w: 900, size: 76 }, phone: { x: 1260, clip: "together" }, extra: untangle },
  { secs: 7.5, tone: "light", colour: "#fdc903", flow: "rays", flowW: 3118, fadeLeft: true, from: "left", words: { x: 150, w: 720, size: 70 }, phone: { x: 1400, clip: "together", offset: 11, then: { at: 2.5, clip: "remember" } }, extra: live(wool, { x: 0.548, size: 0.62, ground: 0.965 }, 0.7) },
  { secs: 5.3, tone: "dark", colour: "#3f4c1d", from: "up", words: { x: 150, w: 740, size: 80 }, phone: { x: 1330, clip: "slipped" }, extra: live(rain, (t) => ({ ground: 0.8, amount: 1 - 0.85 * ease((t - 3.4) / 1.6) })), cats: [{ id: "scarf", size: 640, x: 790, y: 520, delay: 0.5 }] },
  { secs: 7.6, tone: "dark", colour: "#313c17", from: "up", words: { x: 150, w: 760, size: 82 }, phone: { x: 1410, clip: "breathe" }, extra: live(lake, { x: 0.585, size: 0.52, sun: 0.475, near: 0.42 }) },
  { secs: 6.5, tone: "dark", colour: "#3d0f13", flow: "moon", flowW: 2210, from: "down", words: { x: 700, w: 600, size: 70 }, phone: { x: 150, clip: "night" }, extra: whale, cats: [{ id: "back", size: 620, x: 1330, y: 500 }] },
  { secs: 7.6, tone: "light", colour: "#d2803f", flow: "steam", fadeLeft: true, from: "left", words: { x: 150, w: 700, size: 78 }, phone: { x: 1330, clip: "yours" }, cats: [{ id: "mug", size: 640, x: 780, y: 520, delay: 0.3 }] },
  { secs: 7.6, tone: "light", colour: "#9ca653", flow: "relief", from: "up", words: { x: 150, w: 1620, size: 64, big: 150 },
    cats: [{ id: "scarf", size: 600, x: -40, y: 560, delay: 0 }, { id: "blanket", size: 600, x: 1360, y: 580, delay: 0.6 }, { id: "mug", size: 640, x: 320, y: 540, delay: 0.2 }, { id: "book", size: 640, x: 680, y: 560, delay: 0.4 }, { id: "sit", size: 820, x: 960, y: 560, delay: 0.5 }] },
];

const starts: number[] = [];
let total = 0;
for (const s of specs) { starts.push(total); total += s.secs; }

interface Built { box: HTMLElement; root: HTMLElement; band: HTMLElement; bg: CanvasRenderingContext2D; phone?: HTMLElement; screen?: CanvasRenderingContext2D; words: Array<{ el: HTMLElement; at: number }>; cats: Array<{ el: HTMLElement; layers: HTMLElement[]; id: string; delay: number }> }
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
    return { el, layers, id: c.id, delay: c.delay ?? 0 };
  });
  const box = div("words", root);
  Object.assign(box.style, { left: `${spec.words.x}px`, width: `${spec.words.w}px`, fontSize: `${spec.words.size}px` });
  if (spec.words.big) Object.assign(box.style, { height: "auto", top: spec === specs[1] ? "110px" : "90px", gap: "6px" });
  const words: Built["words"] = [];
  line.sentences.forEach((sentence, i) => {
    const p = document.createElement("p"), big = spec.words.big && i === 0;
    if (big) { p.style.fontSize = `${spec.words.big}px`; p.style.fontWeight = "700"; p.style.lineHeight = "1"; }
    for (const w of sentence.slice(big && sentence.length > 1 ? -1 : 0)) {
      const el = document.createElement("span");
      el.textContent = big ? w.text.replace(".", "") : w.text;
      p.append(el);
      words.push({ el, at: LEAD + w.at - 0.1 });
    }
    box.append(p);
  });
  let phone, screen;
  if (spec.phone) {
    phone = div("phone", root);
    phone.style.left = `${spec.phone.x}px`;
    screen = canvas(phone, "", 780, 1600);
  }
  return { box, root, band, bg, phone, screen, words, cats };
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

const BANDS = ["#d2803f", "#fdc903", "#5b191d", "#d2803f", "#fdc903", "#5b191d", "#d2803f", "#f4ecda", "#d2803f", "#f4ecda", "#5b191d"];
const shots = new Map<string, Promise<HTMLImageElement>>();

/** Movement stops dead on "Off." and starts again on "It's your app." */
const OFF = 6.1, ON = 7;

async function paint(i: number, real: number, filmTime: number) {
  const spec = specs[i], b = built[i], g = b.bg, yours = spec.phone?.clip === "yours";
  const held = yours ? Math.max(0, Math.min(real, ON) - OFF) : 0;
  const t = real - held, film = filmTime - held;
  let colour = spec.colour;
  if (yours) {
    for (const [at, c] of [[1.9, "#fdc903"], [2.25, "#c9b98f"], [2.6, "#9ca653"]] as const) if (real >= at) colour = c;
    b.root.style.background = colour;
    const plain = real >= 3.9;
    b.box.style.fontFamily = plain ? "Atkinson, sans-serif" : "";
    b.box.style.fontSize = plain ? "62px" : `${spec.words.size}px`;
  }
  const p = i ? out(0.02 + t / WAVE) * 0.4 + ease(t / WAVE) * 0.6 : 1;
  b.root.style.display = "block";
  b.root.style.clipPath = wave(p, spec.from, film);
  b.band.style.display = p < 1 ? "block" : "none";
  b.band.style.background = BANDS[i];
  b.band.style.clipPath = wave(clamp(p * 1.0 + 0.0), spec.from, film + 0.5, -0.09);

  const breathing = spec.phone?.clip === "breathe";
  touch.press = breathing ? ease((t - 4.7) / 0.7) * (1 - ease((t - 7.1) / 0.5)) * 2.4 : 0;
  touch.x = 1639 / W; touch.y = 0.56;
  g.clearRect(0, 0, W, H);
  const styles = getComputedStyle(b.root);
  const css = (n: string) => styles.getPropertyValue(n).trim();
  if (spec.flow) painters[spec.flow]({ g, w: spec.flowW ?? W, h: H, t: film * 1.05 + 20, css });
  if (spec.fadeLeft) {
    const fade = g.createLinearGradient(0, 0, W, 0);
    fade.addColorStop(0.42, `${colour}f2`); fade.addColorStop(0.62, `${colour}00`);
    g.fillStyle = fade; g.fillRect(0, 0, W, H);
  }
  spec.extra?.(g, t);
  if (breathing) {
    g.strokeStyle = "#f4ecda"; g.lineWidth = 2.5;
    for (let k = 0; k < 9; k++) {
      const age = t - 4.7 - k * 0.42;
      if (age < 0 || t > 10 || age > 3) continue;
      g.globalAlpha = 0.75 * (1 - age / 3) * (1 - ease((t - 7.1) / 0.8));
      g.beginPath(); g.arc(1639, 600, 120 + age * 430, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
  }

  const leave = i < specs.length - 1 ? ease((t - spec.secs) / 0.9) : 0;
  for (const w of b.words) {
    const q = out((real - w.at) / 0.55);
    w.el.style.opacity = String(q);
    w.el.style.transform = `translateY(${(1 - q) * 34 - leave * 50}px) rotate(${(1 - q) * 2.5}deg)`;
  }
  for (const c of b.cats) {
    const quick = c.id === "glare" ? 0.5 : 1.3, q = out((t - 0.35 - c.delay) / quick), s = Math.sin(t * 1.3 + c.delay * 3), low = c.id === "drape";
    c.el.style.transform = low ? `translateX(${(1 - q) * 500}px)` : `translateY(${(1 - q) * 1000}px) scaleY(${1 + Math.sin(t * 1.5 + c.delay * 4) * 0.007})`;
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
  art.base = "../app/public/cats/";
  built = specs.map((s, i) => build(s, lines[i]));
  await Promise.all([document.fonts.load("600 80px Fraunces"), document.fonts.load("700 80px Atkinson")]);
  await Promise.all([...document.images, ...allDrawings()].map((im) => im.decode()));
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
