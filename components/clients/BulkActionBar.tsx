"use client";

import { Users, FilePlus, X } from "lucide-react";

interface BulkActionBarProps {
  count: number;
  onReassign: () => void;
  onCreateApplication: () => void;
  onClear: () => void;
}

export function BulkActionBar({
  count,
  onReassign,
  onCreateApplication,
  onClear,
}: BulkActionBarProps) {
  if (count === 0) return null;

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg">
      <span className="text-sm font-medium text-blue-800">
        {count} client{count !== 1 ? "s" : ""} selected
        {count === 1 ? "" : ""}
      </span>

      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={onReassign}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <Users className="w-3.5 h-3.5" />
          Reassign Staff
        </button>
        <button
          onClick={onCreateApplication}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <FilePlus className="w-3.5 h-3.5" />
          Create Application
        </button>
        <button
          onClick={onClear}
          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors"
          aria-label="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
