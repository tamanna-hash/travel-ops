/**
 * Verification script for mock data totals
 * Run with: npx tsx scripts/verify-data.ts
 */

import { seedData } from "../data/seed";
import {
  TARGET_CLIENTS,
  TARGET_ACTIVE_APPLICATIONS,
  TARGET_DISTRIBUTION,
  TARGET_PIPELINE,
  TARGET_APPROVED_LAST_30_DAYS,
  HERO_APP_ID,
  HERO_APP_STATUS,
} from "../lib/constants";

const data = seedData();

console.log("=== DATA VERIFICATION ===\n");

// Clients
console.log(`✓ Total clients: ${data.clients.length} (target: ${TARGET_CLIENTS})`);
if (data.clients.length !== TARGET_CLIENTS) {
  console.error(`  ❌ MISMATCH! Expected ${TARGET_CLIENTS}, got ${data.clients.length}`);
  process.exit(1);
}

// Applications (active + approved = total)
const activeApps = data.applications.filter((a) =>
  ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
);
const approvedApps = data.applications.filter((a) => a.status === "approved");

console.log(`✓ Active applications: ${activeApps.length} (target: ${TARGET_ACTIVE_APPLICATIONS})`);
if (activeApps.length !== TARGET_ACTIVE_APPLICATIONS) {
  console.error(`  ❌ MISMATCH! Expected ${TARGET_ACTIVE_APPLICATIONS}, got ${activeApps.length}`);
  process.exit(1);
}

console.log(`✓ Approved last 30 days: ${approvedApps.length} (target: ${TARGET_APPROVED_LAST_30_DAYS})`);
if (approvedApps.length !== TARGET_APPROVED_LAST_30_DAYS) {
  console.error(`  ❌ MISMATCH! Expected ${TARGET_APPROVED_LAST_30_DAYS}, got ${approvedApps.length}`);
  process.exit(1);
}

// Country distribution (using active apps only)
console.log("\n--- Country Distribution (Active Apps) ---");
Object.entries(TARGET_DISTRIBUTION).forEach(([country, target]) => {
  const count = activeApps.filter((a) => a.country === country).length;
  console.log(`✓ ${country}: ${count} (target: ${target})`);
  if (count !== target) {
    console.error(`  ❌ MISMATCH! Expected ${target}, got ${count}`);
    process.exit(1);
  }
});

// Pipeline stages
console.log("\n--- Pipeline Stages ---");
Object.entries(TARGET_PIPELINE).forEach(([status, target]) => {
  const count = activeApps.filter((a) => a.status === status).length;
  console.log(`✓ ${status}: ${count} (target: ${target})`);
  if (count !== target) {
    console.error(`  ❌ MISMATCH! Expected ${target}, got ${count}`);
    process.exit(1);
  }
});

// Hero application status
console.log("\n--- Hero Application ---");
const heroApp = data.applications.find((a) => a.id === HERO_APP_ID);
if (!heroApp) {
  console.error(`❌ Hero application ${HERO_APP_ID} not found!`);
  process.exit(1);
}
console.log(`✓ ${HERO_APP_ID} status: ${heroApp.status} (expected: ${HERO_APP_STATUS})`);
if (heroApp.status !== HERO_APP_STATUS) {
  console.error(`  ❌ MISMATCH! Expected ${HERO_APP_STATUS}, got ${heroApp.status}`);
  process.exit(1);
}

// Grants
console.log(`\n✓ Total grants: ${data.grants.length}`);
const alistairGrants = data.grants.filter((g) => g.officerId === "off-alistair-sterling");
console.log(`✓ Alistair Sterling grants: ${alistairGrants.length} (should be ~14-15)`);

console.log("\n=== ✅ ALL VERIFICATIONS PASSED ===");
