"use client";

import { useState } from "react";
import { X, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { STATUS_CONFIG } from "@/lib/constants";
import type { Application, Status } from "@/types";

interface AdvanceStatusModalProps {
  application: Application;
  open: boolean;
  onClose: () => void;
  onSubmit: (newStatus: Status) => void;
}

// Define allowed status transitions
const STATUS_TRANSITIONS: Record<Status, Status[]> = {
  "inquiry": ["docs-pending"],
  "docs-pending": ["verification"],
  "verification": ["officer-review", "docs-pending"],
  "officer-review": ["submitted", "verification"],
  "submitted": ["processing"],
  "processing": ["approved", "rejected"],
  "approved": [],
  "rejected": [],
  "cancelled": [],
};

export function AdvanceStatusModal({
  application,
  open,
  onClose,
  onSubmit,
}: AdvanceStatusModalProps) {
  const availableStatuses = STATUS_TRANSITIONS[application.status] || [];
  const [selectedStatus, setSelectedStatus] = useState<Status>(
    availableStatuses[0] || application.status
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStatus || selectedStatus === application.status) {
      toast.error("Please select a different status");
      return;
    }

    setIsSubmitting(true);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 600));

    onSubmit(selectedStatus);
    setIsSubmitting(false);
    onClose();
  };

  if (!open) return null;

  const currentConfig = STATUS_CONFIG.find((s) => s.value === application.status);
  const selectedConfig = STATUS_CONFIG.find((s) => s.value === selectedStatus);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div
            className="relative bg-white rounded-lg shadow-xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Advance Status
                  </h2>
                  <p className="text-sm text-gray-600">{application.appCode}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-6">
              {/* Current Status */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Status
                </label>
                <div
                  className="px-4 py-3 rounded-lg border-2"
                  style={{
                    backgroundColor: currentConfig?.bgColor,
                    borderColor: currentConfig?.color,
                  }}
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: currentConfig?.color }}
                  >
                    {currentConfig?.label}
                  </span>
                </div>
              </div>

              {/* New Status */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status <span className="text-red-500">*</span>
                </label>
                {availableStatuses.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">
                    No status transitions available from current status
                  </p>
                ) : (
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as Status)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    disabled={isSubmitting}
                  >
                    {availableStatuses.map((status) => {
                      const config = STATUS_CONFIG.find((s) => s.value === status);
                      return (
                        <option key={status} value={status}>
                          {config?.label}
                        </option>
                      );
                    })}
                  </select>
                )}
                {selectedConfig && (
                  <div
                    className="mt-2 px-3 py-2 rounded-lg text-sm"
                    style={{ backgroundColor: selectedConfig.bgColor }}
                  >
                    <span style={{ color: selectedConfig.color }}>
                      Preview: {selectedConfig.label}
                    </span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || availableStatuses.length === 0}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Updating..." : "Update Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
