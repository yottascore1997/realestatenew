"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { formatINR } from "@/lib/finance/constants";
import { cn } from "@/lib/utils";

interface DashboardData {
  totalSales: number;
  totalRevenueReceived: number;
  pendingCollection: number;
  todaysCollection: number;
  monthlyCollection: number;
  totalExpenses: number;
  netProfit: number;
  netLoss: number;
  monthlyRevenue: { month: string; revenue: number; expenses: number }[];
  cashFlow: { received: number; spent: number; balance: number };
  recentPayments: {
    id: string;
    amount: number;
    mode: string;
    date: string;
    customer: string;
    project: string;
    bookingNumber: string;
  }[];
  recentExpenses: {
    id: string;
    amount: number;
    category: string;
    description: string;
    date: string;
  }[];
}

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  variant,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: typeof Wallet;
  variant: "green" | "amber" | "violet" | "rose";
}) {
  const v = {
    green: {
      top: "from-emerald-500 to-teal-600",
      iconBg: "from-emerald-500 to-teal-600",
    },
    amber: {
      top: "from-amber-500 to-orange-500",
      iconBg: "from-amber-500 to-orange-500",
    },
    violet: {
      top: "from-[#5b45ff] to-[#4338ca]",
      iconBg: "from-[#5b45ff] to-[#4338ca]",
    },
    rose: {
      top: "from-rose-500 to-pink-600",
      iconBg: "from-rose-500 to-pink-600",
    },
  }[variant];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#5b45ff]/50">
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", v.top)} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5f5d7a]">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#151236] tabular-nums">
            {value}
          </p>
          {sub && <p className="mt-1 text-xs font-semibold text-[#5b45ff]">{sub}</p>}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
            v.iconBg
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function FinanceDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/finance/dashboard")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d9d2ff] border-t-[#5b45ff]" />
        <p className="mt-3 text-sm font-bold text-[#5f5d7a]">Loading finance data...</p>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 py-12 text-center text-sm font-bold text-rose-700">
        Could not load finance data. {error}
      </div>
    );
  }

  const isProfit = data.cashFlow.balance >= 0;
  const chartHasData = data.monthlyRevenue.some((m) => m.revenue > 0 || m.expenses > 0);
  const receivedPct =
    data.cashFlow.received + data.cashFlow.spent > 0
      ? Math.round((data.cashFlow.received / (data.cashFlow.received + data.cashFlow.spent)) * 100)
      : 50;

  return (
    <div className="space-y-5">
      {/* 4 High-Contrast Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Collected"
          value={formatINR(data.totalRevenueReceived)}
          sub={`${data.totalSales} bookings · Today ${formatINR(data.todaysCollection)}`}
          icon={TrendingUp}
          variant="green"
        />
        <MetricCard
          label="Pending Collection"
          value={formatINR(data.pendingCollection)}
          sub={data.pendingCollection > 0 ? "Needs follow-up" : "All clear"}
          icon={Clock}
          variant="amber"
        />
        <MetricCard
          label="This Month"
          value={formatINR(data.monthlyCollection)}
          sub="Payments received"
          icon={Calendar}
          variant="violet"
        />
        <MetricCard
          label={isProfit ? "Net Balance" : "Net Loss"}
          value={formatINR(Math.abs(data.cashFlow.balance))}
          sub={`Expenses ${formatINR(data.totalExpenses)}`}
          icon={isProfit ? Wallet : AlertCircle}
          variant={isProfit ? "green" : "rose"}
        />
      </div>

      {/* Cash Flow Strip */}
      <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
        <p className="mb-3 text-sm font-extrabold text-[#151236]">Money Flow Summary</p>
        <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-[#ede9fe]">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
            style={{ width: `${receivedPct}%` }}
          />
          <div className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500" />
        </div>
        <div className="grid grid-cols-1 gap-3 text-center sm:grid-cols-3 sm:gap-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-3">
            <div className="mb-1 flex items-center justify-center gap-1 text-xs font-bold text-emerald-700">
              <ArrowDownLeft className="h-3.5 w-3.5" /> Received
            </div>
            <p className="text-lg font-extrabold text-emerald-800 tabular-nums">
              {formatINR(data.cashFlow.received)}
            </p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-3">
            <div className="mb-1 flex items-center justify-center gap-1 text-xs font-bold text-rose-700">
              <ArrowUpRight className="h-3.5 w-3.5" /> Spent
            </div>
            <p className="text-lg font-extrabold text-rose-800 tabular-nums">
              {formatINR(data.cashFlow.spent)}
            </p>
          </div>
          <div className="rounded-xl border border-[#d9d2ff] bg-[#f3f1ff] px-3 py-3">
            <div className="mb-1 flex items-center justify-center gap-1 text-xs font-bold text-[#4338ca]">
              {isProfit ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}{" "}
              Balance
            </div>
            <p className="text-lg font-extrabold text-[#151236] tabular-nums">
              {formatINR(data.cashFlow.balance)}
            </p>
          </div>
        </div>
      </div>

      {/* Revenue vs Expenses Chart */}
      <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
        <p className="text-base font-extrabold text-[#151236]">Monthly Revenue vs Expenses</p>
        <p className="mb-4 text-xs font-medium text-[#5f5d7a]">
          Current fiscal year — live from bookings &amp; expense ledgers
        </p>
        {chartHasData ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.monthlyRevenue} barGap={4}>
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
                tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${v}`)}
              />
              <Tooltip
                cursor={{ fill: "#f4f1ff" }}
                formatter={(v) => formatINR(Number(v))}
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
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Bar dataKey="revenue" fill="#5b45ff" name="Collected" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" fill="#f43f5e" name="Expenses" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-[#e3deff] bg-[#f8f7ff] text-xs font-semibold text-[#5f5d7a]">
            No transactions yet — record a payment or expense to see trends
          </div>
        )}
      </div>

      {/* Recent Payments + Expenses */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-base font-extrabold text-[#151236]">Recent Payments</p>
              <p className="text-xs font-medium text-[#5f5d7a]">Inbound customer collections</p>
            </div>
            <Link
              href="/crm/finance/payments"
              className="rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] hover:bg-[#5b45ff] hover:text-white"
            >
              View All
            </Link>
          </div>
          {data.recentPayments.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-[#5f5d7a]">
              No payments recorded yet
            </p>
          ) : (
            <ul className="space-y-2">
              {data.recentPayments.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#151236]">{p.customer}</p>
                    <p className="truncate text-xs font-medium text-[#5f5d7a]">
                      {p.project} · {p.mode} · {fmtDate(p.date)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-emerald-700 tabular-nums">
                    +{formatINR(p.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#e3deff] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-base font-extrabold text-[#151236]">Recent Expenses</p>
              <p className="text-xs font-medium text-[#5f5d7a]">Operational &amp; vendor outflows</p>
            </div>
            <Link
              href="/crm/finance/expenses"
              className="rounded-lg border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-1 text-xs font-bold text-[#4338ca] hover:bg-[#5b45ff] hover:text-white"
            >
              View All
            </Link>
          </div>
          {data.recentExpenses.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-[#5f5d7a]">
              No expenses recorded yet
            </p>
          ) : (
            <ul className="space-y-2">
              {data.recentExpenses.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#151236]">{e.category}</p>
                    <p className="truncate text-xs font-medium text-[#5f5d7a]">
                      {e.description} · {fmtDate(e.date)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-rose-600 tabular-nums">
                    −{formatINR(e.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {data.pendingCollection > 0 && (
        <Link href="/crm/finance/outstanding">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 transition-colors hover:bg-amber-100/80">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-extrabold text-amber-900">
                {formatINR(data.pendingCollection)} pending collection
              </p>
              <p className="text-xs font-medium text-amber-800">
                Tap to view outstanding bookings and follow up
              </p>
            </div>
            <span className="text-xs font-extrabold text-amber-900">View →</span>
          </div>
        </Link>
      )}
    </div>
  );
}
