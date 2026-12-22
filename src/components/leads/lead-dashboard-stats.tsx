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

type StatPillDef = {
  filter: LeadStatFilter;
  label: string;
  value: string | number;
  icon: typeof Users;
  iconBg: string;
  activeBorder: string;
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

  const cards: StatPillDef[] = [
    {
      filter: "all",
      label: "All Leads",
      value: stats.totalLeads,
      icon: Users,
      iconBg: "bg-[#f3f1ff] text-[#5b45ff]",
      activeBorder: "border-[#5b45ff] bg-[#f8f7ff] ring-2 ring-[#5b45ff]/20",
      note: stats.todaysLeads > 0 ? `+${stats.todaysLeads} today` : undefined,
      noteFilter: "today",
      noteClass: "bg-[#ede9fe] text-[#4338ca]",
    },
    {
      filter: "hot",
      label: "Hot Intent",
      value: stats.hotLeads,
      icon: Flame,
      iconBg: "bg-rose-50 text-rose-600",
      activeBorder: "border-rose-500 bg-rose-50/40 ring-2 ring-rose-400/20",
    },
    {
      filter: "follow_up_due",
      label: "Follow-ups",
      value: followUpsDue,
      icon: Phone,
      iconBg: "bg-amber-50 text-amber-600",
      activeBorder: "border-amber-500 bg-amber-50/40 ring-2 ring-amber-400/20",
      note: stats.overdueFollowUps > 0 ? `${stats.overdueFollowUps} overdue` : undefined,
      noteClass: "bg-rose-100 text-rose-700",
    },
    {
      filter: "booked",
      label: "Booked",
      value: stats.bookedTotal,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      activeBorder: "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-400/20",
      note: stats.bookingsThisMonth > 0 ? `${stats.bookingsThisMonth} this mo` : undefined,
      noteFilter: "booked_month",
      noteClass: "bg-emerald-100 text-emerald-700",
    },
    {
      filter: "booked",
      label: "Pipeline Rev.",
      value: formatRevenue(stats.revenueGenerated),
      icon: TrendingUp,
      iconBg: "bg-indigo-50 text-[#4338ca]",
      activeBorder: "border-[#5b45ff] bg-[#f8f7ff] ring-2 ring-[#5b45ff]/20",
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
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map(({ filter, label, value, icon: Icon, iconBg, activeBorder, note, noteFilter, noteClass }) => {
        const isActive = filter === "all" ? activeFilter === null : activeFilter === filter;

        return (
          <button
            key={label}
            type="button"
            onClick={() => handleClick(filter)}
            className={cn(
              "group flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all",
              isActive
                ? activeBorder
                : "border-[#e3deff] bg-white hover:border-[#5b45ff]/50 hover:bg-[#fcfbff]"
            )}
          >
            <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", iconBg)}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-lg font-extrabold leading-tight text-[#151236] tabular-nums">
                  {value}
                </span>
                {note && (
                  <span
                    onClick={
                      noteFilter
                        ? (e) => {
                            e.stopPropagation();
                            onFilterChange(activeFilter === noteFilter ? null : noteFilter);
                          }
                        : undefined
                    }
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none",
                      noteClass ?? "bg-slate-100 text-slate-600",
                      noteFilter && "cursor-pointer hover:opacity-80"
                    )}
                  >
                    {note}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] font-bold text-[#5f5d7a]">{label}</p>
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
