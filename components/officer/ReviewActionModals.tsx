"use client";

import { useState } from "react";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";

interface ApproveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  appCode: string;
  clientName: string;
}

export function ApproveModal({ isOpen, onClose, onConfirm, appCode, clientName }: ApproveModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Approve Application</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 mb-4">
            You are about to approve the following application:
          </p>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600">Application</div>
            <div className="font-semibold text-gray-900">{appCode}</div>
            <div className="text-sm text-gray-700 mt-1">{clientName}</div>
          </div>
          <p className="text-sm text-gray-600 mt-4">
            This will update the application status to <span className="font-semibold text-green-700">Approved</span>.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

interface RejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  appCode: string;
  clientName: string;
}

export function RejectModal({ isOpen, onClose, onConfirm, appCode, clientName }: RejectModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!reason.trim()) {
      setError("Reason is required for rejection");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Please provide a more detailed reason (at least 10 characters)");
      return;
    }
    onConfirm(reason.trim());
    setReason("");
    setError("");
    onClose();
  };

  const handleClose = () => {
    setReason("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Reject Application</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="text-sm text-gray-600">Application</div>
            <div className="font-semibold text-gray-900">{appCode}</div>
            <div className="text-sm text-gray-700 mt-1">{clientName}</div>
          </div>

          <label htmlFor="reject-reason" className="block text-sm font-medium text-gray-700 mb-2">
            Reason for Rejection <span className="text-red-600">*</span>
          </label>
          <textarea
            id="reject-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder="Explain why this application is being rejected..."
            rows={4}
            className={`w-full px-3 py-2 border ${
              error ? "border-red-300" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none`}
          />
          {error && (
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            Minimum 10 characters required
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

interface RequestCorrectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  appCode: string;
  clientName: string;
}

export function RequestCorrectionModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  appCode, 
  clientName 
}: RequestCorrectionModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!reason.trim()) {
      setError("Reason is required for correction request");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Please provide a more detailed reason (at least 10 characters)");
      return;
    }
    onConfirm(reason.trim());
    setReason("");
    setError("");
    onClose();
  };

  const handleClose = () => {
    setReason("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Request Correction</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="text-sm text-gray-600">Application</div>
            <div className="font-semibold text-gray-900">{appCode}</div>
            <div className="text-sm text-gray-700 mt-1">{clientName}</div>
          </div>

          <label htmlFor="correction-reason" className="block text-sm font-medium text-gray-700 mb-2">
            What needs to be corrected? <span className="text-red-600">*</span>
          </label>
          <textarea
            id="correction-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder="Describe the issues that need to be addressed..."
            rows={4}
            className={`w-full px-3 py-2 border ${
              error ? "border-red-300" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none`}
          />
          {error && (
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            Minimum 10 characters required
          </p>
          <p className="text-xs text-gray-600 mt-2 bg-blue-50 border border-blue-200 rounded p-2">
            The application will be returned to <span className="font-semibold">Documents Pending</span> status
            and the client will be notified.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
          >
            Request Correction
          </button>
        </div>
      </div>
    </div>
  );
}
