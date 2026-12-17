/**
 * Screenshot modals specifically
 */

import { chromium } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = "http://localhost:3001";
const screenshotsDir = path.join(__dirname, "..", "screenshots", "phase5-audit");

async function captureModals() {
  const browser = await chromium.launch();
  
  try {
    console.log("\n📸 Capturing modals at 1440px...");
    
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    // Navigate and select a document
    await page.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);

    // Expand tree and select document
    await page.locator('button').filter({ hasText: 'Meridian Global' }).first().click();
    await page.waitForTimeout(300);
    
    await page.locator('button, div').filter({ hasText: /UK|Canada|Germany/ }).first().click();
    await page.waitForTimeout(300);
    
    await page.locator('button, div').filter({ hasText: /CL-\d{4}/ }).first().click();
    await page.waitForTimeout(300);
    
    await page.locator('button, div').filter({ hasText: /APP-2026-\d{4}/ }).first().click();
    await page.waitForTimeout(1500);
    
    await page.locator('div, button').filter({ hasText: /.pdf|.jpg/ }).first().click();
    await page.waitForTimeout(1500);

    // Capture Manage Permissions modal
    console.log("Opening Manage Permissions modal...");
    const manageBtn = page.locator('button').filter({ hasText: 'Manage' });
    await manageBtn.waitFor({ timeout: 5000 });
    await manageBtn.click();
    await page.waitForTimeout(1500);

    await page.screenshot({
      path: path.join(screenshotsDir, `07-permissions-modal-1440.png`),
      fullPage: true,
    });
    console.log("  ✓ 07-permissions-modal-1440.png");

    // Close modal
    await page.locator('button').filter({ hasText: 'Cancel' }).click();
    await page.waitForTimeout(500);

    // Capture Delete confirmation
    console.log("Opening Delete confirmation...");
    const deleteBtn = page.locator('button').filter({ has: page.locator('svg') }).nth(2); // Trash icon button
    await deleteBtn.waitFor({ timeout: 5000 });
    await deleteBtn.click();
    await page.waitForTimeout(1500);

    await page.screenshot({
      path: path.join(screenshotsDir, `08-delete-confirmation-1440.png`),
      fullPage: true,
    });
    console.log("  ✓ 08-delete-confirmation-1440.png");

    await context.close();

    console.log("\n✅ Modal screenshots captured!");
  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

captureModals();
