import { STATUS_CONFIG } from "@/lib/constants";
import type { Status } from "@/types";

interface StatusBadgeProps {
  status: Status;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = STATUS_CONFIG.find((s) => s.value === status);
  if (!config) return null;

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full whitespace-nowrap ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs"
      }`}
      style={{ color: config.color, backgroundColor: config.bgColor }}
    >
      {config.label}
    </span>
  );
}

/** Simple two-tone badge for client active/inactive */
export function ClientStatusBadge({ status }: { status: "active" | "inactive" }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full ${
        status === "active"
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      <span
        className={`mr-1.5 w-1.5 h-1.5 rounded-full ${
          status === "active" ? "bg-green-500" : "bg-gray-400"
        }`}
      />
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}
