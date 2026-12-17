/**
 * Phase 6 Screenshot Script
 * Captures Tasks Module at all required breakpoints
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

      // Navigate to Tasks page
      await page.goto(`${baseUrl}/tasks`, { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);

      // Screenshot 1: Kanban view (default)
      await page.screenshot({
        path: path.join(screenshotsDir, `01-kanban-view-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 01-kanban-view-${viewport.name}.png`);

      // Click on a task to open drawer (desktop only)
      if (viewport.width >= 1024) {
        const firstTask = page.locator('div').filter({ hasText: /APP-2026-/ }).first();
        if (await firstTask.isVisible()) {
          await firstTask.click();
          await page.waitForTimeout(1500);

          // Screenshot 2: Kanban with drawer open
          await page.screenshot({
            path: path.join(screenshotsDir, `02-kanban-drawer-${viewport.name}.png`),
            fullPage: true,
          });
          console.log(`  ✓ 02-kanban-drawer-${viewport.name}.png`);

          // Close drawer
          const closeButton = page.locator('button').filter({ has: page.locator('svg') }).first();
          if (await closeButton.isVisible()) {
            await closeButton.click();
            await page.waitForTimeout(500);
          }
        }
      }

      // Switch to List view
      const listButton = page.locator('button').filter({ hasText: 'List' });
      if (await listButton.isVisible()) {
        await listButton.click();
        await page.waitForTimeout(1500);

        // Screenshot 3: List view
        await page.screenshot({
          path: path.join(screenshotsDir, `03-list-view-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 03-list-view-${viewport.name}.png`);

        // Click on a task in list view (desktop only)
        if (viewport.width >= 1024) {
          const firstRow = page.locator('tr').filter({ hasText: /APP-2026-/ }).first();
          if (await firstRow.isVisible()) {
            await firstRow.click();
            await page.waitForTimeout(1500);

            // Screenshot 4: List with drawer open
            await page.screenshot({
              path: path.join(screenshotsDir, `04-list-drawer-${viewport.name}.png`),
              fullPage: true,
            });
            console.log(`  ✓ 04-list-drawer-${viewport.name}.png`);
          }
        }
      }

      // Test filters - go back to Kanban
      const kanbanButton = page.locator('button').filter({ hasText: 'Kanban' });
      if (await kanbanButton.isVisible()) {
        await kanbanButton.click();
        await page.waitForTimeout(1000);
      }

      // Apply a filter (In Progress status)
      const statusFilter = page.locator('select').nth(0);
      if (await statusFilter.isVisible()) {
        await statusFilter.selectOption('in-progress');
        await page.waitForTimeout(1500);

        // Screenshot 5: Filtered view
        await page.screenshot({
          path: path.join(screenshotsDir, `05-filtered-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ 05-filtered-${viewport.name}.png`);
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
