/**
 * Supplement: Capture missing 1280px screenshots with minimal interaction
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase6-audit");

async function captureSupplemental() {
  const browser = await chromium.launch();
  
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();

    console.log("\n📸 Capturing supplemental 1280px screenshots...");

    // Navigate once
    await page.goto(`${baseUrl}/tasks`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);

    // 03-kanban-search: Type in search box directly
    console.log("  - 03-kanban-search...");
    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') as HTMLInputElement;
      if (input) {
        input.value = 'Bank';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(screenshotsDir, `03-kanban-search-1280.png`),
      fullPage: true,
    });
    console.log("  ✓ 03-kanban-search-1280.png");

    // 04-list-view: Switch to list
    console.log("  - 04-list-view...");
    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') as HTMLInputElement;
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const buttons = Array.from(document.querySelectorAll('button'));
      const listBtn = buttons.find(btn => btn.textContent?.includes('List'));
      if (listBtn) (listBtn as HTMLButtonElement).click();
    });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(screenshotsDir, `04-list-view-1280.png`),
      fullPage: true,
    });
    console.log("  ✓ 04-list-view-1280.png");

    // 05-empty-state: Search for nonsense
    console.log("  - 05-empty-state...");
    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') as HTMLInputElement;
      if (input) {
        input.value = 'NONEXISTENTXYZ123';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(screenshotsDir, `05-empty-state-1280.png`),
      fullPage: true,
    });
    console.log("  ✓ 05-empty-state-1280.png");

    await context.close();
    console.log("\n✅ Supplemental 1280px screenshots captured!");
  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureSupplemental();
