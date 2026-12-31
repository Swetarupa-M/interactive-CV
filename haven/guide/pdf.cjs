// Makes the PDF from the guide: node pdf.cjs
const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, colorScheme: "light", reducedMotion: "reduce", deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(`${__dirname}/index.html`).href);
  await page.emulateMedia({ media: "print", colorScheme: "light", reducedMotion: "reduce" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.pdf({ path: `${__dirname}/how-to-use-haven.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await browser.close();
})();
