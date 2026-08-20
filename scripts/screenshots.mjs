// Screenshot-Beleg: eine Aufnahme je Ansicht.
// Ziel-URL ueber BASIS_URL steuerbar; Standard ist der lokale Preview
// (`npm run preview` auf Port 4173). Beispiel fuer das Deployment:
//   BASIS_URL=https://aufschluss.vercel.app npm run screenshots
import { chromium } from "playwright-core";
import { mkdirSync, existsSync } from "node:fs";

const BASIS = process.env.BASIS_URL ?? "http://localhost:4173/";
const ZIEL = new URL("../screenshots/", import.meta.url).pathname;

function findeChromium() {
  const kandidaten = [
    process.env.CHROMIUM_PATH,
    "/opt/pw-browsers/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  for (const k of kandidaten) {
    if (existsSync(k)) return k;
  }
  return undefined; // playwright-core sucht dann selbst
}

const ansichten = [
  { tab: "Rechtssicherer Volltext", datei: "1-volltext.png" },
  { tab: "Alltagssprache", datei: "2-alltagssprache.png" },
  { tab: "Maschinenformat (JSON)", datei: "3-maschinenformat.png" },
];

mkdirSync(ZIEL, { recursive: true });

const browser = await chromium.launch({
  executablePath: findeChromium(),
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 1400 } });
await page.goto(BASIS, { waitUntil: "networkidle" });

for (const { tab, datei } of ansichten) {
  await page.getByRole("tab", { name: tab }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${ZIEL}${datei}`, fullPage: false });
  console.log(`Screenshot: ${datei}`);
}

// Zusatz-Beleg: Originaltext-Markierung (Freitext-Residual) in der
// Alltagssprache-Ansicht.
await page.getByRole("tab", { name: "Alltagssprache" }).click();
await page.locator(".originaltext").first().scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${ZIEL}2b-alltagssprache-originaltext.png` });
console.log("Screenshot: 2b-alltagssprache-originaltext.png");

await browser.close();
console.log("Fertig.");
