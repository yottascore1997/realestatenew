"use client";

import { Users, Flame, Phone, CheckCircle2, TrendingUp } from "lucide-react";
import type { LeadDashboardStats } from "@/lib/leads/types";
import { cn } from "@/lib/utils";

export type LeadStatFilter = "all" | "booked" | "hot" | "follow_up_due" | "today" | "booked_month";

function formatRevenue(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)} K`;
  return `₹${n}`;
}

type CardDef = {
  filter: LeadStatFilter;
  label: string;
  value: string | number;
  icon: typeof Users;
  topBar: string;
  iconTint: string;
  activeBorder: string;
  valueClass: string;
  note?: string;
  noteFilter?: LeadStatFilter;
  noteClass?: string;
};

export function LeadDashboardStats({
  stats,
  activeFilter,
  onFilterChange,
}: {
  stats: LeadDashboardStats;
  activeFilter: LeadStatFilter | null;
  onFilterChange: (filter: LeadStatFilter | null) => void;
}) {
  const followUpsDue = stats.todaysFollowUps + stats.overdueFollowUps;

  const cards: CardDef[] = [
    {
      filter: "booked",
      label: "Revenue Generated",
      value: formatRevenue(stats.revenueGenerated),
      icon: TrendingUp,
      topBar: "from-[#5b45ff] to-[#4338ca]",
      iconTint: "from-[#5b45ff] to-[#4338ca] shadow-[#5b45ff]/25",
      activeBorder: "border-[#5b45ff] ring-2 ring-[#5b45ff]/25",
      valueClass: "text-[#5b45ff]",
    },
    {
      filter: "all",
      label: "Total Leads",
      value: stats.totalLeads,
      icon: Users,
      topBar: "from-sky-500 to-indigo-600",
      iconTint: "from-sky-500 to-indigo-600 shadow-sky-500/25",
      activeBorder: "border-sky-500 ring-2 ring-sky-400/30",
      valueClass: "text-[#151236]",
      note: stats.todaysLeads > 0 ? `+${stats.todaysLeads} today` : undefined,
      noteFilter: "today",
      noteClass: "bg-[#f3f1ff] text-[#4338ca] border border-[#d9d2ff]",
    },
    {
      filter: "hot",
      label: "Hot Intent",
      value: stats.hotLeads,
      icon: Flame,
      topBar: "from-orange-500 to-rose-500",
      iconTint: "from-orange-500 to-rose-500 shadow-rose-500/25",
      activeBorder: "border-rose-500 ring-2 ring-rose-400/30",
      valueClass: "text-[#151236]",
    },
    {
      filter: "follow_up_due",
      label: "Follow-ups Due",
      value: followUpsDue,
      icon: Phone,
      topBar: "from-amber-500 to-orange-500",
      iconTint: "from-amber-500 to-orange-500 shadow-amber-500/25",
      activeBorder: "border-amber-500 ring-2 ring-amber-400/30",
      valueClass: "text-[#151236]",
      note: stats.overdueFollowUps > 0 ? `${stats.overdueFollowUps} overdue` : undefined,
      noteClass: "bg-rose-100 text-rose-700 border border-rose-200",
    },
    {
      filter: "booked",
      label: "Booked Units",
      value: stats.bookedTotal,
      icon: CheckCircle2,
      topBar: "from-emerald-500 to-teal-600",
      iconTint: "from-emerald-500 to-teal-600 shadow-emerald-500/25",
      activeBorder: "border-emerald-500 ring-2 ring-emerald-400/30",
      valueClass: "text-[#151236]",
      note: stats.bookingsThisMonth > 0 ? `${stats.bookingsThisMonth} this mo` : undefined,
      noteFilter: "booked_month",
      noteClass: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    },
  ];

  const handleClick = (filter: LeadStatFilter) => {
    if (filter === "all") {
      onFilterChange(null);
      return;
    }
    onFilterChange(activeFilter === filter ? null : filter);
  };

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map(({ filter, label, value, icon: Icon, topBar, iconTint, activeBorder, valueClass, note, noteFilter, noteClass }) => {
        const isActive =
          activeFilter !== null &&
          (activeFilter === filter || (noteFilter != null && activeFilter === noteFilter));

        return (
          <button
            key={label}
            type="button"
            onClick={() => handleClick(filter)}
            className={cn(
              "group relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border border-[#e3deff] bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5b45ff]/60 hover:shadow-md",
              isActive && activeBorder
            )}
          >
            <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", topBar)} />
            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md", iconTint)}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className={cn("text-xl font-extrabold leading-none tracking-tight tabular-nums", valueClass)}>
                  {value}
                </p>
                {note && (
                  <span
                    role={noteFilter ? "button" : undefined}
                    onClick={
                      noteFilter
                        ? (e) => {
                            e.stopPropagation();
                            onFilterChange(activeFilter === noteFilter ? null : noteFilter);
                          }
                        : undefined
                    }
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-none",
                      noteClass ?? "bg-slate-100 text-slate-600",
                      noteFilter && "cursor-pointer hover:opacity-80"
                    )}
                  >
                    {note}
                  </span>
                )}
              </div>
              <p className="mt-1.5 truncate text-[11px] font-bold uppercase tracking-wide text-[#5f5d7a]">
                {label}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export const STAT_FILTER_LABELS: Record<LeadStatFilter, string> = {
  all: "All Leads",
  hot: "Hot Leads",
  follow_up_due: "Follow-ups Due",
  booked: "Booked Leads",
  booked_month: "Booked This Month",
  today: "Leads Added Today",
};
