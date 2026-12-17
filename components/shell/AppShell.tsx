"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AppSidebar } from "./AppSidebar";
import { TopHeader } from "./TopHeader";
import { MobileNavDrawer } from "./MobileNavDrawer";
import type { Role } from "@/types";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const role: Role = pathname.startsWith("/officer") ? "officer" : "owner";
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleMenuToggle = useCallback(() => setMobileMenuOpen(true), []);
  const handleMenuClose = useCallback(() => setMobileMenuOpen(false), []);

  // Auto-collapse sidebar on tablet (768-1279px), expand on desktop (1280px+)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setSidebarCollapsed(false);
      } else if (window.innerWidth >= 768 && window.innerWidth < 1280) {
        setSidebarCollapsed(true);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      {/* Desktop/Tablet Sidebar - hidden on mobile (<768px) */}
      <div className="hidden lg:block">
        <AppSidebar 
          role={role} 
          collapsed={sidebarCollapsed} 
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} 
        />
      </div>

      {/* Mobile Drawer (<768px) */}
      <MobileNavDrawer
        role={role}
        open={mobileMenuOpen}
        onClose={handleMenuClose}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <TopHeader onMenuClick={handleMenuToggle} />

        {/* Page Content */}
        <main className="flex-1 px-4 py-4 md:px-6 md:py-5">{children}</main>
      </div>
    </div>
  );
}
