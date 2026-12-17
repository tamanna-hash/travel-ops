"use client";

import { CheckCircle, XCircle, Clock, FileText } from "lucide-react";

interface DocumentItem {
  id: string;
  name: string;
  status: "verified" | "pending" | "correction-needed" | "missing";
  verifiedBy?: string;
  verifiedAt?: string;
  correctionReason?: string;
}

interface DocumentChecklistProps {
  documents: DocumentItem[];
}

export function DocumentChecklist({ documents }: DocumentChecklistProps) {
  const verified = documents.filter((d) => d.status === "verified").length;
  const total = documents.length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">
          Document Checklist ({verified}/{total} Verified)
        </h3>
        <div className="text-xs text-gray-500">
          {verified === total ? (
            <span className="text-green-600 font-medium">✓ All verified</span>
          ) : (
            <span>
              {total - verified} remaining
            </span>
          )}
        </div>
      </div>

      {documents.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No documents uploaded yet</p>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <DocumentItem key={doc.id} document={doc} />
          ))}
        </div>
      )}
    </div>
  );
}

function DocumentItem({ document }: { document: DocumentItem }) {
  const icon = getIcon(document.status);
  const textColor = getTextColor(document.status);

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
      {/* Status Icon */}
      <div className="flex-shrink-0 mt-0.5">{icon}</div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900">{document.name}</h4>
            <p className={`text-xs mt-0.5 ${textColor}`}>
              {getStatusLabel(document.status)}
            </p>
            {document.status === "verified" && document.verifiedBy && (
              <p className="text-xs text-gray-500 mt-0.5">
                Verified by {document.verifiedBy}
              </p>
            )}
            {document.status === "correction-needed" && document.correctionReason && (
              <p className="text-xs text-orange-600 mt-1 bg-orange-50 px-2 py-1 rounded">
                {document.correctionReason}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getIcon(status: DocumentItem["status"]) {
  switch (status) {
    case "verified":
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    case "correction-needed":
      return <XCircle className="w-5 h-5 text-orange-600" />;
    case "pending":
      return <Clock className="w-5 h-5 text-blue-600" />;
    case "missing":
      return <FileText className="w-5 h-5 text-gray-400" />;
  }
}

function getTextColor(status: DocumentItem["status"]) {
  switch (status) {
    case "verified":
      return "text-green-600";
    case "correction-needed":
      return "text-orange-600";
    case "pending":
      return "text-blue-600";
    case "missing":
      return "text-gray-500";
  }
}

function getStatusLabel(status: DocumentItem["status"]) {
  switch (status) {
    case "verified":
      return "Verified";
    case "correction-needed":
      return "Correction Needed";
    case "pending":
      return "Pending Verification";
    case "missing":
      return "Not Uploaded";
  }
}

// Mock document data generator for demo
export function getMockDocuments(appId: string): DocumentItem[] {
  return [
    {
      id: `${appId}-doc-1`,
      name: "Passport Bio Page",
      status: "verified",
      verifiedBy: "Alistair Sterling",
      verifiedAt: "2026-12-05",
    },
    {
      id: `${appId}-doc-2`,
      name: "Certificate of Sponsorship",
      status: "verified",
      verifiedBy: "Alistair Sterling",
      verifiedAt: "2026-12-05",
    },
    {
      id: `${appId}-doc-3`,
      name: "Bank Statement (Last 90 Days)",
      status: "correction-needed",
      correctionReason: "Statement must show minimum £1,270 balance",
    },
    {
      id: `${appId}-doc-4`,
      name: "Employment Contract & Salary Letter",
      status: "verified",
      verifiedBy: "Alistair Sterling",
      verifiedAt: "2026-12-04",
    },
    {
      id: `${appId}-doc-5`,
      name: "English Language Certificate",
      status: "pending",
    },
    {
      id: `${appId}-doc-6`,
      name: "Tuberculosis Test Results",
      status: "missing",
    },
  ];
}
