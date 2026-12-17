import { chromium } from "playwright";
import path from "path";

const BASE_URL = "http://localhost:3000";
const SCREENSHOTS_DIR = path.join(process.cwd(), "screenshots");

const viewports = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
];

async function captureScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log("🎯 Capturing Applications module screenshots...\n");

  for (const viewport of viewports) {
    console.log(`📱 ${viewport.name}px`);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    // Applications list
    await page.goto(`${BASE_URL}/applications`);
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `applications-list-${viewport.name}.png`),
      fullPage: true,
    });
    console.log(`  ✓ applications-list-${viewport.name}.png`);

    // Application detail (hero app)
    await page.goto(`${BASE_URL}/applications/APP-2026-0842`);
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `applications-detail-${viewport.name}.png`),
      fullPage: true,
    });
    console.log(`  ✓ applications-detail-${viewport.name}.png`);

    console.log();
  }

  await browser.close();
  console.log("✅ All screenshots captured successfully!");
}

captureScreenshots().catch(console.error);
