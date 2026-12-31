// The kitty from the top of the app, for the top of the guide. Build with:
// ../app/node_modules/.bin/esbuild kitty.ts --bundle --outfile=kitty.js
import { LEAFY, kitty } from "../app/src/kitty";

const canvas = document.querySelector<HTMLCanvasElement>("#kitty")!, g = canvas.getContext("2d")!;
const still = matchMedia("(prefers-reduced-motion: reduce)");
// Read as a colour, because the variables hold a light and a dark choice.
const css = (name: string) => { canvas.style.color = `var(${name})`; return getComputedStyle(canvas).color; };
const born = performance.now();
let seen = true;
const night = matchMedia("(prefers-color-scheme: dark)");
const draw = (now: number) => {
  const theme = document.documentElement.dataset.theme;
  document.documentElement.dataset.look = (theme ? theme === "dark" : night.matches) ? "warmDark" : ""; // gives her a pale edge
  const w = canvas.clientWidth, h = canvas.clientHeight, scale = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(w * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.clearRect(0, 0, w, h);
  kitty({ g, w, h, t: still.matches ? 20 : now / 1000 + 20, s: still.matches ? LEAFY : (now - born) / 1000, css });
};
const tick = (now: number) => { if (seen) draw(now); requestAnimationFrame(tick); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
requestAnimationFrame(tick);
