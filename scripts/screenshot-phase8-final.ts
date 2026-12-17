/**
 * Phase 8 Final Screenshots
 * Covers every module at 1440, 1280, 768, 390px.
 * Pages: dashboard, clients, applications, documents, tasks, officer portal
 */

import { chromium, type Page } from "@playwright/test";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE = "http://localhost:3002";
const OUT = path.join(__dirname, "..", "screenshots", "phase8-final");
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { w: 1440, h: 900 },
  { w: 1280, h: 800 },
  { w: 768,  h: 1024 },
  { w: 390,  h: 844 },
];

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
  console.log(`  ✓ ${name}`);
}

async function goto(page: Page, url: string) {
  // Two attempts with increasing wait
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await page.goto(`${BASE}${url}`, { waitUntil: "domcontentloaded", timeout: 20000 });
      await page.waitForTimeout(1800);
      return;
    } catch {
      if (attempt === 2) throw new Error(`Navigation failed after 2 attempts: ${url}`);
      await page.waitForTimeout(2000);
    }
  }
}

async function safeShot(page: Page, url: string, name: string) {
  try {
    await goto(page, url);
    await shot(page, name);
  } catch (e) {
    console.log(`  ⚠ skipped ${name} — ${(e as Error).message.split("\n")[0]}`);
  }
}

async function run() {
  const browser = await chromium.launch();

  for (const vp of VIEWPORTS) {
    const tag = `${vp.w}px`;
    console.log(`\n📸 ${vp.w}×${vp.h}`);
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();

    await safeShot(page, "/",                              `01-dashboard-${tag}.png`);
    await safeShot(page, "/clients",                       `02-clients-${tag}.png`);
    await safeShot(page, "/clients/CL-1049",               `03-client-profile-${tag}.png`);
    await safeShot(page, "/applications",                  `04-applications-${tag}.png`);
    await safeShot(page, "/applications/APP-2026-0842",    `05-application-detail-${tag}.png`);
    await safeShot(page, "/documents",                     `06-documents-${tag}.png`);
    await safeShot(page, "/tasks",                         `07-tasks-kanban-${tag}.png`);

    // Tasks – List view (desktop/tablet only)
    if (vp.w >= 1024) {
      try {
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("button"));
          const listBtn = btns.find((b) => b.textContent?.includes("List"));
          if (listBtn) (listBtn as HTMLButtonElement).click();
        });
        await page.waitForTimeout(800);
        await shot(page, `08-tasks-list-${tag}.png`);
      } catch {
        console.log(`  ⚠ skipped 08-tasks-list-${tag}.png`);
      }
    }

    await safeShot(page, "/not-implemented",               `09-not-implemented-${tag}.png`);
    await safeShot(page, "/officer",                       `10-officer-dashboard-${tag}.png`);

    // Officer Dashboard – Weber switcher
    try {
      await page.evaluate(() => {
        const sel = document.querySelector("select") as HTMLSelectElement | null;
        if (sel) {
          sel.value = "off-lukas-weber";
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      await page.waitForTimeout(1000);
      await shot(page, `11-officer-dashboard-weber-${tag}.png`);
      await page.evaluate(() => {
        const sel = document.querySelector("select") as HTMLSelectElement | null;
        if (sel) {
          sel.value = "off-alistair-sterling";
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      await page.waitForTimeout(400);
    } catch {
      console.log(`  ⚠ skipped 11-officer-dashboard-weber-${tag}.png`);
    }

    await safeShot(page, "/officer/cases",                              `12-officer-cases-${tag}.png`);
    await safeShot(page, "/officer/applications/APP-2026-0842",         `13-officer-review-${tag}.png`);
    await safeShot(page, "/officer/applications/APP-2026-0001",         `14-restricted-access-${tag}.png`);

    await ctx.close();
  }

  await browser.close();
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".png"));
  console.log(`\n✅ Done — ${files.length} screenshots saved to screenshots/phase8-final/`);
}

run().catch((e) => {
  console.error("❌ Unexpected error:", e);
  process.exit(1);
});
