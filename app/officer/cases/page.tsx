"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { seedData } from "@/data/seed";
import { getActiveOfficerClient } from "@/lib/cookies";
import { getOfficerCaseQueue, getOfficerAuthorizedCountries } from "@/lib/officer-data";
import { useDemoStore, useHydration } from "@/store/demo";
import { Search, Filter } from "lucide-react";
import Link from "next/link";
import { OFFICER_ALISTAIR_ID } from "@/lib/constants";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function AuthorizedCasesPage() {
  return (
    <Suspense fallback={
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    }>
      <AuthorizedCasesContent />
    </Suspense>
  );
}

function AuthorizedCasesContent() {
  const searchParams = useSearchParams();
  const hydrated = useHydration();
  const [mounted, setMounted] = useState(false);
  const [officerId, setOfficerId] = useState<string>(OFFICER_ALISTAIR_ID);
  
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams?.get("status") || "all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");

  // Get store state for overrides
  const applicationStatuses = useDemoStore((state) => state.applicationStatuses);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setOfficerId(getActiveOfficerClient());
    }
  }, []);

  useEffect(() => {
    if (searchParams?.get("status")) {
      setStatusFilter(searchParams.get("status")!);
    }
    if (searchParams?.get("filter") === "corrections") {
      // This would need additional logic to show only apps with corrections
      // For now, just clear other filters
      setStatusFilter("all");
    }
  }, [searchParams]);

  if (!mounted || !hydrated) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const data = seedData();
  
  // Apply store overrides to applications
  const applications = data.applications.map((app) => ({
    ...app,
    status: applicationStatuses[app.id] || app.status,
  }));

  const officer = data.officers.find((o) => o.id === officerId);
  if (!officer) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Officer not found</h1>
      </div>
    );
  }

  // Get filtered cases
  const cases = getOfficerCaseQueue(
    officerId,
    applications,
    data.grants,
    {
      search,
      status: statusFilter,
      priority: priorityFilter,
      country: countryFilter,
    }
  );

  const authorizedCountries = getOfficerAuthorizedCountries(officerId, applications, data.grants);

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCountryFilter("all");
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Authorized Cases
        </h1>
        <p className="text-gray-600">
          Applications you have been granted access to review
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by app code or client name..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="officer-review">Officer Review</option>
            <option value="submitted">Submitted</option>
            <option value="processing">Processing</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="docs-pending">Docs Pending</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          {/* Country Filter */}
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Countries</option>
            {authorizedCountries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {(search || statusFilter !== "all" || priorityFilter !== "all" || countryFilter !== "all") && (
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {cases.length} application{cases.length !== 1 ? "s" : ""}
      </div>

      {/* Cases List */}
      {cases.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No cases found</h3>
          <p className="text-gray-600 mb-4">
            {search || statusFilter !== "all" || priorityFilter !== "all" || countryFilter !== "all"
              ? "Try adjusting your filters"
              : "No applications have been assigned to you yet"}
          </p>
          {(search || statusFilter !== "all" || priorityFilter !== "all" || countryFilter !== "all") && (
            <button
              onClick={handleClearFilters}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((app) => {
            const priorityColors = {
              urgent: "text-red-600 bg-red-50",
              high: "text-orange-600 bg-orange-50",
              normal: "text-blue-600 bg-blue-50",
              low: "text-gray-600 bg-gray-50",
            };

            const dueDate = new Date(app.dueDate);
            const today = new Date("2026-12-07");
            const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

            return (
              <Link
                key={app.id}
                href={`/officer/applications/${app.id}`}
                className="block bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="font-semibold text-gray-900">{app.appCode}</div>
                      <StatusBadge status={app.status} />
                      <div className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[app.priority]}`}>
                        {app.priority.toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-900 font-medium mb-1">{app.clientName}</div>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                      <span>{app.country}</span>
                      <span>•</span>
                      <span>{app.visaCategory}</span>
                      {app.assignedOfficer && (
                        <>
                          <span>•</span>
                          <span>{app.assignedOfficer}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className={`text-sm font-medium ${
                      daysUntilDue < 0 ? "text-red-600" :
                      daysUntilDue <= 3 ? "text-orange-600" :
                      "text-gray-700"
                    }`}>
                      {daysUntilDue < 0 ? "Overdue" : daysUntilDue === 0 ? "Due today" : `${daysUntilDue}d`}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(app.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
