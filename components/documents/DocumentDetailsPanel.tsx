'use client';

import { Document } from '@/types';
import { FileText, Download, Edit2, Trash2, Shield, Clock, User } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface DocumentDetailsPanelProps {
  document: Document | null;
  onManagePermissions: () => void;
  onDelete: () => void;
}

export function DocumentDetailsPanel({ 
  document, 
  onManagePermissions,
  onDelete 
}: DocumentDetailsPanelProps) {
  if (!document) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 border-l border-[#E5E7EB]">
        <div className="text-center max-w-sm">
          <FileText className="w-16 h-16 mx-auto mb-4 text-[#9CA3AF]" />
          <h3 className="text-lg font-semibold text-[#111827] mb-2">
            No Document Selected
          </h3>
          <p className="text-sm text-[#6B7280]">
            Select a document from the list to view its details and preview
          </p>
        </div>
      </div>
    );
  }

  const handleDownload = () => {
    toast.success('Document download started', {
      description: 'This is a demo action. In production, the file would be downloaded securely.'
    });
  };

  const handleReplace = () => {
    toast.info('Replace document', {
      description: 'This is a demo action. In production, a file upload dialog would appear.'
    });
  };

  const getTypeLabel = (type: string) => {
    return type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="flex-1 flex flex-col border-l border-[#E5E7EB] bg-white overflow-y-auto">
      {/* Header Actions */}
      <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
        <h2 className="text-base font-semibold text-[#111827]">Document Details</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4 text-[#6B7280]" />
          </button>
          <button
            onClick={handleReplace}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors"
            title="Replace"
          >
            <Edit2 className="w-4 h-4 text-[#6B7280]" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 hover:bg-[#FEE2E2] rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-[#DC2626]" />
          </button>
        </div>
      </div>

      {/* Preview Placeholder */}
      <div className="p-4 border-b border-[#E5E7EB]">
        <div className="aspect-[4/3] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg flex items-center justify-center">
          <div className="text-center">
            <FileText className="w-16 h-16 mx-auto mb-3 text-[#9CA3AF]" />
            <p className="text-sm font-medium text-[#6B7280] mb-1">
              {document.name}
            </p>
            <p className="text-xs text-[#9CA3AF]">
              Preview not available in demo
            </p>
          </div>
        </div>
      </div>

      {/* Document Metadata */}
      <div className="p-4 border-b border-[#E5E7EB]">
        <h3 className="text-sm font-semibold text-[#111827] mb-3">Information</h3>
        <dl className="space-y-2.5">
          <div className="flex justify-between text-sm">
            <dt className="text-[#6B7280]">Type</dt>
            <dd className="font-medium text-[#111827]">{getTypeLabel(document.type)}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-[#6B7280]">Version</dt>
            <dd className="font-medium text-[#111827]">v{document.version}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-[#6B7280]">Size</dt>
            <dd className="font-medium text-[#111827]">
              {(Math.random() * 3 + 0.5).toFixed(2)} MB
            </dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-[#6B7280]">Uploaded</dt>
            <dd className="font-medium text-[#111827]">
              {format(document.uploadedAt, 'MMM d, yyyy')}
            </dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-[#6B7280]">Uploaded By</dt>
            <dd className="font-medium text-[#111827]">{document.uploadedBy}</dd>
          </div>
          {document.verified && document.verifiedBy && document.verifiedAt && (
            <>
              <div className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">Verified</dt>
                <dd className="font-medium text-[#111827]">
                  {format(document.verifiedAt, 'MMM d, yyyy')}
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">Verified By</dt>
                <dd className="font-medium text-[#111827]">{document.verifiedBy}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {/* Security Notice Card */}
      <div className="p-4 border-b border-[#E5E7EB]">
        <div className="flex items-start gap-3 p-3 bg-[#F0FDF4] border border-[#86EFAC] rounded-lg">
          <Shield className="w-5 h-5 text-[#16A34A] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#15803D] mb-0.5">
              Demo Mode - Frontend Only
            </p>
            <p className="text-xs text-[#16A34A]">
              This is a demonstration. Production systems would encrypt documents at rest and in transit.
            </p>
          </div>
        </div>
      </div>

      {/* Access Roles */}
      <div className="p-4 border-b border-[#E5E7EB]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#111827]">Access Roles</h3>
          <button
            onClick={onManagePermissions}
            className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
          >
            Manage
          </button>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#6B7280]">Agency Owner</span>
            <span className="text-xs font-medium text-[#111827]">Full Access</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#6B7280]">Country Officer</span>
            <span className="text-xs font-medium text-[#111827]">View, Download</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#6B7280]">Agency Staff</span>
            <span className="text-xs font-medium text-[#111827]">View Only</span>
          </div>
        </div>
      </div>

      {/* Version History */}
      <div className="p-4 border-b border-[#E5E7EB]">
        <h3 className="text-sm font-semibold text-[#111827] mb-3">Version History</h3>
        <div className="space-y-3">
          {Array.from({ length: document.version }).reverse().map((_, idx) => {
            const versionNum = document.version - idx;
            const isCurrent = versionNum === document.version;
            const date = new Date(document.uploadedAt);
            date.setDate(date.getDate() - idx * 3);

            return (
              <div key={versionNum} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center">
                  <Clock className="w-4 h-4 text-[#4F46E5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-medium text-[#111827]">
                      Version {versionNum}
                    </p>
                    {isCurrent && (
                      <span className="text-xs font-medium text-[#059669] bg-[#D1FAE5] px-2 py-0.5 rounded">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    {format(date, 'MMM d, yyyy')} · {document.uploadedBy}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Authorized Users */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-[#111827] mb-3">Authorized Users</h3>
        <div className="space-y-2">
          {['Alistair Sterling', 'Dr. Lukas Weber', 'Sarah Chen'].map((name) => (
            <div key={name} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center">
                <User className="w-4 h-4 text-[#4F46E5]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#111827]">{name}</p>
                <p className="text-xs text-[#6B7280]">View, Download</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
