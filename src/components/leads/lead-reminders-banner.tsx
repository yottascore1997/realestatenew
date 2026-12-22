"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Phone, ChevronDown, ChevronUp, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReminderItem {
  id: string;
  fullName: string;
  mobile: string;
  nextFollowUpTime?: string | null;
  trackingProject?: string | null;
  when: "today" | "tomorrow";
}

export function LeadRemindersBanner() {
  const [items, setItems] = useState<ReminderItem[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetch("/api/leads/reminders")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  const today = items.filter((i) => i.when === "today");
  const tomorrow = items.filter((i) => i.when === "tomorrow");

  return (
    <div className="rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-left"
        >
          <span className="grid h-6 w-6 place-items-center rounded-md bg-amber-500 text-white">
            <Bell className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-extrabold text-[#151236]">
            Follow-up Queue:
          </span>
          {today.length > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
              {today.length} Today
            </span>
          )}
          {tomorrow.length > 0 && (
            <span className="rounded-full border border-indigo-200 bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#4338ca]">
              {tomorrow.length} Tomorrow
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#151236] hover:bg-amber-100/50"
        >
          {expanded ? (
            <>
              Hide <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Quick Call List <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-2.5 flex flex-wrap gap-2 border-t border-amber-200/70 pt-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 shadow-sm"
            >
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase",
                  item.when === "today"
                    ? "bg-amber-500 text-white"
                    : "bg-[#ede9fe] text-[#4338ca]"
                )}
              >
                {item.when === "today" ? item.nextFollowUpTime || "Today" : "Tomorrow"}
              </span>
              <Link
                href={`/crm/leads/${item.id}`}
                className="inline-flex items-center gap-0.5 text-xs font-bold text-[#151236] hover:text-[#5b45ff]"
              >
                {item.fullName}
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </Link>
              {item.trackingProject && (
                <span className="max-w-[110px] truncate text-[11px] font-medium text-[#5f5d7a]">
                  · {item.trackingProject}
                </span>
              )}
              <a
                href={`tel:${item.mobile}`}
                title={`Call ${item.fullName}`}
                className="grid h-6 w-6 place-items-center rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
              >
                <Phone className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
