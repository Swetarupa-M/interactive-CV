import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Flow, WATER, type FlowId } from "./Flow";
import { useHold } from "./hold";
import { useHaven } from "./store";

export type SceneId = "rest" | "focus" | "happy" | "comfort" | "sleep" | "coffee";

const LEAF = "M0 0C10-9 28-9 42 0C28 5 12 6 0 0Z";

const late = (seconds: number) => ({ animationDelay: `${-seconds}s` });

function Ledge() {
  return (
    <svg className="ledge" aria-hidden="true">
      <pattern id="tiles" width="92" height="92" patternUnits="userSpaceOnUse">
        {[42, 32, 22].map((r) => <circle key={r} cx="46" cy="46" r={r} strokeDasharray="9 2.5" />)}
        <path className="star" d="M46 32L49 41L56 36L51 43L60 46L51 49L56 56L49 51L46 60L43 51L36 56L41 49L32 46L41 43L36 36L43 41Z" />
        <path className="star" d="M0-6L2-2L6 0L2 2L0 6ZM92-6L90-2L86 0L90 2L92 6ZM0 86L2 90L6 92L0 98ZM92 86L90 90L86 92L92 98Z" />
      </pattern>
      <rect width="100%" height="100%" fill="url(#tiles)" />
    </svg>
  );
}

type Layer = "body" | "head" | "tail";

interface CatArt {
  alt: string;
  /** Centre of the eyes, scale and tilt of the head, in the 1024px drawing. Used for blinking. */
  eyes?: [x: number, y: number, scale: number, tilt: number];
  /** The drawing's layers from back to front, each with the way it moves. Without this it is a single picture. */
  layers?: Layer[];
  /** How far down the drawing the cat's underside sits, for cats that rest on a ledge. */
  base?: number;
  /** Size as a share of the scene's width and height. */
  size?: [width: number, height: number];
}

const CATS = {
  drape: { alt: "A long black cat draped over a ledge, eyes nearly shut" },
  sit: { alt: "A tall black cat in round glasses, looking at you calmly" },
  loaf: { alt: "A black cat resting with its paws tucked in", layers: ["body", "head", "body"], eyes: [312, 452, 0.94, -4], base: 0.672, size: [84, 88] },
  curl: { alt: "A black cat asleep, curled up tight", layers: ["body", "head", "body"], base: 0.69, size: [88, 96] },
  stretch: { alt: "A black cat in a long, slow stretch", layers: ["body", "tail", "body", "head", "body"], base: 0.672, size: [84, 80] },
  scarf: { alt: "A black cat in a striped scarf", layers: ["body", "head", "body"], eyes: [512, 380, 1.12, 9], size: [128, 86] },
  mug: { alt: "A black cat in a knitted jumper, holding a warm mug", layers: ["body", "head", "body"], eyes: [512, 380, 1.14, 0], size: [128, 86] },
  book: { alt: "A black cat reading a large book", layers: ["body", "head", "body"], eyes: [512, 440, 1.14, 0], size: [112, 90] },
  glare: { alt: "A large black cat giving a sideways look", layers: ["body", "head"], eyes: [512, 580, 1.8, -9], size: [104, 90] },
  peek: { alt: "A black cat looking up over the edge", layers: ["body", "head"], eyes: [512, 800, 1.9, 0], size: [104, 96] },
  blanket: { alt: "A sleepy black cat wrapped in a cream blanket", layers: ["body", "head", "body"], size: [96, 92] },
  back: { alt: "A black cat seen from behind, looking at the moon", layers: ["body", "tail"], size: [128, 82] },
} satisfies Record<string, CatArt>;
type CatId = keyof typeof CATS;

/** Pictures where something happens. Each has its own background, and may have a cat in front. */
const STORIES = {
  lake: { flow: "lake", alt: "A black cat on a jetty, looking out over a lake while drops make ripples" },
  house: { flow: "house", alt: "A black cat climbing up a house to sit on the roof" },
  wool: { flow: "wool", alt: "A black cat playing with a cotton ball" },
  branch: { flow: "branch", alt: "A small bird flying in to sit on a branch" },
  rain: { flow: "rain", alt: "Rain making ripples in a puddle", cat: "blanket" },
} satisfies Record<string, { flow: FlowId; alt: string; cat?: CatId }>;
type StoryId = keyof typeof STORIES;

const SCENES: Record<SceneId, { pictures: Array<CatId | StoryId>; flow: FlowId }> = {
  rest: { pictures: ["drape", "lake", "loaf", "curl", "stretch"], flow: "marble" },
  focus: { pictures: ["sit", "house", "book", "scarf", "peek"], flow: "relief" },
  happy: { pictures: ["sit", "wool", "glare", "mug", "scarf"], flow: "rays" },
  comfort: { pictures: ["sit", "rain", "blanket", "back"], flow: "moon" },
  sleep: { pictures: ["back", "blanket"], flow: "moon" },
  coffee: { pictures: ["mug", "branch", "drape", "book", "glare"], flow: "steam" },
};

const turns: Partial<Record<SceneId, number>> = {};
/** Works through a scene's pictures in order, so the same one never appears twice running. */
function nextPicture(id: SceneId, vary: boolean): CatId | StoryId {
  const { pictures } = SCENES[id];
  if (!vary) return pictures[0];
  const turn = (turns[id] ?? Math.floor(Math.random() * pictures.length)) + 1;
  turns[id] = turn;
  return pictures[turn % pictures.length];
}

/** Steam from the mug, drawn over the cat. */
function MugSteam() {
  return (
    <svg className="wisps" viewBox="0 0 100 160" aria-hidden="true">
      {[30, 50, 70].map((x, i) => <path key={x} style={late(i * 1.7)} d={`M${x} 158C${x - 18} 124 ${x + 18} 100 ${x} 66S${x + 14} 22 ${x - 4} 2`} pathLength={1} />)}
    </svg>
  );
}

function Cat({ id }: { id: CatId }) {
  const { alt, eyes, base, size, layers }: CatArt = CATS[id];
  const url = `./cats/${id}.webp`;
  const pose: CSSProperties = size ? { ["--size" as string]: `min(${size[0]}cqw, ${size[1]}cqh)` } : {};
  if (base) pose.top = `calc(58% - var(--size) * ${base})`;
  const lids = eyes && (
    <span className="eyes" style={{ left: `${eyes[0] / 10.24}%`, top: `${eyes[1] / 10.24}%`, width: `${eyes[2] * 29.3}%`, rotate: `${eyes[3]}deg` }}>
      <i className="lid" /><i className="lid" />
    </span>
  );
  // Heads turn from the neck, a little below the eyes.
  const neck = eyes ? { transformOrigin: `${eyes[0] / 10.24}% ${(eyes[1] + eyes[2] * 120) / 10.24}%` } : undefined;
  return (
    <div className={`pose pose-${id}${size && !base ? " pose-bust" : ""}`} style={pose}>
      <div className={`cat cat-${id}`} role="img" aria-label={alt} style={base ? { transformOrigin: `50% ${base * 100}%` } : undefined}>
        {layers ? (
          layers.map((kind, i) => (
            <div key={i} className={`layer layer-${kind}`} style={kind === "head" ? neck : undefined}>
              <img src={`./cats/${id}-${i}.webp`} alt="" draggable={false} />
              {kind === "head" && lids}
            </div>
          ))
        ) : (
          <>
            <img className="body" src={url} alt="" draggable={false} />
            {id === "drape" && <img className="tail" src={url} alt="" draggable={false} />}
            <i className="lid left" /><i className="lid right" />
          </>
        )}
        {id === "mug" && <MugSteam />}
      </div>
    </div>
  );
}

/** The cat glances towards the pointer, or wherever you last touched. */
function useGlance() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const glance = (e: PointerEvent) => {
      const el = scene.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const lean = (v: number) => Math.max(-1, Math.min(1, v)).toFixed(3);
      el.style.setProperty("--gx", lean((e.clientX - box.left - box.width / 2) / (innerWidth / 2)));
      el.style.setProperty("--gy", lean((e.clientY - box.top - box.height / 2) / (innerHeight / 2)));
    };
    addEventListener("pointermove", glance, { passive: true });
    addEventListener("pointerdown", glance, { passive: true });
    return () => {
      removeEventListener("pointermove", glance);
      removeEventListener("pointerdown", glance);
    };
  }, []);
  return scene;
}

function Picture({ id, state }: { id: SceneId; state: "first" | "arriving" | "leaving" }) {
  const vary = useHaven((s) => s.settings.catVariety);
  const [picture] = useState(() => nextPicture(id, vary));
  const story: { flow: FlowId; alt: string; cat?: CatId } | null = picture in STORIES ? STORIES[picture as StoryId] : null;
  const flow = story?.flow ?? SCENES[id].flow;
  const cat = story ? story.cat : (picture as CatId);
  return (
    <div className={`picture scene-${id} ${state}`} aria-hidden={state === "leaving"} data-water={WATER.includes(flow) || undefined}>
      {story ? <div role="img" aria-label={story.alt}><Flow id={flow} /></div> : <Flow id={flow} />}
      {id === "rest" && !story && <Ledge />}
      {cat && <Cat id={cat} />}
    </div>
  );
}

const CROSSING = 1200;

/** `view` changes on every screen, so each one arrives in a wave over the last. */
export function Scene({ id, view }: { id: SceneId; view: string }) {
  const { holdBass, foundBass } = useHaven((s) => s.settings);
  const { spot, handlers } = useHold();
  const glance = useGlance();
  const [shown, setShown] = useState([{ id, view, key: 0 }]);
  const latest = shown[shown.length - 1];
  if (latest.view !== view) setShown([latest, { id, view, key: latest.key + 1 }]);
  useEffect(() => {
    if (shown.length < 2) return;
    const t = setTimeout(() => setShown((s) => s.slice(-1)), CROSSING);
    return () => clearTimeout(t);
  }, [shown]);

  return (
    <div ref={glance} className={`scene${spot ? " held" : ""}`}>
      {shown.map((s, i) => <Picture key={s.key} id={s.id} state={i < shown.length - 1 ? "leaving" : s.key ? "arriving" : "first"} />)}
      {spot && (
        <div className="waves" style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }} aria-hidden="true"><i /><i /><i /></div>
      )}
      {holdBass && <button className="hold" aria-label="Press and hold for a deep, soft note" {...handlers} />}
      {holdBass && !foundBass && id === "rest" && <p className="hint" aria-hidden="true">Press and hold the picture</p>}
    </div>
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
