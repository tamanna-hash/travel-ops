"use client";

import Link from "next/link";
import { Calendar, User, Flag } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchEmptyState } from "@/components/shared/EmptyState";
import type { Application } from "@/types";
import { PRIORITY_CONFIG } from "@/lib/constants";
import { format } from "date-fns";

interface ApplicationsTableProps {
  applications: Application[];
  isFiltered: boolean;
}

export function ApplicationsTable({
  applications,
  isFiltered,
}: ApplicationsTableProps) {
  if (applications.length === 0) {
    if (isFiltered) {
      return <SearchEmptyState query="" />;
    }

    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          No applications yet
        </h3>
        <p className="text-sm text-gray-600">
          Applications will appear here once clients submit visa requests
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Application
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Client
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Country
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Priority
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Officer
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Due Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {applications.map((app) => (
              <tr
                key={app.id}
                className="hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/applications/${app.id}`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {app.appCode}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm text-gray-900">{app.clientName}</div>
                  <div className="text-xs text-gray-500">{app.visaCategory}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700">{app.country}</span>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={app.status} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={app.priority} />
                </td>
                <td className="px-4 py-3">
                  {app.assignedOfficer ? (
                    <div className="flex items-center gap-1.5 text-sm text-gray-700">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      {app.assignedOfficer}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 text-sm text-gray-700">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {format(new Date(app.dueDate), "MMM d, yyyy")}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-200">
        {applications.map((app) => (
          <Link
            key={app.id}
            href={`/applications/${app.id}`}
            className="block p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-sm font-medium text-blue-600 mb-1">
                  {app.appCode}
                </div>
                <div className="text-sm text-gray-900">{app.clientName}</div>
              </div>
              <StatusBadge status={app.status} size="sm" />
            </div>

            <div className="text-xs text-gray-600 mb-2">{app.visaCategory}</div>

            <div className="flex items-center gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <Flag className="w-3 h-3" />
                {app.country}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(app.dueDate), "MMM d")}
              </span>
              {app.assignedOfficer && (
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {app.assignedOfficer}
                </span>
              )}
            </div>

            <div className="mt-2">
              <PriorityBadge priority={app.priority} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: Application["priority"] }) {
  const config = PRIORITY_CONFIG.find((p) => p.value === priority);
  if (!config) return null;

  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium"
      style={{ color: config.color }}
    >
      <Flag className="w-3 h-3" />
      {config.label}
    </span>
  );
}
