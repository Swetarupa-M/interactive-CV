import { useState, type CSSProperties, type ReactNode } from "react";
import { useHold } from "./hold";
import { useHaven } from "./store";

export type SceneId = "rest" | "focus" | "happy" | "comfort" | "sleep" | "coffee";

const LEAF = "M0 0C10-9 28-9 42 0C28 5 12 6 0 0Z";

const times = <T,>(n: number, fn: (i: number) => T) => Array.from({ length: n }, (_, i) => fn(i));
const late = (seconds: number) => ({ animationDelay: `${-seconds}s` });

/** A wobbly closed loop, like a growth ring in wood. */
function ring(cx: number, cy: number, r: number, squash: number, seed: number): string {
  const points = times(40, (i) => {
    const a = (i / 40) * Math.PI * 2;
    const w = r * (1 + 0.11 * Math.sin(3 * a + seed) + 0.07 * Math.sin(2 * a - seed * 2));
    return `${(cx + Math.cos(a) * w * squash).toFixed(1)} ${(cy + Math.sin(a) * w).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

function Art({ name, children }: { name: string; children: ReactNode }) {
  return <svg className={name} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{children}</svg>;
}

/** Marbled wood grain with slow knots, above a starry tiled ledge. */
function Mosaic() {
  return (
    <>
      <Art name="marble">
        {times(11, (i) => {
          const x = i * 42 - 24;
          const a = i % 2 ? 34 : -26;
          const b = i % 3 ? -30 : 38;
          return (
            <g key={i} className="flow" style={late(i * 2.7)}>
              <path className={`band band-${i % 3}`} d={`M${x} -20C${x + a} 70 ${x + b} 130 ${x + a / 2} 210S${x - a} 340 ${x + b / 2} 430H${x + 27}C${x + 15 + b} 330 ${x + 40 + a} 290 ${x + 24} 205S${x + 52 + b} 70 ${x + 22} -20Z`} />
              <path className="vein" d={`M${x + 34} -20C${x + 40 + a} 90 ${x + 30 + b} 150 ${x + 36} 230S${x + 34 - a} 350 ${x + 40} 430`} />
            </g>
          );
        })}
        {[[72, 118, 1], [316, 96, 4], [204, 62, 2.4]].map(([x, y, seed], k) => (
          <g key={k} className="knot" style={{ ...late(k * 5), transformOrigin: `${x}px ${y}px` }}>
            {[50, 37, 25, 12].map((r, i) => <path key={r} className={`band band-${(i + k) % 3} vein-edge`} d={ring(x, y, r, 0.5, seed + i * 0.2)} />)}
          </g>
        ))}
      </Art>
      <svg className="ledge" aria-hidden="true">
        <pattern id="tiles" width="92" height="92" patternUnits="userSpaceOnUse">
          {[42, 32, 22].map((r) => <circle key={r} cx="46" cy="46" r={r} strokeDasharray="9 2.5" />)}
          <path className="star" d="M46 32L49 41L56 36L51 43L60 46L51 49L56 56L49 51L46 60L43 51L36 56L41 49L32 46L41 43L36 36L43 41Z" />
          <path className="star" d="M0-6L2-2L6 0L2 2L0 6ZM92-6L90-2L86 0L90 2L92 6ZM0 86L2 90L6 92L0 98ZM92 86L90 90L86 92L92 98Z" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#tiles)" />
      </svg>
    </>
  );
}

/** Overlapping tonal planes with fine contour lines, like a relief map. */
function Relief() {
  const line = (y: number, h: number) => `M-120 ${y}${times(4, (i) => `q80 ${i % 2 ? h : -h} 160 0`).join("")}`;
  return (
    <Art name="relief">
      {[[150, 58], [236, 46], [318, 38]].map(([y, h], i) => (
        <g key={y} className="plane" style={late(i * 8)}>
          <path className={`tone tone-${i}`} d={`${line(y, h)}V460H-120Z`} />
          {times(6, (k) => <path key={k} className="fine" d={line(y + 11 + k * 11, h * (1 - k * 0.07))} />)}
        </g>
      ))}
    </Art>
  );
}

/** Engraved rays turning too slowly to notice at first. */
function Rays() {
  return (
    <Art name="engraved">
      <g className="rays">
        {times(90, (i) => <path key={i} className="fine" transform={`rotate(${i * 4} 200 205)`} d={`M200 ${i % 3 ? 62 : 38}V-190`} />)}
      </g>
      {[132, 124].map((r) => <circle key={r} className="fine" cx="200" cy="205" r={r} />)}
    </Art>
  );
}

/** A low moon ruled in fine lines, like an old etching. */
function Moon() {
  return (
    <Art name="etched">
      <g className="orbit">
        {times(7, (i) => <circle key={i} className="halo" cx="288" cy="150" r={92 + i * 26} style={late(i * 1.4)} />)}
      </g>
      <circle className="moon" cx="288" cy="150" r="78" />
      {times(15, (i) => {
        const y = 92 + i * 9;
        const w = Math.sqrt(Math.max(0, 78 ** 2 - (y - 150) ** 2));
        return <path key={i} className="hatch" d={`M${288 - w * (1 - (i / 15) * 1.5)} ${y}H${288 + w}`} />;
      })}
    </Art>
  );
}

/** Fine stripes with thin strands of steam rising through them. */
function Steam() {
  return (
    <Art name="mug">
      {times(26, (i) => <path key={i} className="fine" d={`M-10 ${i * 16 + 6}H410`} />)}
      {[92, 288].map((x, k) => (
        <g key={x} className="steam" style={late(k * 6)}>
          {times(6, (i) => {
            const s = x + i * 7;
            return <path key={i} d={`M${s} 420C${s - 46 + i * 5} 330 ${s + 52 - i * 7} 250 ${s} 170S${s + 34 - i * 3} 50 ${s - 12} -20`} />;
          })}
        </g>
      ))}
    </Art>
  );
}

interface CatArt {
  alt: string;
  /** Centre of the eyes, scale and tilt of the head, in the 1024px drawing. Used for blinking. */
  eyes?: [x: number, y: number, scale: number, tilt: number];
  /** How far down the drawing the cat's underside sits, for cats that rest on a ledge. */
  base?: number;
  /** Size as a share of the scene's width and height. */
  size?: [width: number, height: number];
}

const CATS = {
  drape: { alt: "A long black cat draped over a ledge, eyes nearly shut" },
  sit: { alt: "A tall black cat in round glasses, looking at you calmly" },
  loaf: { alt: "A black cat resting with its paws tucked in", eyes: [312, 452, 0.94, -4], base: 0.672, size: [84, 88] },
  curl: { alt: "A black cat asleep, curled up tight", base: 0.69, size: [88, 96] },
  stretch: { alt: "A black cat in a long, slow stretch", base: 0.672, size: [84, 80] },
  scarf: { alt: "A black cat in a striped scarf", eyes: [512, 380, 1.12, 9], size: [128, 86] },
  mug: { alt: "A black cat in a knitted jumper, holding a warm mug", eyes: [512, 380, 1.14, 0], size: [128, 86] },
  book: { alt: "A black cat reading a large book", eyes: [512, 440, 1.14, 0], size: [112, 90] },
  glare: { alt: "A large black cat giving a sideways look", eyes: [512, 580, 1.8, -9], size: [104, 90] },
  peek: { alt: "A black cat looking up over the edge", eyes: [512, 800, 1.9, 0], size: [104, 96] },
  blanket: { alt: "A sleepy black cat wrapped in a cream blanket", size: [96, 92] },
  back: { alt: "A black cat seen from behind, looking at the moon", size: [128, 82] },
} satisfies Record<string, CatArt>;
type CatId = keyof typeof CATS;

const SCENES: Record<SceneId, { cats: CatId[]; backdrop: () => JSX.Element }> = {
  rest: { cats: ["drape", "loaf", "curl", "stretch"], backdrop: Mosaic },
  focus: { cats: ["sit", "book", "scarf", "peek"], backdrop: Relief },
  happy: { cats: ["sit", "glare", "mug", "scarf"], backdrop: Rays },
  comfort: { cats: ["sit", "blanket", "back"], backdrop: Moon },
  sleep: { cats: ["back", "blanket"], backdrop: Moon },
  coffee: { cats: ["mug", "drape", "book", "glare"], backdrop: Steam },
};

const turns: Partial<Record<SceneId, number>> = {};
/** Works through a scene's cats in order, so the same one never appears twice running. */
function nextCat(id: SceneId, vary: boolean): CatId {
  const { cats } = SCENES[id];
  if (!vary) return cats[0];
  const turn = (turns[id] ?? Math.floor(Math.random() * cats.length)) + 1;
  turns[id] = turn;
  return cats[turn % cats.length];
}

/** Each picture is one drawing; eyelids and a tail are layered on so it can blink and swish. */
function Cat({ id }: { id: CatId }) {
  const { alt, eyes, base, size }: CatArt = CATS[id];
  const url = `./cats/${id}.webp`;
  const pose: CSSProperties = size ? { ["--size" as string]: `min(${size[0]}cqw, ${size[1]}cqh)` } : {};
  if (base) pose.top = `calc(58% - var(--size) * ${base})`;
  return (
    <div className={`pose pose-${id}${size && !base ? " pose-bust" : ""}`} style={pose}>
      <div className={`cat cat-${id}`} style={base ? { transformOrigin: `50% ${base * 100}%` } : undefined}>
        <img className="body" src={url} alt={alt} draggable={false} />
        {id === "drape" && <img className="tail" src={url} alt="" draggable={false} />}
        {(id === "drape" || id === "sit") && <><i className="lid left" /><i className="lid right" /></>}
        {eyes && (
          <span className="eyes" style={{ left: `${eyes[0] / 10.24}%`, top: `${eyes[1] / 10.24}%`, width: `${eyes[2] * 29.3}%`, rotate: `${eyes[3]}deg` }}>
            <i className="lid" /><i className="lid" />
          </span>
        )}
      </div>
    </div>
  );
}

export function Scene({ id }: { id: SceneId }) {
  const { holdBass, foundBass, catVariety } = useHaven((s) => s.settings);
  const [cat] = useState(() => nextCat(id, catVariety));
  const Backdrop = SCENES[id].backdrop;
  const { spot, handlers } = useHold();
  return (
    <div className={`scene scene-${id}${spot ? " held" : ""}`}>
      <div className="backdrop"><Backdrop /></div>
      <Cat id={cat} />
      {spot && (
        <div className="waves" style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }} aria-hidden="true"><i /><i /><i /></div>
      )}
      {holdBass && <button className="hold" aria-label="Press and hold for a deep, soft note" {...handlers} />}
      {holdBass && !foundBass && id === "rest" && <p className="hint" aria-hidden="true">Tap, then hold</p>}
    </div>
  );
}

/** Faint wood grain behind the page itself. */
export function Contours() {
  return (
    <svg className="contours" viewBox="0 0 800 800" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      {[[760, 700, 1], [470, 60, 3], [330, 800, 5]].map(([x, y, seed], k) => (
        <g key={k} style={late(k * 11)}>
          {times(8, (i) => <path key={i} d={ring(x, y, 24 + i * 25, 0.85, seed + i * 0.13)} />)}
        </g>
      ))}
    </svg>
  );
}

const VINE = "M160 196C158 172 118 168 120 138S196 118 194 88S132 74 138 44S168 22 170 10";
const VINE_LEAVES = [
  [140, 168, 200, 0.14], [121, 140, 160, 0.28], [165, 118, 40, 0.42], [194, 92, 10, 0.56], [160, 70, 215, 0.7], [138, 46, 170, 0.84], [168, 18, -30, 0.97],
];

/** Grows as the session goes on, so time is something gained rather than lost. */
export function Vine({ progress }: { progress: number }) {
  return (
    <svg className="vine" viewBox="80 0 160 200" aria-hidden="true">
      <path className="vine-ghost" d={VINE} />
      <path className="vine-stem" d={VINE} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      {VINE_LEAVES.map(([x, y, r, at]) => (
        <g key={at} transform={`translate(${x} ${y}) rotate(${r}) scale(.75)`}>
          <path className={`vine-leaf${progress >= at ? " open" : ""}`} d={LEAF} />
        </g>
      ))}
    </svg>
  );
}
