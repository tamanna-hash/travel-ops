import { chromium } from "playwright";
import * as path from "path";
import * as fs from "fs";

const VIEWPORTS = [
  { width: 1440, height: 900, name: "1440" },
  { width: 1280, height: 800, name: "1280" },
  { width: 768, height: 1024, name: "768" },
  { width: 390, height: 844, name: "390" },
];

const PAGES = [
  { path: "/clients", name: "clients-list" },
  { path: "/clients/CL-1049", name: "clients-profile" },
];

const OUT = path.join(process.cwd(), "screenshots");

async function run() {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  for (const vp of VIEWPORTS) {
    for (const pg of PAGES) {
      console.log(`📸  ${vp.name}px — ${pg.name}`);
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      await page.goto(`http://localhost:3000${pg.path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(1500);
      await page.screenshot({
        path: path.join(OUT, `${pg.name}-${vp.name}.png`),
        fullPage: true,
      });
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\n✅ Screenshots saved to ${OUT}`);
}

run().catch(console.error);
