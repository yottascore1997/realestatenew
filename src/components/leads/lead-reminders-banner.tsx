"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Calendar, MapPin, Video, AlertTriangle, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type ReminderItem = {
  id: string;
  fullName: string;
  type: "follow_up" | "vc" | "site_visit";
  label: string;
  date: string;
  time?: string | null;
  project?: string | null;
  location?: string | null;
  when: "today" | "tomorrow";
};

export function LeadRemindersBanner() {
  const [items, setItems] = useState<ReminderItem[]>([]);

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
    <div className="rounded-2xl border border-[#d9d2ff] bg-gradient-to-r from-[#f8f7ff] via-white to-[#f3f1ff] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Bell className="h-4 w-4" />
          </span>
          <h3 className="text-sm font-extrabold text-[#151236]">
            Priority Follow-ups &amp; Scheduled Visits
          </h3>
        </div>
        <span className="rounded-full border border-[#d9d2ff] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#5b45ff] tabular-nums">
          {items.length} due
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {today.length > 0 && <ReminderGroup title="Today" urgent items={today} />}
        {tomorrow.length > 0 && <ReminderGroup title="Tomorrow" items={tomorrow} />}
      </div>
    </div>
  );
}

function ReminderGroup({
  title,
  items,
  urgent,
}: {
  title: string;
  items: ReminderItem[];
  urgent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-3 shadow-sm",
        urgent ? "border-rose-200" : "border-[#e3deff]"
      )}
    >
      <p
        className={cn(
          "mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider",
          urgent ? "text-rose-600" : "text-[#5b45ff]"
        )}
      >
        {urgent && <AlertTriangle className="h-3.5 w-3.5" />}
        {title} ({items.length})
      </p>
      <ul className="space-y-1.5">
        {items.slice(0, 4).map((item) => (
          <li key={`${item.id}-${item.type}`}>
            <Link
              href={`/crm/leads/${item.id}`}
              className="flex items-center gap-2.5 rounded-xl border border-[#ece9fc] bg-[#f8f7ff] px-3 py-2 text-xs transition hover:border-[#5b45ff]/50 hover:bg-[#f2efff]"
            >
              {item.type === "vc" ? (
                <Video className="h-4 w-4 shrink-0 text-sky-600" />
              ) : item.type === "site_visit" ? (
                <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
              ) : (
                <Calendar className="h-4 w-4 shrink-0 text-[#5b45ff]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-[#151236]">{item.fullName}</p>
                <p className="truncate text-[11px] font-medium text-[#5f5d7a]">{item.label}</p>
              </div>
              <span className="shrink-0 rounded-md border border-[#d9d2ff] bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#4338ca] tabular-nums">
                {format(new Date(item.date), "dd MMM")}
                {item.time ? ` · ${item.time}` : ""}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5f5d7a]" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
