/**
 * Screenshot Dashboard at Multiple Viewports
 * Captures the owner dashboard at 1440px, 1280px, 768px, and 390px
 */

import { chromium } from "playwright";
import * as path from "path";
import * as fs from "fs";

const VIEWPORTS = [
  { width: 1440, height: 900, name: "desktop-1440" },
  { width: 1280, height: 800, name: "desktop-1280" },
  { width: 768, height: 1024, name: "tablet-768" },
  { width: 390, height: 844, name: "mobile-390" },
];

const OUTPUT_DIR = path.join(process.cwd(), "screenshots");

async function captureScreenshots() {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch();
  
  for (const viewport of VIEWPORTS) {
    console.log(`Capturing ${viewport.name} (${viewport.width}x${viewport.height})...`);
    
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });
    
    const page = await context.newPage();
    
    // Navigate to dashboard
    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
    
    // Wait for charts to render
    await page.waitForTimeout(2000);
    
    // Take full page screenshot
    await page.screenshot({
      path: path.join(OUTPUT_DIR, `dashboard-${viewport.name}.png`),
      fullPage: true,
    });
    
    await context.close();
  }
  
  await browser.close();
  
  console.log(`\n✅ Screenshots saved to ${OUTPUT_DIR}`);
}

captureScreenshots().catch(console.error);
