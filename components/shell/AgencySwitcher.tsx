"use client";

import { useState, useRef } from "react";
import { ChevronsUpDown, Check } from "lucide-react";
import { AGENCIES } from "@/lib/constants";
import type { AgencyId } from "@/types";

export function AgencySwitcher() {
  const [selectedAgency, setSelectedAgency] = useState<AgencyId>("meridian-global");
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const currentAgency = AGENCIES.find((a) => a.id === selectedAgency);
  const agencyInitial = currentAgency?.name.charAt(0) || "M";

  const handleOpen = () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 200),
      });
    }
    setIsOpen(true);
  };

  const handleSelect = (agencyId: AgencyId) => {
    setSelectedAgency(agencyId);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleOpen}
        className="w-full flex items-center gap-3 p-2.5 bg-[#2d3a7c] rounded-lg hover:bg-[#3a4a9c] transition-colors"
      >
        {/* Badge Circle */}
        <div
          className="w-8 h-8 bg-[#2563EB] rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 select-none"
          style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
          aria-hidden="true"
        >
          {agencyInitial}
        </div>

        {/* Name & Role */}
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-semibold truncate">
            {currentAgency?.name}
          </div>
          <div className="text-xs text-gray-400">
            Agency Owner
          </div>
        </div>

        {/* Chevron */}
        <ChevronsUpDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-[65]" onClick={() => setIsOpen(false)} />

          {/* Dropdown — fixed to viewport */}
          <div
            className="fixed z-[70] bg-white text-gray-900 rounded-lg shadow-xl border border-gray-200 overflow-hidden"
            style={{
              top: dropdownPos.top,
              left: dropdownPos.left,
              width: dropdownPos.width,
              minWidth: 200,
            }}
          >
            {AGENCIES.map((agency) => {
              const initial = agency.name.charAt(0);
              const isSelected = agency.id === selectedAgency;

              return (
                <button
                  key={agency.id}
                  onClick={() => handleSelect(agency.id)}
                  className={`w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 ${
                    isSelected ? "bg-blue-50" : ""
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-semibold text-xs select-none ${
                      isSelected ? "bg-[#2563EB] text-white" : "bg-gray-200 text-gray-700"
                    }`}
                    style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
                    aria-hidden="true"
                  >
                    {initial}
                  </div>
                  <span className="flex-1 text-sm">{agency.name}</span>
                  {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
