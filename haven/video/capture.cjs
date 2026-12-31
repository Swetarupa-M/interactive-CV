// Records the real app being used, one exact frame at a time: node capture.cjs <app url> <out folder>
const { chromium } = require("playwright");
const fs = require("fs");
const [, , URL_, OUT] = process.argv;
const FPS = 30, STEP = 1000 / FPS;

const byText = (selector, text) => `[...document.querySelectorAll('${selector}')].find((e) => e.textContent.includes(${JSON.stringify(text)}))`;
const tap = (at, selector, text) => ({ at, tap: byText(selector, text) });
const scroll = (at, selector, text, secs = 0.9) => ({ at, scroll: byText(selector, text), secs });

const clips = {
  begin: { view: "", random: 0.76, secs: 7.6, random2: 0, steps: [
    ...[..."Write the opening paragraph"].map((c, i) => ({ at: 0.9 + i * 0.055, type: c })), tap(3.4, ".choices span", "15 min"), scroll(4.0, "button", "Start", 0.7), tap(5, "button", "Start")] },
  vine: { view: "session", random: 0, secs: 6, session: 15, skip: 5600, steps: [] },
  stuck: { view: "stuck", random: 0, secs: 10.2, steps: [tap(2.9, ".answers button", "focus"), scroll(5.2, ".quote", "", 1.6)] },
  slipped: { view: "slipped", random: 0.67, secs: 8.6, steps: [tap(4.3, ".answers button", "too much"), scroll(5.8, ".quote", "", 1.4)] },
  breathe: { view: "breathe", random: 0.76, secs: 8, steps: [scroll(0.4, ".breath", "", 0.8), { at: 4.1, press: "document.querySelector('.breath')" }, { at: 7.3, release: true }] },
  night: { view: "rest", random: 0.6, secs: 8.2, steps: [scroll(0.5, ".choices", "Whale", 0.7), tap(1.7, ".choices span", "Whale song"), scroll(2.3, "button", "Play", 0.8), tap(3.7, ".page button.primary", "Play")] },
  yours: { view: "yours", random: 0.76, secs: 11, steps: [scroll(1.7, ".toggle", "Plain words", 1.1), tap(3.4, ".toggle input, .toggle", "Plain words"), scroll(4.0, ".choices", "Same as my device", 0.9), tap(5.4, ".choices span", "Off"), scroll(5.9, ".choices", "No sound", 0.8), tap(7.1, ".choices span", "No sound"), scroll(7.6, ".choices", "Pale", 0.8), tap(8.8, ".choices span", "Dark")] },
};

(async () => {
  await Promise.all(Object.entries(clips).filter(([n]) => !process.argv[4] || n === process.argv[4]).map(async ([name, clip]) => {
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
      if (clip.session) localStorage["haven-app"] = JSON.stringify({ state: { settings: { foundBass: true }, session: { task: "Write the opening paragraph", minutes: clip.session, banked: 0, since: Date.now() }, pile: [], seen: {} }, version: 0 });
      else localStorage["haven-app"] = JSON.stringify({ state: { settings: { foundBass: true, sleepSound: "purr" } }, version: 0 });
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
    let dotUntil = -1, move = null, pressed = false;
    for (let f = 0; f < clip.secs * FPS; f++) {
      const t = f / FPS;
      while (todo.length && todo[0].at <= t) {
        const s = todo.shift();
        if (s.type) { if (!(await page.evaluate(() => document.activeElement?.tagName === "INPUT"))) await page.evaluate(() => document.querySelector("input").focus({ preventScroll: true })); await page.keyboard.type(s.type); }
        if (s.tap || s.press) {
          const [x, y] = await spot(s.tap || s.press);
          await page.mouse.move(x, y);
          await page.evaluate(([x, y]) => window.__dot(x, y, true), [x, y]);
          await page.mouse.down();
          if (s.tap) { await page.mouse.up(); dotUntil = t + 0.32; } else pressed = true;
        }
        if (s.release) { await page.mouse.up(); pressed = false; dotUntil = t; }
        if (s.scroll) { const [, y, h] = await spot(s.scroll); const from = await page.evaluate(() => scrollY); move = { t0: t, secs: s.secs, from, to: Math.max(0, from + y - Math.max(400, h > 500 ? 300 : 400)) }; }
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
