'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { Document } from '@/types';
import { toast } from 'sonner';

interface ManagePermissionsModalProps {
  document: Document;
  onClose: () => void;
}

type Permission = 'view' | 'download' | 'upload' | 'replace' | 'approve' | 'reject' | 'delete';

interface PermissionConfig {
  key: Permission;
  label: string;
  description: string;
}

const PERMISSIONS: PermissionConfig[] = [
  { key: 'view', label: 'View', description: 'Can view document details and preview' },
  { key: 'download', label: 'Download', description: 'Can download document files' },
  { key: 'upload', label: 'Upload', description: 'Can upload new documents' },
  { key: 'replace', label: 'Replace', description: 'Can replace existing documents with new versions' },
  { key: 'approve', label: 'Approve', description: 'Can approve documents for processing' },
  { key: 'reject', label: 'Reject', description: 'Can reject documents and request corrections' },
  { key: 'delete', label: 'Delete', description: 'Can permanently delete documents' },
];

export function ManagePermissionsModal({ document, onClose }: ManagePermissionsModalProps) {
  const [permissions, setPermissions] = useState<Record<Permission, boolean>>({
    view: true,
    download: true,
    upload: false,
    replace: false,
    approve: false,
    reject: false,
    delete: false,
  });

  const togglePermission = (key: Permission) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    toast.success('Permissions updated', {
      description: `Updated permissions for ${document.name}. This is a demo action with local state only.`
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">Manage Permissions</h2>
            <p className="text-sm text-[#6B7280] mt-1">{document.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#6B7280]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {PERMISSIONS.map((permission) => (
              <div
                key={permission.key}
                className="flex items-start gap-4 p-4 border border-[#E5E7EB] rounded-lg hover:border-[#D1D5DB] transition-colors"
              >
                <input
                  type="checkbox"
                  id={`permission-${permission.key}`}
                  checked={permissions[permission.key]}
                  onChange={() => togglePermission(permission.key)}
                  className="mt-1 w-4 h-4 text-[#2563EB] border-[#D1D5DB] rounded focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
                />
                <label
                  htmlFor={`permission-${permission.key}`}
                  className="flex-1 cursor-pointer"
                >
                  <div className="font-medium text-[#111827] mb-1">
                    {permission.label}
                  </div>
                  <div className="text-sm text-[#6B7280]">
                    {permission.description}
                  </div>
                </label>
              </div>
            ))}
          </div>

          {/* Info Card */}
          <div className="mt-6 p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg">
            <p className="text-sm text-[#1E40AF]">
              <span className="font-medium">Note:</span> These permissions apply to all users in the selected role. 
              Individual user permissions can be managed from the User Management section.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#E5E7EB]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F9FAFB] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
