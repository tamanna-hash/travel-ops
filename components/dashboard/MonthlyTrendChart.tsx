"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface MonthlyTrendChartProps {
  data: Array<{ month: string; submitted: number; approved: number }>;
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <div className="bg-white rounded-lg border border-[#E5E7EB] p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-[#111827] mb-6" style={{ fontFamily: 'var(--font-display)' }}>
        Monthly Application Trends
      </h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data} 
            margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            barGap={4}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#6B7280"
              fontSize={13}
              fontFamily="var(--font-mono)"
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              stroke="#6B7280"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: "14px",
              }}
              cursor={{ fill: "rgba(59, 130, 246, 0.1)" }}
            />
            <Legend
              verticalAlign="top"
              height={36}
              iconType="rect"
              iconSize={12}
              wrapperStyle={{
                fontSize: "14px",
                fontWeight: 500,
              }}
            />
            <Bar
              dataKey="submitted"
              fill="#3B82F6"
              radius={[4, 4, 0, 0]}
              name="Submitted"
              maxBarSize={40}
            />
            <Bar
              dataKey="approved"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
              name="Approved"
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
