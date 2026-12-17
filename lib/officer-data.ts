/**
 * Officer Portal Data Utilities
 * 
 * Functions to calculate metrics, filter data, and prepare views
 * for the officer portal based on explicit grants only.
 */

import type { Application, Grant, Document, Activity } from "@/types";
import { filterApplicationsForOfficer } from "./permissions";
import { STATUS_CONFIG } from "./constants";
import { TODAY } from "./constants";

/**
 * Get dashboard metrics for an officer based on their authorized applications
 */
export interface OfficerDashboardMetrics {
  assignedCount: number;
  correctionRequestsCount: number;
  upcomingDeadlinesCount: number;
  pendingReviewCount: number;
  statusBreakdown: Record<string, number>;
}

export function getOfficerDashboardMetrics(
  officerId: string,
  applications: Application[],
  documents: Document[],
  grants: Grant[]
): OfficerDashboardMetrics {
  // Get only authorized applications
  const authorizedApps = filterApplicationsForOfficer(applications, officerId, grants);

  // Count by status
  const statusBreakdown: Record<string, number> = {};
  STATUS_CONFIG.forEach((config) => {
    statusBreakdown[config.value] = 0;
  });

  authorizedApps.forEach((app) => {
    statusBreakdown[app.status] = (statusBreakdown[app.status] || 0) + 1;
  });

  // Pending review: applications in "officer-review" status
  const pendingReviewCount = statusBreakdown["officer-review"] || 0;

  // Correction requests: documents with correctionNeeded flag
  const authorizedAppIds = new Set(authorizedApps.map((a) => a.id));
  const correctionRequestsCount = documents.filter(
    (doc) => authorizedAppIds.has(doc.applicationId) && doc.correctionNeeded
  ).length;

  // Upcoming deadlines: applications due within 72 hours
  const seventyTwoHoursFromNow = new Date(TODAY);
  seventyTwoHoursFromNow.setHours(seventyTwoHoursFromNow.getHours() + 72);

  const upcomingDeadlinesCount = authorizedApps.filter((app) => {
    if (!app.dueDate) return false;
    const dueDate = new Date(app.dueDate);
    return dueDate >= TODAY && dueDate <= seventyTwoHoursFromNow;
  }).length;

  return {
    assignedCount: authorizedApps.length,
    correctionRequestsCount,
    upcomingDeadlinesCount,
    pendingReviewCount,
    statusBreakdown,
  };
}

/**
 * Get applications for officer's authorized case queue
 */
export interface CaseQueueFilters {
  search?: string;
  status?: string;
  priority?: string;
  country?: string;
}

export function getOfficerCaseQueue(
  officerId: string,
  applications: Application[],
  grants: Grant[],
  filters: CaseQueueFilters = {}
): Application[] {
  // Start with authorized applications only
  let filtered = filterApplicationsForOfficer(applications, officerId, grants);

  // Apply search filter (appCode or clientName)
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(
      (app) =>
        app.appCode.toLowerCase().includes(searchLower) ||
        app.clientName.toLowerCase().includes(searchLower)
    );
  }

  // Apply status filter
  if (filters.status && filters.status !== "all") {
    filtered = filtered.filter((app) => app.status === filters.status);
  }

  // Apply priority filter
  if (filters.priority && filters.priority !== "all") {
    filtered = filtered.filter((app) => app.priority === filters.priority);
  }

  // Apply country filter
  if (filters.country && filters.country !== "all") {
    filtered = filtered.filter((app) => app.country === filters.country);
  }

  // Sort by priority (urgent > high > normal > low), then by due date
  const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };
  filtered.sort((a, b) => {
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    // Then by due date (earliest first)
    const aDate = new Date(a.dueDate).getTime();
    const bDate = new Date(b.dueDate).getTime();
    return aDate - bDate;
  });

  return filtered;
}

/**
 * Get documents for a specific application (authorized only)
 */
export function getApplicationDocuments(
  applicationId: string,
  documents: Document[]
): Document[] {
  return documents
    .filter((doc) => doc.applicationId === applicationId)
    .sort((a, b) => {
      // Unverified first, then by upload date (newest first)
      if (a.verified !== b.verified) return a.verified ? 1 : -1;
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
}

/**
 * Get recent activity for officer dashboard
 */
export function getOfficerRecentActivity(
  officerId: string,
  applications: Application[],
  grants: Grant[],
  activities: Activity[],
  limit: number = 5
): Activity[] {
  // Get authorized application IDs
  const authorizedApps = filterApplicationsForOfficer(applications, officerId, grants);
  const authorizedAppIds = new Set(authorizedApps.map((a) => a.id));

  // Filter activities to only those for authorized applications
  return activities
    .filter((activity) => {
      // Include activity if it's for an authorized app or if it's about the grant itself
      if (activity.applicationId && !authorizedAppIds.has(activity.applicationId)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

/**
 * Get applications with upcoming deadlines for officer
 */
export interface DeadlineApplication {
  application: Application;
  hoursUntilDue: number;
}

export function getOfficerUpcomingDeadlines(
  officerId: string,
  applications: Application[],
  grants: Grant[],
  limit: number = 5
): DeadlineApplication[] {
  const authorizedApps = filterApplicationsForOfficer(applications, officerId, grants);

  const deadlines: DeadlineApplication[] = authorizedApps
    .filter((app) => app.dueDate && app.status !== "approved" && app.status !== "rejected")
    .map((app) => {
      const dueDate = new Date(app.dueDate);
      const hoursUntilDue = (dueDate.getTime() - TODAY.getTime()) / (1000 * 60 * 60);
      return { application: app, hoursUntilDue };
    })
    .filter((item) => item.hoursUntilDue > 0) // Only future deadlines
    .sort((a, b) => a.hoursUntilDue - b.hoursUntilDue)
    .slice(0, limit);

  return deadlines;
}

/**
 * Get applications needing correction for officer
 */
export function getApplicationsNeedingCorrection(
  officerId: string,
  applications: Application[],
  documents: Document[],
  grants: Grant[]
): Application[] {
  const authorizedApps = filterApplicationsForOfficer(applications, officerId, grants);
  const authorizedAppIds = new Set(authorizedApps.map((a) => a.id));

  // Find apps with documents that need correction
  const appsNeedingCorrection = new Set<string>();
  documents.forEach((doc) => {
    if (doc.correctionNeeded && authorizedAppIds.has(doc.applicationId)) {
      appsNeedingCorrection.add(doc.applicationId);
    }
  });

  return authorizedApps.filter((app) => appsNeedingCorrection.has(app.id));
}

/**
 * Calculate document checklist completion for an application
 */
export interface DocumentChecklistStatus {
  total: number;
  verified: number;
  needingCorrection: number;
  pending: number;
  percentComplete: number;
}

export function getDocumentChecklistStatus(
  applicationId: string,
  documents: Document[]
): DocumentChecklistStatus {
  const appDocs = documents.filter((doc) => doc.applicationId === applicationId);

  const total = appDocs.length;
  const verified = appDocs.filter((doc) => doc.verified).length;
  const needingCorrection = appDocs.filter((doc) => doc.correctionNeeded).length;
  const pending = total - verified - needingCorrection;
  const percentComplete = total > 0 ? Math.round((verified / total) * 100) : 0;

  return {
    total,
    verified,
    needingCorrection,
    pending,
    percentComplete,
  };
}

/**
 * Get unique countries from officer's authorized applications
 */
export function getOfficerAuthorizedCountries(
  officerId: string,
  applications: Application[],
  grants: Grant[]
): string[] {
  const authorizedApps = filterApplicationsForOfficer(applications, officerId, grants);
  const countries = new Set(authorizedApps.map((app) => app.country));
  return Array.from(countries).sort();
}
