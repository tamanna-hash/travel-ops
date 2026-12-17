"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { ApplicationFiltersBar } from "@/components/applications/ApplicationFiltersBar";
import { ApplicationsTable } from "@/components/applications/ApplicationsTable";
import { Pagination } from "@/components/clients/Pagination";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { useDemoStore } from "@/store/demo";
import {
  getMergedApplications,
  filterApplications,
  sortApplications,
  paginateApplications,
  DEFAULT_FILTERS,
  type ApplicationFilters,
} from "@/lib/applications-data";

export default function ApplicationsPage() {
  // Hydration guard
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Store
  const statusOverrides = useDemoStore((s) => s.applicationStatuses);
  const officerOverrides = useDemoStore((s) => s.applicationOfficers);

  // Filters & pagination
  const [filters, setFilters] = useState<ApplicationFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  // Reset page when filters change
  const handleFilterChange = useCallback((next: Partial<ApplicationFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  // Derived data
  const allApplications = useMemo(
    () => getMergedApplications(statusOverrides, officerOverrides),
    [statusOverrides, officerOverrides]
  );

  const filtered = useMemo(
    () => filterApplications(allApplications, filters),
    [allApplications, filters]
  );

  const sorted = useMemo(
    () => sortApplications(filtered, filters.sort),
    [filtered, filters.sort]
  );

  const { rows, totalPages, total } = useMemo(
    () => paginateApplications(sorted, page),
    [sorted, page]
  );

  const isFiltered =
    !!filters.search ||
    filters.country !== "all" ||
    filters.priority !== "all" ||
    filters.status !== "all";

  // Loading skeleton
  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="h-7 w-56 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-96 bg-gray-100 rounded animate-pulse" />
        </div>
        <TableSkeleton rows={10} cols={7} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Visa Applications
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Track multi-country visa pipelines, verify document submissions, and
            manage country officer assignments
          </p>
        </div>

        <button
          onClick={() =>
            toast.info("Create Application — demo mode", {
              description: "Use this button to open the new application form in production",
            })
          }
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium self-start"
        >
          <FileText className="w-4 h-4" />
          Create Application
        </button>
      </div>

      {/* Filters Bar */}
      <ApplicationFiltersBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
        resultCount={total}
      />

      {/* Table */}
      <div className="mt-4">
        <ApplicationsTable applications={rows} isFiltered={isFiltered} />
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
