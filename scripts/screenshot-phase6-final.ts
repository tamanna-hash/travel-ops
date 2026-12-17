/**
 * Phase 6 Final Screenshot Script
 * Captures Tasks Module Kanban and filtered views at all breakpoints
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase6");

const viewports = [
  { width: 1440, height: 900, name: "1440" },
  { width: 1280, height: 800, name: "1280" },
  { width: 768, height: 1024, name: "768" },
  { width: 390, height: 844, name: "390" },
];

async function captureScreenshots() {
  const browser = await chromium.launch();
  
  try {
    for (const viewport of viewports) {
      console.log(`\n📸 Capturing at ${viewport.width}x${viewport.height}...`);
      
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
      });
      const page = await context.newPage();

      // Screenshot 1: Kanban view (default)
      await page.goto(`${baseUrl}/tasks`, { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: path.join(screenshotsDir, `01-kanban-default-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 01-kanban-default-${viewport.name}.png`);

      // Screenshot 2: Filtered view (In Progress only) - only for desktop/tablet
      if (viewport.width >= 768) {
        await page.locator('select').first().selectOption('in-progress');
        await page.waitForTimeout(1500);
        await page.screenshot({
          path: path.join(screenshotsDir, `02-kanban-filtered-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 02-kanban-filtered-${viewport.name}.png`);
      }

      await context.close();
    }

    console.log("\n✅ All Phase 6 screenshots captured successfully!");
  } catch (error) {
    console.error("❌ Error capturing screenshots:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureScreenshots();
