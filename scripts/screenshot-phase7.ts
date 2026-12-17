/**
 * Phase 7 Screenshot Script
 * Captures officer portal at 1440, 1280, 768, and 390px.
 * Covers: dashboard, case queue (default + filtered), application review,
 * restricted access, and approve/reject modals.
 */

import { chromium } from "@playwright/test";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE = "http://localhost:3001";
const OUT = path.join(__dirname, "..", "screenshots", "phase7");
fs.mkdirSync(OUT, { recursive: true });

// Hero application that Alistair Sterling has an active grant for
const HERO_APP_ID = "APP-2026-0842"; // from seed — Alistair's first listed app

const viewports = [
  { w: 1440, h: 900 },
  { w: 1280, h: 800 },
  { w: 768, h: 1024 },
  { w: 390, h: 844 },
];

async function shot(page: import("@playwright/test").Page, name: string) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
  console.log(`  ✓ ${name}`);
}

async function run() {
  const browser = await chromium.launch();

  for (const vp of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
    });
    const page = await ctx.newPage();
    const tag = `${vp.w}px`;
    console.log(`\n📸 ${vp.w}×${vp.h}`);

    // ── 1. Officer Dashboard (Alistair default) ───────────────────────────
    await page.goto(`${BASE}/officer`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await shot(page, `01-officer-dashboard-${tag}.png`);

    // ── 2. Officer Dashboard – Weber (via select) ─────────────────────────
    await page.evaluate(() => {
      const sel = document.querySelector("select") as HTMLSelectElement | null;
      if (sel) {
        sel.value = "off-lukas-weber";
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await page.waitForTimeout(1500);
    await shot(page, `02-officer-dashboard-weber-${tag}.png`);

    // Reset back to Alistair
    await page.evaluate(() => {
      const sel = document.querySelector("select") as HTMLSelectElement | null;
      if (sel) {
        sel.value = "off-alistair-sterling";
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await page.waitForTimeout(500);

    // ── 3. Authorized Case Queue (default) ───────────────────────────────
    await page.goto(`${BASE}/officer/cases`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await shot(page, `03-case-queue-default-${tag}.png`);

    // ── 4. Case Queue – status filter: officer-review ─────────────────────
    await page.evaluate(() => {
      const selects = document.querySelectorAll("select");
      // first select after the search box is status
      if (selects[0]) {
        (selects[0] as HTMLSelectElement).value = "officer-review";
        selects[0].dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await page.waitForTimeout(1000);
    await shot(page, `04-case-queue-status-filter-${tag}.png`);

    // ── 5. Case Queue – empty search ─────────────────────────────────────
    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') as HTMLInputElement | null;
      if (input) {
        input.value = "NONEXISTENTXYZ";
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      // reset status select
      const selects = document.querySelectorAll("select");
      if (selects[0]) {
        (selects[0] as HTMLSelectElement).value = "all";
        selects[0].dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await page.waitForTimeout(1000);
    await shot(page, `05-case-queue-empty-${tag}.png`);

    // ── 6. Application Review – APP-2026-0842 (authorized) ───────────────
    await page.goto(`${BASE}/officer/applications/${HERO_APP_ID}`, {
      waitUntil: "networkidle",
    });
    await page.waitForTimeout(1500);
    await shot(page, `06-application-review-${tag}.png`);

    // ── 7. Approve Modal ──────────────────────────────────────────────────
    if (vp.w >= 768) {
      // ── 7. Approve Modal ──────────────────────────────────────────────────
      try {
        // Re-navigate fresh each time
        await page.goto(`${BASE}/officer/applications/${HERO_APP_ID}`, {
          waitUntil: "domcontentloaded",
        });
        await page.waitForTimeout(1500);
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("button"));
          const approveBtn = btns.find((b) => b.textContent?.trim() === "Approve");
          if (approveBtn) (approveBtn as HTMLButtonElement).click();
        });
        await page.waitForTimeout(800);
        await shot(page, `07-approve-modal-${tag}.png`);
        // Close modal via X button (first button inside the modal)
        await page.evaluate(() => {
          const overlay = document.querySelector(".fixed.inset-0");
          if (overlay) {
            const xBtn = overlay.querySelector("button");
            if (xBtn) (xBtn as HTMLButtonElement).click();
          }
        });
        await page.waitForTimeout(400);
      } catch (e) {
        console.log(`  ⚠ approve-modal skipped at ${tag}`);
      }

      // ── 8. Reject Modal ─────────────────────────────────────────────────
      try {
        await page.goto(`${BASE}/officer/applications/${HERO_APP_ID}`, {
          waitUntil: "domcontentloaded",
        });
        await page.waitForTimeout(1500);
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("button"));
          const rejectBtn = btns.find((b) => b.textContent?.trim() === "Reject");
          if (rejectBtn) (rejectBtn as HTMLButtonElement).click();
        });
        await page.waitForTimeout(800);
        await shot(page, `08-reject-modal-${tag}.png`);
        // Close modal via X button
        await page.evaluate(() => {
          const overlay = document.querySelector(".fixed.inset-0");
          if (overlay) {
            const xBtn = overlay.querySelector("button");
            if (xBtn) (xBtn as HTMLButtonElement).click();
          }
        });
        await page.waitForTimeout(400);
      } catch (e) {
        console.log(`  ⚠ reject-modal skipped at ${tag}`);
      }

      // ── 9. Request Correction Modal ─────────────────────────────────────
      try {
        await page.goto(`${BASE}/officer/applications/${HERO_APP_ID}`, {
          waitUntil: "domcontentloaded",
        });
        await page.waitForTimeout(1500);
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("button"));
          const corrBtn = btns.find((b) => b.textContent?.includes("Request Correction"));
          if (corrBtn) (corrBtn as HTMLButtonElement).click();
        });
        await page.waitForTimeout(800);
        await shot(page, `09-correction-modal-${tag}.png`);
        // Close with X button
        await page.evaluate(() => {
          const overlay = document.querySelector(".fixed.inset-0");
          if (overlay) {
            const xBtn = overlay.querySelector("button");
            if (xBtn) (xBtn as HTMLButtonElement).click();
          }
        });
        await page.waitForTimeout(400);
      } catch (e) {
        console.log(`  ⚠ correction-modal skipped at ${tag}`);
      }
    }

    // ── 10. Restricted Access – unauthorized app ──────────────────────────
    // APP-2026-0001 is never granted to Alistair
    try {
      await page.goto(`${BASE}/officer/applications/APP-2026-0001`, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(1500);
      await shot(page, `10-restricted-access-${tag}.png`);
    } catch (e) {
      console.log(`  ⚠ restricted-access skipped at ${tag}`);
    }

    await ctx.close();
  }

  await browser.close();
  console.log(`\n✅ Phase 7 screenshots complete — saved to screenshots/phase7/`);
}

run().catch((e) => {
  console.error("❌ Screenshot error:", e);
  process.exit(1);
});
