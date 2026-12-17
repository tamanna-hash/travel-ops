/**
 * Deterministic mock data generator for TravelOps
 * Uses seeded PRNG (no Math.random at runtime)
 * Generates exact totals matching steering file requirements
 */

import type {
  Client,
  Application,
  Document,
  Task,
  Officer,
  Grant,
  Activity,
  Country,
  Status,
  Priority,
  TaskStatus,
  AgencyId,
} from "@/types";
import {
  TODAY,
  TARGET_CLIENTS,
  TARGET_ACTIVE_APPLICATIONS,
  TARGET_DISTRIBUTION,
  TARGET_PIPELINE,
  TARGET_APPROVED_LAST_30_DAYS,
  TARGET_REJECTED_ACTIVE,
  TARGET_OVERDUE_TASKS,
  HERO_CLIENT_ID,
  HERO_APP_ID,
  HERO_APP_STATUS,
  OFFICER_ALISTAIR_ID,
  OFFICER_WEBER_ID,
} from "@/lib/constants";

// Seeded PRNG (Mulberry32)
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(42); // Fixed seed

// Utility: pick random from array
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

// Utility: pick N unique items from array
function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => rng() - 0.5);
  return shuffled.slice(0, n);
}

// Utility: random int between min and max
function randInt(min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

// Utility: random date in past N days
function pastDate(daysAgo: number): string {
  const date = new Date(TODAY);
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

// Utility: future date in N days
function futureDate(daysFromNow: number): string {
  const date = new Date(TODAY);
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString();
}

// Name lists for generation
const firstNames = [
  "Tariq", "Elena", "Kenji", "Amara", "Mateo", "Sarah", "Marcus", "David", "Olivia",
  "Mohammed", "Yuki", "Carlos", "Sophie", "Ahmed", "Ling", "Pierre", "Isabella",
];

const lastNames = [
  "Al-Mansoor", "Rostova", "Takahashi", "Okafor", "Silva", "Jenkins", "Vance", "Kim",
  "Chen", "García", "Weber", "Sterling", "Dubois", "Martinez", "Nakamura", "Brown",
];

const countries: Country[] = ["UK", "Canada", "Germany", "France", "Australia", "UAE", "Sweden", "Japan", "Nigeria", "Chile"];

const visaCategories = [
  "UK Skilled Worker",
  "Schengen Business",
  "Express Entry",
  "Employer-Sponsored",
  "Student Visa",
  "Family Reunification",
];

const staffNames = ["Sarah Jenkins", "Marcus Vance", "David Kim", "Olivia Chen"];

// Generate clients (exact total: 1,248)
export function generateClients(): Client[] {
  const clients: Client[] = [];

  // Hero client first
  clients.push({
    id: HERO_CLIENT_ID,
    clientCode: HERO_CLIENT_ID,
    name: "Tariq Al-Mansoor",
    email: "t.almansoor@gulfmobility.ae",
    nationality: "UAE",
    passportNumber: "P-04520814",
    passportIssueDate: "2021-08-14",
    passportExpiry: "2031-08-14",
    assignedStaff: pick(staffNames),
    status: "active",
    agencyId: "meridian-global",
    createdAt: pastDate(120),
  });

  // Other hero clients
  const otherHeroes = [
    { name: "Elena Rostova", nationality: "Sweden", email: "elena.rostova@nordictech.se" },
    { name: "Kenji Takahashi", nationality: "Japan", email: "kenji.takahashi@yokohashi.jp" },
    { name: "Amara Okafor", nationality: "Nigeria", email: "amara.okafor@nigacorps.ng" },
    { name: "Mateo Silva", nationality: "Chile", email: "mateo.silva@silvermetals.cl" },
  ];

  otherHeroes.forEach((hero, idx) => {
    clients.push({
      id: `CL-${1000 + idx + 1}`,
      clientCode: `CL-${1000 + idx + 1}`,
      name: hero.name,
      email: hero.email,
      nationality: hero.nationality as Country,
      passportNumber: `P-${String(randInt(10000000, 99999999)).padStart(8, "0")}`,
      passportIssueDate: pastDate(randInt(300, 1000)),
      passportExpiry: futureDate(randInt(100, 1500)),
      assignedStaff: pick(staffNames),
      status: "active",
      agencyId: idx % 2 === 0 ? "meridian-global" : "apex-horizon",
      createdAt: pastDate(randInt(60, 180)),
    });
  });

  // Generate remaining clients to reach 1,248
  for (let i = clients.length; i < TARGET_CLIENTS; i++) {
    clients.push({
      id: `CL-${i + 1}`,
      clientCode: `CL-${String(i + 1).padStart(4, "0")}`,
      name: `${pick(firstNames)} ${pick(lastNames)}`,
      email: `client${i}@example.com`,
      nationality: pick(countries),
      passportNumber: `P-${String(randInt(10000000, 99999999)).padStart(8, "0")}`,
      passportIssueDate: pastDate(randInt(200, 1000)),
      passportExpiry: futureDate(randInt(100, 1500)),
      assignedStaff: pick(staffNames),
      status: rng() > 0.1 ? "active" : "inactive",
      agencyId: rng() > 0.5 ? "meridian-global" : "apex-horizon",
      createdAt: pastDate(randInt(10, 300)),
    });
  }

  return clients;
}

// Generate applications with exact country distribution and pipeline stages
export function generateApplications(clients: Client[]): Application[] {
  const applications: Application[] = [];

  // Country distribution must match: UK 128, Canada 94, Germany 68, France 54, Australia 42
  // Hero app is UK, so we need 127 more UK apps (not 128)
  const adjustedDistribution = {
    UK: TARGET_DISTRIBUTION.UK - 1, // Hero app is already UK
    Canada: TARGET_DISTRIBUTION.Canada,
    Germany: TARGET_DISTRIBUTION.Germany,
    France: TARGET_DISTRIBUTION.France,
    Australia: TARGET_DISTRIBUTION.Australia,
  };
  
  const countryPool: Country[] = [];
  Object.entries(adjustedDistribution).forEach(([country, count]) => {
    for (let i = 0; i < count; i++) {
      countryPool.push(country as Country);
    }
  });

  // Pipeline stages: docs-pending 74, verification 58, officer-review 84, submitted 92, processing 78, rejected 9
  // Total active: 386 (includes 9 rejected)
  const statusPool: Status[] = [];
  
  // Hero app has officer-review, so we need 83 more officer-review (not 84)
  const adjustedPipeline = {
    "docs-pending": TARGET_PIPELINE["docs-pending"],
    "verification": TARGET_PIPELINE["verification"],
    "officer-review": TARGET_PIPELINE["officer-review"] - 1, // Hero app already has this
    "submitted": TARGET_PIPELINE["submitted"],
    "processing": TARGET_PIPELINE["processing"],
  };
  
  Object.entries(adjustedPipeline).forEach(([status, count]) => {
    for (let i = 0; i < count; i++) {
      statusPool.push(status as Status);
    }
  });

  // Add 9 rejected applications to reach 386 total active
  for (let i = 0; i < TARGET_REJECTED_ACTIVE; i++) {
    statusPool.push("rejected");
  }

  // Hero application first
  applications.push({
    id: HERO_APP_ID,
    appCode: HERO_APP_ID,
    clientId: HERO_CLIENT_ID,
    clientName: "Tariq Al-Mansoor",
    country: "UK",
    visaCategory: "UK Skilled Worker (Tier 2)",
    status: HERO_APP_STATUS,
    priority: "normal",
    assignedOfficer: "Alistair Sterling",
    dueDate: futureDate(12),
    agencyId: "meridian-global",
    createdAt: pastDate(90),
    submittedAt: pastDate(5),
  });

  // Generate 385 more applications (total 386)
  for (let i = 1; i < TARGET_ACTIVE_APPLICATIONS; i++) {
    const client = pick(clients.filter((c) => c.status === "active"));
    const country = countryPool[i % countryPool.length];
    const status = statusPool[i % statusPool.length];

    applications.push({
      id: `APP-2026-${String(i).padStart(4, "0")}`,
      appCode: `APP-2026-${String(i).padStart(4, "0")}`,
      clientId: client.id,
      clientName: client.name,
      country,
      visaCategory: pick(visaCategories),
      status,
      priority: pick(["low", "normal", "high"] as Priority[]),
      assignedOfficer: rng() > 0.5 ? pick(staffNames) : undefined,
      dueDate: futureDate(randInt(5, 60)),
      agencyId: client.agencyId,
      createdAt: pastDate(randInt(30, 180)),
      submittedAt: ["submitted", "processing"].includes(status) ? pastDate(randInt(1, 20)) : undefined,
      rejectedAt: status === "rejected" ? pastDate(randInt(5, 25)) : undefined,
    });
  }

  return applications;
}

// Generate approved applications (last 30 days, exact: 112)
export function generateApprovedApplications(clients: Client[]): Application[] {
  const approved: Application[] = [];

  for (let i = 0; i < TARGET_APPROVED_LAST_30_DAYS; i++) {
    const client = pick(clients);
    approved.push({
      id: `APP-2026-${String(5000 + i).padStart(4, "0")}`,
      appCode: `APP-2026-${String(5000 + i).padStart(4, "0")}`,
      clientId: client.id,
      clientName: client.name,
      country: pick(countries),
      visaCategory: pick(visaCategories),
      status: "approved",
      priority: pick(["low", "normal", "high"] as Priority[]),
      dueDate: pastDate(randInt(1, 30)),
      agencyId: client.agencyId,
      createdAt: pastDate(randInt(60, 150)),
      submittedAt: pastDate(randInt(10, 40)),
      approvedAt: pastDate(randInt(1, 30)),
    });
  }

  return approved;
}

// Generate documents
export function generateDocuments(applications: Application[]): Document[] {
  const documents: Document[] = [];
  const docTypes: Array<"passport" | "bank-statement" | "employment" | "visa-form" | "insurance"> = [
    "passport",
    "bank-statement",
    "employment",
    "visa-form",
    "insurance",
  ];

  const correctionReasons = [
    "Document quality insufficient - please rescan at higher resolution",
    "Bank statement lacks official bank letterhead",
    "Employment letter must include salary details",
    "Passport photo page is partially obscured",
    "Document has expired - please provide current version",
  ];

  applications.slice(0, 150).forEach((app, idx) => {
    const numDocs = randInt(3, 6);
    for (let i = 0; i < numDocs; i++) {
      const verified = rng() > 0.3;
      const needsCorrection = !verified && rng() > 0.5;
      documents.push({
        id: `DOC-${idx}-${i}`,
        name: `${pick(docTypes)}_${app.appCode}.pdf`,
        type: pick(docTypes),
        applicationId: app.id,
        uploadedBy: pick(staffNames),
        uploadedAt: pastDate(randInt(10, 60)),
        verified,
        verifiedBy: verified ? "Alistair Sterling" : undefined,
        verifiedAt: verified ? pastDate(randInt(1, 30)) : undefined,
        correctionNeeded: needsCorrection,
        correctionReason: needsCorrection ? pick(correctionReasons) : undefined,
        version: randInt(1, 2),
        agencyId: app.agencyId,
      });
    }
  });

  return documents;
}

// Generate tasks
export function generateTasks(applications: Application[]): Task[] {
  const tasks: Task[] = [];
  const taskTitles = [
    "Obtain stamped bank statement page 4",
    "Bank Verification",
    "Verify Certificate of Sponsorship (CoS)",
    "Final UK Officer sign-off & UKVI submission",
    "Thail UK Officer sign-off & UKVI submission",
    "Correction required",
  ];

  const statuses: TaskStatus[] = ["todo", "in-progress", "blocked", "completed"];

  applications.slice(0, 80).forEach((app, idx) => {
    // First 18 tasks are overdue (past due date)
    const isOverdue = idx < TARGET_OVERDUE_TASKS;
    const dueDate = isOverdue ? pastDate(randInt(1, 10)) : app.dueDate;

    tasks.push({
      id: `TASK-${idx}`,
      title: pick(taskTitles),
      applicationId: app.id,
      appCode: app.appCode,
      status: pick(statuses),
      priority: app.priority,
      assignees: pickN(staffNames, randInt(1, 2)),
      dueDate,
      subtasks: Array.from({ length: randInt(2, 5) }, (_, i) => ({
        id: `SUB-${idx}-${i}`,
        title: `Subtask ${i + 1}`,
        completed: rng() > 0.5,
      })),
      comments: [],
      agencyId: app.agencyId,
      createdAt: pastDate(randInt(5, 50)),
    });
  });

  return tasks;
}

// Generate officers
export function generateOfficers(): Officer[] {
  return [
    {
      id: OFFICER_ALISTAIR_ID,
      name: "Alistair Sterling",
      email: "a.sterling@ukvisaservices.co.uk",
      role: "country-officer",
      countries: ["UK"],
    },
    {
      id: OFFICER_WEBER_ID,
      name: "Dr. Lukas Weber",
      email: "l.weber@germanyprocessing.de",
      role: "country-officer",
      countries: ["Germany"],
    },
  ];
}

// Generate grants (officer access to applications)
export function generateGrants(applications: Application[]): Grant[] {
  const grants: Grant[] = [];

  // Alistair Sterling gets access to some UK applications
  const ukApps = applications.filter((a) => a.country === "UK");
  pickN(ukApps, 14).forEach((app, idx) => {
    grants.push({
      id: `GRANT-${idx}`,
      officerId: OFFICER_ALISTAIR_ID,
      applicationId: app.id,
      grantedBy: "Sarah Jenkins",
      grantedAt: pastDate(randInt(10, 60)),
      expiresAt: futureDate(90),
      scope: "review",
      restricted: idx === 0 ? true : undefined, // First grant is "Restricted Client Record"
    });
  });

  // Add one expired grant for testing
  if (ukApps.length > 15) {
    grants.push({
      id: `GRANT-EXPIRED`,
      officerId: OFFICER_ALISTAIR_ID,
      applicationId: ukApps[15].id,
      grantedBy: "Sarah Jenkins",
      grantedAt: pastDate(120),
      expiresAt: pastDate(1), // Expired yesterday
      scope: "view",
    });
  }

  // Dr. Weber gets access to German applications
  const deApps = applications.filter((a) => a.country === "Germany");
  pickN(deApps, 8).forEach((app, idx) => {
    grants.push({
      id: `GRANT-DE-${idx}`,
      officerId: OFFICER_WEBER_ID,
      applicationId: app.id,
      grantedBy: "Marcus Vance",
      grantedAt: pastDate(randInt(10, 60)),
      expiresAt: futureDate(60),
      scope: "review",
    });
  });

  return grants;
}

// Generate recent activities
export function generateActivities(applications: Application[]): Activity[] {
  const activities: Activity[] = [];

  // Sample activities from the design
  const templates = [
    { type: "officer-approval", title: "UK Officer A. Sterling approved", subtitle: "APP-2026-8814" },
    { type: "correction-requested", title: "Correction requested on APP-2026-8611", subtitle: "awaiting staff upload" },
    { type: "case-granted", title: "Case access granted to Dr. H. Weber (DE)", subtitle: "" },
    { type: "client-onboarded", title: "New client CL-0052 onboarded by Sarah J.", subtitle: "" },
  ];

  for (let i = 0; i < 20; i++) {
    const template = pick(templates);
    const app = pick(applications);
    activities.push({
      id: `ACT-${i}`,
      type: template.type as Activity["type"],
      title: template.title,
      subtitle: template.subtitle || app.appCode,
      timestamp: pastDate(randInt(1, 10)),
      applicationId: app.id,
      appCode: app.appCode,
    });
  }

  return activities;
}

// All-in-one seed function
export function seedData() {
  const clients = generateClients();
  const applications = generateApplications(clients);
  const approvedApplications = generateApprovedApplications(clients);
  const allApplications = [...applications, ...approvedApplications];
  const documents = generateDocuments(allApplications);
  const tasks = generateTasks(allApplications);
  const officers = generateOfficers();
  const grants = generateGrants(allApplications);
  const activities = generateActivities(allApplications);

  return {
    clients,
    applications: allApplications,
    documents,
    tasks,
    officers,
    grants,
    activities,
  };
}

// Convenience function to get all applications (active + approved)
export function getAllApplications(): Application[] {
  const { applications } = seedData();
  return applications;
}

// Convenience function to get all clients
export function getAllClients(): Client[] {
  const { clients } = seedData();
  return clients;
}

// Convenience function to get all documents
export function getAllDocuments(): Document[] {
  const { documents } = seedData();
  return documents;
}

// Convenience function to get all tasks
export function getAllTasks(): Task[] {
  const { tasks } = seedData();
  return tasks;
}
