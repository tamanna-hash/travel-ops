import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE = "http://localhost:3001";
const OUT = path.join(__dirname, "..", "screenshots", "phase7");
const HERO = "APP-2026-0842";

async function captureModal(w: number, h: number, buttonText: string, filename: string) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();

  await page.goto(`${BASE}/officer/applications/${HERO}`, { waitUntil: "load" });
  await page.waitForTimeout(2000);
  await page.evaluate((text: string) => {
    const btns = Array.from(document.querySelectorAll("button"));
    const btn = btns.find((b) => !b.closest(".fixed") && b.textContent?.includes(text));
    if (btn) (btn as HTMLButtonElement).click();
  }, buttonText);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, filename), fullPage: true });
  console.log(`  ✓ ${filename}`);

  await ctx.close();
  await browser.close();
}

async function captureRestricted(w: number, h: number, filename: string) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();

  await page.goto(`${BASE}/officer/applications/APP-2026-0001`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, filename), fullPage: true });
  console.log(`  ✓ ${filename}`);

  await ctx.close();
  await browser.close();
}

async function run() {
  await captureModal(390, 844, "Reject", "08-reject-modal-390px.png");
  await captureModal(390, 844, "Request Correction", "09-correction-modal-390px.png");
  await captureRestricted(390, 844, "10-restricted-access-390px.png");
  console.log("✅ Done");
}

run().catch((e) => { console.error(e); process.exit(1); });
