"use client";

import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { BarChart3 } from "lucide-react";
import { pct } from "@/lib/whatsapp/constants";

interface ReportData {
  periodDays: number;
  totals: {
    recipients: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    deliveryRate: string;
    readRate: string;
    failureRate: string;
  };
  daily: { date: string; sent: number; delivered: number; read: number; failed: number }[];
  campaigns: {
    id: string;
    name: string;
    sentCount: number;
    deliveredCount: number;
    readCount: number;
    failedCount: number;
    status: string;
  }[];
}

export default function WhatsAppReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch("/api/whatsapp/reports?days=30")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="py-16 text-center text-xs font-bold text-[#5f5d7a]">
        Loading WhatsApp reports...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-[#151236]">Delivery &amp; Open Reports</h3>
        <p className="text-xs font-medium text-[#5f5d7a]">
          Last {data.periodDays} days WhatsApp campaign performance
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          { label: "Recipients", value: data.totals.recipients },
          { label: "Sent", value: data.totals.sent },
          { label: "Delivered", value: data.totals.delivered, sub: data.totals.deliveryRate },
          { label: "Read", value: data.totals.read, sub: data.totals.readRate },
          { label: "Failed", value: data.totals.failed, sub: data.totals.failureRate },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#e3deff] bg-white p-4 shadow-sm"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">
              {s.label}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#151236] tabular-nums">
              {s.value.toLocaleString("en-IN")}
            </p>
            {s.sub && <p className="mt-0.5 text-xs font-bold text-[#5b45ff]">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-base font-extrabold text-[#151236]">
            <BarChart3 className="h-4 w-4 text-[#5b45ff]" />
            Daily Message Volume
          </h4>
          <div className="flex items-center gap-3 text-[11px] font-bold text-[#151236]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#10b981]" /> Delivered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#5b45ff]" /> Read
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#f43f5e]" /> Failed
            </span>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9e6fa" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
                tickFormatter={(d) => String(d).slice(5)}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#4f4b6e", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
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
              <Bar dataKey="delivered" fill="#10b981" name="Delivered" stackId="a" />
              <Bar dataKey="read" fill="#5b45ff" name="Read" stackId="a" />
              <Bar dataKey="failed" fill="#f43f5e" name="Failed" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e3deff] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-[#e3deff] bg-[#f8f7ff] text-[11px] font-extrabold uppercase tracking-wider text-[#4f4b6e]">
            <tr>
              <th className="px-5 py-3">Campaign</th>
              <th className="px-5 py-3">Sent</th>
              <th className="px-5 py-3">Delivered</th>
              <th className="px-5 py-3">Read</th>
              <th className="px-5 py-3">Failed</th>
            </tr>
          </thead>
          <tbody>
            {data.campaigns.map((c) => (
              <tr key={c.id} className="border-t border-[#f0edff] hover:bg-[#f8f7ff]">
                <td className="px-5 py-3 font-bold text-[#151236]">{c.name}</td>
                <td className="px-5 py-3 text-xs font-bold text-[#151236] tabular-nums">
                  {c.sentCount}
                </td>
                <td className="px-5 py-3 text-xs font-bold text-emerald-700 tabular-nums">
                  {pct(c.deliveredCount, c.sentCount)}
                </td>
                <td className="px-5 py-3 text-xs font-bold text-[#5b45ff] tabular-nums">
                  {pct(c.readCount, c.sentCount)}
                </td>
                <td className="px-5 py-3 text-xs font-bold text-rose-600 tabular-nums">
                  {c.failedCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
