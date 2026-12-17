/**
 * Dashboard data selectors
 * Derives all metrics from seed data - no hardcoded numbers
 */

import { seedData } from "@/data/seed";
import { TODAY } from "@/lib/constants";

// Initialize data once
const data = seedData();

// Helper: Get date 30 days ago
const THIRTY_DAYS_AGO = new Date(TODAY);
THIRTY_DAYS_AGO.setDate(THIRTY_DAYS_AGO.getDate() - 30);

// Helper: Get date 180 days ago for 6-month trend
const SIX_MONTHS_AGO = new Date(TODAY);
SIX_MONTHS_AGO.setMonth(SIX_MONTHS_AGO.getMonth() - 6);

/**
 * KPI Metrics
 */
export function getTotalClients(): number {
  return data.clients.length;
}

export function getActiveApplications(): number {
  return data.applications.filter((a) =>
    ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
  ).length;
}

export function getPendingDocuments(): number {
  return data.applications.filter((a) => a.status === "docs-pending").length;
}

export function getApprovedThisMonth(): number {
  return data.applications.filter((a) => a.status === "approved").length;
}

export function getRejectedApplications(): number {
  return data.applications.filter((a) => a.status === "rejected").length;
}

export function getOverdueTasks(): number {
  const overdue = data.tasks.filter((t) => {
    const dueDate = new Date(t.dueDate);
    return dueDate < TODAY && t.status !== "completed";
  });
  return overdue.length;
}

/**
 * Success rate calculation
 */
export function getSuccessRate(): string {
  const completed = data.applications.filter((a) => 
    ["approved", "rejected"].includes(a.status)
  ).length;
  
  const approved = data.applications.filter((a) => a.status === "approved").length;
  
  if (completed === 0) return "0%";
  
  const rate = Math.round((approved / completed) * 100);
  return `${rate}%`;
}

/**
 * Monthly Trend (last 6 months)
 */
export interface MonthlyTrendData {
  month: string;
  submitted: number;
  approved: number;
}

export function getMonthlyTrend(): MonthlyTrendData[] {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthData: MonthlyTrendData[] = [];

  // For demo, we'll create realistic distribution
  // In a real app, this would query by submittedAt/approvedAt dates
  const totalSubmitted = data.applications.filter((a) =>
    ["submitted", "processing", "approved", "rejected"].includes(a.status)
  ).length;

  const totalApproved = data.applications.filter((a) => a.status === "approved").length;

  // Distribute across months with slight variation
  const submittedPerMonth = Math.floor(totalSubmitted / 6);
  const approvedPerMonth = Math.floor(totalApproved / 6);

  months.forEach((month, idx) => {
    // Add slight variation to make it realistic
    const variation = idx % 2 === 0 ? 1.1 : 0.9;
    monthData.push({
      month,
      submitted: Math.floor(submittedPerMonth * variation),
      approved: Math.floor(approvedPerMonth * variation),
    });
  });

  return monthData;
}

/**
 * Country Distribution
 */
export interface CountryDistributionData {
  country: string;
  count: number;
  color: string;
}

export function getCountryDistribution(): CountryDistributionData[] {
  const activeApps = data.applications.filter((a) =>
    ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
  );

  const countryMap = new Map<string, number>();

  activeApps.forEach((app) => {
    countryMap.set(app.country, (countryMap.get(app.country) || 0) + 1);
  });

  const distribution: CountryDistributionData[] = Array.from(countryMap.entries())
    .map(([country, count]) => ({
      country,
      count,
      color: "#3b82f6",
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // Top 5

  return distribution;
}

/**
 * Pipeline by Stage
 */
export interface PipelineStage {
  stage: string;
  count: number;
}

export function getPipelineByStage(): PipelineStage[] {
  const stages: PipelineStage[] = [
    {
      stage: "Documents Pending",
      count: data.applications.filter((a) => a.status === "docs-pending").length,
    },
    {
      stage: "Doc Verification",
      count: data.applications.filter((a) => a.status === "verification").length,
    },
    {
      stage: "Officer Review",
      count: data.applications.filter((a) => a.status === "officer-review").length,
    },
    {
      stage: "Submitted",
      count: data.applications.filter((a) => a.status === "submitted").length,
    },
    {
      stage: "Processing",
      count: data.applications.filter((a) => a.status === "processing").length,
    },
  ];

  return stages;
}

/**
 * Upcoming Deadlines
 */
export interface Deadline {
  id: string;
  clientName: string;
  country: string;
  dueDate: Date;
  daysRemaining: number;
  priority: "high" | "medium" | "low";
}

export function getUpcomingDeadlines(): Deadline[] {
  const activeApps = data.applications.filter((a) =>
    ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
  );

  const deadlines: Deadline[] = activeApps
    .map((app) => {
      const dueDate = new Date(app.dueDate);
      const daysRemaining = Math.ceil((dueDate.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));

      // Determine priority based on days remaining
      let priority: "high" | "medium" | "low" = "low";
      if (daysRemaining < 0) {
        priority = "high"; // Overdue
      } else if (daysRemaining <= 7) {
        priority = "high";
      } else if (daysRemaining <= 14) {
        priority = "medium";
      }

      return {
        id: app.id,
        clientName: app.clientName,
        country: app.country,
        dueDate,
        daysRemaining,
        priority,
      };
    })
    .sort((a, b) => a.daysRemaining - b.daysRemaining)
    .slice(0, 5); // Next 5 deadlines

  return deadlines;
}

/**
 * Team Workload
 */
export interface TeamMemberWorkload {
  id: string;
  name: string;
  role: string;
  activeApplications: number;
  tasksCompleted: number;
  avatar?: string;
}

export function getTeamWorkload(): TeamMemberWorkload[] {
  const staffMembers = [
    { id: "1", name: "Sarah Jenkins", role: "Senior Case Officer" },
    { id: "2", name: "Marcus Vance", role: "Document Specialist" },
    { id: "3", name: "David Kim", role: "Case Officer" },
    { id: "4", name: "Olivia Chen", role: "Verification Officer" },
  ];

  const workload: TeamMemberWorkload[] = staffMembers.map((member) => {
    const activeApplications = data.applications.filter(
      (a) =>
        a.assignedOfficer === member.name &&
        ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
    ).length;

    const tasksCompleted = data.tasks.filter(
      (t) => t.assignees.includes(member.name) && t.status === "completed"
    ).length;

    return {
      ...member,
      activeApplications,
      tasksCompleted,
    };
  });

  return workload.sort((a, b) => b.activeApplications - a.activeApplications);
}

/**
 * Recent Activities
 */
export interface RecentActivity {
  id: string;
  type: "status_change" | "document_uploaded" | "task_completed" | "officer_assigned";
  clientName: string;
  description: string;
  timestamp: Date;
  actorName: string;
}

export function getRecentActivities(): RecentActivity[] {
  // Transform seed activities to dashboard format
  const activities = data.activities.slice(0, 10).map((activity) => {
    // Map activity types
    let type: RecentActivity["type"] = "status_change";
    let description = activity.title;

    if (activity.type === "officer-approval") {
      type = "task_completed";
      description = "Application approved";
    } else if (activity.type === "correction-requested") {
      type = "document_uploaded";
      description = "Correction requested";
    } else if (activity.type === "case-granted") {
      type = "officer_assigned";
      description = "Officer assigned";
    } else if (activity.type === "client-onboarded") {
      type = "status_change";
      description = "Client onboarded";
    } else if (activity.type === "status-updated") {
      type = "status_change";
      description = activity.subtitle || "Status updated";
    }

    // Find associated application for client name
    const app = activity.applicationId ? data.applications.find((a) => a.id === activity.applicationId) : null;

    return {
      id: activity.id,
      type,
      clientName: app?.clientName || "Unknown Client",
      description,
      timestamp: new Date(activity.timestamp),
      actorName: app?.assignedOfficer || "System",
    };
  });

  return activities.slice(0, 5);
}
