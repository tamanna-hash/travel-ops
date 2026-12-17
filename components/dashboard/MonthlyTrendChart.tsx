"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface MonthlyTrendChartProps {
  data: Array<{ month: string; submitted: number; approved: number }>;
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] p-4 md:p-5 shadow-sm">
      <h3 className="text-base md:text-lg font-semibold text-[#111827] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
        Monthly Application Trends
      </h3>
      <div className="h-[280px] md:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data} 
            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
            barGap={4}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#6B7280"
              fontSize={12}
              fontFamily="var(--font-mono)"
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              stroke="#6B7280"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: "13px",
                padding: "8px 12px",
              }}
              cursor={{ fill: "rgba(59, 130, 246, 0.1)" }}
            />
            <Legend
              verticalAlign="top"
              height={32}
              iconType="rect"
              iconSize={10}
              wrapperStyle={{
                fontSize: "13px",
                fontWeight: 500,
                paddingBottom: "8px",
              }}
            />
            <Bar
              dataKey="submitted"
              fill="#3B82F6"
              radius={[4, 4, 0, 0]}
              name="Submitted"
              maxBarSize={36}
            />
            <Bar
              dataKey="approved"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
              name="Approved"
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
