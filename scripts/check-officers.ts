import { seedData } from "../data/seed";

const data = seedData();

const officerCounts = new Map<string, number>();

data.applications.forEach((app) => {
  if (app.assignedOfficer) {
    officerCounts.set(app.assignedOfficer, (officerCounts.get(app.assignedOfficer) || 0) + 1);
  }
});

console.log("Officers in mock data:");
Array.from(officerCounts.entries())
  .sort((a, b) => b[1] - a[1])
  .forEach(([name, count]) => {
    console.log(`${name}: ${count}`);
  });
