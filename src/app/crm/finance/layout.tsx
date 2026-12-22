"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Wallet,
  Receipt,
  Clock,
  Plus,
  IndianRupee,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FINANCE_NAV } from "@/lib/finance/constants";

const ICONS = { LayoutDashboard, FileText, Wallet, Receipt, Clock };

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-5">
      {/* Sleek Editorial Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3deff] bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b45ff] to-[#4338ca] text-white shadow-md shadow-[#5b45ff]/25">
            <IndianRupee className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#d9d2ff] bg-[#f3f1ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5b45ff]">
              <Sparkles className="h-3 w-3" /> Revenue &amp; Treasury
            </span>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight text-[#151236] sm:text-2xl">
              Revenue <span className="text-[#5b45ff]">Management</span>
            </h1>
            <p className="text-xs font-medium text-[#5f5d7a]">
              Collections, bookings, expenses &amp; real-time outstanding ledgers
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/crm/finance/bookings/new"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3deff] bg-[#f8f7ff] px-3.5 py-2 text-xs font-bold text-[#151236] transition hover:border-[#5b45ff] hover:text-[#5b45ff]"
          >
            <Plus className="h-3.5 w-3.5" /> New Booking
          </Link>
          <Link
            href="/crm/finance/payments"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5b45ff] to-[#4338ca] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#5b45ff]/25 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Record Payment
          </Link>
        </div>
      </div>

      {/* Aligned Tab Navigation */}
      <nav className="flex flex-nowrap gap-1.5 overflow-x-auto rounded-2xl border border-[#e3deff] bg-white p-2 shadow-sm sm:flex-wrap">
        {FINANCE_NAV.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS];
          const active =
            pathname === item.href ||
            (item.href !== "/crm/finance" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all",
                active
                  ? "bg-gradient-to-r from-[#5b45ff] to-[#4338ca] text-white shadow-sm"
                  : "text-[#5f5d7a] hover:bg-[#f3f1ff] hover:text-[#151236]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
