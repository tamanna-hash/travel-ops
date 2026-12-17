"use client";

import { useState } from "react";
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
  const resetDemo = useDemoStore((state) => state.resetDemo);

  const userName = role === "owner" ? "Sarah Jenkins" : "Alistair Sterling";
  const userEmail =
    role === "owner"
      ? "s.jenkins@meridian.co"
      : "a.sterling@ukprocessing.co.uk";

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
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 hover:bg-[#2d3a7c] p-2 rounded transition-colors"
      >
        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center font-semibold">
          {userName
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </div>
        <div className="flex-1 text-left">
          <div className="text-sm font-medium">{userName}</div>
          <div className="text-xs text-gray-400">
            {role === "owner" ? "Agency Owner" : "Country Officer"}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          {/* Dropdown Menu */}
          <div className="absolute bottom-full mb-2 left-0 right-0 bg-white text-gray-900 rounded shadow-lg z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="font-medium text-sm">{userName}</div>
              <div className="text-xs text-gray-500">{userEmail}</div>
            </div>

            <button
              onClick={handleRoleSwitch}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              Switch to {role === "owner" ? "Officer" : "Owner"} View
            </button>

            <button
              onClick={handleResetDemo}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Demo Data
            </button>

            <div className="border-t border-gray-200">
              <button
                onClick={() => {
                  toast.info("Sign out is not available in demo mode");
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 transition-colors flex items-center gap-2 text-red-600"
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
