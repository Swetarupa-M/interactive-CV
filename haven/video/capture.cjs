// Records the real app being used, one exact frame at a time: node capture.cjs <app url> <out folder>
const { chromium } = require("playwright");
const fs = require("fs");
const [, , URL_, OUT] = process.argv;
const FPS = 30, STEP = 1000 / FPS;

const byText = (selector, text) => `[...document.querySelectorAll('${selector}')].find((e) => e.textContent.includes(${JSON.stringify(text)}))`;
const tap = (at, selector, text) => ({ at, tap: byText(selector, text) });
const scroll = (at, selector, text, secs = 0.9) => ({ at, scroll: byText(selector, text), secs });

const known = { causes: { big: { yes: 1, no: 0 }, tired: { yes: 1, no: 0 } }, ideas: {}, lengths: { 15: { yes: 3, no: 0 } }, kinds: { filmmaker: 1 }, answers: { energy: "evening" }, own: [], declined: [], sessions: 3 };
const clips = {
  begin: { view: "", random: 0.76, secs: 8.4, random2: 0, steps: [
    ...[..."Finish the report"].map((c, i) => ({ at: 2.0 + i * 0.06, type: c })), tap(4.7, ".choices span", "5 min"), scroll(5.0, "button", "Start", 0.6), tap(6.3, "button", "Start")] },
  vine: { view: "session", random: 0, secs: 7.2, session: 15, skip: 4500, steps: [] },
  together: { view: "stuck", random: 0, secs: 15, steps: [tap(2.8, ".answers button", "mountain"), tap(5.2, ".row button", "Yes"), tap(7.5, ".answers button", "that's it"), scroll(9.6, ".idea", "", 1.2)] },
  remember: { view: "", random: 0.3, secs: 8, state: { tried: "slice", learned: known }, steps: [scroll(0, ".card", "", 0.01), tap(1.0, ".card button", "Yes"), scroll(1.5, ".doors button", "learned", 0.6), tap(2.3, ".doors button", "learned"), scroll(2.7, ".vine", "", 1), scroll(4.0, "button", "Remove", 0.8), tap(5.4, "button", "Remove")] },
  slipped: { view: "slipped", random: 0.95, secs: 12, steps: [tap(2.4, ".answers button", "out of time"), tap(3.9, ".row button", "Yes"), tap(5.3, ".answers button", "that's it"), scroll(6.9, ".quote", "", 0.9)] },
  hold: { view: "", random: 0.85, secs: 11, steps: [{ at: 3.1, press: "document.querySelector('.hold')", x: 0.12 }, { at: 6.2, slide: 0.88, secs: 2.2 }, { at: 9.0, release: true }] },
  water: { view: "", random: 0.1, secs: 6, steps: [[1.0, 0.3, 0.72], [1.9, 0.82, 0.62], [2.8, 0.18, 0.85], [3.5, 0.5, 0.7]].map(([at, x, y]) => ({ at, tap: "document.querySelector('.hold')", x, y })) },
  night: { view: "rest", random: 0.6, secs: 9, sleep: "waves", steps: [scroll(0.3, ".choices", "Whale", 0.7), tap(3.2, ".choices span", "Whale song"), tap(4.5, ".choices span", "Rain on a pond"), tap(5.5, ".choices span", "Cat purr"), scroll(5.7, "button", "Play", 0.5), tap(6.5, ".page button.primary", "Play")] },
  yours: { view: "yours", random: 0.76, secs: 9.8, steps: [scroll(0.1, ".choices", "Pale", 1), tap(2.7, ".choices span", "Dark"), tap(3.6, ".toggle input, .toggle", "Plain words"), tap(5.2, ".choices span", "Off")] },
};

(async () => {
  await Promise.all(Object.entries(clips).filter(([n]) => !process.argv[4] || process.argv[4].split(",").includes(n)).map(async ([name, clip]) => {
    const browser = await chromium.launch(); // one each, so they render side by side
    const dir = `${OUT}/${name}`;
    fs.mkdirSync(dir, { recursive: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, serviceWorkers: "block", reducedMotion: "no-preference" });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(name, e.message));
    await page.clock.install({ time: new Date("2026-06-01T10:00:00") });
    await page.clock.pauseAt(new Date("2026-06-01T10:00:05"));
    await page.addInitScript(({ clip }) => {
      Math.random = () => clip.random;
      window.__skip = 0;
      const now = Date.now.bind(Date);
      Date.now = () => now() + window.__skip;
      if (clip.session) localStorage["haven-app"] = JSON.stringify({ state: { settings: { foundBass: true }, session: { task: "Finish the report", minutes: clip.session, banked: 0, since: Date.now() }, pile: [], seen: {} }, version: 0 });
      else localStorage["haven-app"] = JSON.stringify({ state: { settings: { foundBass: true, sleepSound: clip.sleep || "purr" }, ...clip.state }, version: 0 });
      // CSS animation follows our frames instead of the wall clock.
      window.__step = (ms) => document.getAnimations().forEach((a) => {
        if (!a.__held) { a.pause(); a.currentTime = 0; a.__held = true; }
        const next = a.currentTime + ms;
        if (next >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = next;
      });
      window.__dot = (x, y, on) => {
        let d = document.getElementById("__dot");
        if (!d) { d = document.createElement("div"); d.id = "__dot"; document.body.append(d); }
        d.style.cssText = `position:fixed;z-index:99;left:${x - 24}px;top:${y - 24}px;width:48px;height:48px;border-radius:50%;background:rgba(29,23,20,.28);border:2px solid #fffaf0;pointer-events:none;opacity:${on ? 1 : 0}`;
      };
    }, { clip });
    await page.goto(`${URL_}#${clip.view}`);
    await page.clock.runFor(300);
    await page.evaluate(() => { for (let i = 0; i < 12; i++) window.__step(100); });
    if (clip.random2 !== undefined) await page.evaluate((r) => { Math.random = () => r; }, clip.random2);

    const spot = (js) => page.evaluate(`(() => { const b = (${js}).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.height]; })()`);
    const todo = [...clip.steps];
    let held = null, drag = null, dotUntil = -1, move = null, pressed = false;
    for (let f = 0; f < clip.secs * FPS; f++) {
      const t = f / FPS;
      while (todo.length && todo[0].at <= t) {
        const s = todo.shift();
        if (s.type) { if (!(await page.evaluate(() => document.activeElement?.tagName === "INPUT"))) await page.evaluate(() => document.querySelector("input").focus({ preventScroll: true })); await page.keyboard.type(s.type); }
        if (s.tap || s.press) {
          let [x, y] = await spot(s.tap || s.press);
          if (s.x !== undefined) { const b = await page.locator(".hold").boundingBox(); x = b.x + b.width * s.x; if (s.y) y = b.y + b.height * s.y; held = { x, y }; }
          await page.mouse.move(x, y);
          await page.evaluate(([x, y]) => window.__dot(x, y, true), [x, y]);
          await page.mouse.down();
          if (s.tap) { await page.mouse.up(); dotUntil = t + 0.32; } else pressed = true;
        }
        if (s.slide) { const b = await page.locator(".hold").boundingBox(); drag = { t0: t, secs: s.secs, from: held.x, to: b.x + b.width * s.slide }; }
        if (s.release) { await page.mouse.up(); pressed = false; dotUntil = t; }
        if (s.scroll) { const [, y, h] = await spot(s.scroll); const from = await page.evaluate(() => scrollY); move = { t0: t, secs: s.secs, from, to: Math.max(0, from + y - Math.max(400, h > 500 ? 300 : 400)) }; }
      }
      if (drag) {
        const p = Math.min(1, (t - drag.t0) / drag.secs), x = drag.from + (drag.to - drag.from) * p * p * (3 - 2 * p);
        await page.mouse.move(x, held.y);
        await page.evaluate(([x, y]) => window.__dot(x, y, true), [x, held.y]);
        if (p === 1) drag = null;
      }
      if (move) {
        const p = Math.min(1, (t - move.t0) / move.secs), e = p * p * (3 - 2 * p);
        await page.evaluate((y) => scrollTo(0, y), move.from + (move.to - move.from) * e);
        if (p === 1) move = null;
      }
      if (!pressed && dotUntil >= 0 && t >= dotUntil) { await page.evaluate(() => window.__dot(0, 0, false)); dotUntil = -1; }
      if (clip.skip) await page.evaluate((s) => { window.__skip += s; }, clip.skip);
      await page.clock.runFor(STEP);
      await page.evaluate((ms) => window.__step(ms), STEP);
      await page.screenshot({ path: `${dir}/${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
    }
    console.log(name, Math.round(clip.secs * FPS), "frames");
    await browser.close();
  }));
})();
