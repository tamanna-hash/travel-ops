"use client";

import { FileText, Calendar, HardDrive, CheckCircle, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import type { Document } from "@/types";

interface DocumentListProps {
  documents: Document[];
  selectedDocumentId: string | null;
  onSelectDocument: (doc: Document) => void;
}

export function DocumentList({
  documents,
  selectedDocumentId,
  onSelectDocument,
}: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          No documents yet
        </h3>
        <p className="text-sm text-gray-600">
          Documents will appear here once uploaded
        </p>
      </div>
    );
  }

  // Group documents by type
  const groupedDocs = documents.reduce(
    (acc, doc) => {
      const category = getCategoryLabel(doc.type);
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(doc);
      return acc;
    },
    {} as Record<string, Document[]>
  );

  return (
    <div className="bg-white h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-gray-900">
            Secure Document Center
          </h2>
        </div>
        <p className="text-xs text-gray-600">
          {documents.length} document{documents.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="p-4 space-y-6">
        {Object.entries(groupedDocs).map(([category, docs]) => (
          <div key={category}>
            <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">
              {category}
            </h3>
            <div className="space-y-2">
              {docs.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  document={doc}
                  isSelected={selectedDocumentId === doc.id}
                  onClick={() => onSelectDocument(doc)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DocumentCard({
  document,
  isSelected,
  onClick,
}: {
  document: Document;
  isSelected: boolean;
  onClick: () => void;
}) {
  const statusIcon = getStatusIcon(document);

  // Extract file size from name (mock - in real app would be in document metadata)
  const fileSize = "2.4 MB"; // Mock

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-start gap-3 p-3 rounded-lg border transition-colors text-left ${
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:bg-gray-50"
      }`}
    >
      {/* Icon */}
      <div className="flex-shrink-0 mt-0.5">
        <FileText className={`w-5 h-5 ${
          isSelected ? "text-blue-600" : "text-gray-400"
        }`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className={`text-sm font-medium truncate ${
            isSelected ? "text-blue-900" : "text-gray-900"
          }`}>
            {document.name}
          </h4>
          {statusIcon}
        </div>

        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {format(new Date(document.uploadedAt), "MMM d")}
          </span>
          <span className="flex items-center gap-1">
            <HardDrive className="w-3 h-3" />
            {fileSize}
          </span>
          <span>v{document.version}</span>
        </div>

        {document.correctionNeeded && document.correctionReason && (
          <div className="mt-2 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
            {document.correctionReason}
          </div>
        )}
      </div>
    </button>
  );
}

function getStatusIcon(document: Document) {
  if (document.verified) {
    return <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />;
  }
  if (document.correctionNeeded) {
    return <XCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />;
  }
  return <Clock className="w-4 h-4 text-blue-600 flex-shrink-0" />;
}

function getCategoryLabel(type: Document["type"]): string {
  switch (type) {
    case "passport":
      return "Passport";
    case "bank-statement":
      return "Bank Statement";
    case "employment":
      return "Employment";
    case "visa-form":
      return "Visa Form";
    case "insurance":
      return "Insurance";
    case "other":
      return "Other Documents";
    default:
      return "Documents";
  }
}
