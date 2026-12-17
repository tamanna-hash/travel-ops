/**
 * Clients data layer
 * Merges deterministic seed data with Zustand store mutations.
 * All filtering, sorting, and pagination live here so components stay thin.
 */

import { seedData } from "@/data/seed";
import type { Client, Country } from "@/types";

// Seed clients — generated once at module level (server-safe, deterministic)
const { clients: SEED_CLIENTS } = seedData();

export const STAFF_OPTIONS = ["Sarah Jenkins", "Marcus Vance", "David Kim", "Olivia Chen"] as const;

export const COUNTRY_OPTIONS: Country[] = [
  "UK", "Canada", "Germany", "France", "Australia",
  "UAE", "Sweden", "Japan", "Nigeria", "Chile",
];

export type SortKey = "name-asc" | "name-desc" | "created-desc" | "created-asc";

export interface ClientFilters {
  search: string;
  country: Country | "all";
  staff: string | "all";
  status: "active" | "inactive" | "all";
  sort: SortKey;
}

export const DEFAULT_FILTERS: ClientFilters = {
  search: "",
  country: "all",
  staff: "all",
  status: "active",    // Design defaults to Status: Active
  sort: "created-desc",
};

export const PAGE_SIZE = 10;

/** Merge seed clients with store mutations (added clients + status overrides). */
export function getMergedClients(
  addedClients: Client[],
  statusOverrides: Record<string, "active" | "inactive">
): Client[] {
  const base = SEED_CLIENTS.map((c) =>
    statusOverrides[c.id] ? { ...c, status: statusOverrides[c.id] } : c
  );
  // New clients prepend; apply overrides to them too
  const added = addedClients.map((c) =>
    statusOverrides[c.id] ? { ...c, status: statusOverrides[c.id] } : c
  );
  return [...added, ...base];
}

/** Apply all filters + sort to a client list. Returns filtered list (pre-pagination). */
export function filterClients(clients: Client[], filters: ClientFilters): Client[] {
  let result = clients;

  // Search: matches name, email, clientCode, passportNumber
  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.clientCode.toLowerCase().includes(q) ||
        c.passportNumber.toLowerCase().includes(q)
    );
  }

  // Country filter
  if (filters.country !== "all") {
    result = result.filter((c) => c.nationality === filters.country);
  }

  // Staff filter
  if (filters.staff !== "all") {
    result = result.filter((c) => c.assignedStaff === filters.staff);
  }

  // Status filter
  if (filters.status !== "all") {
    result = result.filter((c) => c.status === filters.status);
  }

  // Sort
  result = [...result].sort((a, b) => {
    switch (filters.sort) {
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "name-desc":
        return b.name.localeCompare(a.name);
      case "created-asc":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "created-desc":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return result;
}

/** Slice a filtered list for the current page. */
export function paginateClients(
  clients: Client[],
  page: number
): { rows: Client[]; totalPages: number; total: number } {
  const total = clients.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = clients.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  return { rows, totalPages, total };
}

/** Look up a single client by id across seed + added. */
export function getClientById(
  id: string,
  addedClients: Client[],
  statusOverrides: Record<string, "active" | "inactive">
): Client | undefined {
  const all = getMergedClients(addedClients, statusOverrides);
  return all.find((c) => c.id === id);
}
