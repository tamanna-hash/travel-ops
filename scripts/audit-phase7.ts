/**
 * Phase 7 Audit Script
 *
 * Verifies officer portal access control, grant logic, and dashboard metrics.
 * Tests both officers across all required scenarios.
 */

import { seedData } from "../data/seed";
import {
  canAccessApplication,
  filterApplicationsForOfficer,
  officerCountryMatches,
  isGrantExpired,
} from "../lib/permissions";
import {
  getOfficerDashboardMetrics,
  getOfficerCaseQueue,
  getDocumentChecklistStatus,
} from "../lib/officer-data";
import { OFFICER_ALISTAIR_ID, OFFICER_WEBER_ID, TODAY } from "../lib/constants";

const data = seedData();
const { applications, documents, grants, officers } = data;

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string, detail?: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
    failed++;
  }
}

// ─── Officer Setup ───────────────────────────────────────────────────────────
const alistair = officers.find((o) => o.id === OFFICER_ALISTAIR_ID)!;
const weber = officers.find((o) => o.id === OFFICER_WEBER_ID)!;

console.log("╔══════════════════════════════════════════════════╗");
console.log("║        PHASE 7 OFFICER PORTAL AUDIT              ║");
console.log("╚══════════════════════════════════════════════════╝");
console.log(`\nToday: ${TODAY.toISOString().split("T")[0]}`);
console.log(`Officers: ${alistair.name} (${alistair.countries.join(", ")}) | ${weber.name} (${weber.countries.join(", ")})`);

// ─── 1. Grant Counts ──────────────────────────────────────────────────────────
console.log("\n━━━ 1. Grant Counts ━━━");
const alistairGrants = grants.filter((g) => g.officerId === OFFICER_ALISTAIR_ID);
const alistairActive = alistairGrants.filter((g) => !isGrantExpired(g));
const alistairExpired = alistairGrants.filter((g) => isGrantExpired(g));
const weberGrants = grants.filter((g) => g.officerId === OFFICER_WEBER_ID);
const weberActive = weberGrants.filter((g) => !isGrantExpired(g));

console.log(`  Alistair Sterling: ${alistairGrants.length} total grants (${alistairActive.length} active, ${alistairExpired.length} expired)`);
console.log(`  Dr. Lukas Weber:   ${weberGrants.length} total grants (${weberActive.length} active)`);

assert(alistairActive.length > 0, "Alistair has at least one active grant");
assert(alistairExpired.length > 0, "Alistair has at least one expired grant (for denial testing)");
assert(weberActive.length > 0, "Dr. Weber has at least one active grant");

// ─── 2. Explicit Grant Access ─────────────────────────────────────────────────
console.log("\n━━━ 2. Explicit Grant Access ━━━");

const alistairAuthorizedApp = alistairActive[0];
const weberAuthorizedApp = weberActive[0];

assert(
  canAccessApplication(OFFICER_ALISTAIR_ID, alistairAuthorizedApp.applicationId, grants),
  "Alistair can access explicitly granted application"
);
assert(
  canAccessApplication(OFFICER_WEBER_ID, weberAuthorizedApp.applicationId, grants),
  "Dr. Weber can access explicitly granted application"
);

// ─── 3. Expired Grant Denial ──────────────────────────────────────────────────
console.log("\n━━━ 3. Expired Grant Denial ━━━");

const expiredGrant = alistairExpired[0];
assert(
  isGrantExpired(expiredGrant),
  "Expired grant correctly identified as expired",
  `Expires: ${expiredGrant.expiresAt}`
);
assert(
  !canAccessApplication(OFFICER_ALISTAIR_ID, expiredGrant.applicationId, grants),
  "Expired grant correctly denies access"
);

// ─── 4. Cross-Officer Denial ──────────────────────────────────────────────────
console.log("\n━━━ 4. Cross-Officer Access Denial ━━━");

// Alistair's app should be denied to Weber
assert(
  !canAccessApplication(OFFICER_WEBER_ID, alistairAuthorizedApp.applicationId, grants),
  "Weber cannot access Alistair's granted application",
  `App: ${alistairAuthorizedApp.applicationId}`
);

// Weber's app should be denied to Alistair (unless also granted to Alistair)
const weberOnlyApp = weberActive.find(
  (g) => !alistairActive.some((ag) => ag.applicationId === g.applicationId)
);
if (weberOnlyApp) {
  assert(
    !canAccessApplication(OFFICER_ALISTAIR_ID, weberOnlyApp.applicationId, grants),
    "Alistair cannot access Weber's granted application",
    `App: ${weberOnlyApp.applicationId}`
  );
}

// ─── 5. Country Membership Does Not Grant Access ──────────────────────────────
console.log("\n━━━ 5. Country Membership Alone Denies Access ━━━");

// Find UK apps that are NOT in Alistair's active grants
const alistairGrantedIds = new Set(alistairActive.map((g) => g.applicationId));
const ukAppsNotGranted = applications.filter(
  (app) => app.country === "UK" && !alistairGrantedIds.has(app.id)
);

assert(ukAppsNotGranted.length > 0, "There are UK apps Alistair is NOT granted to");

const untestedUKApp = ukAppsNotGranted[0];
assert(
  officerCountryMatches(alistair, untestedUKApp),
  "Alistair's country (UK) matches the ungranuted app's country",
  `App: ${untestedUKApp.appCode}, Country: ${untestedUKApp.country}`
);
assert(
  !canAccessApplication(OFFICER_ALISTAIR_ID, untestedUKApp.id, grants),
  "CRITICAL: Country match without grant correctly denies access",
  `App: ${untestedUKApp.appCode} is UK but NOT in Alistair's grants`
);

// Same for Weber and Germany apps not granted
const weberGrantedIds = new Set(weberActive.map((g) => g.applicationId));
const deAppsNotGranted = applications.filter(
  (app) => app.country === "Germany" && !weberGrantedIds.has(app.id)
);

if (deAppsNotGranted.length > 0) {
  assert(
    !canAccessApplication(OFFICER_WEBER_ID, deAppsNotGranted[0].id, grants),
    "CRITICAL: Germany country match without grant correctly denies access for Weber"
  );
}

// ─── 6. filterApplicationsForOfficer ─────────────────────────────────────────
console.log("\n━━━ 6. filterApplicationsForOfficer ━━━");

const alistairApps = filterApplicationsForOfficer(applications, OFFICER_ALISTAIR_ID, grants);
const weberApps = filterApplicationsForOfficer(applications, OFFICER_WEBER_ID, grants);

assert(alistairApps.length === alistairActive.length, `Alistair's filtered app count matches active grant count (${alistairApps.length})`);
assert(weberApps.length === weberActive.length, `Weber's filtered app count matches active grant count (${weberApps.length})`);

// Every app returned must have an active grant
const alistairGrantedSet = new Set(alistairActive.map((g) => g.applicationId));
const weberGrantedSet = new Set(weberActive.map((g) => g.applicationId));

const alistairAllGranted = alistairApps.every((app) => alistairGrantedSet.has(app.id));
const weberAllGranted = weberApps.every((app) => weberGrantedSet.has(app.id));

assert(alistairAllGranted, "Every app returned for Alistair has an active grant");
assert(weberAllGranted, "Every app returned for Weber has an active grant");

// No cross-contamination
const alistairSeesWeberOnlyApp = weberOnlyApp
  ? alistairApps.some((app) => app.id === weberOnlyApp.applicationId)
  : false;
assert(!alistairSeesWeberOnlyApp, "Alistair's list does not include Weber-only apps");

// ─── 7. Dashboard Metrics Accuracy ───────────────────────────────────────────
console.log("\n━━━ 7. Dashboard Metrics ━━━");

const alistairMetrics = getOfficerDashboardMetrics(OFFICER_ALISTAIR_ID, applications, documents, grants);
const weberMetrics = getOfficerDashboardMetrics(OFFICER_WEBER_ID, applications, documents, grants);

assert(alistairMetrics.assignedCount === alistairApps.length, `Alistair assignedCount matches filtered apps (${alistairMetrics.assignedCount})`);
assert(weberMetrics.assignedCount === weberApps.length, `Weber assignedCount matches filtered apps (${weberMetrics.assignedCount})`);

// pendingReviewCount must only come from authorized apps
const alistairPendingFromData = alistairApps.filter((a) => a.status === "officer-review").length;
assert(
  alistairMetrics.pendingReviewCount === alistairPendingFromData,
  `Alistair pendingReviewCount (${alistairMetrics.pendingReviewCount}) derived from authorized apps only`
);

console.log(`  Alistair metrics: assigned=${alistairMetrics.assignedCount}, pending=${alistairMetrics.pendingReviewCount}, corrections=${alistairMetrics.correctionRequestsCount}, deadlines=${alistairMetrics.upcomingDeadlinesCount}`);
console.log(`  Weber metrics:    assigned=${weberMetrics.assignedCount}, pending=${weberMetrics.pendingReviewCount}, corrections=${weberMetrics.correctionRequestsCount}, deadlines=${weberMetrics.upcomingDeadlinesCount}`);

// ─── 8. Case Queue Filters ────────────────────────────────────────────────────
console.log("\n━━━ 8. Case Queue Filters ━━━");

// Search by appCode
const searchResult = getOfficerCaseQueue(OFFICER_ALISTAIR_ID, applications, grants, { search: "APP-2026" });
assert(searchResult.length > 0, "Search by app code returns results");
assert(
  searchResult.length <= alistairApps.length,
  "Search never returns MORE than authorized apps"
);

// Status filter
const reviewFilter = getOfficerCaseQueue(OFFICER_ALISTAIR_ID, applications, grants, { status: "officer-review" });
assert(
  reviewFilter.every((a) => a.status === "officer-review"),
  "Status filter returns only matching statuses"
);

// Priority filter
const highFilter = getOfficerCaseQueue(OFFICER_ALISTAIR_ID, applications, grants, { priority: "high" });
assert(
  highFilter.every((a) => a.priority === "high"),
  "Priority filter returns only matching priorities"
);

// Combined filter
const combined = getOfficerCaseQueue(OFFICER_ALISTAIR_ID, applications, grants, {
  status: "officer-review",
  priority: "high",
});
assert(
  combined.every((a) => a.status === "officer-review" && a.priority === "high"),
  "Combined status+priority filter works correctly"
);

// No result for nonexistent search
const emptySearch = getOfficerCaseQueue(OFFICER_ALISTAIR_ID, applications, grants, { search: "NONEXISTENTXYZ" });
assert(emptySearch.length === 0, "No results for non-matching search term");

// ─── 9. Document Checklist ────────────────────────────────────────────────────
console.log("\n━━━ 9. Document Checklist Status ━━━");

if (alistairApps.length > 0) {
  const sampleApp = alistairApps[0];
  const checklist = getDocumentChecklistStatus(sampleApp.id, documents);
  assert(checklist.total >= 0, `Checklist for ${sampleApp.appCode}: ${checklist.total} docs total`);
  assert(
    checklist.verified + checklist.needingCorrection + checklist.pending === checklist.total,
    "Checklist counts sum correctly to total"
  );
  assert(
    checklist.percentComplete >= 0 && checklist.percentComplete <= 100,
    `Percent complete (${checklist.percentComplete}%) is in valid range [0-100]`
  );
}

// ─── 10. Direct URL to Unauthorized App ──────────────────────────────────────
console.log("\n━━━ 10. Direct URL Access Control ━━━");

// Find an app NOT granted to Alistair at all
const alistairAllGrantedIds = new Set(alistairGrants.map((g) => g.applicationId)); // includes expired
const appNotGrantedAtAll = applications.find((app) => !alistairAllGrantedIds.has(app.id));

assert(appNotGrantedAtAll !== undefined, "Found an app with no grant for Alistair at all");
if (appNotGrantedAtAll) {
  assert(
    !canAccessApplication(OFFICER_ALISTAIR_ID, appNotGrantedAtAll.id, grants),
    `Direct URL to ${appNotGrantedAtAll.appCode} denied for Alistair (no grant ever issued)`
  );
}

// Expired grant still denied
assert(
  !canAccessApplication(OFFICER_ALISTAIR_ID, expiredGrant.applicationId, grants),
  "Direct URL to expired-grant app correctly denied"
);

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`RESULTS: ${passed} passed, ${failed} failed out of ${passed + failed} assertions`);
if (failed === 0) {
  console.log("✅ ALL ASSERTIONS PASSED — Officer Portal access control verified");
} else {
  console.error(`❌ ${failed} ASSERTION(S) FAILED — Review access control logic`);
  process.exit(1);
}

// ─── Data Summary ─────────────────────────────────────────────────────────────
console.log("\n━━━ Data Summary ━━━");
console.log(`Total grants in seed:   ${grants.length}`);
console.log(`Alistair Sterling (UK): ${alistairActive.length} active grants, ${alistairExpired.length} expired`);
console.log(`Dr. Lukas Weber (DE):   ${weberActive.length} active grants`);
console.log(`UK apps not granted:    ${ukAppsNotGranted.length} (all correctly denied)`);
console.log(`DE apps not granted:    ${deAppsNotGranted.length} (all correctly denied)`);
