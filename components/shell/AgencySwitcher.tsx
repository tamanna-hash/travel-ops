"use client";

import { useState } from "react";
import { ChevronDown, Building2 } from "lucide-react";
import { AGENCIES } from "@/lib/constants";
import type { AgencyId } from "@/types";

export function AgencySwitcher() {
  const [selectedAgency, setSelectedAgency] = useState<AgencyId>("meridian-global");
  const [isOpen, setIsOpen] = useState(false);

  const currentAgency = AGENCIES.find((a) => a.id === selectedAgency);

  const handleSelect = (agencyId: AgencyId) => {
    setSelectedAgency(agencyId);
    setIsOpen(false);
    // Agency filter will be implemented in later phases when data is consumed
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-[var(--color-navy-active)] rounded text-sm hover:bg-opacity-80 transition-colors"
      >
        <Building2 className="w-4 h-4" />
        <span className="flex-1 text-left truncate">{currentAgency?.name}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute top-full mt-1 left-0 right-0 bg-white text-gray-900 rounded shadow-lg z-50 overflow-hidden">
            {AGENCIES.map((agency) => (
              <button
                key={agency.id}
                onClick={() => handleSelect(agency.id)}
                className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 transition-colors ${
                  agency.id === selectedAgency ? "bg-blue-50 text-blue-600 font-medium" : ""
                }`}
              >
                {agency.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
