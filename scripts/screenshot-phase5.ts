/**
 * Phase 5 Screenshot Script
 * Captures Document Center at all required breakpoints
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase5");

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
        path: path.join(screenshotsDir, `documents-empty-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ Saved documents-empty-${viewport.name}.png`);

      // Click to expand folder tree and select an application
      // Try to expand Meridian Global -> UK -> first client -> first application
      const meridianButton = page.locator('button:has-text("Meridian Global")').first();
      if (await meridianButton.isVisible()) {
        await meridianButton.click();
        await page.waitForTimeout(500);
      }

      const ukButton = page.locator('button:has-text("United Kingdom")').first();
      if (await ukButton.isVisible()) {
        await ukButton.click();
        await page.waitForTimeout(500);
      }

      // Click first client in tree
      const firstClient = page.locator('[class*="cursor-pointer"]:has-text("CL-")').first();
      if (await firstClient.isVisible()) {
        await firstClient.click();
        await page.waitForTimeout(500);
      }

      // Click first application in tree
      const firstApp = page.locator('[class*="cursor-pointer"]:has-text("APP-")').first();
      if (await firstApp.isVisible()) {
        await firstApp.click();
        await page.waitForTimeout(1000);
      }

      // Screenshot 2: Documents list visible
      await page.screenshot({
        path: path.join(screenshotsDir, `documents-list-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ Saved documents-list-${viewport.name}.png`);

      // Click first document
      const firstDocument = page.locator('[class*="cursor-pointer"]:has-text(".pdf"), [class*="cursor-pointer"]:has-text(".jpg")').first();
      if (await firstDocument.isVisible()) {
        await firstDocument.click();
        await page.waitForTimeout(1000);
      }

      // Screenshot 3: Document details visible
      await page.screenshot({
        path: path.join(screenshotsDir, `documents-details-${viewport.name}.png`),
        fullPage: true,
      });
      console.log(`  ✓ Saved documents-details-${viewport.name}.png`);

      // Try to open Manage Permissions modal
      const manageButton = page.locator('button:has-text("Manage")').first();
      if (await manageButton.isVisible()) {
        await manageButton.click();
        await page.waitForTimeout(1000);

        // Screenshot 4: Permissions modal
        await page.screenshot({
          path: path.join(screenshotsDir, `documents-permissions-${viewport.name}.png`),
          fullPage: true,
        });
        console.log(`  ✓ Saved documents-permissions-${viewport.name}.png`);

        // Close modal
        const closeButton = page.locator('button[title="Close"], button:has-text("Cancel")').first();
        if (await closeButton.isVisible()) {
          await closeButton.click();
          await page.waitForTimeout(500);
        }
      }

      await context.close();
    }

    console.log("\n✅ All Phase 5 screenshots captured successfully!");
  } catch (error) {
    console.error("❌ Error capturing screenshots:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureScreenshots();
