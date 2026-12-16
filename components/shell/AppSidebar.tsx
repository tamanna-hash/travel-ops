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
      className={`fixed left-0 top-0 h-screen bg-[var(--color-navy)] text-[var(--color-text-inverse)] transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      } flex flex-col z-40`}
    >
      {/* Header */}
      <div className="p-4 border-b border-[var(--color-navy-active)]">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-sm">
                TO
              </div>
              <span className="font-semibold">TravelOps</span>
              <span className="text-xs bg-[var(--color-navy-active)] px-2 py-0.5 rounded">
                {role === "owner" ? "ENT" : "CPO"}
              </span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-sm mx-auto">
              TO
            </div>
          )}
        </div>
        
        {/* Agency Switcher */}
        {!collapsed && (
          <div className="mt-3">
            <AgencySwitcher />
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 bg-[var(--color-navy)] border border-[var(--color-navy-active)] rounded-full p-1 hover:bg-[var(--color-navy-active)] transition-colors"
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
      <nav className="flex-1 overflow-y-auto py-4">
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
                          ? "bg-[var(--color-navy-active)] text-white"
                          : "text-gray-300 hover:bg-[var(--color-navy-active)] hover:text-white"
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
        <div className="border-t border-[var(--color-navy-active)] p-4">
          <UserCard role={role} />
        </div>
      )}
    </aside>
  );
}
