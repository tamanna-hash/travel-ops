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

  console.log("🎯 Capturing responsive layout screenshots...\n");

  for (const viewport of viewports) {
    console.log(`📱 ${viewport.name}px`);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    // Dashboard
    await page.goto(BASE_URL);
    await page.waitForTimeout(1500); // Wait for data to load
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `dashboard-${viewport.name}.png`),
      fullPage: true,
    });
    console.log(`  ✓ dashboard-${viewport.name}.png`);

    // Clients list
    await page.goto(`${BASE_URL}/clients`);
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `clients-list-${viewport.name}.png`),
      fullPage: true,
    });
    console.log(`  ✓ clients-list-${viewport.name}.png`);

    // Client profile
    await page.goto(`${BASE_URL}/clients/CL-1049`);
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `clients-profile-${viewport.name}.png`),
      fullPage: true,
    });
    console.log(`  ✓ clients-profile-${viewport.name}.png`);

    // Mobile navigation (390px only)
    if (viewport.width === 390) {
      await page.goto(BASE_URL);
      await page.waitForTimeout(1000);
      
      // Click hamburger menu
      await page.click('button[aria-label="Open menu"]');
      await page.waitForTimeout(500);
      
      await page.screenshot({
        path: path.join(SCREENSHOTS_DIR, `mobile-nav-open-${viewport.name}.png`),
        fullPage: false,
      });
      console.log(`  ✓ mobile-nav-open-${viewport.name}.png`);
    }

    console.log();
  }

  await browser.close();
  console.log("✅ All screenshots captured successfully!");
}

captureScreenshots().catch(console.error);
