"use client";

import { useState } from "react";
import { X, User } from "lucide-react";
import { toast } from "sonner";
import type { Application } from "@/types";

interface AssignOfficerModalProps {
  application: Application;
  open: boolean;
  onClose: () => void;
  onSubmit: (officerName: string) => void;
}

const OFFICERS = [
  "Alistair Sterling",
  "Dr. Lukas Weber",
  "Sarah Jenkins",
  "Marcus Vance",
];

export function AssignOfficerModal({
  application,
  open,
  onClose,
  onSubmit,
}: AssignOfficerModalProps) {
  const [selectedOfficer, setSelectedOfficer] = useState(
    application.assignedOfficer || ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOfficer) {
      toast.error("Please select an officer");
      return;
    }

    setIsSubmitting(true);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 600));

    onSubmit(selectedOfficer);
    setIsSubmitting(false);
    onClose();
  };

  if (!open) return null;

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
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Assign Officer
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
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Officer <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedOfficer}
                  onChange={(e) => setSelectedOfficer(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                  disabled={isSubmitting}
                >
                  <option value="">Choose an officer...</option>
                  {OFFICERS.map((officer) => (
                    <option key={officer} value={officer}>
                      {officer}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  The officer will have access to review and process this application
                </p>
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
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Assigning..." : "Assign Officer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
