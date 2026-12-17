"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Calendar, Flag, User } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { StatusStepper } from "./StatusStepper";
import { DocumentChecklist, getMockDocuments } from "./DocumentChecklist";
import { ApplicationTimeline } from "./ApplicationTimeline";
import { RequestCorrectionModal } from "./RequestCorrectionModal";
import { AssignOfficerModal } from "./AssignOfficerModal";
import { AdvanceStatusModal } from "./AdvanceStatusModal";
import { useDemoStore } from "@/store/demo";
import { PRIORITY_CONFIG } from "@/lib/constants";
import type { Application, Status } from "@/types";
import { format } from "date-fns";

interface ApplicationDetailViewProps {
  application: Application;
}

export function ApplicationDetailView({
  application: initialApplication,
}: ApplicationDetailViewProps) {
  // Store
  const statusOverrides = useDemoStore((s) => s.applicationStatuses);
  const officerOverrides = useDemoStore((s) => s.applicationOfficers);
  const correctionRequests = useDemoStore((s) => s.correctionRequests);
  const updateStatus = useDemoStore((s) => s.updateApplicationStatus);
  const assignOfficer = useDemoStore((s) => s.assignOfficer);
  const requestCorrection = useDemoStore((s) => s.requestCorrection);

  // Apply overrides
  const application: Application = {
    ...initialApplication,
    status: statusOverrides[initialApplication.id] ?? initialApplication.status,
    assignedOfficer:
      officerOverrides[initialApplication.id] ?? initialApplication.assignedOfficer,
  };

  const correctionRequest = correctionRequests[application.id];

  // Modal states
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [assignOfficerModalOpen, setAssignOfficerModalOpen] = useState(false);
  const [advanceStatusModalOpen, setAdvanceStatusModalOpen] = useState(false);

  // Actions
  const handleRequestCorrection = (reason: string) => {
    requestCorrection(application.id, reason, "Current User");
    toast.success("Correction requested successfully");
  };

  const handleAssignOfficer = (officerName: string) => {
    assignOfficer(application.id, officerName);
    toast.success(`Assigned to ${officerName}`);
  };

  const handleAdvanceStatus = (newStatus: Status) => {
    updateStatus(application.id, newStatus);
    const statusLabel =
      newStatus.charAt(0).toUpperCase() +
      newStatus.slice(1).replace("-", " ");
    toast.success(`Status updated to ${statusLabel}`);
  };

  const priorityConfig = PRIORITY_CONFIG.find((p) => p.value === application.priority);
  const mockDocuments = getMockDocuments(application.id);

  return (
    <>
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <Link
          href="/applications"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Applications
        </Link>

        {/* Header */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            {/* Left: Title & Meta */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-semibold text-gray-900">
                  {application.appCode}
                </h1>
                <StatusBadge status={application.status} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  <span className="font-medium">{application.clientName}</span>
                </div>
                <div className="text-sm text-gray-600">{application.visaCategory}</div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <Flag className="w-4 h-4" />
                    {application.country}
                  </span>
                  <span
                    className="flex items-center gap-1.5 font-medium"
                    style={{ color: priorityConfig?.color }}
                  >
                    <Flag className="w-4 h-4" />
                    {priorityConfig?.label}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Due {format(new Date(application.dueDate), "MMM d, yyyy")}
                  </span>
                  {application.assignedOfficer && (
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      {application.assignedOfficer}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => setCorrectionModalOpen(true)}
                className="px-4 py-2 text-sm font-medium text-orange-700 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
              >
                Request Correction
              </button>
              <button
                onClick={() => setAssignOfficerModalOpen(true)}
                className="px-4 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
              >
                Assign Officer
              </button>
              <button
                onClick={() => setAdvanceStatusModalOpen(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Advance Status
              </button>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Stepper & Documents */}
          <div className="lg:col-span-2 space-y-6">
            <StatusStepper currentStatus={application.status} />
            <DocumentChecklist documents={mockDocuments} />
          </div>

          {/* Right Column: Timeline */}
          <div>
            <ApplicationTimeline
              application={application}
              correctionRequest={correctionRequest}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <RequestCorrectionModal
        application={application}
        open={correctionModalOpen}
        onClose={() => setCorrectionModalOpen(false)}
        onSubmit={handleRequestCorrection}
      />

      <AssignOfficerModal
        application={application}
        open={assignOfficerModalOpen}
        onClose={() => setAssignOfficerModalOpen(false)}
        onSubmit={handleAssignOfficer}
      />

      <AdvanceStatusModal
        application={application}
        open={advanceStatusModalOpen}
        onClose={() => setAdvanceStatusModalOpen(false)}
        onSubmit={handleAdvanceStatus}
      />
    </>
  );
}
