"use client";

import { usePathname } from "next/navigation";
import { Menu, Search, Plus, Bell, HelpCircle, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface TopHeaderProps {
  onMenuClick: () => void;
}

const breadcrumbMap: Record<string, { section: string; page: string }> = {
  "/": { section: "Overview", page: "Dashboard" },
  "/clients": { section: "Customer Management", page: "Clients" },
  "/applications": { section: "Work Management", page: "Visa Applications" },
  "/documents": { section: "Document Management", page: "Document Center" },
  "/tasks": { section: "Work Management", page: "Tasks" },
  "/officer": { section: "Officer Workspace", page: "Dashboard" },
  "/officer/cases": { section: "Officer Workspace", page: "Authorized Cases" },
};

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  const pathname = usePathname();

  const breadcrumb = breadcrumbMap[pathname] ?? { section: "TravelOps", page: "" };
  
  // Date range: 30 days ending today (07 Dec 2026)
  const endDate = new Date("2026-12-07");
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 30);

  return (
    <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 md:px-6 h-14 md:h-16">
        {/* Left: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-2 text-sm text-[#6B7280]">
            <span>{breadcrumb.section}</span>
            {breadcrumb.page && (
              <>
                <ChevronRight className="w-4 h-4" />
                <span className="font-medium text-[#111827]">{breadcrumb.page}</span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Search, Agency Status, Date Range, Actions */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Search */}
          <button
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg transition-colors text-sm text-[#6B7280]"
            onClick={() =>
              toast.info("Search not available in demo mode", {
                description: "⌘K — full-text search would be powered by backend",
              })
            }
          >
            <Search className="w-4 h-4" />
            <kbd className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-xs font-mono">
              ⌘K
            </kbd>
          </button>

          {/* Agency Status Chip */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg">
            <div className="w-2 h-2 bg-[#22C55E] rounded-full" />
            <span className="text-sm font-medium text-[#111827]">Meridian Global</span>
          </div>

          {/* Date Range */}
          <div className="hidden xl:flex items-center px-3 py-1.5 text-xs md:text-sm text-[#6B7280]">
            {format(startDate, "dd MMM")} – {format(endDate, "dd MMM yyyy")}
          </div>

          {/* Quick Create (mobile shows icon only) */}
          <button
            className="flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 md:py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors text-sm font-medium"
            onClick={() =>
              toast.info("Quick Create — demo mode", {
                description: "Use the Add buttons within each module to create records",
              })
            }
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Quick Create</span>
          </button>

          {/* Notifications */}
          <button
            className="relative p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() =>
              toast.info("Notification centre not available in this demo")
            }
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-[#6B7280]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full" />
          </button>

          {/* Help */}
          <button
            className="hidden md:block p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() =>
              toast.info("Help not available in demo mode")
            }
            aria-label="Help"
          >
            <HelpCircle className="w-5 h-5 text-[#6B7280]" />
          </button>
        </div>
      </div>
    </header>
  );
}
