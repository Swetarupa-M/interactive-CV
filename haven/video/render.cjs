// node render.cjs <clips folder> <lines.json> <out folder> [frame,frame,...]  Draws the film; give frame numbers to draw only those.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs"), path = require("path");
const [, , CLIPS, LINES, OUT, ONLY] = process.argv;
const WORKERS = 4;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const counts = Object.fromEntries(fs.readdirSync(CLIPS).map((c) => [c, fs.readdirSync(path.join(CLIPS, c)).length]));
  const open = async () => {
    const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on("pageerror", (e) => console.log(e.message));
    await page.goto(`file://${__dirname}/film.html`);
    const info = await page.evaluate(([clips, counts, lines]) => { window.clips = clips; window.counts = counts; return window.prepare(lines); }, [`file://${path.resolve(CLIPS)}`, counts, JSON.parse(fs.readFileSync(LINES))]);
    return { browser, page, info };
  };
  const shoot = async (page, n) => { await page.evaluate((n) => window.show(n), n); return page.screenshot({ type: "jpeg", quality: 93 }); };
  if (ONLY) {
    const { browser, page, info } = await open();
    fs.writeFileSync(`${OUT}/info.json`, JSON.stringify(info));
    for (const n of ONLY.split(",").map(Number)) fs.writeFileSync(`${OUT}/f${String(n).padStart(5, "0")}.jpg`, await shoot(page, n));
    await browser.close();
    return;
  }
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const { browser, page, info } = await open();
    if (!w) fs.writeFileSync(`${OUT}/info.json`, JSON.stringify(info));
    const from = Math.round((info.frames * w) / WORKERS), to = Math.round((info.frames * (w + 1)) / WORKERS);
    const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", `${OUT}/part${w}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
    for (let n = from; n < to; n++) {
      if (!ff.stdin.write(await shoot(page, n))) await new Promise((r) => ff.stdin.once("drain", r));
      if ((n - from) % 60 === 0) fs.writeFileSync(`${OUT}/at${w}`, `${n - from}/${to - from}`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on("close", r));
    console.log("part", w, "done");
    await browser.close();
  }));
})();
