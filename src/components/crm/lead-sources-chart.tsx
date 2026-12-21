"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Share2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface SourcePoint {
  name: string;
  value: number;
  color: string;
  count: number;
}

interface LeadSourcesChartProps {
  data: SourcePoint[];
  total: number;
}

const VIVID_COLORS = ["#5b45ff", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];

export function LeadSourcesChart({ data, total }: LeadSourcesChartProps) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Share2 className="h-4 w-4 text-[#5b45ff]" />
            Lead Sources
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">Acquisition channel mix</p>
        </div>
        <span className="rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-extrabold text-[#4338ca] tabular-nums">
          {total} total
        </span>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No lead source data yet
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-[168px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={74}
                  paddingAngle={3}
                  dataKey="count"
                  stroke="none"
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color || VIVID_COLORS[idx % VIVID_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #d9d2ff",
                    backgroundColor: "#151236",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value, _name, item) => [
                    `${value} leads (${item?.payload?.value ?? 0}%)`,
                    item?.payload?.name ?? "Source",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-[#151236] tabular-nums">{total}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f5d7a]">
                Leads
              </span>
            </div>
          </div>

          <ul className="w-full space-y-1.5">
            {data.slice(0, 5).map((source, idx) => {
              const dotColor = source.color || VIVID_COLORS[idx % VIVID_COLORS.length];
              return (
                <li
                  key={source.name}
                  className="flex items-center justify-between rounded-lg border border-[#e3deff] bg-[#f8f7ff] px-3 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-bold text-[#151236]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: dotColor }}
                    />
                    {source.name}
                  </span>
                  <span className="font-extrabold text-[#4338ca] tabular-nums">
                    {source.count}{" "}
                    <span className="font-semibold text-[#5f5d7a]">({source.value}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
