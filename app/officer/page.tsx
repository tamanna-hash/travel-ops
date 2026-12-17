"use client";

import { useEffect, useState } from "react";
import { seedData } from "@/data/seed";
import { getActiveOfficerClient } from "@/lib/cookies";
import { getOfficerDashboardMetrics, getOfficerUpcomingDeadlines } from "@/lib/officer-data";
import { useDemoStore, useHydration } from "@/store/demo";
import { Clock, FileText, AlertCircle } from "lucide-react";
import Link from "next/link";
import { OFFICER_ALISTAIR_ID, OFFICER_WEBER_ID } from "@/lib/constants";

export default function OfficerDashboard() {
  const hydrated = useHydration();
  const [mounted, setMounted] = useState(false);
  const [officerId, setOfficerId] = useState<string>(OFFICER_ALISTAIR_ID);

  // Get store state for overrides
  const applicationStatuses = useDemoStore((state) => state.applicationStatuses);
  const correctionRequests = useDemoStore((state) => state.correctionRequests);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setOfficerId(getActiveOfficerClient());
    }
  }, []);

  if (!mounted || !hydrated) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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

  // Apply correction requests to documents
  const documents = data.documents.map((doc) => {
    const corrReq = correctionRequests[doc.applicationId];
    if (corrReq) {
      return { ...doc, correctionNeeded: true, correctionReason: corrReq.reason };
    }
    return doc;
  });

  const officer = data.officers.find((o) => o.id === officerId);
  if (!officer) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Officer not found</h1>
      </div>
    );
  }

  const metrics = getOfficerDashboardMetrics(officerId, applications, documents, data.grants);
  const deadlines = getOfficerUpcomingDeadlines(officerId, applications, data.grants, 4);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Welcome, {officer.name}
        </h1>
        <p className="text-gray-600">
          Country Processing Officer • {officer.countries.join(", ")}
        </p>
        
        {/* Demo officer switcher */}
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="text-gray-500">Demo Officer:</span>
          <select
            value={officerId}
            onChange={(e) => {
              const newId = e.target.value;
              setOfficerId(newId);
              if (typeof window !== "undefined") {
                document.cookie = `travelops-active-officer=${newId}; path=/; max-age=${60 * 60 * 24 * 365}`;
              }
            }}
            className="border border-gray-300 rounded px-2 py-1"
          >
            <option value={OFFICER_ALISTAIR_ID}>Alistair Sterling (UK)</option>
            <option value={OFFICER_WEBER_ID}>Dr. Lukas Weber (Germany)</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <KPICard
          label="Assigned Applications"
          value={metrics.assignedCount}
          icon={<FileText className="w-5 h-5 text-blue-600" />}
          color="blue"
        />
        <KPICard
          label="Pending Review"
          value={metrics.pendingReviewCount}
          icon={<AlertCircle className="w-5 h-5 text-purple-600" />}
          color="purple"
        />
        <KPICard
          label="Correction Requests"
          value={metrics.correctionRequestsCount}
          icon={<AlertCircle className="w-5 h-5 text-orange-600" />}
          color="orange"
        />
        <KPICard
          label="Upcoming Deadlines"
          value={metrics.upcomingDeadlinesCount}
          icon={<Clock className="w-5 h-5 text-red-600" />}
          color="red"
          subtitle="Within 72 hours"
        />
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-600" />
            Upcoming Deadlines
          </h2>
          {deadlines.length === 0 ? (
            <p className="text-gray-500 text-sm">No upcoming deadlines</p>
          ) : (
            <div className="space-y-3">
              {deadlines.map(({ application, hoursUntilDue }) => {
                const daysUntilDue = Math.floor(hoursUntilDue / 24);
                const remainingHours = Math.floor(hoursUntilDue % 24);
                
                return (
                  <Link
                    key={application.id}
                    href={`/officer/applications/${application.id}`}
                    className="block p-3 border border-gray-200 rounded hover:border-blue-300 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{application.appCode}</div>
                        <div className="text-sm text-gray-600">{application.clientName}</div>
                        <div className="text-sm text-gray-500 mt-1">
                          {application.country} • {application.visaCategory}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${
                          hoursUntilDue < 24 ? "text-red-600" : 
                          hoursUntilDue < 48 ? "text-orange-600" : 
                          "text-gray-700"
                        }`}>
                          {daysUntilDue > 0 ? `${daysUntilDue}d ${remainingHours}h` : `${remainingHours}h`}
                        </div>
                        <div className="text-xs text-gray-500">remaining</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/officer/cases"
              className="block p-4 border border-gray-200 rounded hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <div className="font-medium text-gray-900 mb-1">View Authorized Cases</div>
              <div className="text-sm text-gray-600">
                Review and process your assigned applications
              </div>
            </Link>
            
            <div className="p-4 border border-gray-200 rounded bg-gray-50">
              <div className="font-medium text-gray-900 mb-1">Document Reviews</div>
              <div className="text-sm text-gray-600 mb-2">
                {metrics.correctionRequestsCount} documents need attention
              </div>
              <Link
                href="/officer/cases?filter=corrections"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Review now →
              </Link>
            </div>

            <div className="p-4 border border-gray-200 rounded bg-gray-50">
              <div className="font-medium text-gray-900 mb-1">Pending Reviews</div>
              <div className="text-sm text-gray-600 mb-2">
                {metrics.pendingReviewCount} applications awaiting officer review
              </div>
              <Link
                href="/officer/cases?status=officer-review"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Start reviewing →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Application Status Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(metrics.statusBreakdown)
            .filter(([, count]) => count > 0)
            .map(([status, count]) => {
              const statusConfig = {
                "officer-review": { label: "Officer Review", color: "text-purple-700", bg: "bg-purple-50" },
                "submitted": { label: "Submitted", color: "text-blue-700", bg: "bg-blue-50" },
                "processing": { label: "Processing", color: "text-cyan-700", bg: "bg-cyan-50" },
                "approved": { label: "Approved", color: "text-green-700", bg: "bg-green-50" },
                "rejected": { label: "Rejected", color: "text-red-700", bg: "bg-red-50" },
                "docs-pending": { label: "Docs Pending", color: "text-orange-700", bg: "bg-orange-50" },
                "verification": { label: "Verification", color: "text-blue-700", bg: "bg-blue-50" },
              }[status] || { label: status, color: "text-gray-700", bg: "bg-gray-50" };

              return (
                <div key={status} className={`p-4 rounded-lg ${statusConfig.bg}`}>
                  <div className={`text-2xl font-bold ${statusConfig.color}`}>{count}</div>
                  <div className="text-sm text-gray-600 mt-1">{statusConfig.label}</div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

interface KPICardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "purple" | "orange" | "red";
  subtitle?: string;
}

function KPICard({ label, value, icon, color, subtitle }: KPICardProps) {
  const bgColors = {
    blue: "bg-blue-50",
    purple: "bg-purple-50",
    orange: "bg-orange-50",
    red: "bg-red-50",
  };

  return (
    <div className={`${bgColors[color]} border border-gray-200 rounded-lg p-6`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium text-gray-600">{label}</div>
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );
}
