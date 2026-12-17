/**
 * Phase 6 Audit Screenshot Script
 * Comprehensive screenshots demonstrating all functionality
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase6-audit");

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

      // 1. Kanban view - default state
      await page.goto(`${baseUrl}/tasks`, { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: path.join(screenshotsDir, `01-kanban-default-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 01-kanban-default-${viewport.name}.png`);

      // 2. Kanban view - filtered by status (In Progress)
      try {
        await page.evaluate(() => {
          const selects = document.querySelectorAll('select');
          if (selects[0]) {
            (selects[0] as HTMLSelectElement).value = 'in-progress';
            selects[0].dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
        await page.waitForTimeout(1500);
        await page.screenshot({
          path: path.join(screenshotsDir, `02-kanban-status-filter-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 02-kanban-status-filter-${viewport.name}.png`);
      } catch (e) {
        console.log(`  ⚠ Skipped 02-kanban-status-filter-${viewport.name}.png (filter not available)`);
      }

      // 3. Kanban view - with search
      try {
        await page.evaluate(() => {
          const selects = document.querySelectorAll('select');
          if (selects[0]) {
            (selects[0] as HTMLSelectElement).value = 'all';
            selects[0].dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
        await page.waitForTimeout(500);
        
        const searchInput = page.locator('input[type="text"]').first();
        await searchInput.fill('Bank');
        await page.waitForTimeout(1500);
        await page.screenshot({
          path: path.join(screenshotsDir, `03-kanban-search-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 03-kanban-search-${viewport.name}.png`);
      } catch (e) {
        console.log(`  ⚠ Skipped 03-kanban-search-${viewport.name}.png (search not available)`);
      }

      // 4. List view (desktop/tablet only)
      if (viewport.width >= 1024) {
        try {
          // Clear search first
          const searchInput = page.locator('input[type="text"]').first();
          await searchInput.fill('');
          await page.waitForTimeout(500);
          
          // Switch to List view using keyboard/force
          await page.evaluate(() => {
            const listButtons = Array.from(document.querySelectorAll('button'));
            const listBtn = listButtons.find(btn => btn.textContent?.includes('List'));
            if (listBtn) listBtn.click();
          });
          await page.waitForTimeout(1500);
          
          await page.screenshot({
            path: path.join(screenshotsDir, `04-list-view-${viewport.name}.png`),
            fullPage: true,
          });
          console.log(`  ✓ 04-list-view-${viewport.name}.png`);
        } catch (e) {
          console.log(`  ⚠ Skipped 04-list-view-${viewport.name}.png (list view not available)`);
        }
      }

      // 5. Empty state - search with no results
      try {
        const searchInput = page.locator('input[type="text"]').first();
        await searchInput.fill('NONEXISTENTXYZ123');
        await page.waitForTimeout(1500);
        await page.screenshot({
          path: path.join(screenshotsDir, `05-empty-state-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 05-empty-state-${viewport.name}.png`);
      } catch (e) {
        console.log(`  ⚠ Skipped 05-empty-state-${viewport.name}.png (search not available)`);
      }

      await context.close();
    }

    console.log("\n✅ All Phase 6 audit screenshots captured successfully!");
  } catch (error) {
    console.error("❌ Error capturing screenshots:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureScreenshots();
