"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { User, ChevronDown, LogOut, RefreshCw } from "lucide-react";
import { setActiveRoleClient } from "@/lib/cookies";
import { useDemoStore } from "@/store/demo";
import { toast } from "sonner";
import type { Role } from "@/types";

interface UserCardProps {
  role: Role;
}

export function UserCard({ role }: UserCardProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ bottom: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const resetDemo = useDemoStore((state) => state.resetDemo);

  const userName = role === "owner" ? "Elena Vance" : "Alistair Sterling";
  const userEmail =
    role === "owner"
      ? "elena@meridianglobal.io"
      : "a.sterling@ukprocessing.co.uk";

  const openDropdown = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPos({
        bottom: window.innerHeight - rect.top + 8,
        left: rect.left,
        width: Math.max(rect.width, 220),
      });
    }
    setIsOpen(true);
  };

  const closeDropdown = () => setIsOpen(false);

  const handleButtonClick = () => {
    if (isOpen) {
      closeDropdown();
    } else {
      openDropdown();
    }
  };

  const handleRoleSwitch = () => {
    const newRole: Role = role === "owner" ? "officer" : "owner";
    setActiveRoleClient(newRole);
    router.push(newRole === "owner" ? "/" : "/officer");
    setIsOpen(false);
  };

  const handleResetDemo = () => {
    resetDemo();
    setIsOpen(false);
    toast.success("Demo data reset", {
      description: "All changes have been cleared and seed data restored.",
    });
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleButtonClick}
        className="w-full flex items-center gap-3 hover:bg-[#2d3a7c] px-2 py-2.5 rounded-lg transition-colors"
      >
        <div
          className="w-10 h-10 bg-[#2563EB] rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 select-none"
          style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.02em' }}
          aria-hidden="true"
        >
          {userName.split(" ").map((n) => n[0]).join("")}
        </div>
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-medium truncate">{userName}</div>
          <div className="text-xs text-gray-400 truncate font-mono">
            {userEmail}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <>
          {/* Backdrop — z-[65] is above sidebar (z-30) but below dropdown (z-[70]) */}
          <div className="fixed inset-0 z-[65]" onClick={closeDropdown} />

          {/* Dropdown — fixed to viewport so it escapes sidebar stacking context */}
          <div
            className="fixed z-[70] bg-white text-gray-900 rounded-lg shadow-xl border border-gray-200 overflow-hidden"
            style={{
              bottom: dropdownPos.bottom,
              left: dropdownPos.left,
              width: dropdownPos.width,
              minWidth: 220,
            }}
          >
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="font-semibold text-sm text-gray-900">{userName}</div>
              <div className="text-xs text-gray-500 font-mono truncate">{userEmail}</div>
            </div>

            <button
              onClick={handleRoleSwitch}
              className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 text-gray-700"
            >
              <User className="w-4 h-4" />
              Switch to {role === "owner" ? "Officer" : "Owner"} View
            </button>

            <button
              onClick={handleResetDemo}
              className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 text-gray-700"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Demo Data
            </button>

            <div className="border-t border-gray-100">
              <button
                onClick={() => {
                  toast.info("Sign out is not available in demo mode");
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 text-red-600"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
