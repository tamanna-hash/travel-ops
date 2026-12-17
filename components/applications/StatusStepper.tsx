"use client";

import { Check } from "lucide-react";
import { STATUS_CONFIG } from "@/lib/constants";
import type { Status } from "@/types";

interface StatusStepperProps {
  currentStatus: Status;
}

// Pipeline statuses only (excludes inquiry, approved, rejected, cancelled)
const PIPELINE_STATUSES: Status[] = [
  "docs-pending",
  "verification",
  "officer-review",
  "submitted",
  "processing",
];

export function StatusStepper({ currentStatus }: StatusStepperProps) {
  const currentConfig = STATUS_CONFIG.find((s) => s.value === currentStatus);
  const currentOrder = currentConfig?.order ?? 0;

  // If current status is not in pipeline (e.g., approved, rejected), show completion
  const isComplete = ["approved", "rejected", "cancelled"].includes(currentStatus);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-sm font-semibold text-gray-900 mb-6">
        Application Progress
      </h3>

      {/* Stepper */}
      <div className="relative">
        {/* Horizontal line */}
        <div
          className="absolute top-5 left-0 h-0.5 bg-gray-200"
          style={{ width: "calc(100% - 2.5rem)" }}
        />

        {/* Progress line */}
        {!isComplete && (
          <div
            className="absolute top-5 left-0 h-0.5 bg-blue-600 transition-all duration-300"
            style={{
              width: `${((PIPELINE_STATUSES.findIndex((s) => s === currentStatus) / (PIPELINE_STATUSES.length - 1)) * 100)}%`,
            }}
          />
        )}

        {/* Full progress if complete */}
        {isComplete && (
          <div
            className="absolute top-5 left-0 h-0.5 bg-green-600"
            style={{ width: "calc(100% - 2.5rem)" }}
          />
        )}

        {/* Steps */}
        <div className="relative flex justify-between">
          {PIPELINE_STATUSES.map((status) => {
            const config = STATUS_CONFIG.find((s) => s.value === status);
            if (!config) return null;

            const stepOrder = config.order;
            const isActive = status === currentStatus;
            const isCompleted = isComplete || stepOrder < currentOrder;

            return (
              <div key={status} className="flex flex-col items-center">
                {/* Circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    isActive
                      ? "bg-blue-600 border-blue-600"
                      : isCompleted
                      ? "bg-green-600 border-green-600"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : (
                    <span
                      className={`text-sm font-semibold ${
                        isActive ? "text-white" : "text-gray-400"
                      }`}
                    >
                      {stepOrder}
                    </span>
                  )}
                </div>

                {/* Label */}
                <div
                  className={`mt-2 text-xs font-medium text-center max-w-[80px] ${
                    isActive
                      ? "text-blue-600"
                      : isCompleted
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  {config.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Status Message */}
      {isComplete && (
        <div
          className={`mt-6 p-3 rounded-lg text-sm font-medium ${
            currentStatus === "approved"
              ? "bg-green-50 text-green-800"
              : currentStatus === "rejected"
              ? "bg-red-50 text-red-800"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {currentStatus === "approved" && "✓ Application Approved"}
          {currentStatus === "rejected" && "✗ Application Rejected"}
          {currentStatus === "cancelled" && "Application Cancelled"}
        </div>
      )}
    </div>
  );
}
