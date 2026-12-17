"use client";

import { Search, ChevronDown, X } from "lucide-react";
import type { ClientFilters, SortKey } from "@/lib/clients-data";
import { COUNTRY_OPTIONS, STAFF_OPTIONS } from "@/lib/clients-data";
import type { Country } from "@/types";

interface ClientFiltersBarProps {
  filters: ClientFilters;
  onChange: (next: Partial<ClientFilters>) => void;
  totalFiltered: number;
  totalAll: number;
}

export function ClientFiltersBar({
  filters,
  onChange,
  totalFiltered,
  totalAll,
}: ClientFiltersBarProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.country !== "all" ||
    filters.staff !== "all" ||
    filters.status !== "active";

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by Client ID, name, email, or passport…"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          aria-label="Search clients"
        />
        {filters.search && (
          <button
            onClick={() => onChange({ search: "" })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Country */}
        <FilterSelect
          label="Country"
          value={filters.country}
          onChange={(v) => onChange({ country: v as Country | "all" })}
          options={[
            { label: `All (${COUNTRY_OPTIONS.length})`, value: "all" },
            ...COUNTRY_OPTIONS.map((c) => ({ label: c, value: c })),
          ]}
        />

        {/* Staff */}
        <FilterSelect
          label="Staff"
          value={filters.staff}
          onChange={(v) => onChange({ staff: v })}
          options={[
            { label: "All", value: "all" },
            ...STAFF_OPTIONS.map((s) => ({ label: s, value: s })),
          ]}
        />

        {/* Status */}
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => onChange({ status: v as ClientFilters["status"] })}
          options={[
            { label: "All", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ]}
          highlight={filters.status === "active"}
        />

        {/* Sort */}
        <FilterSelect
          label="Sort"
          value={filters.sort}
          onChange={(v) => onChange({ sort: v as SortKey })}
          options={[
            { label: "Last Activity", value: "created-desc" },
            { label: "Oldest first", value: "created-asc" },
            { label: "Name A–Z", value: "name-asc" },
            { label: "Name Z–A", value: "name-desc" },
          ]}
          isSort
        />

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={() =>
              onChange({ search: "", country: "all", staff: "all", status: "all" })
            }
            className="text-xs text-blue-600 hover:text-blue-800 underline underline-offset-2"
          >
            Clear filters
          </button>
        )}

        {/* Result count */}
        <span className="ml-auto text-xs text-gray-500">
          {totalFiltered.toLocaleString()} of {totalAll.toLocaleString()} clients
        </span>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  highlight = false,
  isSort = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
  highlight?: boolean;
  isSort?: boolean;
}) {
  const isActive = value !== "all" && !isSort;

  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none pl-3 pr-7 py-1.5 text-xs font-medium border rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          isActive || highlight
            ? "border-blue-300 bg-blue-50 text-blue-700"
            : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
        }`}
        aria-label={`Filter by ${label}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {isSort && o.value === value ? `Sort: ${o.label}` : o.value === "all" ? `${label}: ${o.label}` : o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
    </div>
  );
}
