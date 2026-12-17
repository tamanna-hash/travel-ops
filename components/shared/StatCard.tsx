import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string;
    trend: "up" | "down" | "neutral";
  };
  icon: LucideIcon;
  iconBg?: string;
  iconColor?: string;
}

export function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconBg = "bg-blue-50",
  iconColor = "text-blue-600",
}: StatCardProps) {
  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] p-4 md:p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs md:text-sm font-medium text-[#6B7280] mb-1.5">{title}</p>
          <p className="text-2xl md:text-3xl font-bold text-[#111827]" style={{ fontFamily: 'var(--font-display)' }}>
            {value}
          </p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={`text-xs md:text-sm font-medium ${
                  change.trend === "up"
                    ? "text-green-600"
                    : change.trend === "down"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {change.value}
              </span>
              <span className="text-xs md:text-sm text-gray-500">vs last month</span>
            </div>
          )}
        </div>
        <div className={`${iconBg} rounded-lg p-2.5 flex-shrink-0`}>
          <Icon className={`h-5 w-5 md:h-6 md:w-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}
