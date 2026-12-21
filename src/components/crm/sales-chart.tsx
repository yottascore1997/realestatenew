"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

interface SalesPoint {
  date: string;
  thisMonth: number;
  lastMonth: number;
}

interface SalesChartProps {
  data: SalesPoint[];
}

export function SalesChart({ data }: SalesChartProps) {
  const thisMonthTotal = data.reduce((sum, d) => sum + (d.thisMonth || 0), 0);
  const lastMonthTotal = data.reduce((sum, d) => sum + (d.lastMonth || 0), 0);
  const empty = data.length === 0 || (thisMonthTotal === 0 && lastMonthTotal === 0);

  return (
    <Card className="crm-card border-[#e3deff] bg-white lg:col-span-2">
      <CardHeader className="mb-3 flex-wrap gap-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <TrendingUp className="h-4 w-4 text-[#5b45ff]" />
            Revenue &amp; Deal Velocity
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Closed volume comparison: this month vs last month (in ₹ Lakhs)
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-[11px] font-bold text-[#151236]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5b45ff]" /> This Month
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0ea5e9]" /> Last Month
            </span>
          </div>
          <span className="rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-extrabold text-[#4338ca] tabular-nums">
            ₹{thisMonthTotal.toFixed(1)}L
          </span>
        </div>
      </CardHeader>

      {empty ? (
        <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          Close deals or bookings to see revenue velocity trends
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="thisMonthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#5b45ff" stopOpacity={0.38} />
                <stop offset="95%" stopColor="#5b45ff" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="lastMonthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${v}L`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #d9d2ff",
                backgroundColor: "#151236",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 600,
              }}
              itemStyle={{ color: "#fff" }}
              formatter={(value, name) => [
                `₹${value} Lakhs`,
                name === "thisMonth" ? "This Month" : "Last Month",
              ]}
            />
            <Area
              type="monotone"
              dataKey="lastMonth"
              stroke="#0ea5e9"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#lastMonthGrad)"
            />
            <Area
              type="monotone"
              dataKey="thisMonth"
              stroke="#5b45ff"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#thisMonthGrad)"
              activeDot={{ r: 5, fill: "#5b45ff", stroke: "#fff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
