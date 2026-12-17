/**
 * Capture just the approve modal at 1440px and 390px
 * Uses a fresh page load each time, clicks Approve without navigating
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE = "http://localhost:3001";
const OUT = path.join(__dirname, "..", "screenshots", "phase7");
const HERO = "APP-2026-0842";

async function run() {
  const browser = await chromium.launch();

  for (const [w, h] of [[1440, 900], [1280, 800], [768, 1024], [390, 844]] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const tag = `${w}px`;

    await page.goto(`${BASE}/officer/applications/${HERO}`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(2000);

    // Click the Approve button text
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button"));
      // Find the green Approve button in the action section (not inside a modal)
      const approveBtn = btns.find(
        (b) => b.textContent?.trim() === "Approve" && !b.closest(".fixed")
      );
      if (approveBtn) (approveBtn as HTMLButtonElement).click();
    });

    await page.waitForTimeout(1000);

    await page.screenshot({
      path: path.join(OUT, `07-approve-modal-${tag}.png`),
      fullPage: true,
    });
    console.log(`  ✓ 07-approve-modal-${tag}.png`);

    await ctx.close();
  }

  await browser.close();
  console.log("✅ Done");
}

run().catch((e) => {
  console.error("Error:", e);
  process.exit(1);
});
