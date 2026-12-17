"use client";

import { Clock, CheckCircle, AlertCircle, User, FileText } from "lucide-react";
import { format } from "date-fns";
import type { Application } from "@/types";

interface TimelineItem {
  id: string;
  type: "created" | "submitted" | "approved" | "officer-assigned" | "correction-requested";
  title: string;
  description?: string;
  timestamp: string;
  user?: string;
}

interface ApplicationTimelineProps {
  application: Application;
  correctionRequest?: { reason: string; requestedBy: string; requestedAt: string };
}

export function ApplicationTimeline({
  application,
  correctionRequest,
}: ApplicationTimelineProps) {
  // Build timeline from application data
  const timeline: TimelineItem[] = [];

  // Created
  timeline.push({
    id: "created",
    type: "created",
    title: "Application Created",
    description: `${application.clientName} submitted ${application.visaCategory} application`,
    timestamp: application.createdAt,
  });

  // Officer assigned (if exists)
  if (application.assignedOfficer) {
    timeline.push({
      id: "officer-assigned",
      type: "officer-assigned",
      title: "Officer Assigned",
      description: `Assigned to ${application.assignedOfficer}`,
      timestamp: application.createdAt, // In real app would have separate timestamp
      user: application.assignedOfficer,
    });
  }

  // Correction requested (if exists)
  if (correctionRequest) {
    timeline.push({
      id: "correction-requested",
      type: "correction-requested",
      title: "Correction Requested",
      description: correctionRequest.reason,
      timestamp: correctionRequest.requestedAt,
      user: correctionRequest.requestedBy,
    });
  }

  // Submitted (if exists)
  if (application.submittedAt) {
    timeline.push({
      id: "submitted",
      type: "submitted",
      title: "Application Submitted",
      description: "Submitted to immigration authorities",
      timestamp: application.submittedAt,
    });
  }

  // Approved (if exists)
  if (application.approvedAt) {
    timeline.push({
      id: "approved",
      type: "approved",
      title: "Application Approved",
      description: "Visa approved by authorities",
      timestamp: application.approvedAt,
    });
  }

  // Sort by timestamp descending (newest first)
  timeline.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Processing History</h3>

      {timeline.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No timeline events yet</p>
      ) : (
        <div className="space-y-4">
          {timeline.map((item, idx) => (
            <TimelineItemComponent
              key={item.id}
              item={item}
              isFirst={idx === 0}
              isLast={idx === timeline.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TimelineItemComponent({
  item,
  isLast,
}: {
  item: TimelineItem;
  isFirst: boolean;
  isLast: boolean;
}) {
  const icon = getIcon(item.type);
  const iconBg = getIconBg(item.type);

  return (
    <div className="flex gap-3">
      {/* Icon */}
      <div className="relative flex-shrink-0">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center ${iconBg}`}
        >
          {icon}
        </div>
        {/* Vertical line */}
        {!isLast && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-gray-200" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-medium text-gray-900">{item.title}</h4>
            {item.description && (
              <p className="text-sm text-gray-600 mt-0.5">{item.description}</p>
            )}
            {item.user && (
              <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                <User className="w-3 h-3" />
                {item.user}
              </div>
            )}
          </div>
          <span className="text-xs text-gray-500 whitespace-nowrap">
            {format(new Date(item.timestamp), "MMM d, h:mm a")}
          </span>
        </div>
      </div>
    </div>
  );
}

function getIcon(type: TimelineItem["type"]) {
  switch (type) {
    case "created":
      return <FileText className="w-4 h-4 text-blue-600" />;
    case "submitted":
      return <Clock className="w-4 h-4 text-cyan-600" />;
    case "approved":
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case "officer-assigned":
      return <User className="w-4 h-4 text-purple-600" />;
    case "correction-requested":
      return <AlertCircle className="w-4 h-4 text-orange-600" />;
    default:
      return <Clock className="w-4 h-4 text-gray-600" />;
  }
}

function getIconBg(type: TimelineItem["type"]) {
  switch (type) {
    case "created":
      return "bg-blue-50";
    case "submitted":
      return "bg-cyan-50";
    case "approved":
      return "bg-green-50";
    case "officer-assigned":
      return "bg-purple-50";
    case "correction-requested":
      return "bg-orange-50";
    default:
      return "bg-gray-50";
  }
}
