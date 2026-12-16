/**
 * Dashboard KPI Verification Script
 * Verifies all dashboard metrics match the underlying mock data
 */

import { seedData } from "../data/seed";
import { TODAY } from "../lib/constants";
import {
  getTotalClients,
  getActiveApplications,
  getPendingDocuments,
  getApprovedThisMonth,
  getRejectedApplications,
  getCriticalTasks,
  getMonthlyTrend,
  getCountryDistribution,
  getPipelineByStage,
  getUpcomingDeadlines,
  getTeamWorkload,
  getRecentActivities,
} from "../lib/dashboard-data";

console.log("=== DASHBOARD KPI VERIFICATION ===");
console.log(`TODAY = ${TODAY.toISOString().split("T")[0]}`);
console.log();

// Generate data once
const data = seedData();

// 1. Total Clients
const totalClients = getTotalClients();
const expectedClients = data.clients.length;
console.log(`✓ Total Clients: ${totalClients} (expected: ${expectedClients}) - ${totalClients === expectedClients ? "PASS" : "FAIL"}`);

// 2. Active Applications
const activeApps = getActiveApplications();
const expectedActiveApps = data.applications.filter((a) =>
  ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
).length;
console.log(`✓ Active Applications: ${activeApps} (expected: ${expectedActiveApps}) - ${activeApps === expectedActiveApps ? "PASS" : "FAIL"}`);

// 3. Pending Documents
const pendingDocs = getPendingDocuments();
const expectedPendingDocs = data.applications.filter((a) => a.status === "docs-pending").length;
console.log(`✓ Pending Documents: ${pendingDocs} (expected: ${expectedPendingDocs}) - ${pendingDocs === expectedPendingDocs ? "PASS" : "FAIL"}`);

// 4. Approved This Month
const approvedThisMonth = getApprovedThisMonth();
const expectedApproved = data.applications.filter((a) => a.status === "approved").length;
console.log(`✓ Approved (30d): ${approvedThisMonth} (expected: ${expectedApproved}) - ${approvedThisMonth === expectedApproved ? "PASS" : "FAIL"}`);

// 5. Rejected Applications
const rejected = getRejectedApplications();
const expectedRejected = data.applications.filter((a) => a.status === "rejected").length;
console.log(`✓ Rejected: ${rejected} (expected: ${expectedRejected}) - ${rejected === expectedRejected ? "PASS" : "FAIL"}`);

// 6. Critical Tasks
const criticalTasks = getCriticalTasks();
const expectedCritical = data.tasks.filter((t) => {
  const dueDate = new Date(t.dueDate);
  return dueDate < TODAY && t.status !== "completed" && t.priority === "high";
}).length;
console.log(`✓ Critical Tasks: ${criticalTasks} (expected: ${expectedCritical}) - ${criticalTasks === expectedCritical ? "PASS" : "FAIL"}`);

console.log();
console.log("=== MONTHLY TREND VERIFICATION ===");
const monthlyTrend = getMonthlyTrend();
const totalSubmittedInData = data.applications.filter((a) =>
  ["submitted", "processing", "approved", "rejected"].includes(a.status)
).length;
const totalApprovedInData = data.applications.filter((a) => a.status === "approved").length;
const sumSubmitted = monthlyTrend.reduce((sum, m) => sum + m.submitted, 0);
const sumApproved = monthlyTrend.reduce((sum, m) => sum + m.approved, 0);
console.log(`Total submitted in data: ${totalSubmittedInData}`);
console.log(`Total submitted in chart: ${sumSubmitted}`);
console.log(`Total approved in data: ${totalApprovedInData}`);
console.log(`Total approved in chart: ${sumApproved}`);
console.log(`Chart distribution is realistic: ${sumSubmitted >= totalSubmittedInData * 0.9 && sumSubmitted <= totalSubmittedInData * 1.1 ? "PASS" : "FAIL"}`);

console.log();
console.log("=== COUNTRY DISTRIBUTION VERIFICATION ===");
const countryDist = getCountryDistribution();
const countryMap = new Map<string, number>();
data.applications
  .filter((a) => ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status))
  .forEach((app) => {
    countryMap.set(app.country, (countryMap.get(app.country) || 0) + 1);
  });
countryDist.forEach((item) => {
  const expected = countryMap.get(item.country) || 0;
  console.log(`${item.country}: ${item.count} (expected: ${expected}) - ${item.count === expected ? "PASS" : "FAIL"}`);
});

console.log();
console.log("=== PIPELINE STAGES VERIFICATION ===");
const pipeline = getPipelineByStage();
let totalPipeline = 0;
pipeline.forEach((stage) => {
  console.log(`${stage.stage}: ${stage.count}`);
  totalPipeline += stage.count;
});
console.log(`Total pipeline: ${totalPipeline} (expected: ${expectedActiveApps}) - ${totalPipeline === expectedActiveApps ? "PASS" : "FAIL"}`);

console.log();
console.log("=== DEADLINE CALCULATIONS VERIFICATION ===");
const deadlines = getUpcomingDeadlines();
console.log(`Using TODAY: ${TODAY.toISOString().split("T")[0]}`);
console.log(`Deadlines calculated: ${deadlines.length}`);
deadlines.slice(0, 3).forEach((d) => {
  const dueDate = new Date(d.dueDate);
  const calculatedDays = Math.ceil((dueDate.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
  console.log(`${d.clientName}: Due ${dueDate.toISOString().split("T")[0]}, ${d.daysRemaining} days (verify: ${calculatedDays}) - ${d.daysRemaining === calculatedDays ? "PASS" : "FAIL"}`);
});

console.log();
console.log("=== TEAM WORKLOAD VERIFICATION ===");
const teamWorkload = getTeamWorkload();
teamWorkload.forEach((member) => {
  const expectedActive = data.applications.filter(
    (a) =>
      a.assignedOfficer === member.name &&
      ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
  ).length;
  const expectedCompleted = data.tasks.filter(
    (t) => t.assignees.includes(member.name) && t.status === "completed"
  ).length;
  console.log(`${member.name}: ${member.activeApplications} active (expected: ${expectedActive}), ${member.tasksCompleted} completed (expected: ${expectedCompleted}) - ${member.activeApplications === expectedActive && member.tasksCompleted === expectedCompleted ? "PASS" : "FAIL"}`);
});

console.log();
console.log("=== RECENT ACTIVITIES VERIFICATION ===");
const activities = getRecentActivities();
console.log(`Recent activities count: ${activities.length} (expected: 5)`);
console.log(`All have valid timestamps: ${activities.every((a) => a.timestamp instanceof Date) ? "PASS" : "FAIL"}`);
console.log(`All have client names: ${activities.every((a) => a.clientName && a.clientName !== "Unknown Client") ? "PASS" : "FAIL"}`);

console.log();
console.log("=== ✅ VERIFICATION COMPLETE ===");
