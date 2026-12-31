import type { ReactNode } from "react";
import { useHold } from "./hold";
import { useHaven } from "./store";

export type SceneId = "rest" | "focus" | "happy" | "comfort" | "coffee";

const ALT = {
  drape: "A long black cat draped over a ledge, eyes nearly shut",
  sit: "A tall black cat in round glasses, looking at you calmly",
};

const LEAF = "M0 0C9-11 25-11 34 0C25 11 9 11 0 0Z";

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

/** Cut-paper hills rolling by, with linocut marks and seeds in the air. */
function Meadow() {
  const hill = (y: number, h: number) => `M-100 ${y}${times(10, (i) => `q50 ${i % 2 ? h : -h} 100 0`).join("")}V420H-100Z`;
  return (
    <Art name="meadow">
      <circle className="sun" cx="306" cy="128" r="46" />
      {[[190, 34], [248, 44], [312, 30]].map(([y, h], i) => (
        <g key={y} className="roll" style={{ ...late(i * 9), animationDuration: `${34 - i * 6}s` }}>
          <path className={`hill hill-${i}`} d={hill(y, h)} />
          <path className="scratch" d={hill(y + 12, h).replace(/V.*/, "")} strokeDasharray="14 11 5 16" />
        </g>
      ))}
      {[[250, 60], [356, 70], [300, 210], [372, 180], [226, 130]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="seed" style={late(i * 4.3)} d="M0 0V13M0 0L-6-7M0 0L0-9M0 0L6-7" />
        </g>
      ))}
    </Art>
  );
}

/** A slow sunburst with leaves drifting down. */
function Sunburst() {
  return (
    <Art name="burst">
      <g className="rays">
        {times(14, (i) => <path key={i} transform={`rotate(${(i * 360) / 14} 200 215)`} d="M200 215L172-190Q200-205 228-190Z" />)}
      </g>
      <circle className="halo" cx="200" cy="215" r="128" />
      {times(12, (i) => (
        <g key={i} transform={`translate(${(i * 67 + 14) % 400} ${(i * 97) % 330})`}>
          <path className={`fall fall-${i % 3}`} style={late(i * 1.9)} d={LEAF} />
        </g>
      ))}
    </Art>
  );
}

/** Night: a low moon, slow stars and embers. */
function Night() {
  return (
    <Art name="night">
      <circle className="glow" cx="302" cy="122" r="86" />
      <circle className="moon" cx="302" cy="122" r="58" />
      <path className="crater" d={`${ring(284, 108, 11, 1.1, 1)}${ring(320, 136, 15, 1, 3)}${ring(312, 94, 6, 1, 2)}`} />
      {[[40, 90], [92, 58], [150, 84], [60, 176], [214, 52], [118, 128], [384, 214], [24, 250], [236, 88]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${i % 3 ? 0.8 : 1.3})`}>
          <path className="twinkle" style={late(i * 1.7)} d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" />
        </g>
      ))}
      {[[52, 290], [104, 230], [338, 270], [362, 240], [30, 210]].map(([x, y], i) => (
        <circle key={i} className="ember" cx={x} cy={y} r={i % 2 ? 3 : 4.5} style={late(i * 2.1)} />
      ))}
    </Art>
  );
}

/** Hand-painted mug stripes with steam curling up. */
function Steam() {
  return (
    <Art name="mug">
      {times(9, (i) => {
        const y = i * 48 + 14;
        return <path key={i} className="stripe" style={late(i * 2.2)} d={`M-30 ${y}C60 ${y - 14} 120 ${y + 13} 200 ${y}S350 ${y - 12} 430 ${y + 4}`} />;
      })}
      {[64, 200, 330].map((x, i) => (
        <path key={x} className="steam" style={late(i * 4)} d={`M${x} 330C${x - 34} 280 ${x + 34} 240 ${x} 190S${x + 30} 110 ${x - 4} 60`} />
      ))}
    </Art>
  );
}

type Pose = { src: "drape" | "sit"; backdrop: () => JSX.Element };

const POSES: Record<SceneId, Pose> = {
  rest: { src: "drape", backdrop: Mosaic },
  focus: { src: "sit", backdrop: Meadow },
  happy: { src: "sit", backdrop: Sunburst },
  comfort: { src: "sit", backdrop: Night },
  coffee: { src: "drape", backdrop: Steam },
};

/** The picture is one drawing; the eyelids and tail are layered on so it can blink and swish. */
function Cat({ src }: { src: Pose["src"] }) {
  const url = `./cats/${src}.webp`;
  return (
    <div className={`cat cat-${src}`}>
      <img className="body" src={url} alt={ALT[src]} draggable={false} />
      {src === "drape" && <img className="tail" src={url} alt="" draggable={false} />}
      <i className="lid left" />
      <i className="lid right" />
    </div>
  );
}

export function Scene({ id }: { id: SceneId }) {
  const { src, backdrop: Backdrop } = POSES[id];
  const { holdBass, foundBass } = useHaven((s) => s.settings);
  const { spot, handlers } = useHold();
  return (
    <div className={`scene scene-${id}${spot ? " held" : ""}`}>
      <div className="backdrop" key={`${id}-back`}><Backdrop /></div>
      <div className="pose" key={id}><Cat src={src} /></div>
      {spot && (
        <div className="waves" style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }} aria-hidden="true"><i /><i /><i /></div>
      )}
      <svg className="edge" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 14Q50 0 100 12T200 12T300 12T400 12T500 12T600 12T700 12T800 12V25H0Z" />
      </svg>
      {holdBass && <button className="hold" aria-label="Press and hold for a deep, soft note" {...handlers} />}
      {holdBass && !foundBass && id === "rest" && <p className="hint" aria-hidden="true">Tap the cat, then hold</p>}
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
      <g transform="translate(170 8)">
        <g className={`bloom${progress >= 1 ? " open" : ""}`}>
          {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-10" rx="6.5" ry="10" transform={`rotate(${r})`} />)}
          <circle r="5" />
        </g>
      </g>
    </svg>
  );
}
