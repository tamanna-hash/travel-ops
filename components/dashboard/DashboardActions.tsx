"use client";

import Link from "next/link";
import { UserPlus, FilePlus } from "lucide-react";

export function DashboardActions() {
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <Link
        href="/clients"
        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E5E7EB] text-[#374151] rounded-lg hover:bg-[#F9FAFB] transition-colors text-sm font-medium"
      >
        <UserPlus className="w-4 h-4" />
        <span className="hidden sm:inline">Add Client</span>
      </Link>
      <Link
        href="/applications"
        className="flex items-center gap-1.5 px-3 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors text-sm font-medium"
      >
        <FilePlus className="w-4 h-4" />
        <span className="hidden sm:inline">New Visa Application</span>
      </Link>
    </div>
  );
}
