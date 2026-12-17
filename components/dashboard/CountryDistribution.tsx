"use client";

interface CountryDistributionProps {
  data: Array<{ country: string; count: number; color: string }>;
}

export function CountryDistribution({ data }: CountryDistributionProps) {
  // Calculate total for percentages
  const total = data.reduce((sum, item) => sum + item.count, 0);

  // Country colors matching design
  const countryColors: Record<string, string> = {
    "UK": "#3B82F6",
    "Canada": "#10B981",
    "Germany": "#F59E0B",
    "France": "#8B5CF6",
    "Australia": "#EC4899",
  };

  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] p-4 md:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base md:text-lg font-semibold text-[#111827]" style={{ fontFamily: 'var(--font-display)' }}>
          Applications by Country
        </h3>
        <span className="text-xs md:text-sm text-[#6B7280] font-medium">
          {total} total
        </span>
      </div>
      
      <div className="space-y-3 md:space-y-3.5">
        {data.map((item) => {
          const percentage = Math.round((item.count / total) * 100);
          const barColor = countryColors[item.country] || "#3B82F6";
          
          return (
            <div key={item.country} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#111827]">{item.country}</span>
                <span className="font-mono text-xs md:text-sm text-[#6B7280]">
                  {item.count} ({percentage}%)
                </span>
              </div>
              <div className="w-full bg-[#F3F4F6] rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
