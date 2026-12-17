/**
 * Phase 6 Simple Screenshot Script
 * Captures Tasks Module views at all required breakpoints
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
        path: path.join(screenshotsDir, `kanban-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ kanban-${viewport.name}.png`);

      // Screenshot 2: List view (desktop/tablet only)
      if (viewport.width >= 768) {
        await page.goto(`${baseUrl}/tasks`, { waitUntil: "networkidle" });
        await page.waitForTimeout(1500);
        
        // Click List button using force to avoid overlay issues
        await page.locator('button:has-text("List")').click({ force: true });
        await page.waitForTimeout(1500);
        
        await page.screenshot({
          path: path.join(screenshotsDir, `list-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ list-${viewport.name}.png`);

        // Screenshot 3: Filtered view (back to Kanban with filter)
        await page.locator('button:has-text("Kanban")').click({ force: true });
        await page.waitForTimeout(1000);
        
        await page.locator('select').first().selectOption('in-progress');
        await page.waitForTimeout(1500);
        
        await page.screenshot({
          path: path.join(screenshotsDir, `filtered-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ filtered-${viewport.name}.png`);
      } else {
        // Mobile: just capture with filter
        await page.locator('select').first().selectOption('in-progress');
        await page.waitForTimeout(1500);
        
        await page.screenshot({
          path: path.join(screenshotsDir, `filtered-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ filtered-${viewport.name}.png`);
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
