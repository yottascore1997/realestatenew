"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Flame, ThermometerSun, Snowflake, Award, MapPin, IndianRupee, Building2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export interface MonthlyFinancialPoint {
  month: string;
  bookings: number;
  payments: number;
  expenses: number;
}

export interface CityDemandPoint {
  city: string;
  leads: number;
  properties: number;
}

export interface LeadTempPoint {
  key: string;
  label: string;
  count: number;
  percent: number;
  color: string;
}

export interface PropertyMixPoint {
  name: string;
  count: number;
  percent: number;
  color: string;
}

export interface AgentRow {
  id: string;
  name: string;
  role: string;
  avatar?: string | null;
  leads: number;
  deals: number;
  bookings: number;
  siteVisits: number;
  score: number;
}

export function MonthlyFinancialChart({ data }: { data: MonthlyFinancialPoint[] }) {
  const empty = data.length === 0 || data.every((d) => d.bookings === 0 && d.payments === 0 && d.expenses === 0);

  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <IndianRupee className="h-4 w-4 text-[#5b45ff]" />
            Monthly Bookings vs Collections
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Last 6 months financial performance (in ₹ Lakhs)
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-[#151236]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#5b45ff]" /> Bookings
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#10b981]" /> Collected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#f43f5e]" /> Expenses
          </span>
        </div>
      </CardHeader>

      {empty ? (
        <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          Add bookings, payments or expenses to chart monthly cashflow
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
            <XAxis
              dataKey="month"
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
              cursor={{ fill: "#f4f1ff" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #d9d2ff",
                backgroundColor: "#151236",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 600,
              }}
              itemStyle={{ color: "#fff" }}
              formatter={(value, name) => [`₹${value} Lakhs`, String(name).toUpperCase()]}
            />
            <Bar dataKey="bookings" fill="#5b45ff" radius={[6, 6, 0, 0]} maxBarSize={22} />
            <Bar dataKey="payments" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={22} />
            <Bar dataKey="expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

export function CityDemandChart({ data }: { data: CityDemandPoint[] }) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <MapPin className="h-4 w-4 text-[#5b45ff]" />
            City Demand vs Inventory
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Active buyer enquiries compared against listed properties
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-[#151236]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#5b45ff]" /> Buyer Leads
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" /> Inventory
          </span>
        </div>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
          No city analytics available yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
            <XAxis
              dataKey="city"
              tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "#f4f1ff" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #d9d2ff",
                backgroundColor: "#151236",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 600,
              }}
              itemStyle={{ color: "#fff" }}
            />
            <Bar dataKey="leads" name="Leads" fill="#5b45ff" radius={[6, 6, 0, 0]} maxBarSize={26} />
            <Bar dataKey="properties" name="Properties" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

export function LeadHealthAndMixCard({
  temperatures,
  propertyMix,
}: {
  temperatures: LeadTempPoint[];
  propertyMix: PropertyMixPoint[];
}) {
  const iconForTemp = (key: string) => {
    if (key === "HOT") return Flame;
    if (key === "WARM") return ThermometerSun;
    return Snowflake;
  };

  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Building2 className="h-4 w-4 text-[#5b45ff]" />
            Lead Heat &amp; Inventory Mix
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Urgency breakdown &amp; property portfolio share
          </p>
        </div>
      </CardHeader>

      <div className="space-y-3">
        {temperatures.map((t) => {
          const Icon = iconForTemp(t.key);
          return (
            <div key={t.key} className="rounded-xl border border-[#ece9fc] bg-[#f8f7ff] p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-[#151236]">
                  <Icon className="h-4 w-4" style={{ color: t.color }} />
                  {t.label}
                </span>
                <span className="text-[#151236] tabular-nums">
                  {t.count} <span className="text-[#5f5d7a]">({t.percent}%)</span>
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${Math.max(t.percent, 4)}%`, backgroundColor: t.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {propertyMix.length > 0 && (
        <div className="mt-4 flex items-center gap-3 border-t border-[#ece9fc] pt-4">
          <div className="h-24 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={propertyMix}
                  cx="50%"
                  cy="50%"
                  innerRadius={24}
                  outerRadius={42}
                  paddingAngle={3}
                  dataKey="count"
                  strokeWidth={0}
                >
                  {propertyMix.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #d9d2ff",
                    backgroundColor: "#151236",
                    color: "#fff",
                    fontSize: "11px",
                  }}
                  itemStyle={{ color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1.5 text-[11px]">
            {propertyMix.slice(0, 4).map((m) => (
              <div key={m.name} className="flex items-center justify-between rounded-lg bg-[#f8f7ff] px-2 py-1">
                <span className="flex items-center gap-1.5 truncate font-semibold text-[#151236]">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.name}
                </span>
                <span className="font-bold text-[#5b45ff]">{m.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export function AgentLeaderboardCard({ data }: { data: AgentRow[] }) {
  return (
    <Card className="crm-card border-[#e3deff] bg-white">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#151236] sm:text-lg">
            <Award className="h-4 w-4 text-[#5b45ff]" />
            Advisor Leaderboard
          </CardTitle>
          <p className="mt-0.5 text-xs font-medium text-[#5f5d7a]">
            Top team members by bookings, deals &amp; visits
          </p>
        </div>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-36 items-center justify-center text-sm font-medium text-[#5f5d7a]">
          No active advisors found
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data.map((agent, idx) => (
            <li
              key={agent.id}
              className="flex items-center gap-3 rounded-xl border border-[#ece9fc] bg-[#f8f7ff] p-3 transition hover:border-[#5b45ff]/50"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1a1546] text-xs font-bold text-white">
                #{idx + 1}
              </span>
              {agent.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-white"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5b45ff] text-xs font-bold text-white">
                  {agent.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#151236]">{agent.name}</p>
                <p className="text-[11px] font-medium text-[#5f5d7a]">
                  {agent.leads} leads · {agent.siteVisits} visits · {agent.deals} deals
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-full bg-[#e9e4ff] px-2.5 py-0.5 text-xs font-extrabold text-[#5b45ff]">
                  {agent.bookings} booked
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
