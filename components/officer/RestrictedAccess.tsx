import { ShieldAlert } from "lucide-react";
import Link from "next/link";

interface RestrictedAccessProps {
  resourceType?: "application" | "document";
  message?: string;
}

export function RestrictedAccess({ 
  resourceType = "application",
  message 
}: RestrictedAccessProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-50 rounded-full mb-4">
            <ShieldAlert className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Access Restricted
          </h1>
          <p className="text-gray-600">
            {message || `You do not have permission to access this ${resourceType}.`}
          </p>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-left mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">Why am I seeing this?</h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-gray-400 mt-0.5">•</span>
              <span>You can only access {resourceType}s explicitly assigned to you</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400 mt-0.5">•</span>
              <span>Country membership alone does not grant access</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400 mt-0.5">•</span>
              <span>Your access grant may have expired</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <Link
            href="/officer/cases"
            className="block w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Authorized Cases
          </Link>
          <Link
            href="/officer"
            className="block w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>

        <p className="text-xs text-gray-500 mt-6">
          If you believe this is an error, please contact your agency administrator.
        </p>
      </div>
    </div>
  );
}
