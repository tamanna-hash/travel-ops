"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderOpen,
  CheckSquare,
  Briefcase,
  BarChart3,
  Settings,
  Users2,
  ChevronLeft,
  ChevronRight,
  Send,
} from "lucide-react";
import { AgencySwitcher } from "./AgencySwitcher";
import { UserCard } from "./UserCard";
import type { Role } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const ownerNavGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    label: "Customer Management",
    items: [
      { label: "Clients", href: "/clients", icon: Users },
      { label: "Leads", href: "/not-implemented", icon: Users },
    ],
  },
  {
    label: "Work Management",
    items: [
      { label: "Visa Applications", href: "/applications", icon: FileText },
      { label: "Tasks", href: "/tasks", icon: CheckSquare },
      { label: "Projects", href: "/not-implemented", icon: Briefcase },
    ],
  },
  {
    label: "Document Management",
    items: [
      { label: "Document Center", href: "/documents", icon: FolderOpen },
    ],
  },
  {
    label: "Insights & Admin",
    items: [
      { label: "Reports", href: "/not-implemented", icon: BarChart3 },
      { label: "Automation", href: "/not-implemented", icon: Settings },
      { label: "Audit Logs", href: "/not-implemented", icon: FileText },
    ],
  },
  {
    label: "Team",
    items: [
      { label: "Team & Officers", href: "/not-implemented", icon: Users2 },
      { label: "Roles & Permissions", href: "/not-implemented", icon: Settings },
    ],
  },
];

const officerNavGroups: NavGroup[] = [
  {
    label: "Officer Workspace",
    items: [
      { label: "Dashboard", href: "/officer", icon: LayoutDashboard },
      { label: "Authorized Cases", href: "/officer/cases", icon: FileText },
    ],
  },
];

interface AppSidebarProps {
  role: Role;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function AppSidebar({ role, collapsed = false, onToggleCollapse }: AppSidebarProps) {
  const pathname = usePathname();
  const navGroups = role === "owner" ? ownerNavGroups : officerNavGroups;

  return (
    <aside
      className={`sticky top-0 h-screen bg-[#1b2559] text-white transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      } flex flex-col flex-shrink-0 relative`}
    >
      {/* Header - Logo & Agency Switcher */}
      <div className="p-4 border-b border-[#2d3a7c] overflow-hidden">
        {!collapsed ? (
          <>
            {/* Logo */}
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
                <Send className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-base" style={{ fontFamily: 'var(--font-display)' }}>
                TravelOps
              </span>
              <span className="text-[10px] bg-[#2d3a7c] px-1.5 py-0.5 rounded font-medium">
                ENT
              </span>
            </div>
            
            {/* Agency Switcher */}
            <AgencySwitcher />
          </>
        ) : (
          <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center mx-auto">
            <Send className="w-4 h-4 text-white" />
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 bg-[#1b2559] border border-[#2d3a7c] rounded-full p-1 hover:bg-[#2d3a7c] transition-colors z-10"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-6">
            {!collapsed && (
              <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {group.label}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item, idx) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <li key={`${group.label}-${item.label}-${idx}`}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-2 transition-colors ${
                        isActive
                          ? "bg-[#2d3a7c] text-white"
                          : "text-gray-300 hover:bg-[#2d3a7c] hover:text-white"
                      } ${collapsed ? "justify-center" : ""}`}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && <span className="text-sm">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User Card at Bottom */}
      {!collapsed && (
        <div className="border-t border-[#2d3a7c] p-4 overflow-hidden">
          <UserCard role={role} />
        </div>
      )}
    </aside>
  );
}
