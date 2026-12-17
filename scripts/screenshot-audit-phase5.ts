/**
 * Phase 5 Audit Screenshots
 * Captures all states for audit verification
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase5-audit");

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

      // Navigate to Documents page
      await page.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);

      // Screenshot 1: Initial empty state
      await page.screenshot({
        path: path.join(screenshotsDir, `01-empty-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 01-empty-${viewport.name}.png`);

      // Expand Meridian Global
      const meridianButton = page.locator('button').filter({ hasText: 'Meridian Global' }).first();
      if (await meridianButton.isVisible()) {
        await meridianButton.click();
        await page.waitForTimeout(500);
      }

      // Screenshot 2: Agency expanded
      await page.screenshot({
        path: path.join(screenshotsDir, `02-agency-expanded-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 02-agency-expanded-${viewport.name}.png`);

      // Click first country
      const firstCountry = page.locator('button').filter({ hasText: /UK|Canada|Germany|France/ }).first();
      if (await firstCountry.isVisible()) {
        await firstCountry.click();
        await page.waitForTimeout(500);
      }

      // Screenshot 3: Country expanded
      await page.screenshot({
        path: path.join(screenshotsDir, `03-country-expanded-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 03-country-expanded-${viewport.name}.png`);

      // Click first client
      const firstClient = page.locator('button, div').filter({ hasText: /CL-\d{4}/ }).first();
      if (await firstClient.isVisible()) {
        await firstClient.click();
        await page.waitForTimeout(500);
      }

      // Screenshot 4: Client expanded
      await page.screenshot({
        path: path.join(screenshotsDir, `04-client-expanded-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 04-client-expanded-${viewport.name}.png`);

      // Click first application
      const firstApp = page.locator('button, div').filter({ hasText: /APP-2026-\d{4}/ }).first();
      if (await firstApp.isVisible()) {
        await firstApp.click();
        await page.waitForTimeout(1500);
      }

      // Screenshot 5: Documents list visible
      await page.screenshot({
        path: path.join(screenshotsDir, `05-documents-list-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 05-documents-list-${viewport.name}.png`);

      // Click first document
      const documents = page.locator('[class*="cursor-pointer"]').filter({ hasText: /.pdf|.jpg/ });
      if ((await documents.count()) > 0) {
        await documents.first().click();
        await page.waitForTimeout(1500);
      }

      // Screenshot 6: Document details visible
      await page.screenshot({
        path: path.join(screenshotsDir, `06-document-details-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ 06-document-details-${viewport.name}.png`);

      // Try to open Manage Permissions modal (desktop only)
      if (viewport.width >= 1280) {
        const manageButton = page.locator('button:has-text("Manage")');
        if (await manageButton.isVisible()) {
          await manageButton.click();
          await page.waitForTimeout(1000);

          // Screenshot 7: Permissions modal
          await page.screenshot({
            path: path.join(screenshotsDir, `07-permissions-modal-${viewport.name}.png`),
            fullPage: true,
          });
          console.log(`  ✓ 07-permissions-modal-${viewport.name}.png`);

          // Close modal
          const cancelButton = page.locator('button:has-text("Cancel")');
          if (await cancelButton.isVisible()) {
            await cancelButton.click();
            await page.waitForTimeout(500);
          }
        }

        // Open delete confirmation
        const deleteButton = page.locator('button[title="Delete"]');
        if (await deleteButton.isVisible()) {
          await deleteButton.click();
          await page.waitForTimeout(1000);

          // Screenshot 8: Delete confirmation
          await page.screenshot({
            path: path.join(screenshotsDir, `08-delete-confirmation-${viewport.name}.png`),
            fullPage: true,
          });
          console.log(`  ✓ 08-delete-confirmation-${viewport.name}.png`);
        }
      }

      await context.close();
    }

    console.log("\n✅ All Phase 5 audit screenshots captured successfully!");
  } catch (error) {
    console.error("❌ Error capturing screenshots:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureScreenshots();
