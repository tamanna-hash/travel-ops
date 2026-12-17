"use client";

import { usePathname } from "next/navigation";
import { Menu, Search, Plus, Bell, HelpCircle, User } from "lucide-react";
import type { Role } from "@/types";

interface TopHeaderProps {
  role: Role;
  onMenuClick: () => void;
}

const breadcrumbMap: Record<string, string> = {
  "/": "Dashboard",
  "/clients": "Clients",
  "/applications": "Visa Applications",
  "/documents": "Document Center",
  "/tasks": "Tasks",
  "/officer": "Officer Dashboard",
  "/officer/cases": "Authorized Cases",
  "/not-implemented": "Feature Not Available",
};

export function TopHeader({ onMenuClick }: Omit<TopHeaderProps, "role">) {
  const pathname = usePathname();

  // For dynamic routes like /clients/CL-1049, show "Clients / Profile"
  let breadcrumb = breadcrumbMap[pathname] ?? "TravelOps";
  if (pathname.startsWith("/clients/")) {
    breadcrumb = "Clients / Profile";
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 md:px-6 h-16">
        {/* Left: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 hover:bg-gray-100 rounded transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav className="text-sm text-gray-600">
            <span className="font-medium text-gray-900">{breadcrumb}</span>
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors text-sm text-gray-600"
            onClick={() => alert("Search (⌘K) - demo")}
          >
            <Search className="w-4 h-4" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden lg:inline px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">
              ⌘K
            </kbd>
          </button>

          {/* Quick Create */}
          <button
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm font-medium"
            onClick={() => alert("Quick Create - demo")}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Quick Create</span>
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 hover:bg-gray-100 rounded transition-colors"
            onClick={() => alert("Notifications - demo")}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* Help */}
          <button
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            onClick={() => alert("Help - demo")}
            aria-label="Help"
          >
            <HelpCircle className="w-5 h-5 text-gray-600" />
          </button>

          {/* User Avatar (mobile only) */}
          <button
            className="md:hidden p-2 hover:bg-gray-100 rounded transition-colors"
            aria-label="User menu"
          >
            <User className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
}
