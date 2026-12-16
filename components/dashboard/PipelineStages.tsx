import { STATUS_CONFIG } from "@/lib/constants";

interface PipelineStagesProps {
  data: Array<{ stage: string; count: number }>;
}

export function PipelineStages({ data }: PipelineStagesProps) {
  const getStatusColor = (stage: string) => {
    const status = STATUS_CONFIG.find((s) => s.label === stage);
    return status?.color || "gray";
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Pipeline by Stage</h3>
      <div className="space-y-4">
        {data.map((item) => {
          const color = getStatusColor(item.stage);
          const bgColorMap: Record<string, string> = {
            gray: "bg-gray-100",
            blue: "bg-blue-100",
            yellow: "bg-yellow-100",
            purple: "bg-purple-100",
            orange: "bg-orange-100",
            green: "bg-green-100",
            red: "bg-red-100",
          };
          const textColorMap: Record<string, string> = {
            gray: "text-gray-700",
            blue: "text-blue-700",
            yellow: "text-yellow-700",
            purple: "text-purple-700",
            orange: "text-orange-700",
            green: "text-green-700",
            red: "text-red-700",
          };
          const bgColor = bgColorMap[color] || "bg-gray-100";
          const textColor = textColorMap[color] || "text-gray-700";

          return (
            <div key={item.stage} className="flex items-center gap-3">
              <div className={`${bgColor} ${textColor} px-3 py-1.5 rounded-md text-sm font-medium min-w-[180px]`}>
                {item.stage}
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full ${bgColor}`}
                  style={{ width: `${(item.count / 386) * 100}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-900 min-w-[40px] text-right">{item.count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
