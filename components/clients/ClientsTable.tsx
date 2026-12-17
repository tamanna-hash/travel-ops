"use client";

import { ChevronRight } from "lucide-react";
import { ClientStatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState, SearchEmptyState } from "@/components/shared/EmptyState";
import type { Client } from "@/types";

interface ClientsTableProps {
  rows: Client[];
  selectedIds: Set<string>;
  onToggleRow: (id: string) => void;
  onToggleAll: () => void;
  onRowClick: (client: Client) => void;
  hasSearch: boolean;
  search: string;
}

export function ClientsTable({
  rows,
  selectedIds,
  onToggleRow,
  onToggleAll,
  onRowClick,
  hasSearch,
  search,
}: ClientsTableProps) {
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id));
  const someSelected = rows.some((r) => selectedIds.has(r.id)) && !allSelected;

  if (rows.length === 0) {
    return hasSearch ? (
      <SearchEmptyState query={search} />
    ) : (
      <EmptyState
        title="No clients found"
        description="Adjust your filters or add a new client to get started."
      />
    );
  }

  return (
    /* Horizontal scroll contained here — no page overflow */
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={onToggleAll}
                aria-label="Select all clients on this page"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">
              Client ID
            </th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700">Client Name</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 hidden md:table-cell">
              Email
            </th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 hidden lg:table-cell">
              Nationality
            </th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700 hidden lg:table-cell">
              Assigned Staff
            </th>
            <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
            <th className="w-10 px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((client) => {
            const isSelected = selectedIds.has(client.id);
            return (
              <tr
                key={client.id}
                className={`group cursor-pointer transition-colors ${
                  isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                }`}
                onClick={() => onRowClick(client)}
              >
                {/* Checkbox — stop propagation so click doesn't open panel */}
                <td
                  className="px-4 py-3"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleRow(client.id);
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleRow(client.id)}
                    aria-label={`Select ${client.name}`}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </td>

                {/* Client ID */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="font-mono text-xs text-blue-600 font-medium">
                    {client.clientCode}
                  </span>
                </td>

                {/* Name + email (stacked on mobile) */}
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{client.name}</div>
                  <div className="text-xs text-gray-500 md:hidden">{client.email}</div>
                </td>

                {/* Email — hidden on mobile (shown inline above) */}
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell max-w-[200px] truncate">
                  {client.email}
                </td>

                {/* Nationality */}
                <td className="px-4 py-3 text-gray-700 hidden lg:table-cell">
                  {client.nationality}
                </td>

                {/* Assigned Staff */}
                <td className="px-4 py-3 text-gray-700 hidden lg:table-cell">
                  {client.assignedStaff}
                </td>

                {/* Status badge */}
                <td className="px-4 py-3">
                  <ClientStatusBadge status={client.status} />
                </td>

                {/* Row arrow */}
                <td className="px-4 py-3">
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
