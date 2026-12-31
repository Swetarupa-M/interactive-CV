// Photographs the screens for the guide. Serve the app first, then: node shots.cjs [address]
const { chromium } = require("playwright");
const at = process.argv[2] ?? "http://localhost:4173/";
(async () => {
  const browser = await chromium.launch();
  const open = async (view, settings = {}, more = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, serviceWorkers: "block" });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => console.log("ERR", view, e.message));
    await page.addInitScript(([settings, more]) => {
      let k = 0; Math.random = () => [0.05, 0.4, 0.7, 0.2, 0.55, 0.85][k++ % 6];
      if (!localStorage["haven-app"]) localStorage["haven-app"] = JSON.stringify({ state: { settings, ...more }, version: 0 });
    }, [settings, more]);
    await page.clock.install();
    await page.goto(`${at}#${view}`);
    page.snap = async (name, bottom) => {
      await page.clock.runFor(1500);
      if (bottom) await page.locator(bottom).first().evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().bottom - innerHeight + 24));
      await page.clock.runFor(500);
      await page.screenshot({ path: `screens/${name}.png` });
    };
    return page;
  };
  const jobs = [
    async () => { const p = await open(""); await p.fill("input[placeholder]", "Finish my tax form"); await p.click('text="5 min"'); await p.snap("start", "form .primary"); },
    async () => {
      const p = await open(""); await p.fill("input[placeholder]", "Finish my tax form"); await p.click("text=Help me get started");
      await p.click("text=feels like a mountain"); await p.click('button:text-is("Yes")'); await p.snap("guess", ".answers");
      await p.click("text=that's it"); await p.snap("idea", ".quote");
      await p.click('button:text-matches("^Try it")'); await p.clock.fastForward(180000); await p.snap("work");
    },
    async () => { const p = await open("slipped"); await p.snap("missed"); },
    async () => { const p = await open("pile"); await p.fill("textarea", "Reply to the landlord\nBook the dentist\nWash the green jumper"); await p.click(".primary"); await p.snap("list", ".answers"); },
    async () => { const p = await open("breathe"); await p.snap("breathe"); },
    async () => { const p = await open("rest"); await p.snap("sleep", ".choices"); },
    async () => { const p = await open("yours"); await p.snap("yours", ".answers"); },
    async () => { const p = await open("learned", { universe: ["Miyazaki"] }, { learned: { sessions: 4, answers: { energy: "morning" }, causes: { big: { yes: 3, no: 0 } } } }); await p.snap("learned", ".facts"); },
  ];
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((job) => job()));
  await browser.close();
})();
