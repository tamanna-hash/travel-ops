/**
 * Applications data layer - filtering, sorting, pagination
 */

import { getAllApplications } from "@/data/seed";
import type { Application, Status, Priority, Country } from "@/types";

export const PAGE_SIZE = 10;

export type ApplicationSortKey = "created" | "dueDate" | "status" | "priority";

export interface ApplicationFilters {
  search: string;
  country: Country | "all";
  priority: Priority | "all";
  status: Status | "all";
  sort: ApplicationSortKey;
}

export const DEFAULT_FILTERS: ApplicationFilters = {
  search: "",
  country: "all",
  priority: "all",
  status: "all",
  sort: "created",
};

export const COUNTRY_OPTIONS: Array<{ value: Country | "all"; label: string }> = [
  { value: "all", label: "All Countries" },
  { value: "UK", label: "United Kingdom" },
  { value: "Canada", label: "Canada" },
  { value: "Germany", label: "Germany" },
  { value: "France", label: "France" },
  { value: "Australia", label: "Australia" },
];

export const PRIORITY_OPTIONS: Array<{ value: Priority | "all"; label: string }> = [
  { value: "all", label: "All Priorities" },
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export const STATUS_OPTIONS: Array<{ value: Status | "all"; label: string }> = [
  { value: "all", label: "All Statuses" },
  { value: "docs-pending", label: "Documents Pending" },
  { value: "verification", label: "Verification" },
  { value: "officer-review", label: "Officer Review" },
  { value: "submitted", label: "Submitted" },
  { value: "processing", label: "Processing" },
];

/**
 * Merge seed data with store overrides for status and officer assignments
 */
export function getMergedApplications(
  statusOverrides: Record<string, Status>,
  officerOverrides: Record<string, string>
): Application[] {
  const all = getAllApplications();
  
  return all.map((app) => ({
    ...app,
    status: statusOverrides[app.id] ?? app.status,
    assignedOfficer: officerOverrides[app.id] ?? app.assignedOfficer,
  }));
}

/**
 * Filter applications by search, country, priority, status
 */
export function filterApplications(
  applications: Application[],
  filters: ApplicationFilters
): Application[] {
  let filtered = applications;

  // Search: matches app code or client name
  if (filters.search) {
    const query = filters.search.toLowerCase();
    filtered = filtered.filter(
      (app) =>
        app.appCode.toLowerCase().includes(query) ||
        app.clientName.toLowerCase().includes(query)
    );
  }

  // Country filter
  if (filters.country !== "all") {
    filtered = filtered.filter((app) => app.country === filters.country);
  }

  // Priority filter
  if (filters.priority !== "all") {
    filtered = filtered.filter((app) => app.priority === filters.priority);
  }

  // Status filter
  if (filters.status !== "all") {
    filtered = filtered.filter((app) => app.status === filters.status);
  }

  return filtered;
}

/**
 * Sort applications by key
 */
export function sortApplications(
  applications: Application[],
  sortKey: ApplicationSortKey
): Application[] {
  const sorted = [...applications];

  switch (sortKey) {
    case "created":
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case "dueDate":
      sorted.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      break;
    case "status":
      // Sort by status order from STATUS_CONFIG
      sorted.sort((a, b) => {
        const orderA = getStatusOrder(a.status);
        const orderB = getStatusOrder(b.status);
        return orderA - orderB;
      });
      break;
    case "priority":
      // urgent > high > normal > low
      sorted.sort((a, b) => {
        const orderA = getPriorityOrder(a.priority);
        const orderB = getPriorityOrder(b.priority);
        return orderA - orderB;
      });
      break;
  }

  return sorted;
}

function getStatusOrder(status: Status): number {
  const order: Record<Status, number> = {
    "inquiry": 1,
    "docs-pending": 2,
    "verification": 3,
    "officer-review": 4,
    "submitted": 5,
    "processing": 6,
    "approved": 7,
    "rejected": 8,
    "cancelled": 9,
  };
  return order[status] ?? 999;
}

function getPriorityOrder(priority: Priority): number {
  const order: Record<Priority, number> = {
    "urgent": 1,
    "high": 2,
    "normal": 3,
    "low": 4,
  };
  return order[priority] ?? 999;
}

/**
 * Paginate applications
 */
export function paginateApplications(
  applications: Application[],
  page: number
): {
  rows: Application[];
  totalPages: number;
  total: number;
} {
  const total = applications.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const startIdx = (page - 1) * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;
  const rows = applications.slice(startIdx, endIdx);

  return { rows, totalPages, total };
}

/**
 * Get a single application by ID (with store overrides)
 */
export function getApplicationById(
  appId: string,
  statusOverrides: Record<string, Status>,
  officerOverrides: Record<string, string>
): Application | null {
  const all = getMergedApplications(statusOverrides, officerOverrides);
  return all.find((app) => app.id === appId) ?? null;
}
