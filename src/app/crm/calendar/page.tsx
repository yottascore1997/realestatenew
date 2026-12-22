import { Calendar as CalendarIcon, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dates = Array.from({ length: 35 }, (_, i) => i + 1);

export default function CalendarPage() {
  const now = new Date();
  const monthTitle = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const todayNum = now.getDate();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
            <CalendarIcon className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              CRM Schedule
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-[#151236] sm:text-2xl">
              Calendar <span className="text-[#5b45ff]">Planner</span>
            </h1>
            <p className="text-xs font-medium text-[#5f5d7a]">{monthTitle}</p>
          </div>
        </div>

        <Link
          href="/crm/appointments"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
        >
          Manage Appointments <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <Card className="p-3 sm:p-5">
        <div className="mb-2 grid grid-cols-7 gap-1 sm:mb-3 sm:gap-2">
          {days.map((d) => (
            <div
              key={d}
              className="rounded-lg bg-[#f8f7ff] py-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider text-[#4f4b6e] sm:py-2 sm:text-xs"
            >
              <span className="sm:hidden">{d.slice(0, 1)}</span>
              <span className="hidden sm:inline">{d}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {dates.map((date) => {
            const isOverflow = date > 30;
            const display = isOverflow ? date - 30 : date;
            const isToday = !isOverflow && display === todayNum;

            return (
              <div
                key={date}
                className={`flex h-11 items-start justify-between rounded-lg border p-1.5 text-[11px] font-bold transition sm:h-16 sm:rounded-xl sm:p-2.5 sm:text-xs ${
                  isToday
                    ? "border-[#5b45ff] bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/20"
                    : isOverflow
                      ? "border-transparent bg-[#f8f7ff]/50 text-[#9c99b8]"
                      : "border-[#ece9fc] bg-[#f8f7ff] text-[#151236] hover:border-[#5b45ff]/50 hover:bg-white"
                }`}
              >
                <span className="tabular-nums">{display}</span>
                {isToday && (
                  <>
                    <span className="hidden rounded-full bg-white/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase sm:inline">
                      Today
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-300 sm:hidden" />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
