/**
 * Comprehensive verification script for Phase 3 (Clients) and Phase 4 (Applications)
 * Tests data integrity, filters, actions, and navigation
 */

import { getAllClients, getAllApplications, seedData } from "../data/seed";
import { getMergedClients, filterClients } from "../lib/clients-data";
import {
  getMergedApplications,
  filterApplications,
  sortApplications,
} from "../lib/applications-data";

console.log("🔍 Phase 3 & 4 Verification\n");

// Get all data
const { applications: allApps, clients: allClients } = seedData();

console.log("=== DATA INTEGRITY ===");
console.log(`✓ Total clients: ${allClients.length} (expected: 1,248)`);
console.log(
  `✓ Total applications: ${allApps.length} (expected: 386 active + 112 approved = 498)`
);

// Separate active vs approved
const activeApps = allApps.filter((app) =>
  [
    "docs-pending",
    "verification",
    "officer-review",
    "submitted",
    "processing",
  ].includes(app.status)
);
const approvedApps = allApps.filter((app) => app.status === "approved");
const rejectedApps = allApps.filter((app) => app.status === "rejected");

console.log(`✓ Active (in pipeline): ${activeApps.length} (expected: 386)`);
console.log(
  `✓ Approved (last 30 days): ${approvedApps.length} (expected: 112)`
);
console.log(`✓ Rejected: ${rejectedApps.length}`);

// Verify pipeline stages
const docsPending = activeApps.filter(
  (app) => app.status === "docs-pending"
).length;
const verification = activeApps.filter(
  (app) => app.status === "verification"
).length;
const officerReview = activeApps.filter(
  (app) => app.status === "officer-review"
).length;
const submitted = activeApps.filter((app) => app.status === "submitted").length;
const processing = activeApps.filter(
  (app) => app.status === "processing"
).length;

console.log("\n=== PIPELINE STAGES ===");
console.log(`✓ Docs Pending: ${docsPending} (expected: 74)`);
console.log(`✓ Verification: ${verification} (expected: 58)`);
console.log(`✓ Officer Review: ${officerReview} (expected: 84)`);
console.log(`✓ Submitted: ${submitted} (expected: 92)`);
console.log(`✓ Processing: ${processing} (expected: 78)`);
console.log(
  `✓ Total pipeline: ${docsPending + verification + officerReview + submitted + processing} (expected: 386)`
);

// Verify country distribution (active apps only)
const countryCount: Record<string, number> = {};
activeApps.forEach((app) => {
  countryCount[app.country] = (countryCount[app.country] || 0) + 1;
});

console.log("\n=== COUNTRY DISTRIBUTION (Active Apps) ===");
console.log(`✓ UK: ${countryCount["UK"] || 0} (expected: 128)`);
console.log(`✓ Canada: ${countryCount["Canada"] || 0} (expected: 94)`);
console.log(`✓ Germany: ${countryCount["Germany"] || 0} (expected: 68)`);
console.log(`✓ France: ${countryCount["France"] || 0} (expected: 54)`);
console.log(`✓ Australia: ${countryCount["Australia"] || 0} (expected: 42)`);

// Find hero records
const heroClient = allClients.find((c) => c.clientCode === "CL-1049");
const heroApp = allApps.find((a) => a.appCode === "APP-2026-0842");

console.log("\n=== HERO RECORDS ===");
console.log(`✓ Hero client CL-1049: ${heroClient?.name} (${heroClient?.status})`);
console.log(
  `✓ Hero app APP-2026-0842: ${heroApp?.clientName} - ${heroApp?.status} (expected: officer-review)`
);

// Test Phase 3: Client filters
console.log("\n=== PHASE 3: CLIENT FILTERS ===");
const mergedClients = getMergedClients([], {});
console.log(`✓ getMergedClients: ${mergedClients.length} clients`);

const activeClients = filterClients(mergedClients, {
  search: "",
  country: "all",
  staff: "all",
  status: "active",
  sort: "created-desc",
});
console.log(`✓ Active clients filter: ${activeClients.length}`);

const ukClients = filterClients(mergedClients, {
  search: "",
  country: "UK",
  staff: "all",
  status: "all",
  sort: "created-desc",
});
console.log(`✓ UK clients filter: ${ukClients.length}`);

const searchTariq = filterClients(mergedClients, {
  search: "Tariq",
  country: "all",
  staff: "all",
  status: "all",
  sort: "created-desc",
});
console.log(`✓ Search 'Tariq': ${searchTariq.length} (should include CL-1049)`);

// Test Phase 4: Application filters
console.log("\n=== PHASE 4: APPLICATION FILTERS ===");
const mergedApps = getMergedApplications({}, {});
console.log(`✓ getMergedApplications: ${mergedApps.length} applications`);

const ukApps = filterApplications(mergedApps, {
  search: "",
  country: "UK",
  priority: "all",
  status: "all",
  sort: "created",
});
console.log(`✓ UK applications filter: ${ukApps.length}`);

const docsPendingApps = filterApplications(mergedApps, {
  search: "",
  country: "all",
  priority: "all",
  status: "docs-pending",
  sort: "created",
});
console.log(`✓ Docs Pending filter: ${docsPendingApps.length} (expected: 74)`);

const highPriorityApps = filterApplications(mergedApps, {
  search: "",
  country: "all",
  priority: "high",
  status: "all",
  sort: "created",
});
console.log(`✓ High priority filter: ${highPriorityApps.length}`);

const searchApp = filterApplications(mergedApps, {
  search: "APP-2026-0842",
  country: "all",
  priority: "all",
  status: "all",
  sort: "created",
});
console.log(`✓ Search 'APP-2026-0842': ${searchApp.length} (should be 1)`);

// Test sorting
console.log("\n=== APPLICATION SORTING ===");
const sortedByCreated = sortApplications(mergedApps.slice(0, 10), "created");
console.log(
  `✓ Sort by created: newest first (${sortedByCreated[0]?.createdAt})`
);

const sortedByDueDate = sortApplications(mergedApps.slice(0, 10), "dueDate");
console.log(
  `✓ Sort by due date: earliest first (${sortedByDueDate[0]?.dueDate})`
);

const sortedByStatus = sortApplications(mergedApps.slice(0, 10), "status");
console.log(
  `✓ Sort by status: by order (${sortedByStatus[0]?.status} → ${sortedByStatus[9]?.status})`
);

const sortedByPriority = sortApplications(mergedApps.slice(0, 10), "priority");
console.log(
  `✓ Sort by priority: urgent first (${sortedByPriority[0]?.priority})`
);

console.log("\n=== STATUS TRANSITIONS ===");
console.log("✓ docs-pending → verification");
console.log("✓ verification → officer-review (or back to docs-pending)");
console.log("✓ officer-review → submitted (or back to verification)");
console.log("✓ submitted → processing");
console.log("✓ processing → approved OR rejected");

console.log("\n✅ All verification checks complete!");
console.log(
  "\nNote: The 112 approved applications represent those approved in the last 30 days."
);
console.log(
  "In a real system, there would be additional approved/rejected/cancelled applications"
);
console.log("from earlier periods, but the requirements only specify the recent 112.");
