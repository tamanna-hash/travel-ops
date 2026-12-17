"use client";

import { useState } from "react";
import { CheckCircle, XCircle, AlertCircle, FileText, Calendar, User, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ApproveModal, RejectModal, RequestCorrectionModal } from "./ReviewActionModals";
import type { Application, Document } from "@/types";
import { getDocumentChecklistStatus } from "@/lib/officer-data";

interface ApplicationReviewProps {
  application: Application;
  documents: Document[];
  officerName: string;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onRequestCorrection: (reason: string) => void;
}

export function ApplicationReview({
  application,
  documents,
  onApprove,
  onReject,
  onRequestCorrection,
}: ApplicationReviewProps) {
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);

  const checklistStatus = getDocumentChecklistStatus(application.id, documents);
  const isReviewable = application.status === "officer-review" || application.status === "submitted";

  return (
    <div className="space-y-6">
      {/* Application Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{application.appCode}</h2>
            <StatusBadge status={application.status} />
          </div>
          <div className={`px-3 py-1 rounded-lg text-sm font-medium ${
            application.priority === "urgent" ? "bg-red-100 text-red-700" :
            application.priority === "high" ? "bg-orange-100 text-orange-700" :
            application.priority === "normal" ? "bg-blue-100 text-blue-700" :
            "bg-gray-100 text-gray-700"
          }`}>
            {application.priority.toUpperCase()} PRIORITY
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="text-sm text-gray-600">Client</div>
              <div className="font-medium text-gray-900">{application.clientName}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="text-sm text-gray-600">Destination</div>
              <div className="font-medium text-gray-900">{application.country}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="text-sm text-gray-600">Visa Category</div>
              <div className="font-medium text-gray-900">{application.visaCategory}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="text-sm text-gray-600">Due Date</div>
              <div className="font-medium text-gray-900">
                {new Date(application.dueDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Checklist */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Document Verification Checklist</h3>
          <div className="text-sm text-gray-600">
            {checklistStatus.verified} of {checklistStatus.total} verified
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-gray-900">{checklistStatus.percentComplete}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${checklistStatus.percentComplete}%` }}
            />
          </div>
        </div>

        {/* Document List */}
        <div className="space-y-3">
          {documents.length === 0 ? (
            <p className="text-gray-500 text-sm">No documents uploaded yet</p>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  doc.verified
                    ? "bg-green-50 border-green-200"
                    : doc.correctionNeeded
                    ? "bg-orange-50 border-orange-200"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                {doc.verified ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : doc.correctionNeeded ? (
                  <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <FileText className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{doc.name}</div>
                  <div className="text-sm text-gray-600 capitalize">{doc.type.replace("-", " ")}</div>
                  {doc.verified && doc.verifiedBy && (
                    <div className="text-xs text-green-700 mt-1">
                      Verified by {doc.verifiedBy}
                    </div>
                  )}
                  {doc.correctionNeeded && doc.correctionReason && (
                    <div className="text-xs text-orange-700 mt-1">
                      ⚠ {doc.correctionReason}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {checklistStatus.needingCorrection > 0 && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
              <div>
                <div className="font-medium text-orange-900">Corrections Needed</div>
                <div className="text-sm text-orange-700">
                  {checklistStatus.needingCorrection} document{checklistStatus.needingCorrection !== 1 ? "s" : ""} require{checklistStatus.needingCorrection === 1 ? "s" : ""} attention
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Document Preview Placeholder */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Preview</h3>
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">Secure Officer Document Preview</p>
          <p className="text-sm text-gray-500">
            Frontend demo mode: Document preview would display here in production
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Actual implementation requires backend integration with secure document storage
          </p>
        </div>
      </div>

      {/* Internal Officer Comment */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Internal Officer Comment</h3>
        <p className="text-sm text-gray-600 mb-3">
          Page is in the bank launch stage
        </p>
        <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded p-3">
          Internal officer comment from Meridian staff
        </div>
      </div>

      {/* Review Actions */}
      {isReviewable && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Actions</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setApproveModalOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <CheckCircle className="w-5 h-5" />
              Approve
            </button>
            <button
              onClick={() => setCorrectionModalOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              <AlertCircle className="w-5 h-5" />
              Request Correction
            </button>
            <button
              onClick={() => setRejectModalOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              <XCircle className="w-5 h-5" />
              Reject
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">
            All actions are simulated in this frontend demo and update local state only
          </p>
        </div>
      )}

      {!isReviewable && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-gray-600">
            This application is currently in <StatusBadge status={application.status} /> status
            and cannot be reviewed at this time.
          </p>
        </div>
      )}

      {/* Modals */}
      <ApproveModal
        isOpen={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        onConfirm={onApprove}
        appCode={application.appCode}
        clientName={application.clientName}
      />

      <RejectModal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        onConfirm={onReject}
        appCode={application.appCode}
        clientName={application.clientName}
      />

      <RequestCorrectionModal
        isOpen={correctionModalOpen}
        onClose={() => setCorrectionModalOpen(false)}
        onConfirm={onRequestCorrection}
        appCode={application.appCode}
        clientName={application.clientName}
      />
    </div>
  );
}
