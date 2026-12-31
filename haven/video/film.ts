// The film, drawn one exact frame at a time: window.show(n) paints frame n.
import { painters, touch, type FlowId } from "../app/src/Flow";

const FPS = 30, W = 1920, H = 1080, LEAD = 0.7, WAVE = 1.15;
type Sentence = { text: string; at: number; dur: number };
type Lines = Array<{ dur: number; sentences: Sentence[] }>;
type Part = "body" | "head" | "tail";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const out = (v: number) => 1 - (1 - clamp(v)) ** 4;
const div = (cls: string, into: HTMLElement) => { const d = document.createElement("div"); d.className = cls; into.append(d); return d; };

interface Spec {
  secs: number; tone: "dark" | "light"; colour: string; flow?: FlowId; flowW?: number; flowX?: number; fadeLeft?: boolean;
  words: { x: number; w: number; size: number; big?: number }; phone?: { x: number; clip: string }; from: "up" | "left" | "down";
  cats?: Array<{ id: string; size: number; x: number; y: number; delay?: number; behind?: boolean }>; extra?: (g: CanvasRenderingContext2D, t: number) => void;
}

const neck: Record<string, [number, number]> = { mug: [50, 50], book: [50, 56], scarf: [50, 50], back: [66, 93], blanket: [50, 60], loaf: [30, 55], glare: [50, 70] };
const parts: Record<string, Part[]> = { mug: ["body", "head", "body"], book: ["body", "head", "body"], scarf: ["body", "head", "body"], back: ["body", "tail"], blanket: ["body", "head", "body"] };

/** A thread tied in knots that finally lets go into one calm wave. */
function thread(g: CanvasRenderingContext2D, t: number) {
  const drawn = ease(t / 3.4), lift = ease((t - 8.9) / 0.9), loose = ease((t - 9.1) / 1.5);
  // It slows almost to a stop on "nothing moves", then loosens.
  const time = Math.min(t, 6.4) + Math.max(0, t - 8.8);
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

/** A vine that climbs behind everything. */
function vine(g: CanvasRenderingContext2D, t: number) {
  const grown = ease((t - 0.2) / 5);
  const at = (u: number): [number, number] => [150 + u * 1720, 985 - u * 250 + Math.sin(u * 13 + t * 0.35) * 62 * (0.5 + u * 0.7)];
  g.strokeStyle = g.fillStyle = "#56641f";
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i <= 240 * grown; i++) { const [x, y] = at(i / 240); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
  for (let k = 1; k < 20; k++) {
    const u = k / 20, open = out((grown - u) * 9);
    if (open <= 0) continue;
    const [x, y] = at(u), side = k % 2 ? 1 : -1;
    g.save();
    g.translate(x, y);
    g.rotate(side * (0.95 + Math.sin(t * 1.3 + k) * 0.1) - 0.1);
    g.scale(open * 2.1, open * 2.1 * side);
    g.fill(new Path2D("M0 0C10-9 28-9 42 0C28 5 12 6 0 0Z"));
    g.restore();
  }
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

const specs: Spec[] = [
  { secs: 10.4, tone: "dark", colour: "#5b191d", from: "up", words: { x: 150, w: 780, size: 70 }, extra: thread, cats: [{ id: "back", size: 620, x: 1130, y: 500 }] },
  { secs: 6, tone: "dark", colour: "#313c17", flow: "marble", from: "up", words: { x: 150, w: 1500, size: 74, big: 190 }, extra: ledge, cats: [{ id: "drape", size: 900, x: 960, y: 339 }] },
  { secs: 7.5, tone: "light", colour: "#9ca653", flow: "relief", from: "left", words: { x: 150, w: 800, size: 84 }, phone: { x: 1260, clip: "begin" } },
  { secs: 5.9, tone: "light", colour: "#f4ecda", flow: "page", from: "up", words: { x: 150, w: 840, size: 92 }, phone: { x: 1260, clip: "vine" }, extra: vine },
  { secs: 10.1, tone: "dark", colour: "#5b191d", flow: "moon", flowW: 2290, from: "down", words: { x: 150, w: 860, size: 72 }, phone: { x: 1260, clip: "stuck" } },
  { secs: 8.5, tone: "light", colour: "#fdc903", flow: "rays", flowW: 2978, fadeLeft: true, from: "left", words: { x: 150, w: 840, size: 76 }, phone: { x: 1260, clip: "slipped" } },
  { secs: 7.9, tone: "dark", colour: "#313c17", flow: "marble", from: "up", words: { x: 150, w: 780, size: 86 }, phone: { x: 1260, clip: "breathe" } },
  { secs: 8.1, tone: "dark", colour: "#3d0f13", flow: "moon", flowW: 2210, from: "down", words: { x: 710, w: 640, size: 68 }, phone: { x: 150, clip: "night" }, cats: [{ id: "back", size: 620, x: 1330, y: 500 }] },
  { secs: 10.9, tone: "light", colour: "#d2803f", flow: "steam", fadeLeft: true, from: "left", words: { x: 150, w: 860, size: 76 }, phone: { x: 1260, clip: "yours" } },
  { secs: 9, tone: "light", colour: "#9ca653", flow: "relief", from: "up", words: { x: 150, w: 1620, size: 64, big: 150 },
    cats: [{ id: "scarf", size: 600, x: -40, y: 560, delay: 0.3 }, { id: "blanket", size: 600, x: 1360, y: 580, delay: 0.9 }, { id: "mug", size: 640, x: 320, y: 540, delay: 0.5 }, { id: "book", size: 640, x: 680, y: 560, delay: 0.7 }, { id: "sit", size: 820, x: 960, y: 560, delay: 0.8 }] },
];

const starts: number[] = [];
let total = 0;
for (const s of specs) { starts.push(total); total += s.secs; }

interface Built { root: HTMLElement; band: HTMLElement; bg: CanvasRenderingContext2D; phone?: HTMLElement; screen?: CanvasRenderingContext2D; words: Array<{ el: HTMLElement; at: number }>; cats: Array<{ el: HTMLElement; layers: HTMLElement[]; id: string; delay: number }> }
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
  line.sentences.forEach((s, i) => {
    const p = document.createElement("p");
    if (spec.words.big && i === 0) { p.style.fontSize = `${spec.words.big}px`; p.style.fontWeight = "700"; p.style.lineHeight = "1"; }
    const list = (spec.words.big && i === 0 ? s.text.replace(/^This is /, "").replace(".", "") : s.text).split(" ");
    const size = list.reduce((n, w) => n + w.length + 2, 0);
    let done = 0;
    for (const w of list) {
      const el = document.createElement("span");
      el.textContent = w;
      p.append(el);
      words.push({ el, at: LEAD + s.at + (done / size) * s.dur - 0.12 });
      done += w.length + 2;
    }
    box.append(p);
  });
  let phone, screen;
  if (spec.phone) {
    phone = div("phone", root);
    phone.style.left = `${spec.phone.x}px`;
    screen = canvas(phone, "", 780, 1600);
  }
  return { root, band, bg, phone, screen, words, cats };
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

const BANDS = ["#d2803f", "#fdc903", "#5b191d", "#9ca653", "#d2803f", "#5b191d", "#f4ecda", "#d2803f", "#f4ecda", "#5b191d"];
const shots = new Map<string, Promise<HTMLImageElement>>();

async function paint(i: number, t: number, film: number) {
  const spec = specs[i], b = built[i], g = b.bg;
  const p = i ? out(0.02 + t / WAVE) * 0.4 + ease(t / WAVE) * 0.6 : 1;
  b.root.style.display = "block";
  b.root.style.clipPath = wave(p, spec.from, film);
  b.band.style.display = p < 1 ? "block" : "none";
  b.band.style.background = BANDS[i];
  b.band.style.clipPath = wave(clamp(p * 1.0 + 0.0), spec.from, film + 0.5, -0.09);

  const breathing = spec.phone?.clip === "breathe";
  touch.press = breathing ? ease((t - 4.1) / 0.7) * (1 - ease((t - 7.3) / 0.5)) * 2.4 : 0;
  touch.x = 1489 / W; touch.y = 0.56;
  g.clearRect(0, 0, W, H);
  const styles = getComputedStyle(b.root);
  const css = (n: string) => styles.getPropertyValue(n).trim();
  if (spec.flow) painters[spec.flow]({ g, w: spec.flowW ?? W, h: H, t: film * 1.05 + 20, css });
  if (spec.fadeLeft) {
    const fade = g.createLinearGradient(0, 0, W, 0);
    fade.addColorStop(0.42, `${spec.colour}f2`); fade.addColorStop(0.62, `${spec.colour}00`);
    g.fillStyle = fade; g.fillRect(0, 0, W, H);
  }
  spec.extra?.(g, t);
  if (breathing) {
    g.strokeStyle = "#f4ecda"; g.lineWidth = 2.5;
    for (let k = 0; k < 9; k++) {
      const age = t - 4.1 - k * 0.42;
      if (age < 0 || t > 7.4 + 2 || age > 3) continue;
      g.globalAlpha = 0.75 * (1 - age / 3) * (1 - ease((t - 7.3) / 0.8));
      g.beginPath(); g.arc(1489, 600, 120 + age * 430, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
  }

  const leave = i < specs.length - 1 ? ease((t - spec.secs) / 0.9) : 0;
  for (const w of b.words) {
    const q = out((t - w.at) / 0.65);
    w.el.style.opacity = String(q);
    w.el.style.transform = `translateY(${(1 - q) * 34 - leave * 50}px) rotate(${(1 - q) * 2.5}deg)`;
  }
  for (const c of b.cats) {
    const q = out((t - 0.35 - c.delay) / 1.3), s = Math.sin(t * 0.9 + c.delay * 3), low = c.id === "drape";
    c.el.style.transform = low ? `translateX(${(1 - q) * 500}px)` : `translateY(${(1 - q) * 640}px) scaleY(${1 + Math.sin(t * 1.5 + c.delay * 4) * 0.007})`;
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
    const n = Math.max(0, Math.min(window.counts[spec.phone!.clip] - 1, Math.round(t * FPS)));
    const src = `${window.clips}/${spec.phone!.clip}/${String(n).padStart(4, "0")}.jpg`;
    if (!shots.has(src)) shots.set(src, (async () => { const im = new Image(); im.src = src; await im.decode(); return im; })());
    b.screen.drawImage(await shots.get(src)!, 0, 0);
    if (shots.size > 6) shots.delete(shots.keys().next().value!);
  }
}

declare global { interface Window { clips: string; counts: Record<string, number>; prepare: (l: Lines) => Promise<{ frames: number; starts: number[]; lead: number }>; show: (n: number) => Promise<void> } }

window.prepare = async (lines) => {
  built = specs.map((s, i) => build(s, lines[i]));
  await document.fonts.load("600 80px Fraunces");
  await Promise.all([...document.images].map((im) => im.decode()));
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
