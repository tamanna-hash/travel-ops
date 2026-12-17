"use client";

import { Search, X } from "lucide-react";
import {
  COUNTRY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  type ApplicationFilters,
} from "@/lib/applications-data";

interface ApplicationFiltersBarProps {
  filters: ApplicationFilters;
  onFilterChange: (filters: Partial<ApplicationFilters>) => void;
  onClear: () => void;
  resultCount: number;
}

export function ApplicationFiltersBar({
  filters,
  onFilterChange,
  onClear,
  resultCount,
}: ApplicationFiltersBarProps) {
  const hasActiveFilters =
    filters.search ||
    filters.country !== "all" ||
    filters.priority !== "all" ||
    filters.status !== "all";

  return (
    <div className="bg-white border-b border-gray-200 p-4 space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by application code or client name..."
          value={filters.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Filter Selects */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Country */}
        <select
          value={filters.country}
          onChange={(e) => onFilterChange({ country: e.target.value as typeof filters.country })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {COUNTRY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          value={filters.priority}
          onChange={(e) => onFilterChange({ priority: e.target.value as typeof filters.priority })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value as typeof filters.status })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={filters.sort}
          onChange={(e) => onFilterChange({ sort: e.target.value as typeof filters.sort })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="created">Sort: Newest First</option>
          <option value="dueDate">Sort: Due Date</option>
          <option value="status">Sort: Status</option>
          <option value="priority">Sort: Priority</option>
        </select>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
            Clear Filters
          </button>
        )}

        {/* Result Count */}
        <div className="ml-auto text-sm text-gray-600">
          {resultCount} {resultCount === 1 ? "application" : "applications"}
        </div>
      </div>
    </div>
  );
}
