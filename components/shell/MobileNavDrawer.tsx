"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Send } from "lucide-react";
import { AgencySwitcher } from "./AgencySwitcher";
import { UserCard } from "./UserCard";
import type { Role } from "@/types";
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
} from "lucide-react";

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
    items: [{ label: "Document Center", href: "/documents", icon: FolderOpen }],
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

interface MobileNavDrawerProps {
  role: Role;
  open: boolean;
  onClose: () => void;
}

export function MobileNavDrawer({ role, open, onClose }: MobileNavDrawerProps) {
  const pathname = usePathname();
  const navGroups = role === "owner" ? ownerNavGroups : officerNavGroups;

  // Close when the route changes (user tapped a nav link)
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop — only rendered when open */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer — always in DOM for smooth CSS transition, but pointer-events blocked when closed */}
      <aside
        className={`fixed left-0 top-0 h-screen w-80 max-w-[85vw] bg-[#1b2559] text-white z-50 flex flex-col overflow-y-auto transition-transform duration-300 md:hidden ${
          open ? "translate-x-0" : "-translate-x-full pointer-events-none"
        }`}
        aria-hidden={!open}
        aria-modal={open}
        role="dialog"
      >
        {/* Header */}
        <div className="p-4 border-b border-[#2d3a7c] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
              <Send className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold" style={{ fontFamily: 'var(--font-display)' }}>TravelOps</span>
            <span className="text-[10px] bg-[#2d3a7c] px-1.5 py-0.5 rounded font-medium">
              ENT
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#2d3a7c] rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Agency Switcher */}
        <div className="p-4 border-b border-[#2d3a7c]">
          <AgencySwitcher />
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-6">
              <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {group.label}
              </div>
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
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-sm">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User Card */}
        <div className="border-t border-[#2d3a7c] p-4">
          <UserCard role={role} />
        </div>
      </aside>
    </>
  );
}
