export type SceneId = "rest" | "focus" | "happy" | "comfort" | "coffee";

const ALT = {
  drape: "A long black cat draped over a ledge, eyes nearly shut",
  sit: "A tall black cat in round glasses, looking at you calmly",
};

const LEAF = "M0 0C9-11 25-11 34 0C25 11 9 11 0 0Z";

type Pose = { src: "drape" | "sit"; backdrop: () => JSX.Element };

/** Slow marbled swirls, like polished green stone. */
function Marble() {
  return (
    <svg className="marble" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => {
        const x = i * 42 - 24;
        const a = i % 2 ? 34 : -26;
        const b = i % 3 ? -30 : 38;
        return (
          <g key={i} className="flow" style={{ animationDelay: `${i * -2.7}s` }}>
            <path className={`band band-${i % 3}`} d={`M${x} -20C${x + a} 70 ${x + b} 130 ${x + a / 2} 210S${x - a} 340 ${x + b / 2} 430H${x + 27}C${x + 15 + b} 330 ${x + 40 + a} 290 ${x + 24} 205S${x + 52 + b} 70 ${x + 22} -20Z`} />
            <path className="vein" d={`M${x + 34} -20C${x + 40 + a} 90 ${x + 30 + b} 150 ${x + 36} 230S${x + 34 - a} 350 ${x + 40} 430`} />
          </g>
        );
      })}
    </svg>
  );
}

function Mosaic() {
  return (
    <>
      <Marble />
      <div className="ledge" aria-hidden="true" />
    </>
  );
}

/** Hand-scratched arcs, like marks in a linocut. */
function Scratches() {
  return (
    <svg className="scratches" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[[48, 92, -20], [330, 70, 25], [356, 190, 70], [30, 220, -60], [206, 44, 0]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path className="drift" style={{ animationDelay: `${i * -3.4}s` }} d="M-16 6C-8-4 8-4 16 6M-11 13C-5 6 5 6 11 13" />
        </g>
      ))}
    </svg>
  );
}

function Rings() {
  return (
    <svg className="rings" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="200" cy="230" r="120" style={{ animationDelay: `${i * -3}s` }} />
      ))}
    </svg>
  );
}

function Embers() {
  return (
    <svg className="embers" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[[52, 250], [104, 160], [330, 235], [292, 130], [362, 160], [30, 120]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 4.5} style={{ animationDelay: `${i * -2.1}s` }} />
      ))}
    </svg>
  );
}

const POSES: Record<SceneId, Pose> = {
  rest: { src: "drape", backdrop: Mosaic },
  focus: { src: "sit", backdrop: Scratches },
  happy: { src: "sit", backdrop: Rings },
  comfort: { src: "sit", backdrop: Embers },
  coffee: { src: "drape", backdrop: Scratches },
};

export function Scene({ id }: { id: SceneId }) {
  const { src, backdrop: Backdrop } = POSES[id];
  return (
    <div className={`scene scene-${id}`}>
      <Backdrop />
      <div className="pose" key={id}>
        <img className="cat" src={`./cats/${src}.webp`} alt={ALT[src]} />
      </div>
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
