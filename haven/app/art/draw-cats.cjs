// Draws Haven's cats as rough-edged linocut figures: node art/draw-cats.cjs <folder for the pngs>
const { chromium } = require("playwright");
const INK = "#0e0d0c", CREAM = "#f1e6cf", RED = "#8a2a2c", OLIVE = "#9ca653", CLAY = "#d2803f";

let seed = 7;
const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
/** Short scratched fur marks fanned along an angle, inside an ellipse. */
const fur = (cx, cy, rx, ry, angle, n, len = 34) => Array.from({ length: n }, () => {
  const t = rnd(6.283), r = Math.sqrt(rnd()), x = cx + Math.cos(t) * rx * r, y = cy + Math.sin(t) * ry * r;
  const a = ((angle + rnd(16, -16)) * Math.PI) / 180, l = len * rnd(1.2, 0.5);
  return `<path class="fur" d="M${x} ${y}q${Math.cos(a) * l * 0.5 + 3} ${Math.sin(a) * l * 0.5 - 3} ${Math.cos(a) * l} ${Math.sin(a) * l}"/>`;
}).join("");
const at = (x, y, s, r, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
/** Marks a part that moves by itself. Drawings are split into layers at these marks. */
const moving = (body) => `\u0001${body}\u0001`;
const flip = (yes, body) => yes ? `<g transform="translate(1024 0) scale(-1 1)">${body}</g>` : body;
const both = (body) => `${body}<g transform="scale(-1 1)">${body}</g>`;

/** A front-facing head about 300 wide, centred between the eyes. */
function head(eyes, { ears = 0, whiskers = true } = {}) {
  const e = ears;
  const almond = "M-124-20L-26 8Q-44 38-74 34Q-108 26-124-20Z";
  const eye = {
    flat: `<path class="cream" d="${almond}"/><path class="ink" d="M-80-8L-66-4Q-62 20-72 36Q-86 18-80-8Z"/>`,
    low: `<path class="cream" d="M-120 4L-28 14Q-48 34-74 32Q-104 28-120 4Z"/><path class="ink" d="M-82 8L-64 10Q-64 24-73 33Q-84 24-82 8Z"/>`,
    keen: `<path class="cream" d="M-126-26L-24 6Q-40 44-74 42Q-112 32-126-26Z"/><circle class="ink" cx="-74" cy="14" r="21"/><circle class="cream" cx="-81" cy="5" r="5"/>`,
    shut: `<path class="line" d="M-116 8Q-76 34-32 16"/>`,
  };
  const pair = eyes === "side"
    ? both(`<path class="cream" d="${almond}"/>`) + `<path class="ink" d="M-58-1L-32 7Q-42 32-60 33Q-70 16-58-1ZM98-12L122-19Q112 14 92 26Q84 8 98-12Z"/>`
    : both(eye[eyes]);
  return `<path class="ink" d="M-150-60L${-178 - e} ${-318 + e}L-58-150L-40-158H40L58-150L${178 + e} ${-318 + e}L150-60L142 34L66 128L28 146H-28L-66 128L-142 34Z"/>`
    + both(Array.from({ length: 8 }, (_, i) => `<path class="fur" d="M${-164 - e * 0.7 + i * 8} ${-250 + e + i * 14}L${-146 + i * 10} ${-116 + i * 2}"/>`).join(""))
    + pair + `<path class="cream" d="M-13 62L0 58L13 62L0 78Z"/><path class="line thin" d="M0 78V94M-26 104L0 94L26 104"/>`
    + (whiskers ? both(`<path class="line hair" d="M-54 74Q-150 56-250 66M-54 84Q-150 84-240 108M-50 92Q-130 108-206 146"/>`) : "")
    + fur(0, -92, 46, 44, -90, 22, 34) + both(fur(-112, 62, 22, 44, 62, 14, 30)) + fur(0, 124, 26, 14, 90, 7, 20);
}
const stripes = (x, y, w, h, colours, step) => Array.from({ length: Math.ceil(h / step) }, (_, i) => `<rect x="${x}" y="${y + i * step}" width="${w}" height="${step * 0.62}" fill="${colours[i % colours.length]}"/>`).join("");

const cats = {
  scarf: `<path class="ink" d="M286 1040L322 700L410 540H620L716 700L744 1040Z"/>${fur(500, 860, 170, 140, 92, 130)}
    ${moving(at(512, 380, 1.12, 9, head("flat")))}
    <clipPath id="a"><path d="M336 560L420 520L512 556L620 512L706 556L716 646L512 716L322 660Z"/></clipPath><clipPath id="a2"><path d="M590 650L700 622L748 966L628 988Z"/></clipPath>
    <g clip-path="url(#a)"><rect width="1024" height="1024" fill="${CREAM}"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${318 + i * 34} 500L${330 + i * 32} 730" stroke="${[RED, INK, RED, CLAY][i % 4]}" stroke-width="15"/>`).join("")}</g>
    <g clip-path="url(#a2)"><rect width="1024" height="1024" fill="${CREAM}"/>${at(590, 660, 1, -9, stripes(-30, 0, 260, 330, [RED, INK, RED, CLAY], 34))}</g>
    <path class="line" d="M636 986L632 1014M664 982V1012M694 976L698 1006M724 970L732 1000"/>`,
  mug: `<path class="ink" d="M420 440H604V600H420Z"/><clipPath id="b"><path d="M222 1040L276 760L388 566H636L748 760L802 1040Z"/></clipPath>
    <g clip-path="url(#b)"><rect width="1024" height="1040" fill="#5d6d31"/>${Array.from({ length: 9 }, (_, i) => `<path fill="none" stroke="${i % 4 === 1 ? CREAM : "#2f3a14"}" stroke-width="${i % 4 === 1 ? 9 : 6}" d="M180 ${640 + i * 52}${"l34-26l34 26".repeat(10)}"/>`).join("")}</g>
    ${moving(at(512, 380, 1.14, 0, head("low")))}<path fill="#5d6d31" stroke="#2f3a14" stroke-width="6" d="M384 556L512 584L640 556L652 616L512 648L372 616Z"/>
    <path fill="none" stroke="${CREAM}" stroke-width="22" d="M612 800L684 806L674 884L604 900"/><path fill="${CREAM}" d="M408 752H622L600 962H430Z"/><path fill="#2a130b" d="M408 752L440 738H590L622 752L590 766H440Z"/>
    <path fill="${RED}" d="M414 812H616L613 842H417Z"/>
    <path class="ink" d="M196 1040L236 900L372 838L440 852L446 900L352 960L326 1040ZM828 1040L790 900L660 842L592 858L588 906L676 962L700 1040Z"/>${fur(330, 900, 70, 34, -30, 22)}${fur(706, 900, 70, 34, 210, 22)}`,
  glare: `<path class="ink" d="M40 1040L96 800L262 600H770L930 800L984 1040Z"/>${fur(512, 930, 380, 110, 88, 190, 44)}${moving(at(512, 580, 1.8, -9, head("side", { ears: 6 })))}`,
  blanket: `<path fill="${CREAM}" d="M96 1040L190 640L340 330L512 236L684 330L834 640L928 1040Z"/>
    ${moving(at(512, 500, 1.04, 0, head("shut", { ears: -4 })))}
    <path fill="${CREAM}" d="M250 1040L300 700L352 560L512 668L672 560L724 700L774 1040Z"/><path fill="none" stroke="${CLAY}" stroke-width="7" stroke-linecap="round" d="M352 562L512 670L672 562M512 670L486 1036M190 1036L262 700L338 500M834 1036L762 700L686 500M372 1036L404 760M652 1036L616 780"/>`,
  back: `<path class="ink" d="M322 1004L306 800L396 560L414 440L372 176L470 322H554L652 176L610 440L628 560L718 800L702 1004L512 1024Z"/>
    ${fur(512, 760, 150, 220, 94, 190, 44)}${fur(512, 420, 74, 70, 92, 50, 30)}<path class="line hair" d="M512 540L506 960"/>
    ${moving(`<path class="ink" d="M640 960L820 966L884 900L900 700L872 560L836 566L850 700L826 860L786 902L650 890Z"/>${fur(862, 740, 18, 150, 88, 30, 34)}`)}`,
  loaf: `<path class="ink" d="M150 690L156 560L250 470L420 420L700 396L840 462L906 590L890 690Z"/>${fur(660, 520, 210, 100, 14, 170, 48)}
    <path class="line thin" d="M884 640L720 668L540 662"/>${moving(at(312, 452, 0.94, -4, head("low", { ears: 10 })))}<path class="line hair" d="M236 684L262 664H330L356 684M390 684L414 664H470L494 684"/>`,
  curl: `<path class="ink" d="M120 610L160 440L330 320L590 276L800 350L906 500L890 640L770 706H250Z"/>${fur(640, 430, 230, 120, 24, 210, 52)}
    ${moving(at(330, 540, 0.86, -16, head("shut", { whiskers: false })))}<path class="ink" d="M900 560L820 640L560 640L330 600L262 632L330 700L560 712H780L896 650Z"/><path class="line thin" d="M872 566L770 634L560 634L352 600"/>${fur(600, 676, 240, 22, 6, 60, 44)}`,
  stretch: `<path class="ink" d="M130 690L150 660L330 610L470 560L600 420L700 340L800 352L846 440L820 540L786 590L800 690H708L712 610L680 570L560 640L430 690Z"/>
    ${moving(`<path class="ink" d="M770 384L862 330L892 230L872 90L906 84L936 230L908 356L810 440Z"/>`)}${fur(700, 470, 120, 110, 128, 130, 46)}${fur(500, 610, 110, 40, 150, 50, 40)}${moving(at(318, 548, 0.8, -8, head("shut")))}<path class="line hair" d="M160 684V668M184 686V668M208 686V668M728 684V668M752 684V668"/>`,
  book: `<path class="ink" d="M250 1040L300 740L404 560H620L724 740L774 1040Z"/>${fur(512, 690, 120, 60, 92, 50)}${moving(at(512, 440, 1.14, 0, head("low")))}
    <path fill="#5b191d" d="M136 742L512 806L888 742V1040H136Z"/><path fill="${CREAM}" d="M160 722L350 712L512 786L674 712L864 722V752L674 744L512 818L350 744L160 752Z"/><path fill="none" stroke="${CREAM}" stroke-width="4" d="M512 818V1040M180 790L470 840V1040M844 790L554 840V1040"/>
    <path class="ink" d="M112 880L116 812L166 790L222 812L226 862L176 890ZM912 880L908 812L858 790L802 812L798 862L848 890Z"/>`,
  // Seen from behind, climbing. Layers: tail, left leg, right leg, left arm, right arm, body.
  climb: [`<path class="ink" d="M482 850L542 850L556 930L620 984L700 972L712 1000L640 1022L560 1006L500 940Z"/>`,
    ...[0, 1].map((k) => flip(k, `<path class="ink" d="M452 700L340 716L262 790L236 880L272 900L330 892L346 836L460 850Z"/>${fur(360, 780, 60, 34, 120, 14, 26)}<path class="line hair" d="M254 890L260 868M276 894L280 872M298 892L300 872"/>`)),
    ...[0, 1].map((k) => flip(k, `<path class="ink" d="M470 560L392 490L322 360L296 250L304 206L346 196L382 222L386 330L430 420L500 470Z"/>${fur(370, 380, 22, 90, 70, 16, 26)}<path class="line hair" d="M316 212L322 236M336 206L340 230M356 210L358 234"/>`)),
    `<path class="ink" d="M432 480L446 380L404 156L486 270H538L620 156L578 380L592 480L640 640L624 800L560 880H464L400 800L384 640Z"/>${fur(512, 660, 90, 170, 94, 120, 40)}${fur(512, 350, 52, 60, 92, 34, 26)}<path class="line hair" d="M512 460L508 830"/>`].map(moving).join(""),
  // Low at the front, up at the back, one paw out. Layers: tail, body, head, paw.
  play: [`<path class="ink" d="M836 570L920 500L950 390L916 270L956 252L1002 372L984 520L900 650Z"/>${fur(950, 430, 18, 110, 80, 22, 26)}`,
    `<path class="ink" d="M236 936L262 880L330 850L320 720L430 610L590 580L740 486L860 520L926 640L922 800L900 880L956 902L964 936H800L806 850L770 770L650 790L540 850L470 936Z"/>${fur(690, 640, 190, 90, 150, 150, 46)}${fur(850, 700, 46, 120, 96, 50, 34)}<path class="line thin" d="M790 760Q820 690 890 690"/><path class="line hair" d="M262 934V914M288 934V912M900 934V914M926 934V914"/>`,
    at(356, 600, 0.86, -8, head("keen", { ears: 6 })),
    `<path class="ink" d="M470 730L400 830L280 850L150 838L104 866L112 914L160 930L300 926L430 900L540 800Z"/>${fur(330, 880, 110, 20, 184, 22, 26)}<path class="line hair" d="M124 912L140 890M146 922L160 898M170 926L182 902"/>`].map(moving).join(""),
  ball: moving(`<path class="cream" d="${Array.from({ length: 23 }, (_, i) => { const a = (i / 23) * 6.283, b = ((i + 1) / 23) * 6.283, m = (a + b) / 2, R = 400 + rnd(22, -22), Q = R + 96 + rnd(26, -20); return `${i ? "" : `M${512 + Math.cos(a) * 400} ${512 + Math.sin(a) * 400}`}Q${512 + Math.cos(m) * Q} ${512 + Math.sin(m) * Q} ${512 + Math.cos(b) * 400} ${512 + Math.sin(b) * 400}`; }).join("")}Z"/>${Array.from({ length: 46 }, () => { const a = rnd(6.283), d = Math.sqrt(rnd()) * 340, x = 512 + Math.cos(a) * d, y = 512 + Math.sin(a) * d, q = rnd(70, 34), t = rnd(6.283); return `<path fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" d="M${x} ${y}q${Math.cos(t) * q} ${Math.sin(t) * q} ${Math.cos(t + 1.2) * q * 1.3} ${Math.sin(t + 1.2) * q * 1.3}"/>`; }).join("")}`),
  // Layers: legs, body, wing. The wing hinges at 430,520.
  bird: [`<path fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round" d="M430 700L424 806M500 706L506 806M424 806L386 822M424 806L446 824M506 806L470 824M506 806L532 824"/>`,
    `<path fill="#fdc903" d="M214 446L96 486L218 512Z"/><path class="ink" d="M196 440L236 368L330 338L424 366L520 450L760 560L968 600L972 650L760 662L620 716L470 740L330 704L246 610L200 520Z"/><path fill="${CLAY}" d="M214 520L330 520L400 590L420 690L340 676L262 600Z"/><circle class="cream" cx="296" cy="438" r="27"/><circle class="ink" cx="290" cy="440" r="12"/>${fur(560, 560, 60, 40, 24, 16, 34)}${fur(350, 400, 50, 24, 30, 12, 24)}<path class="line hair" d="M780 606L930 624M790 632L920 640"/>`,
    `<path class="ink" stroke="${CREAM}" stroke-width="7" d="M396 506L520 474L660 540L870 610L700 640L560 650L450 606Z"/><path class="line thin" d="M470 540L640 584M480 572L640 612M500 600L600 628"/>`].map(moving).join(""),
  branch: moving(`<path class="ink" d="M1080 512L900 528L700 500L500 520L320 496L120 430L310 474L380 420L400 424L350 486L500 498L690 470L760 380L782 384L726 474L900 480L1080 430Z"/>${fur(800, 502, 220, 12, 184, 40, 44)}`
    + [[120, 432, 200], [214, 456, 110], [252, 466, 236], [392, 424, 290], [400, 420, 205], [772, 382, 300], [764, 384, 215], [600, 514, 74], [440, 512, 118], [880, 524, 66], [848, 478, 252]].map(([x, y, a], i) => at(x, y, 1, a, `<path fill="${[OLIVE, CREAM, "#fdc903"][i % 3]}" d="M0 0Q50-46 132-10Q80 40 0 0Z"/><path fill="none" stroke="${INK}" stroke-width="5" d="M6 0L104-6M40-2L58-20M62-3L80-20M46 0L62 14"/>`)).join("")),
  // Layers: walls, then the roof and chimney.
  house: moving(`<path fill="#e3cfa8" d="M214 420H810V1060H214Z"/>${Array.from({ length: 70 }, () => { const x = rnd(780, 226), y = rnd(1020, 440); return `<path stroke="#b79d6c" stroke-width="4" stroke-linecap="round" d="M${x} ${y}h${rnd(40, 14)}"/>`; }).join("")}`
      + [[318, 520], [530, 520], [318, 770]].map(([x, y]) => `<rect class="ink" x="${x - 12}" y="${y - 12}" width="134" height="164"/><path fill="#fdc903" d="M${x} ${y}h50v64h-50ZM${x + 60} ${y}h50v64h-50ZM${x} ${y + 74}h50v66h-50ZM${x + 60} ${y + 74}h50v66h-50Z"/><path fill="${RED}" d="M${x - 60} ${y - 10}h42v160h-42ZM${x + 128} ${y - 10}h42v160h-42Z"/><path stroke="${CREAM}" stroke-width="4" d="${Array.from({ length: 7 }, (_, i) => `M${x - 54} ${y + 8 + i * 22}h30M${x + 134} ${y + 8 + i * 22}h30`).join("")}"/>`).join("")
      + `<path class="ink" d="M514 1060V800Q572 724 630 800V1060Z"/><path fill="${OLIVE}" d="M528 1060V808Q572 748 616 808V1060Z"/><path stroke="${INK}" stroke-width="5" d="M572 780V1060"/><circle fill="#fdc903" cx="598" cy="920" r="8"/><path class="ink" d="M764 420h16V1060h-16Z"/><path stroke="${INK}" stroke-width="8" d="M752 520h40M752 700h40M752 880h40"/>`)
    + moving(`<path fill="${RED}" d="M330 110H430V300H330Z"/><path stroke="${CREAM}" stroke-width="4" d="M330 146h100M330 182h100M330 218h100M360 146v36M400 182v36M352 218v40"/><path class="ink" d="M314 92H446V122H314Z"/><path fill="${CLAY}" d="M160 440L300 210H724L864 440Z"/><path class="ink" d="M150 432H874V456H150ZM292 200H732V220H292Z"/>${Array.from({ length: 6 }, (_, r) => Array.from({ length: 19 }, (_, i) => { const y = 226 + r * 35, half = 212 + r * 21 , x = 512 - half + (i + (r % 2) / 2) * (half * 2 / 19); return `<path fill="none" stroke="${INK}" stroke-width="4" d="M${x} ${y}q${half / 19} 34 ${half * 2 / 19} 0"/>`; }).join("")).join("")}`),
  peek: `<path class="ink" d="M130 1040L210 900H814L894 1040Z"/>${moving(at(512, 800, 1.9, 0, head("low")))}`,
};
const css = `*{margin:0}svg{display:block}.ink{fill:${INK}}.cream{fill:${CREAM}}.line{fill:none;stroke:${CREAM};stroke-width:7;stroke-linecap:round}.thin{stroke-width:4.5}.hair{stroke-width:2.6}.fur{fill:none;stroke:${CREAM};stroke-width:2;stroke-linecap:round;opacity:.8}`;
(async () => {
  const out = process.argv[2];
  const browser = await chromium.launch();
  const only = process.argv[3]?.split(",");
  const layers = Object.entries(cats).filter(([name]) => !only || only.includes(name)).flatMap(([name, body]) =>
    body.split("\u0001").map((part, i) => [`${name}-${i}`, part.trim()]).filter(([, part]) => part));
  await Promise.all(layers.map(async ([name, body]) => {
    const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
    await page.setContent(`<style>${css}</style><svg width="1024" height="1024" viewBox="0 0 1024 1024"><filter id="cut" filterUnits="userSpaceOnUse" x="-50" y="-50" width="1124" height="1124"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#cut)">${body}</g></svg>`);
    await page.screenshot({ path: `${out}/${name}.png`, omitBackground: true });
  }));
  await browser.close();
})();
